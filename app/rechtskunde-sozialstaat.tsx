"use client";

import { useId, useState, type ReactNode } from "react";
import { SozialversicherungPruefungsfrage, StaatskundePruefungsfragen } from "./rechtskunde-pruefungsfragen";
import Versicherungspraxis from "./rechtskunde-versicherungspraxis";
import SozialstaatLerntest from "./sozialstaat-lerntest";

function Practice({ children }: { children: ReactNode }) {
  return <details className="legal-case-solution"><summary>Musterlösung anzeigen</summary><div>{children}</div></details>;
}

function RecallCard({ title, children }: { title: string; children: ReactNode }) {
  return <details className="legal-recall-card"><summary>{title}</summary><div>{children}</div></details>;
}

function Versicherungskarte({ letter, title, children }: { letter: string; title: string; children: ReactNode }) {
  const [flipped, setFlipped] = useState(false);
  const answerId = useId();
  return <article className="legal-flip-card" data-flipped={flipped}>
    <div className="legal-flip-faces">
      <div className="legal-flip-front" aria-hidden={flipped}><span>{letter}</span><b>{title}</b></div>
      <div className="legal-flip-back" id={answerId} data-legal-flip-answer inert={!flipped} aria-hidden={!flipped}>{children}</div>
    </div>
    <button type="button" aria-label={`${title}: ${flipped ? "Vorderseite zeigen" : "Antwort zeigen"}`} aria-expanded={flipped} aria-controls={answerId} onClick={() => setFlipped(value => !value)}>
      {flipped ? "↶ Zur Vorderseite" : "↻ Karte umdrehen"}
    </button>
  </article>;
}

function ExamGroup({ title, start, entries }: { title: string; start: number; entries: [string, ReactNode][] }) {
  return <section className="legal-exam-group"><h4>{title}</h4>
    <ol start={start}>{entries.map(([question, answer]) => <li key={question}><strong>{question}</strong><Practice><p>{answer}</p></Practice></li>)}</ol>
  </section>;
}

