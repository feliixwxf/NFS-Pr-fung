"use client";

import { ReactNode, useRef } from "react";
import WrittenTermSearch from "./written-term-search";
import { medicalEnglishCases } from "./medical-english-cases";

function EnglishSection({ number, kicker, title, children }: { number: string; kicker: string; title: string; children: ReactNode }) {
  return <details className="communication-section"><summary><span>{number}</span><div><small>{kicker}</small><h2>{title}</h2></div><i>⌄</i></summary><div className="communication-section-content">{children}</div></details>;
}

export default function MedicalEnglishLesson({ onBack, finale }: { onBack: () => void; finale: ReactNode }) {
  const flowRef = useRef<HTMLDivElement>(null);
  const toggleAll = (open: boolean) => flowRef.current?.querySelectorAll<HTMLDetailsElement>("details").forEach((section) => { section.open = open; });

  return <section className="page-section legal-reader communication-reader terminology-reader">
    <button className="back-button" onClick={onBack}>← Schriftliche Fachbereiche</button>
    <header className="communication-hero terminology-hero"><div><span className="eyebrow light">Schriftliche Prüfung · Medical English</span><h1>Ask clearly.<br />Listen carefully. Act safely.</h1><p>Englische Fachsprache für Anamnese, Untersuchung, Anweisungen und Übergabe im Rettungsdienst.</p></div><div><b>6</b><span>Lernfelder</span><small>2 Fallbeispiele · 8 Karteikarten · 8 MC-Fragen</small></div></header>
    <aside className="communication-focus terminology-focus"><span>EN</span><div><b>Prüfungsfokus</b><p>Kurze, eindeutige Sätze verwenden, medizinische Schlüsselbegriffe verstehen und durch Rückfragen prüfen, ob die Information richtig angekommen ist.</p></div></aside>
    <div className="communication-toolbar" role="group" aria-label="Leseabschnitte steuern"><button type="button" onClick={() => toggleAll(true)}>Alles ausklappen</button><button type="button" onClick={() => toggleAll(false)}>Alles einklappen</button><small>Alle Lernfelder sind beim Einstieg eingeklappt.</small></div>
    <WrittenTermSearch rootRef={flowRef} />
    <div className="legal-reading-flow" ref={flowRef}>
      <EnglishSection number="01" kicker="First contact" title="Erstkontakt und Leitsymptom"><div className="communication-copy"><p>Sprich langsam, stelle jeweils nur eine Frage und nutze kurze Sätze.</p><div className="communication-grid"><article><b>My name is … I am a paramedic.</b><p>Mein Name ist … Ich bin Notfallsanitäterin beziehungsweise Notfallsanitäter.</p></article><article><b>We are here to help you.</b><p>Wir sind hier, um Ihnen zu helfen.</p></article><article><b>What happened?</b><p>Was ist passiert?</p></article><article><b>Where does it hurt?</b><p>Wo haben Sie Schmerzen?</p></article><article><b>When did the symptoms start?</b><p>Wann haben die Beschwerden begonnen?</p></article><article><b>Did the pain start suddenly or gradually?</b><p>Begannen die Schmerzen plötzlich oder allmählich?</p></article><article><b>Are you short of breath?</b><p>Haben Sie Atemnot?</p></article><article><b>Do you have chest pain?</b><p>Haben Sie Brustschmerzen?</p></article></div></div></EnglishSection>
      <EnglishSection number="02" kicker="History" title="Anamnese und Sicherheit"><div className="communication-copy"><div className="communication-grid"><article><b>Do you have any medical conditions?</b><p>Haben Sie Vorerkrankungen?</p></article><article><b>Do you have any allergies?</b><p>Haben Sie Allergien?</p></article><article><b>Which medicines do you take?</b><p>Welche Medikamente nehmen Sie ein?</p></article><article><b>Do you take blood thinners?</b><p>Nehmen Sie Gerinnungshemmer?</p></article><article><b>Have you taken any medication today?</b><p>Haben Sie heute bereits Medikamente eingenommen?</p></article><article><b>When did you last eat or drink?</b><p>Wann haben Sie zuletzt gegessen oder getrunken?</p></article><article><b>Could you be pregnant?</b><p>Könnten Sie schwanger sein?</p></article></div></div></EnglishSection>
      <EnglishSection number="03" kicker="Assessment" title="Anweisungen und Befunde"><div className="communication-copy"><div className="communication-grid"><article><b>Please stay still.</b><p>Bitte bewegen Sie sich nicht.</p></article><article><b>Please take slow breaths.</b><p>Bitte atmen Sie langsam.</p></article><article><b>Do not eat or drink anything.</b><p>Bitte essen und trinken Sie nichts.</p></article><article><b>We are taking you to hospital.</b><p>Wir bringen Sie ins Krankenhaus.</p></article></div><div className="terminology-definition-grid"><article><b>conscious / unconscious</b><p>bei Bewusstsein / bewusstlos</p></article><article><b>responsive / unresponsive</b><p>reagierend / nicht reagierend</p></article><article><b>airway patent / obstructed</b><p>Atemweg frei / verlegt</p></article><article><b>breathing laboured</b><p>erschwerte Atmung</p></article><article><b>pulse regular / irregular</b><p>Puls regelmäßig / unregelmäßig</p></article><article><b>blood pressure / oxygen saturation</b><p>Blutdruck / Sauerstoffsättigung</p></article></div></div></EnglishSection>
      <EnglishSection number="04" kicker="Handover" title="Übergabe und Verständnis"><div className="communication-copy"><aside className="communication-case"><small>ATMIST</small><p><b>Age</b> – Alter · <b>Time</b> – Zeitpunkt · <b>Mechanism</b> – Unfallmechanismus · <b>Injuries</b> – Verletzungen · <b>Signs</b> – Befunde und Vitalwerte · <b>Treatment</b> – Maßnahmen.</p></aside><aside className="communication-exam-tip"><b>Teach-back</b><p>Nicht nur „Do you understand?“ fragen. Besser: <b>Can you tell me what you understood?</b> Bei relevanter Sprachbarriere möglichst professionelle Sprachmittlung nutzen.</p></aside><aside className="communication-exam-tip"><b>Typische Sprachfallen</b><p><b>become</b> bedeutet „werden“, nicht „bekommen“. <b>actual</b> bedeutet „tatsächlich“, nicht „aktuell“. <b>poisoning</b> bezeichnet eine Vergiftung, <b>overdose</b> eine Überdosierung.</p></aside></div></EnglishSection>
      {medicalEnglishCases.map((item, index) => <EnglishSection key={item.number} number={String(5 + index).padStart(2, "0")} kicker={`Case study ${item.number}`} title={item.title}>
        <div className="communication-copy">
          <div lang="en">{item.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          <h3>Deine Aufgaben</h3>
          <ol><li>Übersetze den Einsatzbericht und notiere wichtige Vokabeln.</li><li>Nenne Einsatzgrund, Maßnahmen des Teams und Untersuchungsbefunde.</li><li>Ordne die dokumentierten Angaben auf Deutsch nach ABCDE. Kennzeichne fehlende Befunde.</li></ol>
          <details className="exam-preparation-question">
            <summary><strong>Übersetzung und Vokabeln</strong><span>Lösung ⌄</span></summary>
            <div><p>{item.translation}</p><ul>{item.vocabulary.map(([term, meaning]) => <li key={term}><b lang="en">{term}</b> – {meaning}</li>)}</ul></div>
          </details>
          <details className="exam-preparation-question">
            <summary><strong>Einsatzgrund, Maßnahmen und ABCDE</strong><span>Lösung ⌄</span></summary>
            <div>
              <p><b>Einsatzgrund:</b> {item.dispatch}</p><p><b>Maßnahmen im Fall:</b> {item.actions}</p><p><b>Befunde:</b> {item.findings}</p>
              <ul>{item.abcde.map(([stage, finding]) => <li key={stage}><b>{stage}:</b> {finding}</li>)}</ul>
              <p><b>Fachlicher Hinweis:</b> {item.caveat} <a href={item.source[1]}>{item.source[0]}</a></p>
            </div>
          </details>
        </div>
      </EnglishSection>)}
    </div>
    {finale}
  </section>;
}
