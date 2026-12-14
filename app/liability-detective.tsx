"use client";

import { useState } from "react";

const cards = [
  {
    label: "Fall 1 · Vertrag oder Delikt?",
    scene: "Bei einem privat vereinbarten Krankentransport rutscht der Patient von der nicht ausreichend gesicherten Trage und verletzt sich. Vertragspartner ist der Transportdienst. Der Fehler und der Zusammenhang mit der Verletzung stehen im Lernfall fest.",
    question: "Welchen Anspruch prüfst du zuerst gegen den Vertragspartner?",
    answers: ["Vertragliche Haftung aus dem Transportvertrag", "Nur deliktische Haftung, weil eine Verletzung vorliegt", "Amtshaftung, weil eine Trage benutzt wurde"],
    correct: 0,
    rule: "Der Vertrag ist der Anknüpfungspunkt: Der Dienst schuldet einen sicheren Transport. Die Verletzung einer Vertragspflicht kann einen Schadensersatzanspruch nach § 280 Abs. 1 BGB begründen. Daneben kann auch deliktische Haftung in Betracht kommen.",
  },
  {
    label: "Wendung 1 · Kein Vertrag mit der verletzten Person",
    scene: "Die gleiche ungesicherte Trage verletzt nun nicht den Patienten, sondern eine unbeteiligte Passantin auf dem Gehweg. Mit ihr besteht kein Vertrag; die Tätigkeit ist weiterhin privat.",
    question: "Welche Haftungsgrundlage passt für die Passantin am besten?",
    answers: ["Vertragliche Haftung, weil es einen Transportvertrag mit dem Patienten gibt", "Amtshaftung, weil die Passantin im öffentlichen Raum stand", "Deliktische Haftung wegen der Körperverletzung"],
    correct: 2,
    rule: "Entscheidend ist, wer verletzt wurde. Die Passantin zieht ihren Anspruch hier nicht aus dem Transportvertrag, sondern aus der fahrlässigen, rechtswidrigen Verletzung ihres Körpers (§ 823 Abs. 1 BGB). Ein öffentlicher Ort macht die Tätigkeit nicht hoheitlich.",
  },
  {
    label: "Fall 2 · Jetzt im öffentlichen Auftrag",
    scene: "Wieder verletzt eine ungesicherte Trage eine Passantin. Diesmal unterläuft der Sicherungsfehler einem Team im öffentlich-rechtlich organisierten Rettungsdienst, das in Ausübung eines ihm anvertrauten öffentlichen Amts handelt. Im Lernfall schützt die Sicherungspflicht auch die Passantin, und der Fehler hat ihre Verletzung verursacht.",
    question: "Welche Haftung ist hier vorrangig zu prüfen?",
    answers: ["Vertragliche Haftung, weil Rettungsmittel eingesetzt wurden", "Amtshaftung wegen Verletzung einer drittbezogenen Amtspflicht", "Ausschließlich die persönliche deliktische Haftung des Teammitglieds"],
    correct: 1,
    rule: "Die Sicherung erfolgte hier in Ausübung eines öffentlichen Amts. Bei schuldhafter Verletzung einer Amtspflicht, die auch die Geschädigte schützt, ist § 839 BGB zusammen mit Art. 34 GG zu prüfen. Nach außen trifft die Verantwortlichkeit grundsätzlich den zuständigen Hoheitsträger.",
  },
  {
    label: "Wendung 2 · Der Schaden hat eine andere Ursache",
    scene: "Die Trage ist zwar weiterhin ungesichert, berührt die Passantin aber nicht. Ein unabhängiger Sturz verursacht ihre Verletzung nachweislich allein.",
    question: "Welcher Prüfpunkt scheitert für genau diese Verletzung?",
    answers: ["Die Kausalität zwischen Sicherungsfehler und Schaden", "Das Handeln in Ausübung eines öffentlichen Amts", "Die Pflicht, die Trage zu sichern"],
    correct: 0,
    rule: "Die Sicherungspflicht und das öffentliche Amt ändern sich nicht. Aber die Pflichtverletzung hat diese Verletzung nicht verursacht. Allein der zeitliche Zusammenhang reicht für einen Schadensersatzanspruch wegen dieses Fehlers nicht.",
  },
  {
    label: "Klinik · Die übersehene Allergie",
    scene: "Der Patient hat mit der Klinik einen Behandlungsvertrag. Eine dokumentierte Allergie ist im vorgesehenen Medikationscheck gut sichtbar. Das behandelnde Team überspringt den Check; die Gabe verursacht eine allergische Reaktion mit zusätzlichem Behandlungsaufwand.",
    question: "Was ist bei einem vertraglichen Schadensersatzanspruch gegen die Klinik der konkrete Pflichtverstoß?",
    answers: ["Dass jede Medikamentengabe ein Risiko hat", "Dass der gebotene Abgleich vor der Gabe unterblieben ist", "Dass der Patient überhaupt eine Allergie hat"],
    correct: 1,
    rule: "Die allergische Reaktion allein beweist keinen Fehler. Hier wurde aber ein konkreter, gebotener Check ausgelassen, der die dokumentierte Allergie offengelegt hätte. Das ist der Anknüpfungspunkt für die Pflichtverletzung im Behandlungsvertrag.",
  },
  {
    label: "Wendung · Der Check wurde korrekt gemacht",
    scene: "Diesmal prüft das Team die Akte, fragt nach Allergien und handelt durchgehend nach dem gebotenen Standard. Die Allergie war nicht bekannt und auch bei sorgfältigem Vorgehen nicht erkennbar. Die Reaktion tritt trotzdem auf.",
    question: "Welcher Punkt fehlt für den Anspruch aus dem Behandlungsvertrag in dieser Variante?",
    answers: ["Der Vertrag", "Die allergische Reaktion als gesundheitliche Folge", "Die Pflichtverletzung, auf die der Anspruch gestützt werden soll"],
    correct: 2,
    rule: "Vertrag und Reaktion bleiben gleich. Geändert hat sich das Verhalten: Das Team hat den gebotenen Standard eingehalten. Ein unerwünschtes Ergebnis ist für sich genommen keine Pflichtverletzung.",
  },
  {
    label: "Material · Die kaputte Brille",
    scene: "In einem privaten Erste-Hilfe-Kurs stößt ein Teilnehmer beim Aufräumen aus Unachtsamkeit die Brille eines anderen Teilnehmers vom Tisch. Die Gläser zerbrechen. Zwischen den beiden besteht kein Vertrag, und der Eigentümer hat nicht zugestimmt.",
    question: "Welches Rechtsgut ist im Rahmen von § 823 Abs. 1 BGB betroffen?",
    answers: ["Das Eigentum an der Brille", "Die Freiheit des Eigentümers", "Der Körper des Eigentümers"],
    correct: 0,
    rule: "Deliktische Haftung kann auch bei Sachschäden greifen. Hier wurde fremdes Eigentum durch fahrlässiges Verhalten beschädigt; eine Körperverletzung ist nicht nötig.",
  },
  {
    label: "Wendung · Nur ein Beinahe-Schaden",
    scene: "Die Brille fällt erneut vom Tisch, landet diesmal aber weich. Sie bleibt nachweislich unbeschädigt; es entstehen keine Kosten und keine sonstigen Nachteile.",
    question: "Warum gibt es hier keinen Ersatz für beschädigte Gläser?",
    answers: ["Weil Brillen kein Eigentum sein können", "Weil keine Eigentumsbeschädigung und kein ersatzfähiger Schaden vorliegen", "Weil Unachtsamkeit grundsätzlich nicht zählt"],
    correct: 1,
    rule: "Das unachtsame Verhalten ist gleich geblieben. Anders als zuvor wurde die Brille aber nicht beschädigt. Ein Beinahe-Schaden ist kein Anspruch auf Ersatz nicht entstandener Reparaturkosten.",
  },
  {
    label: "Amtshaftung · Wer haftet nach außen?",
    scene: "Bei einem ausdrücklich hoheitlichen Einsatz verletzt ein Teammitglied fahrlässig eine Amtspflicht, die den Patienten schützt. Die Pflichtverletzung verursacht einen Schaden; für den Lernfall liegen auch die übrigen Anspruchsvoraussetzungen vor.",
    question: "Gegen wen richtet sich der Amtshaftungsanspruch grundsätzlich?",
    answers: ["Immer gegen das Teammitglied persönlich", "Gegen die Krankenversicherung des Patienten", "Gegen den zuständigen Staat oder die zuständige Körperschaft"],
    correct: 2,
    rule: "Art. 34 GG betrifft die Haftung nach außen. Der Anspruch richtet sich grundsätzlich gegen den zuständigen Hoheitsträger und nicht unmittelbar gegen das Teammitglied.",
  },
  {
    label: "Wendung · Der Fehler war grob fahrlässig",
    scene: "Alle anderen Fakten bleiben gleich. Jetzt steht aber fest, dass dem Teammitglied nicht nur einfache, sondern grobe Fahrlässigkeit vorzuwerfen ist.",
    question: "Was ändert sich durch den höheren Verschuldensgrad?",
    answers: ["Ein interner Rückgriff kommt in Betracht; der Anspruch nach außen richtet sich grundsätzlich weiter gegen den Hoheitsträger", "Der Patient muss nun zwingend das Teammitglied persönlich verklagen", "Der Anspruch entfällt, weil grobe Fahrlässigkeit kein Verschulden ist"],
    correct: 0,
    rule: "Art. 34 Satz 2 GG behält bei grober Fahrlässigkeit und Vorsatz einen Rückgriff vor. Das betrifft das Innenverhältnis und ist kein Automatismus. Der Anspruch des Patienten nach außen wechselt dadurch nicht zum Teammitglied.",
  },
  {
    label: "Arztpraxis · Fehler beim Verbandwechsel",
    scene: "Vertragspartnerin des Patienten ist die Betreiberin einer Praxis. Eine Mitarbeiterin übernimmt für sie den vereinbarten Verbandwechsel. Dabei missachtet sie fahrlässig eine gebotene Schutzmaßnahme und verursacht eine zusätzliche Wundverletzung.",
    question: "Was gilt für einen vertraglichen Anspruch gegen die Betreiberin?",
    answers: ["Nur persönlich ausgeführte Behandlungen können der Betreiberin zugerechnet werden", "Das Verschulden der zur Vertragserfüllung eingesetzten Mitarbeiterin kann der Betreiberin zugerechnet werden", "Mit der Delegation endet der Behandlungsvertrag"],
    correct: 1,
    rule: "Die Mitarbeiterin erfüllt eine Pflicht der Praxisbetreiberin. Deren vertragliche Verantwortlichkeit kann deshalb auch das Verschulden der Mitarbeiterin umfassen (§ 278 BGB).",
  },
  {
    label: "Wendung · Privat und ohne Auftrag",
    scene: "Die Mitarbeiterin bietet derselben Person später privat und ohne Auftrag oder Beteiligung der Praxis Hilfe an. Dabei unterläuft ihr ein eigener fahrlässiger Fehler. Der Vorgang gehört ausdrücklich nicht zur vertraglich geschuldeten Praxisbehandlung.",
    question: "Was ändert sich für die Zurechnung nach § 278 BGB?",
    answers: ["Der Fehler wird der Praxis schon wegen des Arbeitsverhältnisses zugerechnet", "Ohne Auftrag haftet grundsätzlich niemand", "Keine Zurechnung über § 278 BGB für diese Handlung; eine eigene deliktische Haftung der Mitarbeiterin ist gesondert zu prüfen"],
    correct: 2,
    rule: "Entscheidend ist der Bezug zur Vertragserfüllung. Ein Arbeitsverhältnis allein genügt nicht. Das schließt einen Anspruch aus eigenem deliktischem Fehlverhalten nicht aus.",
  },
  {
    label: "Krankentransport · Eine zweite Ursache",
    scene: "Der private Transportdienst schafft am Ziel keinen sicheren Abstieg. Der aufgeklärte, einwilligungsfähige Patient steigt trotz einer klaren und zumutbaren Aufforderung zu warten ab. Im Lernfall tragen sowohl der Fehler des Dienstes als auch das vermeidbare Verhalten des Patienten zum Sturz bei.",
    question: "Wie wirkt sich der Beitrag des Patienten auf den Schadensersatz aus?",
    answers: ["Die Beiträge sind gegeneinander abzuwägen; der Anspruch kann sich mindern", "Der Anspruch entfällt automatisch vollständig", "Der Beitrag darf bei einer Vertragsverletzung nie berücksichtigt werden"],
    correct: 0,
    rule: "Mitverschulden führt nach § 254 BGB zur Abwägung der Beiträge. Die Ersatzquote ist nicht automatisch null oder genau die Hälfte.",
  },
  {
    label: "Wendung · Die Warnung kam zu spät",
    scene: "Diesmal beginnt der Patient auf Anweisung mit dem Abstieg. Die Warnung kommt erst, als er bereits stürzt. Nach den Fallangaben konnte er den unsicheren Aufbau vorher nicht erkennen und hat sich korrekt verhalten.",
    question: "Darf allein wegen der späteren Warnung ein Mitverschulden angerechnet werden?",
    answers: ["Ja, jede Warnung genügt", "Nein, hier fehlt ein vorwerfbarer eigener Beitrag des Patienten", "Ja, aber zwingend genau zur Hälfte"],
    correct: 1,
    rule: "Eine zu späte Warnung begründet hier keinen vermeidbaren Eigenbeitrag. Der Fehler des Dienstes und dessen Folgen sind davon getrennt zu prüfen.",
  },
  {
    label: "Privates Training · Unachtsam beschädigt",
    scene: "Beim Materialabbau in einem privaten Erste-Hilfe-Kurs zieht ein Teilnehmer unachtsam an einem Kabel und beschädigt das Tablet eines anderen. Er wollte das Tablet nicht beschädigen und hat eine Beschädigung auch nicht in Kauf genommen.",
    question: "Welche Verschuldensform passt nach diesen Angaben?",
    answers: ["Vorsatz, weil er das Kabel bewusst gezogen hat", "Kein Verschulden, weil der Schaden nicht gewollt war", "Fahrlässigkeit, weil er die nötige Sorgfalt außer Acht gelassen hat"],
    correct: 2,
    rule: "Eine absichtliche Bewegung ist nicht dasselbe wie Vorsatz bezüglich der Beschädigung. Wer eine im Verkehr erforderliche Sorgfaltspflicht verletzt, kann auch ohne Schadensabsicht fahrlässig handeln.",
  },
  {
    label: "Wendung · Derselbe Schaden war gewollt",
    scene: "Diesmal zieht der Teilnehmer gezielt am Kabel, damit das fremde Tablet zu Boden fällt und kaputtgeht. Genau das passiert.",
    question: "Welches Merkmal ist jetzt anders?",
    answers: ["Der Schaden ist vorsätzlich verursacht", "Der Schaden ist weiter nur fahrlässig verursacht", "Es fehlt nun eine Eigentumsverletzung"],
    correct: 0,
    rule: "Die Eigentumsverletzung ist gleich. Anders als in der Ausgangslage will der Teilnehmer die Beschädigung herbeiführen: Das ist Vorsatz.",
  },
] as const;

