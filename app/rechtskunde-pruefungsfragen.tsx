import type { ReactNode } from "react";

type PracticeEntry = [question: string, answer: ReactNode];

export function PracticeQuestions({ label = "Prüfungsfragen üben", entries }: { label?: string; entries: PracticeEntry[] }) {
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
    ["Was bedeutet Demokratie, und welche Demokratieform hat Deutschland?", <p key="answer"><strong>Demokratie heißt: Die Staatsgewalt geht vom Volk aus</strong> (<a href="https://www.gesetze-im-internet.de/gg/art_20.html">Art. 20 Abs. 2 GG</a>). Deutschland ist eine <strong>repräsentative, parlamentarische Demokratie</strong>: Das Volk wählt Abgeordnete, und der Bundestag wählt den Bundeskanzler.</p>],
    ["Erklären Sie die fünf Staatsprinzipien und die drei Gewalten.", <><p><strong>Republik:</strong> kein erbliches Staatsoberhaupt. <strong>Demokratie:</strong> Staatsgewalt geht vom Volk aus. <strong>Sozialstaat:</strong> sorgt für soziale Sicherheit und Teilhabe. <strong>Rechtsstaat:</strong> staatliches Handeln ist an Recht gebunden und gerichtlich überprüfbar. <strong>Bundesstaat:</strong> Bund und Länder teilen sich staatliche Zuständigkeiten.</p><p><strong>Legislative:</strong> setzt Gesetze (z. B. Bundestag). <strong>Exekutive:</strong> führt Gesetze aus (z. B. Verwaltung oder Polizei). <strong>Judikative:</strong> spricht Recht (z. B. ein Amtsgericht). Die Aufteilung begrenzt und kontrolliert staatliche Macht. <a href="https://www.gesetze-im-internet.de/gg/art_20.html">Art. 20 GG</a></p></>],
    ["Was ist aktives und passives Wahlrecht? Wie unterscheiden sich die Wahlsysteme?", <><p><strong>Aktiv:</strong> selbst wählen. <strong>Passiv:</strong> kandidieren und gewählt werden können.</p><p><strong>Mehrheitswahl:</strong> Das Mandat geht an die Person mit der erforderlichen Mehrheit. <strong>Verhältniswahl:</strong> Sitze werden nach den Stimmenanteilen verteilt. Bei der Bundestagswahl gilt eine <strong>personalisierte Verhältniswahl</strong>: Die Zweitstimme bestimmt grundsätzlich die Sitzverteilung; die Erststimme gilt einer Person im Wahlkreis. Ein Wahlkreissieg einer Partei braucht grundsätzlich Zweitstimmendeckung. <a href="https://bundeswahlleiterin.de/bundestagswahlen/2025/informationen-waehler/wahlsystem.html">Bundeswahlleiterin</a></p></>],
    ["Unterscheiden Sie Bundestag, Bundesrat, Bundespräsident, Bundesregierung und Bundesverfassungsgericht.", <ul key="answer">
      <li><strong>Bundestag:</strong> gewähltes Parlament; beschließt Bundesgesetze, wählt den Bundeskanzler und kontrolliert die Regierung.</li>
      <li><strong>Bundesrat:</strong> Die Landesregierungen wirken an der Bundesgesetzgebung und Bundesverwaltung mit.</li>
      <li><strong>Bundespräsident:</strong> Staatsoberhaupt; repräsentiert Deutschland und fertigt u. a. Bundesgesetze aus.</li>
      <li><strong>Bundesregierung:</strong> Bundeskanzler und Bundesminister; leitet die Regierungsgeschäfte.</li>
      <li><strong>Bundesverfassungsgericht:</strong> entscheidet Verfassungsstreitigkeiten und prüft z. B. Verfassungsbeschwerden. <a href="https://www.gesetze-im-internet.de/gg/">Grundgesetz</a></li>
    </ul>],
    ["Wer ist das Staatsoberhaupt Deutschlands und wer wählt es?", <p key="answer">Das Staatsoberhaupt ist der <strong>Bundespräsident</strong> (Stand Dezember 2026: Frank-Walter Steinmeier). Ihn wählt die <strong>Bundesversammlung</strong>: alle Bundestagsabgeordneten und ebenso viele von den Landesparlamenten gewählte Mitglieder. <a href="https://www.bundestag.de/parlament/aufgaben/bundesversammlung">Bundestag: Bundesversammlung</a></p>],
    ["Wie heißt das höchste deutsche Gericht für Verfassungsfragen?", <p key="answer">Das <strong>Bundesverfassungsgericht</strong> in Karlsruhe wacht über das Grundgesetz. Es ist keine weitere Berufungsinstanz. Der <strong>Bundesgerichtshof</strong> ist dagegen der oberste Gerichtshof der ordentlichen Gerichtsbarkeit (Zivil- und Strafsachen). <a href="https://www.bundesverfassungsgericht.de/SharedDocs/Downloads/DE/Jahresbericht/jahresbericht_2025.pdf?__blob=publicationFile&v=2#page=38">Bundesverfassungsgericht: Stellung und Aufgaben</a></p>],
    ["Worin unterscheiden sich Koalition und Opposition?", <p key="answer"><strong>Koalition:</strong> Bündnis mehrerer Parteien, die gemeinsam regieren oder eine Regierung tragen wollen. <strong>Opposition:</strong> Die politischen Kräfte im Parlament, die die Regierung nicht tragen. Sie kontrollieren sie und bieten Alternativen an.</p>],
  ]} />;
}

