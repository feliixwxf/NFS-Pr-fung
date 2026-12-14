"use client";

import { useState } from "react";
import AnimationAccordion from "./animation-accordion";

const patterns = [
  { name: "Normalkurve", path: "M42 126H78Q84 126 86 119L97 62Q99 54 107 53L165 48Q173 48 176 57L188 119Q190 126 199 126H228Q234 126 236 119L247 62Q249 54 257 53L315 48Q323 48 326 57L338 119Q340 126 349 126H357", detail: "Zu Beginn der Ausatmung kommt fast CO₂-freie Luft aus dem Totraum (I). Danach mischt sich Alveolargas hinzu (II). Am Ende des Plateaus (III) wird etCO₂ abgelesen. Beim Einatmen (IV) fällt die Kurve zurück zur Nulllinie." },
  { name: "Obstruktives Muster", path: "M42 126H79C103 126 111 80 159 56Q174 48 179 60L190 119Q192 126 201 126H229C253 126 261 80 309 56Q324 48 329 60L340 119Q342 126 350 126H357", detail: "Die Ausatemkurve steigt langsamer an, und das Plateau bleibt schräg: eine „Haifischflosse“. Das passt zu einer Ausatembehinderung, etwa bei Bronchospasmus. Die Kurve allein beweist weder Asthma noch COPD." },
  { name: "Abrupter Signalverlust", path: "M42 126H78Q84 126 86 119L97 62Q99 54 107 53L165 48Q173 48 176 57L188 119Q190 126 199 126H357", detail: "Nach einem regulären Atemzug fehlt die nächste CO₂-Welle. Ob die Messleitung unterbrochen ist oder beispielsweise keine Atemzüge mehr erfasst werden, zeigt die Kurve allein nicht. Patient, Atemweg und Messaufbau sofort gemeinsam prüfen." },
] as const;

const phases = [
  { code: "I", title: "Totraum", text: "Die Ausatmung beginnt. Zuerst kommt Luft aus den leitenden Atemwegen; sie enthält fast kein CO₂.", x: 65, y: 126 },
  { code: "II", title: "CO₂-Anstieg", text: "CO₂-reiches Gas aus den Alveolen mischt sich hinzu. Die Kurve steigt steil an.", x: 93, y: 84 },
  { code: "III", title: "Alveoläres Plateau", text: "Jetzt überwiegt Alveolargas. Der letzte Wert vor dem Abfall ist das endtidale CO₂ (etCO₂).", x: 169, y: 48 },
  { code: "IV", title: "Einatmung", text: "Frische Einatemluft erreicht den Sensor. Die gemessene CO₂-Konzentration fällt fast auf null.", x: 186, y: 105 },
] as const;

export default function CapnographyAnimation() {
  const [pattern,setPattern] = useState(0);
  const [phase,setPhase] = useState<number | null>(null);
  const [quiz,setQuiz] = useState(false);
  const [answer,setAnswer] = useState<number | null>(null);
  const [run,setRun] = useState(0);
  const replay = () => setRun(n=>n+1);
  const choose = (i: number) => { setPattern(i); setPhase(null); setAnswer(null); replay(); };
  const nextQuiz = () => choose((pattern+1+Math.floor(Math.random()*2))%patterns.length);
  const setMode = (test: boolean) => { if(test===quiz) return; setQuiz(test); if(test) choose(Math.floor(Math.random()*patterns.length)); else choose(0); };
  const current = patterns[pattern];
  const activePhase = !quiz && pattern===0 && phase!==null ? phases[phase] : null;
  const revealed = !quiz || answer!==null;

  return <AnimationAccordion title="Kapnografie: Kurve lesen und einordnen" steps={patterns.length} onOpen={replay}>
    <div className="seizure-lab written-lab capno-lab">
      <div className="seizure-lab-steps" role="group" aria-label="Lernmodus auswählen">
        <button type="button" onClick={()=>setMode(false)} aria-pressed={!quiz}>Kurven lernen</button>
        <button type="button" onClick={()=>setMode(true)} aria-pressed={quiz}>Kurve zuordnen</button>
      </div>
      {!quiz && <div className="seizure-lab-steps" role="group" aria-label="Kapnogramm auswählen">{patterns.map(({name},i)=><button type="button" key={name} onClick={()=>choose(i)} aria-pressed={pattern===i}>{name}</button>)}</div>}
      <div className="seizure-lab-stage">
        <figure key={run}><svg viewBox="0 0 370 165" role="img" aria-label={revealed ? `Schematisches Kapnogramm: ${current.name}` : "Unbeschriftete Kapnografie-Kurve zur Zuordnung"}>
          <rect x="1" y="1" width="368" height="163" rx="12" fill="#153d48"/>
          <path d="M42 26V126H357M42 48H357M42 87H357" fill="none" stroke="#688592" strokeWidth="1" strokeDasharray="3 4"/>
          <text x="12" y="19" fill="#eff9f7" fontSize="12">CO₂</text><text x="316" y="149" fill="#eff9f7" fontSize="12">Zeit →</text>
          <path className="capno-trace" d={current.path} pathLength="1" fill="none" stroke="#83e4c9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          {activePhase && <g><circle cx={activePhase.x} cy={activePhase.y} r="5" fill="#ffcc80" stroke="#153d48" strokeWidth="2"/><text x={activePhase.x} y={activePhase.y-13} fill="#ffdcaa" fontSize="12" textAnchor="middle">{activePhase.code}</text></g>}
        </svg><figcaption>Schematische Kurve · keine festen Zeit- oder Messwerte</figcaption></figure>
        <div className="seizure-lab-description" aria-live="polite">
          {revealed ? <>
            <small>{quiz ? answer===pattern ? "Richtig" : "Nicht ganz" : activePhase ? `Phase ${activePhase.code}` : "Kurvenform"}</small>
            <b>{activePhase?.title ?? current.name}</b><p>{activePhase?.text ?? current.detail}</p>
          </> : <><b>Welche Kurvenform siehst du?</b><p>Achte darauf, wie die Ausatemkurve ansteigt, wie das Plateau aussieht und ob weitere Atemzüge sichtbar sind.</p></>}
        </div>
      </div>
      {!quiz&&pattern===0 && <div className="seizure-lab-steps" role="group" aria-label="Phasen der Normalkurve">{phases.map(({code,title},i)=><button type="button" key={code} aria-pressed={phase===i} onClick={()=>setPhase(i)}>{code} · {title}</button>)}</div>}
      {quiz && <div className="seizure-lab-steps" role="group" aria-label="Kurvenform als Antwort wählen">{patterns.map(({name},i)=><button type="button" key={name} aria-pressed={answer===i} disabled={answer!==null} onClick={()=>setAnswer(i)}>{name}</button>)}</div>}
      <div className="seizure-lab-controls"><button type="button" onClick={replay}>↻ Kurve wiederholen</button>{quiz&&answer!==null && <button type="button" onClick={nextQuiz}>Nächste Kurve →</button>}</div>
      <small className="seizure-lab-note"><a href="https://www.ncbi.nlm.nih.gov/books/NBK482169/" target="_blank" rel="noopener noreferrer">Fachquelle zur Kurveninterpretation</a></small>
    </div>
  </AnimationAccordion>;
}
