export type MapPoint = readonly [number, number];
export type Category = "I" | "II" | "III";
export type ZoneId = "incident" | "collection" | "treatment" | "transport";

export const ZONES = [
  { id: "incident", name: "Schadensstelle", color: "#ff6d6d", center: [-101, 3], size: [72, 53], label: [-101, -16], tasks: "Feuerwehr: Gefahrenabwehr und technische Rettung. Im Szenario darf der RTW-Trupp nach Freigabe eines gesicherten Arbeitsbereichs direkt an der Schadensstelle vorsichten.", status: ["Erkundung von außen; Feuerwehr rückt nach.", "Gesicherter Zugang: Vorsichtung, technische Rettung und Übergaben.", "Abschließende Kontrolle.", "Keine Patienten mehr an der Schadensstelle."], units: ["HLF", "RW", "Trupp 1. RTW"] },
  { id: "collection", name: "Patientenablage", color: "#ffad62", center: [-27, 21], size: [58, 44], label: [-27, 8], tasks: "Patienten am Übergabepunkt übernehmen, außerhalb der Gefahr erstversorgen und die Weiterleitung dokumentieren.", status: ["Erster RTW steht außerhalb der Gefahrenzone.", "Übernahme und Erstversorgung laufen.", "Übergabe an den Behandlungsplatz läuft.", "Patientenablage ist geräumt."], units: ["RTW", "NEF"] },
  { id: "treatment", name: "Behandlungsplatz (BHP)", color: "#f7d865", center: [41, 12], size: [68, 61], label: [41, -11], tasks: "Ärztlich sichten und bei Veränderungen erneut beurteilen, nach Dringlichkeit behandeln und die Transportfähigkeit herstellen.", status: ["Fläche für den Behandlungsplatz ist vorgesehen.", "Fläche und Einweisung werden vorbereitet.", "BHP arbeitet. Behandlungssektoren sind eingerichtet.", "Behandlung und Übergabe an den Abtransport laufen."], units: ["LNA", "GW-San"] },
  { id: "transport", name: "Transportorganisation", color: "#77dfaf", center: [116, 10], size: [66, 65], label: [116, -14], tasks: "Transportpriorität, geeignetes Rettungsmittel und bestätigte Klinikaufnahme abstimmen. Rettungsmittel am Halteplatz registrieren und gezielt abrufen.", status: ["Meldepunkt und Zufahrt sind vorgesehen.", "Halteplatz wird eingerichtet.", "Standplätze und Zielkliniken werden koordiniert.", "Gestaffelter Abtransport läuft. Ein- und Ausfahrt bleiben getrennt."], units: ["OrgL", "RTW", "KTW", "RTH"] },
] as const;

export const PHASES = [
  { at: 0, title: "Erster RTW & Absicherung", text: "Der erste RTW trifft allein ein und parkt außerhalb. Sein Trupp erkundet von dort; ein Betreten vor Freigabe ist nicht Teil der Übung." },
  { at: 15, title: "Freigabe, Vorsichtung & RTH", text: "Der Zugang zum freigegebenen Arbeitsbereich ist gesichert. Der erste RTW-Trupp sichtet an der Schadensstelle vor. LNA und OrgL koordinieren die weitere Versorgung; der RTH landet." },
  { at: 35, title: "Versorgung & Transportvorbereitung", text: "Der BHP versorgt nach Dringlichkeit. Trupps begleiten die Patienten zur Ladezone oder zum Hubschrauber." },
  { at: 55, title: "Verladung & Abtransport", text: "Die Besatzungen verladen die Patienten und starten gestaffelt zu den zugewiesenen Klinikzielen." },
] as const;

