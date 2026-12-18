import type { LegalFlashcard, LegalQuestion } from "./rechtskunde-data";

const cards: [string, string, string][] = [
  ["Sozialstaat", "Was bedeutet Sozialstaat und wo steht das Prinzip?", "Der Staat schützt vor sozialen Notlagen und ermöglicht Teilhabe. Grundlage: Art. 20 Abs. 1 GG."],
  ["Sozialstaat", "Warum folgt aus Art. 20 Abs. 1 GG allein kein bestimmter Leistungsbetrag?", "Das Prinzip bindet den Gesetzgeber, der Leistungen konkret ausgestaltet. Das menschenwürdige Existenzminimum ist durch Art. 1 Abs. 1 in Verbindung mit Art. 20 Abs. 1 GG geschützt."],
  ["Sozialstaat", "Nenne und erkläre die fünf Staatsprinzipien.", "Demokratie: Staatsgewalt vom Volk. Rechtsstaat: staatliches Handeln an Recht gebunden. Sozialstaat: soziale Sicherheit und Teilhabe. Bundesstaat: Bund und Länder teilen Zuständigkeiten. Republik: kein erbliches Staatsoberhaupt."],
  ["Sozialstaat", "Unterscheide Versicherungs-, Versorgungs- und Fürsorgeprinzip an Beispielen.", "Versicherung: versichertes Risiko, z. B. ALG I. Versorgung: staatliche Leistungen ohne vorherige Versicherungsbeiträge, hier z. B. BAföG, Wohngeld, Kindergeld und Beamtenversorgung. Fürsorge: nachrangige Hilfe bei ungedecktem Bedarf, z. B. Hilfe zur Pflege. Andere Lehrquellen ordnen BAföG und Wohngeld der Fürsorge zu."],
  ["Sozialstaat", "Wie ergänzen sich Solidarität und Subsidiarität?", "Solidarität verteilt Risiken auf die Gemeinschaft. Subsidiarität bedeutet bei Sozialhilfe: einsetzbare eigene Mittel und vorrangige Ansprüche zuerst prüfen."],
  ["Sozialversicherung", "Wofür steht KRUPA einschließlich der Sozialgesetzbücher?", "Krankenversicherung (V), Rentenversicherung (VI), Unfallversicherung (VII), Pflegeversicherung (XI) und Arbeitslosenversicherung (III)."],
  ["Sozialversicherung", "Was unterscheidet Unfallversicherung von Krankenversicherung bei der Reha?", "Ein versicherter Arbeits- oder Wegeunfall oder eine Berufskrankheit fällt grundsätzlich in die gesetzliche Unfallversicherung. Nach einem Privatunfall ist der zuständige Träger nach Ziel und Voraussetzungen der Reha zu bestimmen."],
  ["Sozialversicherung", "Wie beantragt man Leistungen der sozialen Pflegeversicherung?", "Antrag an die Pflegekasse → Begutachtung der Selbstständigkeit (meist Medizinischer Dienst) → schriftlicher Bescheid der Pflegekasse → gegebenenfalls fristgerecht Widerspruch."],
  ["Sozialversicherung", "Welche drei Grundvoraussetzungen gelten bei Arbeitslosengeld I?", "Arbeitslosigkeit, Arbeitslosmeldung und erfüllte Anwartschaftszeit: in der Regel zwölf Monate Versicherungspflicht innerhalb der letzten 30 Monate."],
  ["Krankenhausrecht", "Wer gestaltet, plant und finanziert die Krankenhausversorgung?", "Bund: gesetzlicher Rahmen. Länder: Krankenhausplanung und Investitionsförderung. Kostenträger, vor allem Krankenkassen: Behandlungskosten."],
  ["Krankenhausrecht", "Worin unterscheiden sich Versorgungsstufe und Trägerschaft?", "Versorgungsstufen beschreiben den Umfang (Grund-, Regel-, Schwerpunkt-, Maximalversorgung). Die Trägerschaft beschreibt den Betreiber: öffentlich, freigemeinnützig oder privat."],
  ["Krankenhausrecht", "Wer schuldet die ärztliche Behandlung bei den drei Krankenhausverträgen?", "Total: Krankenhaus. Gespalten: Belegarzt für die ärztliche Behandlung, Krankenhaus insbesondere für Pflege und Unterbringung. Total mit Arztzusatz: Krankenhaus bleibt verpflichtet, zusätzlicher Vertrag mit einem Arzt über wahlärztliche Leistungen."],
  ["Krankenhausrecht", "Wie unterscheiden sich § 18 ThürKHG und § 323c StGB?", "§ 18 ThürKHG regelt die besondere Notfallaufnahme und Erstversorgung im Krankenhaus; § 323c StGB die allgemeine Pflicht zur erforderlichen und zumutbaren Hilfe in Notlagen."],
  ["Sozialversicherung", "Wer ist typischerweise in der GKV versichert und welche Leistungen gibt es?", "Zum Beispiel pflichtversicherte Beschäftigte und Auszubildende, freiwillige Mitglieder und berechtigte Angehörige in der Familienversicherung. Leistungen sind etwa Vorsorge, medizinisch notwendige Behandlung und Arzneimittel."],
  ["Sozialversicherung", "Welche Voraussetzungen gelten für die Regelaltersrente?", "Erreichen der Regelaltersgrenze und grundsätzlich Erfüllung der allgemeinen Wartezeit von fünf Jahren. Für andere Renten gelten eigene Regeln."],
  ["Sozialversicherung", "Was prüft die Pflegekasse für den Leistungsanspruch?", "Antrag, festgestellte Pflegebedürftigkeit mit Pflegegrad und grundsätzlich zwei Jahre Vorversicherung in den letzten zehn Jahren. Die Pflegebedürftigkeit muss voraussichtlich mindestens sechs Monate bestehen."],
  ["Sozialversicherung", "Wer begutachtet, wer entscheidet, und wohin geht ein Widerspruch?", "Meist begutachtet der Medizinische Dienst die Selbstständigkeit. Die Pflegekasse erlässt den Bescheid. Gesetzlich Versicherte richten ihren Widerspruch nach den Hinweisen im Bescheid an die dort genannte Stelle."],
  ["Krankenhausrecht", "Herzkatheteranlage und Herzkatheterbehandlung: Wer finanziert was?", "Anlage: Investition, im dualen Grundmodell Aufgabe der Länder. Behandlung: laufende Leistung, finanziert durch die Kostenträger, insbesondere die Krankenkassen."],
  ["Krankenhausrecht", "Welche Fächer sind typisch für die vier klassischen Versorgungsstufen?", "Grund: Innere Medizin und Allgemeinchirurgie. Regel: zusätzlich z. B. Gynäkologie/Geburtshilfe oder Orthopädie. Schwerpunkt: breiter und spezialisierter, z. B. auch Neurologie oder Pädiatrie. Maximal: hoch spezialisierte Fächer, z. B. Herz- oder Neurochirurgie. Keine bundesweit verbindliche Pflichtliste."],
  ["Krankenhausrecht", "Reicht die Bezeichnung Schwerpunktversorger, um eine Klinik für einen STEMI auszuwählen?", "Nein. Entscheidend sind der konkrete Versorgungsauftrag und die aktuell verfügbaren Fähigkeiten, hier insbesondere die Möglichkeit zur sofortigen Herzkatheterversorgung."],
  ["Krankenhausrecht", "Totaler Krankenhausaufnahmevertrag: Wer haftet für den Fehler eines angestellten Arztes?", "Vertraglich haftet der Krankenhausträger für zurechenbare Behandlungsfehler. Der Arzt kann für eine eigene schuldhafte Rechtsgutverletzung zusätzlich deliktisch haften, auch ohne eigenen Vertrag."],
  ["Krankenhausrecht", "Gespaltener Krankenhausaufnahmevertrag: Wer haftet für OP- bzw. Pflegefehler?", "Der Belegarzt haftet vertraglich für Fehler bei seiner Behandlung; der Krankenhausträger für Verletzungen eigener Pflege-, Unterbringungs- oder Organisationspflichten."],
  ["Krankenhausrecht", "Totaler Vertrag mit Arztzusatz: Wer kann für einen Fehler bei der wahlärztlichen Behandlung haften?", "Der Krankenhausträger bleibt für die Behandlung verpflichtet. Der Wahlarzt haftet zusätzlich aus seinem eigenen Vertrag. Bei einer Verletzung beider Pflichten können beide vertraglich haften."],
];

