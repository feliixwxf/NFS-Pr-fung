"use client";

import { useId, useState } from "react";

const start = {
  label: "Ausgangslage",
  scene: "Ein erwachsener Patient ist nach einem Sturz mit Kopfaufprall wach und nennt Name, Ort und Datum. Er sagt: „Ich fahre nicht mit.“ Das Team empfiehlt wegen der Befunde eine Abklärung in der Klinik. Eine Aufklärung hat noch nicht stattgefunden.",
  question: "Was klärst du, bevor du die Ablehnung als wirksam einordnest?",
  options: ["Ob er ein Formular unterschreibt. Mehr ist nicht nötig.", "Ob er nach verständlicher Aufklärung die Risiken für sich versteht, seine Möglichkeiten abwägen und seine Entscheidung äußern kann.", "Nur, ob er zu Person, Ort und Zeit orientiert ist."],
  correct: 1,
  reason: "Wachheit, Orientierung und Unterschrift allein reichen nicht. Einwilligungsfähigkeit wird für diese konkrete Entscheidung geprüft. Bitte ihn zum Beispiel, die Risiken einer Ablehnung in eigenen Worten zu erklären.",
} as const;

const variants = [
  {
    label: "A · Der Patient versteht das Risiko",
    scene: "Nach verständlicher Aufklärung kann er erklären, dass eine ernsthafte Verletzung trotz zunächst erträglicher Beschwerden möglich ist. Er wägt die Möglichkeiten nachvollziehbar ab und lehnt den Transport weiterhin freiwillig ab. Es gibt keine Hinweise auf eingeschränkte Einwilligungsfähigkeit oder eine andere Eingriffsbefugnis.",
    question: "Wie gehst du mit der Ablehnung um?",
    options: ["Transport gegen seinen Willen, weil die Klinikabklärung medizinisch sinnvoll ist.", "Nur eine Unterschrift holen und gehen.", "Den Willen respektieren, bei weiter bestehender Hilfsnotwendigkeit nach VFA den Telenotarzt einbinden und Rückkehrhinweise sowie Dokumentation sichern."],
    correct: 2,
    reason: "Eine riskante Entscheidung ist nicht automatisch unwirksam. Informiert und einwilligungsfähig darf er den empfohlenen Transport ablehnen. Verständliche Rückkehrhinweise und Dokumentation sind wichtig; die Unterschrift ersetzt das Gespräch nicht.",
  },
  {
    label: "B · Der Zustand verschlechtert sich",
    scene: "Noch bevor die Aufklärung abgeschlossen oder eine wirksame Ablehnung geklärt ist, wird der Patient zunehmend schläfrig und kann keinen zusammenhängenden Satz mehr bilden. Er kann die Situation nicht erfassen oder abwägen. Die medizinische Versorgung ist unaufschiebbar. Eine passende Patientenverfügung, eine wirksame frühere Ablehnung oder andere entgegenstehende Hinweise sind nicht bekannt; eine Vertretung ist nicht rechtzeitig erreichbar.",
    question: "Worauf stützt du die Entscheidung jetzt?",
    options: ["Erneut beurteilen, ärztliche Unterstützung nach örtlicher Vorgabe einbinden und unaufschiebbare Maßnahmen am mutmaßlichen Patientenwillen ausrichten.", "Das erste „Ich fahre nicht mit“ ungeprüft als wirksame Ablehnung behandeln.", "Fehlende Einwilligungsfähigkeit erlaubt automatisch Fixierung und Zwangstransport."],
    correct: 0,
    reason: "Die Einwilligungsfähigkeit fehlt jetzt für diese Entscheidung; eine frühere wirksame Ablehnung ist für diese Variante nicht festgestellt. Bei unaufschiebbaren Maßnahmen darf nach § 630d Abs. 1 Satz 4 BGB nach mutmaßlichem Willen gehandelt werden. Ein bekannter entgegenstehender Patientenwille hätte berücksichtigt werden müssen. Zwang oder Fixierung sind dadurch nicht pauschal erlaubt.",
  },
  {
    label: "C · Alkoholgeruch nach einem Sturz",
    scene: "Bei einem anderen Einsatz riecht eine erwachsene Patientin nach Alkohol und möchte nach einem Sturz nicht mitfahren. Sie ist wach, antwortet aber widersprüchlich. Ob sie die Befunde und die möglichen Folgen versteht, ist noch offen.",
    question: "Was folgt aus Alkoholgeruch und widersprüchlichen Antworten?",
    options: ["Sie ist sicher einwilligungsunfähig, weil sie nach Alkohol riecht.", "Die konkrete Einwilligungsfähigkeit prüfen, mögliche andere Ursachen der Auffälligkeiten mitdenken und bei fortbestehenden Zweifeln ärztliche Unterstützung nach VFA einbinden.", "Sie ist wach, also ist ihre Ablehnung automatisch wirksam."],
    correct: 1,
    reason: "Weder Alkoholgeruch noch Wachheit entscheiden die Frage allein. Prüfe, ob sie die Informationen auf ihre Lage beziehen, Risiken abwägen und eine Entscheidung äußern kann. Auffälligkeiten dürfen nicht vorschnell allein dem Alkohol zugeschrieben werden.",
  },
  {
    label: "D · Der Betreuer verlangt den Transport",
    scene: "Bei einem anderen Einsatz hat ein erwachsener Patient einen rechtlichen Betreuer für Gesundheitsangelegenheiten. Nach der Aufklärung zeigt der Patient, dass er die Risiken für sich versteht, seine Möglichkeiten abwägt und frei entscheidet. Er lehnt ab, sein Betreuer verlangt aber den Transport.",
    question: "Wessen Entscheidung ist für diese konkrete Maßnahme maßgeblich?",
    options: ["Immer die des Betreuers, sobald Gesundheitsangelegenheiten zu seinem Aufgabenbereich gehören.", "Die Polizei entscheidet, weil sich Betreuer und Patient nicht einig sind.", "Die des einwilligungsfähigen Patienten."],
    correct: 2,
    reason: "Eine rechtliche Betreuung nimmt dem Patienten nicht automatisch die Einwilligungsfähigkeit. Ist er für diese Maßnahme einwilligungsfähig, entscheidet er selbst. Eine Vertretungsbefugnis macht aus einer abgelehnten Maßnahme keine erlaubte Zwangsmaßnahme.",
  },
  {
    label: "E · Die Patientin unterschreibt nicht",
    scene: "Bei einem anderen Einsatz lehnt eine volljährige Patientin nach verständlicher Aufklärung den Transport ab. Sie wiederholt die wesentlichen Risiken in eigenen Worten und ist für die Entscheidung einwilligungsfähig. Sie möchte das Formular nicht unterschreiben.",
    question: "Was bedeutet die fehlende Unterschrift?",
    options: ["Sie macht die mündliche Ablehnung nicht unwirksam. Gespräch, Einwilligungsfähigkeit, Entscheidung, Rückkehrhinweise und fehlende Unterschrift dokumentieren.", "Ohne Unterschrift muss sie gegen ihren Willen mitfahren.", "Ohne unterschriebenes Formular darf nichts dokumentiert werden."],
    correct: 0,
    reason: "Das Formular dient der Dokumentation; es ersetzt weder Aufklärung noch Prüfung der Einwilligungsfähigkeit. Halte den Ablauf und die abgelehnte Unterschrift nachvollziehbar fest. Besteht weiterhin Hilfsnotwendigkeit, richte die ärztliche Einbindung nach der örtlichen VFA.",
  },
  {
    label: "F · Eine Patientenverfügung passt genau",
    scene: "Eine erwachsene Patientin ist nicht mehr einwilligungsfähig. Eine wirksame schriftliche Patientenverfügung liegt vor. Sie erfasst nach Prüfung genau die aktuelle Situation und untersagt die konkret erwogene medizinische Maßnahme. Ein Widerruf ist nicht erkennbar. Ein Angehöriger möchte die Maßnahme trotzdem.",
    question: "Was ist für genau diese Maßnahme entscheidend?",
    options: ["Der Wunsch des Angehörigen verdrängt die Verfügung.", "Die einschlägige Verfügung ist zu beachten; sie entscheidet aber nicht automatisch über jede andere Versorgung oder jeden Transport.", "Sobald es dringend ist, spielt eine einschlägige Verfügung keine Rolle mehr."],
    correct: 1,
    reason: "Eine passende verbindliche Patientenverfügung gilt für die erfasste Situation und Maßnahme. Ein abweichender Angehörigenwunsch ersetzt den Patientenwillen nicht. Ob weitere Maßnahmen oder ein Transport angezeigt und vom Willen gedeckt sind, muss getrennt geprüft werden.",
  },
] as const;

