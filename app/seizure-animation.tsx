"use client";

import { useState, type CSSProperties } from "react";
import AnimationAccordion from "./animation-accordion";

const stages = [
  { tab: "Normaler Impuls", title: "Ein Signal läuft am Axon entlang", text: "Erreicht die Nervenzelle ihre Erregungsschwelle, entsteht ein Aktionspotenzial. Es läuft elektrisch am Axon entlang. Am Ende werden Botenstoffe freigesetzt, die den kurzen Spalt zur nächsten Nervenzelle überbrücken.", example: "Elektrisch am Axon · chemisch an dieser Synapse" },
  { tab: "Fokaler Beginn", title: "Viele Nervenzellen entladen sich im selben Bereich", text: "Bei einem fokalen Anfall beginnt die übermäßige, ungewöhnlich synchrone Aktivität in einem Netzwerk einer Gehirnhälfte. Welche Zeichen auftreten, hängt davon ab, welche Funktion dieses Netzwerk hat.", example: "Beispiel: Beginnt der Anfall in einem motorischen Areal, kann zunächst nur eine Hand zucken." },
  { tab: "Ausbreitung", title: "Die Anfallsaktivität kann weitere Netzwerke erreichen", text: "Über Verbindungen zwischen Nervenzellen kann sich die Aktivität auf benachbarte Regionen ausbreiten. Ein fokaler Anfall muss sich aber nicht ausbreiten und kann auch ohne sichtbares Zucken auftreten.", example: "Beispiel: Die Zuckungen können von der Hand auf den Arm übergehen." },
  { tab: "Beide Seiten", title: "Ein fokaler Anfall kann bilateral tonisch-klonisch werden", text: "Erreicht die Aktivität beidseitige Netzwerke, kann der Körper erst versteifen (tonisch) und dann rhythmisch zucken (klonisch). Der Beginn war trotzdem fokal. Bei einem generalisierten Anfall sind beidseitige Netzwerke dagegen schon zu Beginn beteiligt.", example: "Für die Prüfung: Erst nach dem ersten beobachteten Zeichen fragen, dann den Verlauf beschreiben." },
] as const;

const nodes = [[70,98],[92,73],[110,105],[86,128],[126,78],[128,132],[55,124],[67,61],[115,53],[140,110],[136,62],[198,58],[215,94],[241,73],[260,101],[203,126],[235,137],[268,126]] as const;
const connections = [[0,1],[0,2],[0,3],[0,6],[1,4],[1,7],[1,8],[2,4],[2,5],[2,9],[3,5],[3,6],[4,8],[4,10],[5,9],[9,10],[9,15],[10,11],[10,12],[11,12],[11,13],[12,13],[12,14],[12,15],[12,16],[13,14],[14,17],[15,16],[16,17]] as const;
const groupOf = (i: number) => i <= 3 ? 0 : i <= 10 ? 1 : 2;

function NeuronDrawing() {
  return <svg viewBox="0 0 320 178" role="img" aria-label="Ein Impuls läuft vom Zellkörper über das Axon zum Endknöpfchen. Botenstoffe überqueren die Synapse.">
    <path d="M56 89h163M244 88q17 0 32-19m-32 19q17 2 32 19" fill="none" stroke="#32677b" strokeWidth="5" strokeLinecap="round"/>
    <path d="M47 86 31 65 15 61m18 7-5-17m16 44-26-3m32 3-16 24-19 3" fill="none" stroke="#32677b" strokeWidth="3" strokeLinecap="round"/>
    <path d="M40 77c5-13 25-16 35-1 8 11 3 26-9 30-12 5-27-4-27-15 0-5-1-8 1-14Z" fill="#cce9e5" stroke="#32677b" strokeWidth="2"/>
    <circle cx="58" cy="87" r="6" fill="#4a8f9b"/>
    {[89,116,143,170].map(x=><rect key={x} x={x} y="82" width="21" height="14" rx="7" fill="#b9dedb" stroke="#6eaca9"/>)}
    <path d="M212 80q12-7 14 8t-14 11Z" fill="#a3d4d0" stroke="#32677b" strokeWidth="2"/>
    <path d="M241 75q-6 13 0 28" fill="none" stroke="#32677b" strokeWidth="3"/>
    <circle className="seizure-axon-signal" cx="70" cy="89" r="5.5" fill="#087b78" stroke="#fff" strokeWidth="2"/>
    {[82,89,96].map((y,i)=><circle className="seizure-synapse-dot" key={y} cx="232" cy={y} r="2.1" fill="#805da8" style={{ "--synaptic-delay": `${1.5+i*.12}s` } as CSSProperties}/>)}
    <g className="seizure-svg-label"><text x="54" y="146">Zellkörper</text><text x="143" y="63">Axon</text><text x="231" y="146">Synapse</text></g>
    <path d="M231 133v-24" stroke="#805da8" strokeWidth="1.5" strokeDasharray="3 3"/>
  </svg>;
}

