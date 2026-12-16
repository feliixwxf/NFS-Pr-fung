const checks = [
  ["B", "Balance · Gleichgewicht", "Plötzlicher Schwindel, Gangunsicherheit oder Störungen von Gleichgewicht und Koordination."],
  ["E", "Eyes · Sehen", "Nach Doppelbildern, neuem Sehverlust oder Gesichtsfeldausfall fragen. Eine neue Pupillendifferenz zusätzlich dokumentieren: neurologisches Warnzeichen, aber kein eigenes BE-FAST-Kriterium."],
  ["F", "Face · Gesicht", "Lächeln oder Zähne zeigen lassen. Auf einen hängenden Mundwinkel und einseitige Gesichtslähmung achten."],
  ["A", "Arms · Arme", "Beide Arme gleichzeitig vorhalten lassen, Handflächen nach oben. Kraft und Haltefähigkeit vergleichen: Sinkt ein Arm ab oder dreht er sich ein?"],
  ["S", "Speech · Sprache und Sprechen", "Einen einfachen Satz nachsprechen lassen. Verwaschene Aussprache, Wortfindungsprobleme, fehlendes Sprachverständnis oder keine verständliche Sprache?"],
  ["T", "Time · Zeit", "Beginn notieren. Wenn unbekannt: Wann war die Person zuletzt sicher ohne die neuen Symptome (Last Known Well)? Sofort voranmelden und den Transport nicht durch weitere Tests verzögern."],
];

export default function StrokeBefast() {
  return <section aria-label="BE-FAST bei Schlaganfallverdacht">
    <h3>BE-FAST: Schlaganfallzeichen erkennen</h3>
    <div className="communication-grid">{checks.map(([letter, title, text]) => <article key={letter}><h4>{letter} · {title}</h4><p>{text}</p></article>)}</div>
    <aside className="communication-exam-tip"><b>Zeitfenster unterscheiden</b><p><strong>I.v. Thrombolyse:</strong> im Standardfenster bis <strong>4,5 Stunden</strong> nach bekanntem Symptombeginn. Bei ausgewählten Patienten ist nach spezieller Bildgebung auch später oder bei unbekanntem Beginn eine Lyse möglich. <strong>6 Stunden</strong> sind kein allgemeines Lysefenster, sondern ein wichtiges frühes Zeitfenster für die <strong>mechanische Thrombektomie</strong> bei geeignetem Gefäßverschluss; in ausgewählten Fällen bis zu 24 Stunden. Die Klinik entscheidet nach Befund und Bildgebung.</p><p>Schon ein neu aufgetretenes Zeichen kann einen Schlaganfallverdacht begründen. Ein unauffälliger BE-FAST-Test schließt ihn nicht sicher aus. <a href="https://www.cdc.gov/stroke/signs-symptoms/">CDC: BE-FAST</a> · <a href="https://dnvp9c1uo2095.cloudfront.net/cms-content/030_046_CP_Akuttherapie_Isch%C3%A4mischer_Schlaganfall_2021_V1.2_1683721018618.pdf">DGN: Reperfusionspfad</a></p></aside>
  </section>;
}
