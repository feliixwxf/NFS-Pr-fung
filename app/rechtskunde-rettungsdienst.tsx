export function BundesUndLandesrecht() {
  return <>
    <h3>Je drei Beispiele: Bund und Thüringen</h3>
    <div className="legal-compare">
      <article><b>Bundesrecht</b><ul>
        <li><strong>NotSanG:</strong> Berufsbezeichnung, Ausbildung und heilkundliche Befugnis.</li>
        <li><strong>SGB V:</strong> gesetzliche Krankenversicherung, z. B. Fahrkosten (§ 60).</li>
        <li><strong>StVO:</strong> Sonderrechte (§ 35) und freie Bahn mit Blaulicht und Einsatzhorn (§ 38).</li>
      </ul></article>
      <article><b>Landesrecht Thüringen</b><ul>
        <li><strong>ThürRettG:</strong> Organisation, Aufgaben und Träger des Rettungsdienstes.</li>
        <li><strong>ThürBKG:</strong> Brandschutz, Allgemeine Hilfe und Katastrophenschutz.</li>
        <li><strong>ThürKHG:</strong> Krankenhauswesen, z. B. Notfallaufnahme (§ 18).</li>
      </ul></article>
    </div>
  </>;
}

export function RettungsdienstEntwicklung() {
  return <div className="legal-copy">
    <h3>NotSanG · Bundesrecht</h3>
    <div className="legal-grid notsan-exam-grid">
      <article><small>2014</small><b>Neues Berufsbild</b><p>Dreijährige Vollzeitausbildung mit staatlicher Prüfung. Die neue Ausbildung löst die Rettungsassistentenausbildung ab.</p></article>
      <article><small>2021</small><b>§ 2a: ausdrückliche Befugnis</b><p>NotSan dürfen unter den gesetzlichen Voraussetzungen heilkundliche Maßnahmen <strong>eigenverantwortlich</strong> durchführen. <strong>§ 4</strong> beschreibt dagegen das Ausbildungsziel.</p></article>
      <article><small>2023</small><b>Medikamente ausdrücklich genannt</b><p>§§ 2a und 4 nennen jetzt auch medikamentöse Maßnahmen. Bei Betäubungsmitteln zusätzlich <a href="https://www.gesetze-im-internet.de/btmg_1981/__13.html">§ 13 Abs. 1b BtMG</a> beachten.</p></article>
    </div>
    <aside className="legal-callout"><b>Merke zu § 2a</b><p><strong>Erlernt und beherrscht + erforderlich gegen Lebensgefahr oder wesentliche Folgeschäden.</strong> Gilt bis zum Eintreffen des Notarztes oder bis zum Beginn weiterer ärztlicher, auch teleärztlicher, Versorgung.</p></aside>
    <h3>ThürRettG · Landesrecht</h3>
    <div className="legal-grid notsan-exam-grid">
      <article><small>2014</small><b>Personal</b><p>NotSan werden bei der Besetzung von Rettungsmitteln und Leitstellen berücksichtigt.</p></article>
      <article><small>2018</small><b>ÄLRD und Maßnahmen</b><p>Ärztliche Leitung (§ 13) und heilkundliche Maßnahmen im Einsatz (§ 16a) werden konkret geregelt; dazu Finanzierung der Qualifizierung (§ 18) und Grundlage für Fortbildungsregeln (§ 32).</p></article>
      <article><small>2022</small><b>Leitstelle und Besetzung</b><p>Lehrleitstelle, Erprobung digitaler Ersthelferalarmierung sowie neue Qualifikationsvorgaben für die Fahrzeugbesetzung.</p></article>
      <article><small>Novelle 2023 · ab 2024</small><b>Telenotarzt und Übergang</b><p>Telenotärztliche Versorgung wird geregelt. § 34 Abs. 3 erlaubt Rettungsassistenten bis <strong>31.12.2028</strong> ersatzweise als Leitstellendisponenten und NEF-Fahrer einzusetzen.</p></article>
    </div>
    <aside className="legal-key"><b>Zwei Fristen nicht verwechseln</b><p><strong>Ende 2023:</strong> Bundesweite Übergangsprüfung nach § 32 NotSanG. Die bisherige Berufsbezeichnung bleibt geschützt (§ 30). <strong>Ende 2028:</strong> Thüringer Ausnahme für die zwei genannten Funktionen – keine neue Frist für die NotSan-Prüfung.</p></aside>
    <p><a href="https://www.gesetze-im-internet.de/notsang/">NotSanG</a> · <a href="https://www.gesetze-im-internet.de/notsang/__2a.html">§ 2a: aktueller Wortlaut</a> · <a href="https://www.kv-thueringen.de/rettungsdienst/gestzliche-grundlagen-fuer-den-rettungsdienst-thueringen">ThürRettG und Landesrettungsdienstplan</a></p>
  </div>;
}

