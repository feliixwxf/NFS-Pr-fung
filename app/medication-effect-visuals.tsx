"use client";

import { useState, type CSSProperties } from "react";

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
  const [unbraked, setUnbraked] = useState(false);
  const [run, setRun] = useState(0);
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
          <p><strong>Richtig: am Herzen.</strong> Vergleiche den Takt mit aktiver Vagus-Bremse und nach Atropin.</p>
          <div className="med-effect-choice" role="group" aria-label="Vagus-Bremse vergleichen">
            <button type="button" aria-pressed={!unbraked} onClick={() => { setUnbraked(false); setRun(n => n + 1); }}>Ohne Atropin</button>
            <button type="button" aria-pressed={unbraked} onClick={() => { setUnbraked(true); setRun(n => n + 1); }}>Mit Atropin</button>
          </div>
          <figure className="med-effect-atropin-model">
            <svg key={run} viewBox="0 0 300 122" role="img" aria-label={unbraked ? "Atropin blockiert M₂-Rezeptoren. Das Herz pulsiert im Lernmodell schneller." : "Der Vagus bremst das Herz. Das Herz pulsiert im Lernmodell langsamer."}>
              <rect x="14" y="46" width="69" height="31" rx="8" fill="#e1eee9" stroke="#54877e" strokeWidth="2"/>
              <text x="48" y="66" textAnchor="middle" fill="#21474b" fontSize="13" fontWeight="750">Vagus</text>
              <path d="M84 61h55m-8-6 8 6-8 6" fill="none" stroke="#587b75" strokeWidth="2" strokeDasharray={unbraked ? "4 4" : undefined}/>
              <text x="111" y="51" textAnchor="middle" fill="#405b62" fontSize="11">ACh</text>
              <rect x="140" y="46" width="33" height="31" rx="6" fill={unbraked ? "#f8ddd8" : "#cfe6df"} stroke={unbraked ? "#a34549" : "#54877e"} strokeWidth="2"/>
              <text x="156" y="66" textAnchor="middle" fill="#21474b" fontSize="13" fontWeight="750">M₂</text>
              {unbraked && <><path d="M148 42h17" stroke="#a34549" strokeWidth="4" strokeLinecap="round"/><text x="156" y="31" textAnchor="middle" fill="#80323f" fontSize="12" fontWeight="750">Atropin blockiert</text></>}
              <path className="med-effect-atropin-heart" data-unbraked={unbraked} d="M231 100c-8-8-39-22-39-44 0-19 23-26 39-8 16-18 39-11 39 8 0 22-31 36-39 44Z" fill="#fac5bd" stroke="#a34549" strokeWidth="2.5"/>
            </svg>
            <figcaption>{unbraked ? "Weniger Vagus-Bremse: Herz kann schneller schlagen" : "Vagus-Bremse aktiv: Herz schlägt langsamer"}</figcaption>
          </figure>
          <ol className="med-effect-chain">
            <li><strong>Rezeptor</strong><span>Atropin blockiert muskarinische M₂-Rezeptoren.</span></li>
            <li><strong>Wirkung</strong><span>Der Vagus bremst Sinus- und AV-Knoten weniger.</span></li>
            <li><strong>Effekt</strong><span>Die Herzfrequenz kann steigen; die AV-Überleitung kann schneller werden.</span></li>
          </ol>
          <p>Bei einem Block unterhalb des AV-Knotens wirkt Atropin oft nicht ausreichend.</p>
        </div>}
      </div>
      {selected && <button className="med-effect-reset" type="button" onClick={() => { setSelected(null); setUnbraked(false); }}>Zurücksetzen</button>}
      <small>Lernmodell · keine EKG-Simulation oder Therapieanweisung. <a href="https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/214652s005lbl.pdf">Fachinformation Atropin</a></small>
    </div>
  </details>;
}

type UrapidilPath = "vessel" | "brain";

const urapidilPaths = {
  vessel: { label: "Gefäß", receptor: "α₁-Rezeptoren werden blockiert.", action: "Die Gefäßmuskulatur entspannt sich; das Gefäß wird weiter.", effect: "Der Gefäßwiderstand sinkt. Dadurch fällt der Blutdruck." },
  brain: { label: "Hirnstamm", receptor: "5‑HT₁A-Rezeptoren werden aktiviert.", action: "Die sympathische Gegenreaktion auf den Blutdruckabfall wird gedämpft.", effect: "Der Puls steigt als Reflex oft kaum oder nur wenig an." },
} satisfies Record<UrapidilPath, { label: string; receptor: string; action: string; effect: string }>;

const urapidilQuestions = [
  { prompt: "Welcher Weg senkt direkt den Gefäßwiderstand?", correct: "vessel", explanation: "Die α₁-Blockade nimmt den Gefäßen einen Teil des Signals zum Engstellen." },
  { prompt: "Welcher Weg bremst die Reflextachykardie?", correct: "brain", explanation: "Die zentrale 5‑HT₁A-Wirkung dämpft die sympathische Gegenreaktion." },
] as const;

export function UrapidilEffectVisual() {
  const [path, setPath] = useState<UrapidilPath>("vessel");
  const [answers, setAnswers] = useState<Partial<Record<number, UrapidilPath>>>({});
  const current = urapidilPaths[path];
  return <details className="med-effect-lab">
    <summary>Wirkung ausprobieren <span>Urapidil</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Zwei Wirkorte: Tippe auf das Gefäß oder den Hirnstamm.</p>
      <div className="med-effect-choice med-effect-urapidil-targets" role="group" aria-label="Urapidil-Wirkort auswählen">
        <button type="button" aria-pressed={path === "vessel"} onClick={() => setPath("vessel")}>
          <svg viewBox="0 0 96 76" aria-hidden="true">
            <rect x="10" y="13" width="76" height="50" rx="22" fill="#f3c5cf" stroke="#984c62" strokeWidth="2.5"/>
            <rect className="med-effect-urapidil-lumen" x="17" y="17" width="62" height="42" rx="17" fill="#fff5f5"/>
            <path d="M27 38h40m-10-6 10 6-10 6" fill="none" stroke="#984c62" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <strong>Gefäß</strong>
        </button>
        <button type="button" aria-pressed={path === "brain"} onClick={() => setPath("brain")}>
          <svg viewBox="0 0 96 76" aria-hidden="true">
            <path d="M46 54C36 61 24 55 23 48 9 44 12 27 21 24c-1-8 9-14 17-11 5-7 17-7 22-2 10-2 20 4 20 13 9 5 7 19-1 23-5 9-17 10-24 6Z" fill="#dbe4f3" stroke="#54718c" strokeWidth="2.5"/>
            <path d="M46 52q6 5 5 14h10q1-9-5-15" fill="#8eaac2" stroke="#54718c" strokeWidth="2.5"/>
            <path d="M28 34q12-1 10-9m4 15q12 4 17-4m-7-13q11-5 17 2" fill="none" stroke="#7b94ad" strokeWidth="2.5" strokeLinecap="round"/>
            {path === "brain" && <circle className="med-effect-node" cx="55" cy="57" r="5" fill="#215d57"/>}
          </svg>
          <strong>Hirnstamm</strong>
        </button>
      </div>
      <div aria-live="polite">
        <ol className="med-effect-chain" aria-label={`Wirkweg: ${current.label}`}>
          <li><strong>Rezeptor</strong><span>{current.receptor}</span></li>
          <li><strong>Wirkung</strong><span>{current.action}</span></li>
          <li><strong>Effekt</strong><span>{current.effect}</span></li>
        </ol>
      </div>
      {urapidilQuestions.map(({ prompt, correct, explanation }, index) => (
        <div className="med-effect-check" key={prompt}>
          <p><strong>{prompt}</strong></p>
          <div className="med-effect-choice" role="group" aria-label={prompt}>
            <button type="button" aria-pressed={answers[index] === "vessel"} onClick={() => setAnswers({ ...answers, [index]: "vessel" })}>α₁ am Gefäß</button>
            <button type="button" aria-pressed={answers[index] === "brain"} onClick={() => setAnswers({ ...answers, [index]: "brain" })}>5‑HT₁A im Hirnstamm</button>
          </div>
          <div aria-live="polite">{answers[index] && <p className="med-effect-feedback">{answers[index] === correct ? `Richtig. ${explanation}` : "Noch nicht. Schau dir die beiden Wirkwege an und versuche es noch einmal."}</p>}</div>
        </div>
      ))}
      <small>Lernmodell · keine Therapieanweisung. <a href="https://medikamente.basg.gv.at/documents/17380__DOTC_FACH_INFO.pdf#page=7">Fachinformation</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/2569265/">5‑HT₁A-Mechanismus</a></small>
    </div>
  </details>;
}

export type Bronchodilator = "salbutamol" | "ipratropium";

const bronchodilatorPaths = {
  salbutamol: { label: "Salbutamol", target: "β₂-Rezeptor", action: "Salbutamol aktiviert β₂-Rezeptoren an der glatten Bronchialmuskulatur.", effect: "Die Muskulatur entspannt sich." },
  ipratropium: { label: "Ipratropium", target: "Muskarinischer Rezeptor (vor allem M₃)", action: "Ipratropium blockiert muskarinische Rezeptoren. Acetylcholin kann die Muskulatur dadurch weniger stark zusammenziehen.", effect: "Die vagal vermittelte Verengung nimmt ab." },
} satisfies Record<Bronchodilator, { label: string; target: string; action: string; effect: string }>;

