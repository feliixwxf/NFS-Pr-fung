"use client";

import { useState } from "react";
import AnimationAccordion from "./animation-accordion";

const sites = ["Kehldeckel und Kehlkopfeingang", "Stimmritze", "Unterhalb der Stimmritze"];
const cases = [
  { name: "Pseudokrupp", site: 2, explanation: "Die Schleimhaut schwillt vor allem unterhalb der Stimmritze an (subglottisch). Dort bleibt weniger Platz für die einströmende Luft. Das kann den inspiratorischen Stridor erklären." },
  { name: "Epiglottitis", site: 0, explanation: "Der Kehldeckel und umliegendes Gewebe schwellen oberhalb der Stimmritze an (supraglottisch). Dadurch wird der Eingang zum Kehlkopf enger." },
] as const;

export default function AirwayLocationTrainer() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const item = cases[index];
  const revealed = answer !== null;
  const replay = () => setRun(n => n + 1);
  return <AnimationAccordion title="Wo verengt sich der Atemweg?" steps={cases.length} onOpen={replay}>
    <div className="seizure-lab written-lab airway-location-training">
      <div className="seizure-lab-steps" role="group" aria-label="Krankheitsbild auswählen">
        {cases.map(({ name }, i) => <button key={name} type="button" aria-pressed={i === index} onClick={() => {setIndex(i);setAnswer(null);replay();}}>{name}</button>)}
      </div>
      <div className="seizure-lab-stage">
        <figure>
          <div className="airway-location-figure">
            <svg viewBox="0 0 320 210" role="img" aria-label="Schematische Seitenansicht des oberen Atemwegs">
              <rect x="1" y="1" width="318" height="208" rx="14" fill="#f3f9f8" stroke="#bfd8d4"/>
              <path d="M37 50q29-22 75-16 42 5 61 36 14 23 14 55v58h-48v-53q0-24-15-39-21-19-58-15L37 78Z" fill="#d9eeeb" stroke="#5d8b8b" strokeWidth="2"/>
              <path d="M95 81q23-19 42 3 6 7 11 19" fill="none" stroke="#9a6659" strokeWidth={revealed && item.site === 0 ? 17 : 6} strokeLinecap="round" className={revealed && item.site === 0 ? "airway-swelling" : undefined} key={`epiglottis-${run}-${revealed}`}/>
              <path d="M139 119l11 6m37-6-12 6" fill="none" stroke="#5d687f" strokeWidth="4" strokeLinecap="round"/>
              {revealed && item.site === 2 && <path key={run} d="M140 139q15 9 10 23h-10m47-23q-15 9-10 23h10" fill="#c56c56" stroke="#9c4938" strokeWidth="2" className="airway-swelling"/>}
              <path key={`flow-${run}-${revealed}`} d="M52 56h59q49 1 54 54l-1 67" fill="none" stroke="#28776f" strokeWidth="3" strokeDasharray="5 6" className={revealed ? "airway-stream" : undefined}/>
              <path d="m159 172 5 7 5-7" fill="none" stroke="#28776f" strokeWidth="2"/>
              <text x="79" y="23" className="seizure-svg-label">Mund / Rachen</text>
              <text x="102" y="200" className="seizure-svg-label">Richtung Luftröhre</text>
              <path d="m162 85 72-12m-47 51 47-2m-47 35 47 13" stroke="#829da1" strokeDasharray="3 3"/>
            </svg>
            {sites.map((site, i) => <button key={site} type="button" className="airway-hotspot" style={{top:`${[35,58,81][i]}%`}} aria-label={site} aria-pressed={answer === i} data-result={revealed ? i === item.site ? "correct" : answer === i ? "incorrect" : undefined : undefined} onClick={() => {setAnswer(i);replay();}}>{i+1}</button>)}
          </div>
          <figcaption>Seitenansicht, nicht maßstabsgetreu. Die Punkte markieren drei Höhen am Kehlkopf.</figcaption>
        </figure>
        <div className="seizure-lab-description" aria-live="polite">
          <b>{revealed ? answer === item.site ? "Richtig zugeordnet" : "Nicht ganz" : `Wo sitzt die typische Schwellung bei ${item.name}?`}</b>
          <p>{revealed ? item.explanation : "Tippe eine der drei Stellen in der Zeichnung an. Die Verengung und die Erklärung erscheinen danach."}</p>
        </div>
      </div>
      <div className="seizure-lab-controls"><button type="button" disabled={!revealed} onClick={()=>setAnswer(null)}>↻ Noch einmal zuordnen</button></div>
      <small className="seizure-lab-note"><a href="https://www.msdmanuals.com/professional/multimedia/table/differentiating-epiglottitis-from-croup" target="_blank" rel="noopener noreferrer">Fachquelle zur Lage der Schwellung</a></small>
    </div>
  </AnimationAccordion>;
}
