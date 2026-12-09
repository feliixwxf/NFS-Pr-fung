"use client";

import { useRef, type ReactNode } from "react";
import WrittenTermSearch from "./written-term-search";

const criteria = [
  ["Objektivität", "Das Ergebnis hängt möglichst nicht davon ab, wer die Messung durchführt, auswertet oder interpretiert."],
  ["Reliabilität · Zuverlässigkeit", "Unter vergleichbaren Bedingungen liefert die Messung bei unverändertem Merkmal ähnliche Ergebnisse."],
  ["Validität · Gültigkeit", "Die Messung erfasst tatsächlich das Merkmal, das erfasst werden soll."],
  ["Repräsentativität · Stichprobe", "Die Stichprobe bildet die Zielgruppe für die konkrete Fragestellung hinreichend ab. Größe allein reicht dafür nicht."],
];

const steps = [
  ["Aufgabenstellung", "Ein Problem aus der Praxis benennen: Was ist unklar und warum ist das wichtig?"],
  ["Klinische Frage formulieren", "Aus dem Problem eine beantwortbare Frage machen. PICO hilft: Patientengruppe, Intervention, Vergleich, Ergebnis."],
  ["Literaturrecherche", "Gezielt nach passenden Leitlinien, systematischen Übersichten und Originalstudien suchen. Suchbegriffe und Quellen dokumentieren."],
  ["Kritische Beurteilung", "Prüfen, wie belastbar die Ergebnisse sind und ob sie zu unserer Fragestellung passen."],
  ["Implementierung und Adaption", "Die Erkenntnisse im Team in die Praxis übertragen und an Patient, Einsatzlage, Ressourcen und geltende VFA anpassen."],
  ["Evaluation", "Überprüfen, ob die Umsetzung wie geplant erfolgt und das gewünschte Ergebnis erreicht wurde. Bei Bedarf nachbessern."],
];

function StudySection({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return <details className="communication-section">
    <summary><span>{number}</span><div><h2>{title}</h2></div><i aria-hidden="true">⌄</i></summary>
    <div className="communication-section-content"><div className="communication-copy">{children}</div></div>
  </details>;
}

export default function WissenschaftlichesArbeitenLesson({ onBack, finale }: { onBack: () => void; finale: ReactNode }) {
  const flow = useRef<HTMLDivElement>(null);
  const toggleAll = (open: boolean) => flow.current?.querySelectorAll<HTMLDetailsElement>("details").forEach((section) => { section.open = open; });
  return <section className="page-section legal-reader communication-reader terminology-reader">
    <button className="back-button" type="button" onClick={onBack}>← Schriftliche Fachbereiche</button>
    <header className="communication-hero terminology-hero">
      <div><span className="eyebrow light">Schriftliche Prüfung · Grundlagen</span><h1>Wissenschaftliches Arbeiten</h1><p>Studien beurteilen und wissenschaftliche Erkenntnisse im Rettungsdienst sinnvoll anwenden.</p></div>
      <div><b>5</b><span>Lernabschnitte</span></div>
    </header>
    <div className="communication-toolbar" role="group" aria-label="Leseabschnitte steuern">
      <button type="button" onClick={() => toggleAll(true)}>Alles ausklappen</button>
      <button type="button" onClick={() => toggleAll(false)}>Alles einklappen</button>
    </div>
    <WrittenTermSearch rootRef={flow} />
    <div className="legal-reading-flow" ref={flow}>
      <StudySection number="01" title="Zweck und drei Säulen der Wissenschaft">
        <p><b>Zweck:</b> Wissen <b>erzeugen</b>, <b>objektivieren</b>, <b>systematisieren</b> und <b>überprüfen</b>. Erkenntnisse sollen begründet, geordnet und für andere nachvollziehbar sein.</p>
        <h3>Die drei Säulen als Lernmodell</h3>
        <div className="communication-grid">
          <article><b>Lehre</b><p>Wissen und Methoden weitergeben und verständlich machen.</p></article>
          <article><b>Forschung</b><p>Fragen systematisch untersuchen und neue Erkenntnisse gewinnen.</p></article>
          <article><b>Theoriebildung</b><p>Erkenntnisse zu überprüfbaren Erklärungen und Modellen verbinden.</p></article>
        </div>
      </StudySection>
      <StudySection number="02" title="Gütekriterien">
        <div className="communication-grid">{criteria.map(([term, definition]) => <article key={term}><b>{term}</b><p>{definition}</p></article>)}</div>
        <aside className="communication-exam-tip"><b>Prüfungsfalle</b><p>Ein Blutdruckgerät, das immer 20 mmHg zu hoch misst, kann zuverlässig messen und trotzdem falsche Werte liefern. Objektivität, Reliabilität und Validität betreffen die Messung; Repräsentativität betrifft die Stichprobe und die Übertragbarkeit.</p></aside>
      </StudySection>
      <StudySection number="03" title="Was ist evidenzbasierte Notfallmedizin?">
        <p><b>Evidenzbasierte Notfallmedizin (EBNM)</b> bedeutet: Die bestverfügbaren wissenschaftlichen Erkenntnisse mit klinischer Erfahrung und dem Patientenwillen verbinden, um im konkreten Notfall begründet zu entscheiden.</p>
        <p>Präklinisch zählen auch Zeitkritik, verfügbare Ressourcen und gültige lokale VFA. Im akuten Einsatz werden nötige Maßnahmen nicht für eine Literaturrecherche unterbrochen.</p>
      </StudySection>
      <StudySection number="04" title="Die sechs Schritte der EBNM-Methode">
        <ol className="listening-steps">{steps.map(([title, detail]) => <li key={title}><b>{title}</b><span>{detail}</span></li>)}</ol>
        <aside className="communication-case"><small>Zur Einordnung</small><p>Das Netzwerk Evidenzbasierte Medizin beschreibt fünf Schritte und beginnt mit der klinischen Frage. Für die Prüfung steht hier die Aufgabenstellung als eigener Schritt davor.</p></aside>
      </StudySection>
      <StudySection number="05" title="Literatur bewerten">
        <ol className="listening-steps">
          <li><b>Quellen vergleichen</b><span>Untersuchen sie dieselbe Frage und vergleichbare Personen? Abweichende Ergebnisse anhand von Studiendesign, Stichprobe und Zielgrößen erklären.</span></li>
          <li><b>Echtheit und Qualität prüfen</b><span>Autorenschaft, Fachzeitschrift oder Herausgeber, Datum und Originalquelle nachvollziehen. Auf Korrekturen, Rückzüge und mögliche Interessenkonflikte achten.</span></li>
          <li><b>Methoden prüfen</b><span>Passen Studiendesign, Auswahl der Teilnehmenden, Vergleichsgruppe, Messung und Auswertung zur Frage? Welche Verzerrungen sind möglich, und ist das Ergebnis auf unseren Rettungsdienst übertragbar?</span></li>
        </ol>
      </StudySection>
    </div>
    {finale}
    <section className="legal-sources communication-sources"><h2>Fachquellen</h2><p><a href="https://www.ebm-netzwerk.de/de/service-ressourcen/ebm-basics/methodik">Netzwerk Evidenzbasierte Medizin: Methodik</a> · <a href="https://zis.gesis.org/s/skala/openScale/259">GESIS: Gütekriterien einer Messung</a> · <a href="https://www.gesis.org/gesis-guides/gesis-survey-guides/statistics">GESIS: Stichprobe und Repräsentation</a></p></section>
  </section>;
}