function NetworkDrawing({ stage }: { stage: number }) {
  return <svg viewBox="0 0 320 178" role="img" aria-label={`Schematisches Gehirnnetzwerk: ${stages[stage].tab}`}>
    <path d="M142 39c-9-18-33-19-47-10-19-8-41 4-43 20-21 7-28 25-21 44-11 20 1 43 23 48 13 17 36 21 55 11 16 6 36-4 40-20V56q0-12-7-17Z" fill="#e1efee" stroke="#86acae" strokeWidth="2"/>
    <path d="M178 39c9-18 33-19 47-10 19-8 41 4 43 20 21 7 28 25 21 44 11 20-1 43-23 48-13 17-36 21-55 11-16 6-36-4-40-20V56q0-12 7-17Z" fill="#e1efee" stroke="#86acae" strokeWidth="2"/>
    {connections.map(([a,b])=>{
      const active=groupOf(a)<stage && groupOf(b)<stage;
      return <path key={`${a}-${b}`} d={`M${nodes[a][0]} ${nodes[a][1]}L${nodes[b][0]} ${nodes[b][1]}`} pathLength="1" className={active?"seizure-link-active":undefined} style={{animationDelay:`${Math.max(groupOf(a),groupOf(b))*.48}s`}} stroke={active?"#8b4e8d":"#a8c6c5"} strokeWidth={active?2.3:1.5}/>;
    })}
    {nodes.map(([x,y],i)=>{
      const group=groupOf(i);
      return <g key={x+"-"+y}>
        {group<stage && <circle cx={x} cy={y} r="9" fill="#d9b8de" className="seizure-node-wave" style={{animationDelay:`${group*.48}s`}}/>}
        <circle cx={x} cy={y} r={group<stage?4.7:3.3} fill={group<stage?"#843f85":"#799f9e"} stroke="#fff" strokeWidth="1"/>
      </g>;
    })}
    <g className="seizure-svg-label"><text x="90" y="170">Eine Gehirnhälfte</text><text x="230" y="170">Andere Gehirnhälfte</text></g>
  </svg>;
}

export default function SeizureAnimation() {
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const step = stages[index];
  const select = (i: number) => { setIndex(i); setRun(n=>n+1); };
  return <AnimationAccordion title="Vom Axon zum Krampfanfall" steps={stages.length} onOpen={() => setRun(n => n + 1)}>
    <div className="seizure-lab" aria-label="Interaktive Entstehung eines Krampfanfalls">
    <div className="seizure-lab-steps" role="group" aria-label="Lernschritt wählen">
      {stages.map(({tab},i)=><button key={tab} type="button" aria-pressed={i===index} onClick={()=>select(i)}><span>{String(i+1).padStart(2,"0")}</span>{tab}</button>)}
    </div>
    <div className="seizure-lab-stage">
      <figure key={run}>{index===0?<NeuronDrawing/>:<NetworkDrawing stage={index}/>}
        <figcaption>{index===0 ? "Türkis: elektrischer Impuls · Violett: Botenstoffe" : "Violett: Netzwerk mit Anfallsaktivität"}</figcaption>
      </figure>
      <div className="seizure-lab-description" aria-live="polite">
        <small>Schritt {index+1} von {stages.length}</small><b>{step.title}</b><p>{step.text}</p><p className="seizure-lab-example">{step.example}</p>
      </div>
    </div>
    <div className="seizure-lab-controls" role="group" aria-label="Animation steuern">
      <button type="button" disabled={index===0} onClick={()=>select(index-1)}>← Zurück</button>
      <button type="button" onClick={()=>select(index)}>↻ Wiederholen</button>
      <button type="button" onClick={()=>select((index+1)%stages.length)}>{index===stages.length-1?"Von vorn":"Weiter →"}</button>
    </div>
    <small className="seizure-lab-note">Schematisches Beispiel, kein EEG oder fester Verlauf. <a href="https://www.ilae.org/guidelines/definition-and-classification/updated-classification-of-epileptic-seizures-2025" target="_blank" rel="noopener noreferrer">Anfallsklassifikation der ILAE</a></small>
    </div>
  </AnimationAccordion>;
}
