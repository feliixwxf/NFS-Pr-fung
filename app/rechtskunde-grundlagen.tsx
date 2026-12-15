import type { ReactNode } from "react";
import ConfidentialityPracticeCase from "./confidentiality-practice-case";
import { SchuldrechtPruefungsfragen } from "./rechtskunde-pruefungsfragen";

const books = [
  ["Allgemeiner Teil", "Grundbegriffe wie Rechtsfähigkeit, Geschäftsfähigkeit und Stellvertretung."],
  ["Recht der Schuldverhältnisse", "Verträge und Ansprüche, z. B. Behandlungsvertrag und Schadensersatz."],
  ["Sachenrecht", "Rechte an Sachen, z. B. Besitz und Eigentum."],
  ["Familienrecht", "Rechtsbeziehungen in der Familie, z. B. elterliche Sorge."],
  ["Erbrecht", "Was nach dem Tod mit dem Vermögen geschieht."],
];

export function RechtsgrundlagenEinstieg() {
  return <>
    <h3>Wozu brauchen wir Recht?</h3>
    <p>Recht <mark>schützt Rechte</mark>, legt Pflichten fest, begrenzt staatliche Macht und regelt, wie Konflikte gelöst werden.</p>
    <div className="legal-compare">
      <article><b>Privatrecht</b><p>Beziehungen zwischen Privatpersonen oder Organisationen, z. B. ein Behandlungsvertrag.</p></article>
      <article><b>Öffentliches Recht</b><p>Staatliches Handeln und Behördenzuständigkeiten, z. B. die Erlaubnis zum Führen der NotSan-Berufsbezeichnung. Auch das Strafrecht gehört dazu.</p></article>
    </div>
    <aside className="legal-key"><h3>Grundgesetz und BGB nicht verwechseln</h3><p>Das <strong>Grundgesetz (GG)</strong> ist Deutschlands Verfassung: Es schützt Grundrechte und regelt den Staatsaufbau. In fünf Bücher ist dagegen das <strong>Bürgerliche Gesetzbuch (BGB)</strong> gegliedert.</p></aside>
    <h3>Gewaltenteilung: Die drei Staatsgewalten</h3>
    <p>Staatliche Macht wird auf verschiedene Organe verteilt und dadurch begrenzt. Die Grundlage steht in <a href="https://www.gesetze-im-internet.de/gg/art_20.html">Art. 20 Abs. 2 GG</a>.</p>
    <div className="legal-grid">
      <article><b><mark>Legislative</mark> · Gesetzgebung</b><p>Beschließt Gesetze. <strong>Beispiel:</strong> Der Thüringer Landtag beschließt das Thüringer Rettungsdienstgesetz.</p></article>
      <article><b><mark>Exekutive</mark> · Vollziehende Gewalt</b><p>Regierung und Verwaltung setzen Gesetze um. <strong>Beispiel:</strong> Die zuständige Behörde erteilt die Erlaubnis zum Führen der NotSan-Berufsbezeichnung.</p></article>
      <article><b><mark>Judikative</mark> · Rechtsprechung</b><p>Unabhängige Gerichte entscheiden Rechtsstreitigkeiten. <strong>Beispiel:</strong> Ein Verwaltungsgericht prüft, ob die Behörde eine solche Erlaubnis zu Recht abgelehnt hat.</p></article>
    </div>
    <p><strong>Merksatz:</strong> Das Parlament beschließt, die Verwaltung setzt um, das Gericht entscheidet im Streitfall.</p>
    <h3>Die fünf Bücher des BGB</h3>
    <ol className="legal-care-levels">{books.map(([title, description], index) => <li key={title}><span aria-hidden="true">{index + 1}</span><div><h4>{title}</h4><p>{description}</p></div></li>)}</ol>
    <p><a href="https://www.gesetze-im-internet.de/gg/">Grundgesetz</a> · <a href="https://www.gesetze-im-internet.de/bgb/inhalts_bersicht.html">BGB: Inhaltsübersicht</a></p>
    <SchuldrechtPruefungsfragen />
    <h3>Was ist eine Rechtsnorm?</h3>
  </>;
}

