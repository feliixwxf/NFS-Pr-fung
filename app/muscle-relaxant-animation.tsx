"use client";

import { useState, type CSSProperties } from "react";
import AnimationAccordion from "./animation-accordion";

const modes = [
  { name: "Normal", title: "Acetylcholin löst eine Muskelkontraktion aus", copy: "Ein Nervenimpuls setzt Acetylcholin frei. Es bindet an nikotinische Rezeptoren der motorischen Endplatte. Die Membran depolarisiert und ein Muskelaktionspotenzial löst die Kontraktion aus.", signal: "Kurze Aktivierung → Kontraktion" },
  { name: "Succinylcholin", title: "Depolarisierend: kurze Zuckungen, dann Blockade", copy: "Succinylcholin aktiviert den Rezeptor. Zunächst sind kurze Muskelzuckungen möglich. Weil die Endplatte länger depolarisiert bleibt, können benachbarte spannungsabhängige Natriumkanäle vorübergehend kein neues Muskelaktionspotenzial auslösen.", signal: "Aktivierung → anhaltende Depolarisation → Blockade" },
  { name: "Rocuronium", title: "Nicht depolarisierend: Rezeptor besetzt, aber nicht aktiviert", copy: "Rocuronium konkurriert mit Acetylcholin um die Bindungsstellen am Rezeptor. Es aktiviert den Rezeptor nicht. Ist die Übertragung ausreichend gehemmt, löst der Nervenimpuls keine Muskelkontraktion aus.", signal: "Rezeptor blockiert → keine ausreichende Depolarisation" },
] as const;

export default function MuscleRelaxantAnimation() {
  const [index,setIndex] = useState(0);
  const [run,setRun] = useState(0);
  const mode = modes[index];
  const replay = () => setRun(n=>n+1);
  return <AnimationAccordion title="Motorische Endplatte: Normal, Succinylcholin und Rocuronium" steps={modes.length} onOpen={replay}>
    <div className="seizure-lab written-lab muscle-lab">
      <div className="seizure-lab-steps" role="group" aria-label="Wirkmechanismus auswählen">
        {modes.map(({name},i)=><button type="button" key={name} onClick={()=>{setIndex(i);replay();}} aria-pressed={i===index}>{name}</button>)}
      </div>
      <div className="seizure-lab-stage">
        <figure key={run}><svg viewBox="0 0 350 193" role="img" aria-label={mode.signal}>
          <rect x="1" y="1" width="348" height="191" rx="14" fill="#f3f9f8" stroke="#bfd8d4"/>
          <path d="M56 19h76v14q38 5 35 31H24q-2-26 32-31Z" fill="#c6e4df" stroke="#518986" strokeWidth="2"/>
          <text x="96" y="50" className="seizure-svg-label">Nervenendigung</text>
          <path d="M24 113h143v25H24z" fill="#f3d9d4" stroke="#a96463" strokeWidth="2"/>
          <text x="96" y="131" className="seizure-svg-label">Motorische Endplatte</text>
          {[61,96,131].map((x,i)=><g key={x}>
            <path d={`M${x-6} 101v13h12v-13`} fill="#fff" stroke="#536792" strokeWidth="2"/>
            {index===2 && <rect x={x-4} y="98" width="8" height="8" rx="2" fill="#875294"/>}
            <circle cx={x} cy="73" r="4.3" fill={index===1?"#c05439":"#197970"} className={index===2?"muscle-particle-blocked":"muscle-particle"} style={{"--muscle-delay":`${i*.13}s`} as CSSProperties}/>
          </g>)}
          <rect x="181" y="22" width="152" height="116" rx="11" fill="#173f49"/>
          <text x="257" y="43" fill="#e1f3ef" fontSize="11" fontWeight="750" textAnchor="middle">Endplattenpotenzial</text>
          <path d="M194 111h125" stroke="#83a6ab" strokeDasharray="3 4"/>
          <path d={index===0?"M194 111h26q5 0 10-28t15 0q8 28 18 28h55":index===1?"M194 111h26q5 0 10-26t15-4q15 9 73 9":"M194 111h32q7-4 14 0h78"} fill="none" stroke={index===1?"#ffc896":"#8ae2cb"} strokeWidth="3" strokeLinecap="round" pathLength="1" className="capno-trace"/>
          <g className={index===0?"muscle-contract":index===1?"muscle-fasciculate":undefined}>
            <rect x="25" y="151" width="141" height="21" rx="10" fill="#e0a7a5" stroke="#a96463" strokeWidth="1.5"/>
            <path d="M47 154v15m17-15v15m17-15v15m17-15v15m17-15v15m17-15v15" stroke="#a96463" strokeWidth="1.3"/>
          </g>
          <text x="235" y="166" className="seizure-svg-label">Muskelfaser</text>
        </svg><figcaption>{index===0?"Türkis: Acetylcholin":index===1?"Orange: Succinylcholin":"Türkis: Acetylcholin · violette Quadrate: Rocuronium"}</figcaption></figure>
        <div className="seizure-lab-description" aria-live="polite"><small>{mode.signal}</small><b>{mode.title}</b><p>{mode.copy}</p></div>
      </div>
      <div className="seizure-lab-controls"><button type="button" onClick={replay}>↻ Animation wiederholen</button></div>
      <small className="seizure-lab-note"><strong>Merke:</strong> Muskelrelaxanzien machen nicht bewusstlos und lindern keine Schmerzen. Die Zeichnung zeigt den Mechanismus, keine Zeit- oder Dosiswerte. <a href="https://www.ncbi.nlm.nih.gov/books/NBK538301/" target="_blank" rel="noopener noreferrer">Fachquelle zur neuromuskulären Blockade</a></small>
    </div>
  </AnimationAccordion>;
}