export const END = 80;
export const ARRIVAL_DURATION = 3.5;
export const EXIT_DURATION = 3.5;
export const BHP_OPEN = 28;
export const FIRST_RTW = "rtw1";
export const FIRST_RTW_MOVES = 43;
export const FIRST_RTW_REPOSITION_END = 47;
export const HAZARD_GATE = [-65, 16] as const;
export const FIRST_RTW_PARK = [-48, 34] as const;
export const SAFE_WAIT = [-59, 18] as const;
export const ACCESS_CLEARED_AT = 15;
export const FIRST_RTW_CASES = {
  3: { at: 20, point: [-91, 13] },
  7: { at: 23, point: [-96, 11] },
  9: { at: 26, point: [-101, 13] },
} as const satisfies Record<number, { at: number; point: MapPoint }>;
export const CATEGORY = {
  I: { color: "#ff747b", name: "Sofortbehandlung", total: 6 },
  II: { color: "#ffd86a", name: "Dringliche Behandlung", total: 2 },
  III: { color: "#7ce6a8", name: "Nicht dringliche Behandlung", total: 2 },
} as const;
export const CATEGORIES = ["I", "II", "III"] as const;

export const INBOUND: MapPoint[] = [[151, 70], [151, 58], [91, 58], [25, 58], [-47, 58], [-106, 58], [-106, 34]];
export const OUTBOUND: MapPoint[] = [[116, 31], [116, 48], [160, 48], [160, 70]];
export const PATIENT_ROUTE: MapPoint[] = [[-103, 13], [-82, 16], [-65, 16], [-50, 16], [-28, 29], [-5, 37], [12, 37], [42, 37], [69, 37], [91, 34], [116, 31]];
export const FISHBONE_YAW = -Math.PI / 4;
export const FISHBONE_BAYS = { rtw2: [98, 22], rtw1: [110, 22], rtw3: [122, 22], ktw: [134, 22] } as const satisfies Record<string, MapPoint>;

export const UNITS = [
  { id: "hlf", type: "HLF", call: "Florian Übung 1/46/1", kind: "fire", at: 10, to: [-118, 22], zone: "incident", job: "Absichern und technische Menschenrettung." },
  { id: "rw", type: "RW", call: "Florian Übung 1/52/1", kind: "fire", at: 13, to: [-94, 24], zone: "incident", job: "Technische Rettung mit Spezialgerät unterstützen." },
  { id: "elw1", type: "ELW 1", call: "Florian Übung 1/11/1", kind: "command", at: 12, to: [-75, 43], zone: "command", job: "Führung an der Einsatzstelle und Lagebild." },
  { id: "elw2", type: "ELW 2", call: "Florian Übung 2/12/1", kind: "command", at: 35, to: [-57, 43], zone: "command", job: "Führungsunterstützung, Funk und Dokumentation." },
  { id: FIRST_RTW, type: "RTW", call: "Rettung Übung 1/83/1", kind: "medical", at: 0, to: FIRST_RTW_PARK, bay: FISHBONE_BAYS.rtw1, zone: "collection", job: "Parkt außerhalb. Der Trupp geht erst nach Freigabe zur Vorsichtung an die Schadensstelle und begleitet den Patienten zur Ablage. Später übernimmt der RTW einen Kliniktransport.", leaves: 61, priority: 3 },
  { id: "nef", type: "NEF", call: "Rettung Übung 1/82/1", kind: "medical", at: 15, to: [-19, 38], zone: "collection", job: "Notärztliche Erstversorgung unterstützen." },
  { id: "lna", type: "LNA", call: "Leitender Notarzt", kind: "person", at: 17, to: [14, -1], zone: "treatment", job: "Medizinische Lage beurteilen und medizinische Maßnahmen koordinieren." },
  { id: "gwsan", type: "GW-San", call: "Rotkreuz Übung 1/25/1", kind: "medical", at: 24, to: [18, 49], zone: "treatment", job: "Personal und Material für den Aufbau des BHP bereitstellen." },
  { id: "orgl", type: "OrgL", call: "Organisatorischer Leiter", kind: "person", at: 16, to: [91, 18], zone: "transport", job: "Rettungsdienstliche Raumordnung, Kräfte und Transportablauf organisieren." },
  { id: "rtw2", type: "RTW", call: "Rettung Übung 2/83/1", kind: "medical", at: 30, to: FISHBONE_BAYS.rtw2, bay: FISHBONE_BAYS.rtw2, zone: "transport", job: "Transport auf Abruf. In der Übung der Abfahrt 01 zugeteilt.", leaves: 58, priority: 1 },
  { id: "rtw3", type: "RTW", call: "Rettung Übung 2/83/2", kind: "medical", at: 39, to: FISHBONE_BAYS.rtw3, bay: FISHBONE_BAYS.rtw3, zone: "transport", job: "Transport auf Abruf. In der Übung der Abfahrt 04 zugeteilt.", leaves: 62.5, priority: 4 },
  { id: "ktw", type: "KTW", call: "Rettung Übung 2/85/1", kind: "medical", at: 47, to: FISHBONE_BAYS.ktw, bay: FISHBONE_BAYS.ktw, zone: "transport", job: "Übernimmt nach Freigabe einen geeigneten Patienten. In der Übung Abfahrt 09.", leaves: 70, priority: 9 },
  { id: "rth", type: "RTH", call: "Christoph Übung · DRF H145", kind: "air", at: 29, to: [125, -49], zone: "transport", job: "Lufttransport nach Abstimmung mit Besatzung und Koordination. In der Übung Abfahrt 02.", leaves: 59.5, priority: 2 },
] as const;

