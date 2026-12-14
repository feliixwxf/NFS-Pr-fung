import type { ReactNode } from "react";

type PracticeEntry = [question: string, answer: ReactNode];

function PracticeQuestions({ label = "Prüfungsfragen üben", entries }: { label?: string; entries: PracticeEntry[] }) {
  return <details className="legal-exam-panel legal-chapter-practice">
    <summary>{label} · {entries.length} {entries.length === 1 ? "Aufgabe" : "Aufgaben"}</summary>
    <div><ol className="legal-exam-group">
      {entries.map(([question, answer]) => <li key={question}>
        <strong>{question}</strong>
        <details className="legal-case-solution"><summary>Musterlösung anzeigen</summary><div>{answer}</div></details>
      </li>)}
    </ol></div>
  </details>;
}

export function StaatskundePruefungsfragen() {
  return <PracticeQuestions label="Prüfungsfragen · Demokratie und Staat" entries={[
    ["Was bedeutet Demokratie, und welche Demokratieform hat Deutschland?", <p><strong>Demokratie heißt: Die Staatsgewalt geht vom Volk aus</strong> (<a href="https://www.gesetze-im-internet.de/gg/art_20.html">Art. 20 Abs. 2 GG</a>). Deutschland ist eine <strong>repräsentative, parlamentarische Demokratie</strong>: Das Volk wählt Abgeordnete, und der Bundestag wählt den Bundeskanzler.</p>],
    ["Wer ist das Staatsoberhaupt Deutschlands und wer wählt es?", <p>Das Staatsoberhaupt ist der <strong>Bundespräsident</strong> (Stand Dezember 2026: Frank-Walter Steinmeier). Ihn wählt die <strong>Bundesversammlung</strong>: alle Bundestagsabgeordneten und ebenso viele von den Landesparlamenten gewählte Mitglieder. <a href="https://www.bundestag.de/parlament/aufgaben/bundesversammlung">Bundestag: Bundesversammlung</a></p>],
    ["Wie heißt das höchste deutsche Gericht für Verfassungsfragen?", <p>Das <strong>Bundesverfassungsgericht</strong> in Karlsruhe wacht über das Grundgesetz. Es ist keine weitere Berufungsinstanz. Der <strong>Bundesgerichtshof</strong> ist dagegen der oberste Gerichtshof der ordentlichen Gerichtsbarkeit (Zivil- und Strafsachen). <a href="https://www.bundesverfassungsgericht.de/SharedDocs/Downloads/DE/Jahresbericht/jahresbericht_2025.pdf?__blob=publicationFile&v=2#page=38">Bundesverfassungsgericht: Stellung und Aufgaben</a></p>],
    ["Worin unterscheiden sich Koalition und Opposition?", <p><strong>Koalition:</strong> Bündnis mehrerer Parteien, die gemeinsam regieren oder eine Regierung tragen wollen. <strong>Opposition:</strong> Die politischen Kräfte im Parlament, die die Regierung nicht tragen. Sie kontrollieren sie und bieten Alternativen an.</p>],
  ]} />;
}

export function SozialversicherungPruefungsfrage() {
  return <PracticeQuestions entries={[
    ["Unterscheide Sozialversicherung und Privatversicherung.", <div className="legal-compare">
      <article><b>Sozialversicherung</b><p>Versicherung nach Gesetz; für viele Gruppen Pflicht. Voraussetzungen und Leistungen stehen im Gesetz. Die Beiträge richten sich in vielen Zweigen nach dem beitragspflichtigen Einkommen.</p></article>
      <article><b>Privatversicherung</b><p>Versicherung durch Vertrag. Leistungen richten sich nach dem Tarif, die Prämie typischerweise nach Tarif und Risiko und nicht nach dem Einkommen. Es gibt auch privat organisierte Pflichtversicherungen.</p></article>
    </div>],
  ]} />;
}