export function Sozialstaat({ userId }: { userId: string | null }) {
  return <div className="legal-copy">
    <RecallCard title="Was bedeutet Sozialstaat?"><p>Der Staat soll <mark>soziale Sicherheit und Gerechtigkeit</mark> fördern, vor existenziellen Notlagen schützen und gesellschaftliche Teilhabe ermöglichen. Beispiele: Krankheit, Pflegebedürftigkeit, Arbeitslosigkeit, Arbeitsunfall, Erwerbsminderung und Alter.</p></RecallCard>
    <h3>Die fünf Staatsprinzipien</h3>
    <div className="legal-recall-grid">
      <RecallCard title="Demokratie"><p>Die Staatsgewalt geht vom Volk aus. Es entscheidet unter anderem durch Wahlen.</p></RecallCard>
      <RecallCard title="Rechtsstaat"><p>Staatliches Handeln ist an Recht gebunden und kann gerichtlich überprüft werden.</p></RecallCard>
      <RecallCard title="Sozialstaat"><p>Der Staat schafft soziale Sicherung und wirkt sozialen Notlagen entgegen.</p></RecallCard>
      <RecallCard title="Bundesstaat"><p>Bund und Länder teilen sich staatliche Aufgaben und Zuständigkeiten.</p></RecallCard>
      <RecallCard title="Republik"><p>Das Staatsoberhaupt wird auf Zeit gewählt; es gibt kein erbliches Staatsoberhaupt.</p></RecallCard>
    </div>
    <p><b>Staatsziel statt Einzelanspruch:</b> Art. 20 Abs. 1 GG verpflichtet den Staat, gibt aber für sich allein keinen Anspruch auf eine bestimmte Leistung in bestimmter Höhe. Konkrete Ansprüche stehen meist in den Sozialgesetzen. Das <b>menschenwürdige Existenzminimum</b> ist grundrechtlich durch Art. 1 Abs. 1 in Verbindung mit Art. 20 Abs. 1 GG geschützt.</p>
    <h3>Drei Prinzipien der sozialen Sicherung</h3>
    <div className="legal-grid">
      <article><b>Versicherungsprinzip</b><p>Ein versichertes Risiko tritt ein und die gesetzlichen Voraussetzungen sind erfüllt. Finanzierung vor allem durch Beiträge. Beispiel: Arbeitslosengeld I.</p></article>
      <article><b>Versorgungsprinzip</b><p>Staatliche Leistung nach gesetzlichen Voraussetzungen, ohne vorherige Versicherungsbeiträge.</p><p><strong>Beispiele in dieser Lernübersicht:</strong> <mark>BAföG</mark> (Ausbildungsförderung), <mark>Wohngeld</mark> (Zuschuss zu Wohnkosten), <mark>Kindergeld</mark> (Familienleistung) und Beamtenversorgung.</p><p>Andere Lehrquellen ordnen BAföG und Wohngeld wegen der Bedarfsprüfung der Fürsorge zu.</p></article>
      <article><b>Sozialhilfeprinzip (Fürsorgeprinzip)</b><p>Steuerfinanzierte Hilfe bei ungedecktem Bedarf. Eigene Mittel und vorrangige Leistungen reichen nicht aus. Beispiel: Hilfe zur Pflege.</p></article>
    </div>
    <div className="legal-compare">
      <article><b>Solidarität: gemeinsam tragen</b><p><strong>(Viele tragen gemeinsam, damit niemand mit den Kosten allein dasteht.)</strong></p><p>Die Gemeinschaft trägt Risiken gemeinsam. In der gesetzlichen Krankenversicherung richten sich Beiträge grundsätzlich nach dem beitragspflichtigen Einkommen, medizinisch notwendige Leistungen nach dem Bedarf.</p></article>
      <article><b>Subsidiarität: nachrangig helfen</b><p><strong>(Erst schauen, was man selbst zahlen kann und welche andere Hilfe zusteht. Reicht das nicht, springt die Sozialhilfe ein.)</strong></p><p>Bei bedarfsabhängiger Hilfe werden zuerst anrechenbares Einkommen, verwertbares Vermögen und vorrangige Ansprüche geprüft. Sozialhilfe greift, wenn der notwendige Bedarf danach nicht gedeckt ist. Schutzgrenzen sind zu beachten.</p></article>
    </div>
    <StaatskundePruefungsfragen />
    <details className="legal-exam-panel">
      <summary>Prüfungsfragen üben · 11 Aufgaben</summary>
      <div>
    <p>Beantworte zuerst die Frage. Klappe danach nur die dazugehörige Lösung auf.</p>
    <ExamGroup title="Anforderungsbereich I · Grundlagen" start={1} entries={[
      ["Was bedeutet Sozialstaat?", "Der Staat schützt vor sozialen Notlagen, fördert soziale Sicherheit und ermöglicht Teilhabe."],
      ["Wo ist der Sozialstaat im Grundgesetz verankert?", "Art. 20 Abs. 1 GG."],
      ["Warum ist das Sozialstaatsprinzip ein Staatsziel und kein Anspruch auf eine konkrete Einzelleistung?", "Es bindet den Gesetzgeber, legt aber keine einzelne Leistung mit Betrag und Voraussetzungen fest. Solche Ansprüche folgen aus den Sozialgesetzen. Das menschenwürdige Existenzminimum ist durch Art. 1 Abs. 1 in Verbindung mit Art. 20 Abs. 1 GG grundrechtlich geschützt."],
      ["Nenne mindestens fünf abgesicherte Lebensrisiken.", "Krankheit, Pflegebedürftigkeit, Arbeitslosigkeit, Arbeitsunfall, Erwerbsminderung und Alter."],
    ]} />
    <ExamGroup title="Anforderungsbereich II · Analyse und Anwendung" start={5} entries={[
      ["Warum ist Freiheit ohne soziale Absicherung unvollständig?", "Formale Rechte allein helfen wenig, wenn Krankheit oder Armut die tatsächlichen Handlungsmöglichkeiten einschränken. Soziale Sicherung hilft, Rechte und Freiheiten praktisch zu nutzen."],
      ["Welche Aufgaben übernimmt der Sozialstaat im Alltag?", "Er sichert zum Beispiel den Zugang zu medizinischer Behandlung, unterstützt bei Pflegebedarf, ersetzt unter bestimmten Voraussetzungen einen Teil des Einkommens bei Arbeitslosigkeit und sichert im Alter ab."],
      ["Ordne Arztbesuch, Pflegeheim, Arbeitslosengeld I und Reha nach Unfall zu. Begründe.", <><b>Arztbesuch:</b> GKV bei medizinisch notwendiger Versorgung eines GKV-Versicherten. <b>Pflegeheim:</b> Pflegeversicherung übernimmt bei Anspruch einen Teil der Kosten, gegebenenfalls ergänzt durch Hilfe zur Pflege. <b>Arbeitslosengeld I:</b> Arbeitslosenversicherung, wenn die Anspruchsvoraussetzungen erfüllt sind. <b>Reha:</b> Unfallversicherung nach versichertem Arbeits- oder Wegeunfall; nach einem Privatunfall je nach Rehaziel und Voraussetzungen etwa Kranken- oder Rentenversicherung.</>],
      ["Warum braucht der Sozialstaat eine verbindliche Finanzierung?", "Verlässliche Beiträge und Steuern verteilen Kosten und Risiken auf viele. Auch bei hohen oder unvorhersehbaren Kosten bleiben Leistungen finanzierbar."],
      ["Was bedeutet das Solidarprinzip?", "Viele tragen das Risiko gemeinsam. In der GKV richtet sich der Beitrag grundsätzlich nach dem beitragspflichtigen Einkommen, nicht nach dem persönlichen Krankheitsrisiko. Leistungen richten sich grundsätzlich nach dem medizinischen Bedarf."],
      ["Wie zeigt sich Subsidiarität beim Pflegeheim oder beim Bürgergeld?", <><b>Pflegeheim:</b> Pflegekassenleistung und anrechenbare eigene Mittel gehen vor; bei ungedecktem Bedarf kommt Hilfe zur Pflege infrage. <b>Grundsicherung nach dem SGB II:</b> Der Anspruch richtet sich nach Hilfebedürftigkeit. Anrechenbares Einkommen, verwertbares Vermögen und vorrangige Ansprüche sind zu berücksichtigen; Freibeträge und Ausnahmen gelten.</>],
      ["Welche Voraussetzungen gelten für Hilfe nach dem Sozialhilfeprinzip?", "Ein gesetzlich anerkannter Bedarf bleibt ungedeckt, weil einsetzbare eigene Mittel und vorrangige Leistungen nicht ausreichen. Hinzu kommen die besonderen Voraussetzungen der beantragten Hilfe, etwa der Pflegebedarf bei Hilfe zur Pflege."],
    ]} />
      </div>
    </details>
    <SozialstaatLerntest key={userId ?? "guest"} userId={userId} />
  </div>;
}