const pairSize = 2;
const caseCount = cards.length / pairSize;
const casesPerRound = 3;
const roundSize = casesPerRound * pairSize;
const emptyAnswers = () => Array<number | null>(roundSize).fill(null);

export default function LiabilityDetective() {
  const [firstCase, setFirstCase] = useState(0);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(emptyAnswers);
  const [finished, setFinished] = useState(false);
  const round = Array.from({length: roundSize}, (_,i) => cards[(firstCase*pairSize+i)%cards.length]);
  const card = round[step];
  const answer = answers[step];
  const score = answers.filter((value, index) => value === round[index].correct).length;
  const restart = () => { setFirstCase(value => (value+1)%caseCount); setAnswers(emptyAnswers()); setFinished(false); setStep(0); };
  return <details className="legal-recall-card confidentiality-case liability-detective">
    <summary>Haftungsdetektiv · Welches Detail kippt den Fall?</summary>
    <div className="confidentiality-case-body">
      <p><strong>{casesPerRound} Fälle pro Runde</strong> · {caseCount} Fälle im Wechsel · Jeder Fall hat eine Wendung.</p>
      {finished ? <div className="confidentiality-question" aria-live="polite">
        <h4>Ergebnis: {score} von {round.length} richtig</h4>
        <p><strong>Merke:</strong> Wer hat mit wem einen Vertrag? In welcher Funktion wurde gehandelt? Hat genau dieser Fehler den Schaden verursacht?</p>
        <ol className="liability-detective-review">{round.map(({label, answers: options, correct}, i) => <li key={label}><b>{answers[i] === correct ? "Richtig" : "Wiederholen"} · {label}</b><span>{options[correct]}</span></li>)}</ol>
      </div> : <>
        <div className="confidentiality-scenario" data-variant={step%2===1}>
          <small>Spur {step+1} von {round.length}</small><h4>{card.label}</h4><p>{card.scene}</p>
        </div>
        <div className="confidentiality-question">
          <h4>{card.question}</h4>
          <div className="confidentiality-options" role="group" aria-label="Antwort auswählen">
            {card.answers.map((option,i)=><button type="button" key={option} disabled={answer!==null} aria-pressed={i===answer} onClick={()=>setAnswers(prev=>prev.map((value,j)=>j===step?i:value))}>{option}</button>)}
          </div>
          <div aria-live="polite">{answer!==null && <div className="confidentiality-feedback" data-correct={answer===card.correct}>
            <strong>{answer===card.correct?"Richtig":"Nicht ganz"}</strong>
            <p><b>Lösung:</b> {card.answers[card.correct]}</p><p><b>Entscheidendes Detail:</b> {card.rule}</p>
          </div>}</div>
        </div>
      </>}
      <div className="confidentiality-controls">
        <button type="button" onClick={restart}>Neu starten · anderer Fall</button>
        {!finished && answer!==null && <button type="button" onClick={()=>step===round.length-1?setFinished(true):setStep(step+1)}>{step===round.length-1?"Ergebnis anzeigen":step%2===0?"Wendung ansehen →":"Zum nächsten Fall →"}</button>}
      </div>
      <p className="liability-detective-sources">Grundlagen: <a href="https://www.gesetze-im-internet.de/bgb/__254.html">§ 254 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__276.html">§ 276 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__278.html">§ 278 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__280.html">§ 280 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__823.html">§ 823 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__839.html">§ 839 BGB</a> · <a href="https://www.gesetze-im-internet.de/gg/art_34.html">Art. 34 GG</a></p>
    </div>
  </details>;
}