export function ThueringerBrandKatastrophenschutz() {
  return <div className="legal-copy">
    <p>Das <strong>Thüringer Brand- und Katastrophenschutzgesetz (ThürBKG)</strong> regelt, wer Gefahren vorbeugt, wer sie abwehrt und wie die Einsatzkräfte zusammenarbeiten.</p>
    <h3>§ 1 · Drei Aufgabenbereiche</h3>
    <ul className="legal-liability-points">
      <li><mark>Brandschutz:</mark> Brände verhüten und bekämpfen, etwa bei einem Wohnungsbrand.</li>
      <li><mark>Allgemeine Hilfe:</mark> Andere Gefahren abwehren, etwa durch technische Rettung nach einem Verkehrsunfall.</li>
      <li><mark>Katastrophenschutz:</mark> Vorsorge und Abwehr bei außergewöhnlichen Gefahrenlagen, etwa großflächigem Hochwasser.</li>
    </ul>
    <h3>§§ 2, 33 und 34 · Wer ist zuständig?</h3>
    <ul className="legal-liability-points">
      <li><strong>Gemeinde:</strong> örtlicher Brandschutz und örtliche Allgemeine Hilfe, z. B. eine Feuerwehr vorhalten.</li>
      <li><strong>Landkreis:</strong> überörtlicher Brandschutz und überörtliche Allgemeine Hilfe.</li>
      <li><strong>Landkreise und kreisfreie Städte:</strong> untere Katastrophenschutzbehörden. Sie sind vor Ort für den Katastrophenschutz zuständig.</li>
      <li><strong>Land:</strong> zentrale Aufgaben. Das Landesverwaltungsamt ist die <mark>obere</mark>, das zuständige Ministerium die <mark>oberste Katastrophenschutzbehörde</mark>.</li>
    </ul>
    <h3>§§ 29–32 und 41–42 · Einsatzleitung und Katastrophenfall</h3>
    <ul className="legal-liability-points">
      <li><strong>Brandschutz und Allgemeine Hilfe:</strong> Gesamteinsatzleitung (§ 29) und Einsatzleitung am Schadensort (§ 30) unterscheiden. § 31 regelt Befugnisse wie Absperren und Räumen, soweit dies nicht Polizei oder andere zuständige Stellen übernehmen.</li>
      <li><strong>Katastrophe (§ 32):</strong> Eine außergewöhnlich große Gefahr oder Schädigung, die nur durch das Zusammenwirken mehrerer Stellen und Kräfte <mark>unter einheitlicher Leitung</mark> bewältigt werden kann.</li>
      <li><strong>Feststellung (§ 41):</strong> Grundsätzlich stellt die untere Katastrophenschutzbehörde Beginn und Ende fest. Die zuständige Katastrophenschutzbehörde leitet den Einsatz (§ 42).</li>
      <li><strong>Vorbereitung (§§ 35, 38–39, 43):</strong> Zum Katastrophenschutz gehören u. a. Sanitäts- und Betreuungseinheiten, Alarm- und Einsatzpläne sowie Übungen. Auch stationäre Gesundheitseinrichtungen müssen eigene Pläne erstellen und regelmäßig üben.</li>
    </ul>
    <aside className="legal-key"><b>Prüfungsfalle: MANV ist nicht automatisch Katastrophenfall</b><p>Beim Verkehrsunfall organisiert das <strong>ThürRettG</strong> die medizinische Notfallrettung; das <strong>ThürBKG</strong> regelt u. a. die technische Gefahrenabwehr und den Katastrophenschutz. Ein MANV beschreibt eine Lage mit vielen Betroffenen. Für den Katastrophenfall zählen die gesetzlichen Kriterien und die behördliche Feststellung, nicht allein eine Patientenzahl.</p></aside>
    <p><a href="https://innen.thueringen.de/fileadmin/Innenministerium/Brandschutz_Feuerwehr_Rettung/240702_ThuerBKG_GVBl.pdf">ThürBKG im Thüringer Gesetz- und Verordnungsblatt</a></p>
  </div>;
}

