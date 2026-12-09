"use client";

import { useState } from "react";
import { preparationQuestions, preparationTopics } from "./exam-preparation-2026-data";

const areas = [...new Set(preparationQuestions.map((item) => item.area))].sort((a, b) => a.localeCompare(b, "de"));

function groupBy<T, K>(rows: T[], key: (row: T) => K) {
  const groups = new Map<K, T[]>();
  for (const row of rows) {
    const group = key(row);
    const entries = groups.get(group);
    if (entries) entries.push(row);
    else groups.set(group, [row]);
  }
  return groups;
}
const sources = [
  ["ERC-Leitlinien 2025", "https://www.erc.edu/science-research/guidelines/guidelines-2025/guidelines-2025-English/"],
  ["Dyspnoe · American Thoracic Society", "https://doi.org/10.1164/RCCM.201111-2042ST"],
  ["Orthopnoe · ACC/AHA", "https://www.jacc.org/doi/10.1016/j.jacc.2020.11.012"],
  ["Eupnoe · Atemphysiologie", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7363481/"],
  ["S3-Leitlinie Schwerverletzten-Behandlung", "https://register.awmf.org/de/leitlinien/detail/187-023"],
  ["ESC-Leitlinie zum akuten Koronarsyndrom", "https://www.escardio.org/static-file/Escardio/Guidelines/Products/Slide%20sets/2023%20Gls/Essential%20Messages_2023%20ACS.pdf"],
  ["Leitlinie zu Status epilepticus", "https://www.nice.org.uk/guidance/ng217/chapter/treating-status-epilepticus-repeated-or-cluster-seizures-and-prolonged-seizures"],
  ["ADA zu hyperglykämischen Notfällen", "https://doi.org/10.2337/dc26-s016"],
  ["RKI-Desinfektionsmittelliste", "https://www.rki.de/DE/Themen/Infektionskrankheiten/Krankenhaushygiene/Desinfektionsmittelliste/desinfektionsmittelliste-node.html"],
  ["WHO zur Händehygiene", "https://www.who.int/publications/m/item/five-moments-for-hand-hygiene"],
  ["Thüringer Krankenhausplanung", "https://soziales.thueringen.de/gesundheit/krankenhaus/krankenhausplanung"],
  ["Landesrettungsdienstplan Thüringen", "https://www.kv-thueringen.de/rettungsdienst/gestzliche-grundlagen-fuer-den-rettungsdienst-thueringen"],
  ["MPBetreibV", "https://www.gesetze-im-internet.de/mpbetreibv_2025/BJNR0260B0025.html"],
  ["EU-MDR", "https://eur-lex.europa.eu/eli/reg/2017/745/oj"],
];

export default function ExamPreparation2026({ onBack, initialArea }: { onBack: () => void; initialArea: string }) {
  const [area, setArea] = useState(initialArea);
  const [query, setQuery] = useState("");
  const search = query.trim().toLocaleLowerCase("de");
  const visible = preparationQuestions.filter((item) =>
    (!area || item.area === area) &&
    (!search || [String(item.id).padStart(3, "0"), item.question, item.answer, item.reference, item.sub]
      .some((value) => value.toLocaleLowerCase("de").includes(search)))
  );
  const grouped = groupBy(visible, (item) => item.topic);

  return <section className="page-section exam-preparation-library">
    <button className="back-button" type="button" onClick={onBack}>← Schriftlich</button>
    <div className="section-heading">
      <div><span className="eyebrow">Schriftlich · Fragenkatalog 2026</span><h1>Prüfungsfragen mit Lösungen</h1>
      <p>{preparationQuestions.length} offene Aufgaben aus SP 01–08 und den Kommunikationslernzielen zu Themenbereich 3. Beantworte zuerst die Frage und klappe dann die Musterlösung auf.</p></div>
    </div>
    <div className="exam-preparation-filters">
      <label>Fragen durchsuchen<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Thema, Stichwort oder Nummer" /></label>
      <label>Lernbereich<select value={area} onChange={(event) => setArea(event.target.value)}>
        <option value="">Alle Lernbereiche</option>
        {areas.map((name) => <option key={name}>{name}</option>)}
      </select></label>
    </div>
    <p role="status">{visible.length} {visible.length === 1 ? "Frage" : "Fragen"} gefunden</p>
    <div className="legal-reading-flow" key={JSON.stringify([area, search])}>
      {[...grouped].map(([topic, questions]) => <details className="legal-section" key={topic} open={Boolean(area || search)}>
        <summary><span>{String(topic).padStart(2, "0")}</span><div><small>{questions.length} Aufgaben</small><h2>{preparationTopics[topic - 1]}</h2></div><i aria-hidden="true">⌄</i></summary>
        <div className="legal-section-content legal-copy">
          {[...groupBy(questions, (item) => item.sub)].map(([sub, entries]) => <section key={sub}>
            <h3>{sub}</h3>
            {entries.map((item) => <details className="exam-preparation-question" key={item.id}>
              <summary><small>{String(item.id).padStart(3, "0")} · {item.reference}</small><strong>{item.question}</strong><span>Lösung <span aria-hidden="true">⌄</span></span></summary>
              <div>
                {item.answerPoints
                  ? <ul>{item.answerPoints.map((point) => <li key={point}>{point}</li>)}</ul>
                  : <p>{item.answer}</p>}
                <a href={item.path}>Zum Lernbereich · {item.area} →</a>
              </div>
            </details>)}
          </section>)}
        </div>
      </details>)}
    </div>
    <details className="exam-preparation-sources">
      <summary>Fachquellen und Hinweise</summary>
      <p>Fragen aus dem thematisch sortierten Schulskript. Die Musterlösungen ergänzen den Kursstoff. Für Maßnahmen, Medikamentendosierungen und lokale Abläufe gelten die hinterlegten VFA.</p>
      <ul>{sources.map(([label, url]) => <li key={url}><a href={url}>{label}</a></li>)}</ul>
    </details>
  </section>;
}
