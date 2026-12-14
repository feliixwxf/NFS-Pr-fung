"use client";

import { useState } from "react";
import AnimationAccordion from "./animation-accordion";

const stages = [
  { name: "Gefäßverletzung", title: "Die Gefäßwand wird verletzt", detail: "Unter dem Endothel werden Strukturen wie Kollagen freigelegt. Das ist das Startsignal für die örtliche Blutstillung." },
  { name: "Plättchenpfropf", title: "Primäre Hämostase: Blutplättchen bilden einen Pfropf", detail: "Der von-Willebrand-Faktor hilft Blutplättchen, an der verletzten Wand zu haften. Sie werden aktiviert und lagern sich zusammen. Ein vorläufiger Pfropf entsteht." },
  { name: "Fibrinnetz", title: "Sekundäre Hämostase: Fibrin stabilisiert den Pfropf", detail: "Thrombin wandelt lösliches Fibrinogen in Fibrin um. Die Fibrinfäden bilden ein Netz, das den Plättchenpfropf stabilisiert. Beide Phasen überlappen sich in Wirklichkeit." },
  { name: "Fibrinabbau", title: "Fibrinolyse: Plasmin baut das Fibrinnetz ab", detail: "Plasmin spaltet Fibrin. Auf dieser Stufe lassen sich Tranexamsäure und eine medikamentöse Lyse besonders gut vergleichen." },
] as const;

const effects = {
  none: { name: "Ohne Medikament", step: 0, text: "" },
  ass: { name: "ASS", step: 1, text: "ASS hemmt die COX-1 der Blutplättchen. Sie bilden weniger Thromboxan A₂ und lagern sich weniger stark zusammen." },
  heparin: { name: "Heparin", step: 2, text: "Unfraktioniertes Heparin verstärkt Antithrombin. Dadurch werden Faktor Xa und Thrombin gehemmt. Es entsteht weniger neues Fibrin; vorhandenes Fibrin wird nicht aufgelöst." },
  txa: { name: "Tranexamsäure", step: 3, text: "Tranexamsäure erschwert die Bindung von Plasminogen an Fibrin. Das vorhandene Fibrinnetz wird weniger stark abgebaut." },
  lysis: { name: "Lyse (Alteplase)", step: 3, text: "Alteplase fördert die Umwandlung von Plasminogen zu Plasmin. Dadurch wird der Abbau des vorhandenen Fibrinnetzes verstärkt." },
} as const;
type Effect = keyof typeof effects;
const platelets = [[138,96],[155,103],[171,97],[184,106],[197,98],[216,105],[165,84],[198,84],[181,89]] as const;
const threads = ["M112 98q68-41 132 6","M111 111q71-23 134 4","M119 82q61 44 131 15","M129 111q25-42 94-33","M146 76q14 26 10 44","M176 76q9 22 7 43","M207 74q8 20 1 43","M231 80q8 18 2 35"];
const fragments = ["M120 89l23-8m40-4 21 3m22 11 15 8","M117 110l27-7m43-1 16 1m22 4 17 6","M151 79l6 21m50-12 2 16"];

export default function HemostasisAnimation() {
  const [index,setIndex] = useState(0);
  const [drug,setDrug] = useState<Effect>("none");
  const [run,setRun] = useState(0);
  const step = stages[index];
  const move = (i: number) => { setIndex(i); setDrug("none"); setRun(n=>n+1); };
  const selectEffect = (id: Effect) => {
    if(id!=="none") setIndex(effects[id].step);
    setDrug(id); setRun(n=>n+1);
  };
  const net = index === 2 ? drug === "heparin" ? threads.slice(0,3) : threads : index === 3 ? drug === "txa" ? threads.slice(0,7) : drug === "lysis" ? fragments.slice(0,1) : fragments : [];
  return <AnimationAccordion title="Blutstillung: Vom Plättchenpfropf zum Fibrinnetz" steps={stages.length} onOpen={()=>setRun(n=>n+1)}>
    <div className="seizure-lab written-lab hemostasis-lab">
      <div className="seizure-lab-steps" role="group" aria-label="Phase der Blutstillung auswählen">{stages.map(({name},i)=><button type="button" key={name} onClick={()=>move(i)} aria-pressed={i===index}>{name}</button>)}</div>
      <div className="seizure-lab-stage">
        <figure key={run}><svg viewBox="0 0 350 164" role="img" aria-label={drug==="none"?step.title:effects[drug].text}>
          <rect x="11" y="21" width="328" height="97" rx="23" fill="#fff0eb" stroke="#b46b6f" strokeWidth="3"/>
          <path d="M27 48h296M30 116h105l20-13 18 13 18-11 21 11h108" fill="none" stroke="#a95760" strokeWidth="3" strokeLinecap="round"/>
          <path d="M140 123q37-15 69 0" stroke="#a95760" strokeWidth="1.5" strokeDasharray="3 4" fill="none"/>
          {index===0 && [[58,68],[115,79],[226,64],[284,88]].map(([x,y])=><ellipse key={x} cx={x} cy={y} rx="8" ry="5" fill="#dd9a40" stroke="#9e6327"/>)}
          {index>0 && platelets.slice(0,drug==="ass"?3:platelets.length).map(([x,y],i)=><ellipse key={x} cx={x} cy={y} rx="8" ry="5" className={index===1?"hemostasis-platelet":undefined} style={{animationDelay:`${i*.11}s`}} fill="#f0b858" stroke="#945a2a" strokeWidth="1.5"/>)}
          {index===3 && drug!=="txa" && <g className={drug==="lysis"?"hemostasis-net-break hemostasis-net-break-fast":"hemostasis-net-break"} fill="none" stroke="#762c79" strokeWidth="2.75" strokeLinecap="round">{threads.map(d=><path key={d} d={d}/>)}</g>}
          {net.map((d,i)=><path key={d} d={d} pathLength="1" className={index===3 && drug!=="txa" ? "hemostasis-net-remainder" : "hemostasis-thread"} style={{animationDelay:`${i*.12}s`}} fill="none" stroke="#762c79" strokeWidth="2.75" strokeLinecap="round"/>)}
          <text x="175" y="149" className="seizure-svg-label">{["Verletzte Gefäßwand","Plättchenpfropf","Fibrin stabilisiert den Pfropf","Fibrinnetz im Vergleich"][index]}</text>
        </svg><figcaption>Gelb: Blutplättchen · Violett: Fibrin</figcaption></figure>
        <div className="seizure-lab-description" aria-live="polite"><small>{effects[drug].name}</small><b>{step.title}</b><p>{step.detail}</p>{drug!=="none" && <p className="seizure-lab-example">{effects[drug].text}</p>}</div>
      </div>
      <div className="hemostasis-options"><b>Medikament vergleichen</b><div className="seizure-lab-steps" role="group" aria-label="Wirkung eines Medikaments auswählen">{(Object.keys(effects) as Effect[]).map(id=><button type="button" key={id} onClick={()=>selectEffect(id)} aria-pressed={drug===id}>{effects[id].name}</button>)}</div></div>
      <div className="seizure-lab-controls"><button type="button" onClick={()=>setRun(n=>n+1)}>↻ Wiederholen</button><button type="button" onClick={()=>move((index+1)%stages.length)}>{index===stages.length-1?"Von vorn":"Weiter →"}</button></div>
      <small className="seizure-lab-note">Schematischer Vergleich, keine Therapieentscheidung oder Dosierung. <a href="https://www.ncbi.nlm.nih.gov/books/NBK482253/" target="_blank" rel="noopener noreferrer">Fachquelle zur Gerinnung</a></small>
    </div>
  </AnimationAccordion>;
}
