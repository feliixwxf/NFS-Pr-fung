"use client";

import { useEffect, useRef, useState } from "react";
import { ACCESS_CLEARED_AT, BHP_OPEN, CATEGORIES, CATEGORY, END, EXIT_DURATION, FIRST_RTW, FIRST_RTW_REPOSITION_END, PATIENTS, PATIENT_TOTAL, PHASES, VEHICLES, ZONES, firstRtwAssessment, formatTime, phaseAt, snapshot, station, unitAction, type ZoneId } from "./manv-map-data";
import type { Layers, MapSelection, Ride } from "./manv-map-scene";
import "./manv-lagekarte.css";

const INITIAL_LAYERS: Layers = { zones: true, flow: true, labels: true, roads: true, lights: "soft" };
const FILTERS = [["zones", "Zonengrenzen"], ["flow", "Patientenfluss"], ["labels", "Funkrufnamen"], ["roads", "Zufahrtswege"]] as const;
const SPECIAL = {
  handoff: { title: "Übergabepunkt", text: "Hier übernimmt der Rettungsdienst die Patienten von der Feuerwehr. Die Grenze zum Gefahrenbereich bleibt eindeutig gekennzeichnet; die Zugangskontrolle liegt im abgestimmten Einsatzabschnitt." },
  leadership: { title: "Führungsstelle", text: "ELW 1 und ELW 2 unterstützen Lageführung, Funk und Dokumentation. LNA und OrgL stimmen medizinische und organisatorische Entscheidungen mit der Einsatzleitung ab." },
  landing: { title: "RTH-Landefläche", text: "Die separate Landefläche ist vom Bodenverkehr getrennt. Ob Anflug, Landung und Übergabe möglich sind, entscheidet die Besatzung nach Lage und Abstimmung." },
};
const SECTORS = {
  "SK I": { category: "I", title: "SK I · Rot", text: "Akut vital bedrohte Patienten: sofortige Behandlung." },
  "SK II": { category: "II", title: "SK II · Gelb", text: "Schwer verletzte oder erkrankte Patienten: dringliche Behandlung." },
  "SK III": { category: "III", title: "SK III · Grün", text: "Leicht verletzte oder erkrankte Patienten: nicht dringliche Behandlung." },
  "SK IV": { category: null, title: "SK IV · Blau", text: "Palliative Versorgung bei tatsächlichem Ressourcenmangel nach Freigabe durch den LNA. In dieser Übung nicht belegt." },
  EX: { category: null, title: "EX · Schwarz", text: "Getrennter Bereich für Verstorbene. EX ist keine Sichtungskategorie. In dieser Übung nicht belegt." },
} as const;

function Counter({ counts }: { counts: Record<typeof CATEGORIES[number], number> }) {
  return <dl className="manv-3d-counters">{CATEGORIES.map(sk => <div key={sk} data-sk={sk}><dt title={CATEGORY[sk].name}>SK {sk}</dt><dd>{counts[sk]}</dd></div>)}</dl>;
}

function TransportTable({ minute }: { minute: number }) {
  const [all, setAll] = useState(false);
  const shown = all ? PATIENTS : PATIENTS.filter(patient => patient.departure > minute).slice(0, 5);
  return <div className="manv-3d-transport">
    <div><h4>{all ? "Alle geplanten Abfahrten" : "Nächste Abfahrten"}</h4><button type="button" aria-expanded={all} onClick={() => setAll(value => !value)}>{all ? "Nur die nächsten" : `Alle ${PATIENT_TOTAL} anzeigen`}</button></div>
    {!shown.length ? <p>Alle {PATIENT_TOTAL} Patienten sind abtransportiert.</p> : <ol className="manv-3d-queue" aria-label="Abfahrtsreihenfolge">{shown.map(patient => (
      <li key={patient.id}>
        <b>{String(patient.priority).padStart(2, "0")}</b>
        <span><strong data-sk={patient.category}>SK {patient.category}</strong> · {patient.id} · {patient.vehicle}<small>{patient.clinic}</small><small>{patient.vehicle === "RTH" ? "Flugzeit" : "Fahrzeit"} ca. {patient.travelMinutes} min</small></span>
        <span>{formatTime(patient.departure)}<small>{minute >= patient.departure ? "Abgefahren" : minute >= patient.staging ? "Verladebereit" : "Geplant"}</small></span>
      </li>
    ))}</ol>}
    <small>Fiktive Ziele und Prioritäten für diese Übung; zusätzliche Transportteams sind nicht einzeln eingezeichnet.</small>
  </div>;
}