export function BronchodilatorEffectVisual({ initial }: { initial: Bronchodilator }) {
  const [drug, setDrug] = useState(initial);
  const [widened, setWidened] = useState(false);
  const [answer, setAnswer] = useState<Bronchodilator | null>(null);
  const current = bronchodilatorPaths[drug];
  return <details className="med-effect-lab">
    <summary>Bronchien im Vergleich <span>Salbutamol vs. Ipratropium</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Tippe einen Rezeptor an und beobachte den Bronchus im Querschnitt.</p>
      <div className="med-effect-choice" role="group" aria-label="Wirkweg in den Bronchien wählen">
        <button type="button" aria-pressed={drug === "salbutamol"} onClick={() => { setDrug("salbutamol"); setWidened(true); }}>β₂ aktivieren<br/>Salbutamol</button>
        <button type="button" aria-pressed={drug === "ipratropium"} onClick={() => { setDrug("ipratropium"); setWidened(true); }}>M₃ blockieren<br/>Ipratropium</button>
      </div>
      <figure className="med-effect-fibrin med-effect-bronchus" data-widened={widened}>
        <svg viewBox="0 0 260 155" role="img" aria-label={widened ? "Bronchus mit erweitertem Lumen" : "Bronchus mit verengtem Lumen"}>
          <circle cx="130" cy="76" r="63" fill="#c1dfd7" stroke="#54877e" strokeWidth="2"/>
          <circle cx="130" cy="76" r="48" fill="#d69186" stroke="#905a53" strokeWidth="2"/>
          <circle className="med-effect-bronchus-lumen" cx="130" cy="76" r="37" fill="#fffdf8" stroke="#8c5b54" strokeWidth="2"/>
          <path d="M48 41h51m102 75h-26l-31-31" fill="none" stroke="#547c75" strokeWidth="2" strokeLinecap="round"/>
          <text x="9" y="34" fill="#21474b" fontSize="12">Muskulatur</text>
          <text x="204" y="130" fill="#21474b" fontSize="12">Lumen</text>
        </svg>
        <figcaption>{widened ? "Das Lumen wird weiter. Die Luft kann leichter strömen." : "Ausgangslage: Das Lumen ist verengt."}</figcaption>
      </figure>
      <div aria-live="polite">
        <ol className="med-effect-chain" aria-label={`Wirkweg: ${current.label}`}>
          <li><strong>{current.target}</strong><span>{current.action}</span></li>
          <li><strong>Effekt am Bronchus</strong><span>{current.effect}</span></li>
        </ol>
      </div>
      {widened && <button className="med-effect-reset" type="button" onClick={() => setWidened(false)}>Engstellung erneut zeigen</button>}
      <div className="med-effect-check">
        <p><strong>Prüfungsfrage:</strong> Welcher Wirkstoff blockiert das verengende Signal von Acetylcholin?</p>
        <div className="med-effect-choice" role="group" aria-label="Antwort auswählen">
          <button type="button" aria-pressed={answer === "salbutamol"} onClick={() => setAnswer("salbutamol")}>Salbutamol</button>
          <button type="button" aria-pressed={answer === "ipratropium"} onClick={() => setAnswer("ipratropium")}>Ipratropium</button>
        </div>
        <div aria-live="polite">{answer && <p className="med-effect-feedback">{answer === "ipratropium" ? "Richtig. Ipratropium blockiert das Signal von Acetylcholin; Salbutamol aktiviert dagegen β₂-Rezeptoren." : "Noch nicht. Salbutamol aktiviert β₂-Rezeptoren. Gesucht ist der Wirkstoff, der einen Rezeptor blockiert."}</p>}</div>
      </div>
      <small>Lernmodell · zeigt keine Unterschiede in Stärke oder Wirkungseintritt. <a href="https://www.accessdata.fda.gov/drugsatfda_docs/label/2020/205636s020lbl.pdf#page=30">Fachinformation Salbutamol</a> · <a href="https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/021527Orig1s042lbl.pdf#page=5">Fachinformation Ipratropium</a></small>
    </div>
  </details>;
}

const naloxonStages = [
  { button: "Opioidwirkung", breathing: "Flache, seltene Atemzüge", explanation: "Das Opioid aktiviert μ-Opioidrezeptoren. Der Atemantrieb ist gedämpft.", curve: "M12 72Q38 72 49 62T72 72H147Q173 72 184 62T207 72H288" },
  { button: "Nach Naloxon", breathing: "Atmung kann sich bessern", explanation: "Wenn sich das Opioid vom Rezeptor löst, kann Naloxon die freie Bindungsstelle besetzen, ohne sie zu aktivieren. Das Opioid kann dort vorübergehend nicht erneut binden.", curve: "M12 72Q32 72 41 43T60 72H82Q102 72 111 43T130 72H152Q172 72 181 43T200 72H222Q242 72 251 43T270 72H288" },
  { button: "Wirkung lässt nach", breathing: "Atemdepression kann zurückkehren", explanation: "Wenn das Opioid länger wirkt als Naloxon, kann es die Rezeptoren wieder aktivieren. Darum muss die Atmung auch nach einer Besserung weiter überwacht werden.", curve: "M12 72Q32 72 41 46T60 72H109Q133 72 144 59T167 72H229Q250 72 260 65T279 72H288" },
] as const;

const receptorSeatSteps = [
  { title: "Opioid sitzt", caption: "Rezeptor aktiv", occupant: "opioid" },
  { title: "Platz wird frei", caption: "Opioid löst sich von selbst", occupant: null },
  { title: "Naloxon sitzt", caption: "Platz blockiert, Rezeptor nicht aktiviert", occupant: "naloxon" },
] as const;

const receptorSeatReturnSteps = [
  { title: "Naloxon sitzt", caption: "Rezeptor bleibt blockiert", occupant: "naloxon" },
  { title: "Platz wird frei", caption: "Naloxon löst sich; die Blockade lässt nach", occupant: null },
  { title: "Opioid sitzt wieder", caption: "Der Rezeptor wird erneut aktiviert", occupant: "opioid" },
] as const;

function NaloxonSeatModel({ wearingOff }: { wearingOff: boolean }) {
  const steps = wearingOff ? receptorSeatReturnSteps : receptorSeatSteps;
  return <div className="med-effect-seat-model">
    <p><strong>{wearingOff ? "Merkskizze: Das Opioid kann zurück auf den Sitzplatz" : "Merkskizze: Ein Rezeptor, ein Sitzplatz"}</strong></p>
    <ol aria-label="Sitzplatzmodell in drei Schritten">
      {steps.map(({ title, caption, occupant }, index) => <li key={title}>
        <svg viewBox="0 0 80 50" aria-hidden="true">
          <path d="M25 14v20h30M28 34v12m24-12v12" fill="none" stroke="#28665d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          <circle className={wearingOff && index === 2 ? "med-effect-seat-opioid-returns" : undefined} cx={occupant === "opioid" ? 39 : 13} cy={occupant === "opioid" ? 25 : 11} r="7" fill="#f2ae91" stroke="#95492e" strokeWidth="1.5"/>
          <g className={wearingOff && index === 2 ? "med-effect-seat-naloxon-leaves" : undefined}>
            <path transform={occupant === "naloxon" ? "translate(39 25)" : "translate(66 11)"} d="M0-8 8 0 0 8-8 0Z" fill="#8abdf0" stroke="#235891" strokeWidth="1.5"/>
          </g>
        </svg>
        <strong>{index + 1}. {title}</strong>
        <span>{caption}</span>
      </li>)}
    </ol>
    {wearingOff
      ? <p><strong>Wenn noch wirksames Opioid vorhanden ist,</strong> kann es den freien Platz erneut besetzen. Dann kann die Atemdepression zurückkehren.</p>
      : <p><strong>Naloxon zieht das Opioid nicht herunter.</strong> Es konkurriert um den freien Platz und blockiert die erneute Bindung, solange es dort sitzt.</p>}
  </div>;
}

