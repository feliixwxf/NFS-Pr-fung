import assert from "node:assert/strict";
import test from "node:test";
import { ACCESS_CLEARED_AT, ARRIVAL_DURATION, CATEGORIES, CATEGORY, END, EXIT_DURATION, FIRST_RTW, FIRST_RTW_MOVES, FIRST_RTW_PARK, FISHBONE_BAYS, HAZARD_GATE, PATIENTS, PHASES, VEHICLES, ZONES, firstRtwAssessment, formatTime, phaseAt, snapshot, station, unitAction } from "../app/manv-map-data.ts";
import { response, smoothRoute, turn } from "../app/manv-map-motion.ts";

test("ten patients retain their category and are never double counted when scrubbing", () => {
  for (let minute = END; minute >= 0; minute -= .25) {
    const report = snapshot(minute);
    for (const sk of CATEGORIES) assert.equal(Object.values(report).reduce((sum, zone) => sum + zone[sk], 0), CATEGORY[sk].total);
  }
  assert.deepEqual(snapshot(5).incident, { I: 6, II: 2, III: 2 });
  assert.deepEqual(snapshot(END).departed, { I: 6, II: 2, III: 2 });
  assert.deepEqual(snapshot(13).collection, { I: 0, II: 0, III: 0 });
  assert.deepEqual(snapshot(58).departed, { I: 1, II: 0, III: 0 });
});

test("patients pass all four stations before a scheduled departure", () => {
  assert.equal(new Set(PATIENTS.map(patient => patient.id)).size, 10);
  for (const [index, patient] of PATIENTS.entries()) {
    assert.ok(ACCESS_CLEARED_AT <= patient.triage && patient.triage < patient.release && patient.release < patient.treatment && patient.treatment < patient.staging && patient.staging < patient.departure && patient.departure <= END);
    assert.equal(patient.priority, index + 1);
    if (index) assert.ok(patient.departure > PATIENTS[index - 1].departure);
    assert.deepEqual([patient.release - 1, patient.release, patient.treatment, patient.staging, patient.departure].map(minute => station(patient, minute)), [...ZONES.map(zone => zone.id), "departed"]);
  }
  for (const unit of VEHICLES.filter(unit => unit.leaves != null)) {
    assert.ok(PATIENTS.some(patient => patient.priority === unit.priority && patient.departure === unit.leaves && patient.vehicle === unit.type));
    assert.ok(unit.at < unit.leaves);
  }
});

test("first RTW parks outside and its crew presorts on scene only after clearance", () => {
  const first = VEHICLES.find(unit => unit.id === FIRST_RTW);
  const secondArrival = Math.min(...VEHICLES.filter(unit => unit.id !== FIRST_RTW).map(unit => unit.at));
  assert.equal(first.at, 0);
  assert.equal(unitAction(first, 4).name, "Besatzung steigt aus");
  assert.ok(FIRST_RTW_PARK[0] > HAZARD_GATE[0] && FIRST_RTW_PARK[1] > 30);
  assert.match(unitAction(first, 7).name, /wartet auf Freigabe/);
  assert.equal(firstRtwAssessment(ACCESS_CLEARED_AT - .01), undefined);
  const firstCases = PATIENTS.filter(item => item.firstCase);
  assert.deepEqual(firstCases.map(item => item.category), ["I", "II", "III"]);
  for (const patient of firstCases) {
    assert.equal(station(patient, patient.triage), "incident");
    assert.ok(patient.firstCase.point[0] < HAZARD_GATE[0]);
    assert.ok(secondArrival < ACCESS_CLEARED_AT && ACCESS_CLEARED_AT < patient.triage);
    assert.equal(firstRtwAssessment(patient.triage)?.id, patient.id);
  }
  assert.deepEqual(snapshot(19.75, true).incident, { I: 0, II: 0, III: 0 });
  assert.deepEqual(snapshot(20, true).incident, { I: 1, II: 0, III: 0 });
  assert.ok(snapshot(26, true).incident.III >= 1);
  assert.match(unitAction(first, FIRST_RTW_MOVES + 1).name, /Fischgräten/);
  assert.equal(new Set(Object.values(FISHBONE_BAYS).map(point => point.join(","))).size, 4);
});

test("rounded routes stay inside their corridor and exponential follow damping is frame independent", () => {
  const path = smoothRoute([[0, 0], [10, 0], [10, 10]]);
  assert.deepEqual(path(0).point.toArray(), [0, 0, 0]);
  assert.deepEqual(path(1).point.toArray(), [10, 0, 10]);
  for (let i = 0; i <= 100; i++) {
    const { point, direction } = path(i / 100);
    assert.ok(point.x >= 0 && point.x <= 10 && point.z >= 0 && point.z <= 10);
    assert.ok(direction.x >= 0 && direction.z >= 0);
  }
  assert.ok(Math.abs((1 - response(8, 1 / 30)) - (1 - response(8, 1 / 60)) ** 2) < 1e-10);
  assert.ok(Math.abs(turn(Math.PI - .1, -Math.PI + .1, .5) - Math.PI) < 1e-9);
});

test("representative transports expose a scrub-safe crew, loading and departure sequence", () => {
  for (const unit of VEHICLES.filter(item => item.leaves != null)) {
    const end = unit.leaves;
    assert.match(unitAction(unit, unit.at).name, /Anfahrt|Anflug/);
    assert.equal(unitAction(unit, unit.at + ARRIVAL_DURATION + .5).name, "Besatzung steigt aus");
    assert.equal(unitAction(unit, end - 4).name, "Trupp übernimmt den Patienten");
    assert.equal(unitAction(unit, end - 2).name, "Patient wird verladen");
    assert.match(unitAction(unit, end).name, /Abfahrt|Abheben/);
    assert.equal(unitAction(unit, end + EXIT_DURATION).name, "Auf dem Weg zur Zielklinik");
    for (let time = END; time >= 0; time -= .25) {
      const { progress } = unitAction(unit, time);
      assert.ok(progress >= 0 && progress <= 1);
    }
  }
});

test("phase selection and time display match the operation timeline", () => {
  PHASES.forEach((phase, index) => {
    assert.equal(phaseAt(phase.at), index);
    if (index) assert.equal(phaseAt(phase.at - .25), index - 1);
  });
  assert.equal(formatTime(75), "01:15 h");
});
