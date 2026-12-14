"use client";

import { useState } from "react";
import AnimationAccordion from "./animation-accordion";

const steps = [
  { phase: "Kompression", label: "Abtauchen", depth: "10 m", pressure: "≈ 2 bar", title: "Der Wasserdruck drückt das Trommelfell nach innen", detail: "Kann über die Ohrtrompete keine Luft ins Mittelohr nachströmen, bleibt der Druck dort niedriger als außen. Das Trommelfell wölbt sich nach innen. Das kann wehtun und Gewebe verletzen." },
  { phase: "Isopression", label: "Grundtiefe", depth: "10 m", pressure: "≈ 2 bar", title: "Der Druck bleibt gleich, aber Stickstoff löst sich im Gewebe", detail: "In der Tiefe ist der Stickstoffpartialdruck im Atemgas höher. Mit der Zeit gelangt mehr Stickstoff aus der Lunge über das Blut ins Gewebe und löst sich dort. Die violetten Punkte zeigen gelösten Stickstoff, noch keine Blasen." },
  { phase: "Dekompression", label: "Freie Ausatmung", depth: "10 → 0 m", pressure: "≈ 2 → 1 bar", title: "Die Luft dehnt sich aus und kann entweichen", detail: "Beim Auftauchen sinkt der Umgebungsdruck. Bei freien Atemwegen kann die sich ausdehnende Luft ausgeatmet werden. Die Grafik zeigt hier nur den Weg der freien Luft." },
  { phase: "Dekompression", label: "Luft eingeschlossen", depth: "10 → 0 m", pressure: "≈ 2 → 1 bar", title: "Kann die Luft nicht entweichen, kann ein Lungenbläschen reißen", detail: "Luftanhalten oder ein blockierter Atemweg können Luft einschließen. Beim Auftauchen dehnt sie sich aus und überdehnt die Alveole. Bei einem Riss kann Luft in den Pleuraspalt gelangen (Pneumothorax) oder über verletzte Lungenvenen in die Körperarterien (arterielle Gasembolie)." },
  { phase: "Dekompression", label: "Stickstoffblasen", depth: "Aufstieg", pressure: "Druck fällt", title: "Gelöster Stickstoff kann Blasen bilden – auch ohne Lungenriss", detail: "Fällt der Umgebungsdruck schneller, als der Körper den gelösten Stickstoff über die Lunge abgeben kann, können Blasen in Blut und Gewebe entstehen. Das ist der Mechanismus der Dekompressionskrankheit, nicht der des Barotraumas." },
] as const;

const bubbles = [[164, 119], [199, 101], [231, 126], [257, 99], [135, 95]];
const profilePoints = [[64, 125], [115, 125], [204, 59], [220, 47], [227, 41]];

function MechanismDrawing({ step }: { step: number }) {
  const isTissue = step === 1 || step === 4;
  return <svg viewBox="0 0 310 180" role="img" aria-label={steps[step].title} className="dive-lab-svg">
    <rect x="1" y="1" width="308" height="178" rx="17" fill="#f3f8f7" stroke="#bfd8d4"/>
    {step === 0 && <>
      <path d="M37 64h100q20-27 56-23h65v78h-69l48 35h-26l-49-33q-16-3-26-16H37Z" fill="#e1edf7" stroke="#456e87" strokeWidth="2"/>
      <path className="dive-lab-drum" d="M137 64Q172 84 136 105" fill="none" stroke="#a73f32" strokeWidth="5" strokeLinecap="round"/>
      <path className="dive-lab-pressure" d="M46 84h72m-10-7 10 7-10 7" fill="none" stroke="#236a85" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <text x="179" y="28">Trommelfell</text><path d="M169 31l-25 34" stroke="#a73f32" fill="none"/>
      <text x="81" y="130">Gehörgang</text><text x="216" y="87">Mittelohr</text>
      <text x="182" y="168">Ohrtrompete</text>
    </>}
    {isTissue && <>
      <rect x="28" y="68" width="254" height="77" rx="24" fill="#efebfa" stroke="#8c77a9" strokeWidth="2"/>
      <text x="155" y="39">{step === 1 ? "Stickstoff löst sich im Gewebe" : "Blasen in Blut und Gewebe"}</text>
      {bubbles.map(([x, y], i) => <g key={x} className={step === 1 ? "dive-lab-dissolve" : "dive-lab-bubble"} style={{ animationDelay: `${i * .23}s` }}>
        <circle cx={x - 55} cy={y} r={step === 1 ? 3 : 1.8} fill="#65419a"/>
        <circle cx={x} cy={y} r={step === 1 ? 3 : 10 - (i % 3) * 2} fill={step === 1 ? "#65419a" : "#fcfaff"} stroke="#65419a" strokeWidth="2"/>
      </g>)}
      <text x="155" y="164">{step === 1 ? "Punkte: gelöster Stickstoff" : "Kreise: Gasblasen"}</text>
    </>}
    {(step === 2 || step === 3) && <>
      <path d="M145 25v55h20V25" fill="#dfedf5" stroke="#53819a" strokeWidth="2"/>
      <path className={step === 3 ? "dive-lab-alveolus" : undefined} d="M150 76c-27-9-53 13-48 38 3 21 24 30 53 30s50-9 53-30c5-25-21-47-48-38" fill={step === 3 ? "#ffe4da" : "#dceef4"} stroke={step === 3 ? "#a73f32" : "#53819a"} strokeWidth="3"/>
      {step === 2 ? <>
        <path className="dive-lab-outflow" d="M155 117V32m-6 7 6-7 6 7" fill="none" stroke="#137078" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <text x="224" y="40">Luft entweicht</text>
      </> : <>
        <path d="M145 46l20 12m0-12-20 12" stroke="#a73f32" strokeWidth="4" strokeLinecap="round"/>
        <text x="225" y="50">Luftstau</text>
        <g className="dive-lab-leak" fill="#fff" stroke="#a73f32" strokeWidth="2">
          <path d="M212 99l-7 10 10 2-7 10" fill="none" strokeWidth="3"/>
          <circle cx="225" cy="107" r="4"/><circle cx="242" cy="101" r="3"/><circle cx="252" cy="116" r="3"/>
        </g>
      </>}
      <text x="155" y="166">{step === 3 ? "Überdehnung · Riss möglich" : "Alveole bleibt intakt"}</text>
    </>}
  </svg>;
}

