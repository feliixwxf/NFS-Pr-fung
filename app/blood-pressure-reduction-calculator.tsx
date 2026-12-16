"use client";

import { useId, useState } from "react";

const format = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });

export default function BloodPressureReductionCalculator({ scenario }: { scenario: "stroke" | "hypertensive" }) {
  const [input, setInput] = useState("");
  const id = useId();
  const stroke = scenario === "stroke";
  const percent = stroke ? 15 : 25;
  const example = stroke ? "230" : "200";
  const value = Number(input);
  const valid = /^\d+$/.test(input) && value >= 1 && value <= 400;
  const difference = value * percent / 100;
  return <div className="oxygen-calculator">
    <div className="oxygen-calculator-heading"><div><small>Rechenübung · {stroke ? "Schlaganfall Erwachsene" : "Hypertensiver Notfall – Urapidil"}</small><h3>Systolischen RR um {percent} % senken</h3></div><span>RR</span></div>
    <label htmlFor={id}>Systolischer Ausgangswert in mmHg</label>{" "}
    <input id={id} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} value={input} placeholder={example} onChange={event => setInput(event.target.value)} style={{ width: "7ch", maxWidth: "100%", fontSize: "16px" }} />{" "}
    <button type="button" className="back-button" onClick={() => setInput(example)}>Beispiel: {example}</button>
    <p aria-live="polite">{valid ? <><b>Rechenwert: {format.format(value - difference)} mmHg</b> · Abnahme: {format.format(difference)} mmHg<br />{format.format(value)} × {format.format((100 - percent) / 100)} = {format.format(value - difference)} mmHg</> : input ? "Bitte eine ganze Zahl zwischen 1 und 400 eingeben." : `Formel: Ausgangswert × ${format.format((100 - percent) / 100)}`}</p>
    <p><small>{stroke ? "Die Thüringer VFA „Schlaganfall Erwachsene“ nennt für ihren präklinischen Blutdruckpfad > 220 mmHg systolisch oder > 120 mmHg diastolisch. Dieser Rechner berücksichtigt nur den systolischen Wert." : "Die 25 % beziehen sich hier auf den systolischen Ausgangswert im Thüringer Urapidil-Pfad. Nicht auf Schlaganfall oder andere Sonderpfade übertragen."} Nur Rechenhilfe, keine Behandlungsentscheidung.</small></p>
  </div>;
}