export const VEHICLES: readonly Unit[] = UNITS;
export type Unit = { id: string; type: string; call: string; kind: "fire" | "command" | "medical" | "person" | "air"; at: number; to: MapPoint; bay?: MapPoint; zone: ZoneId | "command"; job: string; leaves?: number; priority?: number };

export const PATIENTS = CATEGORIES.flatMap((category, typeIndex) =>
  Array.from({ length: CATEGORY[category].total }, (_, index) => {
    const priority = index + CATEGORIES.slice(0, typeIndex).reduce((sum, sk) => sum + CATEGORY[sk].total, 0) + 1;
    const firstCase = FIRST_RTW_CASES[priority as keyof typeof FIRST_RTW_CASES];
    const release = priority === 3 ? 35 : priority === 7 ? 33 : priority === 9 ? 37 : 26 + priority * 1.04;
    const triage = firstCase?.at ?? release - 3.8;
    const treatment = Math.max(release + 4.5, 33 + index * 1.28 + typeIndex * 2.5);
    // The scenario abstracts extra transport teams and only models representative vehicles.
    const departure = priority <= 6 ? 58 + (priority - 1) * 1.5 : priority <= 8 ? 66 + (priority - 7) * 1.7 : 70 + (priority - 9) * 2;
    return { id: `P${String(priority).padStart(2, "0")}`, category, release, firstCase, triage, treatment, staging: departure - (category === "I" ? 7 : 6), departure, priority,
      vehicle: priority === 2 ? "RTH" : category === "III" ? "KTW" : "RTW",
      travelMinutes: priority === 2 ? 11 : category === "I" ? (index % 2 ? 22 : 16) : category === "II" ? 24 : 28,
      clinic: category === "I" ? (index % 2 ? "Klinikum Mitte · Traumazentrum" : "Klinikum Nord · Traumazentrum") : category === "II" ? "Klinikum West · Notaufnahme" : "Klinik Süd · Notaufnahme",
    };
  }),
);
export type Patient = typeof PATIENTS[number];
export const PATIENT_TOTAL = PATIENTS.length;

export function firstRtwAssessment(minute: number) {
  return PATIENTS.find(patient => patient.firstCase && minute >= patient.triage - 1 && minute < patient.triage + .48);
}