function PracticeCase({ title, children }: { title: string; children: ReactNode }) {
  return <details className="legal-recall-card"><summary>{title}</summary><div>{children}</div></details>;
}

export function Schweigepflicht() {
  return <div className="legal-copy">
    <aside className="legal-key"><h3>Schweigepflicht im Rettungsdienst</h3><p>Für Notfallsanitäter gilt <a href="https://www.gesetze-im-internet.de/stgb/__203.html">§ 203 Abs. 1 Nr. 1 StGB</a>, für Auszubildende zusätzlich § 14 Nr. 3 NotSanG.</p></aside>
    <h3>Drei Begriffe für die Prüfung</h3>
    <div className="legal-grid">
      <article><b>Geheimnis</b><p>Eine Tatsache, die nur ein <mark>begrenzter Personenkreis</mark> kennt und an deren Geheimhaltung die betroffene Person ein <mark>schutzwürdiges Interesse</mark> hat.</p></article>
      <article><b>Anvertraut oder sonst bekannt geworden</b><p>Vertraulich mitgeteilt oder beruflich selbst erfahren, z. B. bei der Untersuchung oder durch Beobachtung.</p></article>
      <article><b>Unbefugtes Offenbaren</b><p>Ein Geheimnis über eine erkennbare Person ohne <mark>Einwilligung oder andere Rechtsgrundlage</mark> weitergeben. Auch ohne Namensnennung möglich.</p></article>
    </div>
    <h3>Was ist geschützt – und gegenüber wem?</h3>
    <div className="legal-compare">
      <article><b>Mehr als die Diagnose</b><p>Schon die Tatsache der Behandlung ist geschützt, ebenso Befunde, Maßnahmen, Transportziel und private Umstände aus dem Einsatz. Allgemein bekannte Tatsachen sind kein Geheimnis.</p></article>
      <article><b>Grundsätzlich gegenüber allen</b><p>Auch gegenüber Familie, Freunden, Arbeitgeber und Polizei – und nach Dienstschluss. Weiterbehandelnde erhalten nur die Daten, die sie für die Versorgung brauchen.</p></article>
    </div>
    <h3>Wann ist eine Weitergabe zulässig?</h3>
    <div className="legal-grid">
      <article><b>Einwilligung</b><p>Der Patient kann die Weitergabe erlauben. Die Entbindung gilt nur für den vereinbarten Zweck, Empfänger und Umfang.</p></article>
      <article><b>Übergabe und Voranmeldung</b><p>Bei Bewusstlosen kann eine <strong>mutmaßliche Einwilligung</strong> die notwendige Weitergabe an das Behandlungsteam erlauben, sofern kein entgegenstehender Wille erkennbar ist.</p></article>
      <article><b>Polizei</b><p>Eine Nachfrage oder eine begangene Straftat allein reicht nicht. Einwilligung oder Rechtsgrundlage prüfen.</p></article>
      <article><b>Angehörige</b><p>Auch bei Alkohol oder Hilflosigkeit keine automatische Auskunft. Einwilligungsfähigkeit, Patientenwillen und Rechtsgrundlage prüfen.</p></article>
    </div>
    <aside className="legal-warning"><b><a href="https://www.gesetze-im-internet.de/stgb/__34.html">§ 34 StGB</a>: rechtfertigender Notstand</b><p>Eine Weitergabe kann gerechtfertigt sein, wenn eine <strong>gegenwärtige, nicht anders abwendbare Gefahr</strong> besteht, das geschützte Interesse wesentlich überwiegt und die Mitteilung angemessen ist. Nur das Erforderliche mitteilen. Empfänger, Anlass, Umfang und Rechtsgrundlage dokumentieren.</p></aside>
    <ConfidentialityPracticeCase />
    <PracticeCase title="Vertiefung · Gericht und geplante Straftaten">
      <p><strong>Gericht:</strong> Schweigepflicht bedeutet nicht automatisch Zeugnisverweigerungsrecht. Für NotSan kann bei Mitwirkung an ärztlicher Tätigkeit <a href="https://www.gesetze-im-internet.de/stpo/__53a.html">§ 53a StPO</a> greifen; eine wirksame Entbindung gilt insoweit auch für Mitwirkende.</p>
      <p><strong>Geplante Straftaten:</strong> Bei bestimmten noch abwendbaren schweren Straftaten Anzeigepflicht und Ausnahmen prüfen (<a href="https://www.gesetze-im-internet.de/stgb/__138.html">§ 138</a> und <a href="https://www.gesetze-im-internet.de/stgb/__139.html">§ 139 StGB</a>).</p>
    </PracticeCase>
    <h3>Minderjährige: Einsichtsfähigkeit statt starrer Altersgrenze</h3>
    <p><strong>Keine starre Grenze bei 14 Jahren:</strong> Wer die Folgen der Weitergabe versteht, hat grundsätzlich Anspruch auf Vertraulichkeit. Fehlt die Einsichtsfähigkeit, erhalten Sorgeberechtigte die nötigen Informationen. Bei Gefährdung hat der Schutz des Kindes Vorrang. <a href="https://gesund.bund.de/schweigepflicht">Gesund.bund</a></p>
    <div className="legal-recall-grid">
      <PracticeCase title="Fall 1 · Verdacht auf Missbrauch durch den Vater"><p><strong>Schutz des Kindes zuerst.</strong> Den mutmaßlich übergriffigen Vater nicht routinemäßig informieren, wenn das den Schutz gefährdet. Bei gewichtigen Anhaltspunkten gilt das Vorgehen nach <a href="https://www.gesetze-im-internet.de/kkg/__4.html">§ 4 KKG</a>. Erfordert eine dringende Gefahr das Tätigwerden des Jugendamts, sollen Angehörige der dort genannten Heilberufe es unverzüglich informieren. Bei akuter Gefahr kann zusätzlich die Polizei zur Gefahrenabwehr nötig sein.</p></PracticeCase>
      <PracticeCase title="Fall 2 · 15-Jährige bittet um Vertraulichkeit"><p>Eine 15-Jährige in der 14. Schwangerschaftswoche möchte einen Abbruch und bittet um Stillschweigen. <strong>Eltern nicht automatisch informieren:</strong> Einsichts- und Urteilsfähigkeit und einen möglichen Schutzbedarf im Einzelfall prüfen. Wegen der zeitlichen Nähe zur Frist zügig an eine anerkannte Schwangerschaftskonfliktberatung und ärztliche Beratung vermitteln. <a href="https://www.gesetze-im-internet.de/stgb/__218a.html">§ 218a Abs. 1 StGB</a> zählt zwölf Wochen <strong>seit der Empfängnis</strong>. Die Angabe „14. SSW“ allein entscheidet daher nicht über die Frist.</p></PracticeCase>
    </div>
    <aside className="legal-after-death">
      <h3>Nach dem Tod: Wer darf Auskunft bekommen?</h3>
      <p><strong>Die Schweigepflicht bleibt bestehen.</strong> Das Gesetz regelt unter bestimmten Voraussetzungen die <strong>Einsicht in die Behandlungsakte</strong>.</p>
      <div className="legal-after-death-grid">
        <article><h4>Erben</h4><p><strong>Vermögensrechtliches Interesse</strong><br/>Beispiel: einen Schadensersatzanspruch prüfen.</p></article>
        <article><h4>Nächste Angehörige</h4><p><strong>Immaterielles Interesse</strong><br/>Beispiel: die Todesumstände klären.</p></article>
      </div>
      <p className="legal-after-death-rule"><strong>Für beide gilt:</strong> Keine Einsicht, soweit der ausdrückliche oder mutmaßliche Wille der verstorbenen Person entgegensteht.</p>
      <p><strong>Im Rettungsdienst:</strong> Keine spontane Auskunft. Anfrage zur Prüfung an den Träger weiterleiten.</p>
      <p className="legal-after-death-sources"><a href="https://www.gesetze-im-internet.de/stgb/__203.html">§ 203 Abs. 5 StGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__630g.html">§ 630g Abs. 3 BGB</a></p>
    </aside>
    <aside className="legal-callout"><b>Prüfungsmerksatz</b><p>Berufsgeheimnis → Empfänger → Offenbarung → Befugnis prüfen → nur notwendige Daten weitergeben.</p></aside>
  </div>;
}
