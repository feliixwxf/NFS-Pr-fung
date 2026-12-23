import type { LegalFlashcard, LegalQuestion } from "./rechtskunde-data";

export const thuerbkgFlashcards: LegalFlashcard[] = [
  { id: "thuerbkg-card-01", area: "ThürBKG", question: "Welche drei Aufgabenbereiche regelt das ThürBKG?", answer: "Brandschutz, Allgemeine Hilfe und Katastrophenschutz (§ 1). Technische Rettung nach einem Verkehrsunfall ist ein Beispiel für Allgemeine Hilfe." },
  { id: "thuerbkg-card-02", area: "ThürBKG", question: "Wer ist für örtlichen und überörtlichen Brandschutz und Allgemeine Hilfe zuständig?", answer: "Die Gemeinde ist örtlich zuständig, der Landkreis überörtlich (§ 2)." },
  { id: "thuerbkg-card-03", area: "ThürBKG", question: "Wie heißen die drei Ebenen der Katastrophenschutzbehörden?", answer: "Untere: Landkreise und kreisfreie Städte. Obere: Landesverwaltungsamt. Oberste: zuständiges Ministerium (§ 33)." },
  { id: "thuerbkg-card-04", area: "ThürBKG", question: "Was unterscheidet § 29 von § 30 ThürBKG?", answer: "§ 29 regelt die Gesamteinsatzleitung. § 30 regelt die Einsatzleitung direkt am Gefahren- oder Schadensort." },
  { id: "thuerbkg-card-05", area: "ThürBKG", question: "Welche zwei Merkmale machen ein Ereignis zur Katastrophe nach § 32?", answer: "Ungewöhnliches Ausmaß der Gefährdung oder Schädigung geschützter Güter, etwa Leben, Gesundheit oder lebensnotwendiger Versorgung. Außerdem ist das Zusammenwirken mehrerer Stellen und Kräfte unter einheitlicher Leitung nötig." },
  { id: "thuerbkg-card-06", area: "ThürBKG", question: "Wer stellt den Katastrophenfall fest und wer leitet den Einsatz?", answer: "Eintritt und Ende stellt die untere Katastrophenschutzbehörde fest (§ 41). Den Einsatz leitet die zuständige Katastrophenschutzbehörde (§ 42)." },
  { id: "thuerbkg-card-07", area: "ThürBKG", question: "Was unterscheidet bei einem MANV ThürRettG und ThürBKG?", answer: "Das ThürRettG regelt die rettungsdienstliche Versorgung. Das ThürBKG regelt unter anderem die technische Gefahrenabwehr und den Katastrophenschutz. Ein MANV ist nicht automatisch ein Katastrophenfall." },
  { id: "thuerbkg-card-08", area: "ThürBKG", question: "Was gehört zur Katastrophenschutz-Vorsorge, und was muss ein Krankenhaus vorbereiten?", answer: "Zur Vorsorge gehören etwa Einheiten, Alarm- und Einsatzpläne sowie Übungen. Stationäre Gesundheitseinrichtungen brauchen eigene Alarm- und Einsatzpläne und regelmäßige Übungen (§ 43)." },
];