export function NaloxonEffectVisual() {
  const [stage, setStage] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const current = naloxonStages[stage];
  return <details className="med-effect-lab">
    <summary>Atmung im Verlauf <span>Naloxon</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Tippe die drei Phasen an. Was passiert am Rezeptor und mit der Atmung?</p>
      <div className="med-effect-choice med-effect-naloxon-stages" role="group" aria-label="Naloxon-Phase auswählen">
        {naloxonStages.map(({ button }, index) => <button key={button} type="button" aria-pressed={stage === index} onClick={() => setStage(index)}>{index + 1} · {button}</button>)}
      </div>
      <div className="med-effect-naloxon-visuals" aria-live="polite">
        <figure>
          <svg viewBox="0 0 300 94" role="img" aria-label={stage === 1 ? "Opioid löst sich. Naloxon besetzt den freien μ-Opioidrezeptor." : stage === 2 ? "Noch wirksames Opioid kann erneut am μ-Opioidrezeptor binden." : "Opioid besetzt den μ-Opioidrezeptor"}>
            <path d="M12 55h111m54 0h111M12 67h104m68 0h104" stroke="#a9c5be" strokeWidth="3" />
            <path d="M122 44v29q0 11 11 11h34q11 0 11-11V44h-12v20h-32V44Z" fill="#397c73" />
            {stage === 1 ? <>
              <circle className="med-effect-receptor-opioid" cx="54" cy="19" r="11" fill="#f2ae91" stroke="#95492e" strokeWidth="2"/>
              <path className="med-effect-receptor-naloxon" d="M150 40l11 11-11 11-11-11Z" fill="#8abdf0" stroke="#235891" strokeWidth="2"/>
            </> : stage === 2 ? <>
              <circle className="med-effect-receptor-opioid-returns" cx="150" cy="51" r="11" fill="#f2ae91" stroke="#95492e" strokeWidth="2"/>
              <path className="med-effect-receptor-naloxon-leaves" d="M246 8l11 11-11 11-11-11Z" fill="#8abdf0" stroke="#235891" strokeWidth="2"/>
            </> : <circle cx="150" cy="51" r="11" fill="#f2ae91" stroke="#95492e" strokeWidth="2"/>}
          </svg>
          <figcaption>{stage === 1 ? "Opioid löst sich → Naloxon bindet" : stage === 2 ? "Opioid kann erneut am μ-Opioidrezeptor binden" : "Opioid bindet am μ-Opioidrezeptor"}</figcaption>
          {stage > 0 && <p>● Opioid (orange) · ◆ Naloxon (blau)</p>}
        </figure>
        {stage > 0 && <NaloxonSeatModel wearingOff={stage === 2} />}
        <figure>
          <svg viewBox="0 0 300 94" role="img" aria-label={`Schematische Atemkurve: ${current.breathing}`}>
            <path d="M12 72H288" stroke="#a9c5be" strokeWidth="2" strokeDasharray="4 5" />
            <path d={current.curve} fill="none" stroke="#276c62" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <figcaption>{current.breathing}</figcaption>
        </figure>
        <p>{current.explanation}</p>
      </div>
      <div className="med-effect-check">
        <p><strong>Prüfungsfrage:</strong> Warum auch nach erster Besserung weiter überwachen?</p>
        <div className="med-effect-choice" role="group" aria-label="Antwort auswählen">
          <button type="button" aria-pressed={answer === true} onClick={() => setAnswer(true)}>Das Opioid kann länger wirken</button>
          <button type="button" aria-pressed={answer === false} onClick={() => setAnswer(false)}>Das Opioid ist bereits abgebaut</button>
        </div>
        <div aria-live="polite">{answer !== null && <p className="med-effect-feedback">{answer ? "Richtig. Naloxon blockiert die Wirkung am Rezeptor, baut das Opioid aber nicht ab. Die Atemdepression kann zurückkehren." : "Noch nicht. Eine bessere Atmung bedeutet nicht, dass das Opioid schon abgebaut ist."}</p>}</div>
      </div>
      <small>Lernmodell · keine Messkurve, Zeitangaben oder Dosierungen. <a href="https://www.ema.europa.eu/en/documents/product-information/nyxoid-epar-product-information_en.pdf#page=3">EMA: Fachinformation zu Naloxon</a></small>
    </div>
  </details>;
}

const nifedipinSteps = [
  { button: "Calciumkanal", title: "Weniger Calcium strömt ein", text: "Nifedipin blockiert L-Typ-Calciumkanäle in der glatten Gefäßmuskulatur." },
  { button: "Gefäß und Druck", title: "Gefäß wird weiter · Blutdruck sinkt", text: "Die Gefäßmuskulatur entspannt sich. Vor allem Arteriolen werden weiter; der Gefäßwiderstand sinkt." },
  { button: "Gegenreaktion", title: "Der Puls kann steigen", text: "Bei raschem Druckabfall kann der Baroreflex den Sympathikus aktivieren. Das Herz schlägt schneller: Reflextachykardie. Das ist eine Gegenreaktion, keine direkte Anregung des Herzens durch Nifedipin." },
] as const;

export function NifedipinEffectVisual() {
  const [step, setStep] = useState(0);
  const current = nifedipinSteps[step];
  return <details className="med-effect-lab">
    <summary>Wirkung ausprobieren <span>Nifedipin</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Tippe die drei Schritte an: vom Calciumkanal bis zur möglichen Gegenreaktion.</p>
      <div className="med-effect-choice med-effect-naloxon-stages" role="group" aria-label="Nifedipin-Wirkungsschritt auswählen">
        {nifedipinSteps.map(({ button }, index) => <button key={button} type="button" aria-pressed={step === index} onClick={() => setStep(index)}>{index + 1} · {button}</button>)}
      </div>
      <div className="med-effect-naloxon-visuals" aria-live="polite">
        <figure>
          <svg viewBox="0 0 300 88" role="img" aria-label={current.title}>
            {step === 0 ? <>
              <path d="M22 48h98m60 0h98M22 62h98m60 0h98" stroke="#a9c5be" strokeWidth="4"/>
              <path d="M120 43v25m60-25v25" stroke="#397c73" strokeWidth="8" strokeLinecap="round"/>
              <g className="med-effect-nifedipin-calcium" fill="#376a99"><circle cx="137" cy="20" r="6"/><circle cx="150" cy="10" r="6"/><circle cx="163" cy="20" r="6"/></g>
              <path d="M137 43l26 24m0-24-26 24" stroke="#a34549" strokeWidth="5" strokeLinecap="round"/>
            </> : step === 1 ? <>
              <rect x="20" y="12" width="260" height="64" rx="29" fill="#f4c8cb" stroke="#984c62" strokeWidth="2.5"/>
              <rect className="med-effect-nifedipin-vessel" x="30" y="19" width="240" height="50" rx="23" fill="#fff5f5"/>
              <path d="M55 44h180m-11-7 11 7-11 7" fill="none" stroke="#984c62" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </> : <>
              <path className="med-effect-nifedipin-heart" d="M150 76c-8-8-45-24-45-47 0-22 28-29 45-9 17-20 45-13 45 9 0 23-37 39-45 47Z" fill="#fac5bd" stroke="#a34549" strokeWidth="2.5"/>
              <path d="M55 44h68l9-10 9 21 9-30 9 19h85" fill="none" stroke="#80323f" strokeWidth="3" strokeLinejoin="round"/>
            </>}
          </svg>
          <figcaption>{current.title}</figcaption>
        </figure>
        <p>{current.text}</p>
      </div>
      <small>Lernmodell · keine Messwerte, Zeitangaben oder Therapieempfehlung. <a href="https://imedikament.de/adalat-5mg/fachinformation?doc=0">Fachinformation Nifedipin</a></small>
    </div>
  </details>;
}

export type NeuralDrug = "midazolam" | "morphin";

const neuralDrugs = {
  midazolam: {
    name: "Midazolam",
    prompt: "Vergleiche, wie die Nervenzelle mit und ohne Midazolam auf GABA reagiert.",
    control: "GABA allein",
    base: "GABA (Gamma-Aminobuttersäure) öffnet den Chloridkanal am GABA-A-Rezeptor und hemmt die Nervenzelle.",
    effect: "Midazolam bindet an einer zweiten Stelle. Als Reaktion auf GABA öffnet der Kanal häufiger. Die Nervenzelle wird stärker gehemmt.",
    result: "Stärkere Hemmung: beruhigend, sedierend und krampflösend.",
    question: "Öffnet Midazolam den Kanal in diesem Lernmodell ohne GABA?",
    options: ["Ja, es ersetzt GABA.", "Nein, es verstärkt die GABA-Wirkung."],
    reason: "Midazolam verstärkt das vorhandene GABA-Signal am GABA-A-Rezeptor.",
    source: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/209566s003lbl.pdf#page=13",
  },
  morphin: {
    name: "Morphin",
    prompt: "Vergleiche die Übertragung eines Schmerzsignals mit und ohne Morphin.",
    control: "Ohne Morphin",
    base: "Die erste Nervenzelle gibt Botenstoffe ab. Die nächste Nervenzelle leitet das Schmerzsignal weiter.",
    effect: "Morphin aktiviert μ-Opioidrezeptoren. An der gezeigten Synapse werden weniger erregende Botenstoffe freigesetzt; das Schmerzsignal wird schwächer weitergegeben.",
    result: "Schmerz wird gedämpft, die Ursache bleibt bestehen.",
    question: "Aktiviert oder blockiert Morphin den μ-Opioidrezeptor?",
    options: ["Es blockiert den Rezeptor.", "Es aktiviert den Rezeptor."],
    reason: "Morphin aktiviert den μ-Opioidrezeptor. Naloxon besetzt ihn dagegen, ohne ihn zu aktivieren.",
    source: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/204223s028lbl.pdf#page=44",
  },
} as const;

