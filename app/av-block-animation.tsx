"use client";

import { useId, useState, type CSSProperties } from "react";
import AnimationAccordion from "./animation-accordion";

const start = 25;
const end = 370;
const pWaves = [45, 114, 183, 252, 321];
const rhythms = [
  { label: "Grad I", delays: [25, 25, 25, 25, 25], escape: [], title: "Jede P-Welle wird übergeleitet – aber verspätet", text: "Alle P-Wellen haben einen QRS-Komplex. Die PQ-Zeit ist gleichbleibend verlängert (über 200 ms). Es fällt kein QRS aus." },
  { label: "Grad II · Wenckebach", delays: [13, 20, 25, null, 13], escape: [], title: "Die PQ-Zeit wird länger, bis ein QRS ausfällt", text: "Die Überleitung verzögert sich von Schlag zu Schlag. Dann wird eine P-Welle nicht übergeleitet. Danach beginnt die Reihe wieder mit kürzerer PQ-Zeit. Wenckebach heißt auch Mobitz I." },
  { label: "Grad II · Mobitz II", delays: [15, 15, 15, null, 15], escape: [], title: "Ein QRS fällt plötzlich aus – ohne vorherige PQ-Verlängerung", text: "Bei den übergeleiteten Schlägen bleibt die PQ-Zeit gleich. Eine P-Welle bleibt plötzlich ohne QRS. Bei reiner 2:1-Überleitung lässt sich Typ I oder II allein daran nicht sicher unterscheiden." },
  { label: "Grad III", delays: [null, null, null, null, null], escape: [83, 210, 337], title: "Vorhöfe und Kammern schlagen unabhängig voneinander", text: "Keine P-Welle wird auf die Kammern übergeleitet. Ein langsamerer Ersatzrhythmus erzeugt die QRS-Komplexe unabhängig von den P-Wellen. Eine scheinbar passende PQ-Zeit kann zufällig vorkommen." },
] as const;

const beatTime = (x: number) => `${(x-start)*.017}s`;
const pulse = (x: number, center: number, width: number, amplitude: number) => amplitude*Math.exp(-(((x-center)/width)**2));

function strip(ventricles: readonly number[]) {
  return Array.from({length: end-start+1}, (_,i)=>{
    const x = i+start;
    const atrial = pWaves.reduce((sum,p)=> sum+pulse(x,p+4,3.1,7),0);
    const ventricular = ventricles.reduce((sum,q)=>sum-pulse(x,q+1,1.3,4)+pulse(x,q+4,1.65,26)-pulse(x,q+7,1.45,8)+pulse(x,q+17,5,7),0);
    return `${i===0?"M":"L"}${x} ${(64-atrial-ventricular).toFixed(1)}`;
  }).join(" ");
}

export default function AvBlockAnimation() {
  const [selected,setSelected] = useState(0);
  const [run,setRun] = useState(0);
  const [labels,setLabels] = useState(true);
  const clip = useId();
  const rhythm = rhythms[selected];
  const qrs = [...rhythm.escape, ...pWaves.flatMap((p,i)=>{const wait=rhythm.delays[i];return wait===null?[]:[p+wait];})];
  const replay = () => setRun(n=>n+1);

  return <AnimationAccordion title="AV-Blöcke: Erregungsleitung und EKG im Vergleich" steps={rhythms.length} onOpen={replay}>
    <div className="seizure-lab written-lab av-block-lab">
      <div className="seizure-lab-steps" role="group" aria-label="AV-Block auswählen">
        {rhythms.map(({label},i)=><button type="button" key={label} aria-pressed={i===selected} onClick={()=>{setSelected(i);replay();}}>{label}</button>)}
      </div>
      <figure className="av-block-figure" key={run}>
        <svg viewBox="0 0 390 176" role="img" aria-label={`Schematisches EKG und Erregungsleitung: ${rhythm.label}`}>
          <rect x="1" y="1" width="388" height="174" rx="13" fill="#f3f9f8" stroke="#bfd8d4"/>
          <path d="M25 35H370M25 64H370M25 93H370" stroke="#cee1de" strokeDasharray="3 4"/>
          <defs><clipPath id={clip}><rect x="25" y="0" width="345" height="101" className="av-strip-reveal"/></clipPath></defs>
          <g clipPath={`url(#${clip})`}>
          <path d={strip(qrs)} fill="none" stroke="#164f58" strokeWidth="2"/>
          {labels && <g fontSize="10" textAnchor="middle" fontWeight="750">
            {pWaves.map((p,i)=><g key={p}>
              <text x={p+4} y="51" fill="#226e71">P</text>
              {rhythm.delays[i]===null ? <path d={`M${p} 78l7 7m0-7-7 7`} stroke="#9e4250" strokeWidth="1.8"/> : <path d={`M${p} 84v-4h${rhythm.delays[i]}v4`} fill="none" stroke="#704993" strokeWidth="1.3"/>}
            </g>)}
            {qrs.map(q=><text key={q} x={q+4} y="29" fill="#704993">QRS</text>)}
          </g>}
          </g>
          <path d="M120 133h25m91 0h24" stroke="#92b6b5" strokeWidth="2" strokeDasharray="3 3"/>
          <g className="seizure-svg-label">
            <rect x="23" y="118" width="98" height="31" rx="9" fill="#d9efeb"/><text x="72" y="137">Vorhof · P</text>
            <rect x="145" y="118" width="91" height="31" rx="9" fill="#edf0f7"/><text x="190" y="137">AV-Überleitung</text>
            <rect x="260" y="118" width="105" height="31" rx="9" fill="#f0e7f7"/><text x="312" y="137">Kammer · QRS</text>
          </g>
          {pWaves.map(p=><circle key={p} cx="72" cy="158" r="5" fill="#236e71" className="av-beat-flash" style={{"--av-delay":beatTime(p+4)} as CSSProperties}/>)}
          {pWaves.map((p,i)=>rhythm.delays[i]===null&&<circle key={p} cx="190" cy="158" r="5" fill="#a04755" className="av-beat-flash" style={{"--av-delay":beatTime(p+10)} as CSSProperties}/>)}
          {qrs.map(q=><circle key={q} cx="312" cy="158" r="5" fill="#704993" className="av-beat-flash" style={{"--av-delay":beatTime(q+4)} as CSSProperties}/>)}
        </svg>
        <figcaption>{labels?"Klammer = PQ-Zeit (P-Beginn bis QRS-Beginn) · Kreuz = P-Welle ohne Überleitung":"Markierungen ausgeblendet: Vergleiche selbst P-Wellen und QRS-Komplexe."}</figcaption>
      </figure>
      <div className="seizure-lab-description" aria-live="polite"><b>{rhythm.title}</b><p>{rhythm.text}</p></div>
      <div className="seizure-lab-controls"><button type="button" onClick={()=>setLabels(value=>!value)} aria-pressed={!labels}>{labels?"Markierungen ausblenden":"Markierungen einblenden"}</button><button type="button" onClick={replay}>↻ EKG abspielen</button></div>
      <small className="seizure-lab-note">Schematisches Lern-EKG, kein Befund und nicht zum Abmessen. <a href="https://www.msdmanuals.com/professional/cardiovascular-disorders/specific-cardiac-arrhythmias/atrioventricular-block" target="_blank" rel="noopener noreferrer">Fachquelle zur AV-Block-Einteilung</a></small>
    </div>
  </AnimationAccordion>;
}
