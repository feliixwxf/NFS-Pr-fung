"use client";

import { useState } from "react";

const traumaItems = [
  { stage: 2, text: "Der Patient nimmt Apixaban. Allergien sind laut Patient nicht bekannt." },
  { stage: null, text: "Der Patient wollte heute noch einkaufen." },
  { stage: 0, text: "Herr M., 74 Jahre, nach Sturz mit Kopfaufprall." },
  { stage: 4, text: "Kopfplatzwunde steril abgedeckt, Blutung steht. Vigilanz und Vitalwerte wurden erneut kontrolliert." },
  { stage: null, text: "Das Rettungsteam stand auf der Anfahrt kurz an einer roten Ampel." },
  { stage: 1, text: "Der Sturz war vor rund 30 Minuten. Seitdem zunehmend schläfrig." },
  { stage: 5, text: "Verdacht auf Schädel-Hirn-Trauma unter Antikoagulation. Bitte um umgehende klinische Beurteilung." },
  { stage: null, text: "Der Nachbar hat dem Team die Haustür aufgehalten." },
  { stage: 3, text: "Atemweg frei, SpO₂ 97 % unter Raumluft, RR 142/84, Puls 88/min. GCS im Verlauf von 15 auf 13 gefallen." },
  { stage: null, text: "Der Patient hatte früher einen Hund." },
] as const;

type HandoverItem = { stage: number | null; text: string };
const mix = (relevant: readonly [string, string, string, string, string, string], extras: readonly [string, string, string, string]): HandoverItem[] =>
  [2, null, 4, 0, null, 3, 5, null, 1, null].map((stage, i) => ({ stage, text: stage === null ? extras[i === 1 ? 0 : i === 4 ? 1 : i === 7 ? 2 : 3] : relevant[stage] }));

const cases = [
  { title: "Sturz mit Kopfaufprall", items: traumaItems },
  { title: "Plötzliche Sprachstörung", items: mix([
    "Frau R., 68 Jahre, plötzlich aufgetretene Sprachstörung und Schwäche rechts.",
    "Bis 14:10 Uhr laut Ehemann ohne diese Symptome. Um 14:20 Uhr mit den Auffälligkeiten angetroffen.",
    "Vorhofflimmern bekannt; Apixaban laut Medikamentenplan.",
    "Rechter Arm sinkt ab, Sprache weiterhin auffällig. Blutzucker 108 mg/dl.",
    "Blutzucker kontrolliert und neurologischen Befund im Verlauf erneut erhoben; Defizite unverändert.",
    "Verdacht auf Schlaganfall. Bitte sofortige Übernahme durch das Schlaganfallteam.",
  ], ["Das Abendessen war bereits geplant.","Der Ehemann hat die Haustür aufgehalten.","Die Fahrt zur Klinik führte über eine Umleitung.","Der Fernseher lief bei Eintreffen."]) },
  { title: "Atemnot beim Kleinkind", items: mix([
    "Mia, drei Jahre, mit Atemnot und ziehendem Geräusch beim Einatmen.",
    "Seit dem Abend bellender Husten; seit etwa 20 Minuten Stridor auch in Ruhe.",
    "Laut Mutter vor rund 30 Minuten ein Kortisonzäpfchen erhalten; Präparat und Dosis noch nicht bestätigt.",
    "Wach, inspiratorischer Stridor und Einziehungen; SpO₂ 96 % unter Raumluft.",
    "Aufrecht auf dem Schoß der Mutter betreut. Nach Beruhigung weniger Unruhe, Stridor in Ruhe besteht.",
    "Verdacht auf Pseudokrupp. Bitte zügige pädiatrische Beurteilung und vor weiterer Medikation klären, was bereits gegeben wurde.",
  ], ["Mia hat ihr Lieblingskuscheltier dabei.","Der Kinderwagen steht im Flur.","Die Familie ist heute mit dem Bus gefahren.","Der Vater hat die Jacke nachgebracht."]) },
  { title: "Bewusstseinsstörung bei Diabetes", items: mix([
    "Herr K., 52 Jahre, zunächst schläfrig und verlangsamt angetroffen.",
    "Seit etwa 20 Minuten auffällig. Nach der Behandlung wieder wach und ansprechbar.",
    "Insulinpflichtiger Diabetes; laut Patient Insulin genommen, aber nicht wie geplant gegessen.",
    "Blutzucker initial 42 mg/dl, bei der letzten Kontrolle 104 mg/dl.",
    "Glukose wurde gegeben. Vigilanz und Blutzucker besserten sich anschließend.",
    "Symptomatische Hypoglykämie. Bitte weitere Kontrolle und Klärung, ob der Blutzucker erneut abfallen kann.",
  ], ["Der Patient hat sein Handy dabei.","Der Nachbar hat den Aufzug gerufen.","Der Patient wollte morgen früh einkaufen.","Die Einsatzjacke des Teams war nass."]) },
  { title: "Brustdruck und Übelkeit", items: mix([
    "Frau S., 59 Jahre, mit anhaltendem Brustdruck und Übelkeit.",
    "Beginn um 09:20 Uhr in Ruhe. Beschwerden halten bei Übergabe an.",
    "Koronare Herzkrankheit bekannt, laut Patientin keine bekannten Medikamentenallergien.",
    "RR 108/70, Puls 96/min. Im 12-Kanal-EKG ST-Hebungen in II, III und aVF.",
    "Kontinuierlich überwacht; EKG bereits vorab übermittelt. Brustdruck zuletzt unverändert.",
    "Verdacht auf inferioren STEMI. Bitte sofortige Übernahme; das übermittelte EKG liegt zur Beurteilung vor.",
  ], ["Die Patientin hatte einen Friseurtermin.","Der Fahrstuhl war auf dem Rückweg frei.","Ihr Handy ist in der Tasche.","Das Team hat vor der Klinik kurz gewartet."]) },
] as const;