export function NeuralEffectVisual({ drug }: { drug: NeuralDrug }) {
  const [active, setActive] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const isMidazolam = drug === "midazolam";
  const info = neuralDrugs[drug];
  return <details className="med-effect-lab">
    <summary>Wirkung ausprobieren <span>{info.name}</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">{info.prompt}</p>
      <div className="med-effect-choice" role="group" aria-label="Wirkung vergleichen">
        <button type="button" aria-pressed={!active} onClick={() => setActive(false)}>{info.control}</button>
        <button type="button" aria-pressed={active} onClick={() => setActive(true)}>Mit {info.name}</button>
      </div>
      <div className="med-effect-naloxon-visuals" aria-live="polite">
        <figure>
          <svg key={String(active)} viewBox="0 0 300 108" role="img" aria-label={isMidazolam
            ? active ? "GABA und Midazolam am Rezeptor; Chloridkanal öffnet häufiger" : "Nur GABA am Rezeptor; der Chloridkanal öffnet als Reaktion auf GABA"
            : active ? "Morphin aktiviert den μ-Rezeptor; weniger Botenstoffe erreichen die Folgezelle" : "Botenstoffe übertragen das Schmerzsignal an die Folgezelle"}>
            {isMidazolam ? <>
              <path d="M20 52h97m66 0h97M20 67h97m66 0h97" stroke="#a9c5be" strokeWidth="4"/>
              <path d="M118 46v28m64-28v28" stroke="#397c73" strokeWidth="13" strokeLinecap="round"/>
              <circle cx="117" cy="33" r="8" fill="#e2aa5b" stroke="#83561f" strokeWidth="2"/>
              <text x="84" y="24" fill="#28484e" fontSize="13">GABA</text>
              {active && <><path d="M181 24l9 9-9 9-9-9Z" fill="#84b4e4" stroke="#235891" strokeWidth="2"/><text x="197" y="28" fill="#28484e" fontSize="13">Midazolam</text></>}
              <path d="M150 31v58m-5-7 5 7 5-7" fill="none" stroke="#789995" strokeWidth="2"/>
              {(active ? [0, .38, .76] : [0]).map((delay) => <text key={delay} className={active ? "med-effect-chloride-stream" : "med-effect-neural-particle"} style={{ animationDelay: `${delay}s`, animationPlayState: paused ? "paused" : "running" }} x="150" y="29" textAnchor="middle" fill="#235891" fontSize="13" fontWeight="700">Cl⁻</text>)}
            </> : <>
              <path d="M28 20h103q31 0 31 27H28Z" fill="#d2e7e1" stroke="#397c73" strokeWidth="2"/>
              <path d="M28 86h244v14H28Z" fill="#d2e7e1" stroke="#397c73" strokeWidth="2"/>
              <path d="M74 24v12h17V24" fill="none" stroke="#397c73" strokeWidth="4"/>
              {active && <><circle cx="82" cy="25" r="6" fill="#f2ae91" stroke="#95492e" strokeWidth="2"/><text x="99" y="35" fill="#28484e" fontSize="13">μ-Rezeptor</text></>}
              {(active ? [90, 130] : [48, 73, 100, 126, 151]).map((x, index) => <circle key={x} className="med-effect-neural-particle" style={{ animationDelay: `${index * 0.1}s`, "--neural-travel": "26px" } as CSSProperties} cx={x} cy="50" r="4" fill="#95492e"/>)}
              <path d={active ? "M169 76h22m10 0h24m-7-6 7 6-7 6" : "M169 76h96m-7-6 7 6-7 6"} fill="none" stroke="#397c73" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </>}
          </svg>
          <figcaption>{active ? info.result : info.control}</figcaption>
        </figure>
        <p>{active ? info.effect : info.base}</p>
      </div>
      {isMidazolam && active && <button className="med-effect-reset" type="button" onClick={() => setPaused(!paused)}>{paused ? "Animation fortsetzen" : "Animation pausieren"}</button>}
      <p><strong>Wichtig:</strong> Atemdepression ist möglich. Bei der Kombination von Benzodiazepinen und Opioiden steigt das Risiko.</p>
      <div className="med-effect-check">
        <p><strong>Prüfungsfrage:</strong> {info.question}</p>
        <div className="med-effect-choice" role="group" aria-label="Antwort auswählen">
          {info.options.map((option, index) => <button key={option} type="button" aria-pressed={answer === index} onClick={() => setAnswer(index)}>{option}</button>)}
        </div>
        <div aria-live="polite">{answer !== null && <p className="med-effect-feedback">{answer === 1 ? "Richtig. " : "Nicht ganz. "}{info.reason}</p>}</div>
      </div>
      <small>Lernmodell · keine Messwerte oder Dosierungen. <a href={info.source}>Fachinformation {info.name}</a></small>
    </div>
  </details>;
}

const furosemidSteps = [
  { title: "Salz wird rückresorbiert", text: "NKCC2 bringt 1 Natrium-, 1 Kalium- und 2 Chloridionen aus dem Tubulus in die Zelle." },
  { title: "Furosemid blockiert NKCC2", text: "Weniger Salz wird aus dem Tubulus zurückgeholt. Mehr Salz bleibt in der Flüssigkeit, die weiter Richtung Urin fließt." },
  { title: "Mehr Salz und Wasser im Urin", text: "Das Nierenmark baut einen schwächeren Salzgradienten auf. In den späteren Abschnitten kann weniger Wasser zurückgewonnen werden. Die Urinmenge steigt." },
] as const;

export function FurosemidEffectVisual() {
  const [step, setStep] = useState(0);
  const [replay, setReplay] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const current = furosemidSteps[step];
  return <details className="med-effect-lab">
    <summary>Wirkung ausprobieren <span>Furosemid</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Verfolge den Weg vom Salztransporter in der Henle-Schleife bis zum Urin.</p>
      <div className="med-effect-choice med-effect-naloxon-stages" role="group" aria-label="Furosemid-Wirkungsschritt auswählen">
        {["Ohne Furosemid", "Mit Furosemid", "Folge für den Urin"].map((label, index) => <button key={label} type="button" aria-pressed={step === index} onClick={() => { setStep(index); setReplay(n => n + 1); }}>{index + 1} · {label}</button>)}
      </div>
      <figure className="med-effect-furosemid-overview">
        <svg viewBox="0 0 310 116" role="img" aria-label="Henle-Schleife mit markiertem dickem aufsteigendem Schenkel und anschließendem Sammelrohr">
          <path d="M37 20v56a28 28 0 0 0 56 0V22h32q14 0 14 14t14 14h62" fill="none" stroke="#adcec5" strokeWidth="10" strokeLinecap="round"/>
          <path d="M93 70V24" fill="none" stroke="#26756a" strokeWidth="10" strokeLinecap="round"/>
          <path d="M85 49l8-8 8 8" fill="none" stroke="#fff" strokeWidth="2"/>
          <path d="M218 29v70m-7-8 7 8 7-8" fill="none" stroke={step === 2 ? "#3379a7" : "#6f9e94"} strokeWidth={step === 2 ? 6 : 4} strokeLinecap="round" strokeLinejoin="round"/>
          <text x="105" y="15" fontSize="12" fontWeight="700" fill="#21474b">Dicker aufsteigender Schenkel</text>
          <text x="228" y="56" fontSize="12" fill="#21474b">Sammelrohr</text>
          <text x="232" y="102" fontSize="12" fill="#21474b">Urin</text>
        </svg>
      </figure>
      <div className="med-effect-naloxon-visuals" aria-live="polite">
        <figure>
            <svg key={`${step}-${replay}`} viewBox="0 0 310 132" role="img" aria-label={current.title}>
            {step < 2 ? <>
              <rect x="4" y="4" width="147" height="116" rx="12" fill="#eaf4fb"/>
              <rect x="155" y="4" width="151" height="116" rx="12" fill="#e4f2e9"/>
              <text x="18" y="25" fill="#21474b" fontSize="14" fontWeight="700">Tubulus</text>
              <text x="246" y="25" fill="#21474b" fontSize="14" fontWeight="700">Zelle</text>
              <path d="M153 9v34m0 43v28" stroke="#5d998e" strokeWidth="4"/>
              <rect x="125" y="45" width="56" height="39" rx="8" fill="#28665d"/>
              <text x="153" y="69" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="750">NKCC2</text>
              <g className={step === 0 ? "med-effect-furosemid-cross" : "med-effect-furosemid-stay"} fill="#204e77" fontSize="13" fontWeight="750">
                <text x="42" y="58">Na⁺</text><text x="77" y="58">K⁺</text><text x="46" y="79">Cl⁻</text><text x="80" y="79">Cl⁻</text>
              </g>
              {step === 1 && <g className="med-effect-furosemid-block">
                <path d="M129 43l48 43m0-43-48 43" stroke="#fff" strokeWidth="7" strokeLinecap="round"/>
                <path d="M129 43l48 43m0-43-48 43" stroke="#a34549" strokeWidth="4" strokeLinecap="round"/>
                <text x="153" y="108" textAnchor="middle" fill="#8d3035" fontSize="13" fontWeight="800">blockiert</text>
              </g>}
            </> : <>
              <path d="M122 9v86m66-86v86" fill="none" stroke="#9bc5bc" strokeWidth="5" strokeLinecap="round"/>
              <path d="M155 72v31m-8-8 8 8 8-8" fill="none" stroke="#3379a7" strokeWidth="3" strokeLinecap="round"/>
              <g className="med-effect-furosemid-urine" fill="#235891" fontSize="13" fontWeight="750"><text x="132" y="27">H₂O</text><text x="159" y="45">NaCl</text><text x="130" y="64">H₂O</text></g>
              <text x="203" y="103" fill="#21474b" fontSize="13" fontWeight="750">mehr Urin</text>
            </>}
          </svg>
          <figcaption>{current.title}</figcaption>
        </figure>
        <p>{current.text}</p>
      </div>
      <button className="med-effect-reset" type="button" onClick={() => setReplay(n => n + 1)}>Animation wiederholen</button>
      <div className="med-effect-check">
        <p><strong>Prüfungsfrage:</strong> Wo blockiert Furosemid den Salztransport?</p>
        <div className="med-effect-choice" role="group" aria-label="Antwort auswählen">
          <button type="button" aria-pressed={answer === true} onClick={() => setAnswer(true)}>Im dicken aufsteigenden Schenkel</button>
          <button type="button" aria-pressed={answer === false} onClick={() => setAnswer(false)}>Direkt im Sammelrohr</button>
        </div>
        <div aria-live="polite">{answer !== null && <p className="med-effect-feedback">{answer ? "Richtig. Furosemid blockiert NKCC2 in der Henle-Schleife. Die stärkere Wasserausscheidung ist eine Folge davon." : "Noch nicht. Im Sammelrohr zeigt sich eine Folge. Die Blockade sitzt weiter oben an NKCC2."}</p>}</div>
      </div>
      <small>Die Bewegung wiederholt sich zur Veranschaulichung. Keine Mengen oder Zeitangaben. <a href="https://www.ncbi.nlm.nih.gov/sites/books/NBK557838/">Quelle zum Wirkmechanismus</a></small>
    </div>
  </details>;
}