export function ThueringerRettungsdienst() {
  return <div className="legal-copy">
    <h3>§ 3 · Vier Begriffe sicher unterscheiden</h3>
    <div className="legal-grid notsan-exam-grid">
      <article><small>Abs. 1</small><b>Krankenfahrt</b><p>Beförderung ohne Bedarf an <mark>fachgerechter Betreuung und Hilfeleistung</mark> und ohne Bedarf an einem <mark>Rettungsmittel</mark> – nach ärztlicher Beurteilung.</p></article>
      <article><small>Abs. 2</small><b>Notfallpatient</b><p>Verletzte oder erkrankte Person in <mark>Lebensgefahr</mark> oder mit drohenden <mark>schweren gesundheitlichen Schäden</mark>.</p></article>
      <article><small>Abs. 3</small><b>Notfallrettung</b><p>Am Notfallort Leben retten oder schwere gesundheitliche Schäden verhindern. Falls nötig: Transportfähigkeit herstellen und den Patienten fachgerecht betreut im ausgestatteten Rettungsmittel in eine geeignete Einrichtung bringen. Dazu zählt auch die Weiterbeförderung erstversorgter Notfallpatienten.</p></article>
      <article><small>Abs. 4</small><b>Krankentransport</b><p>Beförderung anderer kranker, verletzter oder hilfsbedürftiger Personen, wenn nach ärztlicher Beurteilung <mark>fachgerechte medizinische Betreuung oder ein besonders ausgestattetes Rettungsmittel</mark> nötig oder voraussichtlich nötig ist.</p></article>
    </div>
    <h3>§§ 4–6 · Was, wer und wie?</h3>
    <div className="legal-grid notsan-exam-grid">
      <article><small>§ 4 · Was?</small><b>Aufgabe</b><p><strong>Notfallrettung und Krankentransport</strong> am Boden (einschließlich Berg- und Wasserrettung) und in der Luft.</p></article>
      <article><small>§ 5 · Wer stellt es sicher?</small><b>Aufgabenträger</b><p><strong>Boden:</strong> Landkreise und kreisfreie Städte, ggf. im Rettungsdienstzweckverband. <strong>Luft:</strong> Freistaat Thüringen. <strong>Notarzt und Telenotarzt am Boden:</strong> Kassenärztliche Vereinigung Thüringen.</p></article>
      <article><small>§ 6 · Wer führt es aus?</small><b>Durchführende</b><p>Der Aufgabenträger kann die Durchführung per <mark>öffentlich-rechtlichem Vertrag</mark> geeigneten Dritten übertragen, z. B. einer Hilfsorganisation. Sie handeln grundsätzlich in seinem Namen als Verwaltungshelfer.</p></article>
    </div>
    <p><strong>Begriffe nicht verwechseln:</strong> Durchführende haben einen öffentlich-rechtlichen Vertrag (§ 3 Abs. 5). Leistungserbringer im engeren Sinn führen ohne solchen Vertrag Krankentransport mit Genehmigung nach § 23 durch (§ 3 Abs. 6).</p>
    <aside className="legal-callout"><b>§§ 13 und 16a · Ärztliche Leitung</b><p>Der Aufgabenträger bestellt den ÄLRD. Er überwacht Organisation und Fortbildung und verantwortet standardisierte Behandlungsmaßnahmen sowie deren Überprüfung. NotSan prüfen im Einsatz die Indikation, ihre Kompetenz und die sichere Durchführung.</p></aside>
    <p><a href="https://www.kv-thueringen.de/rettungsdienst/gestzliche-grundlagen-fuer-den-rettungsdienst-thueringen">ThürRettG: Gesetzestext und weitere Grundlagen</a></p>
  </div>;
}
