"use client";

import { useId, useState } from "react";

// Nach der Leistungskontrolle „Sozialstaat und soziale Sicherung“ von Annett Weise.
const tasks = [
  ["Erkläre, was unter einem Sozialstaat zu verstehen ist.",
    "Der Staat sorgt für soziale Sicherheit und ermöglicht gesellschaftliche Teilhabe. Er schützt Menschen vor sozialen Notlagen, etwa durch Sozialversicherungen und staatliche Hilfen. Grundlage: Art. 20 Abs. 1 GG."],
  ["Nenne vier Lebensrisiken, gegen die der Sozialstaat absichert.",
    "Krankheit, Arbeitslosigkeit, Pflegebedürftigkeit und Arbeitsunfall. Weitere mögliche Beispiele sind Alter und Erwerbsminderung."],
  ["Ordne Altersrente, Bürgergeld, Beamtenpension und Arbeitslosengeld I jeweils einem der drei Sicherungsprinzipien zu.",
    "Versicherungsprinzip: Altersrente aus der gesetzlichen Rentenversicherung und Arbeitslosengeld I. Versorgungsprinzip: Beamtenpension. Fürsorgeprinzip: bedarfsabhängige Grundsicherung nach dem SGB II (in der Vorlage: Bürgergeld)."],
  ["Was gilt in der gesetzlichen Krankenversicherung als Krankheit? Definiere den Begriff.",
    "Ein regelwidriger körperlicher oder psychischer Zustand, der ärztliche Behandlung erfordert oder arbeitsunfähig macht."],
  ["Nenne drei Leistungen der gesetzlichen Krankenversicherung.",
    "Zum Beispiel ärztliche Behandlung, Krankenhausbehandlung und Versorgung mit Arzneimitteln."],
  ["Prüfe am Fall Schneider: Liegt ein Versicherungsfall der gesetzlichen Unfallversicherung vor? Begründe.",
    "Ja, nach dem Sachverhalt liegt ein Arbeitsunfall nahe (§ 8 SGB VII): Herr Schneider ist als Beschäftigter versichert. Bei seiner Arbeit stürzt er und erleidet dadurch einen Beinbruch. Entscheidend ist der Zusammenhang mit der versicherten Tätigkeit, nicht allein der Zeitpunkt während der Arbeitszeit."],
  ["Nenne drei Versicherungsfälle und drei Leistungen der gesetzlichen Unfallversicherung.",
    "Prüfungsbeispiele: Arbeitsunfall im Betrieb, Wegeunfall und Berufskrankheit. Rechtlich ist der Wegeunfall eine Form des Arbeitsunfalls; § 7 SGB VII nennt Arbeitsunfälle und Berufskrankheiten. Drei Leistungen: Heilbehandlung, Leistungen zur Teilhabe am Arbeitsleben und Verletztengeld."],
  ["Warum ist bei Herrn Schneiders Unfall die gesetzliche Unfallversicherung und nicht die Krankenkasse für die Unfallfolgen vorrangig zuständig?",
    "Die Behandlung des Beinbruchs ist eine Leistung wegen eines versicherten Arbeitsunfalls. Dafür ist der Unfallversicherungsträger zuständig. Für solche Leistungen besteht kein Anspruch gegen die gesetzliche Krankenkasse (§ 11 Abs. 5 SGB V)."],
  ["Beschreibe, wie ein Pflegegrad beantragt, begutachtet und festgestellt wird.",
    "Antrag bei der Pflegekasse stellen. Der Medizinische Dienst (oder beauftragte unabhängige Gutachter) beurteilt, wie selbstständig die Person im Alltag ist. Die Pflegekasse entscheidet auf Grundlage des Gutachtens über den Pflegegrad und schickt einen Bescheid."],
  ["Nenne vier Aufgaben oder Leistungen der gesetzlichen Rentenversicherung.",
    "Altersrente, Erwerbsminderungsrente, Hinterbliebenenrente und Rehabilitation."],
  ["Vergleiche die private Berufsunfähigkeitsversicherung mit den Leistungen der gesetzlichen Renten- oder Unfallversicherung.",
    "Private Berufsunfähigkeitsversicherung: Entscheidend ist nach Vertrag der zuletzt ausgeübte Beruf; bei erfüllten Bedingungen gibt es die vereinbarte Rente. Gesetzliche Rentenversicherung: Bei Erwerbsminderung zählt grundsätzlich die Leistungsfähigkeit auf dem allgemeinen Arbeitsmarkt. Gesetzliche Unfallversicherung: Sie leistet bei Arbeits- oder Wegeunfällen und Berufskrankheiten, etwa mit Heilbehandlung oder einer Unfallrente, wenn die Voraussetzungen erfüllt sind."],
  ["Nimm begründet Stellung: Reicht private Vorsorge aus, oder braucht es daneben eine gesetzliche Sozialversicherung?",
    "Gesetzliche Sozialversicherung bleibt notwendig: Viele tragen gemeinsam Risiken, die Einzelne kaum finanzieren können. Rein private Vorsorge hängt von Einkommen, Gesundheitszustand und Vertrag ab. Sie kann Versorgungslücken ergänzen, ersetzt aber nicht die gemeinsame Grundabsicherung."],
] as const;

export default function SozialstaatLerntest() {
  const id = useId();
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const answered = tasks.filter((_, index) => answers[index]?.trim()).length;

  return <details className="legal-exam-panel sozialstaat-test">
    <summary>Leistungskontrolle · Sozialstaat und soziale Sicherung</summary>
    <div>
      <p><strong>{tasks.length} Aufgaben · 45 Minuten laut Vorlage</strong></p>
      <aside className="legal-key">
        <h3>Fallbeispiel: Familie Schneider</h3>
        <p>Herr Schneider ist 59 Jahre alt und arbeitet im Lager. Er stürzt während der Arbeit, bricht sich kompliziert das Bein und wird voraussichtlich längere Zeit arbeitsunfähig sein.</p>
        <p>Er hat eine private Berufsunfähigkeitsversicherung. Seine Mutter braucht im Alltag Hilfe und möchte einen Pflegegrad beantragen. Nach über 40 Berufsjahren plant Herr Schneider seinen Ruhestand.</p>
      </aside>
      <p>Schreibe erst deine eigene Antwort und klappe dann die Musterlösung zum Vergleichen auf. Deine Eingaben bleiben beim Zuklappen erhalten, solange du auf dieser Seite bleibst. Es wird nichts abgeschickt.</p>
      <ol className="legal-exam-group sozialstaat-test-tasks">
        {tasks.map(([question, solution], index) => <li key={question}>
          <label htmlFor={`${id}-${index}`}>{question}</label>
          <textarea id={`${id}-${index}`} rows={3} value={answers[index] ?? ""} placeholder="Antwort eingeben …"
            onChange={(event) => {
              const answer = event.currentTarget.value;
              setAnswers(current => ({ ...current, [index]: answer }));
            }} />
          <details className="legal-case-solution">
            <summary>Musterlösung anzeigen</summary>
            <div><p>{solution}</p></div>
          </details>
        </li>)}
      </ol>
      <p role="status">{answered} von {tasks.length} Aufgaben ausgefüllt</p>
      <p><small>Vorlage: Annett Weise, DRK Bildungswerk, Dezember 2026.</small></p>
    </div>
  </details>;
}