export function ArbeitsendePruefungsfrage() {
  return <PracticeQuestions entries={[
    ["Nenne und erläutere vier Möglichkeiten, wie ein Arbeitsverhältnis enden kann.", <ol>
      <li><strong>Kündigung:</strong> Eine Seite beendet das Arbeitsverhältnis schriftlich – ordentlich mit Frist oder außerordentlich bei wichtigem Grund (<a href="https://www.gesetze-im-internet.de/bgb/__623.html">§ 623 BGB</a> zur Schriftform).</li>
      <li><strong>Aufhebungsvertrag:</strong> Beide Seiten vereinbaren schriftlich ein Ende zu einem bestimmten Termin.</li>
      <li><strong>Ablauf einer wirksamen Befristung:</strong> Das Arbeitsverhältnis endet ohne Kündigung mit Ablauf der vereinbarten Zeit. Bei Zweckbefristung endet es mit erreichtem Zweck, frühestens zwei Wochen nach Zugang der schriftlichen Mitteilung (<a href="https://www.gesetze-im-internet.de/tzbfg/__15.html">§ 15 TzBfG</a>).</li>
      <li><strong>Tod des Arbeitnehmers:</strong> Das Arbeitsverhältnis endet, weil die Arbeit persönlich geschuldet ist. Der Tod des Arbeitgebers beendet es dagegen nicht automatisch.</li>
    </ol>],
  ]} />;
}

export function UnterlassenLernteil() {
  return <>
    <h3>Unterlassene Hilfeleistung oder Begehen durch Unterlassen?</h3>
    <div className="legal-compare">
      <article><b>§ 323c Abs. 1 StGB · Pflicht für alle</b><ul>
        <li><strong>Wann?</strong> Bei Unglücksfall, gemeiner Gefahr oder Not.</li>
        <li><strong>Wie viel Hilfe?</strong> Was erforderlich und zumutbar ist. Kenntnisse, körperliche und geistige Möglichkeiten zählen. Keine erhebliche Eigengefährdung oder Verletzung anderer wichtiger Pflichten. Ein Notruf kann die erforderliche Hilfe sein.</li>
        <li><strong>Was ist strafbar?</strong> Die gebotene Hilfe bleibt aus. Ein zusätzlicher Schaden ist dafür nicht nötig.</li>
        <li><strong>Strafe:</strong> Bis zu ein Jahr Freiheitsstrafe oder Geldstrafe.</li>
      </ul><p><a href="https://www.gesetze-im-internet.de/stgb/__323c.html">§ 323c StGB</a></p></article>
      <article><b>§ 13 StGB · besondere Einstandspflicht</b><ul>
        <li><strong>Wer?</strong> Ein Garant muss rechtlich für die Abwendung des Erfolgs einstehen, etwa nach Übernahme der Versorgung eines Patienten. Die Berufsbezeichnung allein reicht nicht.</li>
        <li><strong>Was ist zu prüfen?</strong> Die gebotene Hilfe war möglich und zumutbar, hätte den Erfolg mit an Sicherheit grenzender Wahrscheinlichkeit verhindert und das Unterlassen entspricht einem aktiven Tun. Maßstab sind Aufgabe, Qualifikation und Lage.</li>
        <li><strong>Strafe:</strong> § 13 ist kein eigener Straftatbestand. Der Strafrahmen richtet sich nach dem zugrunde liegenden Delikt; eine Milderung ist möglich.</li>
      </ul><p><a href="https://www.gesetze-im-internet.de/stgb/__13.html">§ 13 StGB</a></p></article>
    </div>
    <PracticeQuestions entries={[
      ["Was unterscheidet § 323c StGB von § 13 StGB im Rettungsdienst?", <p><strong>Passant am Unfallort:</strong> Er muss im Rahmen des Zumutbaren helfen, z. B. einen nötigen Notruf absetzen (§ 323c). <strong>NotSan nach Übernahme des Patienten:</strong> Bleibt eine gebotene Maßnahme aus und tritt ein dadurch vermeidbarer tatbestandlicher Erfolg ein, ist ein Erfolgsdelikt in Verbindung mit § 13 zu prüfen.</p>],
      ["Welche drei Stufen müssen für die Strafbarkeit erfüllt sein?", <p><strong>1. Tatbestand:</strong> Die gesetzlichen Merkmale sind erfüllt. <strong>2. Rechtswidrigkeit:</strong> Kein Rechtfertigungsgrund greift. <strong>3. Schuld:</strong> Die Tat ist persönlich vorwerfbar.</p>],
    ]} />
  </>;
}