export const sozialFlashcards: LegalFlashcard[] = cards.map(([area, question, answer], i) => ({ id: `recht-sozial-card-${i + 1}`, area, question, answer }));

type QuestionSpec = [string, [string, boolean][], string];
const questions: QuestionSpec[] = [
  ["Jemand verlangt unter Verweis auf Art. 20 GG, dass der Staat ohne weitere Prüfung sämtliche Heimkosten bezahlt. Welche Aussagen treffen zu?", [
    ["Art. 20 Abs. 1 GG gibt allein keinen Anspruch auf Übernahme genau dieser Rechnung.", true],
    ["Das menschenwürdige Existenzminimum ist durch Art. 1 Abs. 1 in Verbindung mit Art. 20 Abs. 1 GG geschützt.", true],
    ["Aus der Gestaltungsfreiheit des Gesetzgebers folgt, dass kein Sozialleistungsanspruch einklagbar ist.", false],
    ["Ob Kosten übernommen werden, ist anhand der einschlägigen Anspruchsvoraussetzungen zu prüfen.", true],
  ], "Staatsziel und konkreter Leistungsanspruch sind zu trennen. Der Gesetzgeber ist gebunden, bestimmt aber in den Sozialgesetzen die konkreten Ansprüche."],
  ["Der Pflegegrad einer Heimbewohnerin ist anerkannt. Die Pflegeversicherung zahlt, Einkommen und einsetzbares Vermögen reichen für den Rest nicht. Welche Einordnung ist richtig?", [
    ["Die Leistung der Pflegeversicherung beruht auf dem Versicherungsprinzip.", true],
    ["Für einen ungedeckten notwendigen Bedarf ist nachrangig Hilfe zur Pflege zu prüfen.", true],
    ["Ein Pflegegrad verpflichtet die Pflegekasse dazu, sämtliche Heimkosten zu tragen.", false],
    ["Hilfe zur Pflege ist eine Versorgungsleistung allein wegen des Alters.", false],
  ], "Versicherungsschutz führt nicht automatisch zu einer Vollkostendeckung. Das Sozialhilfeprinzip greift bei einem gesetzlich anerkannten, anderweitig ungedeckten Bedarf."],
  ["Welche Zuordnungen zu Staatsprinzipien sind richtig?", [
    ["Landesrechtliche Zuständigkeiten für die Krankenhausplanung veranschaulichen den Bundesstaat.", true],
    ["Gerichtliche Überprüfung von Behördenentscheidungen ist Ausdruck des Rechtsstaats.", true],
    ["Dass es kein erbliches Staatsoberhaupt gibt, unterscheidet Rechtsstaat und Sozialstaat.", false],
    ["Wahlen als Form der Ausübung der Staatsgewalt gehören zur Demokratie.", true],
  ], "Bundesstaat betrifft die Aufgabenteilung, Rechtsstaat die Bindung an Recht und Rechtsschutz, Demokratie die Legitimation durch das Volk. Das nicht erbliche Staatsoberhaupt gehört zur Republik."],
  ["Ein NotSan verunglückt auf dem unmittelbaren Arbeitsweg. Eine Kollegin braucht nach einem Freizeitunfall Reha. Welche Schlüsse sind gerechtfertigt?", [
    ["Der unmittelbare Arbeitsweg kann als Wegeunfall unter die gesetzliche Unfallversicherung fallen.", true],
    ["Dasselbe Verletzungsmuster macht den Freizeitunfall automatisch zum Fall der Unfallversicherung.", false],
    ["Beim Privatunfall hängt der zuständige Rehaträger unter anderem vom Rehaziel ab.", true],
    ["Auch eine anerkannte Berufskrankheit kann Leistungen der gesetzlichen Unfallversicherung auslösen.", true],
  ], "Entscheidend ist der rechtliche Zusammenhang mit der versicherten Tätigkeit beziehungsweise der anerkannte Versicherungsfall, nicht allein die Art der Verletzung."],
  ["Ein GKV-Versicherter beantragt wegen längerfristiger Einschränkungen einen Pflegegrad. Welche Schritte und Voraussetzungen sind korrekt?", [
    ["Die Pflegekasse nimmt den Antrag entgegen und beauftragt in der Regel eine Begutachtung durch den Medizinischen Dienst.", true],
    ["Der Medizinische Dienst erteilt den rechtsverbindlichen Pflegegradbescheid.", false],
    ["Für Pflegeleistungen gilt grundsätzlich eine Vorversicherungszeit von zwei Jahren innerhalb der letzten zehn Jahre.", true],
    ["Eine voraussichtlich nur kurze Einschränkung von drei Wochen erfüllt allein schon die gesetzliche Daueranforderung.", false],
  ], "Begutachtung und Entscheidung sind getrennt. Die Pflegekasse entscheidet. Pflegebedürftigkeit muss nach § 14 SGB XI voraussichtlich mindestens sechs Monate bestehen."],
  ["Ein Auszubildender verliert seine Stelle. Er war 14 Monate versicherungspflichtig, verteilt über die letzten 30 Monate, hat sich aber bisher nur arbeitsuchend gemeldet. Welche Aussagen treffen zu?", [
    ["Die reguläre Anwartschaftszeit kann erfüllt sein.", true],
    ["Arbeitsuchendmeldung ersetzt automatisch die erforderliche Arbeitslosmeldung.", false],
    ["Neben der Anwartschaft müssen Arbeitslosigkeit und Arbeitslosmeldung geprüft werden.", true],
    ["Arbeitslosengeld I wird nur gewährt, wenn kein verwertbares Vermögen vorhanden ist.", false],
  ], "Arbeitslosengeld I ist eine Versicherungsleistung. Arbeitsuchendmeldung und Arbeitslosmeldung sind nicht gleichzusetzen."],
  ["Ein kommunales Plankrankenhaus braucht einen Neubau und behandelt gleichzeitig GKV-Versicherte stationär. Welche Zuordnungen sind richtig?", [
    ["Im Grundmodell der dualen Finanzierung ist das Land für die Investitionsförderung zuständig.", true],
    ["Weil die Kommune Trägerin ist, muss sie die stationären Behandlungen anstelle der Krankenkassen finanzieren.", false],
    ["Das Krankenhaus erbringt die Leistung; die behandelten Menschen sind Leistungsempfänger.", true],
    ["Der Bund regelt den Rahmen unter anderem im KHG; die Krankenhausplanung liegt bei den Ländern.", true],
  ], "Trägerschaft, Planung und Finanzierung sind getrennte Fragen. Die Kostenträger finanzieren die Behandlung, die Länder fördern Investitionen."],
  ["Eine Patientin hat einen Vertrag mit dem Krankenhaus für Pflege und Unterbringung und einen eigenen Vertrag mit einem selbstständigen Belegarzt für die Operation. Welche Aussagen treffen zu?", [
    ["Das ist die typische Konstellation eines gespaltenen Krankenhausaufnahmevertrags.", true],
    ["Der Belegarzt schuldet seine ärztliche Behandlung aus dem eigenen Vertrag.", true],
    ["Jeder Fall mit zwei Verträgen ist automatisch ein totaler Vertrag mit Arztzusatz.", false],
    ["Beim totalen Vertrag mit Arztzusatz bleibt das Krankenhaus auch zur Behandlung verpflichtet.", true],
  ], "Nicht die Zahl der Verträge allein entscheidet. Maßgeblich ist, ob das Krankenhaus die allgemeine ärztliche Behandlung selbst schuldet oder sie vertraglich dem Belegarzt zugeordnet ist."],
  ["Ein Thüringer Krankenhaus hat eingeschränkte Kapazitäten. Ein Notfallpatient ist bereits dort und benötigt sofortige Erstversorgung. Was ist rechtlich relevant?", [
    ["Die Pflicht zur Notaufnahme bleibt bei eingeschränkten Behandlungsmöglichkeiten grundsätzlich unberührt.", true],
    ["§ 323c StGB ist anstelle von § 18 ThürKHG die spezielle Aufnahmevorschrift.", false],
    ["Vor einer Verlegung müssen Erstversorgung und weitere notwendige Maßnahmen so abgesichert sein, dass durch die Verlegung keine Gefährdung zu erwarten ist.", true],
    ["Eine Kapazitätsmeldung hebt die Verpflichtung zur Erstversorgung automatisch auf.", false],
  ], "§ 18 ThürKHG regelt die Notfallaufnahme. Versorgungsauftrag und Leistungsfähigkeit sind zu berücksichtigen, heben die Pflicht zur Notaufnahme bei eingeschränkten Möglichkeiten jedoch nicht automatisch auf."],
  ["Ein Angehöriger ruft bei der Pflegekasse an. Später widerspricht der schriftliche Bescheid seinen Erwartungen. Welche Aussagen stimmen?", [
    ["Der Antrag kann auch telefonisch gestellt werden.", true],
    ["Der Medizinische Dienst ist für die Entscheidung über den Antrag zuständig.", false],
    ["Für gesetzlich Versicherte richten sich Widerspruch, Stelle und Frist nach den Angaben im Bescheid.", true],
    ["Privat Pflegeversicherte stellen ihren Antrag bei einer gesetzlichen Pflegekasse.", false],
  ], "Antrag, Begutachtung und Entscheidung sind getrennt. Privat Versicherte wenden sich an ihre Pflegepflichtversicherung."],
  ["Ein Plankrankenhaus ersetzt seine Herzkatheteranlage. Danach werden dort stationäre Eingriffe durchgeführt. Was gehört im dualen Modell wohin?", [
    ["Die Anlage gehört grundsätzlich zu den Investitionskosten.", true],
    ["Die stationären Eingriffe gehören zu den Behandlungskosten der Kostenträger.", true],
    ["Das Land finanziert jeden Eingriff, weil es die Klinikplanung verantwortet.", false],
    ["Ein neuer Versorgungsauftrag ändert die Art der Kosten nicht automatisch.", true],
  ], "Die Länder fördern Investitionen, die Kostenträger finanzieren die Behandlung (§ 4 KHG)."],
  ["Welche Aussagen zu den klassischen Versorgungsstufen sind zutreffend?", [
    ["Innere Medizin und Allgemeinchirurgie sind typisch für die Grundversorgung.", true],
    ["Gynäkologie und Geburtshilfe können die Regelversorgung ergänzen, sind aber keine bundesweit verpflichtende Voraussetzung für das Label.", true],
    ["Jeder Schwerpunktversorger muss bundesweit dieselben Fachabteilungen vorhalten.", false],
    ["Hoch spezialisierte Disziplinen wie Herzchirurgie sind typisch für ein Angebot der Maximalversorgung.", true],
  ], "Die klassische Einteilung beschreibt die zunehmende Breite und Spezialisierung; sie ersetzt keine Krankenhausplanung."],
  ["Klinik A ist als Schwerpunktversorger bekannt, hat aber aktuell kein verfügbares Herzkatheterlabor. Was folgt für eine STEMI-Zuweisung?", [
    ["Die Stufenbezeichnung allein reicht als Eignungsnachweis.", false],
    ["Die aktuell verfügbare Herzkatheterversorgung ist bei der Zielklinikentscheidung entscheidend.", true],
    ["Der konkrete Versorgungsauftrag ist neben der aktuellen Aufnahmefähigkeit relevant.", true],
    ["Ein Fachkrankenhaus steht als fünfte Stufe grundsätzlich über Maximalversorgern.", false],
  ], "Für die präklinische Zuweisung zählen die konkret benötigten und verfügbaren Leistungen."],
  ["Bei einem totalen Aufnahmevertrag verursacht ein angestellter Arzt ohne eigenen Patientenvertrag schuldhaft eine Körperverletzung durch einen Behandlungsfehler. Welche Ansprüche kommen in Betracht?", [
    ["Vertraglicher Schadensersatz gegen den Krankenhausträger.", true],
    ["Ein vertraglicher Anspruch gegen den Arzt entsteht allein durch seine Mitwirkung.", false],
    ["Ein deliktischer Anspruch gegen den Arzt wegen seiner eigenen Rechtsgutverletzung.", true],
    ["Der Träger ist allein deshalb von vertraglicher Haftung befreit, weil ein Mitarbeiter gehandelt hat.", false],
  ], "Der Träger muss sich Pflichtverletzungen von Erfüllungsgehilfen zurechnen lassen (§§ 280, 278 BGB). Der Arzt kann persönlich deliktisch haften (§ 823 BGB)."],
  ["Beim gespaltenen Aufnahmevertrag ist die Operation korrekt, aber ein eigenständiger Pflegefehler der Klinik verursacht einen Schaden. Welche Zuordnung stimmt?", [
    ["Der Krankenhausträger ist Vertragspartner für die Pflege und kann dafür haften.", true],
    ["Der Belegarzt haftet aus seinem Vertrag automatisch für jeden Pflegefehler.", false],
    ["Für einen eigenständigen Behandlungsfehler des Belegarztes wäre dessen eigener Vertrag maßgeblich.", true],
    ["Ohne Arztzusatzvertrag kann grundsätzlich niemand für Pflegefehler haften.", false],
  ], "Beim gespaltenen Vertrag sind Pflichten nach Leistung getrennt. Entscheidend ist, wessen Pflicht den konkreten Fehler betrifft."],
  ["Beim totalen Aufnahmevertrag besteht zusätzlich ein eigener Arztvertrag. Ein Fehler verletzt Pflichten aus beiden Verträgen. Was trifft zu?", [
    ["Der Krankenhausträger bleibt für die Behandlung vertraglich verpflichtet.", true],
    ["Der Arzt kann für die Verletzung eigener Pflichten vertraglich haften.", true],
    ["Der Arztzusatzvertrag befreit den Träger automatisch von vertraglicher Haftung für die Behandlung.", false],
    ["Eine Wahlleistungsvereinbarung allein beweist immer, dass auch ein eigener Arztvertrag besteht.", false],
  ], "Beim totalen Vertrag mit Arztzusatz entsteht eine zusätzliche vertragliche Verpflichtung des Arztes. Die des Trägers entfällt nicht."],
  ["Beim öffentlichen Rettungsdienst in Thüringen bleibt ein Patient mit Thoraxschmerz zu Hause. Später wird ein Herzinfarkt festgestellt. Welche Aussagen sind richtig?", [
    ["Für das Handeln in Ausübung eines öffentlichen Amtes ist Amtshaftung zu prüfen.", true],
    ["Die spätere Infarktdiagnose beweist bereits, dass eine rettungsdienstliche Pflicht verletzt wurde.", false],
    ["Ob ein 12-Kanal-EKG geboten war, ist anhand des damaligen Befunds und des fachlichen Standards zu prüfen.", true],
    ["Nach außen haftet bei Amtshaftung grundsätzlich das Team persönlich.", false],
  ], "Für die Amtshaftung zählen unter anderem die drittbezogene Pflicht, ihre schuldhafte Verletzung und die Kausalität. Ein schlechter Ausgang allein genügt nicht."],
  ["Eine Patientin verstirbt nach schwieriger technischer Rettung und einer zusätzlichen Verzögerung in der Klinik. Wie wird die Haftung geprüft?", [
    ["Präklinische Versorgung und Klinikbehandlung werden rechtlich getrennt geprüft.", true],
    ["Eine lange Rettungszeit beweist unabhängig von den Umständen eine Pflichtverletzung.", false],
    ["Für eine Klinikverzögerung kommen vertragliche und gegebenenfalls deliktische Ansprüche in Betracht.", true],
    ["Es ist zu prüfen, ob eine rechtzeitige Maßnahme im jeweiligen Abschnitt den Schaden verhindert hätte.", true],
  ], "Verantwortlichkeit und Ursachenzusammenhang sind für jeden Abschnitt zu prüfen. Die zeitliche Abfolge belegt keine Kausalität."],
  ["Ein grober Behandlungsfehler war grundsätzlich geeignet, die eingetretene gesundheitliche Verletzung zu verursachen. Was bedeutet § 630h Abs. 5 BGB?", [
    ["Unter diesen Voraussetzungen kann die Ursächlichkeit des Fehlers vermutet werden.", true],
    ["Jeder einfache Behandlungsfehler löst dieselbe Vermutung aus.", false],
    ["Das Unterlassen eines medizinisch gebotenen Befunds kann unter weiteren gesetzlichen Voraussetzungen ebenfalls relevant sein.", true],
    ["Der Eintritt eines Schadens beweist automatisch einen groben Fehler.", false],
  ], "§ 630h Abs. 5 BGB unterscheidet den groben Behandlungsfehler und den qualifizierten Befunderhebungsfehler. Ein schlechter Verlauf reicht dafür nicht."],
  ["Welche Ansprüche kommen nach § 844 BGB bei einer haftungsrechtlich zurechenbaren Tötung in Betracht?", [
    ["Ersatz der Beerdigungskosten für den dazu Verpflichteten.", true],
    ["Ersatz des entgangenen gesetzlichen Unterhalts, wenn die Voraussetzungen vorliegen.", true],
    ["Hinterbliebenengeld bei besonderem persönlichem Näheverhältnis.", true],
    ["Jeder Angehörige erhält ohne weitere Prüfung den gesamten künftigen Verdienst der Verstorbenen.", false],
  ], "§ 844 BGB betrifft unter anderem Beerdigungskosten, Unterhaltsschaden und Hinterbliebenengeld. Die Anspruchsvoraussetzungen sind jeweils einzeln zu prüfen."],
];

export const sozialQuestions: LegalQuestion[] = questions.map(([prompt, options, source], i) => ({
  id: `recht-sozial-q-${i + 1}`, prompt, options: options.map(([text, correct]) => ({ text, correct })), source, difficulty: 3, mode: "multiple",
}));
