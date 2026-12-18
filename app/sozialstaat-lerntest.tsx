"use client";

import { useEffect, useId, useRef, useState } from "react";
import { loadSozialstaatAnswers, MAX_SOZIALSTAAT_ANSWER, saveSozialstaatAnswers } from "./lib/sozialstaat-answers";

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

export default function SozialstaatLerntest({ userId }: { userId: string | null }) {
  const id = useId();
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [stored, setStored] = useState<Record<number, string>>({});
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(userId ? "loading" : "ready");
  const [retry, setRetry] = useState(0);
  const [status, setStatus] = useState<Partial<Record<number, "saving" | "error">>>({});
  const savingRef = useRef(new Set<number>());
  const answered = tasks.filter((_, index) => answers[index]?.trim()).length;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    void loadSozialstaatAnswers(userId).then(saved => {
      if (!active) return;
      setAnswers(saved);
      setStored(saved);
      setLoadState("ready");
    }).catch(() => { if (active) setLoadState("error"); });
    return () => { active = false; };
  }, [userId, retry]);

  async function save(index: number) {
    const answer = answers[index] ?? "";
    if (!userId || loadState !== "ready" || answer === (stored[index] ?? "") || savingRef.current.has(index)) return;
    savingRef.current.add(index);
    setStatus(previous => ({ ...previous, [index]: "saving" }));
    try {
      await saveSozialstaatAnswers(userId, { [index]: answer });
      setStored(previous => ({ ...previous, [index]: answer }));
      setStatus(previous => ({ ...previous, [index]: undefined }));
    } catch {
      setStatus(previous => ({ ...previous, [index]: "error" }));
    } finally {
      savingRef.current.delete(index);
    }
  }

  return <details className="legal-exam-panel sozialstaat-test">
    <summary>Leistungskontrolle · Sozialstaat und soziale Sicherung</summary>
    <div>
      <p><strong>{tasks.length} Aufgaben · 45 Minuten laut Vorlage</strong></p>
      <aside className="legal-key">
        <h3>Fallbeispiel: Familie Schneider</h3>
        <p>Herr Schneider ist 59 Jahre alt und arbeitet im Lager. Er stürzt während der Arbeit, bricht sich kompliziert das Bein und wird voraussichtlich längere Zeit arbeitsunfähig sein.</p>
        <p>Er hat eine private Berufsunfähigkeitsversicherung. Seine Mutter braucht im Alltag Hilfe und möchte einen Pflegegrad beantragen. Nach über 40 Berufsjahren plant Herr Schneider seinen Ruhestand.</p>
      </aside>
      <p>Schreibe erst deine eigene Antwort und klappe dann die Musterlösung zum Vergleichen auf. {userId ? "Tippe im jeweiligen Antwortfeld auf den Haken, um diese Antwort im Lernkonto zu speichern." : "Ohne Lernkonto bleiben deine Antworten nur offen, solange du auf dieser Seite bleibst."}</p>
      {loadState === "loading" && <p role="status">Gespeicherte Antworten werden geladen …</p>}
      {loadState === "error" && <p role="status">Gespeicherte Antworten konnten nicht geladen werden. <button className="secondary-button" type="button" onClick={() => { setLoadState("loading"); setRetry(count => count + 1); }}>Erneut versuchen</button></p>}
      <ol className="legal-exam-group sozialstaat-test-tasks">
        {tasks.map(([question, solution], index) => {
          const value = answers[index] ?? "";
          const changed = value !== (stored[index] ?? "");
          const saved = !changed && Boolean(stored[index]);
          const currentStatus = status[index];
          return <li key={question}>
          <label htmlFor={`${id}-${index}`}>{question}</label>
          <div className={userId ? "sozialstaat-answer-field has-save" : "sozialstaat-answer-field"}>
          <textarea id={`${id}-${index}`} rows={3} maxLength={MAX_SOZIALSTAAT_ANSWER} disabled={loadState !== "ready"} value={value} spellCheck={!saved} placeholder="Antwort eingeben …"
            onChange={(event) => {
              const answer = event.currentTarget.value;
              setStatus(previous => previous[index] === "error" ? { ...previous, [index]: undefined } : previous);
              setAnswers(current => ({ ...current, [index]: answer }));
            }} />
          {userId && <button className="sozialstaat-answer-save" type="button" data-saved={saved}
            aria-label={saved ? `Antwort ${index + 1} gespeichert` : `Antwort ${index + 1} speichern`}
            title={saved ? "Gespeichert" : "Antwort speichern"}
            disabled={loadState !== "ready" || !changed || currentStatus === "saving"} onClick={() => void save(index)}>
            <span aria-hidden="true">{currentStatus === "saving" ? "…" : "✓"}</span>
          </button>}
          </div>
          {userId && <small className="sozialstaat-answer-status" role="status">{currentStatus === "saving" ? "Wird gespeichert …" : currentStatus === "error" ? "Speichern fehlgeschlagen. Tippe erneut auf den Haken." : saved ? "Im Lernkonto gespeichert." : changed ? "Noch nicht gespeichert." : ""}</small>}
          <details className="legal-case-solution">
            <summary>Musterlösung anzeigen</summary>
            <div><p>{solution}</p></div>
          </details>
        </li>;
        })}
      </ol>
      <p role="status">{answered} von {tasks.length} Aufgaben ausgefüllt</p>
      <p><small>Vorlage: Annett Weise, DRK Bildungswerk, Dezember 2026.</small></p>
    </div>
  </details>;
}