export function AmiodaronEffectVisual() {
  const [slowed, setSlowed] = useState(false);
  const [run, setRun] = useState(0);
  return <details className="med-effect-lab">
    <summary>Wirkung ausprobieren <span>Amiodaron</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Vergleiche, wie schnell der elektrische Impuls weiterläuft.</p>
      <div className="med-effect-choice" role="group" aria-label="Kreisende Erregung vergleichen">
        <button type="button" aria-pressed={!slowed} onClick={() => { setSlowed(false); setRun(n => n + 1); }}>Ohne Amiodaron</button>
        <button type="button" aria-pressed={slowed} onClick={() => { setSlowed(true); setRun(n => n + 1); }}>Mit Amiodaron</button>
      </div>
      <div className="med-effect-naloxon-visuals" aria-live="polite">
        <figure>
          <svg key={run} viewBox="0 0 280 118" role="img" aria-label={slowed ? "Der Impuls läuft im markierten Abschnitt langsamer und danach weiter." : "Der Impuls bewegt sich gleichmäßig im Kreis."}>
            <path d="M92 59a48 38 0 1 1 96 0a48 38 0 1 1-96 0Z" fill="#eef5f2" stroke="#54877e" strokeWidth="5"/>
            <path d="M134 17l9 4-9 5m12 67-9 4 9 5" fill="none" stroke="#28665d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            {slowed && <><path d="M180 39q8 8 8 20t-8 20" fill="none" stroke="#a34549" strokeWidth="7" strokeLinecap="round"/><text x="202" y="58" fill="#80323f" fontSize="12" fontWeight="750">langsamer</text></>}
            <circle className={slowed ? "med-effect-reentry-slow" : "med-effect-reentry-loop"} cx="0" cy="0" r="7" fill="#e69b4c" stroke="#875217" strokeWidth="2"/>
          </svg>
          <figcaption>{slowed ? "Der Impuls läuft langsamer weiter" : "Der Impuls läuft gleichmäßig"}</figcaption>
        </figure>
        <p>{slowed ? "Amiodaron kann die elektrische Überleitung bremsen, bei akuter i.v.-Gabe besonders am AV-Knoten." : "Der orange Punkt steht für einen elektrischen Impuls. Ohne Bremswirkung läuft er im Modell gleichmäßig weiter."}</p>
      </div>
      <p><strong>Merksatz:</strong> Amiodaron kann die Überleitung verlangsamen. Davon zu unterscheiden ist die verlängerte Refraktärzeit: Das Gewebe braucht länger, bis es erneut erregbar ist.</p>
      <small>Vereinfachtes Lernmodell der Überleitung, kein EKG. <a href="https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a61c9857-4cc1-431d-a8ad-6bcaf4834006">Fachinformation Amiodaron</a></small>
    </div>
  </details>;
}

const adrenalinEffects = [
  { receptor: "α₁", organ: "Gefäße", title: "Gefäß wird enger", effect: "Die Gefäßmuskulatur zieht sich zusammen. Der Gefäßwiderstand steigt; das stützt den Blutdruck." },
  { receptor: "β₁", organ: "Herz", title: "Herz schlägt schneller und kräftiger", effect: "Die Herzfrequenz und die Kontraktionskraft nehmen zu: positiv chronotrop und positiv inotrop." },
  { receptor: "β₂", organ: "Bronchien", title: "Bronchus wird weiter", effect: "Die Bronchialmuskulatur entspannt sich. Der Atemweg wird weiter und die Luft kann leichter strömen." },
] as const;

