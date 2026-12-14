"use client";

import { useState } from "react";
import AnimationAccordion from "./animation-accordion";

const positions = [
  { name: "Freier Abfluss", y: 0, text: "Der Harnleiter befördert Urin mit Muskelwellen vom Nierenbecken zur Blase." },
  { name: "Stein oben", y: 86, text: "Oberhalb des Steins staut sich Urin Richtung Nierenbecken. Druck und Dehnung nehmen zu. Der Schmerz kann vor allem in der Flanke auffallen." },
  { name: "Stein mittig", y: 129, text: "Die Harnleiterwand arbeitet mit Kontraktionen gegen das Hindernis. Druck, Dehnung und diese Kontraktionen tragen zu den typischen Schmerzspitzen bei." },
  { name: "Stein unten", y: 166, text: "Bei einem tief sitzenden Stein kann der Schmerz bis in die Leiste oder Genitalregion ausstrahlen. Der Schmerzort allein verrät nicht sicher, wo der Stein sitzt." },
] as const;
const ureter = "M90 60C110 82 100 104 105 128S113 155 116 182";
const upstreamPaths = ["", "M90 60Q102 75 103 86", "M90 60C110 82 100 104 105 129", "M90 60C110 82 100 104 105 128S111 152 114 166"];

export default function RenalColicAnimation() {
  const [index, setIndex] = useState(0);
  const [compare, setCompare] = useState(false);
  const [run, setRun] = useState(0);
  const pos = positions[index];
  const blocked = index !== 0;
  const effect = blocked && compare;
  const replay = () => setRun(n => n+1);
  const stoneX = [0,103,105,114][index];
  return <AnimationAccordion title="Nierensteinkolik: Harnstau und Schmerzwellen" steps={positions.length} onOpen={replay}>
    <div className="seizure-lab written-lab mechanics-lab renal-colic-lab">
      <div className="seizure-lab-steps" role="group" aria-label="Steinposition wählen">
        {positions.map(({name}, i) => <button key={name} type="button" aria-pressed={i===index} onClick={()=>{setIndex(i);replay();}}>{name}</button>)}
      </div>
      <div className="mechanics-views" key={run}>
        <figure><svg viewBox="0 0 230 225" role="img" aria-label={blocked?`Harnstau oberhalb des Hindernisses: ${pos.name}. Der Stein bleibt im Harnleiter.`:"Freier Harnfluss vom Nierenbecken zur Blase"}>
          <path d="M75 26c-31-12-47 15-44 37 2 22 22 40 39 28 10-7 0-19 6-29 5-9 22-16 15-29-3-5-9-6-16-7Z" fill="#eccac3" stroke="#985d58" strokeWidth="2"/>
          <path d={ureter} fill="none" stroke="#99b8c2" strokeWidth="13" strokeLinecap="round"/>
          {blocked && <path d={upstreamPaths[index]} fill="none" stroke="#af742f" strokeWidth="12" strokeLinecap="round"/>}
          <path d="M94 181q22-10 45 0 7 28-23 32-29-4-22-32Z" fill="#d9e8ef" stroke="#578090" strokeWidth="2"/>
          {!blocked && <path d={ureter} className="renal-urine-flow" fill="none" stroke="#297189" strokeWidth="3" strokeDasharray="4 10"/>}
          {blocked && <>
            <path d={upstreamPaths[index]} pathLength="1" className={effect?"renal-waves renal-waves-attenuated":"renal-waves"} fill="none" stroke="#9e472d" strokeWidth={effect?2:4} strokeDasharray="0.08 1"/>
            <path transform={`translate(${stoneX} ${pos.y})`} d="M-5-5 2-7 6-1 4 5-3 6-7 0Z" fill="#794837" stroke="#fff" strokeWidth="1.5"/>
            <text x="140" y={pos.y+4} className="seizure-svg-label">Stein</text>
            <g fill="#e9f2f1" stroke="#819fa4" strokeWidth="1.2"><path d="M174 64l-12 8 7 28-5 23 10 5 4 22h7l4-22 10-5-5-23 7-28-12-8-4 5h-7Z"/></g>
            <path d={["","M170 100h8","M170 100q0 12 10 16","M170 100q0 18 12 24"][index]} fill="none" stroke="#aa4938" strokeWidth="3" strokeLinecap="round"/>
            <text x="182" y="165" className="seizure-svg-label" style={{fontSize:10}}>Mögliche</text><text x="182" y="177" className="seizure-svg-label" style={{fontSize:10}}>Ausstrahlung</text>
          </>}
          <text x="140" y="46" className="seizure-svg-label">Niere</text><text x="165" y="203" className="seizure-svg-label">Blase</text>
        </svg><figcaption>{blocked?"Orange: Harnstau oberhalb des Steins":"Blau: freier Urinabfluss"}</figcaption></figure>
        <figure><svg viewBox="0 0 230 225" role="img" aria-label={blocked?"Schematische Druck- und Kontraktionswellen, keine Schmerzmessung":"Schematischer Verlauf ohne Hindernis"}>
          <rect x="10" y="24" width="210" height="164" rx="14" fill="#173f49"/>
          <text x="115" y="47" fill="#e1f3ef" fontSize="12" fontWeight="750" textAnchor="middle">Druck und Muskelwellen</text>
          <path d="M27 67v93h174" fill="none" stroke="#75999d" strokeWidth="1.4"/>
          <path d={blocked?"M29 119H200":"M29 151H200"} fill="none" stroke="#f4bc73" strokeDasharray="4 5" strokeWidth="2"/>
          <path d={!blocked?"M29 151q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0":effect?"M29 119q15-9 30 0t30 0 30 0 30 0 30 0h21":"M29 119q10 0 15-29t15 0 24 29q8-1 15-29t15 0 24 29q8-1 15-29t15 0 24 29h9"} pathLength="1" className="capno-trace" fill="none" stroke="#8ae2cb" strokeWidth="2.8" strokeLinecap="round"/>
          <text x="179" y="176" fill="#e1f3ef" fontSize="11">Zeit →</text>
        </svg><figcaption>{effect?"Gedämpfte Kontraktionen nur als Wirkmodell. Der Harnstau bleibt.":"Schematisch · keine gemessenen Druck- oder Schmerzwerte"}</figcaption></figure>
      </div>
      <div className="seizure-lab-description" aria-live="polite"><b>{pos.name}</b><p>{pos.text}</p>{effect&&<p><strong>Buscopan:</strong> Butylscopolamin hemmt muskarinische Signale an glatter Muskulatur. Das Modell zeigt nur den möglichen krampflösenden Effekt. Es löst den Stein nicht auf, öffnet den Abfluss nicht zuverlässig und zeigt keine gesicherte Schmerzlinderung.</p>}</div>
      <div className="seizure-lab-controls"><button type="button" disabled={!blocked} aria-pressed={effect} onClick={()=>{setCompare(value=>!value);replay();}}>{effect?"Ohne Buscopan zeigen":"Buscopan-Wirkmodell zeigen"}</button><button type="button" onClick={replay}>↻ Wiederholen</button></div>
      <small className="seizure-lab-note">Anwendung nach örtlicher VFA, keine allgemeine Therapieempfehlung. NICE empfiehlt bei vermuteter Nierenkolik keine Spasmolytika. <a href="https://patients.uroweb.org/condition/kidney-stones" target="_blank" rel="noopener noreferrer">EAU: Harnleitersteine</a> · <a href="https://www.nice.org.uk/guidance/ng118/chapter/Recommendations#pain-management" target="_blank" rel="noopener noreferrer">NICE: Schmerztherapie</a></small>
    </div>
  </AnimationAccordion>;
}
