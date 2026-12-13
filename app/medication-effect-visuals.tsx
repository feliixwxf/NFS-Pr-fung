"use client";

import { useState } from "react";

type Organ = "heart" | "vessel" | "airways";

const organs: { id: Organ; label: string }[] = [
  { id: "heart", label: "Herz" },
  { id: "vessel", label: "Gefäß" },
  { id: "airways", label: "Bronchien" },
];

function OrganDrawing({ organ, active }: { organ: Organ; active: boolean }) {
  return <svg viewBox="0 0 96 76" aria-hidden="true">
    {organ === "heart" && <>
      <path d="M47 19C36 3 12 9 10 29S33 56 48 69c13-12 37-24 38-41S62 3 47 19Z" fill="#fac5bd" stroke="#a34549" strokeWidth="2.5"/>
      {active && <><path d="M29 27Q35 38 47 42" stroke="#80323f" strokeWidth="2.5" strokeDasharray="4 4" fill="none"/><circle className="med-effect-node" cx="29" cy="27" r="5" fill="#80323f"/><circle cx="47" cy="42" r="5" fill="#80323f"/></>}
    </>}
    {organ === "vessel" && <>
      <rect x="11" y="21" width="74" height="34" rx="17" fill="#f3c5cf" stroke="#9a4f64" strokeWidth="2.5"/>
      <path d="M23 38h50m-12-6 12 6-12 6" fill="none" stroke="#9a4f64" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
    {organ === "airways" && <>
      <path d="M40 23C26 9 15 34 12 48c-4 17 20 18 28 11ZM56 23c14-14 25 11 28 25 4 17-20 18-28 11Z" fill="#d0dfec" stroke="#50758b" strokeWidth="2.5"/>
      <path d="M48 9v20L32 44m16-15 16 15" fill="none" stroke="#50758b" strokeWidth="4" strokeLinecap="round"/>
    </>}
  </svg>;
}

export function AtropinEffectVisual() {
  const [selected, setSelected] = useState<Organ | null>(null);
  const correct = selected === "heart";
  return <details className="med-effect-lab">
    <summary>Wirkung ausprobieren <span>Atropin</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Wo hebt Atropin bei vagal bedingter Bradykardie die Frequenzbremse auf?</p>
      <div className="med-effect-organs" role="group" aria-label="Wirkort auswählen">
        {organs.map(({ id, label }) => <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}>
          <OrganDrawing organ={id} active={correct && id === "heart"} /><strong>{label}</strong>
        </button>)}
      </div>
      <div aria-live="polite">
        {selected && !correct && <p className="med-effect-feedback">Noch nicht: Gesucht ist der Wirkort für die Änderung der Herzfrequenz. Versuch es noch einmal.</p>}
        {correct && <div className="med-effect-result">
          <p><strong>Richtig: am Herzen.</strong> Die Punkte zeigen schematisch Sinus- und AV-Knoten.</p>
          <ol className="med-effect-chain">
            <li><strong>Rezeptor</strong><span>Atropin blockiert muskarinische M₂-Rezeptoren.</span></li>
            <li><strong>Wirkung</strong><span>Der Vagus bremst Sinus- und AV-Knoten weniger.</span></li>
            <li><strong>Effekt</strong><span>Die Herzfrequenz kann steigen; die AV-Überleitung kann schneller werden.</span></li>
          </ol>
          <p>Bei einem Block unterhalb des AV-Knotens wirkt Atropin oft nicht ausreichend.</p>
        </div>}
      </div>
      {selected && <button className="med-effect-reset" type="button" onClick={() => setSelected(null)}>Zurücksetzen</button>}
      <small>Lernmodell · keine EKG-Simulation oder Therapieanweisung. <a href="https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/214652s005lbl.pdf">Fachinformation Atropin</a></small>
    </div>
  </details>;
}

type FibrinMode = "txa" | "lysis";

