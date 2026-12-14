"use client";

import { useId, useState, type CSSProperties } from "react";
import AnimationAccordion from "./animation-accordion";

const breaths = [
  { label: "Ausgangslage", pressure: "Normal", flow: "Unbehindert", title: "Die Lunge folgt dem Brustkorb", text: "Im schmalen Pleuraspalt befindet sich normalerweise keine freie Luft. Die Lunge kann sich beim Einatmen ausdehnen.", takeaway: "Der Pleuraspalt liegt zwischen Lungenfell und Rippenfell." },
  { label: "Atemzug 1", pressure: "Beginnt zu steigen", flow: "Noch wenig beeinträchtigt", title: "Das Leck wirkt wie ein Einwegventil", text: "In diesem Beispiel tritt beim Einatmen Luft aus der verletzten Lunge in den Pleuraspalt. Beim Ausatmen verschließt sich das Leck: Die Luft bleibt eingeschlossen.", takeaway: "Einatmen: Luft kommt hinein. Ausatmen: Luft bleibt drin." },
  { label: "Atemzug 2", pressure: "Steigt weiter", flow: "Nimmt ab", title: "Die eingeschlossene Luft drückt die Lunge zusammen", text: "Mit weiterer Luft steigt der Druck im Pleuraspalt. Die betroffene Lunge wird zusammengedrückt und kann weniger zur Atmung beitragen.", takeaway: "Die Luft drückt von außen auf die Lunge, sie befindet sich nicht in den Lungenbläschen." },
  { label: "Atemzug 3", pressure: "Stark erhöht", flow: "Deutlich vermindert", title: "Weniger Blut gelangt zurück zum Herzen", text: "Der hohe Druck im Brustkorb behindert den venösen Rückstrom. Das Herz füllt sich schlechter und pumpt weniger Blut pro Schlag. So kann ein obstruktiver Schock entstehen.", takeaway: "Das Problem betrifft nicht nur die Atmung, sondern auch den Kreislauf." },
] as const;

const air = [[52,98],[53,132],[67,153],[65,76],[85,159],[81,72],[84,112],[102,164],[105,74],[102,134],[74,94],[117,150]] as const;
const lungScale = [1,.87,.66,.48];
const flowOpacity = [1,1,.65,.38];

