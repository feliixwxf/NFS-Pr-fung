import type { ComponentType, ReactNode } from "react";
import ObstetricAnatomy from "./obstetric-anatomy";
import { ChapterHeading } from "./oral-lesson-ui";

type FigureProps = { src: string; alt: string; caption: string; wide?: boolean };
type Props = { Figure: ComponentType<FigureProps>; Vfa: ComponentType<FigureProps>; children: ReactNode };

export default function EugLesson({ Figure, Vfa, children }: Props) {
  const section = (number: string, kicker: string, title: string, body: ReactNode) => (
    <section className={`lesson-section${number === "04" ? " red-flag-section" : number === "10" ? " vfa-chapter" : ""}`} key={number}>
      <ChapterHeading number={number} kicker={kicker} title={title} />
      <div className="lesson-prose script-copy">{body}</div>
    </section>
  );
  return <article className="lesson-article reference-reading-lesson eug-lesson obstetric-lesson">
    <div className="lesson-intro"><p className="lead">Unterbauchschmerz in der Frühschwangerschaft verlangt eine rasche Einordnung: Eine extrauterine Schwangerschaft kann bei Ruptur zu einer lebensbedrohlichen inneren Blutung führen.</p></div>
    {section("01", "Grundverständnis", "Definition", <p>Eine Extrauteringravidität (EUG) ist die Einnistung einer befruchteten Eizelle außerhalb der Gebärmutterhöhle. Meist liegt sie im Eileiter; seltener sind Eierstock oder Bauchhöhle betroffen.</p>)}
    {section("02", "Anatomie / Physiologie", "Anatomie und Physiologie", <>
      <ObstetricAnatomy />
      <aside className="knowledge-note"><b>Merke: Befruchtung und Einnistung sind nicht dasselbe</b><p>Die Befruchtung findet meist im Eileiter statt, die Einnistung normalerweise in der Gebärmutterschleimhaut.</p></aside>
    </>)}
    {section("03", "Pathophysiologie", "Wie entsteht eine EUG?", <>
      <div className="obstetric-grid">
        <div><h3>1 · Transport gestört</h3><p>Vernarbung oder gestörte Beweglichkeit des Eileiters können den Weitertransport verzögern.</p></div>
        <div><h3>2 · Einnistung am falschen Ort</h3><p>Der frühe Embryo nistet sich außerhalb der Gebärmutterhöhle ein, am häufigsten im Eileiter.</p></div>
        <div><h3>3 · Innere Blutung möglich</h3><p>Beim Wachstum können Gefäße verletzt werden oder der Eileiter einreißen. Blut kann sich unbemerkt in der Bauchhöhle sammeln.</p></div>
      </div>
      <p><b>Risikofaktoren:</b> frühere EUG, Eileiteroperation oder vorausgegangene Beckenentzündung. Eine EUG ist auch ohne bekannte Risikofaktoren möglich.</p>
      <Figure src="/lessons/eug/einnistungsorte.svg" alt="Mögliche Einnistungsorte: Eileiterampulle, Isthmus und Eileiterabschnitt in der Gebärmutterwand sowie Eierstock, Gebärmutterhals und Bauchhöhle" caption="Mögliche Einnistungsorte" wide />
    </>)}
    {section("04", "Warnzeichen", "Symptome und Warnzeichen", <><p>Einseitiger Unterbauchschmerz, ausbleibende Regelblutung oder Schmierblutung sowie mögliche Schwangerschaftszeichen ergeben zusammen einen wichtigen Verdacht. Druckschmerz und Abwehrspannung können auf ein akutes Abdomen hinweisen.</p><aside className="red-flags"><span>!</span><div><small>Red Flags</small><h3>Kreislaufkollaps oder Zeichen einer inneren Blutung</h3><p>Blässe, Schwäche, Schwindel, Synkope, Tachykardie, Hypotonie und zunehmender Bauchschmerz sind bei möglicher Schwangerschaft zeitkritisch. Die sichtbare vaginale Blutung bildet den inneren Blutverlust nicht zuverlässig ab.</p></div></aside></>)}
    {section("05", "Gefahren", "Komplikationen und Gefahren", <>
      <p>Bei Tubarruptur drohen intraabdominelle Blutung und hämorrhagischer Schock. Eine Bauchhöhlenschwangerschaft kann benachbarte Organe und Gefäße gefährden. Die Kreislauflage kann sich rasch verschlechtern; ein zunächst stabiler Befund ist keine Entwarnung.</p>
      <aside className="knowledge-note"><b>Warum kann die Schulter schmerzen?</b><p>Blut in der Bauchhöhle kann das Zwerchfell reizen. Der Schmerz wird dann über den Zwerchfellnerv (Nervus phrenicus) in die Schulter projiziert. Schulterspitzenschmerz mit Unterbauchschmerz oder Synkope ist bei möglicher Schwangerschaft ein Warnzeichen.</p></aside>
    </>)}
    {section("06", "Vorbereitung", "Einsatzmaterialien", <div className="material-chips">{["Notfallrucksack", "EKG / Monitoring", "Blutdruck / SpO₂", "i.v.-Material", "Infusion", "Sauerstoff / Beatmung", "Absaugung", "Wärmeerhalt", "Transportmittel"].map(x => <span key={x}>{x}</span>)}</div>)}
    {section("07", "Erstmaßnahmen", "Erstmaßnahmen und Anamnese", <><div className="obstetric-grid"><div><h3>Priorisieren</h3><p>Eigenschutz, cABCDE, Kreislauf und Blutungszeichen beurteilen.</p></div><div><h3>Einordnen</h3><p>OPQRST und SAMPLERS, besonders letzte Regelblutung und Schwangerschaftsmöglichkeit.</p></div><div><h3>Untersuchen</h3><p>Abdomen schonend beurteilen, Blutung erfragen und beobachten.</p></div><div><h3>Organisieren</h3><p>Monitoring, Notarztbedarf und frühzeitige Zielklinikplanung.</p></div></div><h3>SAMPLERS · auf EUG fokussiert</h3><div className="samplers-grid"><p><b>S · Symptome</b>Schmerz, Blutung, Schwindel</p><p><b>A · Allergien</b>Für Maßnahmen relevant</p><p><b>M · Medikamente</b>Auch Verhütung</p><p><b>P · Vorgeschichte</b>Frühere EUG, OP, Entzündung</p><p><b>L · Letzte Aufnahme</b>Essen, Trinken</p><p><b>E · Ereignis</b>Beginn und Verlauf</p><p><b>R · Risiken</b>Rauchen, Endometriose</p><p><b>S · Schwangerschaft</b>Test, letzte Regel, SSW</p></div><p><b>OPQRST:</b> Beginn, Auslöser, Schmerzcharakter, Ort/Ausstrahlung, Stärke und Zeitverlauf. Blutungsbeginn, Menge, Farbe sowie Gerinnsel oder Gewebe zusätzlich erfragen.</p></>)}
    {section("08", "Entscheidungsfindung", "Differenzialdiagnosen", <>
      <div className="obstetric-grid">
        <div><h3>Gynäkologisch</h3><p>Fehlgeburt, Eierstocktorsion, blutende Ovarialzyste oder Adnexitis.</p></div>
        <div><h3>Nicht gynäkologisch</h3><p>Zum Beispiel Appendizitis, Harnwegsinfekt oder Harnleiterstein.</p></div>
      </div>
      <aside className="knowledge-note"><b>Schwangerschaftstest positiv ≠ Lage geklärt</b><p>Der Test weist eine Schwangerschaft nach, aber keinen Einnistungsort. In der Klinik helfen transvaginaler Ultraschall und bei unklarer Lage gegebenenfalls serielle β-hCG-Werte. Bei Schockverdacht werden Versorgung und Transport dafür nicht verzögert.</p></aside>
    </>)}
    {section("09", "Versorgung und Transport", "Weitere Maßnahmen", <><div className="obstetric-grid"><div><h3>Verlauf sichern</h3><p>Vitalwerte seriell prüfen · Wärmeerhalt · schonend lagern</p></div><div><h3>Bedarfsgerecht handeln</h3><p>i.v.-Zugang nach Indikation · O₂ nach Oxygenierung und Klinik</p></div><div><h3>Früh eskalieren</h3><p>Notarzt bei starken Schmerzen, Schockzeichen oder kritischer Lage</p></div><div><h3>Transport priorisieren</h3><p>Keine vermeidbare Verzögerung · Verlauf dokumentieren</p></div></div><aside className="knowledge-note"><b>Ziel und Übergabe: Gynäkologie mit operativer Versorgung</b><p>Verdacht, Schwangerschaftsdaten, Blutung, Kreislaufverlauf und Maßnahmen voranmelden.</p></aside></>)}
    {section("10", "Verfahrensanweisungen", "VFA Thüringen 2026/2027", <><p>Für die präklinische Versorgung sind besonders der Leitpfad zur Notarztnachforderung und der intravenöse Zugang relevant. Die Verfahrensanweisungen sind vergrößerbar und einklappbar.</p><div className="vfa-stack"><Vfa src="/lessons/lungenarterienembolie/vfa-notarztnachforderung-16.png" alt="Thüringer Leit­algorithmus L5 zur Notarztnachforderung" caption="VFA L5 · Notarztnachforderung" /><Vfa src="/lessons/lungenarterienembolie/vfa-intravenoeser-zugang-19.png" alt="Thüringer Verfahrensanweisung 01 intravenöser Zugang, Leitalgorithmus L7" caption="VFA 01 / L7 · Intravenöser Zugang" /></div></>)}
    {children}
    <p className="lesson-source">Fachliche Grundlagen: Thüringer Verfahrensanweisungen 2026/2027 und <a href="https://www.nice.org.uk/guidance/ng126/chapter/recommendations" target="_blank" rel="noreferrer">NICE-Leitlinie NG126</a> zu klinischen Warnzeichen und Zielversorgung.</p>
  </article>;
}