export function AdrenalinEffectVisual() {
  const [selected, setSelected] = useState(0);
  const [run, setRun] = useState(0);
  const current = adrenalinEffects[selected];
  return <details className="med-effect-lab">
    <summary>Wirkung ausprobieren <span>Adrenalin</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">Tippe einen Rezeptor an und beobachte die Wirkung am Organ.</p>
      <div className="med-effect-choice med-effect-naloxon-stages med-effect-adrenalin-buttons" role="group" aria-label="Adrenalin-Rezeptor auswählen">
        {adrenalinEffects.map(({ receptor, organ }, index) => <button key={receptor} type="button" aria-pressed={selected === index} onClick={() => { setSelected(index); setRun(n => n + 1); }}><strong>{receptor}</strong><span>{organ}</span></button>)}
      </div>
      <div className="med-effect-naloxon-visuals med-effect-adrenalin" aria-live="polite">
        <figure>
          <svg key={run} viewBox="0 0 280 126" role="img" aria-label={current.title}>
            {selected === 0 ? <>
              <rect x="28" y="24" width="224" height="70" rx="33" fill="#f3c5cf" stroke="#984c62" strokeWidth="2.5"/>
              <rect className="med-effect-adrenalin-vessel" x="37" y="30" width="206" height="58" rx="25" fill="#fff3f4"/>
              <path d="M64 59h152m-11-7 11 7-11 7" fill="none" stroke="#984c62" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </> : selected === 1 ? <>
              <path className="med-effect-adrenalin-heart" d="M140 107c-9-9-53-26-53-57 0-23 32-31 53-8 21-23 53-15 53 8 0 31-44 48-53 57Z" fill="#fac5bd" stroke="#a34549" strokeWidth="3" />
              <path d="M36 66h73l11-12 9 24 11-35 12 23h89" fill="none" stroke="#80323f" strokeWidth="3" strokeLinejoin="round"/>
            </> : <>
              <circle cx="140" cy="61" r="51" fill="#d69186" stroke="#905a53" strokeWidth="2.5"/>
              <circle className="med-effect-adrenalin-bronchus" cx="140" cy="61" r="41" fill="#fffdf8" stroke="#8c5b54" strokeWidth="2"/>
              <path d="M140 44v34m-6-28 6-6 6 6m-12 22 6 6 6-6" fill="none" stroke="#28665d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </>}
          </svg>
          <figcaption>{current.receptor} · {current.title}</figcaption>
        </figure>
        <p>{current.effect}</p>
      </div>
      <p><strong>Merksatz:</strong> α₁ macht Gefäße enger · β₁ macht das Herz schneller und kräftiger · β₂ macht Bronchien weiter.</p>
      <small>Lernmodell · zeigt ausgewählte Rezeptorwirkungen einzeln. Im Körper wirken sie gleichzeitig. <a href="https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/205029Orig1s012lbl.pdf#page=12">Fachinformation Adrenalin</a></small>
    </div>
  </details>;
}

export type SignalDrug = "esketamin" | "dimenhydrinat";

const signalDrugs = {
  esketamin: {
    name: "Ketanest S", receptor: "NMDA", input: "Schmerzreiz", output: "Nervenzelle",
    prompt: "Vergleiche, wie stark ein Schmerzsignal über den NMDA-Rezeptor weitergegeben wird.",
    baseline: "Glutamat aktiviert NMDA-Rezeptoren. Das erregende Signal wird weitergegeben.",
    effect: "Esketamin blockiert den NMDA-Kanal. Die erregende Signalübertragung wird gedämpft – der Schmerz lässt nach, die Ursache bleibt.",
    takeaway: "Esketamin dämpft Schmerz über den NMDA-Rezeptor, nicht über den μ-Opioidrezeptor wie Morphin.",
    question: "Welchen Rezeptor blockiert Esketamin vor allem für seine schmerzlindernde Wirkung?",
    options: ["NMDA-Rezeptor", "μ-Opioidrezeptor"],
    feedback: "Esketamin blockiert den NMDA-Rezeptor. Morphin aktiviert dagegen den μ-Opioidrezeptor.",
    source: "https://www.fachinfo.de/fi/detail/1435/Ketanest-R-S",
  },
  dimenhydrinat: {
    name: "Vomex A", receptor: "H₁", input: "Innenohr", output: "Brechzentrum",
    prompt: "Das Innenohr meldet Bewegung. Tippe auf „Mit Vomex A“ und schau, wo das Signal schwächer wird.",
    baseline: "Das Gleichgewichtsorgan im Innenohr meldet Bewegung ans Gehirn. Bei Reisekrankheit können widersprüchliche Sinneseindrücke die Hirnstamm-Netzwerke anregen, die Übelkeit und Erbrechen auslösen.",
    effect: "Das Innenohr meldet Bewegung weiterhin. Dimenhydrinat dämpft die Verarbeitung des Signals im Gehirn, unter anderem über H₁-Blockade und anticholinerge Effekte. Dadurch wird der Brechreiz schwächer.",
    takeaway: "Innenohr = Reizquelle. Gehirn = Wirkort. „Brechzentrum“ ist der Sammelbegriff für Netzwerke im Hirnstamm, die Erbrechen steuern.",
    question: "Wo dämpft Vomex die Verarbeitung des Bewegungssignals?",
    options: ["Im Gehirn (zentral)", "Direkt im Innenohr"],
    feedback: "Das Innenohr sendet weiter Signale. Gedämpft wird die Verarbeitung im Gehirn, nicht die Bewegungserkennung im Innenohr.",
    source: "https://www.fachinfo.de/fi/detail/025318/vomex-a-i-v-injektionsloesung",
  },
} as const;

export function DrugSignalVisual({ drug }: { drug: SignalDrug }) {
  const [active, setActive] = useState(false);
  const [run, setRun] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const info = signalDrugs[drug];
  const esketamin = drug === "esketamin";
  const choose = (next: boolean) => { setActive(next); setRun(n => n + 1); };
  return <details className="med-effect-lab">
    <summary>Wirkung ausprobieren <span>{info.name}</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">{info.prompt}</p>
      <div className="med-effect-choice" role="group" aria-label="Wirkung vergleichen">
        <button type="button" aria-pressed={!active} onClick={() => choose(false)}>Ohne {info.name}</button>
        <button type="button" aria-pressed={active} onClick={() => choose(true)}>Mit {info.name}</button>
      </div>
      <div className="med-effect-naloxon-visuals" aria-live="polite">
        <figure>
          <svg key={run} viewBox="0 0 310 125" role="img" aria-label={esketamin ? `${info.input} über ${info.receptor} zur Station ${info.output}: ${active ? "Signal gedämpft" : "Signal wird weitergeleitet"}` : `Das Innenohr sendet Bewegungssignale. Im Hirnstamm wird das Signal ${active ? "gedämpft" : "weitergeleitet"}.`}>
            {!esketamin && <>
              <rect x="109" y="8" width="197" height="111" rx="10" fill="#eaf4f1" stroke="#8db7ac" strokeDasharray="4 3"/>
              <text x="207" y="26" textAnchor="middle" fill="#21474b" fontSize="12" fontWeight="800">Gehirn · Hirnstamm</text>
            </>}
            <path d="M56 59H121m68 0h63" fill="none" stroke="#90b4ad" strokeWidth="3" strokeDasharray="5 6"/>
            <circle cx="46" cy="59" r="20" fill="#f3d9bb" stroke="#9e6843" strokeWidth="2"/>
            {esketamin
              ? <path d="M48 43l-10 17h8l-3 15 13-21h-9l1-11Z" fill="#8b592f"/>
              : <path d="M41 69c0-6 6-7 6-11 0-5-7-5-7 0m-5-4c0-13 22-13 22 2 0 8-7 11-7 17" fill="none" stroke="#8b592f" strokeWidth="3" strokeLinecap="round"/>}
            <rect x="121" y="40" width="68" height="38" rx="8" fill={active ? "#fff0ed" : "#e0f0eb"} stroke={active ? "#a34549" : "#397c73"} strokeWidth="2"/>
            <text x="155" y="63" textAnchor="middle" fill="#21474b" fontSize="13" fontWeight="800">{info.receptor}</text>
            {active && <path d="M145 33h20" stroke="#a34549" strokeWidth="4" strokeLinecap="round"/>}
            <circle cx="262" cy="59" r="20" fill={active ? "#eef3f2" : "#d3eae3"} stroke="#397c73" strokeWidth="2"/>
            <path d={esketamin ? "M252 64l5-8 5 5 6-12 5 9" : "M253 65q-8-4-4-11 0-8 8-8 5-6 11 0 8-1 9 7 7 9-5 13h-7v6"} fill="none" stroke="#28665d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            {[0, 1, 2].map((i) => <circle key={i} className={active ? "med-effect-signal-attenuate" : "med-effect-signal-pass"} style={{ animationDelay: `${i * .18}s` }} cx="75" cy="59" r="4" fill="#bb691e"/>)}
            <text x="46" y="104" textAnchor="middle" fill="#21474b" fontSize="12" fontWeight="700">{info.input}</text>
            <text x="262" y="104" textAnchor="middle" fill="#21474b" fontSize="12" fontWeight="700">{info.output}</text>
          </svg>
          <figcaption>{active ? "Das Signal kommt schwächer an" : "Der Reiz wird weitergeleitet"}</figcaption>
        </figure>
        <p>{active ? info.effect : info.baseline}</p>
      </div>
      <p><strong>Merke:</strong> {info.takeaway}</p>
      <div className="med-effect-check">
        <p><strong>Prüfungsfrage:</strong> {info.question}</p>
        <div className="med-effect-choice" role="group" aria-label="Antwort auswählen">
          {info.options.map((option, index) => <button key={option} type="button" aria-pressed={answer === index} onClick={() => setAnswer(index)}>{option}</button>)}
        </div>
        <div aria-live="polite">{answer !== null && <p className="med-effect-feedback">{answer === 0 ? "Richtig. " : "Nicht ganz. "}{info.feedback}</p>}</div>
      </div>
      <small>Vereinfachtes Lernmodell ohne Dosis- oder Zeitangaben. <a href={info.source}>Fachinformation {info.name}</a></small>
    </div>
  </details>;
}

export type ComparisonDrug = "ass" | "buscopan" | "histakut" | "nitro" | "metamizol" | "prednisolon" | "partusisten" | "heparin";

const comparisonDrugs = {
  ass: {
    name: "ASS", prompt: "Schau, wie sich Blutplättchen an einer Gefäßverletzung zusammenlagern.",
    before: "Thromboxan A₂ verstärkt das Zusammenlagern der Blutplättchen.", after: "ASS hemmt die COX‑1 der Plättchen irreversibel. Sie bilden weniger Thromboxan A₂ und lagern sich weniger stark zusammen.",
    beforeTitle: "Plättchen lagern sich zusammen", afterTitle: "Plättchen lagern sich weniger stark zusammen",
    takeaway: "ASS hemmt die Plättchenaggregation. Es löst kein bestehendes Gerinnsel auf.",
    question: "Was zeigt die Wirkung von ASS?", right: "Weniger neue Plättchenaggregation", wrong: "Auflösen eines vorhandenen Gerinnsels",
    source: "https://medikamente.basg.gv.at/documents/1-19830__DOTC_FACH_INFO.pdf#page=11",
  },
  buscopan: {
    name: "Buscopan", prompt: "Vergleiche einen krampfartig verengten Hohlorgan-Abschnitt mit und ohne Buscopan.",
    before: "Acetylcholin kann über muskarinische Rezeptoren glatte Muskulatur zusammenziehen lassen.",
    after: "Butylscopolamin hemmt die muskarinische Signalübertragung. Die glatte Muskulatur entspannt sich; der Krampf lässt nach.",
    beforeTitle: "Glatte Muskulatur zieht sich zusammen", afterTitle: "Glatte Muskulatur entspannt sich",
    takeaway: "Buscopan löst den Krampf, beseitigt aber beispielsweise keinen Gallenstein.",
    question: "Wo setzt Buscopan im Modell an?", right: "Am muskarinischen Signal", wrong: "Am μ-Opioidrezeptor",
    source: "https://mein.sanofi.de/.rest/api/gsa/v1/pdf/VV-LBL-0289934_8201596_1_0.pdf?dataURL=%2Fresources%2FSPC%2F0900972f803324b6%2Fdata",
  },
  histakut: {
    name: "Histakut", prompt: "Sieh, wie Histamin ein Gefäß durchlässiger macht und was sich mit Dimetinden ändert.",
    before: "Histamin aktiviert H₁-Rezeptoren. Kleine Gefäße werden durchlässiger; Flüssigkeit tritt ins Gewebe und kann eine Quaddel bilden.",
    after: "Dimetinden blockiert H₁-Rezeptoren. Die histaminbedingte Durchlässigkeit nimmt ab; Hautsymptome wie Quaddeln und Juckreiz können nachlassen.",
    beforeTitle: "Mehr Flüssigkeit tritt ins Gewebe", afterTitle: "Die histaminbedingte Gefäßreaktion wird gedämpft",
    takeaway: "Histakut kann Hautsymptome lindern. Bei Anaphylaxie ersetzt es Adrenalin nicht.",
    question: "Blockiert Histakut den Rezeptor, oder verhindert es die Freisetzung von Histamin?", right: "Es blockiert H₁-Rezeptoren", wrong: "Es stoppt die Histaminfreisetzung",
    source: "https://www.fachinfo.de/fi/detail/22002/Histakut-Dimetindenmaleat-1-mg-ml-Injektionsloesung",
  },
  nitro: {
    name: "Nitro", prompt: "Vergleiche, wie die Weite der Vene den Blutrückstrom zum Herzen beeinflusst.",
    before: "Blut fließt über die Venen zurück zum Herzen. Die Füllung vor der Kontraktion trägt zur Vorlast bei.",
    after: "Glyceroltrinitrat wirkt über Stickstoffmonoxid (NO) und cGMP. Die Gefäßmuskulatur entspannt sich. Vor allem die Venen werden weiter und nehmen mehr Blut auf. Weniger Blut fließt zum Herzen zurück.",
    beforeTitle: "Blut fließt zum Herzen zurück", afterTitle: "Vene wird weiter · Rückstrom und Vorlast sinken",
    takeaway: "Weniger Vorlast entlastet das Herz und kann seinen Sauerstoffbedarf senken. Der Blutdruck kann dabei abfallen.",
    question: "Was passiert mit der Vorlast, wenn Nitro die Venen erweitert?", right: "Die Vorlast sinkt", wrong: "Die Vorlast steigt",
    source: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=de06a4da-ea70-441e-bba2-e40eb51a8c3a",
  },
  metamizol: {
    name: "Metamizol", prompt: "Vergleiche drei mögliche Effekte: auf Schmerz, Fieber und Krämpfe der glatten Muskulatur.",
    before: "Schmerz, Fieber und ein Krampf können einzeln auftreten. Das Schema stellt sie zum Lernen nebeneinander.",
    after: "Metamizol wirkt schmerzlindernd, fiebersenkend und krampflösend. Der genaue Wirkmechanismus ist nicht vollständig geklärt; die Animation zeigt deshalb nur die beobachtbaren Effekte.",
    beforeTitle: "Schmerz · Fieber · Krampf", afterTitle: "Schmerz nimmt ab · Fieber kann sinken · Krampf kann nachlassen",
    takeaway: "Metamizol ist ein Nichtopioidanalgetikum. Die Animation zeigt keine Behandlung der Ursache.",
    question: "Was zeigt die Grafik zu Metamizol?", right: "Drei mögliche Wirkungen auf Beschwerden", wrong: "Eine Blockade des μ-Opioidrezeptors",
    source: "https://www.fachinfo.de/fi/pdf/014709#page=4",
  },
  prednisolon: {
    name: "Prednisolon", prompt: "Vergleiche, wie viele Entzündungsbotenstoffe die Zelle mit und ohne Prednisolon bildet.",
    before: "Entzündungssignale regen die Zelle an, weitere Botenstoffe zu bilden.",
    after: "Prednisolon bindet in der Zelle an den Glukokortikoidrezeptor. Der Komplex beeinflusst im Zellkern, welche Gene abgelesen werden. Dadurch bildet die Zelle weniger entzündungsfördernde Botenstoffe.",
    beforeTitle: "Entzündungsbotenstoffe werden gebildet", afterTitle: "Genaktivität verändert · weniger Entzündungsbotenstoffe",
    takeaway: "Die Wirkung über den Zellkern braucht Zeit. Prednisolon erweitert die Bronchien nicht akut.",
    question: "Was zeigt die Animation?", right: "Gedämpfte Entzündung über veränderte Genaktivität", wrong: "Sofortige Erweiterung der Bronchien",
    source: "https://geneesmiddelentekort.nl/wp-content/uploads/2022/03/SPC-Solu-Decortin-poeder-en-oplossing-voor-injectie-of-infusie-Merck.pdf",
  },
  partusisten: {
    name: "Partusisten", prompt: "Vergleiche, wie stark sich die Gebärmuttermuskulatur mit und ohne Fenoterol zusammenzieht.",
    before: "Bei einer Wehe zieht sich die glatte Muskulatur der Gebärmutter zusammen. Die Höhe der Welle zeigt im Modell die Stärke der Kontraktion.",
    after: "Fenoterol aktiviert β₂-Rezeptoren an der Gebärmuttermuskulatur. Die Muskulatur entspannt sich; Wehen können dadurch vorübergehend schwächer werden.",
    beforeTitle: "Deutliche Kontraktion", afterTitle: "β₂-Rezeptor aktiviert · schwächere Kontraktion",
    takeaway: "Tokolyse bedeutet Wehenhemmung. Fenoterol entspannt dafür die Gebärmuttermuskulatur.",
    question: "Welcher Rezeptor vermittelt die gezeigte Wirkung?", right: "β₂-Rezeptor", wrong: "α₁-Rezeptor",
    source: "https://www.hikma.com/media/yjcd22cm/spcde-partusisten-intrapartal-200121.pdf",
  },
  heparin: {
    name: "Heparin", prompt: "Schau, was mit einem bestehenden Gerinnsel passiert und wie viel neues Fibrin hinzukommt.",
    before: "Faktor Xa trägt zur Bildung von Thrombin bei. Thrombin macht aus Fibrinogen Fibrin. Die neuen Fibrinfäden können das Gerinnsel vergrößern.",
    after: "Unfraktioniertes Heparin verstärkt Antithrombin. Dadurch werden Faktor Xa und Thrombin (IIa) stärker gehemmt. Es entsteht weniger neues Fibrin.",
    beforeTitle: "Gerinnsel kann durch neues Fibrin wachsen", afterTitle: "Weniger neues Fibrin · vorhandenes Netz bleibt",
    takeaway: "Heparin bremst die Gerinnung. Es löst bestehende Gerinnsel nicht auf.",
    question: "Was passiert mit dem vorhandenen Fibrinnetz?", right: "Heparin löst es nicht auf", wrong: "Heparin baut es wie ein Lysemittel ab",
    source: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7df6c90c-3b55-4bb6-8a72-6e6a4e7c",
  },
} as const;

function DrugComparisonDrawing({ drug, active, label }: { drug: ComparisonDrug; active: boolean; label: string }) {
  return <svg viewBox={drug === "buscopan" ? "0 0 310 133" : drug === "heparin" ? "0 0 310 181" : "0 0 310 152"} role="img" aria-label={label}>
    {drug === "ass" && <>
      <rect x="10" y="12" width="290" height="106" rx="24" fill="#fff1ee" stroke="#a44d57" strokeWidth="4"/>
      <path d="M30 33h250M30 99h100l13-10 13 10h124" fill="none" stroke="#a34549" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M128 98q17-13 31 0Z" fill="#bc7770"/>
      <text x="155" y="25" textAnchor="middle" fill="#733d3a" fontSize="12" fontWeight="750">Blutgefäß</text>
      {[[61, 43, 74, 38], [104, 35, 44, 37], [210, 41, -52, 33], [252, 63, -87, 17], [173, 31, -38, 27]].map(([x, y, dx, dy], index) => (
        <g key={x} className={active ? "med-effect-platelet-pass" : "med-effect-platelet-join"} style={{ "--platelet-x": `${dx}px`, "--platelet-y": `${dy}px`, animationDelay: `${index * .07}s` } as CSSProperties}>
          <ellipse cx={x} cy={y} rx="9" ry="5.5" fill="#df9b53" stroke="#945a2a" strokeWidth="1.5"/>
        </g>
      ))}
      <path d="M143 103v22" stroke="#a34549" strokeWidth="1.5" strokeDasharray="3 3"/>
      <text x="143" y="140" textAnchor="middle" fill="#733d3a" fontSize="13" fontWeight="750">Gefäßverletzung</text>
    </>}
    {drug === "buscopan" && <>
      <rect x="19" y="24" width="272" height="84" rx="35" fill="#dda89c" stroke="#905a53" strokeWidth="2.5"/>
      <rect className={active ? "med-effect-spasm-relax" : "med-effect-spasm-tighten"} x="31" y="34" width="248" height="64" rx="26" fill="#fff8ef"/>
      <path d="M58 66h194m-11-7 11 7-11 7" fill="none" stroke="#905a53" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <text x="155" y="127" textAnchor="middle" fill="#733d3a" fontSize="12" fontWeight="750">Glatte Muskulatur</text>
    </>}
    {drug === "histakut" && <>
      <rect x="10" y="12" width="290" height="128" rx="15" fill="#eaf4f1" stroke="#a4c7bd" strokeWidth="2"/>
      <rect x="20" y="23" width="270" height="58" rx="21" fill="#fbe0dc"/>
      <path d="M20 63V44q0-21 21-21h228q21 0 21 21v19" fill="none" stroke="#a34549" strokeWidth="4" strokeLinecap="round"/>
      <path d="M22 78h266" stroke="#a34549" strokeWidth="4" strokeDasharray={active ? undefined : "22 9"}/>
      <rect x="121" y="45" width="68" height="28" rx="7" fill={active ? "#f8ddd8" : "#cfe6df"} stroke={active ? "#a34549" : "#54877e"} strokeWidth="2"/>
      <text x="155" y="63" textAnchor="middle" fill="#21474b" fontSize="13" fontWeight="800">{active ? "H₁ blockiert" : "H₁ aktiv"}</text>
      {(active ? [222] : [50, 100, 222, 254]).map((x, index) => <path key={x} className={active ? "med-effect-leak-small" : "med-effect-leak-large"} style={{ animationDelay: `${index * .12}s` }} d={`M${x} 62q-6 7-6 11a6 6 0 0 0 12 0q0-4-6-11Z`} fill="#337eaf"/>)}
      <text x="155" y="39" textAnchor="middle" fill="#733d3a" fontSize="12" fontWeight="750">Blutgefäß</text>
      <text x="25" y="129" fill="#21474b" fontSize="12" fontWeight="750">Gewebe</text>
    </>}
    {drug === "nitro" && <>
      <rect x="14" y="21" width="181" height="75" rx="33" fill="#dbeaf8" stroke="#286292" strokeWidth="3" className={active ? "med-effect-nitro-vein" : "med-effect-nitro-vein-base"}/>
      <path d="M37 58h177m-8-7 8 7-8 7" fill="none" stroke="#376c94" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      {(active ? [0] : [0,1,2]).map(i => <circle key={i} cx="66" cy="58" r="5" className="med-effect-nitro-return" style={{ animationDelay: `${i * .24}s` }} fill="#286292"/>)}
      {active && <g fill="#286292"><circle cx="65" cy="40" r="4"/><circle cx="102" cy="78" r="4"/><circle cx="144" cy="40" r="4"/><circle cx="165" cy="77" r="4"/></g>}
      <path d="M253 89c-6-6-33-19-33-37 0-17 20-21 33-7 13-14 33-10 33 7 0 18-27 31-33 37Z" fill="#fac5bd" stroke="#a34549" strokeWidth="2.5"/>
      <text x="104" y="120" textAnchor="middle" fill="#21474b" fontSize="13" fontWeight="750">Vene</text>
      <text x="253" y="120" textAnchor="middle" fill="#21474b" fontSize="13" fontWeight="750">Herz</text>
    </>}
    {drug === "metamizol" && <>
      {[55,155,255].map((x, i) => <rect key={x} x={x-43} y="14" width="86" height="98" rx="12" fill={i === 1 ? "#fff3e8" : "#edf5f2"} stroke="#adcac1"/>)}
      <path d="M59 37 40 65h13l-4 18 21-27H57Z" fill="#b07c20" className={active ? "med-effect-metamizol-pain" : undefined}/>
      <path d="M153 75V34a3 3 0 0 1 6 0v41a11 11 0 1 1-6 0Z" fill="#fff" stroke="#a34549" strokeWidth="2"/>
      <path d="M156 39v41" stroke="#a34549" strokeWidth="4" strokeLinecap="round" className={active ? "med-effect-metamizol-fever" : undefined}/>
      <circle cx="156" cy="84" r="7" fill="#a34549"/>
      <rect x="222" y="48" width="66" height="33" rx="15" fill="#dda89c" stroke="#905a53" strokeWidth="2"/>
      <rect x="226" y="53" width="58" height="23" rx="10" fill="#fff8ef" className={active ? "med-effect-spasm-relax" : "med-effect-metamizol-constricted"}/>
      <text x="55" y="104" textAnchor="middle" fill="#21474b" fontSize="12" fontWeight="750">Schmerz</text>
      <text x="155" y="104" textAnchor="middle" fill="#21474b" fontSize="12" fontWeight="750">Fieber</text>
      <text x="255" y="104" textAnchor="middle" fill="#21474b" fontSize="12" fontWeight="750">Krampf</text>
    </>}
    {drug === "prednisolon" && <>
      <rect x="10" y="16" width="290" height="120" rx="26" fill="#edf5f2" stroke="#8ab6ac" strokeWidth="2"/>
      <ellipse cx="148" cy="72" rx="42" ry="33" fill="#dbe9f5" stroke="#5680a3" strokeWidth="2"/>
      <path d="M130 58c0 11 36 11 36 22m0-22c0 11-36 11-36 22m3-20h30m-21 8h12m-21 10h30" fill="none" stroke="#315675" strokeWidth="2" strokeLinecap="round"/>
      <text x="148" y="96" textAnchor="middle" fill="#21474b" fontSize="11" fontWeight="750">Zellkern</text>
      {active ? <>
        <path d="M33 72h66m-7-6 7 6-7 6" fill="none" stroke="#39766d" strokeWidth="2" strokeDasharray="3 3"/>
        <g className="med-effect-pred-receptor"><circle cx="49" cy="72" r="8" fill="#26766e"/><path d="M43 69h12v6H43z" fill="#f3b542"/></g>
        <text x="48" y="51" textAnchor="middle" fill="#21474b" fontSize="10" fontWeight="750">Prednisolon</text>
      </> : <text x="49" y="75" textAnchor="middle" fill="#21474b" fontSize="11">Zelle</text>}
      <path d="M196 72h23m-6-5 6 5-6 5" fill="none" stroke="#627576" strokeWidth="2"/>
      {(active ? [[247, 71], [265, 85]] : [[231, 58], [248, 50], [267, 55], [245, 72], [270, 75], [235, 87], [256, 91], [280, 62]]).map(([x, y], i) =>
        <circle key={x} cx={x} cy={y} r="4.5" fill={active ? "#ac6741" : "#b84d38"} className="med-effect-pred-mediator" style={{ animationDelay: `${i * .12}s` }}/>
      )}
      <text x="252" y="117" textAnchor="middle" fill="#21474b" fontSize="11" fontWeight="750">Botenstoffe</text>
    </>}
    {drug === "partusisten" && <>
      <rect x="10" y="16" width="290" height="120" rx="20" fill="#fcf1ec" stroke="#dbb7a9" strokeWidth="2"/>
      <g className={`med-effect-uterus ${active ? "med-effect-uterus-relaxed" : "med-effect-uterus-contracting"}`}>
        <path d="M39 54q-10-12-19-3m103 3q10-12 19-3" fill="none" stroke="#a34559" strokeWidth="4" strokeLinecap="round"/>
        <path d="M39 54q42-18 84 0c-4 16-10 28-29 37l-4 18H72l-4-18c-19-9-25-21-29-37Z" fill="#e393a0" stroke="#a34559" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M54 57q27-7 54 0L81 85Z" fill="#fff4ef" stroke="#a34559" strokeWidth="2"/>
      </g>
      <text x="81" y="125" textAnchor="middle" fill="#733d48" fontSize="11" fontWeight="750">Gebärmutter</text>
      <text x="224" y="42" textAnchor="middle" fill="#733d48" fontSize="12" fontWeight="750">{active ? "β₂ aktiviert" : "Wehenstärke"}</text>
      <path d="M160 57v47h129" fill="none" stroke="#ad857b" strokeWidth="1.5"/>
      <path d={active ? "M166 99h10q10 0 15-10t15 0 15 10h8q10 0 15-10t15 0 15 10h12" : "M166 99h10q10 0 15-29t15 0 15 29h8q10 0 15-29t15 0 15 29h12"} pathLength="1" className="med-effect-contraction-wave" fill="none" stroke={active ? "#26766e" : "#a34559"} strokeWidth="3" strokeLinecap="round"/>
      <text x="224" y="123" textAnchor="middle" fill="#733d48" fontSize="11" fontWeight="750">Schematischer Verlauf</text>
    </>}
    {drug === "heparin" && <>
      <rect x="10" y="6" width="290" height="70" rx="14" fill="#edf5f2" stroke="#9bbeb5"/>
      <text x="155" y="24" textAnchor="middle" fill="#21474b" fontSize="12" fontWeight="800">{active ? "Heparin verstärkt Antithrombin" : "Signale der Gerinnung"}</text>
      <g fill={active ? "#fff" : "#f8ded6"} stroke={active ? "#59817b" : "#a34559"}>
        <rect x="40" y="34" width="88" height="28" rx="10"/><rect x="147" y="34" width="123" height="28" rx="10"/>
      </g>
      <g fill="#21474b" fontSize="11" fontWeight="750" textAnchor="middle">
        <text x="84" y="52">{active ? "Xa gehemmt" : "Faktor Xa"}</text>
        <text x="208" y="52">{active ? "IIa gehemmt" : "Thrombin (IIa)"}</text>
      </g>
      <path d="M155 80v14m-5-5 5 5 5-5" fill="none" stroke="#47716c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="10" y="99" width="290" height="76" rx="14" fill="#fff1ee" stroke="#deb2aa"/>
      <g fill="none" stroke="#88485b" strokeWidth="2.5" strokeLinecap="round">
        <path d="M29 121q45-20 101 4M30 147q51-27 100-2M43 114l35 39m-9-44 35 44m-55 0 51-41m-24 41 41-32"/>
      </g>
      {(active ? ["M132 125q29-13 51-7"] : ["M132 125q57-29 144-8", "M132 145q58-26 144-2", "M143 117l52 34", "M181 111l59 39", "M157 150l61-39", "M219 150l51-35"]).map((segment, i) => <path key={segment} d={segment} pathLength="1" className="med-effect-heparin-thread" style={{ animationDelay: `${i * .4}s` }} fill="none" stroke="#b6562e" strokeWidth="2.5" strokeLinecap="round"/>)}
      <g textAnchor="middle" fontSize="11" fontWeight="750">
        <text x="80" y="166" fill="#743c4d">Vorhandenes Netz</text>
        <text x="218" y="166" fill="#8a3d20">{active ? "Weniger neues Fibrin" : "Neues Fibrin"}</text>
      </g>
    </>}
  </svg>;
}

export function DrugComparisonVisual({ drug }: { drug: ComparisonDrug }) {
  const [active, setActive] = useState(false);
  const [run, setRun] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const info = comparisonDrugs[drug];
  const title = active ? info.afterTitle : info.beforeTitle;
  const choose = (next: boolean) => { setActive(next); setRun(n => n + 1); };
  return <details className="med-effect-lab" data-comparison={drug} onToggle={(event) => { if (event.currentTarget.open) setRun(n => n + 1); }}>
    <summary>Wirkung ausprobieren <span>{info.name}</span></summary>
    <div className="med-effect-lab-body">
      <p className="med-effect-prompt">{info.prompt}</p>
      <div className="med-effect-choice" role="group" aria-label="Wirkung vergleichen">
        <button type="button" aria-pressed={!active} onClick={() => choose(false)}>Ohne {info.name}</button>
        <button type="button" aria-pressed={active} onClick={() => choose(true)}>Mit {info.name}</button>
      </div>
      <div className="med-effect-naloxon-visuals med-effect-comparison" aria-live="polite">
        <figure><DrugComparisonDrawing key={run} drug={drug} active={active} label={title}/><figcaption>{title}</figcaption></figure>
        <p>{active ? info.after : info.before}</p>
      </div>
      {drug !== "buscopan" && <button className="med-effect-reset" type="button" onClick={() => setRun(n => n + 1)}>Animation wiederholen</button>}
      <p><strong>Merke:</strong> {info.takeaway} {drug === "histakut" && <a href="https://www.resus.org.uk/professional-library/faqs/faqs-anaphylaxis">Einordnung bei Anaphylaxie</a>}</p>
      <div className="med-effect-check">
        <p><strong>Prüfungsfrage:</strong> {info.question}</p>
        <div className="med-effect-choice" role="group" aria-label="Antwort auswählen">
          <button type="button" aria-pressed={answer === true} onClick={() => setAnswer(true)}>{info.right}</button>
          <button type="button" aria-pressed={answer === false} onClick={() => setAnswer(false)}>{info.wrong}</button>
        </div>
        <div aria-live="polite">{answer !== null && <p className="med-effect-feedback">{answer ? "Richtig. " : "Nicht ganz. "}{info.takeaway}</p>}</div>
      </div>
      <small>Lernmodell · keine Dosis- oder Zeitangaben. <a href={info.source}>Fachinformation {info.name}</a></small>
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