const mesh = [
  "M58 93Q128 38 219 68T355 108",
  "M55 116Q141 162 215 127T365 121",
  "M69 79Q150 113 226 91T349 87",
  "M67 130Q137 92 218 113T348 140",
  "M88 63Q116 117 100 147",
  "M132 55Q164 101 148 147",
  "M182 61Q207 97 195 150",
  "M229 63Q255 106 240 147",
  "M278 66Q310 109 282 148",
  "M323 72Q341 106 324 146",
];
const fragments = [
  "M64 99l53-24m24-10 33-5m93 11 51 18",
  "M67 129l47 15m55 2 45-12m76-10 27-4",
  "M78 77l39 16m48 9 42-7m90-14 43 2",
  "M108 121l29-21m84 10 38 6m59 15 30 9",
  "M90 62l13 27m39-34 11 27m129 3 14 26m-53 9-9 24",
];

export function FibrinEffectVisual() {
  const [mode, setMode] = useState<FibrinMode>("txa");
  const [answer, setAnswer] = useState<FibrinMode | null>(null);
  const lysis = mode === "lysis";
  return <details className="med-effect-lab">
    <summary>Gerinnsel unter der Lupe <span>TXA vs. Lyse</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Schalte um und beobachte, was mit demselben Fibrinnetz passiert.</p>
      <div className="med-effect-choice" role="group" aria-label="Wirkweise vergleichen">
        <button type="button" aria-pressed={!lysis} onClick={() => setMode("txa")}>Tranexamsäure</button>
        <button type="button" aria-pressed={lysis} onClick={() => setMode("lysis")}>Lyse (Alteplase)</button>
      </div>
      <figure className="med-effect-fibrin" data-mode={mode}>
        <svg viewBox="0 0 420 190" role="img" aria-label={lysis ? "Fibrinnetz mit sichtbaren Lücken und einzelnen Bruchstücken" : "Zusammenhängendes Fibrinnetz"}>
          <rect x="11" y="27" width="398" height="136" rx="32" fill="#fff0ec" stroke="#deb2aa" strokeWidth="2"/>
          <path d="M30 50h360M30 146h360" stroke="#edcfc8" strokeWidth="2" strokeDasharray="5 7"/>
          <g className="med-effect-mesh">{mesh.map((d) => <path key={d} d={d}/>)}</g>
          <g className="med-effect-fragments">{fragments.map((d) => <path key={d} d={d}/>)}</g>
        </svg>
        <figcaption>{lysis ? "Fibrinnetz wird abgebaut" : "Fibrinnetz bleibt länger erhalten"}</figcaption>
      </figure>
      <p aria-live="polite">{lysis
        ? <><strong>Alteplase:</strong> Fördert die Umwandlung von Plasminogen zu Plasmin. Das Plasmin spaltet Fibrin; das Gerinnsel kann sich auflösen.</>
        : <><strong>Tranexamsäure:</strong> Erschwert die Bindung von Plasminogen an Fibrin. Das bremst den Fibrinabbau und stabilisiert das vorhandene Gerinnsel.</>}</p>
      <div className="med-effect-check">
        <p><strong>Prüfungsfrage:</strong> Bei welcher der beiden Wirkweisen wird der Abbau des Fibrinnetzes gebremst?</p>
        <div className="med-effect-choice" role="group" aria-label="Antwort auswählen">
          <button type="button" aria-pressed={answer === "txa"} onClick={() => setAnswer("txa")}>Tranexamsäure</button>
          <button type="button" aria-pressed={answer === "lysis"} onClick={() => setAnswer("lysis")}>Lyse</button>
        </div>
        <div aria-live="polite">{answer && <p className="med-effect-feedback">{answer === "txa" ? "Richtig. Tranexamsäure schützt vorhandenes Fibrin vor vorzeitigem Abbau; sie bildet kein neues Gerinnsel." : "Noch nicht. Bei der Lyse wird der Fibrinabbau gefördert. Wähle die andere Wirkweise."}</p>}</div>
      </div>
      <small>Schematisch, ohne Zeit- oder Mengenmaßstab. <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=246a3c6c-a7fb-45c7-9509-49a48a5bdcc6">Fachinformation TXA</a> · <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c669f77c-fa48-478b-a14b-80b20a0139c2">Fachinformation Alteplase</a></small>
    </div>
  </details>;
}
