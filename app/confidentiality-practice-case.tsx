"use client";

import { useId, useState } from "react";

const stations = [
  {
    name: "Polizei",
    request: "„Hat er Ihnen gesagt, wie viel Alkohol er getrunken hat?“",
    options: ["Die Menge nennen, weil die Polizei den Unfall aufnimmt.", "Keine Auskunft über seine Angaben geben.", "Nur bestätigen, dass Alkohol im Spiel war."],
    correct: 1,
    reason: "Die Angaben zum Alkoholkonsum sind ein Berufsgeheimnis. Die bloße Nachfrage zur Unfallaufnahme berechtigt nicht zur Weitergabe. Im Fall fehlen Einwilligung und eine andere Offenbarungsbefugnis.",
  },
  {
    name: "Angehörige",
    request: "Die volljährige Schwester fragt am Telefon: „In welches Krankenhaus kommt er, und was hat er?“ Ihre Identität ist geklärt.",
    options: ["Die Zielklinik und den medizinischen Befund nennen.", "Gar nichts sagen, weil Angehörige nie Auskunft erhalten dürfen.", "Nur die Zielklinik nennen."],
    correct: 2,
    reason: "Der Patient hat nur erlaubt, seiner Schwester die Zielklinik zu nennen. Die Einwilligung gilt für diese Empfängerin und diese Information – nicht für Befunde oder Angaben zum Alkohol.",
  },
  {
    name: "Aufnehmende Klinik",
    request: "Das zuständige Behandlungsteam bittet bei der Übergabe um die relevanten Einsatzinformationen.",
    options: ["Relevante Befunde, Maßnahmen und die Angabe zum Alkoholkonsum weitergeben, soweit sie für die Versorgung wichtig ist.", "Nur Name und Alter nennen und alle Befunde verschweigen.", "Vorsorglich alle privaten Angaben erzählen, auch ohne Behandlungsbezug."],
    correct: 0,
    reason: "Der Patient stimmt der Übergabe zu. Das Behandlungsteam erhält die für die Weiterbehandlung nötigen Daten, zum Beispiel Unfallmechanismus, Befunde und Maßnahmen. Die Selbstauskunft zum Alkohol kann für die Einordnung relevant sein; sie wird als Angabe des Patienten übergeben, nicht als gesicherter Befund.",
  },
] as const;

const blank = () => stations.map((): number | null => null);

export default function ConfidentialityPracticeCase() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(blank);
  const titleId = useId();
  const station = stations[step];
  const answer = answers[step];

  return <details className="legal-recall-card confidentiality-case">
    <summary>Interaktiver Einsatzfall · Eine Lage, drei Empfänger</summary>
    <div className="confidentiality-case-body">
      <p className="confidentiality-scenario"><strong>Die Lage:</strong> Nach einem Verkehrsunfall versorgst du einen wachen, einwilligungsfähigen Erwachsenen. Er berichtet von Alkoholkonsum. Er stimmt der medizinischen Übergabe an die Klinik zu und bittet dich, seiner Schwester am Telefon <strong>nur die Zielklinik</strong> zu nennen. Für die routinemäßige Polizeinachfrage gibt es in diesem Fall keine Einwilligung, keine besondere gesetzliche Befugnis und keine akute Gefahr.</p>
      <div className="confidentiality-stations" role="group" aria-label="Empfänger auswählen">
        {stations.map(({name}, index) => <button key={name} type="button" aria-pressed={step===index} onClick={()=>setStep(index)}>{index+1}. {name}{answers[index]!==null && <span aria-label=" beantwortet"> · ✓</span>}</button>)}
      </div>
      <div className="confidentiality-question">
        <h4 id={titleId}>{station.name}: Was darfst du in diesem Fall sagen?</h4>
        <p>{station.request}</p>
        <div className="confidentiality-options" role="group" aria-labelledby={titleId}>
          {station.options.map((option, index) => <button type="button" key={option} aria-pressed={answer===index} disabled={answer!==null} onClick={()=>setAnswers(previous=>previous.map((value,i)=>i===step?index:value))}>{option}</button>)}
        </div>
        <div aria-live="polite">
          {answer!==null && <div className="confidentiality-feedback" data-correct={answer===station.correct}>
            <strong>{answer===station.correct?"Richtig":"Nicht ganz"}</strong>
            <p><b>Lösung:</b> {station.options[station.correct]}</p><p><b>Warum:</b> {station.reason}</p>
          </div>}
        </div>
      </div>
      <div className="confidentiality-controls">
        <button type="button" onClick={()=>{setAnswers(blank());setStep(0);}}>Fall neu starten</button>
        {answer!==null && step<stations.length-1 && <button type="button" onClick={()=>setStep(step+1)}>Zum nächsten Empfänger →</button>}
      </div>
    </div>
  </details>;
}