export const thuerbkgQuestions: LegalQuestion[] = [
  {
    id: "thuerbkg-q-01", difficulty: 3, mode: "multiple",
    prompt: "Nach einer Karambolage werden 28 Verletzte gemeldet. Die Leitstelle löst MANV aus und fordert Unterstützung aus dem Nachbarkreis an. Welche rechtlichen Schlüsse sind zulässig?",
    options: [
      { text: "Mit der überörtlichen Nachforderung stellt die Leitstelle zugleich den Katastrophenfall fest." },
      { text: "Die Patientenzahl allein erfüllt nicht die Katastrophendefinition.", correct: true },
      { text: "Für § 32 zählen das außergewöhnliche Ausmaß und ob die Gefahr nur unter einheitlicher Leitung abgewehrt werden kann.", correct: true },
      { text: "Unterstützung aus dem Nachbarkreis ist erst nach der Feststellung einer Katastrophe zulässig." },
    ],
    source: "MANV-Alarmierung, überörtliche Hilfe und die formale Feststellung nach § 41 sind zu unterscheiden. Ob die Lage die Katastrophendefinition erfüllt, richtet sich nach § 32 ThürBKG.",
  },
  {
    id: "thuerbkg-q-02", difficulty: 3, mode: "multiple",
    prompt: "Ein Industriebrand betrifft mehrere Gemeinden desselben Landkreises. Die Maßnahmen müssen einheitlich koordiniert werden. Ein Katastrophenfall ist noch nicht festgestellt. Welche Aussagen treffen zu?",
    options: [
      { text: "Die Gesamteinsatzleitung kann beim Landrat oder einer beauftragten Person liegen.", correct: true },
      { text: "Sobald mehrere Gemeinden betroffen sind, gibt es keine Einsatzleitung mehr am Schadensort." },
      { text: "Gesamteinsatzleitung und Einsatzleitung am Schadensort bleiben unterschiedliche Funktionen.", correct: true },
      { text: "Die Weisungsbefugnis der Gesamteinsatzleitung gegenüber der Einsatzleitung am Schadensort entsteht erst mit der Katastrophenfeststellung." },
    ],
    source: "§ 29 ThürBKG regelt die Gesamteinsatzleitung einschließlich Weisungsbefugnis; § 30 regelt die Einsatzleitung am Ort. Eine formelle Katastrophenfeststellung ist dafür keine Voraussetzung.",
  },
  {
    id: "thuerbkg-q-03", difficulty: 3, mode: "multiple",
    prompt: "Hochwasser gefährdet Trinkwasserversorgung und Stromversorgung einer kreisfreien Stadt in ungewöhnlichem Ausmaß. Die Gefahrenabwehr gelingt nur unter einheitlicher Leitung vieler Stellen. Welche Aussagen sind richtig?",
    options: [
      { text: "Ohne bereits verletzte Menschen ist § 32 nicht anwendbar." },
      { text: "Auch die Gefährdung der lebensnotwendigen Versorgung kann die Voraussetzungen des § 32 erfüllen.", correct: true },
      { text: "Die kreisfreie Stadt ist untere Katastrophenschutzbehörde und stellt Eintritt und Ende fest.", correct: true },
      { text: "Mit der Feststellung geht die Einsatzleitung automatisch auf das Ministerium über." },
    ],
    source: "§ 32 umfasst unter anderem die lebensnotwendige Versorgung. § 33 ordnet die Behördenebenen zu, § 41 regelt die Feststellung und § 42 die Einsatzleitung durch die zuständige Katastrophenschutzbehörde.",
  },
  {
    id: "thuerbkg-q-04", difficulty: 3, mode: "multiple",
    prompt: "Bei einer gemeinsamen Übung argumentiert ein Krankenhaus, ein Landkreis-Alarmplan ersetze den eigenen Klinikplan. Welche Zuordnungen sind richtig?",
    options: [
      { text: "Eigene Alarm- und Einsatzpläne der stationären Gesundheitseinrichtung gehören zur Vorbereitung.", correct: true },
      { text: "Wiederkehrende Übungen sind Teil der Vorbereitung und nicht erst nach Feststellung eines Katastrophenfalls relevant.", correct: true },
      { text: "Das Krankenhaus muss nur dann vorsorgen, wenn es selbst den Katastrophenfall feststellen darf." },
      { text: "Die bloße Teilnahme an einer Übung des Landkreises ersetzt den eigenen Klinikplan." },
    ],
    source: "§ 43 ThürBKG regelt eigene institutionelle Vorbereitung. Die Pläne der Einrichtung und die behördlichen Pläne werden aufeinander abgestimmt; sie ersetzen einander nicht.",
  },
  {
    id: "thuerbkg-q-05", difficulty: 3, mode: "multiple",
    prompt: "Ein RTW-Team versorgt Eingeklemmte an einer Unfallstelle. Die Feuerwehr organisiert technische Rettung und Absperrung. Welche Aussagen grenzen die Rechtsgrundlagen richtig ab?",
    options: [
      { text: "Die medizinische Notfallrettung richtet sich organisatorisch nach dem ThürRettG.", correct: true },
      { text: "Die technische Rettung ist ein Beispiel für Allgemeine Hilfe nach dem ThürBKG.", correct: true },
      { text: "Sobald die Feuerwehr vor Ort ist, gilt das ThürRettG für die Patientenversorgung nicht mehr." },
      { text: "Eine Absperrung ist erst nach Feststellung eines Katastrophenfalls vom ThürBKG erfasst." },
    ],
    source: "Bei derselben Lage können beide Gesetze einschlägig sein. Das ThürBKG regelt Allgemeine Hilfe bereits unterhalb der Katastrophenschwelle und sieht in § 31 Befugnisse am Schadensort vor.",
  },
  {
    id: "thuerbkg-q-06", difficulty: 3, mode: "multiple",
    prompt: "Ein Gefahrstoffereignis bedroht das Gebiet mehrerer unterer Katastrophenschutzbehörden und erfordert zentrale Maßnahmen. Welche Zuordnungen nach §§ 33–34 treffen zu?",
    options: [
      { text: "Das Landesverwaltungsamt ist die oberste Katastrophenschutzbehörde." },
      { text: "Die obere Katastrophenschutzbehörde ist für eine solche kreisübergreifende Gefahrenlage mit zentralem Maßnahmenbedarf zuständig.", correct: true },
      { text: "Das zuständige Ministerium ist die oberste Katastrophenschutzbehörde.", correct: true },
      { text: "Landkreise und kreisfreie Städte bleiben als Behörden formal der unteren Ebene zugeordnet.", correct: true },
    ],
    source: "§ 33 unterscheidet untere, obere und oberste Behördenebene. § 34 Abs. 2 regelt die Zuständigkeit der oberen Behörde bei Gefahren für mehrere Gebiete, die zentrale Maßnahmen erfordern.",
  },
];

export function thuerbkgExamSlice(attempt: number) {
  const offset = ((attempt - 1) * 2) % thuerbkgQuestions.length;
  return thuerbkgQuestions.slice(offset, offset + 2);
}
