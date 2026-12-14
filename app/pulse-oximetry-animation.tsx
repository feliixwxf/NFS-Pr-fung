"use client";

import { useState } from "react";
import AnimationAccordion from "./animation-accordion";

const stages = [
  { name: "Licht senden", title: "Zwei Lichtsorten durchleuchten den Finger", detail: "Der Clip sendet rotes Licht (etwa 660 nm) und Infrarotlicht (etwa 940 nm). Hämoglobin mit und ohne gebundenen Sauerstoff absorbiert die beiden Wellenlängen unterschiedlich. Gegenüber den LEDs misst der Sensor, wie viel Licht ankommt.", status: "Lichtsignal am Sensor" },
  { name: "Puls auswerten", title: "Der Puls macht den arteriellen Anteil erkennbar", detail: "Mit jedem Puls ändert sich die arterielle Blutmenge im Finger. Das Gerät vergleicht den pulsierenden Anteil beider Lichtsignale und schätzt daraus die SpO₂: Wie viel Prozent des arteriellen Hämoglobins mit Sauerstoff beladen sind.", status: "SpO₂ 98 % · Beispielwert" },
  { name: "Wenig Durchblutung", title: "Bei schwacher Durchblutung kann das Signal fehlen", detail: "Bei kalten Fingern oder schlechter peripherer Durchblutung kann die Pulswelle kaum messbar sein. Die Anzeige kann unzuverlässig werden oder ausfallen. Ein fehlender Messwert ist nicht dasselbe wie eine niedrige Sättigung.", status: "Signal schwach · Wert unsicher" },
  { name: "Bewegung", title: "Bewegung kann einen Puls vortäuschen", detail: "Bewegung verändert, wie viel Licht der Sensor empfängt. Die Kurve kann unregelmäßig werden und der angezeigte Wert springen. Prüfe, ob die Pulswelle plausibel ist, und beurteile den Patienten, nicht nur den Monitor.", status: "Bewegungsartefakt · Wert unsicher" },
] as const;

const traces = ["M175 110h158", "M175 110h10q5-2 9-17 3-13 9 2l9 15h15q5-2 9-17 3-13 9 2l9 15h16q5-2 9-17 3-13 9 2l9 15h36", "M175 110h12l8-5 7 5h23l8-4 9 4h26l7-5 8 5h49", "M175 110l7-8 7 13 9-26 8 23 5-18 7 23 10-34 7 35 6-14 8 3 9-19 6 22 8-7 9 15 9-17 9 7 9-13 10 15"];

export default function PulseOximetryAnimation() {
  const [index,setIndex] = useState(0);
  const [run,setRun] = useState(0);
  const step = stages[index];
  const select = (i: number) => { setIndex(i); setRun(n=>n+1); };
  return <AnimationAccordion title="Pulsoxymetrie: Vom Lichtsignal zur SpO₂" steps={stages.length} onOpen={()=>setRun(n=>n+1)}>
    <div className="seizure-lab written-lab pulse-ox-lab">
      <div className="seizure-lab-steps" role="group" aria-label="Messsituation auswählen">{stages.map(({name},i)=><button type="button" key={name} onClick={()=>select(i)} aria-pressed={i===index}>{name}</button>)}</div>
      <div className="seizure-lab-stage">
        <figure key={run}><svg viewBox="0 0 350 164" role="img" aria-label={step.status}>
          <rect x="14" y="46" width="130" height="68" rx="33" fill="#f3c7b4" stroke="#ad6b58" strokeWidth="2"/>
          <path d="M47 24H114V39H47m0 79h67v15H47" fill="#c6dfdf" stroke="#4d777f" strokeWidth="2"/>
          <path d="M20 88q48-12 118 0" fill="none" stroke="#ad4150" strokeWidth={index===2 ? 3 : 7} className={index===1?"oximeter-artery":undefined}/>
          <path d="M72 40v77" stroke="#b33439" strokeWidth="3" strokeDasharray="5 4" className="oximeter-light"/>
          <path d="M94 40v77" stroke="#6b4c9f" strokeWidth="3" strokeDasharray="5 4" className="oximeter-light"/>
          <text x="81" y="15" className="seizure-svg-label">LEDs</text><text x="81" y="149" className="seizure-svg-label">Lichtsensor</text>
          <rect x="155" y="32" width="188" height="102" rx="13" fill="#153d48"/>
          <text x="248" y="56" textAnchor="middle" fill="#e1f3ef" fontSize="11" fontWeight="750">Schematische Pulswelle</text>
          <path d={traces[index]} pathLength="1" className="oximeter-trace" fill="none" stroke={index<2?"#7edcc9":"#ffd185"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg><figcaption>Rot: rotes Licht · Violett: Infrarotlicht im Modell</figcaption></figure>
        <div className="seizure-lab-description" aria-live="polite"><small>{step.status}</small><b>{step.title}</b><p>{step.detail}</p></div>
      </div>
      <div className="seizure-lab-controls"><button type="button" onClick={()=>select(index)}>↻ Wiederholen</button><button type="button" onClick={()=>select((index+1)%stages.length)}>{index===stages.length-1?"Von vorn":"Weiter →"}</button></div>
      <small className="seizure-lab-note">Die SpO₂ schätzt die Oxygenierung. Sie zeigt weder CO₂ noch, ob jemand ausreichend ventiliert. <a href="https://www.fda.gov/consumers/consumer-updates/pulse-oximeter-basics" target="_blank" rel="noopener noreferrer">Fachquelle zur Messung und ihren Grenzen</a></small>
    </div>
  </AnimationAccordion>;
}
