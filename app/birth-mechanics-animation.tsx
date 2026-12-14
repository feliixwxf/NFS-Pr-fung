"use client";

import { useState } from "react";
import AnimationAccordion from "./animation-accordion";

const stages = [
  { name: "Eintritt", x: 171, y: 62, tilt: -15, turn: 65, shoulders: 65, text: "Der Kopf tritt ins Becken ein. Die Kopflängsachse liegt in diesem Beispiel schräg zum mütterlichen Becken." },
  { name: "Tiefertreten und Beugung", x: 153, y: 105, tilt: -38, turn: 65, shoulders: 65, text: "Der Kopf tritt tiefer. Das Kinn nähert sich der Brust. So kann ein kleinerer Kopfdurchmesser vorangehen." },
  { name: "Innere Drehung", x: 126, y: 152, tilt: -38, turn: 0, shoulders: 55, text: "Beim weiteren Tiefertreten dreht sich der Hinterkopf in diesem Beispiel nach vorn zum Schambein. Von oben sieht man, wie der Kopf sich in Längsrichtung ausrichtet." },
  { name: "Streckung und Kopfgeburt", x: 78, y: 169, tilt: 42, turn: 0, shoulders: 55, text: "Der Hinterkopf liegt unter dem Schambein. Der Kopf streckt sich am Beckenausgang: Scheitel, Stirn, Gesicht und Kinn werden nacheinander geboren." },
  { name: "Rückdrehung und Schultern", x: 61, y: 175, tilt: 42, turn: 90, shoulders: 90, text: "Nach der Kopfgeburt dreht sich der Kopf zunächst relativ zu den Schultern zurück. Die Schultern drehen sich im Becken; das wird außen als weitere Kopfdrehung sichtbar. Üblicherweise folgt die vordere Schulter vor der hinteren." },
] as const;

export default function BirthMechanicsAnimation() {
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const stage = stages[index];
  const move = (i: number) => i === index ? setRun(n => n + 1) : setIndex(i);

  return <AnimationAccordion title="Geburtsmechanik: Kopf und Schultern in zwei Ansichten" steps={stages.length} onOpen={() => setRun(n=>n+1)}>
    <div className="seizure-lab written-lab mechanics-lab birth-mechanics">
      <div className="seizure-lab-steps" role="group" aria-label="Geburtsschritt wählen">{stages.map(({name}, i) => <button key={name} type="button" aria-pressed={i===index} onClick={()=>move(i)}>{i+1} · {name}</button>)}</div>
      <div className="mechanics-views" key={run}>
        <figure><svg viewBox="0 0 270 215" role="img" aria-label={`Seitenansicht: ${stage.name}`}>
          <path d="M56 48q-23 23-22 52 3 19 24 31l33-6V87Q74 56 56 48Z" fill="#eedbd0" stroke="#996c5d" strokeWidth="2"/>
          <path d="M214 32q33 42 17 87-10 34-51 49l-12-12q34-18 40-45 8-33-10-66Z" fill="#eedbd0" stroke="#996c5d" strokeWidth="2"/>
          <path d="M173 49C163 109 155 150 62 175" fill="none" stroke="#56858a" strokeWidth="2" strokeDasharray="5 5"/>
          <text x="54" y="33" className="seizure-svg-label">Schambein</text><text x="219" y="19" className="seizure-svg-label">Kreuzbein</text>
          <g className="mechanics-motion" style={{transform:`translate(${stage.x}px,${stage.y}px)`}}>
            <g className="mechanics-motion" style={{transform:`rotate(${stage.tilt}deg)`}}>
              <ellipse rx="23" ry="27" fill="#b7e0d9" stroke="#327779" strokeWidth="2.5"/><path d="M14-12q12 4 11 13l-5 4 2 6-7 7" fill="none" stroke="#327779" strokeWidth="2" strokeLinecap="round"/><circle cx="-16" cy="-13" r="3.5" fill="#346b9d"/>
            </g>
          </g>
          <text x="133" y="203" className="seizure-svg-label">Vorne links · Entwicklungsweg gestrichelt</text>
        </svg><figcaption>Seitenansicht · Tiefertreten, Beugung und Streckung</figcaption></figure>
        <figure><svg viewBox="0 0 270 215" role="img" aria-label={`Ansicht von oben: ${stage.name}`}>
          <path d="M70 45Q135 17 200 45q43 29 36 76-5 52-56 67-45 15-90 0-51-15-56-67-7-47 36-76Z" fill="#eedbd0" stroke="#996c5d" strokeWidth="2"/>
          <ellipse cx="135" cy="111" rx="76" ry="61" fill="#fbf8f6" stroke="#996c5d" strokeWidth="2"/>
          <path d="M135 51v121" stroke="#96b9b8" strokeDasharray="4 4"/>
          <text x="135" y="20" className="seizure-svg-label">Vorne · Schambein</text><text x="135" y="207" className="seizure-svg-label">Hinten · Kreuzbein</text>
          <g transform="translate(135 111)">
            <g className="mechanics-motion" style={{transform:`rotate(${stage.shoulders}deg)`}}><ellipse rx="47" ry="19" fill="#e1d3ee" stroke="#80549a" strokeWidth="2"/></g>
            <g className="mechanics-motion" style={{transform:`rotate(${stage.turn}deg)`}}><ellipse rx="24" ry="37" fill="#b7e0d9" stroke="#327779" strokeWidth="2.5"/><path d="M0-32v64" stroke="#377c7c" strokeWidth="1.5"/><circle cy="-27" r="4" fill="#346b9d"/></g>
          </g>
        </svg><figcaption>Ansicht von oben · Blau: Hinterkopf · Violett: Schulterachse. Nach der Kopfgeburt zeigt das Bild nur noch die Ausrichtung.</figcaption></figure>
      </div>
      <div className="seizure-lab-description" aria-live="polite"><small>Schritt {index+1} von {stages.length}</small><b>{stage.name}</b><p>{stage.text}</p></div>
      <div className="seizure-lab-controls"><button type="button" disabled={index===0} onClick={()=>move(index-1)}>← Zurück</button><button type="button" onClick={()=>move((index+1)%stages.length)}>{index===stages.length-1?"Von vorn":"Weiter →"}</button></div>
      <small className="seizure-lab-note">Schematisches Beispiel einer Geburt in vorderer Hinterhauptslage, keine Anleitung zu Geburtsmanövern. <a href="https://www.ncbi.nlm.nih.gov/books/NBK544290/" target="_blank" rel="noopener noreferrer">Fachquelle zur Geburtsmechanik</a></small>
    </div>
  </AnimationAccordion>;
}