const emptyOutcomes = () => variants.map((): number | null => null);

export default function TransportRefusalCase() {
  const [variant, setVariant] = useState<number | null>(null);
  const [first, setFirst] = useState<number | null>(null);
  const [outcomes, setOutcomes] = useState(emptyOutcomes);
  const titleId = useId();
  const card = variant === null ? start : variants[variant];
  const answer = variant === null ? first : outcomes[variant];
  const remaining = outcomes.findIndex(value => value === null);
  const completed = outcomes.filter(value => value !== null).length;

  function choose(index: number) {
    if (variant === null) setFirst(index);
    else setOutcomes(previous => previous.map((value, i) => i === variant ? index : value));
  }

  return <details className="legal-recall-card confidentiality-case transport-refusal">
    <summary>Darf ich das? · Interaktiver Einsatzfall zur Transportablehnung</summary>
    <div className="confidentiality-case-body">
      <p>Beantworte zuerst die Ausgangsfrage. Danach kannst du zwei Verläufe desselben Einsatzes und vier weitere Fälle durchspielen. <strong>{completed} von {variants.length} Varianten bearbeitet.</strong></p>
      {first !== null && <div className="confidentiality-stations" role="group" aria-label="Fallverlauf auswählen">
        <button type="button" aria-pressed={variant === null} onClick={() => setVariant(null)}>Ausgangslage</button>
        {variants.map(({label}, i) => <button type="button" key={label} aria-pressed={variant === i} onClick={() => setVariant(i)}>{label}{outcomes[i] !== null && " · erledigt"}</button>)}
      </div>}
      <div className="confidentiality-scenario"><strong>{card.label}</strong><p>{card.scene}</p></div>
      <div className="confidentiality-question">
        <h4 id={titleId}>{card.question}</h4>
        <div className="confidentiality-options" role="group" aria-labelledby={titleId}>
          {card.options.map((option, i) => <button type="button" key={option} disabled={answer !== null} aria-pressed={answer === i} onClick={() => choose(i)}>{option}</button>)}
        </div>
        <div aria-live="polite">
          {answer !== null && <div className="confidentiality-feedback" data-correct={answer === card.correct}>
            <strong>{answer === card.correct ? "Richtig" : "Nicht ganz"}</strong>
            <p><b>Lösung:</b> {card.options[card.correct]}</p><p><b>Warum:</b> {card.reason}</p>
          </div>}
        </div>
      </div>
      {remaining === -1 && <aside className="confidentiality-scenario" aria-live="polite"><b>Auswertung: {Number(first === start.correct) + outcomes.filter((value, i) => value === variants[i].correct).length} von {variants.length+1} richtig.</b><p>Die medizinische Empfehlung allein entscheidet nicht. Maßgeblich sind Einwilligungsfähigkeit, Patientenwille und Dringlichkeit.</p></aside>}
      <div className="confidentiality-controls">
        {first !== null && <button type="button" onClick={() => {setVariant(null);setFirst(null);setOutcomes(emptyOutcomes());}}>Neu starten</button>}
        {answer !== null && remaining !== -1 && <button type="button" onClick={() => setVariant(remaining)}>Nächste offene Variante →</button>}
      </div>
      <small>Lernfälle, keine Handlungsfreigabe. <a href="https://www.gesetze-im-internet.de/bgb/__630d.html">§ 630d BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__630e.html">§ 630e BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__630f.html">§ 630f BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__1827.html">§ 1827 BGB</a> · <a href="https://www.kv-thueringen.de/fileadmin/media2/Rettungsdienst/Verfahrensanweisungen_2026_2027_End.pdf#page=63">Thüringer VFA zur Behandlungs- und Transportverweigerung</a></small>
    </div>
  </details>;
}