const insurances = [
  { letter: "K", title: "Krankenversicherung", law: "SGB V", link: "sgb_5", who: "Zum Beispiel pflichtversicherte Beschäftigte und Auszubildende; freiwillige Mitglieder sowie Ehepartner und Kinder bei erfüllten Voraussetzungen familienversichert.", benefit: "Arzt- und Krankenhausbehandlung, Arzneimittel, Vorsorge; bei erfüllten Voraussetzungen Krankengeld.", condition: "Versicherungsschutz und Voraussetzungen der konkreten Leistung; für Behandlung grundsätzlich medizinische Notwendigkeit." },
  { letter: "R", title: "Rentenversicherung", law: "SGB VI", link: "sgb_6", who: "Vor allem Beschäftigte und Auszubildende, daneben bestimmte Selbstständige; freiwillige Versicherung ist möglich.", benefit: "Alters-, Erwerbsminderungs- und Hinterbliebenenrenten sowie Rehabilitation.", condition: "Je nach Leistung: Regelaltersrente erfordert Regelaltersgrenze und grundsätzlich fünf Jahre Wartezeit. Für andere Renten gelten weitere Voraussetzungen." },
  { letter: "U", title: "Unfallversicherung", law: "SGB VII", link: "sgb_7", who: "Unter anderem Beschäftigte, Auszubildende, Schüler und Studierende sowie Personen, die bei Unglücksfällen Hilfe leisten.", benefit: "Prävention, Heilbehandlung, Rehabilitation, bei Anspruch Verletztengeld oder Rente.", condition: "Für Leistungen nach einem Schaden: ein versicherter Arbeits- oder Wegeunfall oder eine anerkannte Berufskrankheit. Keine übliche Arbeitnehmerbeteiligung an den Beiträgen." },
  { letter: "P", title: "Pflegeversicherung", law: "SGB XI", link: "sgb_11", who: "Gesetzlich Krankenversicherte grundsätzlich in der sozialen Pflegeversicherung; privat Krankenversicherte brauchen eine private Pflegepflichtversicherung.", benefit: "Je nach Pflegegrad zum Beispiel Pflegegeld, Pflegesachleistungen oder Zuschuss zur stationären Pflege. Keine Vollkostenversicherung.", condition: "Antrag, festgestellter Pflegegrad und grundsätzlich zwei Jahre Vorversicherung in den letzten zehn Jahren. Pflegebedürftigkeit muss voraussichtlich mindestens sechs Monate bestehen." },
  { letter: "A", title: "Arbeitslosenversicherung", law: "SGB III", link: "sgb_3", who: "Vor allem versicherungspflichtig Beschäftigte und Auszubildende; ein Minijob allein begründet in der Regel keine Versicherungspflicht.", benefit: "Arbeitslosengeld I; im Rahmen der Arbeitsförderung auch Beratung, Vermittlung und Förderung.", condition: "Für Arbeitslosengeld I: arbeitslos, arbeitslos gemeldet und Anwartschaft erfüllt. In der Regel mindestens zwölf Monate Versicherungspflicht innerhalb der letzten 30 Monate." },
];