export default function HandoverPractice() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const items: readonly HandoverItem[] = cases[caseIndex].items;
  const model = items.filter(item => item.stage !== null).sort((a,b) => a.stage! - b.stage!);
  const selectCase = (index: number) => { setCaseIndex(index); setPicked([]); setChecked(false); };
  const chosen = picked.map(id => items[id]);
  const missing = model.filter(item => !chosen.includes(item));
  const extra = chosen.filter(item => item.stage === null);
  const relevant = chosen.filter(item => item.stage !== null);
  const unordered = relevant.some((item,i) => i>0 && item.stage! < relevant[i-1].stage!);
  const move = (index: number, direction: number) => setPicked(current => {
    const reordered = [...current];
    const other = index + direction;
    if (other < 0 || other >= current.length) return current;
    [reordered[index],reordered[other]] = [reordered[other],reordered[index]];
    return reordered;
  });
  return <details className="animation-accordion handover-practice">
    <summary className="animation-accordion-summary"><span className="animation-accordion-play" aria-hidden="true">▶</span><span><small>Interaktive Übung · ohne Zeitdruck</small><strong>Die 30-Sekunden-Übergabe</strong></span><span className="animation-accordion-chevron" aria-hidden="true">⌄</span></summary>
    <div className="seizure-lab written-lab">
      <p>Wähle die wichtigen Einsatzinformationen und sortiere sie mit den Pfeilen. Die 30 Sekunden sind ein Richtwert, kein Countdown.</p>
      <div className="seizure-lab-steps" role="group" aria-label="Übergabefall wählen">
        {cases.map(({title},i)=><button type="button" key={title} aria-pressed={caseIndex===i} onClick={()=>{if(i!==caseIndex) selectCase(i);}}>{title}</button>)}
      </div>
      <div className="handover-practice-grid">
        <div><h4>Informationen auswählen</h4><div className="handover-practice-options">{items.map(({text},i)=><button type="button" key={text} aria-pressed={picked.includes(i)} disabled={checked} onClick={()=>setPicked(current=>current.includes(i)?current.filter(id=>id!==i):[...current,i])}>{text}</button>)}</div></div>
        <div><h4>Deine Übergabe</h4>{!picked.length ? <p>Noch nichts ausgewählt.</p> : <ol className="handover-practice-queue">{picked.map((id,i)=><li key={id}><span>{items[id].text}</span><div>
          <button type="button" aria-label={`Punkt ${i+1} nach oben`} disabled={checked || i===0} onClick={()=>move(i,-1)}>↑</button>
          <button type="button" aria-label={`Punkt ${i+1} nach unten`} disabled={checked || i===picked.length-1} onClick={()=>move(i,1)}>↓</button>
        </div></li>)}</ol>}</div>
      </div>
      <div className="seizure-lab-controls"><button type="button" disabled={!picked.length} onClick={()=>selectCase(caseIndex)}>Neu starten</button><button type="button" onClick={()=>selectCase((caseIndex+1)%cases.length)}>Nächster Fall →</button><button type="button" disabled={!picked.length || checked} onClick={()=>setChecked(true)}>Übergabe prüfen</button></div>
      <div aria-live="polite">{checked && <div className="seizure-lab-description handover-practice-feedback">
        <b>{relevant.length} von {model.length} relevanten Informationen ausgewählt</b>
        {missing.length>0 && <div><strong>Das fehlt:</strong><ul>{missing.map(item=><li key={item.text}>{item.text}</li>)}</ul></div>}
        {extra.length>0 && <div><strong>Das ist in diesem Fall entbehrlich:</strong><ul>{extra.map(item=><li key={item.text}>{item.text}</li>)}</ul></div>}
        <p>{unordered ? "Deine Reihenfolge weicht vom Muster ab. Die Dringlichkeit und den Verlauf früh nennen, dann Befunde, Maßnahmen und offene Aufgabe." : "Die ausgewählten relevanten Punkte folgen der Reihenfolge des Musters."} Andere klinisch sinnvolle Reihenfolgen sind möglich.</p>
        <h4>Musterübergabe</h4><p>{model.map(item=>item.text).join(" ")}</p>
      </div>}</div>
      <small className="seizure-lab-note">Lernfall; im Einsatz gelten örtliche Vorgaben für die Übergabe. <a href="https://www.dgina.de/aktuelles/patientensicherheit-dgina-fordert-einheitliche-standardisierte-uebergabe-mit-der-merkhilfe-sinnhaft" target="_blank" rel="noopener noreferrer">DGINA: strukturierte Übergabe</a></small>
    </div>
  </details>;
}