function TacticalMap() {
  const [minute, setMinute] = useState<number>(PHASES[0].at);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selection, setSelection] = useState<{ id: MapSelection; focus: number }>({ id: "overview", focus: 0 });
  const [ride, setRide] = useState<Ride | null>(null);
  const [layers, setLayers] = useState(INITIAL_LAYERS);
  const [graphics, setGraphics] = useState<"loading" | "ready" | "fallback">("loading");
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef({ minute, view: selection.id, focus: selection.focus, layers, ride });
  const clock = useRef(minute);
  const phase = phaseAt(minute);
  const counts = snapshot(minute, true);
  const departed = Object.values(counts.departed).reduce((a, b) => a + b, 0);

  useEffect(() => { frame.current = { minute, view: selection.id, focus: selection.focus, layers, ride }; }, [minute, selection, layers, ride]);
  useEffect(() => {
    let active = true;
    let dispose: (() => void) | undefined;
    const node = host.current;
    if (node) void import("./manv-map-scene").then(({ mountManvScene }) => {
      if (!active) return;
      dispose = mountManvScene(node, () => ({ ...frame.current, minute: clock.current }), id => { setRide(null); setSelection(value => ({ id, focus: value.focus + 1 })); }, () => {
        if (active) { dispose?.(); dispose = undefined; setGraphics("fallback"); }
      });
      setGraphics("ready");
    }).catch(() => { if (active) setGraphics("fallback"); });
    return () => { active = false; dispose?.(); };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let timer = 0, last = performance.now(), published = last;
    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 120);
      last = now;
      clock.current = Math.min(END, clock.current + elapsed / 1000 * speed);
      if (now - published > 30 || clock.current >= END) {
        published = now;
        setMinute(clock.current);
      }
      if (clock.current < END) timer = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    timer = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(timer);
  }, [playing, speed]);

  function seek(next: number) { clock.current = next; setMinute(next); }
  function choose(id: MapSelection, follow: Ride | null = null) { setRide(follow); setSelection(value => ({ id, focus: value.focus + 1 })); }
  const zone = ZONES.find(item => item.id === selection.id);
  const unit = VEHICLES.find(item => `unit:${item.id}` === selection.id);
  const special = SPECIAL[selection.id as keyof typeof SPECIAL];
  const sector = selection.id.startsWith("sector:") ? SECTORS[selection.id.slice(7) as keyof typeof SECTORS] : undefined;
  const crew = selection.id.startsWith("crew:") ? VEHICLES.find(item => item.id === selection.id.slice(5)) : undefined;
  const patient = selection.id.startsWith("patient:") ? PATIENTS.find(item => item.id === selection.id.slice(8)) : undefined;
  const patientStation = patient ? station(patient, minute) : undefined;
  const action = unit || crew ? unitAction((unit ?? crew)!, minute) : undefined;
  const assignment = PATIENTS.find(item => item.priority === (unit ?? crew)?.priority);
  const unitsHere = VEHICLES.filter(item => (item.id === FIRST_RTW && minute >= FIRST_RTW_REPOSITION_END ? "transport" : item.zone) === zone?.id && minute >= item.at && minute < (item.leaves ?? Infinity) + EXIT_DURATION);
  const confirmed = PATIENTS.filter(item => minute >= item.triage).length;
  const localUnconfirmed = zone ? PATIENTS.filter(item => minute < item.triage && station(item, minute) === zone.id).length : 0;
  const assessment = unit?.id === FIRST_RTW || crew?.id === FIRST_RTW ? firstRtwAssessment(minute) : undefined;
  const queueZone: ZoneId = "transport";

  return <div className="manv-3d">
    <header className="manv-3d-header">
      <div><small>LAGEKARTE / 01 <i /> ÜBUNG · DÄMMERUNG</small><h3>MANV · Autobahn Nord</h3><p>Ein Reisebus und mehrere Pkw verunfallen an einer Anschlussstelle mit angrenzendem Gewerbegebiet.</p></div>
      <div className="manv-3d-head-stat"><b>{PATIENT_TOTAL}</b><span>Verletzte</span><small>{departed} abtransportiert</small></div>
    </header>
    <div className="manv-3d-feature"><button type="button" aria-pressed={ride?.type === "first"} onClick={() => {
      if (ride?.type !== "first") seek(0);
      choose(`unit:${FIRST_RTW}`, { type: "first", id: FIRST_RTW }); setPlaying(true);
    }}>▶ 1. RTW aktiv zusehen</button><small>Die Kamera wechselt mit dem Einsatz vom Fahrzeug zum Trupp und zurück.</small></div>
    {ride?.type === "first" && <div className="manv-3d-first-jumps" aria-label="Aktionen des ersten RTW">{[
      [0, "Anfahrt"], [4, "Aussteigen"], [ACCESS_CLEARED_AT, "Freigabe"], [19.25, "Vorsichtung"], [20.25, "Sichtungskarte"], [30.5, "Tragenaufnahme"], [33, "Zur Patientenablage"], [45, "Fischgräte"], [59, "Verladen"], [61, "Abfahrt"],
    ].map(([time, title]) => <button key={title} type="button" onClick={() => { setPlaying(false); seek(Number(time)); }}>{title}</button>)}</div>}
    <nav className="manv-3d-views" aria-label="Kameraansichten">
      <button type="button" aria-pressed={selection.id === "overview"} onClick={() => choose("overview")}>Gesamtübersicht</button>
      {ZONES.map((item, index) => <button key={item.id} type="button" data-zone={item.id} aria-pressed={selection.id === item.id} onClick={() => choose(item.id)}>{index + 1}. {item.name}</button>)}
      <button type="button" aria-pressed={selection.id === "landing"} onClick={() => choose("landing")}>RTH-Landefläche</button>
      <button type="button" aria-pressed={ride?.id === "rth"} onClick={() => choose("unit:rth", { type: "vehicle", id: "rth" })}>DRF H145 begleiten</button>
    </nav>
    <div className="manv-3d-ridebar">
      <label className="manv-3d-picker">Fahrzeug besetzen<select value={ride?.type === "vehicle" ? ride.id : ""} onChange={event => {
        const id = event.target.value;
        if (id) choose(`unit:${id}`, { type: "vehicle", id }); else choose("overview");
      }}><option value="">Fahrzeug auswählen</option>{VEHICLES.filter(item => item.kind !== "person").map(item => <option value={item.id} key={item.id}>{item.type} · {item.call}</option>)}</select></label>
      <label className="manv-3d-picker">Patient oder Trupp folgen<select value={ride && ride.type !== "vehicle" ? `${ride.type}:${ride.id}` : ""} onChange={event => {
        const value = event.target.value as MapSelection;
        const [type, id] = value.split(":");
        if (id && (type === "patient" || type === "crew")) choose(value, { type, id }); else if (!value) choose("overview");
      }}><option value="">Figur auswählen</option><optgroup label="Trupps">{VEHICLES.filter(item => item.kind !== "person").map(item => <option value={`crew:${item.id}`} key={item.id}>Trupp · {item.call}</option>)}</optgroup><optgroup label="Patienten">{PATIENTS.map(item => <option value={`patient:${item.id}`} key={item.id}>{item.id}{minute >= item.triage ? ` · SK ${item.category}` : ""}</option>)}</optgroup></select></label>
      {ride && <button type="button" className="manv-3d-exit" onClick={() => choose("overview")}>{ride.type === "vehicle" ? "Fahrzeug verlassen" : "Begleitansicht beenden"} / Übersicht</button>}
    </div>
    <div className="manv-3d-layout">
      <div className="manv-3d-stage">
        <div ref={host} className="manv-3d-canvas" hidden={graphics === "fallback"} />
        {graphics !== "ready" && <div className="manv-3d-fallback" role="status">{graphics === "loading" ? "3D-Lagekarte wird geladen …" : <>
          <strong>3D ist auf diesem Gerät nicht verfügbar.</strong><span>Die Übung bleibt über Bereichsauswahl, Zeitachse und Fahrzeugliste nutzbar.</span>
          <div className="manv-3d-flat">{ZONES.map(item => <button key={item.id} type="button" data-zone={item.id} onClick={() => choose(item.id)}>{item.name}</button>)}</div>
        </>}</div>}
        {graphics === "ready" && <div className="manv-3d-stage-caption"><span><i /> {ride ? "BEGLEITANSICHT" : "KARTE · NORD IN STARTANSICHT OBEN"}</span><small>{ride ? "Der Ablauf folgt der Zeitleiste." : <>Maus: drehen · zoomen · Rechtsklick ziehen<br />Touch: 1 Finger drehen · 2 Finger zoomen/verschieben</>}</small></div>}
      </div>
      <aside className="manv-3d-hud" aria-label="Lage-Details">
        <small>{ride?.type === "first" ? "1. RTW · AKTIVE BEGLEITKAMERA" : ride?.type === "vehicle" ? "FAHRZEUG-HUD · BEGLEITKAMERA" : zone ? "EINSATZABSCHNITT" : unit ? "EINSATZMITTEL / FUNKTION" : crew ? "EINSATZTRUPP" : patient ? "PATIENTENVERLAUF" : sector ? "BEHANDLUNGSSEKTOR" : special ? "TAKTISCHER PUNKT" : "LAGEBILD"}</small>
        <h4>{zone?.name ?? (unit?.id === "rth" ? "DRF-Luftrettung · H145" : unit?.type) ?? (crew ? `Trupp · ${crew.type}` : undefined) ?? patient?.id ?? sector?.title ?? special?.title ?? PHASES[phase].title}</h4>
        {zone && <>
          <span className="manv-3d-tag" data-zone={zone.id}>{zone.status[phase]}</span><p>{zone.tasks}</p>
          <Counter counts={counts[zone.id]} />
          {localUnconfirmed > 0 && <p className="manv-3d-note">{localUnconfirmed} noch nicht kategorisiert</p>}
          {zone.id === queueZone && <p className="manv-3d-note">Vier 45°-Stellplätze mit freier Fahrgasse. Feuerwehr und Führung stehen in ihren getrennten Abschnitten.</p>}
          {zone.id === queueZone && <TransportTable minute={minute} />}
          <p className="manv-3d-note">Vorgesehen: {zone.units.join(" · ")}</p>
          <div className="manv-3d-active" aria-label="Kräfte im Abschnitt">
            {unitsHere.length ? unitsHere.map(item => <button type="button" key={item.id} onClick={() => choose(`unit:${item.id}`)}>{item.type} <small>{item.call}</small></button>) : <span>Aktuell keine eingezeichnete Einheit.</span>}
          </div>
          {zone.id === "treatment" && <p className="manv-3d-note"><b>SK IV · Blau:</b> Palliative Versorgung in der Mangellage nach Freigabe durch den LNA, nicht in der Vorsichtung. <b>EX · Schwarz:</b> Getrennter Bereich für Verstorbene. Beide sind in dieser Übung unbelegt.</p>}
          {zone.id === "treatment" && minute >= BHP_OPEN && <div className="manv-3d-sector-buttons" aria-label="Behandlungssektoren">{Object.keys(SECTORS).map(key => <button type="button" key={key} onClick={() => choose(`sector:${key}`)}>{key}</button>)}</div>}
          {zone.id === "incident" && <p className="manv-3d-note">{minute < ACCESS_CLEARED_AT ? "Zugang gesperrt · Erkundung nur von außen." : "Der markierte Zugang ist für den gesicherten Arbeitsbereich freigegeben."}</p>}
        </>}
        {unit && <>
          <b className="manv-3d-radio">{unit.call}</b>
          <p>{unit.job}</p><p className="manv-3d-note">Eintreffen: {formatTime(unit.at)}</p>
          {unit.kind !== "person" && <p className="manv-3d-note">{unit.kind === "air" ? "Pilot und medizinische Besatzung · zwei Figuren dargestellt" : "Zwei Besatzungsmitglieder dargestellt"}</p>}
          {!ride && unit.kind !== "person" && <button type="button" onClick={() => choose(`unit:${unit.id}`, { type: "vehicle", id: unit.id })}>Fahrzeug besetzen</button>}
          <button type="button" className="manv-3d-link" onClick={() => choose(unit.zone === "command" ? "leadership" : unit.zone)}>Zum zugeordneten Bereich</button>
        </>}
        {crew && <><b className="manv-3d-radio">{crew.call}</b><p>{crew.job}</p>{!ride && <button type="button" onClick={() => choose(`crew:${crew.id}`, { type: "crew", id: crew.id })}>Trupp folgen</button>}</>}
        {action && <div className="manv-3d-cockpit"><b>{action.name}</b><progress aria-label="Fortschritt der Aktion" value={action.progress} max={1} />
          {assessment && <small>{assessment.id} · {minute >= assessment.triage ? `mit SK ${assessment.category} markiert` : "Vorsichtung an der freigegebenen Schadensstelle"}</small>}
          <small>Ziel: {(unit ?? crew)?.id === FIRST_RTW && minute < FIRST_RTW_REPOSITION_END ? minute < ACCESS_CLEARED_AT ? "Sicherer Aufstell- und Warteplatz" : minute < 32 ? "Freigegebener Arbeitsbereich an der Schadensstelle" : minute < 41 ? "Patientenablage und Rückkehr zum RTW" : "Fischgräten-Stellplatz" : assignment?.clinic ?? ZONES.find(item => item.id === (unit ?? crew)?.zone)?.name ?? "Führungsstelle"}</small></div>}
        {patient && <><b className="manv-3d-radio">{minute >= patient.triage ? `SK ${patient.category} · ${CATEGORY[patient.category].name}` : "Noch nicht kategorisiert"}</b><p>{patientStation === "departed" ? "Abtransportiert" : ZONES.find(item => item.id === patientStation)?.name}</p><p className="manv-3d-note">Ziel im Szenario: {patient.clinic} · {patient.vehicle}</p>{!ride && patientStation !== "departed" && <button type="button" onClick={() => choose(`patient:${patient.id}`, { type: "patient", id: patient.id })}>Patient folgen</button>}</>}
        {special && <p>{special.text}</p>}
        {sector && <>
          <p>{sector.text}</p>
          {sector.category && <p className="manv-3d-tag">Aktuell im BHP: <strong>{counts.treatment[sector.category]}</strong> in dieser Kategorie</p>}
          <button type="button" onClick={() => choose("treatment")}>Zur BHP-Übersicht</button>
        </>}
        {!zone && !unit && !special && !sector && !crew && !patient && <>
          <p>{PHASES[phase].text}</p>
          <p className="manv-3d-note">Kategorisiert im Einsatzgebiet</p>
          <Counter counts={Object.fromEntries(CATEGORIES.map(sk => [sk, ZONES.reduce((sum, item) => sum + counts[item.id][sk], 0)])) as Record<typeof CATEGORIES[number], number>} />
          <p className="manv-3d-note">{PATIENT_TOTAL - departed} im Einsatzgebiet · {departed} abtransportiert{confirmed < PATIENT_TOTAL ? ` · ${PATIENT_TOTAL - confirmed} noch nicht kategorisiert` : ""}</p>
        </>}
      </aside>
    </div>
    <div className="manv-3d-options">
      <fieldset><legend>Kartenebenen</legend>{FILTERS.map(([key, title]) => <label key={key}><input type="checkbox" checked={layers[key]} onChange={event => setLayers(value => ({ ...value, [key]: event.target.checked }))} />{title}</label>)}</fieldset>
      <label className="manv-3d-picker">Einheiten &amp; Punkte<select value={unit || special ? selection.id : ""} onChange={event => { if (event.target.value) choose(event.target.value as MapSelection); }}>
        <option value="">Punkt oder Einheit wählen</option>
        {Object.entries(SPECIAL).map(([id, item]) => <option key={id} value={id}>{item.title}</option>)}
        {VEHICLES.map(item => <option key={item.id} value={`unit:${item.id}`}>{item.type} · {item.call}</option>)}
      </select></label>
      <label className="manv-3d-picker">Blaulicht &amp; Warnblitzer<select value={layers.lights} onChange={event => setLayers(value => ({ ...value, lights: event.target.value as Layers["lights"] }))}>
        <option value="soft">Sanft (Standard)</option><option value="full">Doppelblitz</option><option value="off">Aus</option>
      </select></label>
    </div>
    <div className="manv-3d-timeline">
      <div className="manv-3d-timebar">
        <button type="button" className="manv-3d-play" onClick={() => { if (!playing && clock.current >= END) seek(PHASES[0].at); setPlaying(value => !value); }}>{playing ? "❚❚ Pause" : "▶ Abspielen"}</button>
        <output aria-label="Einsatzzeit">{formatTime(minute)}</output>
        <div role="group" aria-label="Abspielgeschwindigkeit" className="manv-3d-speeds">{[1, 2, 5].map(rate => <button type="button" key={rate} aria-pressed={speed === rate} onClick={() => setSpeed(rate)}>{rate}×</button>)}</div>
      </div>
      <label className="manv-3d-scrub"><span>Übungszeit</span><input type="range" min={PHASES[0].at} max={END} step={.25} value={minute} aria-valuetext={formatTime(minute)} onChange={event => seek(Number(event.target.value))} /><small>1×: 1 Einsatzminute pro Sekunde</small></label>
      <div className="manv-3d-phases" aria-label="Einsatzphasen">{PHASES.map((item, index) => <button key={item.at} type="button" aria-pressed={index === phase} onClick={() => { setPlaying(false); seek(item.at); }}><span>{formatTime(item.at)}</span><b>{item.title}</b></button>)}</div>
    </div>
    <footer className="manv-3d-footer">Lernsimulation: Der RTW bleibt außerhalb. Der Trupp betritt nur den freigegebenen Arbeitsbereich. Vorsichtung ist keine abschließende ärztliche Sichtung. <a href="https://www.bbk.bund.de/DE/Themen/Gesundheitlicher-Bevoelkerungsschutz/Triage-Sichtung/Vorsichtungsalgorithmus-PRIOR/vorsichtungsalgorithmus-prior_node.html" target="_blank" rel="noreferrer">BBK: Vorsichtung ↗</a></footer>
  </div>;
}

export default function ManvLagekarte() {
  const [open, setOpen] = useState(false);
  return <div className="manv-3d-entry">
    <div><small>INTERAKTIVE EINSATZÜBUNG</small><h3>MANV-Lagekarte in 3D</h3><p>Verfolge, wo Patienten und Einsatzmittel sind und wie sich die Lage entwickelt.</p></div>
    <button type="button" aria-expanded={open} aria-controls="manv-lagekarte" onClick={() => setOpen(value => !value)}>{open ? "Lagekarte schließen" : "3D-Lagekarte öffnen"} <span aria-hidden="true">{open ? "−" : "↗"}</span></button>
    <div id="manv-lagekarte" hidden={!open}>{open && <TacticalMap />}</div>
  </div>;
}