export function SozialversicherungPruefungsfrage() {
  return <PracticeQuestions entries={[
    ["Unterscheide Sozialversicherung und Privatversicherung.", <div key="answer" className="legal-compare">
      <article><b>Sozialversicherung</b><p>Versicherung nach Gesetz; für viele Gruppen Pflicht. Voraussetzungen und Leistungen stehen im Gesetz. Die Beiträge richten sich in vielen Zweigen nach dem beitragspflichtigen Einkommen.</p></article>
      <article><b>Privatversicherung</b><p>Versicherung durch Vertrag. Leistungen richten sich nach dem Tarif, die Prämie typischerweise nach Tarif und Risiko und nicht nach dem Einkommen. Es gibt auch privat organisierte Pflichtversicherungen.</p></article>
    </div>],
  ]} />;
}

export function ArbeitsendePruefungsfrage() {
  return <PracticeQuestions entries={[
    ["Nenne und erläutere vier Möglichkeiten, wie ein Arbeitsverhältnis enden kann.", <ol key="answer">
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
      ["Was unterscheidet § 323c StGB von § 13 StGB im Rettungsdienst?", <p key="answer"><strong>Passant am Unfallort:</strong> Er muss im Rahmen des Zumutbaren helfen, z. B. einen nötigen Notruf absetzen (§ 323c). <strong>NotSan nach Übernahme des Patienten:</strong> Bleibt eine gebotene Maßnahme aus und tritt ein dadurch vermeidbarer tatbestandlicher Erfolg ein, ist ein Erfolgsdelikt in Verbindung mit § 13 zu prüfen.</p>],
      ["Welche drei Stufen müssen für die Strafbarkeit erfüllt sein?", <p key="answer"><strong>1. Tatbestand:</strong> Die gesetzlichen Merkmale sind erfüllt. <strong>2. Rechtswidrigkeit:</strong> Kein Rechtfertigungsgrund greift. <strong>3. Schuld:</strong> Die Tat ist persönlich vorwerfbar.</p>],
      ["Unterscheiden Sie vorsätzliche Straftat, fahrlässige Straftat und Unterlassungsdelikt.", <p key="answer"><strong>Vorsatz:</strong> Die Person verwirklicht den Tatbestand wissentlich und willentlich; beim bedingten Vorsatz hält sie den Erfolg für möglich und nimmt ihn billigend in Kauf. <strong>Fahrlässigkeit:</strong> Sie verletzt die gebotene Sorgfalt; strafbar nur, wenn das Gesetz Fahrlässigkeit ausdrücklich erfasst. <strong>Unterlassen:</strong> Eine gebotene Handlung bleibt aus, z. B. erforderliche Hilfe nach § 323c StGB; beim Begehen durch Unterlassen (§ 13 StGB) kommt die besondere Einstandspflicht hinzu. Unterlassen kann vorsätzlich oder – bei entsprechendem Tatbestand – fahrlässig sein. <a href="https://www.gesetze-im-internet.de/stgb/__15.html">§ 15 StGB</a></p>],
      ["Wie läuft ein Strafverfahren typischerweise vom Tatverdacht bis zur Vollstreckung ab?", <p key="answer"><strong>1. Ermittlungen:</strong> Polizei und Staatsanwaltschaft klären den Verdacht, etwa nach einer Anzeige. <strong>2. Anklage oder Einstellung:</strong> Bei hinreichendem Tatverdacht ist grundsätzlich eine Anklage möglich; alternativ kommt z. B. ein Strafbefehl in Betracht. <strong>3. Zwischenverfahren:</strong> Das Gericht prüft, ob es das Hauptverfahren eröffnet. <strong>4. Hauptverhandlung und Urteil:</strong> Beweise werden erhoben, danach kann es zur Verurteilung oder zum Freispruch kommen. <strong>5. Rechtskraft und Vollstreckung:</strong> Erst danach wird die Strafe grundsätzlich vollstreckt. Haft wird nur verbüßt, wenn eine Freiheitsstrafe zu vollziehen ist, also etwa nicht bei einer Geldstrafe oder laufender Bewährung. <a href="https://www.gesetze-im-internet.de/stpo/">StPO</a></p>],
    ]} />
  </>;
}

export function SchuldrechtPruefungsfragen() {
  return <PracticeQuestions label="Prüfungsfragen · Geschäftsfähigkeit und Verträge" entries={[
    ["Welche Stufen der Geschäftsfähigkeit gibt es? Wer ist geschäftsunfähig?", <p key="answer"><strong>Geschäftsunfähig:</strong> Kinder unter sieben Jahren und Personen in einem nicht nur vorübergehenden Zustand krankhafter Störung der Geistestätigkeit, der die freie Willensbestimmung ausschließt. <strong>Beschränkt geschäftsfähig:</strong> Minderjährige von 7 bis einschließlich 17 Jahren. <strong>Grundsätzlich voll geschäftsfähig:</strong> ab 18. Eine rechtliche Betreuung allein macht nicht geschäftsunfähig. <a href="https://www.gesetze-im-internet.de/bgb/__104.html">§ 104 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__106.html">§ 106 BGB</a></p>],
    ["Wann kommt ein Vertrag zustande, und was bedeutet Vertragsfreiheit?", <p key="answer"><strong>Vertrag:</strong> zwei übereinstimmende Willenserklärungen – Angebot und Annahme. <strong>Vertragsfreiheit:</strong> grundsätzlich frei entscheiden, ob, mit wem und mit welchem Inhalt man einen Vertrag schließt. Gesetzliche Grenzen und besondere Formvorschriften sind zu beachten. <a href="https://www.gesetze-im-internet.de/bgb/__145.html">§§ 145 ff. BGB</a></p>],
    ["Darf eine 16-Jährige mit geschenktem Geld ein Handy kaufen oder einen Mobilfunkvertrag abschließen?", <p key="answer"><strong>Kauf:</strong> Kann ohne Zustimmung wirksam sein, wenn sie den Preis vollständig mit Mitteln bezahlt, die ihr zur freien Verfügung oder für diesen Zweck überlassen wurden. Bei Geld von Dritten muss die Überlassung mit Zustimmung des gesetzlichen Vertreters erfolgt sein. <strong>Laufzeitvertrag:</strong> Die laufenden Zahlungspflichten sind nicht schon durch die erste Rate erfüllt. Ohne erforderliche Zustimmung ist der Vertrag grundsätzlich bis zur Genehmigung schwebend unwirksam. Rein rechtlich vorteilhafte Geschäfte brauchen keine Zustimmung. <a href="https://www.gesetze-im-internet.de/bgb/__107.html">§ 107</a> · <a href="https://www.gesetze-im-internet.de/bgb/__108.html">§ 108</a> · <a href="https://www.gesetze-im-internet.de/bgb/__110.html">§ 110 BGB</a></p>],
    ["Nennen Sie typische Vertragstypen und unterscheiden Sie Dienst- und Werkvertrag.", <p key="answer">Beispiele: Kauf, Miete, Pacht, Leihe, Schenkung, Darlehen, Dienst- oder Werkvertrag. Beim <strong>Dienstvertrag</strong> wird die Tätigkeit geschuldet, beim <strong>Werkvertrag</strong> ein vereinbarter Erfolg. Beim <strong>Behandlungsvertrag</strong> ist fachgerechte Behandlung geschuldet, kein Heilungserfolg; ergänzend gilt grundsätzlich Dienstvertragsrecht. <a href="https://www.gesetze-im-internet.de/bgb/__630b.html">§ 630b BGB</a></p>],
  ]} />;
}

export function HaftungPruefungsfragen() {
  return <PracticeQuestions label="Prüfungsfragen · Schadensersatz und Haftung" entries={[
    ["Wann wird jemand schadensersatzpflichtig? Unterscheiden Sie vertragliche Haftung und unerlaubte Handlung.", <p key="answer"><strong>Vertraglich:</strong> Schuldverhältnis, Pflichtverletzung, dadurch verursachter Schaden und Vertretenmüssen, regelmäßig Vorsatz oder Fahrlässigkeit. Für fehlendes Vertretenmüssen muss sich der Schuldner grundsätzlich entlasten. <strong>Deliktisch:</strong> z. B. rechtswidrige, vorsätzliche oder fahrlässige Verletzung eines geschützten Rechtsguts wie Körper, Gesundheit oder Eigentum mit einem dadurch verursachten Schaden. Dafür ist kein Vertrag nötig. <a href="https://www.gesetze-im-internet.de/bgb/__280.html">§ 280 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__823.html">§ 823 BGB</a></p>],
    ["Gegen wen kann ein Krankenhauspatient nach einem Behandlungsfehler Ansprüche haben – und was muss er darlegen?", <p key="answer"><strong>Vertraglich:</strong> gegen den zuständigen Vertragspartner für die betroffene Leistung, etwa den Krankenhausträger oder bei einem Arztzusatzvertrag den behandelnden Arzt für dessen Leistung. <strong>Deliktisch:</strong> auch gegen die Person, die das Rechtsgut schuldhaft verletzt hat. Ein schlechtes Ergebnis allein reicht nicht: Bei einem Behandlungsfehler sind Pflichtverletzung, Schaden und ursächlicher Zusammenhang wesentlich. Beweiserleichterungen sind möglich, etwa bei einem groben Behandlungsfehler unter den Voraussetzungen des <a href="https://www.gesetze-im-internet.de/bgb/__630h.html">§ 630h BGB</a>.</p>],
  ]} />;
}