const notsanSgb = [
  ["III", "Arbeitsförderung", "Arbeitslosengeld I, Berufsberatung und Vermittlung."],
  ["V", "Gesetzliche Krankenversicherung", "Krankenbehandlung und Fahrkosten, etwa für Rettungsfahrten (§ 60)."],
  ["VI", "Gesetzliche Rentenversicherung", "Medizinische Reha und Rente bei Erwerbsminderung."],
  ["VII", "Gesetzliche Unfallversicherung", "Arbeits- und Wegeunfälle, Berufskrankheiten."],
  ["VIII", "Kinder- und Jugendhilfe", "Kinderschutz: Schutzauftrag des Jugendamts bei Kindeswohlgefährdung (§ 8a)."],
  ["IX", "Rehabilitation und Teilhabe von Menschen mit Behinderungen", "Reha, Leistungen zur Teilhabe und Schwerbehindertenrecht."],
  ["XI", "Soziale Pflegeversicherung", "Pflegegrad und Leistungen der Pflegekasse."],
  ["XII", "Sozialhilfe", "Zum Beispiel Hilfe zur Pflege bei ungedecktem Bedarf."],
];

export function Sozialversicherung() {
  return <div className="legal-copy">
    <aside className="legal-key"><small>Merkhilfe</small><h3>KRUPA: die fünf Säulen</h3><p><b>K</b>rankenversicherung · <b>R</b>entenversicherung · <b>U</b>nfallversicherung · <b>P</b>flegeversicherung · <b>A</b>rbeitslosenversicherung</p></aside>
    <p>Wer versichert ist und welche Leistungen zustehen, richtet sich nach dem jeweiligen Zweig. Hier stehen die typischen Prüfungsfälle.</p>
    <div className="legal-flip-grid">{insurances.map(item => <Versicherungskarte key={item.letter} letter={item.letter} title={item.title}>
      <p><strong>{item.law}</strong> · <a href={`https://www.gesetze-im-internet.de/${item.link}/`} aria-label={`Gesetzestext zu ${item.law} öffnen`}>Gesetzestext</a></p>
      <p><strong>Wer ist versichert?</strong> {item.who}</p>
      <p><strong>Leistungen:</strong> {item.benefit}</p>
      <p><strong>Voraussetzungen:</strong> {item.letter === "U" ? <>Ein versicherter <mark><strong>Arbeitsunfall</strong></mark>, <mark><strong>Wegeunfall</strong></mark> oder eine anerkannte <mark><strong>Berufskrankheit</strong></mark>. Beschäftigte zahlen üblicherweise keine eigenen Beiträge.</> : item.condition}</p>
    </Versicherungskarte>)}</div>
    <h3 id="notsan-sgb-title">Wichtige Sozialgesetzbücher für NotSan</h3>
    <div className="table-scroll legal-sgb-table">
      <table aria-labelledby="notsan-sgb-title">
        <thead><tr><th scope="col">SGB</th><th scope="col">Thema und Prüfungsbezug</th></tr></thead>
        <tbody>{notsanSgb.map(([number, title, example]) => <tr key={number}>
          <th scope="row">SGB {number}</th><td><strong>{title}</strong><br />{example}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <SozialversicherungPruefungsfrage />
    <figure className="legal-care-path">
      <figcaption><h3>Pflegegrad beantragen</h3><p>Vom ersten Anruf bis zum schriftlichen Bescheid</p></figcaption>
      <ol>
        <li><span aria-hidden="true">1</span><div><h4>Antrag stellen</h4><p>Bei der <strong>Pflegekasse</strong>, auch telefonisch. Privat Versicherte wenden sich an ihre Pflegepflichtversicherung. Datum notieren.</p></div></li>
        <li><span aria-hidden="true">2</span><div><h4>Begutachtung</h4><p>Meist prüft der <strong>Medizinische Dienst</strong> bei gesetzlich Versicherten die Selbstständigkeit im Alltag.</p></div></li>
        <li><span aria-hidden="true">3</span><div><h4>Bescheid prüfen</h4><p>Die <strong>Pflegekasse entscheidet</strong> auf Grundlage des Gutachtens und schickt den Bescheid.</p></div></li>
        <li><span aria-hidden="true">4</span><div><h4>Falls nötig: Widerspruch</h4><p>Gesetzlich Versicherte können widersprechen. <strong>Frist und Hinweise</strong> im Bescheid beachten.</p></div></li>
      </ol>
      <p className="legal-care-path-source"><a href="https://www.bundesgesundheitsministerium.de/themen/pflege/online-ratgeber-pflege/pflegebeduerftig-was-nun">BMG: Antragsverfahren</a></p>
    </figure>
    <Versicherungspraxis />
  </div>;
}

export function Krankenhausrecht() {
  return <div className="legal-copy legal-hospital">
    <h3>Akteure im Gesundheitssystem</h3>
    <div className="legal-grid">
      <article><b>Leistungsfinanzierer (Kostenträger)</b><p>Zum Beispiel gesetzliche Krankenkassen, private Krankenversicherer und bei Arbeitsunfällen die gesetzliche Unfallversicherung.</p></article>
      <article><b>Leistungserbringer</b><p>Zum Beispiel Arztpraxen, Krankenhäuser, Apotheken, Pflegeeinrichtungen und Rettungsdienste.</p></article>
      <article><b>Leistungsempfänger</b><p>Patientinnen und Patienten, die Untersuchung, Behandlung oder andere Leistungen erhalten.</p></article>
    </div>
    <h3>Wer regelt und wer finanziert?</h3>
    <div className="legal-compare">
      <article><b>Bund · gesetzlicher Rahmen</b><p>Regelt z. B. die gesetzliche Krankenversicherung im SGB V und die Grundzüge der Krankenhausfinanzierung im KHG. Im Gesundheitssystem gibt es auch Bundeszuschüsse, etwa an den Gesundheitsfonds.</p></article>
      <article><b>Länder · Planung und Investitionen</b><p>Planen die stationäre Versorgung, bestimmen Versorgungsaufträge und fördern Investitionen der Krankenhäuser, etwa Neubauten oder größere Geräte.</p></article>
    </div>
    <aside className="legal-key legal-funding">
      <h3>Merke: Duale Krankenhausfinanzierung</h3>
      <div className="legal-compare">
        <article><h4><mark>Länder → Investitionen</mark></h4><p>Zum Beispiel Klinikneubauten und größere Medizingeräte.</p></article>
        <article><h4><mark>Kostenträger → Behandlung</mark></h4><p>Die laufenden Behandlungskosten tragen vor allem die Krankenkassen.</p></article>
      </div>
      <p><a href="https://www.gesetze-im-internet.de/khg/__4.html">§ 4 KHG</a> · <a href="https://www.bundesgesundheitsministerium.de/krankenhausfinanzierung/">BMG: Krankenhausfinanzierung</a></p>
    </aside>
    <h3>Vier klassische Versorgungsstufen</h3>
    <p>Die Fachrichtungen zeigen die klassische Einteilung fürs Lernen. Sie sind <strong>keine bundesweit verbindliche Mindestliste</strong>.</p>
    <ol className="legal-care-levels">
      <li><span aria-hidden="true">01</span><div><h4>Grundversorgung</h4><p>Typischer Kern: <strong>Innere Medizin und Allgemeinchirurgie</strong> für die wohnortnahe Basisversorgung.</p></div></li>
      <li><span aria-hidden="true">02</span><div><h4>Regelversorgung</h4><p>Weitere Abteilungen, z. B. <strong>Gynäkologie und Geburtshilfe</strong> oder <strong>Orthopädie</strong>.</p></div></li>
      <li><span aria-hidden="true">03</span><div><h4>Schwerpunktversorgung</h4><p>Breiter und spezialisierter, z. B. zusätzlich <strong>Neurologie</strong> oder <strong>Kinder- und Jugendmedizin</strong>.</p></div></li>
      <li><span aria-hidden="true">04</span><div><h4>Maximalversorgung</h4><p>Hoch spezialisierte Fächer, z. B. <strong>Herzchirurgie</strong> oder <strong>Neurochirurgie</strong>. Viele Universitätskliniken gehören dazu.</p></div></li>
    </ol>
    <p><b>Für den Rettungsdienst:</b> Für einen konkreten Standort in Thüringen zählen der Versorgungsauftrag, zugewiesene Leistungsgruppen und aktuell verfügbare Ressourcen – etwa ein tatsächlich verfügbares Herzkatheterlabor. Ein <b>Fachkrankenhaus</b> ist ein spezialisierter Kliniktyp, keine fünfte Stufe.</p>
    <p><a href="https://gesund.bund.de/krankenhaeuser">Gesund.bund: Versorgungsstufen</a> · <a href="https://soziales.thueringen.de/gesundheit/krankenhaus/krankenhausplanung">Thüringer Krankenhausplanung</a></p>
    <h3>Krankenhausträger: Wer betreibt die Klinik?</h3>
    <div className="legal-grid">
      <article><b>Öffentlich</b><p>Zum Beispiel eine Kommune, ein Landkreis oder ein Land.</p></article>
      <article><b>Freigemeinnützig</b><p>Zum Beispiel das DRK, kirchliche Träger oder gemeinnützige Stiftungen.</p></article>
      <article><b>Privat</b><p>Zum Beispiel ein privatwirtschaftliches Klinikunternehmen.</p></article>
    </div>
    <h3>Drei Formen des Krankenhausaufnahmevertrags</h3>
    <div className="legal-grid legal-contracts">
      <article><h4>Totaler Krankenhausaufnahmevertrag</h4><p><strong>Vertraglich haftet der Krankenhausträger</strong> für Pflichtverletzungen bei Behandlung, Pflege und Organisation. Fehler seines eingesetzten Personals werden ihm im Rahmen seiner Vertragspflichten zugerechnet.</p></article>
      <article><h4>Gespaltener Krankenhausaufnahmevertrag</h4><p><strong>Vertraglich haftet der Belegarzt</strong> für Fehler bei seiner ärztlichen Behandlung. <strong>Der Krankenhausträger haftet</strong> für Verletzungen eigener Pflichten, etwa bei Pflege, Unterbringung oder Organisation.</p></article>
      <article><h4>Totaler Vertrag mit Arztzusatzvertrag</h4><p><strong>Der Krankenhausträger bleibt Vertragspartner für die Behandlung.</strong> Der Wahlarzt haftet zusätzlich vertraglich für Pflichten aus seinem eigenen Vertrag. Bei einem Behandlungsfehler können beide haften.</p></article>
    </div>
    <aside className="legal-callout">
      <h4>Prüfungsfalle: vertraglich oder deliktisch?</h4>
      <p>Eine Wahlleistungsvereinbarung ist <strong>nicht automatisch ein Arztzusatzvertrag</strong>. Auch ohne eigenen Vertrag kann der Arzt für eine eigene schuldhafte Rechtsgutverletzung <strong>deliktisch</strong> haften. Die Vertragsform zeigt, wer welche Pflicht schuldet; ob tatsächlich ein Anspruch besteht, hängt vom Fall ab.</p>
    </aside>
    <p><a href="https://www.gesetze-im-internet.de/bgb/__280.html">§ 280 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__278.html">§ 278 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__823.html">§ 823 BGB</a></p>
    <h3>Notfallaufnahme in Thüringen</h3>
    <div className="legal-compare">
      <article><b>§ 18 ThürKHG · Aufnahmepflicht</b><p>Notfallpatienten sind im Rahmen von Versorgungsauftrag und Leistungsfähigkeit vorrangig aufzunehmen und zu versorgen. Bei eingeschränkten Möglichkeiten <strong>bleibt die Notaufnahmeverpflichtung bestehen</strong>. Erstversorgung und weitere Maßnahmen müssen so abgesichert sein, dass bei Weiterverlegung keine Gefährdung zu erwarten ist.</p><p><a href="https://parldok.thueringer-landtag.de/ParlDok/dokument/96506/130_plenarsitzung.pdf#page=83">Thüringer Landtag zur Notfallaufnahme</a></p></article>
      <article><b>§ 323c StGB · unterlassene Hilfeleistung</b><p>Allgemeine Pflicht zur erforderlichen und zumutbaren Hilfe in Notlagen. Sie kann bei verweigerter Hilfe zusätzlich relevant sein, ist aber nicht die spezielle Grundlage der Krankenhaus-Aufnahmepflicht.</p><p><a href="https://www.gesetze-im-internet.de/stgb/__323c.html">§ 323c StGB</a></p></article>
    </div>
    <p><b>Präklinisch:</b> Zielklinik nach medizinischer Eignung und Leistungsfähigkeit auswählen; mit Leitstelle und Klinik abstimmen und die Entscheidung dokumentieren.</p>
  </div>;
}