export default function BarotraumaAnimation() {
  const [index, setIndex] = useState(0);
  const [replay, setReplay] = useState(0);
  const step = steps[index];
  const select = (i: number) => { setIndex(i); setReplay(n => n + 1); };
  const [x, y] = profilePoints[index];

  return <AnimationAccordion title="Ein Tauchgang, Schritt für Schritt" steps={steps.length} onOpen={() => setReplay(n => n + 1)}>
    <div className="dive-lab" aria-label="Interaktive Tauchphasen">
    <div className="dive-lab-steps" role="group" aria-label="Tauchphase auswählen">
      {steps.map((item, i) => <button key={item.label} type="button" aria-pressed={i === index} onClick={() => select(i)}><span>{i + 1}</span>{item.label}</button>)}
    </div>
    <div className="dive-lab-stage">
      <figure>
        <svg viewBox="0 0 245 156" role="img" aria-label={`Schematisches Tauchprofil: ${step.phase}, ${step.depth}`} className="dive-lab-svg dive-lab-profile">
          <rect x="1" y="1" width="243" height="154" rx="17" fill="#e8f4fa" stroke="#bbd4e0"/>
          <path d="M16 41h213m-213 84h213" fill="none" stroke="#91b9cd" strokeDasharray="4 4"/>
          <path d="M29 41l35 84h70l93-84" fill="none" stroke="#286985" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          <text x="33" y="29">0 m</text><text x="33" y="145">10 m</text>
          <g className="dive-lab-position" style={{ transform: `translate(${x}px, ${y}px)` }}><circle r="9" fill="#12666d" stroke="#fff" strokeWidth="3"/></g>
        </svg>
        <figcaption>Tiefe: {step.depth} · Umgebungsdruck: {step.pressure}{index < 4 ? " absolut" : ""}</figcaption>
      </figure>
      <figure key={replay}>
        <MechanismDrawing step={index}/>
        <figcaption>{step.phase}{index >= 2 ? " · Prüfungsfokus" : ""}</figcaption>
      </figure>
    </div>
    <div className="dive-lab-explanation" aria-live="polite">
      <b>{step.title}</b><p>{step.detail}</p>
    </div>
    <div className="dive-lab-actions" role="group" aria-label="Animation steuern">
      <button type="button" disabled={index === 0} onClick={() => select(index - 1)}>← Zurück</button>
      <button type="button" onClick={() => select(index)}>↻ Wiederholen</button>
      {index < steps.length - 1 ? <button type="button" onClick={() => select(index + 1)}>Weiter →</button> : <button type="button" onClick={() => select(0)}>Von vorn</button>}
    </div>
    <small className="dive-lab-note">Schematisch, nicht maßstabs- oder zeitgetreu. Die drei Aufstiegsbilder zeigen unterschiedliche Mechanismen, keine zwangsläufige Abfolge.</small>
    </div>
  </AnimationAccordion>;
}