function ThoraxDrawing({ breath }: { breath: number }) {
  const maskId = useId();
  return <svg viewBox="0 0 360 224" role="img" aria-label={breaths[breath].title}>
    <defs>
      <pattern id={maskId} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6 6 0" stroke="#d99766" strokeWidth="1.25"/></pattern>
    </defs>
    <path d="M111 40Q46 40 36 96q-13 67 26 82 88 34 162 25 73-3 100-31 31-32 11-95-13-39-85-39Z" fill="#f3f8f8" stroke="#7ca0a6" strokeWidth="2"/>
    {breath>0 && <path d="M137 64Q74 55 54 94q-15 29-8 52 10 29 62 35l37 2Z" fill={`url(#${maskId})`} stroke="#d99766" strokeWidth="1"/>}
    <path d="M187 51v38m-1-2-58 24m58-24 63 24" fill="none" stroke="#61939c" strokeWidth="7" strokeLinecap="round"/>
    <path className={breath > 0 ? "tension-lung" : undefined} style={{"--lung-current":lungScale[breath],"--lung-previous":lungScale[Math.max(0,breath-1)]} as CSSProperties} d="M140 54c-33 2-59 13-76 38-15 21-19 57 3 70 17 10 43 14 67 13 14-1 24-8 24-25V85c0-18-5-29-18-31Z" fill="#9dd4cd" stroke="#347e7e" strokeWidth="2.4" vectorEffect="non-scaling-stroke"/>
    <path d="M232 54c34 2 58 13 75 38 15 21 19 57-3 70-18 10-43 14-67 13-14-1-24-8-24-25V85c0-18 5-29 19-31Z" fill="#9dd4cd" stroke="#347e7e" strokeWidth="2.4"/>
    {air.slice(0,breath===0?0:breath===1?3:breath===2?7:12).map(([x,y],i)=><circle key={x+"-"+y} className={i>=(breath===3?7:breath===2?3:0)?"tension-new-air":undefined} cx={x} cy={y} r={i%3===0?4.7:3.3} fill="#fff5e9" stroke="#9e5529" strokeWidth="1.6"/>)}
    {breath>0 && <g transform={`translate(${[0,-31,-14,0][breath]} 0)`}>
      <path d="M132 108h-29m6-6-6 6 6 6" fill="none" stroke="#9e5529" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="tension-valve-in"/>
      <path d="M118 103v10" stroke="#9e5529" strokeWidth="2.6" strokeLinecap="round" className="tension-valve-stop"/>
    </g>}
    <path d="M187 173c-51-32-37-64-17-55 8 3 10 7 15 13 7-10 15-15 24-14 17 1 21 23 9 37-9 10-20 15-31 19Z" fill="#efb2ab" stroke="#a85554" strokeWidth="2"/>
    <path d="M188 201v-26m-7 7 7-7 7 7" fill="none" stroke="#286093" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity={flowOpacity[breath]} className="tension-return" style={{"--flow":flowOpacity[breath]} as CSSProperties}/>
    <g className="tension-svg-label">
      <text x="89" y="25">Betroffene Seite</text><text x="270" y="25">Gegenseite</text>
      {breath>0 && <text x="92" y="196">Luft im Pleuraspalt</text>}
      <text x="228" y="220">Venöser Rückstrom zum Herzen</text>
    </g>
  </svg>;
}

export default function TensionPneumothoraxAnimation() {
  const [index,setIndex] = useState(0);
  const [run,setRun] = useState(0);
  const step = breaths[index];
  const select = (i: number) => { setIndex(i); setRun(n=>n+1); };
  return <AnimationAccordion title="Spannungspneumothorax: Luft rein, Luft bleibt drin" steps={breaths.length} onOpen={() => setRun(n => n + 1)}>
    <div className="seizure-lab tension-lab">
    <div className="seizure-lab-steps" role="group" aria-label="Atemzug auswählen">
      {breaths.map(({label},i)=><button type="button" key={label} aria-pressed={i===index} onClick={()=>select(i)}>{label}</button>)}
    </div>
    <div className="seizure-lab-stage">
      <figure key={run}><ThoraxDrawing breath={index}/><figcaption>Orange: eingeschlossene Luft · Blau: Blut auf dem Weg zum Herzen</figcaption></figure>
      <div className="seizure-lab-description" aria-live="polite">
        <small>{step.label}</small><b>{step.title}</b><p>{step.text}</p>
        <dl className="tension-readouts"><div><dt>Pleuradruck</dt><dd>{step.pressure}</dd></div><div><dt>Venöser Rückstrom</dt><dd>{step.flow}</dd></div></dl>
        <p className="seizure-lab-example">{step.takeaway}</p>
      </div>
    </div>
    <div className="seizure-lab-controls" role="group" aria-label="Animation steuern">
      <button type="button" disabled={index===0} onClick={()=>select(index-1)}>← Zurück</button>
      <button type="button" onClick={()=>select(index)}>↻ Wiederholen</button>
      <button type="button" onClick={()=>select((index+1)%breaths.length)}>{index===breaths.length-1?"Von vorn":"Nächster Atemzug →"}</button>
    </div>
    <small className="seizure-lab-note">Drei Atemzüge zeigen das Prinzip. In Wirklichkeit gibt es keine feste Anzahl bis zum Schock. <a href="https://www.msdmanuals.com/professional/injuries-poisoning/thoracic-trauma/tension-pneumothorax" target="_blank" rel="noopener noreferrer">Fachquelle zum Ventilmechanismus</a></small>
    </div>
  </AnimationAccordion>;
}