export function unitAction(unit: Unit, minute: number) {
  const parked = unit.at + ARRIVAL_DURATION;
  const end = unit.leaves ?? Infinity;
  const action = (name: string, from: number, to: number) => ({ name, progress: Number.isFinite(to) ? Math.min(1, Math.max(0, (minute - from) / (to - from))) : 1 });
  if (minute < unit.at) return action("Noch nicht eingetroffen", 0, unit.at);
  if (minute < parked) return action(unit.kind === "air" ? "Anflug & Landung" : unit.id === FIRST_RTW ? "Anfahrt · Parken außerhalb" : "Anfahrt & Einparken", unit.at, parked);
  if (unit.kind === "person") return action("Führung im Abschnitt", parked, Infinity);
  if (minute < parked + 2.2) return action("Besatzung steigt aus", parked, parked + 2.2);
  if (unit.id === FIRST_RTW) {
    const assessment = firstRtwAssessment(minute);
    if (assessment) return action(minute < assessment.triage ? "Vorsichtung an der Schadensstelle" : "Sichtungskarte wird angebracht", assessment.triage - 1, assessment.triage + .48);
    if (minute < ACCESS_CLEARED_AT) return action("Erkundung von außen · wartet auf Freigabe", parked + 2.2, ACCESS_CLEARED_AT);
    if (minute < 27.3) return action(minute < 19 ? "Trupp geht durch den freigegebenen Zugang" : "Trupp geht zum nächsten Patienten", ACCESS_CLEARED_AT, 27.3);
    if (minute < 29.5) return action("Erste Maßnahmen am Patienten", 27.3, 29.5);
    if (minute < 32) return action("Erstversorgung & Tragenaufnahme", 29.5, 32);
    if (minute < 35) return action("Trupp bringt Patienten zur Ablage", 32, 35);
    if (minute < 38) return action("Übergabe an der Patientenablage", 35, 38);
    if (minute < FIRST_RTW_MOVES - 2) return action("Trupp kehrt zum ersten RTW zurück", 38, FIRST_RTW_MOVES - 2);
    if (minute < FIRST_RTW_MOVES) return action("Besatzung steigt wieder ein", FIRST_RTW_MOVES - 2, FIRST_RTW_MOVES);
    if (minute < FIRST_RTW_REPOSITION_END) return action("Wechsel in die Fischgräten-Aufstellung", FIRST_RTW_MOVES, FIRST_RTW_REPOSITION_END);
  }
  if (minute >= end + EXIT_DURATION) return action("Auf dem Weg zur Zielklinik", end, end + EXIT_DURATION);
  if (minute >= end) return action(unit.kind === "air" ? "Abheben zur Zielklinik" : "Abfahrt zur Zielklinik", end, end + EXIT_DURATION);
  if (minute >= end - 2.8) return action("Patient wird verladen", end - 2.8, end);
  if (minute >= end - 7) return action("Trupp übernimmt den Patienten", end - 7, end - 2.8);
  return action(unit.kind === "fire" ? "Absichern & technische Rettung" : unit.kind === "command" ? "Lageführung vor Ort" : unit.leaves ? "Bereit zur Übernahme" : "Besatzung im Abschnitt", parked + 2.2, Infinity);
}

export function station(patient: Patient, minute: number): ZoneId | "departed" {
  if (minute < patient.release) return "incident";
  if (minute < patient.treatment) return "collection";
  if (minute < patient.staging) return "treatment";
  if (minute < patient.departure) return "transport";
  return "departed";
}

export function snapshot(minute: number, confirmedOnly = false) {
  const counts = Object.fromEntries([...ZONES.map(zone => zone.id), "departed"].map(id => [id, { I: 0, II: 0, III: 0 }])) as Record<ZoneId | "departed", Record<Category, number>>;
  for (const patient of PATIENTS) if (!confirmedOnly || minute >= patient.triage) counts[station(patient, minute)][patient.category]++;
  return counts;
}

export function phaseAt(minute: number) {
  return Math.max(0, PHASES.findLastIndex(phase => phase.at <= minute));
}

export function formatTime(minute: number) {
  const whole = Math.floor(minute + 1e-6);
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")} h`;
}
