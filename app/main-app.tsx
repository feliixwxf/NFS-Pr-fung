"use client";
/* Interactive medical figures use dynamic local assets and native zoom controls. */
/* eslint-disable @next/next/no-img-element */

import { Children, cloneElement, isValidElement, lazy, ReactElement, ReactNode, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { QuestionLearningRecord, QuestionProgress, readQuestionProgress, recordQuestionAnswer, restoreQuestionAnswer, summarizeQuestionProgress, progressMetrics, formatProgressPercent } from "./lib/questionProgress";
import { readCompletedTopics, writeTopicCompletion } from "./lib/topicProgress";
import { activateLocalUser, saveQuestionProgress, saveTopicProgress, syncLearningProgress } from "./lib/cloudProgress";
import { getSupabaseClient } from "./lib/supabaseClient";
import AccountAccess from "./account-access";
import AccessCode from "./access-code";
import AccountProfileSettings, { loadAccountAvatarUrl } from "./account-profile-settings";
import AccountPasswordChange from "./account-password-change";
import TextHighlighter from "./text-highlighter";
import { supplementalQuestions } from "./supplemental-questions";
import { rechtskundeFlashcards, rechtskundeQuestions } from "./rechtskunde-data";
import { kommunikationFlashcards, kommunikationQuestions } from "./kommunikation-data";
import { organisationFlashcards, organisationQuestions } from "./organisation-data";
import { qmFlashcards, qmQuestions } from "./qm-data";
import { terminologyFlashcards, terminologyQuestions } from "./terminologie-data";
import { medicalEnglishFlashcards, medicalEnglishQuestions } from "./medical-english-data";
import { wissenschaftFlashcards, wissenschaftQuestions } from "./wissenschaftliches-arbeiten-data";
import { verdauungQuestions } from "./verdauung-data";
import { diagnostikFlashcards, diagnostikQuestions } from "./diagnostik-data";
import { hygieneFlashcards, hygieneQuestions } from "./hygiene-data";
import { pharmakologieFlashcards, pharmakologieQuestions } from "./pharmakologie-data";
import { hyperventilationFlashcards, hyperventilationQuestions } from "./hyperventilation-data";
import { geburtFlashcards, geburtQuestions } from "./geburt-data";
import { abdominaltraumaFlashcards, abdominaltraumaQuestions } from "./abdominaltrauma-data";
import { thoraxtraumaFlashcards, thoraxtraumaQuestions } from "./thoraxtrauma-data";
import { gallensteinkolikFlashcards, gallensteinkolikQuestions } from "./gallensteinkolik-data";
import { wirbelsaeulentraumaFlashcards, wirbelsaeulentraumaQuestions } from "./wirbelsaeulentrauma-data";
import { extremitaetentraumaFlashcards, extremitaetentraumaQuestions } from "./extremitaetentrauma-data";
import { eugFlashcards, eugQuestions } from "./eug-data";
import { lungenoedemFlashcards, lungenoedemQuestions } from "./lungenoedem-data";
import { rippenfrakturFlashcards, rippenfrakturQuestions } from "./rippenfraktur-data";
import { verbrennungFlashcards, verbrennungQuestions } from "./verbrennung-data";
import { bronchoFlashcards, bronchoQuestions } from "./bronchoobstruktion-data";
import { pneumonieFlashcards, pneumonieQuestions } from "./pneumonie-data";
import { unterkuehlungFlashcards, unterkuehlungQuestions } from "./unterkuehlung-data";
import { krampfanfallFlashcards, krampfanfallQuestions } from "./krampfanfall-data";
import { krampfanfallKindFlashcards, krampfanfallKindQuestions } from "./krampfanfall-kind-data";
import { vorhofflimmernFlashcards, vorhofflimmernQuestions } from "./vorhofflimmern-data";
import { hypertensiverNotfallFlashcards, hypertensiverNotfallQuestions } from "./hypertensiver-notfall-data";
import { pseudokruppEpiglottitisFlashcards, pseudokruppEpiglottitisQuestions } from "./pseudokrupp-epiglottitis-data";
import { anginaPectorisFlashcards, anginaPectorisQuestions } from "./angina-pectoris-data";
import { myokardinfarktFlashcards, myokardinfarktQuestions } from "./myokardinfarkt-data";
import { venenthromboseFlashcards, venenthromboseQuestions } from "./venenthrombose-data";
import { pavkFlashcards, pavkQuestions } from "./pavk-data";
import { opiatintoxikationFlashcards, opiatintoxikationQuestions } from "./opiatintoxikation-data";
import { polytraumaFlashcards, polytraumaQuestions } from "./polytrauma-data";
import { akutesAbdomenFlashcards, akutesAbdomenQuestions } from "./akutes-abdomen-data";
import { pankreatitisFlashcards, pankreatitisQuestions } from "./pankreatitis-data";
import { ulkusblutungFlashcards, ulkusblutungQuestions } from "./ulkusblutung-data";
import { schussverletzungFlashcards, schussverletzungQuestions } from "./schussverletzung-data";
import { stichverletzungFlashcards, stichverletzungQuestions } from "./stichverletzung-data";
import { explosionsverletzungFlashcards, explosionsverletzungQuestions } from "./explosionsverletzung-data";
import { amputationsverletzungFlashcards, amputationsverletzungQuestions } from "./amputationsverletzung-data";
import { alkoholintoxikationFlashcards, alkoholintoxikationQuestions } from "./alkoholintoxikation-data";
import { instabileBradykardieFlashcards, instabileBradykardieQuestions } from "./instabile-bradykardie-data";
import { herzrhythmusstoerungenFlashcards, herzrhythmusstoerungenQuestions } from "./herzrhythmusstoerungen-data";
import { herzbeuteltamponadeFlashcards, herzbeuteltamponadeQuestions } from "./herzbeuteltamponade-data";
import { elektrounfallFlashcards, elektrounfallQuestions } from "./elektrounfall-data";
import { beckentraumaFlashcards, beckentraumaQuestions } from "./beckentrauma-data";
import { barotraumaFlashcards, barotraumaQuestions } from "./barotrauma-data";
import { anaphylaxieFlashcards, anaphylaxieQuestions } from "./anaphylaxie-data";
import { schockFlashcards, schockQuestions } from "./schock-data";
import MedicationPreparation from "./medication-preparation";
import { topicSearchScore } from "./lib/contentSearch";
import { dueQuestionIds } from "./lib/questionProgress";
import type { DailyQuestionRound } from "./learning-plan";
import { buildBalancedRound, markTopicOpened, readBookmarks, readTopicActivity, stableQuestionKey, writeBookmarks } from "./lib/learningQol";
import { oralTopicReferenceLabel } from "./lib/oralTopicReferences";
import { toggleMultipleChoiceSelection } from "./lib/multipleChoiceSelection";
import { SourceFigure, VfaFigure } from "./oral-lesson-ui";
import { deleteMultipleChoiceSession, getActiveLearningUserId, loadMultipleChoiceSession, saveMultipleChoiceSession } from "./lib/cloudProgress";
import { hydratePersonalFeatures, markPersonalFeaturesDirty, notifyPersonalFeatureChanged, PERSONAL_FEATURES_CHANGED_EVENT, readLastLearningLocation, recordLastLearningLocation, savePersonalFeatures } from "./lib/personalFeatureSync";

const AiExamTutor = lazy(() => import("./ai-exam-tutor"));
const LearningPlan = lazy(() => import("./learning-plan"));
const KommunikationLesson = lazy(() => import("./kommunikation-lesson"));
const OrganisationLesson = lazy(() => import("./organisation-lesson"));
const QmLesson = lazy(() => import("./qm-lesson"));
const TerminologyLesson = lazy(() => import("./terminologie-lesson"));
const MedicalEnglishLesson = lazy(() => import("./medical-english-lesson"));
const WissenschaftlichesArbeitenLesson = lazy(() => import("./wissenschaftliches-arbeiten-lesson"));
const DiagnostikLesson = lazy(() => import("./diagnostik-lesson"));
const HygieneLesson = lazy(() => import("./hygiene-lesson"));
const PharmakologieLesson = lazy(() => import("./pharmakologie-lesson"));
const WrittenStateExam = lazy(() => import("./written-state-exam"));
const ExamPreparation2026 = lazy(() => import("./exam-preparation-2026"));
const WirbelsaeulentraumaLesson = lazy(() => import("./wirbelsaeulentrauma-lesson"));
const ExtremitaetentraumaLesson = lazy(() => import("./extremitaetentrauma-lesson"));
const EugLesson = lazy(() => import("./eug-lesson"));
const LungenoedemLesson = lazy(() => import("./lungenoedem-lesson"));
const RippenfrakturLesson = lazy(() => import("./rippenfraktur-lesson"));
const VerbrennungLesson = lazy(() => import("./verbrennung-lesson"));
const BronchoobstruktionLesson = lazy(() => import("./bronchoobstruktion-lesson"));
const PneumonieLesson = lazy(() => import("./pneumonie-lesson"));
const UnterkuehlungLesson = lazy(() => import("./unterkuehlung-lesson"));
const KrampfanfallLesson = lazy(() => import("./krampfanfall-lesson"));
const KrampfanfallKindLesson = lazy(() => import("./krampfanfall-kind-lesson"));
const VorhofflimmernLesson = lazy(() => import("./vorhofflimmern-lesson"));
const HypertensiverNotfallLesson = lazy(() => import("./hypertensiver-notfall-lesson"));
const PseudokruppEpiglottitisLesson = lazy(() => import("./pseudokrupp-epiglottitis-lesson"));
const AnginaPectorisLesson = lazy(() => import("./angina-pectoris-lesson"));
const MyokardinfarktLesson = lazy(() => import("./myokardinfarkt-lesson"));
const VenenthromboseLesson = lazy(() => import("./venenthrombose-lesson"));
const PavkLesson = lazy(() => import("./pavk-lesson"));
const OpiatintoxikationLesson = lazy(() => import("./opiatintoxikation-lesson"));
const PolytraumaLesson = lazy(() => import("./polytrauma-lesson"));
const AkutesAbdomenLesson = lazy(() => import("./akutes-abdomen-lesson"));
const PankreatitisLesson = lazy(() => import("./pankreatitis-lesson"));
const UlkusblutungLesson = lazy(() => import("./ulkusblutung-lesson"));
const SchussverletzungLesson = lazy(() => import("./schussverletzung-lesson"));
const StichverletzungLesson = lazy(() => import("./stichverletzung-lesson"));
const ExplosionsverletzungLesson = lazy(() => import("./explosionsverletzung-lesson"));
const AmputationsverletzungLesson = lazy(() => import("./amputationsverletzung-lesson"));
const AlkoholintoxikationLesson = lazy(() => import("./alkoholintoxikation-lesson"));
const InstabileBradykardieLesson = lazy(() => import("./instabile-bradykardie-lesson"));
const HerzrhythmusstoerungenLesson = lazy(() => import("./herzrhythmusstoerungen-lesson"));
const HerzbeuteltamponadeLesson = lazy(() => import("./herzbeuteltamponade-lesson"));
const ElektrounfallLesson = lazy(() => import("./elektrounfall-lesson"));
const BeckentraumaLesson = lazy(() => import("./beckentrauma-lesson"));
const BarotraumaLesson = lazy(() => import("./barotrauma-lesson"));
const AnaphylaxieLesson = lazy(() => import("./anaphylaxie-lesson"));
const SchockLesson = lazy(() => import("./schock-lesson"));
const ApoplexLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.ApoplexLesson })));
const AcsLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.AcsLesson })));
const ShtLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.ShtLesson })));
const LaeLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.LaeLesson })));
const ThoraxtraumaLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.ThoraxtraumaLesson })));
const AbdominaltraumaLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.AbdominaltraumaLesson })));
const GallensteinkolikLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.GallensteinkolikLesson })));
const NierensteinkolikLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.NierensteinkolikLesson })));
const HypoglykaemieLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.HypoglykaemieLesson })));
const HyperventilationLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.HyperventilationLesson })));
const GeburtLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.GeburtLesson })));
const HodentorsionLesson = lazy(() => import("./core-oral-lessons").then((module) => ({ default: module.HodentorsionLesson })));
const MedicationTrainer = lazy(() => import("./medikamentenrechnen/MedicationTrainer"));
const AnatomyLibrary = lazy(() => import("./anatomy-library"));
const MedicationEffectsLibrary = lazy(() => import("./medication-effects-library"));

const oralLessonPrefetchers: Partial<Record<number, () => Promise<unknown>>> = {
  0: () => import("./myokardinfarkt-lesson"), 1: () => import("./angina-pectoris-lesson"), 5: () => import("./pneumonie-lesson"),
  6: () => import("./venenthrombose-lesson"), 8: () => import("./ulkusblutung-lesson"), 9: () => import("./bronchoobstruktion-lesson"),
  12: () => import("./bronchoobstruktion-lesson"), 13: () => import("./hypertensiver-notfall-lesson"), 14: () => import("./akutes-abdomen-lesson"),
  15: () => import("./wirbelsaeulentrauma-lesson"), 16: () => import("./instabile-bradykardie-lesson"), 19: () => import("./amputationsverletzung-lesson"),
  20: () => import("./beckentrauma-lesson"), 21: () => import("./lungenoedem-lesson"), 22: () => import("./extremitaetentrauma-lesson"),
  23: () => import("./vorhofflimmern-lesson"), 24: () => import("./krampfanfall-lesson"), 25: () => import("./schussverletzung-lesson"),
  27: () => import("./elektrounfall-lesson"), 28: () => import("./anaphylaxie-lesson"), 29: () => import("./krampfanfall-kind-lesson"),
  30: () => import("./polytrauma-lesson"), 31: () => import("./stichverletzung-lesson"), 32: () => import("./schock-lesson"),
  33: () => import("./rippenfraktur-lesson"), 34: () => import("./barotrauma-lesson"), 35: () => import("./verbrennung-lesson"),
  36: () => import("./alkoholintoxikation-lesson"), 37: () => import("./opiatintoxikation-lesson"), 40: () => import("./pavk-lesson"),
  41: () => import("./eug-lesson"), 43: () => import("./explosionsverletzung-lesson"), 44: () => import("./pankreatitis-lesson"),
  45: () => import("./herzrhythmusstoerungen-lesson"), 46: () => import("./unterkuehlung-lesson"), 47: () => import("./herzbeuteltamponade-lesson"),
  48: () => import("./pseudokrupp-epiglottitis-lesson"),
  2: () => import("./core-oral-lessons"), 3: () => import("./core-oral-lessons"), 4: () => import("./core-oral-lessons"),
  7: () => import("./core-oral-lessons"), 10: () => import("./core-oral-lessons"), 11: () => import("./core-oral-lessons"),
  17: () => import("./core-oral-lessons"), 18: () => import("./core-oral-lessons"), 26: () => import("./core-oral-lessons"),
  38: () => import("./core-oral-lessons"), 39: () => import("./core-oral-lessons"), 42: () => import("./core-oral-lessons"),
};
const prefetchedOralLessons = new Set<number>();
function prefetchOralLesson(topicIndex: number) {
  const loader = oralLessonPrefetchers[topicIndex];
  if (!loader || prefetchedOralLessons.has(topicIndex)) return;
  prefetchedOralLessons.add(topicIndex);
  void loader().catch(() => prefetchedOralLessons.delete(topicIndex));
}

type View = "start" | "plan" | "oral" | "written" | "quiz" | "progress" | "medication" | "medication-effects" | "anatomy";
type TrainingTopic = "schock" | "elektrounfall" | "anaphylaxie" | "barotrauma" | "beckentrauma" | "amputationsverletzung" | "instabile-bradykardie" | "herzrhythmusstoerungen" | "herzbeuteltamponade" | "akutes-abdomen" | "akute-pankreatitis" | "ulkusblutung" | "schussverletzung" | "stichverletzung" | "explosionsverletzung" | "alkoholintoxikation" | "opiatintoxikation" | "venenthrombose" | "pavk" | "myokardinfarkt" | "polytrauma" | "bronchoobstruktion" | "pneumonie" | "pseudokrupp-epiglottitis" | "hypertensiver-notfall" | "vorhofflimmern" | "krampfanfall-kind" | "krampfanfall" | "unterkuehlung" | "rippenfraktur" | "verbrennung" | "lungenoedem" | "eug" | "extremitaetentrauma" | "wirbelsaeulentrauma" | "angina-pectoris" | "acs" | "apoplex" | "sht" | "lae" | "hyperventilation" | "geburt" | "thoraxtrauma" | "abdominaltrauma" | "hypoglykaemie" | "gallensteinkolik" | "nierensteinkolik" | "hodentorsion" | "rechtskunde" | "kommunikation" | "organisation" | "qualitaetsmanagement" | "terminologie" | "medical-english" | "diagnostik" | "hygiene" | "pharmakologie" | "wissenschaftliches-arbeiten";
type ReviewMode = "wrong" | "once" | "twice" | "due" | null;

const topics = [
  "Myokardinfarkt", "Angina Pectoris", "Akutes Koronarsyndrom", "Apoplex", "Schädelhirntrauma",
  "Pneumonie", "Venenthrombose", "Lungenembolie", "Ulkusblutung", "Chronisch obstruktive Lungenerkrankung (COPD)",
  "Hyperventilationssyndrom", "Geburt", "Asthmaanfall", "Hypertensiver Notfall", "Akutes Abdomen",
  "Wirbelsäulentrauma", "Instabile Bradykardie", "Thoraxtrauma", "Abdominaltrauma", "Amputationsverletzung",
  "Beckentrauma", "Lungenödem (kardial)", "Extremitätentrauma", "Vorhofflimmern", "Krampfanfall",
  "Schussverletzungen", "Hypoglykämie", "Elektrounfall", "Anaphylaktischer Schock", "Krampfanfall Kind (< 30 kg)",
  "Polytrauma", "Stichverletzungen", "Schock", "Rippenfraktur", "Barotrauma", "Verbrennung / Verbrühung",
  "Alkoholintoxikation", "Opiatintoxikation", "Gallensteinkolik", "Nierensteinkolik", "Periphere arterielle Verschlusskrankheit",
  "Extrauteringravidität (EUG)", "Hodentorsion", "Explosionsverletzungen", "Akute Pankreatitis", "Herzrhythmusstörungen",
  "Unterkühlung / Erfrierung", "Herzbeuteltamponade", "Pseudokrupp vs. Epiglottitis",
] as const;

const topicGroups = [
  { name: "Herz & Kreislauf", icon: "♥", topicNumbers: [1, 2, 3, 7, 8, 14, 17, 22, 24, 33, 41, 46, 48] },
  { name: "Trauma & Verletzungen", icon: "+", topicNumbers: [5, 16, 18, 19, 20, 21, 23, 26, 28, 31, 32, 34, 35, 36, 44] },
  { name: "Gynäkologie & Geburt", icon: "♀", topicNumbers: [12, 42] },
  { name: "Urologie & männliches Geschlecht", icon: "♂", topicNumbers: [40, 43] },
  { name: "Atmung & Atemwege", icon: "◎", topicNumbers: [6, 10, 11, 13] },
  { name: "Neurologie", icon: "⌁", topicNumbers: [4, 25] },
  { name: "Abdomen & Verdauung", icon: "◇", topicNumbers: [9, 15, 39, 45] },
  { name: "Pädiatrie", icon: "✦", topicNumbers: [30, 49] },
  { name: "Stoffwechsel & Allergie", icon: "△", topicNumbers: [27, 29] },
  { name: "Intoxikationen", icon: "!", topicNumbers: [37, 38] },
  { name: "Umwelt & Temperatur", icon: "❄", topicNumbers: [47] },
] as const;

const READY_TOPIC_NUMBERS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49]);

const chapterSections = [
  { title: "Definition oder Erklärung", hint: "Wichtiger, eng verbundener physiologischer Zusammenhang" },
  { title: "Anatomie und Physiologie", hint: "Betroffenes Organ, Körperteil oder Organsystem" },
  { title: "Ursachen, Entstehung und Pathophysiologie", hint: "Ursachen und weiterführende pathophysiologische Zusammenhänge" },
  { title: "Symptome der Arbeitsdiagnose", hint: "Stützende Symptome und Begründung" },
  { title: "Komplikationen und Gefahren", hint: "Auf das Notfallbild bezogene Risiken mit Begründung" },
  { title: "Einsatzmaterialien", hint: "Benötigte Materialien und begründete Auswahl" },
  { title: "Erstmaßnahmen und Diagnostik", hint: "Basismaßnahmen, ABCDE, SAMPLER(S), OPQRST, FAST und weitere Diagnostik" },
  { title: "Differenzialdiagnosen und Entscheidungsfindung", hint: "Verifizierung und Entscheidung für oder gegen weitere Maßnahmen" },
  { title: "Weitere Maßnahmen", hint: "Therapie, geltende VFA, rechtliche Aspekte, Vorbereitung und Durchführung" },
] as const;

const nav = [
  { id: "start" as View, label: "Start", icon: "⌂" },
  { id: "plan" as View, label: "Mein Lernplan", icon: "☼" },
  { id: "oral" as View, label: "Mündlich", icon: "◫" },
  { id: "written" as View, label: "Schriftlich", icon: "✎" },
  { id: "anatomy" as View, label: "Anatomie", icon: "◇" },
  { id: "quiz" as View, label: "MC-Training", icon: "✓" },
  { id: "medication" as View, label: "Medikamentenrechnen", icon: "💉" },
  { id: "medication-effects" as View, label: "Medikamentenwirkung", icon: "✦" },
  { id: "progress" as View, label: "Fortschritt", icon: "↗" },
];
const mobileNavGroups: { label: string; items: View[] }[] = [
  { label: "Lernen", items: ["start", "plan"] },
  { label: "Prüfungsbereiche", items: ["oral", "written", "anatomy", "quiz"] },
  { label: "Medikamente", items: ["medication-effects", "medication"] },
  { label: "Auswertung", items: ["progress"] },
];
const mobileNavLabels: Partial<Record<View, string>> = {
  plan: "Lernplan",
  "medication-effects": "Wirkung",
  medication: "Rechnen",
  progress: "Lernstand",
};
const topicSlugByIndex: Record<number, string> = { 0: "myokardinfarkt", 1: "angina-pectoris", 2: "acs", 3: "apoplex", 4: "sht", 5: "pneumonie", 6: "venenthrombose", 7: "lae", 8: "ulkusblutung", 9: "copd", 10: "hyperventilation", 11: "geburt", 12: "asthma", 13: "hypertensiver-notfall", 14: "akutes-abdomen", 15: "wirbelsaeulentrauma", 16: "instabile-bradykardie", 17: "thoraxtrauma", 18: "abdominaltrauma", 19: "amputationsverletzung", 20: "beckentrauma", 21: "lungenoedem", 22: "extremitaetentrauma", 23: "vorhofflimmern", 24: "krampfanfall", 25: "schussverletzung", 26: "hypoglykaemie", 27: "elektrounfall", 28: "anaphylaxie", 29: "krampfanfall-kind", 30: "polytrauma", 31: "stichverletzung", 32: "schock", 33: "rippenfraktur", 34: "barotrauma", 35: "verbrennung", 36: "alkoholintoxikation", 37: "opiatintoxikation", 38: "gallensteinkolik", 39: "nierensteinkolik", 40: "pavk", 41: "eug", 42: "hodentorsion", 43: "explosionsverletzung", 44: "akute-pankreatitis", 45: "herzrhythmusstoerungen", 46: "unterkuehlung", 47: "herzbeuteltamponade", 48: "pseudokrupp-epiglottitis" };
const topicIndexBySlug: Record<string, number> = { ...Object.fromEntries(Object.entries(topicSlugByIndex).map(([index, slug]) => [slug, Number(index)])), "thema-14": 13 };

const timeFormatter = new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });

function HeaderClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const updateTime = () => setNow(new Date());
    updateTime();
    const interval = window.setInterval(updateTime, 1000);
    document.addEventListener("visibilitychange", updateTime);
    window.addEventListener("focus", updateTime);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", updateTime);
      window.removeEventListener("focus", updateTime);
    };
  }, []);

  return (
    <time className="header-clock" dateTime={now?.toISOString()} aria-label={now ? `Aktuelle Uhrzeit: ${timeFormatter.format(now)} Uhr` : "Aktuelle Uhrzeit wird geladen"}>
      <span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg></span>
      {now ? timeFormatter.format(now) : "--:--:--"}
    </time>
  );
}

function AppLoadingScreen({ compact = false }: { compact?: boolean }) {
  return <main className={compact ? "content-loading-screen" : "loading-screen"} role="status" aria-live="polite" aria-label="Lernbereich wird geladen">
    <div className="loading-mark" aria-hidden="true">N</div>
    <div className="loading-copy">
      <b>{compact ? "Kapitel wird geöffnet" : "NotSan Prüfung wird vorbereitet"}</b>
      <span>{compact ? "Die benötigten Lerninhalte werden geladen …" : "Lernstand und Inhalte werden geladen …"}</span>
    </div>
    <div className="loading-progress" aria-hidden="true"><i /></div>
  </main>;
}

export default function Home() {
  const [signedIn, setSignedIn] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>("start");
  const [trainingTopic, setTrainingTopic] = useState<TrainingTopic | null>(null);
  const [reviewMode, setReviewMode] = useState<ReviewMode>(null);
  const [reviewQuestionId, setReviewQuestionId] = useState<string | null>(null);
  const [dailyQuestionRound, setDailyQuestionRound] = useState<DailyQuestionRound | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const [questionProgress, setQuestionProgress] = useState<QuestionProgress>({});
  const [completedTopics, setCompletedTopics] = useState<number[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerMenuVisible, setHeaderMenuVisible] = useState(true);
  const headerMenuButtonRef = useRef<HTMLButtonElement>(null);
  const floatingMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLElement>(null);
  const menuOpenerRef = useRef<HTMLButtonElement | null>(null);
  const pendingTopScrollRef = useRef(false);
  const [accountUserId, setAccountUserId] = useState<string | null>(null);
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [accountAvatarUrl, setAccountAvatarUrl] = useState<string | null>(null);
  const [codeAccess, setCodeAccess] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"local" | "syncing" | "synced" | "error">("local");
  const [passwordSetupKind, setPasswordSetupKind] = useState<"invite" | "recovery" | null>(null);
  const [passwordResetBusy, setPasswordResetBusy] = useState(false);
  const [passwordResetMessage, setPasswordResetMessage] = useState("");
  const [personalFeatureVersion, setPersonalFeatureVersion] = useState(0);
  const contentLocationRef = useRef("start:none:none");

  const scrollToPageTop = () => {
    pendingTopScrollRef.current = true;
    const apply = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      document.querySelector<HTMLElement>(".main-content")?.scrollTo({ top: 0, left: 0, behavior: "auto" });
    };
    apply();
    window.requestAnimationFrame(() => {
      apply();
      window.requestAnimationFrame(() => {
        apply();
        pendingTopScrollRef.current = false;
      });
    });
  };

  // Der persistierte Lernstand ist erst im Browser verfügbar und wird einmalig hydriert.
  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    const alignInitialViewport = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollLeft = 0;
      document.body.scrollLeft = 0;
      document.querySelector<HTMLElement>(".main-content")?.scrollTo({ top: 0, left: 0, behavior: "auto" });
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuestionProgress(readQuestionProgress());
    setCompletedTopics(readCompletedTopics());
    localStorage.removeItem("notsan-learned");
    localStorage.removeItem("notsan-last-score");
    void fetch("/api/access-code", { cache: "no-store" })
      .then((response) => {
        if (response.ok) {
          setCodeAccess(true);
          setSignedIn(true);
        }
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
    const path = window.location.pathname;
    if (path === "/medikamentenrechnen") setView("medication");
    else if (path === "/medikamentenwirkung") setView("medication-effects");
    else if (path.startsWith("/anatomie")) setView("anatomy");
    else if (path.startsWith("/muendlich/")) { setView("oral"); setSelectedTopic(topicIndexBySlug[path.split("/")[2]] ?? null); }
    else if (path === "/muendlich") setView("oral");
    else if (path.startsWith("/schriftlich")) setView("written");
    else if (path.startsWith("/mc/")) { setView("quiz"); setTrainingTopic(path.split("/")[2] as TrainingTopic); }
    else if (path === "/mc") setView("quiz");
    else if (path === "/fortschritt") setView("progress");
    else if (path === "/lernplan") setView("plan");
    else if (path === "/falltraining") setView("plan");
    let secondFrame = 0;
    const initialFrame = window.requestAnimationFrame(() => { secondFrame = window.requestAnimationFrame(alignInitialViewport); });
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.cancelAnimationFrame(secondFrame);
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  useEffect(() => {
    if (!accountUserId) return;
    let active = true;
    let hydrated = false;
    let pendingChange = false;
    let saveTimer = 0;
    const save = () => {
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => { void savePersonalFeatures(accountUserId).catch(() => undefined); }, 500);
    };
    const onFeatureChange = () => {
      if (!hydrated) { pendingChange = true; return; }
      markPersonalFeaturesDirty(accountUserId);
      save();
    };
    const onOnline = () => save();
    window.addEventListener(PERSONAL_FEATURES_CHANGED_EVENT, onFeatureChange);
    window.addEventListener("online", onOnline);
    void hydratePersonalFeatures(accountUserId).then((changed) => {
      if (!active) return;
      hydrated = true;
      if (changed) setPersonalFeatureVersion((current) => current + 1);
      if (pendingChange && !changed) {
        markPersonalFeaturesDirty(accountUserId);
        save();
      }
    }).catch(() => { hydrated = true; });
    return () => {
      active = false;
      window.clearTimeout(saveTimer);
      window.removeEventListener(PERSONAL_FEATURES_CHANGED_EVENT, onFeatureChange);
      window.removeEventListener("online", onOnline);
    };
  }, [accountUserId]);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery") || new URLSearchParams(window.location.search).get("password-reset") === "1";
    if (isRecovery) queueMicrotask(() => setPasswordSetupKind("recovery"));
    else if (window.location.hash.includes("type=invite")) queueMicrotask(() => setPasswordSetupKind("invite"));
    const client = getSupabaseClient();
    if (!client) return;
    let active = true;
    let currentUserId: string | null = null;
    let syncGeneration = 0;
    const restore = async (userId: string, email?: string) => {
      if (currentUserId === userId) return;
      currentUserId = userId;
      const generation = ++syncGeneration;
      setAccountUserId(userId);
      setAccountEmail(email || null);
      void loadAccountAvatarUrl(userId).then((url) => { if (active) setAccountAvatarUrl(url); });
      setSignedIn(true);
      setSyncStatus("syncing");
      try {
        const result = await syncLearningProgress(userId);
        if (!active || generation !== syncGeneration) return;
        setQuestionProgress(result.questionProgress);
        setCompletedTopics(result.completedTopics);
        setSyncStatus("synced");
      } catch {
        if (!active || generation !== syncGeneration) return;
        activateLocalUser(userId);
        setQuestionProgress(readQuestionProgress());
        setCompletedTopics(readCompletedTopics());
        setSyncStatus("error");
      }
    };
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY") setPasswordSetupKind("recovery");
      else if (window.location.hash.includes("type=invite")) setPasswordSetupKind("invite");
      if (session?.user) {
        queueMicrotask(() => { if (active) void restore(session.user.id, session.user.email); });
      } else if (event === "SIGNED_OUT") {
        currentUserId = null;
        syncGeneration++;
        activateLocalUser(null);
        setAccountUserId(null);
        setAccountEmail(null);
        setAccountAvatarUrl(null);
        setQuestionProgress(readQuestionProgress());
        setCompletedTopics(readCompletedTopics());
        setSyncStatus("local");
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!profileOpen && !mobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") { setProfileOpen(false); setMobileMenuOpen(false); } };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [profileOpen, mobileMenuOpen]);

  useEffect(() => {
    const updateHeaderMenuVisibility = () => {
      setHeaderMenuVisible(window.scrollY < 66);
    };
    updateHeaderMenuVisibility();
    window.addEventListener("scroll", updateHeaderMenuVisibility, { passive: true });
    window.addEventListener("resize", updateHeaderMenuVisibility);
    return () => {
      window.removeEventListener("scroll", updateHeaderMenuVisibility);
      window.removeEventListener("resize", updateHeaderMenuVisibility);
    };
  }, [signedIn]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const scrollY = window.scrollY;
    const previousStyles = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    };
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    const menu = mobileMenuRef.current;
    const menuOpener = menuOpenerRef.current;
    const floatingTrigger = floatingMenuButtonRef.current;
    const headerTrigger = headerMenuButtonRef.current;
    const focusable = menu?.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    focusable?.[0]?.focus({ preventScroll: true });
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    menu?.addEventListener("keydown", trapFocus);
    return () => {
      menu?.removeEventListener("keydown", trapFocus);
      document.body.style.overflow = previousStyles.overflow;
      document.body.style.position = previousStyles.position;
      document.body.style.top = previousStyles.top;
      document.body.style.width = previousStyles.width;
      if (pendingTopScrollRef.current) window.scrollTo(0, 0);
      else window.scrollTo(0, scrollY);
      window.requestAnimationFrame(() => {
        const visibleTrigger = [menuOpener, floatingTrigger, headerTrigger].find((candidate) => {
          if (!candidate?.isConnected || !candidate.getClientRects().length) return false;
          const rect = candidate.getBoundingClientRect();
          return rect.bottom > 0 && rect.top < window.innerHeight;
        });
        visibleTrigger?.focus({ preventScroll: true });
      });
    };
  }, [mobileMenuOpen]);

  // Content changes behave like route changes; menu toggles intentionally do not.
  useEffect(() => {
    const contentLocation = `${view}:${selectedTopic ?? "none"}:${trainingTopic ?? "none"}`;
    if (contentLocationRef.current !== contentLocation) {
      contentLocationRef.current = contentLocation;
      scrollToPageTop();
    }
  }, [view, selectedTopic, trainingTopic]);

  const openMobileMenu = (opener: HTMLButtonElement) => {
    menuOpenerRef.current = opener;
    setProfileOpen(false);
    setMobileMenuOpen(true);
  };

  useEffect(() => {
    const restoreViewFromPath = () => {
      scrollToPageTop();
      const query = new URLSearchParams(window.location.search);
      const due = window.location.pathname === "/mc" && query.get("filter") === "faellig";
      setReviewMode(due ? "due" : null);
      setReviewQuestionId(due ? query.get("frage") : null);
      if (!due || query.has("frage")) setDailyQuestionRound(null);
      if (window.location.pathname.startsWith("/anatomie")) setView("anatomy");
      else if (window.location.pathname === "/medikamentenrechnen") setView("medication");
      else if (window.location.pathname === "/medikamentenwirkung") setView("medication-effects");
      else if (window.location.pathname.startsWith("/muendlich/")) { setView("oral"); setSelectedTopic(topicIndexBySlug[window.location.pathname.split("/")[2]] ?? null); }
      else if (window.location.pathname === "/muendlich") setView("oral");
      else if (window.location.pathname.startsWith("/schriftlich")) setView("written");
      else if (window.location.pathname.startsWith("/mc/")) { setView("quiz"); setTrainingTopic(window.location.pathname.split("/")[2] as TrainingTopic); }
      else if (window.location.pathname === "/mc") { setView("quiz"); setTrainingTopic(null); }
      else if (window.location.pathname === "/fortschritt") setView("progress");
      else if (window.location.pathname === "/lernplan") setView("plan");
      else if (window.location.pathname === "/falltraining") setView("plan");
      else setView("start");
    };
    // The initial route also needs the query parameters used by review links.
    restoreViewFromPath();
    window.addEventListener("popstate", restoreViewFromPath);
    return () => window.removeEventListener("popstate", restoreViewFromPath);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeOnWideScreen = () => { if (window.innerWidth > 1400) setMobileMenuOpen(false); };
    window.addEventListener("resize", closeOnWideScreen);
    return () => window.removeEventListener("resize", closeOnWideScreen);
  }, [mobileMenuOpen]);

  const changeView = (nextView: View) => { scrollToPageTop(); setProfileOpen(false); setMobileMenuOpen(false); setView(nextView); setSelectedTopic(null); const paths: Record<View, string> = { start: "/", plan: "/lernplan", oral: "/muendlich", written: "/schriftlich", quiz: "/mc", progress: "/fortschritt", medication: "/medikamentenrechnen", "medication-effects": "/medikamentenwirkung", anatomy: "/anatomie" }; window.history.pushState({}, "", paths[nextView]); if (nextView === "quiz") { setTrainingTopic(null); setReviewMode(null); } };
  const openTraining = (topic: TrainingTopic, mode: ReviewMode = null) => { scrollToPageTop(); setTrainingTopic(topic); setReviewMode(mode); setReviewQuestionId(null); setView("quiz"); setSelectedTopic(null); window.history.pushState({}, "", `/mc/${topic}`); };
  const resumeLearning = (path: string) => {
    scrollToPageTop();
    setProfileOpen(false);
    setMobileMenuOpen(false);
    if (path.startsWith("/muendlich/")) {
      setView("oral");
      setSelectedTopic(topicIndexBySlug[path.split("/")[2]] ?? null);
    } else if (path.startsWith("/schriftlich")) {
      setView("written");
      setSelectedTopic(null);
    }
    window.history.pushState({}, "", path);
  };
  const openDueReview = (selection: string | DailyQuestionRound) => {
    const questionId = typeof selection === "string" ? selection : null;
    scrollToPageTop();
    setTrainingTopic(null);
    setReviewMode("due");
    setReviewQuestionId(questionId);
    setDailyQuestionRound(typeof selection === "string" ? null : selection);
    setView("quiz");
    setSelectedTopic(null);
    window.history.pushState({}, "", questionId ? `/mc?filter=faellig&frage=${encodeURIComponent(questionId)}` : "/mc?filter=faellig");
  };
  const toggleTopicComplete = (topicNumber: number) => {
    setCompletedTopics((current) => {
      const completed = !current.includes(topicNumber);
      const next = completed ? [...current, topicNumber] : current.filter((number) => number !== topicNumber);
      const record = writeTopicCompletion(topicNumber, completed);
      if (accountUserId) void saveTopicProgress(accountUserId, topicNumber, completed, record.updatedAt).catch(() => setSyncStatus("error"));
      return next;
    });
  };
  const handleQuestionProgress = (progress: QuestionProgress) => {
    setQuestionProgress(progress);
    if (accountUserId) void saveQuestionProgress(accountUserId, progress).catch(() => setSyncStatus("error"));
  };
  const requestPasswordReset = async () => {
    if (!accountEmail) return;
    const client = getSupabaseClient();
    if (!client) { setPasswordResetMessage("Die Kontofunktion ist momentan nicht verfügbar."); return; }
    setPasswordResetBusy(true);
    setPasswordResetMessage("");
    try {
      const redirectTo = new URL("/", window.location.origin);
      redirectTo.searchParams.set("password-reset", "1");
      const { error } = await client.auth.resetPasswordForEmail(accountEmail, { redirectTo: redirectTo.toString() });
      if (error) throw error;
      setPasswordResetMessage("Reset-Link gesendet. Bitte prüfe auch deinen Spam-Ordner.");
    } catch {
      setPasswordResetMessage("Der Reset-Link konnte nicht gesendet werden. Bitte versuche es erneut.");
    } finally {
      setPasswordResetBusy(false);
    }
  };
  const logout = async () => {
    if (accountUserId) await getSupabaseClient()?.auth.signOut();
    if (codeAccess) await fetch("/api/access-code", { method: "DELETE" }).catch(() => undefined);
    setSignedIn(false);
    setCodeAccess(false);
    setProfileOpen(false);
    activateLocalUser(null);
    setAccountUserId(null);
    setAccountEmail(null);
    setAccountAvatarUrl(null);
    setQuestionProgress(readQuestionProgress());
    setCompletedTopics(readCompletedTopics());
  };
  if (!ready || syncStatus === "syncing") return <AppLoadingScreen />;

  if (passwordSetupKind && accountUserId) return <main className="login-page"><section className="login-brand"><div className="brand brand-light"><span className="brand-mark">N</span><span>NotSan <b>Prüfung</b></span></div><div className="login-copy"><h1>{passwordSetupKind === "recovery" ? "Passwort zurücksetzen" : "Dein Lernkonto"}</h1><p>{passwordSetupKind === "recovery" ? "Wähle jetzt ein neues Passwort für dein Lernkonto." : "Lege dein Passwort fest. Danach wird dein Lernstand deinem Konto zugeordnet."}</p></div></section><section className="login-panel"><div className="login-card"><AccountAccess passwordSetupKind={passwordSetupKind} onDone={() => { setPasswordSetupKind(null); window.history.replaceState({}, "", "/"); }} /></div></section></main>;

  if (!signedIn) return (
    <main className="login-page">
      <section className="login-brand"><div className="brand brand-light"><span className="brand-mark">N</span><span>NotSan <b>Prüfung</b></span></div><div className="login-copy"><span className="eyebrow light">Dein digitaler Prüfungspartner</span><h1>Bereit, wenn es<br />darauf ankommt.</h1><p>Deine persönliche Lernplattform für das Staatsexamen – übersichtlich, verständlich und auf deine Unterlagen abgestimmt.</p><div className="trust-row"><span>✓ {topics.length} Themen</span><span>✓ Feste Prüfungsstruktur</span><span>✓ Lernfortschritt</span></div></div><div className="ecg" aria-hidden="true"><i /><i /><i /><i /><i /></div></section>
      <section className="login-panel"><div className="login-card"><div className="mobile-brand brand"><span className="brand-mark">N</span><span>NotSan <b>Prüfung</b></span></div><div className="lock-icon">⌁</div><span className="eyebrow">Geschützter Lernbereich</span><h2>Mit Lernkonto anmelden</h2><p>Melde dich mit deinem freigegebenen Konto an. Wenn du noch keinen Zugang hast, kannst du direkt eine Freigabe anfragen.</p><AccountAccess showLoginHeading={false} /><AccessCode onDone={() => { setCodeAccess(true); setSignedIn(true); }} /></div></section>
    </main>
  );

  const profileMetrics = progressMetrics(questionProgress, getAvailableQuestionIds());
  const accountInitials = accountEmail?.split("@")[0].replace(/[^a-z0-9äöüß]/gi, "").slice(0, 2).toUpperCase() || "NP";
  const accountAvatar = accountAvatarUrl ? <img src={accountAvatarUrl} alt="Dein Profilbild" /> : accountInitials;
  return (
    <div className="app-shell">
      <aside className="sidebar"><button className="brand brand-home" type="button" onClick={() => changeView("start")} aria-label="Zum Hauptmenü"><span className="brand-mark">N</span><span>NotSan <b>Prüfung</b></span></button><nav aria-label="Hauptnavigation">{nav.map((item) => <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => changeView(item.id)}><span>{item.icon}</span>{item.label}</button>)}</nav><div className="sidebar-tip"><span>☼</span><b>{topics.length} Themen angelegt</b><p>Alle Fachinhalte sind gezielt auf deine Prüfungsvorbereitung abgestimmt.</p></div><button className="logout" onClick={() => void logout()}>↪ Abmelden</button></aside>
      <main className="main-content">
        <header className="topbar">
          <button className="mobile-brand brand brand-home" type="button" onClick={() => changeView("start")} aria-label="Zum Hauptmenü"><span className="brand-mark">N</span><span>NotSan <b>Prüfung</b></span></button>
          <HeaderClock />
          <div className="status-pill"><span /> {accountUserId && syncStatus === "synced" ? "Lernstand synchronisiert" : "Lernstand lokal gespeichert"}</div>
          <div className="topbar-actions">
            <button ref={headerMenuButtonRef} className={`mobile-menu-toggle ${mobileMenuOpen ? "open" : ""}`} type="button" onClick={(event) => openMobileMenu(event.currentTarget)} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu" aria-label="Menü öffnen"><i /><i /><i /></button>
            <div className="profile-control">
              <button className="avatar profile-button" onClick={() => { setMobileMenuOpen(false); setPasswordResetMessage(""); setProfileOpen((open) => !open); }} aria-expanded={profileOpen} aria-haspopup="dialog" aria-label="Profil und Lernstand öffnen">{accountAvatar}</button>
              {profileOpen && <section className="profile-popover" role="dialog" aria-label="Profil und Lernstand">
                <header><div className="profile-avatar">{accountAvatar}</div><div><small>Profil</small><h2>Dein Lernbereich</h2></div><button onClick={() => setProfileOpen(false)} aria-label="Profil schließen">×</button></header>
                <div className="profile-local-status"><span>✓</span><div><b>{accountUserId ? accountEmail : "Lernstand auf diesem Gerät gespeichert"}</b><p>{accountUserId ? syncStatus === "synced" ? "Dein Lernstand ist mit deinem Konto synchronisiert." : "Synchronisierung nicht verfügbar. Der lokale Stand bleibt erhalten." : "Fragen, Kapitelstatus und Fortschritt bleiben im Browser erhalten."}</p></div></div>
                <div className="profile-stat-grid"><div><b>{formatProgressPercent(profileMetrics.completionPercent)}</b><span>Bearbeitungsfortschritt</span></div><div><b>{profileMetrics.answered} / {profileMetrics.available}</b><span>Fragen bearbeitet</span></div><div><b>{completedTopics.length}</b><span>Kapitel absolviert</span></div></div>
                <div className="profile-account-preview">{accountUserId && accountEmail ? <>
                  <span className="eyebrow">Lernkonto aktiv</span>
                  <AccountProfileSettings userId={accountUserId} email={accountEmail} onAvatarChange={setAccountAvatarUrl} />
                  <AccountPasswordChange key={accountUserId} />
                  <button className="password-reset-button" type="button" disabled={passwordResetBusy} onClick={() => void requestPasswordReset()}>{passwordResetBusy ? "Link wird gesendet …" : "Passwort vergessen? Reset-Link senden"}</button>
                  {passwordResetMessage && <p className="profile-account-message" role="status">{passwordResetMessage}</p>}
                  <button className="account-signout-button" type="button" onClick={() => void logout()}>Vom Konto abmelden</button>
                </> : <><span className="eyebrow">Lernkonto</span><p>Für geräteübergreifenden Lernfortschritt anmelden oder Zugang bei Felix anfragen.</p><AccountAccess onDone={() => setProfileOpen(false)} /></>}</div>
              </section>}
            </div>
          </div>
        </header>
        <Suspense key={personalFeatureVersion} fallback={<AppLoadingScreen compact />}>
        {view === "start" && <Dashboard setView={changeView} questionProgress={questionProgress} lastLearningLocation={readLastLearningLocation()} onResume={resumeLearning} />}
        {view === "plan" && <LearningPlan progress={questionProgress} completedTopics={completedTopics} topics={learningPlanTopics} questionLabels={learningPlanQuestionLabels} userId={accountUserId} onTrain={(topic) => openTraining(topic as TrainingTopic)} onRead={(topic) => { if (topic.writtenPath) { window.history.pushState({}, "", topic.writtenPath); setSelectedTopic(null); setView("written"); return; } if (topic.oralIndex === undefined) return; setView("oral"); setSelectedTopic(topic.oralIndex); window.history.pushState({}, "", `/muendlich/${topicSlugByIndex[topic.oralIndex] || `thema-${topic.oralIndex + 1}`}`); }} onDueReview={openDueReview} />}
        {view === "oral" && <OralLibrary selectedTopic={selectedTopic} setSelectedTopic={(topic) => { setSelectedTopic(topic); window.history.pushState({}, "", topic === null ? "/muendlich" : `/muendlich/${topicSlugByIndex[topic] || `thema-${topic + 1}`}`); }} onOpenTraining={(topic) => openTraining(topic)} onProgressChange={handleQuestionProgress} completedTopics={completedTopics} onToggleComplete={toggleTopicComplete} />}
        {view === "written" && <WrittenLibrary onProgressChange={handleQuestionProgress} />}
        {view === "quiz" && <QuizTraining onProgressChange={handleQuestionProgress} progress={questionProgress} selectedTopic={trainingTopic} reviewMode={reviewMode} reviewQuestionId={reviewQuestionId} dailyQuestionRound={dailyQuestionRound} setSelectedTopic={(topic) => { setTrainingTopic(topic); setReviewMode(null); setReviewQuestionId(null); window.history.pushState({}, "", topic ? `/mc/${topic}` : "/mc"); }} onReviewBack={() => { const returnToPlan = reviewMode === "due"; setTrainingTopic(null); setReviewMode(null); setReviewQuestionId(null); setView(returnToPlan ? "plan" : "progress"); window.history.pushState({}, "", returnToPlan ? "/lernplan" : "/fortschritt"); }} />}
        {view === "progress" && <ProgressView progress={questionProgress} onTrain={openTraining} onStart={() => changeView("quiz")} />}
        {view === "medication" && <MedicationTrainer key={accountUserId || "guest"} accountUserId={accountUserId} onSyncError={() => setSyncStatus("error")} />}
        {view === "medication-effects" && <MedicationEffectsLibrary />}
        {view === "anatomy" && <AnatomyLibrary />}
        </Suspense>
        <footer><span>NotSan Prüfung · Dein Lernbegleiter</span><span>Themenliste nach DRK-Bildungswerk Thüringen · Inhalte folgen aus deinen Materialien.</span></footer>
      </main>
      <TextHighlighter userId={accountUserId} contextKey={`${view}:${selectedTopic ?? "none"}:${trainingTopic ?? "none"}`} />
      <Suspense fallback={null}><AiExamTutor active userId={accountUserId} additionalKnowledge={legacyTutorKnowledge} siteOverview={`Verfügbare mündliche Prüfungsthemen: ${topics.join(", ")}. Schriftliche Lernbereiche: Rechtskunde, Organisation und Einsatztaktik, Kommunikation, Qualitätsmanagement, Terminologie, Medical English, medizinische Diagnostik, Hygiene und Infektionsschutz sowie Pharmakologie. Weitere Bereiche der Seite: Multiple-Choice-Training, Medikamentenwirkung, Medikamentenrechnen und Anatomie.`} /></Suspense>
      {!headerMenuVisible && !mobileMenuOpen && <button ref={floatingMenuButtonRef} className="floating-menu-toggle" type="button" onClick={(event) => openMobileMenu(event.currentTarget)} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu" aria-label="Menü öffnen"><span aria-hidden="true"><i /><i /><i /></span>Menü</button>}
      {mobileMenuOpen && <><button className="mobile-menu-backdrop" type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Menü schließen" /><aside ref={mobileMenuRef} id="mobile-menu" className="mobile-menu open" role="dialog" aria-modal="true" aria-label="Navigation"><header><button className="brand brand-home" type="button" onClick={() => changeView("start")} aria-label="Zum Hauptmenü"><span className="brand-mark">N</span><span>NotSan <b>Prüfung</b></span></button><button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Menü schließen">×</button></header><div className="mobile-menu-groups">{mobileNavGroups.map((group) => <section className="mobile-menu-group" key={group.label}><small>{group.label}</small><nav aria-label={group.label}>{group.items.map((id) => { const item = nav.find((entry) => entry.id === id)!; return <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => changeView(item.id)} aria-current={view === item.id ? "page" : undefined} aria-label={item.label}><span>{item.icon}</span><b>{mobileNavLabels[id] || item.label}</b></button>; })}</nav></section>)}</div><div className="mobile-menu-note"><span>☼</span><div><b>{topics.length} Themen angelegt</b><p>Deine gesamte Prüfungsvorbereitung an einem Ort.</p></div></div></aside></>}
    </div>
  );
}

function Dashboard({ setView, questionProgress, lastLearningLocation, onResume }: { setView: (view: View) => void; questionProgress: QuestionProgress; lastLearningLocation: ReturnType<typeof readLastLearningLocation>; onResume: (path: string) => void }) {
  const records = Object.values(questionProgress);
  const total = records.length;
  const mastered = records.filter((record) => record.correctCount === 3).length;
  const inReview = Math.max(0, total - mastered);
  const masteryPercent = total ? Math.round(mastered / total * 100) : 0;
  const metrics = progressMetrics(questionProgress, getAvailableQuestionIds());
  const progress = metrics.completionPercent;
  return <section className="dashboard"><div className="welcome"><div><span className="eyebrow light">ABSCHLUSSPRÜFUNG NOTFALLSANITÄTER</span><h1>Wissen vertiefen. Sicherheit gewinnen.</h1><p>Die Abschlussprüfung im Blick, den Beruf vor Augen: Wiederhole Fachwissen, entdecke Zusammenhänge und bereite dich Schritt für Schritt auf deinen Abschluss vor.</p><div className="hero-actions"><button className="light-button" onClick={() => setView("oral")}>Vorbereitung starten <span>→</span></button></div></div><div className="hero-drk-badge" aria-label={`${formatProgressPercent(progress)} Bearbeitungsfortschritt`}><div className="drk-cross" aria-hidden="true"><i /><i /></div><div><b>{formatProgressPercent(progress)}</b><span>Bearbeitungsfortschritt</span><small>{metrics.answered} von {metrics.available} Fragen bearbeitet</small></div></div></div>
    <section className="dashboard-grid" aria-labelledby="preparation-title"><div className="block-title"><span className="eyebrow">Deine Bereiche</span><h2 id="preparation-title">Prüfungsvorbereitung</h2></div><div className="action-cards"><button type="button" onClick={() => setView("oral")}><span className="action-icon" aria-hidden="true">◫</span><div><h3>Mündlich</h3><p>Fachwissen strukturiert wiederholen und Zusammenhänge verstehen.</p><b>Themen öffnen →</b></div></button><button type="button" onClick={() => setView("written")}><span className="action-icon dark" aria-hidden="true">✎</span><div><h3>Schriftlich</h3><p>Gezielt auf die schriftliche Abschlussprüfung vorbereiten.</p><b>Vorbereitung öffnen →</b></div></button><button type="button" onClick={() => setView("quiz")}><span className="action-icon green" aria-hidden="true">✓</span><div><h3>MC-Training</h3><p>Prüfungsfragen beantworten und dein Wissen überprüfen.</p><b>Training starten →</b></div></button></div><div className="dashboard-group-label"><span className="eyebrow">Medikamente</span><p>Wirkungen lernen und Dosierungen sicher berechnen.</p></div><div className="stats-grid menu-shortcuts"><button type="button" onClick={() => setView("medication-effects")}><span className="stat-icon blue">✦</span><div><small>Medikamentenwirkung</small><b>Wirkung <em>lernen</em></b></div><span className="menu-shortcut-arrow">→</span></button><button type="button" onClick={() => setView("medication")}><span className="stat-icon green">💉</span><div><small>Medikamentenrechnen</small><b>Dosen <em>berechnen</em></b></div><span className="menu-shortcut-arrow">→</span></button></div></section>
    <section className="dashboard-smart-tools" aria-labelledby="smart-tools-title"><div><span className="eyebrow">Persönlich trainieren</span><h2 id="smart-tools-title">Dein nächster sinnvoller Schritt</h2></div><div className="dashboard-smart-grid">{lastLearningLocation && <button className="resume-learning-card" type="button" onClick={() => onResume(lastLearningLocation.path)}><span>↗</span><div><small>Zuletzt weitergemacht · {lastLearningLocation.detail}</small><h3>{lastLearningLocation.title}</h3><p>Öffne genau den Lernbereich, an dem du zuletzt gearbeitet hast.</p><b>Weiterlernen →</b></div></button>}<button type="button" onClick={() => setView("plan")}><span>☼</span><div><small>Automatisch angepasst</small><h3>Mein Lernplan</h3><p>Fällige Wiederholungen, Fehler und neue Themen passend zu deiner verfügbaren Zeit.</p><b>Heutigen Plan öffnen →</b></div></button></div></section>
    <section className="dashboard-learning-stat" aria-labelledby="learning-stat-title"><div className="dashboard-learning-copy"><span className="eyebrow">Deine Lernstatistik</span><h2 id="learning-stat-title">{total ? `${total} Fragen bearbeitet` : "Bereit für die erste Runde?"}</h2><p>{total ? `${mastered} Fragen sind bereits sicher gefestigt.` : "Starte mit einer kurzen Fragerunde und baue deinen Lernstand auf."}</p></div><div className="dashboard-learning-summary" role="img" aria-label={`${mastered} sicher gelernt, ${inReview} in Wiederholung`}><div><span>Sicher gelernt</span><b>{masteryPercent}&nbsp;%</b></div><i><span style={{ width: `${masteryPercent}%` }} /></i><small>{inReview} {inReview === 1 ? "Frage" : "Fragen"} in Wiederholung</small></div><button className="dashboard-learning-details" type="button" onClick={() => setView("progress")}>Lernstand öffnen <span>→</span></button></section>
  </section>;
}

function OralLibrary({ selectedTopic, setSelectedTopic, onOpenTraining, onProgressChange, completedTopics, onToggleComplete }: { selectedTopic: number | null; setSelectedTopic: (topic: number | null) => void; onOpenTraining: (topic: TrainingTopic) => void; onProgressChange: (progress: QuestionProgress) => void; completedTopics: number[]; onToggleComplete: (topicNumber: number) => void }) {
  const savedFilters = () => { try { return JSON.parse(sessionStorage.getItem("notsan-oral-filters") || "{}"); } catch { return {}; } };
  const [search, setSearch] = useState<string>(() => savedFilters().search || "");
  const [learning, setLearning] = useState<"all" | "new" | "started" | "completed">(() => savedFilters().learning || "all");
  const [groupFilter, setGroupFilter] = useState<string>(() => savedFilters().group || "all");
  const [topicSort, setTopicSort] = useState<"order" | "alpha" | "recent">(() => savedFilters().sort || "order");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activity = readTopicActivity();
  useEffect(() => { sessionStorage.setItem("notsan-oral-filters", JSON.stringify({ search, learning, group: groupFilter, sort: topicSort })); }, [search, learning, groupFilter, topicSort]);
  const filteredGroups = topicGroups.filter(group => groupFilter === "all" || group.name === groupFilter).map((group) => ({
    ...group,
    entries: group.topicNumbers.map((number) => ({ title: topics[number - 1], number })).filter((topic) => {
      const matchesSearch = topicSearchScore(topic.title, search) > 0;
      const isReady = READY_TOPIC_NUMBERS.has(topic.number);
      const status = completedTopics.includes(topic.number) ? "completed" : activity[topic.number] ? "started" : "new";
      return matchesSearch && isReady && (learning === "all" || learning === status);
    }).sort((a, b) => search.trim() ? topicSearchScore(b.title, search) - topicSearchScore(a.title, search) : topicSort === "alpha" ? a.title.localeCompare(b.title, "de") : topicSort === "recent" ? (Date.parse(activity[b.number]?.openedAt || "0") - Date.parse(activity[a.number]?.openedAt || "0") || a.number - b.number) : a.number - b.number),
  })).filter((group) => group.entries.length > 0);
  const resultCount = filteredGroups.reduce((sum, group) => sum + group.entries.length, 0);
  const filtersActive = learning !== "all" || groupFilter !== "all" || topicSort !== "order";
  const resetFilters = () => { setSearch(""); setLearning("all"); setGroupFilter("all"); setTopicSort("order"); };
  if (selectedTopic !== null) return <TopicReader topicNumber={selectedTopic} onBack={() => setSelectedTopic(null)} onOpenTraining={onOpenTraining} onProgressChange={onProgressChange} completed={completedTopics.includes(selectedTopic + 1)} onToggleComplete={() => onToggleComplete(selectedTopic + 1)} />;

return <section className="page-section topic-library-page">
  <div className="section-heading"><div><span className="eyebrow">Mündliche Prüfung</span><h1>Deine Prüfungsthemen</h1><p>Finde Lesekapitel in ihrer fachlichen Reihenfolge.</p></div></div>
  <div className="library-tools">
    <div className="topic-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Thema suchen …" aria-label="Prüfungsthemen durchsuchen" /><small>{resultCount} Ergebnisse</small></div>
    <button className={`oral-filter-toggle ${filtersActive ? "active" : ""}`} type="button" aria-expanded={filtersOpen} aria-controls="oral-advanced-filters" onClick={() => setFiltersOpen(value => !value)}><span aria-hidden="true">⌄</span>{filtersOpen ? "Filter schließen" : filtersActive ? "Filter · aktiv" : "Filter"}</button>
    <div id="oral-advanced-filters" className={`oral-advanced-filters ${filtersOpen ? "open" : ""}`}><label>Lernstand<select value={learning} onChange={event => setLearning(event.target.value as typeof learning)}><option value="all">Alle</option><option value="new">Nicht begonnen</option><option value="started">Begonnen</option><option value="completed">Absolviert</option></select></label><label>Fachgruppe<select value={groupFilter} onChange={event => setGroupFilter(event.target.value)}><option value="all">Alle Fachgruppen</option>{topicGroups.map(group => <option key={group.name}>{group.name}</option>)}</select></label><label>Sortierung<select value={topicSort} onChange={event => setTopicSort(event.target.value as typeof topicSort)}><option value="order">Fachliche Reihenfolge</option><option value="alpha">Alphabetisch</option><option value="recent">Zuletzt geöffnet</option></select></label><button type="button" onClick={resetFilters}>Filter zurücksetzen</button></div>
  </div>
  {resultCount === 0 ? <div className="library-empty" role="status"><span aria-hidden="true">⌕</span><div><h2>Keine Themen gefunden</h2><p>Prüfe den Suchbegriff oder setze die Filter zurück.</p></div><button type="button" onClick={resetFilters}>Filter zurücksetzen</button></div> : <div className="grouped-topics">{filteredGroups.map((group) => <section className="topic-group" key={group.name}><div className="topic-group-heading"><span>{group.icon}</span><div><h2>{group.name}</h2><p>{group.entries.length} {group.entries.length === 1 ? "Thema" : "Themen"}</p></div></div><div className="topic-name-grid">{group.entries.map((topic) => { const completed = completedTopics.includes(topic.number); const readyLabel = oralTopicReferenceLabel(topic.number); const learningStatus = completed ? "Abgeschlossen" : activity[topic.number] ? "Begonnen" : "Nicht begonnen"; const prepare = () => prefetchOralLesson(topic.number - 1); return <button className={`topic-ready ${completed ? "topic-completed" : ""}`} key={topic.number} onPointerEnter={prepare} onFocus={prepare} onTouchStart={prepare} onClick={() => setSelectedTopic(topic.number - 1)}><span>{completed ? "✓" : String(topic.number).padStart(2, "0")}</span><div><b>{topic.number === 4 ? "Apoplex (Schlaganfall)" : topic.number === 5 ? "Schädel-Hirn-Trauma (SHT)" : topic.number === 11 ? "Hyperventilationssyndrom" : topic.title}</b><small className="learning-status">{learningStatus} · {readyLabel}</small></div><i>Öffnen →</i></button>; })}</div></section>)}</div>}
  <p className="orientation-note">Die Themenübersicht dient zur Orientierung und erhebt keinen Anspruch auf Vollständigkeit.</p>
</section>;
}

function ExamPreparationLink({ area }: { area: string }) {
  return <a className="exam-preparation-chapter-link" href={`/schriftlich/fragenkatalog?bereich=${encodeURIComponent(area)}`}>Offene Prüfungsfragen mit Lösungen →</a>;
}

function WrittenLibrary({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const chapterFromPath = () => typeof window === "undefined" ? null : ["/schriftlich/fragenkatalog", "/schriftlich/verdauung"].includes(window.location.pathname) ? "Fragenkatalog" : window.location.pathname.startsWith("/schriftlich/probeexamen") ? "Probeexamen" : window.location.pathname === "/schriftlich/kommunikation" ? "Kommunikation" : window.location.pathname === "/schriftlich/rechtskunde" ? "Rechtskunde" : window.location.pathname === "/schriftlich/organisation" ? "Organisation & Einsatztaktik" : window.location.pathname === "/schriftlich/qualitaetsmanagement" ? "Qualitätsmanagement" : window.location.pathname === "/schriftlich/terminologie" ? "Terminologie" : window.location.pathname === "/schriftlich/wissenschaftliches-arbeiten" ? "Wissenschaftliches Arbeiten" : window.location.pathname === "/schriftlich/medical-english" ? "Medical English" : window.location.pathname === "/schriftlich/diagnostik" ? "Medizinische Diagnostik" : window.location.pathname === "/schriftlich/hygiene" ? "Hygiene & Infektionsschutz" : window.location.pathname === "/schriftlich/pharmakologie" ? "Pharmakologie" : null;
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const chapters = [
    { number: "01", icon: "§", title: "Rechtskunde", text: "Rechtsgrundlagen, NotSanG, ThürRettG, ThürPsychKG, Patientenrechte, Strafrecht und Einsatzpraxis.", ready: true, meta: `${rechtskundeFlashcards.length} Karteikarten · ${rechtskundeQuestions.length} MC-Fragen` },
    { number: "02", icon: "⌖", title: "Organisation & Einsatztaktik", text: "Gefahrenanalyse, erste Lageführung, MANV, Raumordnung, Sichtung und Zusammenarbeit im Thüringer Rettungsdienst.", ready: true, meta: `${organisationFlashcards.length} Karteikarten · ${organisationQuestions.length} MC-Fragen` },
    { number: "03", icon: "↔", title: "Kommunikation", text: "Gesprächsführung, Kommunikationsmodelle, Konflikte, Teamkommunikation und strukturierte Übergaben.", ready: true, meta: `${kommunikationFlashcards.length} Karteikarten · ${kommunikationQuestions.length} MC-Fragen` },
    { number: "04", icon: "◎", title: "Qualitätsmanagement", text: "Struktur-, Prozess- und Ergebnisqualität, PDCA, Fehlerkultur, Dokumentation, Kennzahlen und kontinuierliche Verbesserung.", ready: true, meta: `${qmFlashcards.length} Karteikarten · ${qmQuestions.length} MC-Fragen` },
    { number: "05", icon: "Ab", title: "Terminologie", text: "Medizinische Wortbildung, anatomische Stämme, Epidemiologie, Therapie, Prävention und Fachsprache.", ready: true, meta: `${terminologyFlashcards.length} Karteikarten · ${terminologyQuestions.length} MC-Fragen` },
    { number: "06", icon: "＋", title: "Medizinische Diagnostik", text: "GCS, 12-Kanal-EKG, Zugänge, BZ-Messung, Immobilisation, Reanimation, Applikationswege und Notfallnarkose.", ready: true, meta: `${diagnostikFlashcards.length} Karteikarten · ${diagnostikQuestions.length} MC-Fragen` },
    { number: "07", icon: "✦", title: "Hygiene & Infektionsschutz", text: "Infektionsketten, Übertragungswege, TRBA 250, Tuberkulose, Desinfektion und Postexpositionsprophylaxe.", ready: true, meta: `${hygieneFlashcards.length} Karteikarten · ${hygieneQuestions.length} MC-Fragen` },
    { number: "08", icon: "Rx", title: "Pharmakologie", text: "Pharmakokinetik, Pharmakodynamik, therapeutische Breite, Resorption, Blutgerinnung und Muskelrelaxanzien.", ready: true, meta: `${pharmakologieFlashcards.length} Karteikarten · ${pharmakologieQuestions.length} MC-Fragen` },
    { number: "09", icon: "EN", title: "Medical English", text: "Erstkontakt, Anamnese, Anweisungen, Befundbegriffe und strukturierte Übergabe auf Englisch.", ready: true, meta: `${medicalEnglishFlashcards.length} Karteikarten · ${medicalEnglishQuestions.length} MC-Fragen` },
    { number: "10", icon: "W", title: "Wissenschaftliches Arbeiten", text: "Gütekriterien, sechs Schritte der evidenzbasierten Notfallmedizin und kritische Literaturbewertung.", ready: true, meta: `${wissenschaftFlashcards.length} Karteikarten · ${wissenschaftQuestions.length} MC-Fragen` },
  ];
  useEffect(() => {
    if (!selectedChapter) return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.querySelector<HTMLElement>(".main-content")?.scrollTo({ top: 0, left: 0, behavior: "auto" });
    recordLastLearningLocation({ kind: selectedChapter === "Probeexamen" ? "exam" : "written", title: selectedChapter, detail: selectedChapter === "Probeexamen" ? "Schriftliches Probeexamen" : "Schriftliches Kapitel", path: window.location.pathname });
  }, [selectedChapter]);
  useEffect(() => {
    const restoreChapter = () => setSelectedChapter(chapterFromPath());
    restoreChapter();
    window.addEventListener("popstate", restoreChapter);
    return () => window.removeEventListener("popstate", restoreChapter);
  }, []);
  const openChapter = (title: string) => {
    const path = title === "Fragenkatalog" ? "/schriftlich/fragenkatalog" : title === "Probeexamen" ? "/schriftlich/probeexamen" : title === "Kommunikation" ? "/schriftlich/kommunikation" : title === "Organisation & Einsatztaktik" ? "/schriftlich/organisation" : title === "Qualitätsmanagement" ? "/schriftlich/qualitaetsmanagement" : title === "Terminologie" ? "/schriftlich/terminologie" : title === "Wissenschaftliches Arbeiten" ? "/schriftlich/wissenschaftliches-arbeiten" : title === "Medical English" ? "/schriftlich/medical-english" : title === "Medizinische Diagnostik" ? "/schriftlich/diagnostik" : title === "Hygiene & Infektionsschutz" ? "/schriftlich/hygiene" : title === "Pharmakologie" ? "/schriftlich/pharmakologie" : "/schriftlich/rechtskunde";
    setSelectedChapter(title);
    window.history.pushState({}, "", path);
  };
  const closeChapter = () => { setSelectedChapter(null); window.history.pushState({}, "", "/schriftlich"); };
  if (selectedChapter === "Rechtskunde") return <RechtskundeLesson onBack={closeChapter} onProgressChange={onProgressChange} />;
  if (selectedChapter === "Kommunikation") return <KommunikationLesson onBack={closeChapter} finale={<KommunikationStudyFinale onProgressChange={onProgressChange} />} />;
  if (selectedChapter === "Organisation & Einsatztaktik") return <OrganisationLesson onBack={closeChapter} finale={<><OrganisationStudyFinale onProgressChange={onProgressChange} /><ExamPreparationLink area="Organisation" /></>} />;
  if (selectedChapter === "Qualitätsmanagement") return <QmLesson onBack={closeChapter} finale={<><QmStudyFinale onProgressChange={onProgressChange} /><ExamPreparationLink area="Qualitätsmanagement" /></>} />;
  if (selectedChapter === "Terminologie") return <TerminologyLesson onBack={closeChapter} finale={<><TerminologyStudyFinale onProgressChange={onProgressChange} /><ExamPreparationLink area="Terminologie" /></>} />;
  if (selectedChapter === "Medical English") return <MedicalEnglishLesson onBack={closeChapter} finale={<MedicalEnglishStudyFinale onProgressChange={onProgressChange} />} />;
  if (selectedChapter === "Wissenschaftliches Arbeiten") return <WissenschaftlichesArbeitenLesson onBack={closeChapter} finale={<WissenschaftStudyFinale onProgressChange={onProgressChange} />} />;
  if (selectedChapter === "Fragenkatalog") return <ExamPreparation2026 onBack={closeChapter} initialArea={window.location.pathname === "/schriftlich/verdauung" ? "Abdomen" : new URLSearchParams(window.location.search).get("bereich") ?? ""} />;
  if (selectedChapter === "Medizinische Diagnostik") return <DiagnostikLesson onBack={closeChapter} finale={<><DiagnostikStudyFinale onProgressChange={onProgressChange} /><ExamPreparationLink area="Diagnostik" /></>} />;
  if (selectedChapter === "Hygiene & Infektionsschutz") return <HygieneLesson onBack={closeChapter} finale={<><HygieneStudyFinale onProgressChange={onProgressChange} /><ExamPreparationLink area="Hygiene & Immunabwehr" /></>} />;
  if (selectedChapter === "Pharmakologie") return <PharmakologieLesson onBack={closeChapter} finale={<><PharmakologieStudyFinale onProgressChange={onProgressChange} /><ExamPreparationLink area="Pharmakologie" /></>} />;
  if (selectedChapter === "Probeexamen") return <WrittenStateExam onBack={closeChapter} />;
  return <section className="page-section written-library-page"><div className="section-heading"><div><span className="eyebrow">Schriftliche Prüfung · Lesekapitel</span><h1>Fachbereiche und Prüfungstraining</h1><p>Lerne die Inhalte kapitelweise und prüfe sie anschließend unter realistischen Zeitbedingungen in drei getrennten Klausuren.</p></div><div className="source-badge"><b>{chapters.length}</b><span>Fachbereiche</span></div></div><button className="written-exam-feature" type="button" onClick={() => openChapter("Probeexamen")}><span>Examen</span><div><small>Neu · 3 × 120 Minuten</small><h2>Schriftliches Probeexamen</h2><p>Drei Klausuren nach den Themenfeldern des § 15 NotSan-APrV – mit Timer, gespeichertem Zwischenstand, Sofortlösung pro Aufgabe und Gesamtauswertung.</p></div><b>Generalprobe starten →</b></button><button className="written-exam-feature" type="button" onClick={() => openChapter("Fragenkatalog")}><span>SP 01–08</span><div><small>Fragenkatalog 2026</small><h2>Prüfungsfragen mit Lösungen</h2><p>Offene Aufgaben, nach Themen sortiert und mit den Lernkapiteln verknüpft.</p></div><b>Fragen öffnen →</b></button><div className="written-reading-grid">{chapters.map((chapter) => <button type="button" className={chapter.ready ? "ready" : "pending"} key={chapter.title} onClick={() => chapter.ready && openChapter(chapter.title)} disabled={!chapter.ready}><header><span>{chapter.icon}</span><small>{chapter.number}</small></header><div className="written-card-copy"><h2>{chapter.title}</h2><p>{chapter.text}</p></div><footer><b>{chapter.ready ? chapter.meta : "Noch kein Material hinterlegt"}</b><span>{chapter.ready ? "Kapitel öffnen →" : "Wird später ausgebaut"}</span></footer></button>)}</div><p className="orientation-note">Lernunterlagen werden mit den jeweils einschlägigen fachlichen Grundlagen abgeglichen. Maßgeblich bleiben aktuelle Vorschriften, lokale SOP/VFA und dienstliche Weisungen.</p></section>;
}

const legalSectionOrder: Record<string, { order: number; displayNumber: string }> = {
  "01": { order: 1, displayNumber: "01" },
  "02": { order: 2, displayNumber: "02" },
  "07": { order: 3, displayNumber: "03" },
  "14": { order: 4, displayNumber: "04" },
  "18": { order: 5, displayNumber: "05" },
  "03": { order: 6, displayNumber: "06" },
  "05": { order: 7, displayNumber: "07" },
  "08": { order: 8, displayNumber: "08" },
  "15": { order: 9, displayNumber: "09" },
  "16": { order: 10, displayNumber: "10" },
  "06": { order: 11, displayNumber: "11" },
  "09": { order: 12, displayNumber: "12" },
  "04": { order: 13, displayNumber: "13" },
  "10": { order: 14, displayNumber: "14" },
  "10.1": { order: 15, displayNumber: "14.1" },
  "11": { order: 16, displayNumber: "15" },
  "12": { order: 17, displayNumber: "16" },
  "13": { order: 18, displayNumber: "17" },
  "17": { order: 19, displayNumber: "18" },
};

function TrainingTerminationRules() {
  return <>
    <h3>Kündigung in der NotSan-Ausbildung</h3>
    <div className="legal-compare">
      <article>
        <span>§§ 16 und 18 NotSanG</span>
        <b>In der Probezeit</b>
        <p>In den ersten <mark>vier Monaten</mark> können beide Seiten <mark>ohne Kündigungsfrist</mark> kündigen.</p>
      </article>
      <article>
        <span>§ 18 NotSanG</span>
        <b>Nach der Probezeit</b>
        <p><mark>Vier Wochen</mark> bei ordentlicher Kündigung durch Auszubildende. Der Ausbildungsträger kann nur fristlos kündigen.</p>
        <p><b>Fristlos für beide Seiten:</b> Fehlende Zuverlässigkeit, fehlende gesundheitliche Eignung oder ein sonstiger wichtiger Grund. Bei wichtigem Grund gilt grundsätzlich <mark>14 Tage ab Kenntnis</mark>.</p>
      </article>
    </div>
    <aside className="legal-callout"><b>Schriftform</b><p>Immer schriftlich kündigen. Nach der Probezeit bei fristloser Kündigung den Grund im Schreiben angeben.</p></aside>
  </>;
}

function EmploymentTerminationRules() {
  return <>
    <h3>Kündigung im Arbeitsverhältnis: Arten und Fristen</h3>
    <div className="legal-compare">
      <article>
        <span>§ 622 BGB</span>
        <b>Ordentliche Kündigung</b>
        <p><mark>Vier Wochen zum 15. oder zum Monatsende.</mark> In der vereinbarten Probezeit (höchstens sechs Monate für diese Regel) gilt eine Frist von <mark>zwei Wochen</mark>.</p>
        <p>Bei Arbeitgeberkündigung verlängert sich die gesetzliche Frist ab zwei Jahren.</p>
      </article>
      <article>
        <span>§ 626 BGB</span>
        <b>Außerordentliche fristlose Kündigung</b>
        <p><mark>Keine Kündigungsfrist.</mark> Ein wichtiger Grund muss das Abwarten bis zum regulären Ende unzumutbar machen.</p>
        <p>Die Kündigung muss grundsätzlich <mark>innerhalb von zwei Wochen ab Kenntnis</mark> der entscheidenden Tatsachen zugehen. Das ist die Erklärungsfrist.</p>
      </article>
    </div>
    <aside className="legal-key">
      <b>Fristen für den Arbeitgeber nach § 622 Abs. 2 BGB</b>
      <p>Ab 2 / 5 / 8 / 10 / 12 / 15 / 20 Jahren gelten 1 / 2 / 3 / 4 / 5 / 6 / 7 Monate, jeweils zum Monatsende. Beispiel: Nach zwölf Jahren gelten <mark>fünf Monate zum Monatsende</mark>.</p>
    </aside>
    <h3>Welche Kündigungsfrist gilt? BGB, Tarifvertrag und Arbeitsvertrag</h3>
    <div className="legal-grid">
      <article><b>BGB · § 622</b><p>Die gesetzliche Frist ist der Ausgangspunkt. Abweichungen sind nur im gesetzlich erlaubten Rahmen möglich.</p></article>
      <article><b>TV · Tarifvertrag</b><p>Ein anwendbarer Tarifvertrag darf nach § 622 Abs. 4 BGB <mark>kürzere oder längere Fristen</mark> vorsehen.</p></article>
      <article><b>AV · Arbeitsvertrag</b><p>Eine längere Frist kann vereinbart werden. Kürzere gesetzliche Grundfristen sind einzelvertraglich nur in engen Ausnahmefällen zulässig. Für die Eigenkündigung darf keine längere Frist vereinbart werden als für den Arbeitgeber (§ 622 Abs. 5 und 6 BGB).</p></article>
      <article><b>Günstigkeitsprinzip · § 4 Abs. 3 TVG</b><p>Gilt der Tarifvertrag unmittelbar und zwingend, darf der Arbeitsvertrag abweichen, wenn der Tarifvertrag es erlaubt oder die Regelung für Beschäftigte <mark>günstiger</mark> ist. Frist und Kündigungstermin werden zusammen verglichen.</p></article>
    </div>
    <aside className="legal-callout"><b>Einfaches Beispiel: Kündigung durch den Arbeitgeber</b><p>Tarifvertrag: ein Monat zum Monatsende. Arbeitsvertrag: zwei Monate zum Monatsende. Bei sonst gleichen Bedingungen und unveränderter Eigenkündigungsfrist schützt die längere Frist im Arbeitsvertrag besser und gilt. Sind Frist oder Termin für beide Seiten anders geregelt, muss man die Regelungen im Zusammenhang prüfen.</p></aside>
    <p><b>Änderungskündigung (§ 2 KSchG):</b> Kündigung mit Angebot, zu geänderten Bedingungen weiterzuarbeiten. <b>Befristung (§ 15 Abs. 4 TzBfG):</b> Ordentlich kündbar, wenn Arbeits- oder Tarifvertrag das vorsieht.</p>

    <h3>Voraussetzungen für eine Arbeitgeberkündigung</h3>
    <div className="legal-grid">
      <article><b>Form und Zugang · § 623 BGB</b><p>Die unterschriebene Kündigung muss zugehen. E-Mail und Messenger genügen nicht.</p></article>
      <article><b>Kündigungsschutz · §§ 1, 23 KSchG</b><p>Regelfall: <mark>mehr als sechs Monate</mark> beschäftigt und Betrieb mit regelmäßig <mark>mehr als zehn Beschäftigten</mark>. Teilzeit zählt anteilig, Auszubildende zählen nicht mit.</p></article>
      <article><b>Drei Gründe bei allgemeinem Kündigungsschutz</b><p><mark>Personenbedingt</mark>, <mark>verhaltensbedingt</mark> (meist vorher abmahnen) oder <mark>betriebsbedingt</mark> (Sozialauswahl). Mildere Mittel wie Weiterbeschäftigung prüfen.</p></article>
      <article><b>Beteiligung und besonderer Schutz</b><p>Vorhandenen Betriebsrat vorher anhören (§ 102 BetrVG). Besonderen Schutz etwa bei Schwangerschaft oder Schwerbehinderung prüfen.</p></article>
    </div>

    <p><a href="https://www.gesetze-im-internet.de/bgb/__622.html">§ 622 BGB</a> · <a href="https://www.gesetze-im-internet.de/bgb/__626.html">§ 626 BGB</a> · <a href="https://www.gesetze-im-internet.de/tvg/__4.html">§ 4 TVG</a></p>
  </>;
}

function EmploymentSeparationAgreement() {
  return <>
    <h3>Aufhebungsvertrag: Beendigung im gegenseitigen Einvernehmen</h3>
    <div className="legal-compare">
      <article>
        <span>Einseitig</span>
        <b>Kündigung</b>
        <p>Eine Seite erklärt die Kündigung. Die Erklärung muss der anderen Seite zugehen.</p>
      </article>
      <article>
        <span>Beiderseitig</span>
        <b>Aufhebungsvertrag</b>
        <p><mark>Beide Seiten stimmen zu</mark> und vereinbaren das <mark>Enddatum</mark>. Die gesetzliche Kündigungsfrist muss dafür grundsätzlich nicht eingehalten werden.</p>
      </article>
    </div>
    <div className="legal-grid">
      <article><b>Schriftform · § 623 BGB</b><p>Beide Seiten unterschreiben eigenhändig. E-Mail oder elektronische Signatur reichen nicht.</p></article>
      <article><b>Was kann geregelt werden?</b><p>Zum Beispiel Enddatum, Resturlaub, Freistellung, Arbeitszeugnis und gegebenenfalls eine Abfindung.</p></article>
    </div>
    <aside className="legal-warning"><b>Prüfungsfalle Arbeitslosengeld</b><p>Ein Aufhebungsvertrag kann eine <mark>Sperrzeit beim Arbeitslosengeld</mark> auslösen. Eine Abfindung gibt es nicht automatisch.</p></aside>
    <p><a href="https://www.gesetze-im-internet.de/bgb/__623.html">§ 623 BGB</a> · <a href="https://www.arbeitsagentur.de/finanzielle-hilfen/arbeitslosengeld-anspruch-hoehe-dauer">Bundesagentur für Arbeit zur Sperrzeit</a></p>
  </>;
}

function EmploymentDismissalClaim() {
  return <>
    <h3>Kündigungsschutzklage vor dem Arbeitsgericht</h3>
    <aside className="legal-key"><b>Ziel der Klage</b><p>Das Gericht soll feststellen, dass die Kündigung das Arbeitsverhältnis <mark>nicht beendet</mark> hat. Eine Abfindung kann Teil eines Vergleichs sein.</p></aside>
    <div className="legal-grid">
      <article><b>1 · Klage beim Arbeitsgericht</b><p>Grundsätzlich <mark>drei Wochen ab Zugang</mark> der schriftlichen Kündigung, auch bei fristloser Kündigung (§§ 4, 7, 13 KSchG).</p></article>
      <article><b>2 · Gütetermin</b><p>Das Gericht versucht, eine Einigung zu erreichen (§ 54 ArbGG). Ein Vergleich kann das Verfahren beenden.</p></article>
      <article><b>3 · Kammertermin</b><p>Ohne Einigung wird streitig verhandelt, bei Bedarf mit Beweisaufnahme. Ohne Vergleich entscheidet das Gericht durch Urteil.</p></article>
    </div>
    <p><a href="https://www.gesetze-im-internet.de/kschg/__4.html">§ 4 KSchG</a> · <a href="https://arbeitsgerichte.thueringen.de/verfahren">Thüringer Arbeitsgerichtsbarkeit</a></p>
  </>;
}

function EmploymentRolesComparison() {
  return <div className="legal-employment-roles"><h3>Arbeitnehmer und Arbeitgeber einfach unterscheiden</h3><div className="legal-compare employment-role-compare"><article><span>§ 611a Abs. 1 BGB</span><b>Arbeitnehmer</b><p>Ein Arbeitnehmer ist immer eine <mark>natürliche Person</mark>. Er erbringt im Dienst eines anderen <mark>weisungsgebundene, fremdbestimmte Arbeit</mark> in persönlicher Abhängigkeit.</p><div className="employment-role-groups"><section className="employment-duty"><strong>Pflichten</strong><ul><li>Arbeitsleistung persönlich erbringen</li><li>Rechtmäßige Weisungen beachten</li><li>Sorgfältig und loyal handeln</li><li>Schweige- und Schutzpflichten einhalten</li></ul></section><section className="employment-right"><strong>Rechte</strong><ul><li>Vereinbarte Vergütung erhalten</li><li>Beschäftigung und Fürsorge</li><li>Urlaub, Pausen und Arbeitsschutz</li><li>Arbeitszeugnis erhalten</li></ul></section></div></article><article><span>§ 611a Abs. 2 BGB · § 2 Abs. 3 ArbSchG</span><b>Arbeitgeber</b><p>Arbeitgeber beschäftigt Arbeitnehmer und kann eine <mark>natürliche Person</mark>, <mark>juristische Person</mark> oder <mark>rechtsfähige Personengesellschaft</mark> sein.</p><div className="employment-role-groups"><section className="employment-duty"><strong>Pflichten</strong><ul><li>Vereinbarte Vergütung zahlen</li><li>Beschäftigung ermöglichen</li><li>Fürsorge und Arbeitsschutz gewährleisten</li><li>Urlaub gewähren</li></ul></section><section className="employment-right"><strong>Rechte</strong><ul><li>Arbeitsleistung verlangen</li><li>Rechtmäßige Weisungen erteilen</li><li>Arbeitsausführung kontrollieren</li><li>Arbeitsverhältnis rechtmäßig beenden</li></ul></section></div></article></div><aside className="legal-key"><small>Farblogik</small><h3><span className="employment-duty-key">Orange = Pflichten</span> · <span className="employment-right-key">Grün = Rechte</span></h3><p>Entscheidend ist die tatsächliche Durchführung des Vertragsverhältnisses. Eine abweichende Überschrift im Vertrag macht eine weisungsgebundene Beschäftigung nicht automatisch zur Selbstständigkeit.</p></aside></div>;
}

function EmploymentContractTypes() {
  return <div className="legal-copy legal-contract-types"><h3>Wichtige Vertragsarten</h3><div className="legal-grid"><article><small>Regelfall</small><b>Unbefristeter Arbeitsvertrag</b><p>Das Arbeitsverhältnis hat <mark>kein vorher festgelegtes Enddatum</mark>. Es endet insbesondere durch eine wirksame <mark>Kündigung</mark>, einen schriftlichen <mark>Aufhebungsvertrag</mark> oder den <mark>Tod des Arbeitnehmers</mark>. Der Tod des Arbeitgebers beendet es grundsätzlich nicht automatisch.</p></article><article><small>§§ 3, 14–16 TzBfG</small><b>Befristeter Arbeitsvertrag</b><p>Das Arbeitsverhältnis endet nach vereinbarter <mark>Zeit</mark> oder mit Erreichen eines bestimmten <mark>Zwecks</mark>. Die Befristung muss wirksam vereinbart sein; ist sie unwirksam, gilt der Vertrag grundsätzlich als unbefristet.</p></article><article><small>§ 12 NotSanG</small><b>Ausbildungsvertrag</b><p>Hauptzweck ist der <mark>Erwerb der beruflichen Handlungsfähigkeit</mark>, nicht nur das Erbringen von Arbeitsleistung. Für die NotSan-Ausbildung wird ein schriftlicher Vertrag mit den gesetzlich festgelegten Mindestangaben geschlossen.</p></article><article><small>§ 2 Abs. 1a NachwG</small><b>Praktikumsvertrag</b><p>Im Vordergrund stehen <mark>Lernen, Orientierung und praktische Kenntnisse</mark>. Wesentliche Bedingungen wie Lernziele, Beginn, Dauer, tägliche Praktikumszeit, Vergütung und Urlaub werden festgehalten. Ob zusätzlich Arbeitsrecht und Mindestlohn greifen, hängt von Art und tatsächlicher Durchführung des Praktikums ab.</p></article></div><aside className="legal-warning"><b>Prüfungsfalle Befristung</b><p>Ein kalendermäßig befristeter Vertrag endet mit Ablauf der Zeit; ein zweckbefristeter Vertrag mit Zweckerreichung, frühestens jedoch zwei Wochen nach der schriftlichen Unterrichtung. Eine ordentliche Kündigung während der Befristung ist nur möglich, wenn Vertrag oder Tarifvertrag sie vorsieht.</p></aside></div>;
}

function LegalSection({ number, title, kicker, children }: { number: string; title: string; kicker: string; children: ReactNode }) {
  const organization = legalSectionOrder[number] ?? { order: 99, displayNumber: number };
  return <details className="legal-section" style={{ order: organization.order }} data-legal-category={organization.displayNumber}><summary><span>{organization.displayNumber}</span><div><small>{kicker}</small><h2>{title}</h2></div><i>⌄</i></summary><div className="legal-section-content">{number === "14" ? <EmploymentContractTypes /> : null}{children}</div></details>;
}

const TRAINING_CONTRACT_CONTENTS = [
  "Berufsbezeichnung",
  "Beginn und Dauer",
  "Ausbildungs- und Prüfungsverordnung sowie Gliederung",
  "Regelmäßige Arbeitszeit",
  "Probezeit",
  "Ausbildungsvergütung",
  "Urlaub",
  "Kündigungsvoraussetzungen",
  "Tarifliche Bestimmungen und Dienstvereinbarungen",
] as const;

function TrainingContractFlipCards() {
  const [hiddenCards, setHiddenCards] = useState<Set<number>>(() => new Set());
  const toggleCard = (index: number) => setHiddenCards((current) => {
    const next = new Set(current);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    return next;
  });

  return <div className="training-contract-cards" aria-label="Lernkarten zu den Inhalten des Ausbildungsvertrags">
    {TRAINING_CONTRACT_CONTENTS.map((item, index) => {
      const hidden = hiddenCards.has(index);
      return <button
        type="button"
        className={hidden ? "is-hidden" : ""}
        key={item}
        aria-pressed={hidden}
        aria-label={hidden ? `Verdeckten Inhalt ${index + 1} aufdecken` : `${item} verdecken`}
        onClick={() => toggleCard(index)}
      >
        <span className="training-contract-card-inner">
          <span className="training-contract-card-front"><i>✓</i>{item}<small>Antippen zum Umdrehen</small></span>
          <span className="training-contract-card-back"><b>{String(index + 1).padStart(2, "0")}</b><small>Inhalt verdeckt</small><em>Antippen zum Aufdecken</em></span>
        </span>
      </button>;
    })}
  </div>;
}

type LegalSearchResult = {
  id: string;
  sectionNumber: string;
  sectionTitle: string;
  label: string;
  excerpt: string;
};

function normalizeLegalSearch(value: string) {
  return value
    .toLocaleLowerCase("de-DE")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/ae/g, "a")
    .replace(/oe/g, "o")
    .replace(/ue/g, "u")
    .replace(/\s+/g, " ")
    .trim();
}

function LegalReaderTools({ rootRef }: { rootRef: { current: HTMLElement | null } }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LegalSearchResult[]>([]);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setAllSections = (open: boolean) => {
    rootRef.current?.querySelectorAll<HTMLDetailsElement>(".legal-section").forEach((section) => { section.open = open; });
  };

  const search = (value: string) => {
    setQuery(value);
    const needle = normalizeLegalSearch(value);
    if (needle.length < 2 || !rootRef.current) {
      setResults([]);
      return;
    }

    const matches: LegalSearchResult[] = [];
    const seen = new Set<HTMLElement>();
    rootRef.current.querySelectorAll<HTMLDetailsElement>(".legal-section").forEach((section, sectionIndex) => {
      const sectionNumber = section.dataset.legalCategory || String(sectionIndex + 1).padStart(2, "0");
      const sectionTitle = section.querySelector("summary h2")?.textContent?.trim() || "Rechtskunde";
      const candidates = section.querySelectorAll<HTMLElement>(".legal-section-content h3, .legal-section-content h4, .legal-section-content p, .legal-section-content li, .legal-section-content article > b, .legal-section-content aside > b");

      candidates.forEach((candidate, candidateIndex) => {
        if (!normalizeLegalSearch(candidate.textContent || "").includes(needle)) return;
        const context = candidate.closest<HTMLElement>("article, aside") || candidate;
        if (seen.has(context)) return;
        seen.add(context);
        const text = (context.textContent || "").replace(/\s+/g, " ").trim();
        const label = context.querySelector("h3, h4, b")?.textContent?.trim() || candidate.textContent?.trim() || sectionTitle;
        const id = context.id || `legal-search-${sectionIndex}-${candidateIndex}`;
        context.id = id;
        matches.push({
          id,
          sectionNumber,
          sectionTitle,
          label,
          excerpt: text.length > 210 ? `${text.slice(0, 207)}…` : text,
        });
      });
    });
    setResults(matches);
  };

  const jumpToResult = (id: string) => {
    const target = rootRef.current?.querySelector<HTMLElement>(`#${id}`);
    if (!target) return;
    const section = target.closest<HTMLDetailsElement>(".legal-section");
    if (section) section.open = true;
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    rootRef.current?.querySelectorAll(".legal-search-hit").forEach((element) => element.classList.remove("legal-search-hit"));
    window.requestAnimationFrame(() => {
      target.classList.add("legal-search-hit");
      target.setAttribute("tabindex", "-1");
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.focus({ preventScroll: true });
      highlightTimer.current = setTimeout(() => {
        target.classList.remove("legal-search-hit");
        target.removeAttribute("tabindex");
      }, 2600);
    });
  };

  return <section className="legal-reader-tools" aria-label="Rechtskunde durchsuchen und Kapitel steuern">
    <div className="legal-reader-tool-row">
      <label className="legal-search-box">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></svg>
        <span className="sr-only">Begriff in Rechtskunde suchen</span>
        <input type="search" value={query} onChange={(event) => search(event.target.value)} placeholder="Begriff suchen, z. B. Deliktsfähigkeit" autoComplete="off" />
        {query && <button type="button" aria-label="Suche leeren" onClick={() => search("")}>×</button>}
      </label>
      <div className="legal-expand-actions">
        <button type="button" onClick={() => setAllSections(true)}>Alles ausklappen</button>
        <button type="button" onClick={() => setAllSections(false)}>Alles einklappen</button>
      </div>
    </div>
    {query.trim().length >= 2 && <div className="legal-search-results" aria-live="polite">
      <header><b>{results.length} {results.length === 1 ? "Fundstelle" : "Fundstellen"}</b><span>Antippen, um direkt zur Stelle zu springen</span></header>
      {results.length ? <div>{results.map((result) => <button type="button" key={result.id} onClick={() => jumpToResult(result.id)}><span>{result.sectionNumber}</span><div><small>{result.sectionTitle}</small><b>{result.label}</b><p>{result.excerpt}</p></div><i>→</i></button>)}</div> : <p className="legal-search-empty">Kein Treffer. Prüfe die Schreibweise oder suche nach einem kürzeren Wortstamm.</p>}
    </div>}
  </section>;
}

function RechtskundeLesson({ onBack, onProgressChange }: { onBack: () => void; onProgressChange: (progress: QuestionProgress) => void }) {
  const legalRootRef = useRef<HTMLElement>(null);
  return <section className="page-section legal-reader" ref={legalRootRef}><button className="back-button" onClick={onBack}>← Schriftliche Fachbereiche</button>
    <header className="legal-hero"><div><span className="eyebrow light">Schriftliche Prüfung · Rechtskunde</span><h1>Rechtssicher entscheiden.<br />Prüfungssicher begründen.</h1><p>Nach deiner Unterlage strukturiert und für Thüringen mit den geltenden Rechtsgrundlagen abgeglichen.</p></div><div><b>19</b><span>Lernfelder</span><small>Rechtsstand 11/2026</small></div></header>
    <aside className="legal-disclaimer"><span>§</span><div><b>Lernunterlage – keine Rechtsberatung</b><p>Für den Einsatz gelten immer die aktuelle Rechtslage, Thüringer VFA/SOP, örtliche Dienstanweisungen und die konkrete Situation. Die rechtliche Bewertung bleibt eine Einzelfallentscheidung.</p></div></aside>
    <LegalReaderTools rootRef={legalRootRef} />
    <div className="legal-reading-flow">
      <LegalSection number="01" kicker="Grundlagen" title="Rechtsnormen, Rangordnung und Rechtssubjekte"><div className="legal-copy"><p><b>Rechtsnormen</b> sind <mark>verbindliche Regeln des Rechts</mark>, die <mark>menschliches Verhalten ordnen</mark> und bei Verstößen <mark>staatlich durchgesetzt</mark> werden können. Für Prüfungsfälle ist zuerst zu klären, <b>welche Norm gilt, wer handelt und welche Rechtsfolge</b> sich daraus ergibt.</p><div className="legal-compare"><article><span>Merkmal 1</span><b>Allgemein und verbindlich</b><p>Die Regel richtet sich an einen abstrakt bestimmten Personenkreis und beansprucht rechtliche Verbindlichkeit.</p></article><article><span>Merkmal 2</span><b>Staatlich durchsetzbar</b><p>Die Rechtsordnung verbindet Verstöße mit Rechtsfolgen, die erforderlichenfalls durch staatliche Organe durchgesetzt werden.</p></article></div><h3>Formen von Rechtsnormen</h3><div className="legal-grid"><article><b>Gesetz</b><p>Vom zuständigen Parlament im Gesetzgebungsverfahren beschlossen, etwa NotSanG oder ThürRettG.</p></article><article><b>Rechtsverordnung</b><p>Wird durch die Exekutive aufgrund einer gesetzlichen Ermächtigung erlassen, etwa die NotSan-APrV.</p></article><article><b>Satzung</b><p>Autonome Regelung einer juristischen Person des öffentlichen Rechts innerhalb ihrer Zuständigkeit.</p></article><article><b>Gewohnheitsrecht</b><p>Entsteht durch langdauernde gleichmäßige Übung und die Überzeugung, dass diese rechtlich geboten ist.</p></article></div><h3>Vereinfachte Rangordnung</h3><div className="legal-levels"><span><b>1</b>Grundgesetz / Verfassung</span><span><b>2</b>Formelles Gesetz</span><span><b>3</b>Rechtsverordnung</span><span><b>4</b>Satzung</span></div><p>Niederrangiges Recht darf höherrangigem Recht nicht widersprechen. Bundes- und Landesrecht sind zusätzlich nach Gesetzgebungskompetenz zu unterscheiden; innerhalb seiner Geltung gilt: <b>Bundesrecht bricht Landesrecht</b> (Art. 31 GG). Das NotSanG ist Bundesrecht für das Berufsrecht, das ThürRettG Landesrecht für Organisation und Aufgaben des Thüringer Rettungsdienstes.</p><h3>Wichtige Rechtsgrundlagen im Rettungsdienst</h3><div className="legal-compare"><article><span>Bundesrecht</span><b>NotSanG und SGB V</b><p>Das NotSanG regelt Berufsbezeichnung, Ausbildung und heilkundliche Befugnisse. Das SGB V enthält sozialrechtliche Regeln zu Krankenbeförderung, Rettungsdienstleistungen und Finanzierung.</p></article><article><span>Landesrecht Thüringen</span><b>ThürRettG und ThürBKG</b><p>Das ThürRettG regelt Organisation, Aufgaben und Träger des Rettungsdienstes. Das ThürBKG betrifft Brandschutz, allgemeine Hilfe und Katastrophenschutz.</p></article></div><aside className="legal-key"><small>Art. 79 Abs. 3 GG</small><h3>Ewigkeitsgarantie</h3><p>Unzulässig sind Grundgesetzänderungen, welche die Gliederung des Bundes in Länder, die grundsätzliche Mitwirkung der Länder bei der Gesetzgebung oder die in Art. 1 und Art. 20 GG niedergelegten Grundsätze berühren.</p></aside><div className="legal-callout"><b>Prüfungsfrage mit Lösung</b><p><strong>Frage:</strong> Welche Aspekte des Grundgesetzes schützt die Ewigkeitsgarantie?</p><p><strong>Lösung:</strong> Geschützt sind die Gliederung des Bundes in Länder, die grundsätzliche Mitwirkung der Länder an der Gesetzgebung sowie die Grundsätze aus <strong>Art. 1 GG</strong> – insbesondere Menschenwürde und Bindung der Staatsgewalt an die Grundrechte – und aus <strong>Art. 20 GG</strong> – Republik, Demokratie, Sozialstaat, Bundesstaat und Rechtsstaat mit Gewaltenteilung und Bindung an Recht und Gesetz. Nicht jeder einzelne Grundrechtsartikel ist dadurch unveränderlich.</p></div><h3>Natürliche und juristische Personen</h3><p>Menschen sind natürliche Personen. Juristische Personen sind rechtlich verselbstständigte Organisationen, etwa eingetragene Vereine oder Kapitalgesellschaften. Ihre Rechtsfähigkeit entsteht nach den Regeln der jeweiligen Rechtsform – <b>nicht durch eine feste Zahl von 21 Mitgliedern</b>.</p><div className="legal-grid"><article><b>Rechtsfähigkeit</b><p>Fähigkeit, Träger von Rechten und Pflichten zu sein.</p></article><article><b>Geschäftsfähigkeit</b><p>Unter 7 geschäftsunfähig; 7 bis 17 beschränkt geschäftsfähig; ab 18 grundsätzlich voll geschäftsfähig.</p></article><article><b>Deliktsfähigkeit</b><p>Haftung nach §§ 827, 828 BGB hängt unter anderem von Alter, Zustand und Einsichtsfähigkeit ab.</p></article><article><b>Straffähigkeit</b><p>Unter 14 schuldunfähig; bei Jugendlichen Reifeprüfung, bei Heranwachsenden kann Jugendstrafrecht gelten.</p></article></div></div></LegalSection>

      <LegalSection number="02" kicker="Berufsrecht" title="Notfallsanitätergesetz: Berufsbezeichnung, Erlaubnis und Befugnis"><div className="legal-copy"><p>Das NotSanG trennt die Erlaubnis zum Führen der Berufsbezeichnung, das Ausbildungsziel und die eigenverantwortliche Durchführung heilkundlicher Maßnahmen. Diese Ebenen dürfen in der Prüfung nicht vermischt werden.</p><aside className="legal-key"><small>§ 1 NotSanG</small><h3>Geschützte Berufsbezeichnung</h3><p>Wer die Berufsbezeichnung „Notfallsanitäterin“ oder „Notfallsanitäter“ führen will, bedarf grundsätzlich der staatlichen Erlaubnis.</p></aside><h3>Vier Voraussetzungen nach § 2 Abs. 1 NotSanG</h3><div className="legal-checklist"><span>Vorgeschriebene Ausbildungszeit und staatliche Prüfung</span><span>Zuverlässigkeit zur Berufsausübung</span><span>Gesundheitliche Eignung</span><span>Erforderliche Kenntnisse der deutschen Sprache</span></div><h3>Wann darf die Berufsbezeichnung nicht mehr geführt werden?</h3><p>Verloren geht rechtlich nicht die absolvierte Ausbildung, sondern die <b>staatliche Erlaubnis zum Führen der Berufsbezeichnung</b>. Ohne diese Erlaubnis darf die Bezeichnung „Notfallsanitäterin“ oder „Notfallsanitäter“ nicht mehr geführt werden.</p><div className="legal-grid"><article><b>Rücknahme</b><p>Eine Voraussetzung nach § 2 Abs. 1 Nr. 1 bis 3 fehlte bereits, als die Erlaubnis erteilt wurde. Die Erlaubnis war damit von Anfang an fehlerhaft.</p></article><article><b>Widerruf – zwingend</b><p>Fällt die für die Berufsausübung erforderliche Zuverlässigkeit später weg, muss die Erlaubnis widerrufen werden.</p></article><article><b>Widerruf – möglich</b><p>Fällt die gesundheitliche Eignung später weg, kann die Behörde die Erlaubnis widerrufen.</p></article><article><b>Verzicht</b><p>Die berechtigte Person kann gegenüber der zuständigen Behörde freiwillig auf die Erlaubnis verzichten.</p></article></div><aside className="legal-warning"><b>Prüfungsfalle: Berufspflichtverletzung</b><p>Eine Berufspflichtverletzung beendet die Erlaubnis nicht automatisch. Sie kann jedoch Tatsachen liefern, aus denen sich fehlende Zuverlässigkeit ergibt. Erst die rechtlich wirksame Rücknahme, der Widerruf oder der Verzicht beendet die Erlaubnis.</p></aside>
        <h3>Drei Wege im Einsatz</h3>
        <div className="legal-grid notsan-exam-grid">
          <article><small>Eigenverantwortlich im zeitkritischen Einzelfall</small><b>§ 2a NotSanG</b><p>Die Maßnahme wurde in der Ausbildung <mark>erlernt</mark>, wird <mark>beherrscht</mark> und ist nötig, um Lebensgefahr oder wesentliche Folgeschäden abzuwenden. Die Befugnis reicht bis zum Eintreffen des Notarztes oder bis zum Beginn weiterer ärztlicher, auch teleärztlicher, Versorgung.</p></article>
          <article><small>Ärztlich im konkreten Fall angeordnet</small><b>Einzeldelegation · § 4 Abs. 2 Nr. 2 b</b><p>Eine Ärztin oder ein Arzt ordnet die Maßnahme für diesen Patienten an. NotSan führen die Anordnung fachgerecht aus und melden Bedenken oder fehlende Kompetenz.</p></article>
          <article><small>Ärztlich im Voraus festgelegt</small><b>Standardvorgabe · § 4 Abs. 2 Nr. 2 c</b><p>Der ÄLRD oder verantwortliche Ärzte geben Maßnahmen für definierte Situationen vor, überprüfen und verantworten sie. NotSan prüfen, ob der Patient zur freigegebenen Vorgabe passt.</p></article>
        </div>
        <aside className="legal-key"><b>Prüfungsmerksatz</b><p><mark>§ 4 = Ausbildungsziel.</mark> Nr. 1 c beschreibt, was für die eigenverantwortliche Erstversorgung erlernt werden soll. Nr. 2 b und c beschreiben die Mitwirkung bei ärztlicher Einzelanordnung bzw. Standardvorgabe. <mark>§ 2a = gesetzliche Befugnis</mark> im zeitkritischen Einzelfall.</p></aside>
        <p><a href="https://www.gesetze-im-internet.de/notsang/__2a.html">§ 2a NotSanG</a> · <a href="https://www.gesetze-im-internet.de/notsang/__4.html">§ 4 NotSanG</a></p>
      </div></LegalSection>

      <LegalSection number="03" kicker="Landesrecht Thüringen" title="ThürRettG: Begriffe, Träger und ÄLRD"><div className="legal-copy"><p>Das Thüringer Rettungsdienstgesetz organisiert die rettungsdienstlichen Strukturen des Landes. Es definiert Notfallpatient, Krankenfahrt und Krankentransport und bestimmt die Aufgabenträger.</p><aside className="legal-key"><small>§ 3 Abs. 2 ThürRettG</small><h3>Notfallpatient</h3><p>Notfallpatienten sind Verletzte oder Erkrankte, die sich in <mark>Lebensgefahr</mark> befinden oder bei denen <mark>schwere gesundheitliche Schäden</mark> zu befürchten sind. Die sofort notwendige Notfallrettung umfasst lebensrettende Maßnahmen beziehungsweise Maßnahmen zur Verhinderung schwerer Schäden, gegebenenfalls Transportfähigkeit und fachgerecht betreuten Transport.</p></aside><div className="legal-compare"><article><span>§ 3 Abs. 4 ThürRettG</span><b>Krankentransport</b><p>Beförderung sonstiger kranker, verletzter oder hilfsbedürftiger Personen, die nach ärztlicher Beurteilung während des Transports <mark>fachgerechte medizinische Betreuung</mark> oder ein <mark>besonders ausgestattetes Rettungsmittel</mark> benötigen beziehungsweise voraussichtlich benötigen.</p></article><article><span>§ 3 Abs. 1 ThürRettG</span><b>Krankenfahrt</b><p>Beförderung kranker Personen, die nach ärztlicher Beurteilung <mark>weder fachgerechte Betreuung und Hilfeleistung noch die Beförderung in einem Rettungsmittel</mark> benötigen.</p></article></div><aside className="legal-key"><small>§ 5 ThürRettG</small><h3>Aufgabenträger</h3><p>Aufgabenträger des bodengebundenen Rettungsdienstes sind grundsätzlich die <mark>Landkreise</mark> und <mark>kreisfreien Städte</mark> beziehungsweise gebildete <mark>Rettungsdienstzweckverbände</mark>. Für einzelne Bereiche, insbesondere Luftrettung und besondere überregionale Aufgaben, gelten die weiteren gesetzlichen Zuständigkeitsregelungen.</p></aside><p>Für Notfallsanitäter besonders relevant sind außerdem die Ärztliche Leitung Rettungsdienst, Qualitätsvorgaben und die standardmäßige Vorgabe heilkundlicher Maßnahmen.</p><div className="legal-decision-chain"><span>ÄLRD definiert geeignete Zustandsbilder und Maßnahmen</span><i>→</i><span>Qualifikation und Kompetenz werden überprüft</span><i>→</i><span>NotSan prüft Indikation, Kontraindikationen und eigene Beherrschung</span><i>→</i><span>Durchführung, Überwachung, Übergabe und Dokumentation</span></div><aside className="legal-warning"><b>Systemverantwortung ersetzt keine Einsatzverantwortung</b><p>Standardvorgaben schaffen einen Handlungsrahmen. Im Einzelfall bleiben Übernahme-, Durchführungs-, Überwachungs- und Dokumentationsverantwortung bei der handelnden Person. Bei fehlender Kompetenz, unklarer Lage oder Abweichung ist ärztliche Unterstützung einzuholen.</p></aside></div></LegalSection>

      <LegalSection number="04" kicker="Strafrecht" title="Tat, Unterlassen und Rechtfertigung"><div className="legal-copy"><div className="legal-formula"><b>Tatbestand</b><span>→</span><b>Rechtswidrigkeit</b><span>→</span><b>Schuld</b></div><h3>Die drei Bestandteile einer Straftat</h3><div className="legal-grid"><article><b>1 · Tatbestand</b><p>Objektiv: <mark>Handlung oder Unterlassen</mark>, <mark>Erfolg</mark>, <mark>Kausalität</mark> und weitere Merkmale der Norm. Subjektiv: vor allem <mark>Vorsatz</mark>; <mark>Fahrlässigkeit</mark> nur, wenn das Gesetz sie ausdrücklich bestraft.</p></article><article><b>2 · Rechtswidrigkeit</b><p>Ist der Tatbestand erfüllt, wird nach einer <mark>Rechtfertigung</mark> gefragt, etwa <mark>Einwilligung</mark>, <mark>Notwehr</mark> nach § 32 StGB oder rechtfertigendem <mark>Notstand</mark> nach § 34 StGB.</p></article><article><b>3 · Schuld</b><p>Die Tat muss <mark>persönlich vorwerfbar</mark> sein. Zu prüfen sind insbesondere <mark>Schuldfähigkeit</mark>, <mark>Unrechtsbewusstsein</mark> und mögliche <mark>Entschuldigungsgründe</mark>.</p></article><article><b>Ergebnis</b><p>Nur wenn <mark>Tatbestand</mark>, <mark>Rechtswidrigkeit</mark> und <mark>Schuld</mark> vorliegen, ist die Tat <mark>strafbar</mark>; außerdem dürfen keine persönlichen Strafausschließungsgründe entgegenstehen.</p></article></div><h3>Wann wurde keine Straftat begangen?</h3><div className="legal-compare"><article><span>Schon kein Tatbestand</span><p>Ein notwendiges Merkmal fehlt, etwa kein sorgfaltswidriges Verhalten, keine Kausalität oder bei einem Vorsatzdelikt kein Vorsatz.</p></article><article><span>Handlung gerechtfertigt</span><p>Der Tatbestand kann erfüllt sein, die Handlung ist aber wegen Einwilligung, Notwehr oder Notstand rechtmäßig. Dann fehlt die Rechtswidrigkeit.</p></article></div><p>Fehlt die Schuld, bleibt die Handlung zwar rechtswidrig, wird der Handelnde aber nicht wegen einer schuldhaften Straftat bestraft. Im Fallbeispiel deshalb nie nur das Ergebnis nennen, sondern jede Stufe mit dem Sachverhalt begründen.</p><div className="legal-grid"><article><b>§ 32 StGB · Notwehr</b><p>Erforderliche und gebotene Verteidigung gegen einen gegenwärtigen rechtswidrigen Angriff.</p></article><article><b>§ 34 StGB · Notstand</b><p>Gegenwärtige, nicht anders abwendbare Gefahr; das geschützte Interesse muss wesentlich überwiegen und die Handlung angemessen sein.</p></article><article><b>§ 323c StGB</b><p>Erforderliche und zumutbare Hilfe bei Unglücksfällen, gemeiner Gefahr oder Not.</p></article><article><b>§ 13 StGB</b><p>Unechtes Unterlassen bei besonderer Einstandspflicht, möglicher Handlung und Gleichwertigkeit mit aktivem Tun.</p></article></div><p><b>Prüfungsfalle:</b> Vorbereitungshandlungen sind grundsätzlich nicht strafbar, sofern das Gesetz sie nicht besonders unter Strafe stellt. Der Versuch beginnt mit dem unmittelbaren Ansetzen und ist nach § 23 StGB je nach Delikt strafbar.</p></div></LegalSection>

      <LegalSection number="05" kicker="Patientenautonomie" title="Einwilligung, Behandlungsvertrag und Patientenrechte"><div className="legal-copy"><p>Eine medizinische Maßnahme greift in Körper und Selbstbestimmung ein. Rechtmäßig wird sie grundsätzlich durch wirksame Einwilligung oder eine andere tragfähige Rechtfertigung.</p><div className="legal-checklist"><span>Einwilligungsfähigkeit prüfen</span><span>Verständlich aufklären</span><span>Freiwillige Entscheidung</span><span>Konkrete Maßnahme erfassen</span><span>Vor Durchführung einwilligen lassen</span><span>Alles nachvollziehbar dokumentieren</span></div><h3>Was bedeutet Einwilligungsfähigkeit?</h3><p>Einwilligungsfähig ist, wer <b>Wesen, Bedeutung, Nutzen, Risiken und mögliche Folgen</b> der konkreten medizinischen Maßnahme verstehen, die Informationen auf die eigene Situation beziehen, gegeneinander abwägen und danach eine freie Entscheidung treffen kann.</p><div className="legal-grid"><article><b>Entscheidungsbezogen</b><p>Die Fähigkeit wird für die konkrete Maßnahme geprüft. Eine einfache Entscheidung kann verstanden werden, obwohl eine besonders komplexe Entscheidung überfordert.</p></article><article><b>Situations- und zeitbezogen</b><p>Schmerz, Hypoxie, Schock, Intoxikation, Delir oder Bewusstseinsstörung können die Fähigkeit vorübergehend beeinträchtigen. Diagnose oder Alkoholwert allein entscheiden sie aber nicht.</p></article><article><b>Nicht mit Geschäftsfähigkeit verwechseln</b><p>Einwilligungsfähigkeit ist keine starre Alters- oder Geschäftsfähigkeitsgrenze. Auch Minderjährige können abhängig von Reife, Verständnis und Tragweite einwilligungsfähig sein.</p></article><article><b>Präklinisch prüfen</b><p>Der Patient soll Situation und vorgeschlagene Maßnahme in eigenen Worten wiedergeben, Folgen einer Zustimmung oder Ablehnung erfassen und nachvollziehbar abwägen können. Befund und Gespräch werden dokumentiert.</p></article></div><aside className="legal-key"><small>Wenn die Fähigkeit fehlt</small><h3>Vertretung, Patientenwille und zeitkritischer Notfall</h3><p>Dann sind eine passende Patientenverfügung, der zuständige Vertreter und der bekannte oder mutmaßliche Wille zu prüfen. Ist eine Maßnahme unaufschiebbar und kein Vertreter rechtzeitig erreichbar, darf sie nach § 630d BGB durchgeführt werden, wenn sie dem mutmaßlichen Willen entspricht.</p></aside><div className="legal-compare"><article><span>§ 1 BGB</span><b>Rechtsfähigkeit ab Geburt</b><p>Die Rechtsfähigkeit beginnt mit der Vollendung der Geburt. Der Mensch kann damit Träger von Rechten und Pflichten sein. Rechtsfähigkeit ist nicht dasselbe wie Geschäfts- oder Einwilligungsfähigkeit.</p></article><article><span>§§ 630a ff. BGB</span><b>Besonderer Dienstvertrag</b><p>Beim Behandlungsvertrag wird fachgerechte Behandlung nach anerkanntem Standard geschuldet, grundsätzlich aber kein bestimmter Heilungserfolg. Deshalb ist er ein besonderer Dienstvertrag und kein gewöhnlicher Werkvertrag.</p></article></div><h3>Wo ist das Patientenrechtegesetz geregelt?</h3><p>Das Patientenrechtegesetz ist kein eigener Gesetzesband. Es hat die wesentlichen Rechte im Jahr 2013 vor allem als <b>§§ 630a bis 630h in das BGB</b> eingefügt. Ergänzende Rechte ergeben sich unter anderem aus Grundgesetz, SGB V, Datenschutz- und Strafrecht.</p><h3>Zentrale Patientenrechte</h3><div className="legal-grid"><article><b>§§ 630a, 630c · Standard und Information</b><p>Behandlung nach fachlichem Standard sowie verständliche Information über Diagnose, Entwicklung, Therapie und erforderliche Maßnahmen.</p></article><article><b>§ 630d · Einwilligung</b><p>Vor der medizinischen Maßnahme erforderlich; jederzeit formlos widerrufbar. Bei unaufschiebbarer Maßnahme und fehlender Einwilligungsfähigkeit kann der mutmaßliche Wille tragen.</p></article><article><b>§ 630e · Aufklärung</b><p>Verständlich, rechtzeitig und bezogen auf Art, Umfang, Durchführung, Folgen, Risiken, Dringlichkeit und relevante Alternativen.</p></article><article><b>§ 630f · Dokumentation</b><p>Im unmittelbaren zeitlichen Zusammenhang; wesentliche Befunde, Maßnahmen, Wirkungen, Einwilligung und Aufklärung müssen nachvollziehbar bleiben.</p></article><article><b>§ 630g · Einsicht</b><p>Grundsätzlich unverzügliche Einsicht in die vollständige Behandlungsakte; gesetzliche Ausnahmen sind eng begrenzt und zu begründen.</p></article><article><b>§ 630h · Beweislast</b><p>Fehlende Dokumentation einer gebotenen wesentlichen Maßnahme kann die Vermutung begründen, dass sie nicht durchgeführt wurde.</p></article></div><p>Die Geschäftsführung ohne Auftrag kann zivilrechtlich ergänzend relevant sein, ersetzt aber keine sorgfältige Willensprüfung.</p><aside className="legal-key"><small>Ablehnung</small><h3>Einwilligungsfähige Menschen dürfen auch unvernünftig entscheiden</h3><p>Risiken und Alternativen erklären, Verständnis prüfen, Warnzeichen und Wiedervorstellung erläutern, möglichst Zeugen einbeziehen und die Entscheidung vollständig dokumentieren. Zwang allein wegen medizinischer Unvernunft ist nicht zulässig.</p></aside></div></LegalSection>

      <LegalSection number="06" kicker="Thüringen" title="Psychische Krise, Unterbringung und Fixierung"><div className="legal-copy"><p>Psychische Erkrankung allein rechtfertigt weder Unterbringung noch Zwang. Entscheidend sind konkrete Gefahr, passende Rechtsgrundlage, Erforderlichkeit und Verhältnismäßigkeit.</p><h3>Drei Unterbringungsarten klar trennen</h3><div className="legal-grid"><article><mark><b>Öffentlich-rechtlich</b></mark><p><mark><strong>§§ 7 bis 9 ThürPsychKG</strong></mark>: Gegenwärtige erhebliche Gefahr für Leben oder Gesundheit des psychisch kranken Menschen oder für bedeutende Rechtsgüter anderer, die infolge der Erkrankung entsteht und nicht anders abgewendet werden kann. Fehlende Behandlungsbereitschaft allein genügt nicht.</p></article><article><mark><b>Zivilrechtlich</b></mark><p><mark><strong>§ 1831 BGB</strong></mark>: Unterbringung durch einen Betreuer oder ausdrücklich Bevollmächtigten zur Abwehr erheblicher Selbstschädigung oder zur notwendigen Untersuchung und Behandlung unter den gesetzlichen Voraussetzungen. Grundsätzlich ist die Genehmigung des Betreuungsgerichts erforderlich.</p></article><article><mark><b>Strafrechtlich</b></mark><p><mark><strong>§§ 63 und 64 StGB</strong></mark>: Gerichtliche Maßregeln nach einer rechtswidrigen Tat, etwa Unterbringung in einem psychiatrischen Krankenhaus oder einer Entziehungsanstalt. Sie sind keine Rechtsgrundlage für eine spontane präklinische Unterbringung.</p></article></div><h3>Öffentlich-rechtlich: geplant und vorläufig</h3><div className="legal-compare legal-placement-compare"><article><span>Regulär · §§ 7 und 8 ThürPsychKG</span><b>Gerichtliche Unterbringung</b><p>Der Sozialpsychiatrische Dienst stellt den Antrag beim zuständigen Gericht und fügt grundsätzlich ein ärztliches Gutachten bei. Das Gericht entscheidet über die Unterbringung.</p></article><article><span>Akut · § 9 ThürPsychKG</span><b>Vorläufige Unterbringung</b><p>Bestehen dringende Anhaltspunkte für § 7 und kann die gerichtliche Entscheidung nicht rechtzeitig erreicht werden, darf der Sozialpsychiatrische Dienst die Unterbringung für höchstens 24 Stunden ab Beginn anordnen. Der gerichtliche Antrag nach § 8 ist unverzüglich zu stellen.</p></article></div><aside className="legal-key"><small>§ 7 ThürPsychKG</small><h3>Was bedeutet gegenwärtige Gefahr?</h3><p>Ein schädigendes Ereignis ist bereits eingetreten, steht unmittelbar bevor oder ist zwar zeitlich nicht vorhersehbar, wegen besonderer Umstände aber jederzeit zu erwarten. Die Gefahr muss gerade infolge der psychischen Erkrankung bestehen und darf nicht durch ein milderes Mittel abwendbar sein.</p></aside><h3>Zivilrechtlich: Betreuer und Vollmacht reichen allein nicht aus</h3><div className="legal-compare"><article><span>Betreuer</span><b>Ausdrücklicher Aufgabenbereich</b><p>Der Betreuer darf über eine freiheitsentziehende Unterbringung oder Maßnahme nur entscheiden, wenn dieser Aufgabenbereich vom Betreuungsgericht ausdrücklich angeordnet wurde. Zusätzlich ist grundsätzlich die gerichtliche Genehmigung nach § 1831 BGB nötig.</p></article><article><span>Bevollmächtigter</span><b>Schriftlich und ausdrücklich</b><p>Eine Vorsorgevollmacht trägt nur, wenn sie schriftlich erteilt wurde und Unterbringung beziehungsweise freiheitsentziehende Maßnahmen ausdrücklich umfasst. Bei Gefahr durch Aufschub ist eine fehlende gerichtliche Genehmigung unverzüglich nachzuholen.</p></article></div><h3>Wer macht präklinisch was?</h3><div className="legal-checklist"><span>NotSan: Gefahr erkennen, schützen, deeskalieren, medizinisch versorgen und Unterstützung nachfordern</span><span>Sozialpsychiatrischer Dienst: öffentlich-rechtlichen Antrag stellen oder vorläufig anordnen</span><span>Betreuungsgericht: Unterbringung beziehungsweise Genehmigung entscheiden</span><span>Betreuer/Bevollmächtigter: nur innerhalb ausdrücklich übertragener Befugnisse handeln</span><span>Polizei: Gefahrenabwehr und erforderliche Vollzugshilfe, nicht medizinische Indikationsstellung</span><span>Notarzt: medizinische Beurteilung, Behandlung und Überwachung</span></div><aside className="legal-key"><small>Saubere Trennung</small><h3>Unterbringung ist nicht dasselbe wie Fixierung</h3><p>Eine Unterbringung beschränkt den Aufenthaltsort. Eine Fixierung hebt die Bewegungsfreiheit zusätzlich weitgehend oder vollständig auf und braucht eine eigene Prüfung. Ein Unterbringungsbeschluss erlaubt daher nicht automatisch eine Fixierung.</p></aside><h3>Wann liegt eine freiheitsentziehende Maßnahme vor?</h3><div className="legal-grid"><article><b>Typische Beispiele</b><p>Festhalten, Bett- oder Gurtsystem, vollständige Bettgitter bei nicht selbstständig überwindbarer Barriere, verschlossener Raum, Fesseln an der Trage oder gezielt bewegungshemmende Medikation.</p></article><article><b>Nicht automatisch Freiheitsentziehung</b><p>Ortungschip, Klingel- oder Sensormatte überwachen zunächst nur. Entscheidend ist, ob die Maßnahme nach Zweck und Wirkung die Fortbewegungsfreiheit gegen oder ohne den natürlichen Willen tatsächlich aufhebt.</p></article></div><aside className="legal-warning"><b>§ 14 ThürPsychKG ist keine pauschale Fixierungsbefugnis am Einsatzort</b><p>Die Vorschrift regelt besondere Sicherungsmaßnahmen bei bereits untergebrachten Patienten in der Einrichtung. Präklinisch braucht körperlicher Zwang eine eigene Rechtsgrundlage im konkreten Fall. Ein rechtfertigender Notstand nach § 34 StGB kommt nur bei gegenwärtiger, nicht anders abwendbarer Gefahr, deutlichem Überwiegen des geschützten Interesses und einem angemessenen Mittel in Betracht.</p></aside><h3>Fixierung während einer Unterbringung</h3><ul><li>Nur bei gegenwärtiger erheblicher Gefahr und nur als erforderliches, geeignetes und mildestes Mittel.</li><li>Nicht nur kurzfristige Fixierung: grundsätzlich vorherige richterliche Entscheidung.</li><li>Als kurzfristig gilt sie in der Regel, wenn sie absehbar weniger als 30 Minuten dauert.</li><li>Bei Gefahr im Verzug gelten enge Anordnungs- und gerichtliche Nachholungspflichten.</li><li>Regelmäßige ärztliche Überwachung und ununterbrochene Eins-zu-eins-Betreuung durch therapeutisches oder pflegerisches Personal.</li><li>Beenden, sobald die Voraussetzungen entfallen; Grund, Beginn, Ende, Verlauf, Überwachung und besondere Vorkommnisse dokumentieren.</li><li>Sobald der Zustand es zulässt: Nachbesprechung und Hinweis auf die Möglichkeit nachträglicher gerichtlicher Überprüfung.</li></ul><div className="legal-callout"><b>Präklinische Merklinie</b><p>Gefahr konkret beschreiben → Einwilligungsfähigkeit und natürlichen Willen prüfen → deeskalieren → mildestes geeignetes Mittel → Sozialpsychiatrischen Dienst, Polizei und Notarzt lageabhängig frühzeitig einbinden → Atemweg, Kreislauf und Lage kontinuierlich überwachen → lückenlos dokumentieren.</p></div></div></LegalSection>

      <LegalSection number="07" kicker="Entwicklung seit 2014" title="Wie sich das Notfallsanitätergesetz entwickelt hat">
        <div className="legal-copy">
          <div className="legal-grid notsan-exam-grid">
            <article><small>2014</small><b>Neues Berufsbild</b><p>Das NotSanG tritt in Kraft. Die dreijährige Vollzeitausbildung mit staatlicher Prüfung löst die Rettungsassistentenausbildung ab.</p></article>
            <article><small>2021</small><b>Eigene Einsatzbefugnis</b><p>§ 2a regelt ausdrücklich, wann NotSan heilkundliche Maßnahmen zur Abwehr von Lebensgefahr oder wesentlichen Folgeschäden eigenverantwortlich durchführen dürfen.</p></article>
            <article><small>2023</small><b>Medikamente und BtM</b><p>Medikamentöse Maßnahmen werden in §§ 2a und 4 ausdrücklich genannt. Für Betäubungsmittel gelten zusätzlich die engen Voraussetzungen des § 13 Abs. 1b BtMG.</p></article>
          </div>
          <aside className="legal-callout"><b>Übergang vom Rettungsassistenten</b><p>Die alte Berufserlaubnis blieb gültig (§ 30). Der Wechsel zum NotSan war über die Übergangsprüfungen nach § 32 möglich. Die Übergangsfrist endete Ende 2023.</p></aside>
          <p><a href="https://www.gesetze-im-internet.de/notsang/">NotSanG</a> · <a href="https://www.gesetze-im-internet.de/btmg_1981/__13.html">§ 13 BtMG</a></p>
        </div>
      </LegalSection>

      <LegalSection number="08" kicker="Willensermittlung" title="Patientenverfügung, Betreuung und Minderjährige"><div className="legal-copy"><p>Nach § 1827 BGB wird zunächst geprüft, ob eine schriftliche Patientenverfügung auf die aktuelle Lebens- und Behandlungssituation passt. Trifft sie zu, ist ihr Geltung zu verschaffen. Trifft sie nicht zu oder fehlt sie, sind Behandlungswünsche und der mutmaßliche Wille anhand konkreter Anhaltspunkte zu ermitteln.</p><div className="legal-grid"><article><b>Betreuung</b><p>Eine Betreuung bedeutet nicht automatisch Einwilligungsunfähigkeit. Entscheidend sind Aufgabenkreis und konkrete Fähigkeit des Patienten.</p></article><article><b>Unterbringung</b><p>Die zivilrechtliche Unterbringung durch einen Vertreter ist heute insbesondere in § 1831 BGB geregelt.</p></article><article><b>Minderjährige</b><p>Einwilligungsfähigkeit richtet sich nach Reife, Verständnis und Tragweite – nicht starr nach dem 14. Geburtstag.</p></article><article><b>Notfall</b><p>Bei dringender Gefahr und fehlender Einwilligungsfähigkeit ist der mutmaßliche Wille maßgeblich; Eltern oder Vertreter sind, soweit zeitlich möglich, einzubeziehen.</p></article></div></div></LegalSection>

      <LegalSection number="09" kicker="Datenschutz" title="Schweigepflicht und Informationsweitergabe"><div className="legal-copy"><aside className="legal-key"><small>Wo geregelt?</small><h3>Zentral in § 203 StGB</h3><p>Für Notfallsanitäter ist die unbefugte Offenbarung fremder Geheimnisse vor allem durch § 203 Abs. 1 Nr. 1 StGB strafrechtlich erfasst, weil die Berufsbezeichnung eine staatlich geregelte Ausbildung voraussetzt. In der Ausbildung verpflichtet zusätzlich § 14 Nr. 3 NotSanG zur Schweigepflicht. Für die Verarbeitung personenbezogener Gesundheitsdaten gelten daneben insbesondere DSGVO, BDSG sowie dienst- und arbeitsrechtliche Vorgaben.</p></aside><p>Geschützt sind nicht nur Diagnosen, sondern bereits die Tatsache der Behandlung sowie persönliche, familiäre und wirtschaftliche Informationen. Die Pflicht gilt auch außerhalb des Dienstes und nach § 203 Abs. 5 StGB grundsätzlich über den Tod des Betroffenen hinaus.</p><div className="legal-compare"><article><span>Zulässige Offenbarung</span><p>Ausdrückliche oder mutmaßliche Einwilligung, gesetzliche Übermittlungsbefugnis oder -pflicht sowie im Ausnahmefall ein rechtfertigender Notstand nach § 34 StGB. Weitergegeben wird nur, was für den konkreten Zweck erforderlich ist.</p></article><article><span>Kein automatisches Auskunftsrecht</span><p>Ehepartner, Eltern Volljähriger, Arbeitgeber, Presse und Polizei erhalten nicht allein aufgrund ihrer Stellung medizinische Informationen. Eine polizeiliche Nachfrage hebt die Schweigepflicht nicht auf.</p></article></div><aside className="legal-warning"><b>Bricht man die Schweigepflicht, wenn man die Polizei informiert?</b><p><b>Möglicherweise ja:</b> Die Polizei ist grundsätzlich ein Dritter. Wer Diagnose, Einsatzgrund, Äußerungen oder persönliche Umstände ohne Einwilligung oder tragfähige Rechtsgrundlage offenbart, kann § 203 StGB verletzen. Zulässig ist die Mitteilung beispielsweise mit wirksamer Einwilligung, aufgrund einer speziellen gesetzlichen Pflicht oder Befugnis oder ausnahmsweise nach § 34 StGB zur Abwehr einer gegenwärtigen, nicht anders abwendbaren erheblichen Gefahr. Immer nur erforderliche Daten weitergeben.</p></aside><div className="legal-grid"><article><b>Im Behandlungsteam</b><p>Versorgungsrelevante Informationen dürfen im erforderlichen Umfang an tatsächlich beteiligte Personen weitergegeben werden. Neugier oder bloße Organisationszugehörigkeit reichen nicht.</p></article><article><b>Akute Gefahr</b><p>Bei einer gegenwärtigen, nicht anders abwendbaren erheblichen Gefahr kann § 34 StGB eine eng begrenzte Offenbarung rechtfertigen. Zuerst sind mildere Mittel und die Interessenabwägung zu prüfen.</p></article><article><b>Polizei</b><p>Identität und Anlass der Anfrage klären, Einwilligung erfragen, mögliche Rechtsgrundlage prüfen und nicht pauschal die komplette Dokumentation herausgeben.</p></article><article><b>Dokumentation</b><p>Empfänger, Inhalt, Zeitpunkt und Rechtsgrundlage einer nicht alltäglichen Weitergabe nachvollziehbar dokumentieren. Auch Funk, Flurgespräche und offen einsehbare Unterlagen können Geheimnisse offenbaren.</p></article></div><aside className="legal-key"><small>Prüfungsschema</small><h3>Geheimnis → Dritter → Offenbarung → Befugnis → erforderlicher Umfang</h3><p>In der Prüfung nie pauschal „darf man nicht sagen“ oder „die Polizei darf alles wissen“ antworten. Zweck, Rechtsgrundlage und Umfang müssen im Einzelfall begründet werden.</p></aside></div></LegalSection>

      <LegalSection number="10" kicker="Haftung und Zusammenarbeit" title="Haftungsarten, Verschulden und Verantwortung"><div className="legal-copy"><aside className="legal-key"><small>Grundbegriff</small><h3>Was bedeutet Schadensersatz?</h3><p><b>Schadensersatz</b> bedeutet, einen entstandenen materiellen oder immateriellen Schaden rechtlich auszugleichen. Grundsätzlich soll der Zustand hergestellt werden, der ohne das schädigende Ereignis bestehen würde; ist das nicht möglich oder nicht ausreichend, kommt Geldersatz in Betracht. <b>Schmerzensgeld</b> ist der Geldersatz für bestimmte immaterielle Schäden, insbesondere Verletzungen von Körper und Gesundheit.</p></aside><h3>Die drei zivilrechtlichen Haftungsarten</h3><div className="legal-grid"><article><small>§§ 280, 276 BGB</small><b>Vertragliche Haftung</b><p>Zwischen den Beteiligten besteht ein <mark>Vertrag oder anderes Schuldverhältnis</mark>. Eine daraus folgende <mark>Pflichtverletzung</mark> verursacht einen <mark>Schaden</mark>. Das erforderliche <mark>Vertretenmüssen (Verschulden: Vorsatz oder Fahrlässigkeit)</mark> wird nach § 280 Abs. 1 Satz 2 grundsätzlich vermutet; der Schuldner muss sich gegebenenfalls entlasten.</p></article><article><small>§ 823 BGB</small><b>Deliktische Haftung</b><p>Sie besteht unabhängig von einem Vertrag. Wer <mark>vorsätzlich oder fahrlässig</mark> ein geschütztes Rechtsgut wie <mark>Leben oder Körper</mark>, Gesundheit, Freiheit oder Eigentum <mark>widerrechtlich</mark> verletzt und dadurch einen <mark>Schaden</mark> verursacht, kann persönlich haften.</p></article><article><small>Art. 34 GG + § 839 BGB</small><b>Amtshaftung</b><p>Verletzt jemand <mark>in Ausübung eines öffentlichen Amtes</mark> <mark>vorsätzlich oder fahrlässig</mark> eine <mark>drittbezogene Amtspflicht</mark> und entsteht dadurch ein <mark>Schaden</mark>, haftet nach außen grundsätzlich der Staat oder die zuständige Körperschaft. Rückgriff gegen die handelnde Person bleibt bei Vorsatz oder grober Fahrlässigkeit möglich.</p></article></div><h3>Prüfungsschemata zum Auswendiglernen</h3><div className="legal-compare"><article><span>Vertragliche Haftung</span><ol><li>Vertrag oder anderes Schuldverhältnis</li><li>Pflichtverletzung</li><li>Vertretenmüssen: Vorsatz oder Fahrlässigkeit</li><li>Schaden</li><li>Ursächlicher Zusammenhang zwischen Pflichtverletzung und Schaden</li></ol></article><article><span>Deliktische Haftung</span><ol><li>Verletzung eines geschützten Rechtsguts</li><li>Handlung oder pflichtwidriges Unterlassen</li><li>Ursächlicher Zusammenhang</li><li>Rechtswidrigkeit</li><li>Verschulden: Vorsatz oder Fahrlässigkeit</li><li>Schaden</li></ol></article></div><aside className="legal-key"><small>Amtshaftung</small><h3>Das besondere Schema</h3><ol><li>Handeln in Ausübung eines öffentlichen Amtes</li><li>Verletzung einer einem Dritten gegenüber bestehenden Amtspflicht</li><li>Vorsatz oder Fahrlässigkeit</li><li>Schaden und Ursachenzusammenhang</li><li>Kein Ausschluss des Anspruchs; grundsätzlich Haftungsüberleitung auf Staat oder Körperschaft</li></ol><p>Ob der Rettungsdienst im konkreten Fall hoheitlich handelt, richtet sich nach Organisation, Landesrecht und Einsatzaufgabe. Deshalb nicht pauschal jede rettungsdienstliche Tätigkeit als Amtshaftungsfall einordnen.</p></aside><aside className="legal-key"><small>Verschulden</small><h3>Vorsatz oder Fahrlässigkeit</h3><p><mark>Vorsatz</mark> bedeutet bewusstes und gewolltes Handeln oder billigendes Inkaufnehmen. <mark>Fahrlässigkeit</mark> bedeutet, die erforderliche Sorgfalt außer Acht zu lassen.</p></aside><h3>Verschuldensgrade sicher unterscheiden</h3><div className="legal-grid"><article><b>Einfache Fahrlässigkeit</b><p>Die im Verkehr erforderliche Sorgfalt wird außer Acht gelassen. Die Person erkennt die Gefahr nicht oder handelt unachtsam, obwohl sie sie bei pflichtgemäßer Sorgfalt hätte erkennen und vermeiden können.</p></article><article><b>Grobe Fahrlässigkeit</b><p>Die erforderliche Sorgfalt wird in besonders schwerem Maße verletzt; naheliegende und jedem einleuchtende Schutzmaßnahmen werden unbeachtet gelassen. Das ist stets eine Bewertung des konkreten Einzelfalls.</p></article><article><b>Vorsatz</b><p>Die Person kennt die wesentlichen Umstände und will den Erfolg oder nimmt ihn zumindest billigend in Kauf. Vorsatz ist mehr als bloße Unachtsamkeit.</p></article></div><div className="legal-callout"><b>Prüfungsmerksatz</b><p><strong>Vertraglich:</strong> Vertrag → Pflichtverletzung → Vertretenmüssen → Schaden → Kausalität. <strong>Deliktisch:</strong> Rechtsgutverletzung → Rechtswidrigkeit → Verschulden → Schaden → Kausalität. <strong>Amtshaftung:</strong> öffentliches Amt → drittbezogene Amtspflichtverletzung → Verschulden → Schaden; nach außen haftet grundsätzlich der Hoheitsträger.</p></div><h3>Weitere Verantwortungsebenen</h3><div className="legal-grid"><article><b>Strafrecht</b><p>Persönliche staatliche Sanktion bei schuldhaft verwirklichtem Straftatbestand, etwa fahrlässiger Körperverletzung oder unterlassener Hilfeleistung.</p></article><article><b>Arbeits- und Disziplinarrecht</b><p>Abmahnung, Kündigung, dienstrechtliche Maßnahmen oder interner Regress können unabhängig von einem Strafverfahren geprüft werden.</p></article><article><b>Berufsrecht</b><p>Schwere oder wiederholte Pflichtverletzungen können Zweifel an der Zuverlässigkeit begründen; die Berufserlaubnis endet aber nicht automatisch.</p></article></div><h3>Verantwortung bei Delegation</h3><div className="legal-responsibility"><article><b>Anordnungsverantwortung</b><p>Indikation, geeignete Maßnahme und eindeutige Anordnung.</p></article><article><b>Auswahlverantwortung</b><p>Geeignete, qualifizierte Person auswählen.</p></article><article><b>Übernahmeverantwortung</b><p>Eigene Kompetenz und sichere Durchführbarkeit prüfen.</p></article><article><b>Durchführungsverantwortung</b><p>Fachgerecht handeln, überwachen, auf Abweichungen reagieren und rückmelden.</p></article></div><p>Unklare oder erkennbar gefährliche Anordnungen müssen angesprochen werden. Eine Maßnahme außerhalb der eigenen Kompetenz darf nicht allein wegen Hierarchie übernommen werden. Dokumentation dient Patientensicherheit, Übergabe, Qualitätssicherung und Beweissicherung.</p></div></LegalSection>

      <LegalSection number="10.1" kicker="Haftungsarten · Fallübungen" title="Zwei Einsatzfälle mit Lösungen"><div className="legal-copy">
        <p>Dieser Übungsteil gehört direkt zu den <b>vertraglichen, deliktischen und amtshaftungsrechtlichen Grundlagen</b> aus Abschnitt 10. Für Thüringen gilt im Rettungsdiensteinsatz eindeutig: <b>Der präklinische Abschnitt wird als Amtshaftung geprüft.</b> Kommt anschließend ein Krankenhausfehler hinzu, wird dieser Behandlungsabschnitt rechtlich getrennt bewertet.</p>
        <article className="legal-case-study">
          <span className="eyebrow">Fall 1 · Thoraxschmerz und Atemnot</span>
          <h3>Patient bleibt nach kurzer Untersuchung zu Hause</h3>
          <p>Ein Patient meldet erhebliche Atembeschwerden und Brustschmerzen. Das Team dokumentiert Puls, Blutdruck, Sauerstoffsättigung und einen atem- sowie bewegungsabhängigen Interkostalschmerz. Die Lunge sei beidseits belüftet. Weitere kardiale Diagnostik, strukturierte Risikobewertung und Transport erfolgen nicht. Wenige Stunden später wird ein Herzinfarkt festgestellt; während der Behandlung tritt zusätzlich ein Schlaganfall auf.</p>
          <h4>Prüfungsauftrag</h4>
          <ol><li>Welche Haftungsart gilt für den Thüringer Rettungsdiensteinsatz?</li><li>Welche konkrete Pflichtverletzung müsste bewiesen werden?</li><li>Welche Schäden könnten auf dieser Pflichtverletzung beruhen?</li><li>Warum müssen Herzinfarkt, spätere Katheterbehandlung und Schlaganfall kausal getrennt betrachtet werden?</li><li>Wann könnte ein grober Behandlungs- oder Befunderhebungsfehler die Beweislast beeinflussen?</li></ol>
          <details className="legal-case-solution" open><summary>Eindeutige Lösung · Amtshaftung</summary><div><p><b>Ergebnis:</b> Für den präklinischen Rettungsdiensteinsatz in Thüringen ist <mark>Amtshaftung</mark> nach Art. 34 GG in Verbindung mit § 839 BGB zu prüfen. A und B handeln bei der Durchführung des öffentlichen Rettungsdienstes in Ausübung eines öffentlichen Amtes. Nach außen haftet deshalb grundsätzlich der zuständige öffentliche Hoheitsträger – <b>nicht A oder B persönlich</b>. Vertragliche oder deliktische Haftung ist für diesen Rettungsdienstabschnitt nicht die gesuchte Hauptlösung.</p><p><b>Pflichtverletzung:</b> Zu klären ist, ob bei Brustschmerz und Atemnot eine strukturierte Anamnese, vollständige klinische Untersuchung, 12-Kanal-EKG, Transportempfehlung, ärztliche Einbindung oder engere Aufklärung nach dem maßgeblichen Standard geboten waren. Eine spätere Infarktdiagnose beweist den Fehler nicht automatisch.</p><p><b>Kausalität:</b> Der Patient muss grundsätzlich zeigen, dass die Pflichtverletzung den geltend gemachten Schaden verursachte. Der Schlaganfall während der Katheterbehandlung ist nicht automatisch dem Rettungsteam zuzurechnen; zu prüfen ist, wie der hypothetische Verlauf bei rechtzeitiger Versorgung gewesen wäre.</p><p><b>Grober Fehler:</b> Ein grober Behandlungsfehler ist ein objektiv eindeutiger, aus fachlicher Sicht nicht mehr verständlicher Verstoß gegen bewährte Regeln oder gesicherte Erkenntnisse. Nach § 630h Abs. 5 BGB kann bei grundsätzlicher Eignung zur verursachten Verletzung die Ursächlichkeit vermutet werden. Ob diese hohe Schwelle erreicht ist, bleibt eine fachverständige Einzelfallbewertung.</p><p><b>Mögliche Folgen:</b> Denkbar sind Schadensersatz und Schmerzensgeld gegen den Hoheitsträger sowie unabhängig davon arbeits-, straf- oder berufsrechtliche Folgen. Keine dieser Folgen tritt allein aufgrund des schlechten Ausgangs automatisch ein.</p></div></details>
        </article>
        <article className="legal-case-study">
          <span className="eyebrow">Fall 2 · Verkehrsunfall</span>
          <h3>Verzögerung bei Rettung und Krankenhausaufnahme</h3>
          <p>Zwei Schwerverletzte sind nach einem Verkehrsunfall eingeklemmt. Schwierige technische Rettung und Erschöpfung verlängern Befreiung und Stabilisierung. Im Krankenhaus kommt es zu einer weiteren Verzögerung; eine Patientin mit inneren Blutungen bleibt zunächst unbehandelt und verstirbt später.</p>
          <h4>Prüfungsauftrag</h4>
          <ol><li>Welche Behandlungsabschnitte und Verantwortungsbereiche müssen getrennt werden?</li><li>Ist eine lange Rettungszeit bereits eine Pflichtverletzung?</li><li>Welche Haftungsgrundlagen kommen für Rettungsdienst und Krankenhaus in Betracht?</li><li>Welche Kausalitätsfrage ist entscheidend?</li><li>Welche Ansprüche können bei Tötung zugunsten Angehöriger entstehen?</li></ol>
          <details className="legal-case-solution" open><summary>Eindeutige Lösung · Rettungsdienst und Klinik getrennt</summary><div><p><b>Ergebnis Rettungsdienst:</b> Für technische Rettung, präklinische Versorgung, Transport und Übergabe gilt in Thüringen <mark>Amtshaftung</mark> nach Art. 34 GG in Verbindung mit § 839 BGB. Eine lange Rettungszeit ist bei schwieriger Einklemmung allein noch keine Pflichtverletzung. Entscheidend ist, ob Organisation, Prioritäten, Nachforderung, medizinische Versorgung und Übergabe dem situationsgerechten Standard entsprachen.</p><p><b>Ergebnis Krankenhaus:</b> Die spätere Verzögerung in der Klinik ist ein eigener Behandlungsabschnitt. Dafür ist vorrangig <mark>vertragliche Haftung</mark> aus dem Behandlungsvertrag nach §§ 280, 630a ff. BGB zu prüfen. Daneben kann wegen der Verletzung von Leben und Körper <mark>deliktische Haftung</mark> nach § 823 BGB bestehen.</p><p><b>Prüfungsantwort in einem Satz:</b> <strong>Rettungsdienst = Amtshaftung; Krankenhaus = vertragliche Haftung, daneben deliktische Haftung.</strong> Eine einzige Haftungsart für die gesamte Rettungs- und Behandlungskette wäre fachlich falsch.</p><p><b>Kausalität:</b> Es muss für jeden Abschnitt gesondert geklärt werden, ob rechtzeitige Befreiung, Übergabe oder klinische Behandlung den Tod mit rechtlich ausreichender Wahrscheinlichkeit verhindert hätte. Bloße zeitliche Abfolge genügt nicht.</p><p><b>Mögliche Positionen:</b> § 844 BGB nennt bei nachgewiesener Haftung insbesondere Beerdigungskosten, entgangenen gesetzlichen Unterhalt und Hinterbliebenengeld. Hinzu können vererbliche Ansprüche der Verstorbenen treten; Umfang und Anspruchsinhaber sind gesondert zu prüfen.</p></div></details>
        </article>
        <aside className="legal-warning"><b>Prüfungsfalle</b><p>Ein tragischer Ausgang beweist weder Pflichtverletzung noch Kausalität. Ebenso schließt eine schwierige Einsatzlage Haftung nicht automatisch aus. Immer anhand der konkreten Sorgfaltspflichten und des hypothetischen Verlaufs ohne Fehler prüfen.</p></aside>
      </div></LegalSection>

      <LegalSection number="11" kicker="Einsatzfahrt" title="Sonderrechte, freie Bahn und wichtige StVO-Normen"><div className="legal-copy"><div className="legal-compare"><article><span>§ 35 Abs. 5a StVO</span><b>Sonderrechte</b><p>Bei höchster Eile zur Rettung von Menschenleben oder zur Abwendung schwerer gesundheitlicher Schäden darf ein Rettungsdienstfahrzeug von Vorschriften der StVO abweichen. Das ist eine Befreiung von Regeln – keine automatische Vorfahrt.</p></article><article><span>§ 38 Abs. 1 StVO</span><b>Freie Bahn</b><p>Blaues Blinklicht <em>zusammen mit</em> Einsatzhorn ordnet den übrigen Verkehrsteilnehmern an, sofort freie Bahn zu schaffen. Blaues Licht allein warnt, verschafft aber kein Wegerecht.</p></article></div><aside className="legal-warning"><b>Wozu befähigen Sonderrechte?</b><p>Nur zu den für den Auftrag erforderlichen Abweichungen, etwa von Geschwindigkeits-, Vorfahrts-, Ampel-, Halte- oder Fahrtrichtungsvorschriften. Nach § 35 Abs. 8 StVO müssen öffentliche Sicherheit und Ordnung gebührend berücksichtigt werden; die Fahrweise muss jederzeit beherrschbar bleiben.</p></aside><h3>Weitere wichtige Vorschriften</h3><div className="legal-grid"><article><b>§ 1 · Grundregeln</b><p>Ständige Vorsicht und gegenseitige Rücksicht; niemand darf vermeidbar gefährdet oder mehr als unvermeidbar behindert werden.</p></article><article><b>§ 22 · Ladung</b><p>Medizinprodukte, Sauerstoffflaschen und sonstige Ausrüstung müssen auch bei Vollbremsung oder Ausweichmanöver gesichert bleiben.</p></article><article><b>§ 23 · Fahrzeugführung</b><p>Der Fahrer trägt Verantwortung für Sicht, Gehör, Besetzung, Ladung und Verkehrssicherheit des Fahrzeugs.</p></article><article><b>§ 34 · Unfall</b><p>Nach eigenem Verkehrsunfall: halten, sichern, Folgen feststellen, Verletzten helfen und die erforderlichen Feststellungen ermöglichen.</p></article><article><b>§ 36 · Polizei</b><p>Zeichen und Weisungen von Polizeibeamten gehen anderen Anordnungen und Regeln vor.</p></article><article><b>§§ 35 und 38</b><p>Sonderrechte und freie Bahn getrennt prüfen: Befreiung von Regeln ist nicht dasselbe wie die Pflicht anderer, Platz zu schaffen.</p></article></div><p>Es gibt keine starre gesetzliche Aussage, dass jede Kreuzungsfahrt mit mehr als 30 km/h automatisch grob fahrlässig ist. Geschwindigkeit und Fahrweise müssen an Sicht, Verkehr, Vorfahrtssituation und konkrete Gefahrenlage angepasst sein.</p></div></LegalSection>

      <LegalSection number="12" kicker="Arzneimittelrecht" title="Betäubungsmittelrecht im Rettungsdienst"><div className="legal-copy"><aside className="legal-key"><small>Definition · § 1 BtMG</small><h3>Was ist ein Betäubungsmittel?</h3><p>Betäubungsmittel sind rechtlich die Stoffe und Zubereitungen, die ausdrücklich in den Anlagen I bis III des BtMG aufgeführt sind. Entscheidend ist damit die Aufnahme in eine Anlage – nicht allein, ob ein Mittel berauscht, sediert oder abhängig machen kann.</p></aside><h3>Wichtige Rechtsnormen</h3><div className="legal-grid"><article><b>§ 1 + Anlagen I–III</b><p>Definition und Einordnung: nicht verkehrsfähig, verkehrsfähig aber nicht verschreibungsfähig oder verkehrs- und verschreibungsfähig.</p></article><article><b>§ 3 BtMG</b><p>Grundsätzliche Erlaubnispflicht für Anbau, Herstellung, Handel, Ein- und Ausfuhr, Abgabe, Erwerb und weitere Formen des Verkehrs.</p></article><article><b>§ 13 BtMG</b><p>Medizinische Anwendung, Verschreibung und Abgabe; Absatz 1b regelt die Verabreichung bestimmter Anlage-III-BtM durch Notfallsanitäter unter engen Voraussetzungen.</p></article><article><b>§ 15 BtMG</b><p>Gesonderte Aufbewahrung und Schutz vor unbefugter Entnahme.</p></article><article><b>§§ 16 und 17 BtMG</b><p>Rechtssichere Vernichtung und fortlaufende Aufzeichnungen über Zugang, Abgang und Bestand.</p></article><article><b>§§ 29–32 BtMG</b><p>Straftaten und Ordnungswidrigkeiten bei unerlaubtem Umgang oder Verstößen gegen die Vorgaben.</p></article></div><p>Die <b>BtMVV</b> konkretisiert Verschreibung, Abgabe sowie den Nachweis von Verbleib und Bestand; § 13 BtMVV verlangt die unverzügliche Nachweisführung nach einer Bestandsänderung.</p><h3>§ 13 Abs. 1b BtMG: Gabe durch Notfallsanitäter</h3><div className="legal-checklist"><span>Heilkundliche Maßnahme</span><span>Standardisierte ärztliche Vorgabe</span><span>Arzt kann nicht abgewartet werden</span><span>Gefahr oder erhebliche Beschwerden</span><span>Anlage-III-Betäubungsmittel</span><span>Nachweis und Dokumentation</span></div><p>Die standardisierte Vorgabe muss die Anwendungsweise festlegen und bestimmen, wann ärztliches Eintreffen nicht abgewartet werden kann. Bestand, Entnahme, Gabe, Restmenge und Verbleib sind nach den geltenden Vorgaben nachvollziehbar zu dokumentieren.</p></div></LegalSection>

      <LegalSection number="13" kicker="Krankenhausrecht Thüringen" title="Krankenhausarten, Verträge und Notfallaufnahme"><div className="legal-copy"><h3>Drei Formen des Krankenhausaufnahmevertrags</h3><div className="legal-grid"><article><b>Totaler Krankenhausaufnahmevertrag</b><p>Der Vertrag besteht mit dem Krankenhaus. Dieses schuldet Unterbringung, Pflege und grundsätzlich auch die ärztliche Behandlung durch seine angestellten Ärzte.</p></article><article><b>Mit Arztzusatzvertrag</b><p>Zum Vertrag mit dem Krankenhaus tritt ein gesonderter Behandlungsvertrag über wahlärztliche Leistungen, etwa mit dem liquidationsberechtigten Arzt.</p></article><article><b>Gespaltener Krankenhausaufnahmevertrag</b><p>Das Krankenhaus schuldet insbesondere Unterbringung, Pflege und technische Leistungen; ein selbstständiger Belegarzt schuldet aufgrund eines eigenen Vertrags die ärztliche Behandlung.</p></article><article><b>Prüfungsfrage</b><p>Die Vertragsform entscheidet, wer welche Leistung schuldet und gegen wen sich vertragliche Ansprüche richten können.</p></article></div><h3>Krankenhaustypen nach Versorgungsumfang</h3><div className="legal-grid"><article><b>Grundversorgung</b><p>Wohnortnahe Basisversorgung, typischerweise insbesondere Innere Medizin und Allgemeinchirurgie.</p></article><article><b>Regelversorgung</b><p>Zusätzliche Fachabteilungen und ein breiteres Leistungsangebot über die Grundversorgung hinaus.</p></article><article><b>Schwerpunktversorgung</b><p>Breites Spektrum spezialisierter Fachabteilungen, Diagnostik und Therapien für komplexere Krankheitsbilder.</p></article><article><b>Maximalversorgung</b><p>Sehr umfassendes, hoch spezialisiertes Leistungsspektrum einschließlich besonders komplexer oder seltener Erkrankungen; Universitätskliniken sind typische Beispiele.</p></article><article><b>Fachkrankenhaus</b><p>Konzentration auf ein bestimmtes Fachgebiet oder eine definierte Patientengruppe, etwa Psychiatrie oder Neurologie.</p></article><article><b>Wichtiger Vorbehalt</b><p>Die traditionellen Begriffe sind bundesweit nicht vollständig einheitlich definiert. Maßgeblich sind Krankenhausplanung, Versorgungsauftrag und die tatsächlich vorhandenen Leistungsgruppen des Landes.</p></article></div><p>Die besondere Aufnahmepflicht eines Thüringer Krankenhauses und die allgemeine Pflicht zur Hilfeleistung sind zwei unterschiedliche rechtliche Ebenen.</p><div className="legal-compare"><article><span>§ 18 ThürKHG</span><b>Vorrangige Aufnahme und Versorgung</b><p>Das Krankenhaus ist im Rahmen seines Versorgungsauftrags und seiner Leistungsfähigkeit zur Aufnahme und Versorgung von Notfallpatienten vorrangig verpflichtet. Auch bei eingeschränkten Möglichkeiten bleibt die Pflicht zur Notaufnahme unberührt; mindestens Erstversorgung und eine gefahrlose Weiterverlegung müssen abgesichert werden.</p></article><article><span>§ 323c StGB</span><b>Allgemeine Hilfeleistungspflicht</b><p>Die Norm bestraft unterlassene erforderliche und zumutbare Hilfe bei Unglücksfällen, gemeiner Gefahr oder Not. Sie ist nicht die spezielle gesetzliche Grundlage der Krankenhaus-Aufnahmepflicht, kann bei verweigerter erforderlicher Hilfe aber zusätzlich strafrechtlich relevant werden.</p></article></div><aside className="legal-key"><small>Präklinische Abgrenzung</small><h3>Kapazitätsmeldung beendet die Versorgungspflicht nicht automatisch</h3><p>Versorgungsauftrag, medizinische Eignung und tatsächliche Leistungsfähigkeit sind zu berücksichtigen. Die Notaufnahme und ausreichende Erstversorgung bleiben sicherzustellen; eine Weiterverlegung darf keine Patientengefährdung erwarten lassen. Abstimmung und Entscheidung müssen nachvollziehbar dokumentiert werden.</p></aside></div></LegalSection>

      <LegalSection number="14" kicker="Ausbildung und Arbeitsrecht" title="Ausbildungsvertrag und Arbeitsverhältnis">
        <div className="legal-copy">
          <section className="legal-copy" aria-label="NotSan-Ausbildung">
            <h3>Ausbildungsvertrag nach § 12 NotSanG</h3><p>Der Vertrag wird schriftlich zwischen Ausbildungsträger und Schüler geschlossen. Das Gesetz verlangt mindestens neun Inhalte. Tippe die Karten an, um sie für die aktive Abfrage umzudrehen.</p><TrainingContractFlipCards /><aside className="legal-key"><small>Die neun Mindestangaben</small><p>Berufsbezeichnung · Beginn und Dauer · Ausbildungs- und Prüfungsverordnung sowie inhaltliche und zeitliche Gliederung der praktischen Ausbildung · regelmäßige Arbeitszeit · Probezeit · Zahlung und Höhe der Vergütung · Urlaub · Kündigungsvoraussetzungen · tarifliche Bestimmungen und Dienstvereinbarungen.</p></aside><h3>Pflichten in Ausbildung und Arbeitsverhältnis</h3><div className="legal-grid"><article><b>Schüler · § 14 NotSanG</b><p>Kompetenzerwerb ernsthaft anstreben, an vorgeschriebenen Ausbildungsveranstaltungen teilnehmen, übertragene Aufgaben sorgfältig ausführen sowie Schweige- und Betriebsgeheimnisse wahren.</p></article><article><b>Arbeitsleistung · § 611a BGB</b><p>Die vereinbarte, persönlich geschuldete und weisungsgebundene Arbeit ordnungsgemäß erbringen. Weisungen können Inhalt, Durchführung, Zeit und Ort betreffen, müssen aber rechtmäßig sein.</p></article><article><b>Rücksicht und Sorgfalt</b><p>Rechte, Rechtsgüter und Interessen von Arbeitgeber, Kollegen und Patienten beachten; Arbeitsmittel sorgfältig behandeln, Schäden vermeiden und Gefahren oder Defekte unverzüglich melden.</p></article><article><b>Arbeitsschutz · §§ 15, 16 ArbSchG</b><p>Unterweisungen beachten, PSA und Geräte bestimmungsgemäß verwenden, für eigene und fremde Sicherheit sorgen und unmittelbare erhebliche Gefahren melden.</p></article><article><b>Treue und Verschwiegenheit</b><p>Betriebliche Interessen wahren, Patientengeheimnisse und Betriebsgeheimnisse schützen; keine private Nutzung oder Weitergabe vertraulicher Daten.</p></article><article><b>Prüfungsfalle Weisung</b><p>Das Weisungsrecht ist kein Freibrief. Erkennbar rechtswidrige oder fachlich nicht sicher beherrschte Maßnahmen dürfen nicht blind ausgeführt werden; Bedenken mitteilen und eskalieren.</p></article></div>
            <TrainingTerminationRules />
          </section>
          <section className="legal-copy" aria-label="Grundlagen des Arbeitsverhältnisses">
            <h3>Arbeitsrecht nach der Ausbildung</h3><p>Der Arbeitsvertrag verpflichtet den Arbeitnehmer zur persönlich abhängigen und weisungsgebundenen Arbeit und den Arbeitgeber zur vereinbarten Vergütung. Arbeitsrecht entsteht nicht nur aus einem einzigen Gesetz, sondern aus mehreren aufeinander abgestimmten Regelungsebenen.</p><div className="legal-levels"><span><b>1</b>Gesetz und Verfassung</span><span><b>2</b>Tarifvertrag</span><span><b>3</b>Betriebs- oder Dienstvereinbarung</span><span><b>4</b>Arbeitsvertrag und betriebliche Übung</span></div><aside className="legal-callout"><b>Günstigkeitsprinzip</b><p>Eine rangniedrigere Regel kann gelten, wenn sie für den Arbeitnehmer günstiger ist. Man darf jedoch nicht beliebig nur einzelne Vorteile verschiedener zusammengehöriger Regelungen herauspicken.</p></aside><EmploymentRolesComparison /><h3>Arbeitszeit, Pausen und Urlaub</h3><div className="legal-grid"><article><b>Arbeitszeit · § 3 ArbZG</b><p>Grundsätzlich höchstens acht Stunden werktäglich. Bis zu zehn Stunden sind möglich, wenn innerhalb von sechs Kalendermonaten oder 24 Wochen im Durchschnitt acht Stunden werktäglich nicht überschritten werden.</p></article><article><b>Ruhepausen · § 4 ArbZG</b><p>Mehr als sechs bis neun Stunden: mindestens 30 Minuten; mehr als neun Stunden: mindestens 45 Minuten. Eine Aufteilung in Abschnitte von jeweils mindestens 15 Minuten ist möglich.</p></article><article><b>Ruhezeit · § 5 ArbZG</b><p>Nach Ende der täglichen Arbeitszeit grundsätzlich mindestens elf Stunden ununterbrochene Ruhezeit. Für Einrichtungen zur Behandlung und Pflege bestehen gesetzlich geregelte Ausgleichsmöglichkeiten.</p></article><article><b>Urlaub · § 3 BUrlG</b><p>Mindestens 24 Werktage bei einer Sechs-Tage-Woche. Das entspricht 20 Arbeitstagen bei einer regelmäßigen Fünf-Tage-Woche; Tarif- oder Arbeitsvertrag können mehr gewähren.</p></article></div><aside className="legal-warning"><b>Rettungsdienst und Schichtdienst</b><p>Tarifverträge oder Dienstvereinbarungen können im gesetzlich erlaubten Rahmen Besonderheiten für Bereitschafts- und Schichtdienste regeln. Deshalb immer Gesetz, Tarifvertrag und den eigenen Dienstplan gemeinsam prüfen.</p></aside>
          </section>
          <section className="legal-copy" aria-label="Kündigung im Arbeitsverhältnis"><EmploymentTerminationRules /></section>
          <section className="legal-copy" aria-label="Aufhebungsvertrag"><EmploymentSeparationAgreement /></section>
          <section className="legal-copy" aria-label="Kündigungsschutzklage"><EmploymentDismissalClaim /></section>
        </div>
      </LegalSection>

      <LegalSection number="15" kicker="Vertretung und Sorge" title="Wer darf für einen Patienten entscheiden?"><div className="legal-copy"><aside className="legal-key"><small>Wichtigster Grundsatz</small><h3>Einwilligungsfähigkeit zuerst prüfen</h3><p>Ein einwilligungsfähiger Patient entscheidet selbst. Betreuung, Vollmacht oder Minderjährigkeit bedeuten nicht automatisch, dass die betroffene Person nicht beteiligt werden kann oder darf.</p></aside><div className="legal-compare"><article><span>Volljährige</span><b>Rechtlicher Betreuer</b><p>Wird vom Betreuungsgericht bestellt und darf nur in den festgelegten Aufgabenbereichen handeln. Eine Betreuung macht den Patienten nicht automatisch einwilligungsunfähig.</p></article><article><span>Minderjährige</span><b>Vormund</b><p>Wird vom Familiengericht bestellt, wenn keine ausreichende elterliche Vertretung besteht. Er vertritt das Kind rechtlich; Alter, Reife und Wille des Kindes bleiben zu berücksichtigen.</p></article></div><div className="legal-grid"><article><b>Vorsorgevollmacht</b><p>Eine volljährige Person bestimmt selbst eine Vertrauensperson als Vertreter. Entscheidend sind Inhalt und Umfang der Vollmacht. Unterbringung oder freiheitsentziehende Maßnahmen müssen ausdrücklich umfasst sein und können zusätzlich eine gerichtliche Genehmigung benötigen.</p></article><article><b>Sorgerecht</b><p>Eltern tragen grundsätzlich Personensorge, Gesundheitsfürsorge und gesetzliche Vertretung ihres minderjährigen Kindes. Das Kind wird entsprechend Alter und Reife aufgeklärt und in die Entscheidung einbezogen.</p></article></div><h3>Präklinisches Vorgehen</h3><div className="legal-checklist"><span>Einwilligungsfähigkeit prüfen</span><span>Identität und Befugnis des Vertreters klären</span><span>Patientenwillen ermitteln</span><span>Vertreter nur im zuständigen Bereich entscheiden lassen</span><span>Im zeitkritischen Notfall erforderliche Hilfe leisten</span><span>Entscheidung und Kontaktversuche dokumentieren</span></div><aside className="legal-callout"><b>Akuter Notfall</b><p>Ist der Patient nicht einwilligungsfähig, eine Maßnahme unaufschiebbar und kein berechtigter Vertreter rechtzeitig erreichbar, wird nach medizinischer Erforderlichkeit und mutmaßlichem Patientenwillen gehandelt.</p></aside><aside className="legal-warning"><b>Konfliktfall</b><p>Verweigert ein Vertreter eine dringend notwendige Maßnahme zum erheblichen Nachteil des Patienten, ärztliche Unterstützung und Leitstelle einbinden; je nach Lage kommen Betreuungs- oder Familiengericht beziehungsweise Jugendamt hinzu. Eine Meinungsverschiedenheit allein erlaubt keinen Zwang.</p></aside><p><b>Merksatz:</b> Betreuer für Volljährige · Vormund für Minderjährige · Bevollmächtigter durch private Vollmacht · Eltern durch Sorgerecht. Immer Zuständigkeit, Patientenwillen und Einwilligungsfähigkeit prüfen.</p></div></LegalSection>
      <LegalSection number="16" kicker="Patientenautonomie" title="Weggehen, Selbstgefährdung und körperliches Hindern"><div className="legal-copy"><aside className="legal-key"><small>Grundsatz</small><h3>Einwilligungsfähig bedeutet entscheidungsberechtigt</h3><p>Ein aufgeklärter und einwilligungsfähiger Patient darf Untersuchung, Behandlung und Transport ablehnen und den Einsatzort verlassen – auch wenn die Entscheidung medizinisch riskant erscheint. Eine Ablehnung ist keine „Flucht“.</p></aside><h3>Wann darf eingegriffen werden?</h3><div className="legal-grid"><article><b>Wirksame Einwilligung</b><p>Der Patient stimmt einer begleitenden oder sichernden Maßnahme freiwillig zu; die Einwilligung kann jederzeit widerrufen werden.</p></article><article><b>Unaufschiebbare Behandlung</b><p>Ist der Patient einwilligungsunfähig, darf eine unaufschiebbare medizinische Maßnahme nach § 630d BGB erfolgen, wenn sie seinem mutmaßlichen Willen entspricht. Das erlaubt nicht automatisch eine Fixierung.</p></article><article><b>Gegenwärtige erhebliche Gefahr</b><p>§ 34 StGB kann ausnahmsweise ein kurzes körperliches Hindern rechtfertigen, wenn die Gefahr gegenwärtig und nicht anders abwendbar ist, das geschützte Interesse deutlich überwiegt und das Mittel angemessen bleibt.</p></article><article><b>Gesetzliche Maßnahme</b><p>Unterbringungs-, Polizei- oder gerichtliche Maßnahmen können Zwang tragen. Zuständigkeit und konkrete Anordnung müssen geklärt sein; der Rettungsdienst erhält dadurch keine pauschale eigene Zwangsbefugnis.</p></article></div><div className="legal-callout"><b>Prüfungsablauf</b><p>Einwilligungsfähigkeit prüfen → konkrete Gefahr benennen → aufklären und deeskalieren → mildestes Mittel wählen → Notarzt, Polizei oder Sozialpsychiatrischen Dienst lageabhängig einbinden → fortlaufend überwachen → Entscheidung und Verlauf vollständig dokumentieren.</p></div><aside className="legal-warning"><b>Prüfungsfalle</b><p>Psychische Erkrankung, Intoxikation, Suizidäußerung oder medizinische Gefährdung erlauben nicht automatisch Zwang. Entscheidend sind Einwilligungsfähigkeit, konkrete Gefahr, Rechtsgrundlage, Verhältnismäßigkeit und Zuständigkeit im Einzelfall.</p></aside></div></LegalSection>
      <LegalSection number="17" kicker="Sozialrecht" title="Sozialversicherung: Deutschland und Niederlande"><div className="legal-copy"><p>Beide Systeme sichern Krankheit, Alter, Pflege beziehungsweise Langzeitversorgung, Arbeitslosigkeit und Erwerbsausfall ab. Aufbau und Finanzierung unterscheiden sich jedoch deutlich.</p><div className="legal-compare"><article><span>Deutschland</span><b>Fünf klassische Versicherungszweige</b><p>Gesetzliche Kranken-, Pflege-, Unfall-, Renten- und Arbeitslosenversicherung. Beschäftigte und Arbeitgeber tragen viele Beiträge gemeinsam; die gesetzliche Unfallversicherung finanziert grundsätzlich der Arbeitgeber. Die Krankenversicherung wird überwiegend einkommensabhängig finanziert.</p></article><article><span>Niederlande</span><b>Drei Bausteine</b><p>Volksversicherungen für die Bevölkerung, Arbeitnehmerversicherungen für Beschäftigungsrisiken und eine verpflichtende Basis-Krankenversicherung bei privaten Versicherern. Für das Basispaket gelten Annahmepflicht und ein staatlich festgelegter Leistungsrahmen.</p></article></div><div className="legal-grid"><article><b>Gesundheit in den Niederlanden</b><p>Versicherte zahlen eine nominale Prämie; zusätzlich besteht eine einkommensabhängige Finanzierung. Erwachsene tragen für viele Leistungen ein gesetzliches Eigenrisiko, während der Hausarzt davon ausgenommen ist.</p></article><article><b>Wichtiger Unterschied</b><p>Deutschland führt die Krankenversicherung als klassischen Sozialversicherungszweig. In den Niederlanden schließt die versicherte Person die verpflichtende Basisversicherung selbst bei einem Versicherer ab; dieser muss sie für das Basispaket unabhängig vom Gesundheitszustand annehmen.</p></article><article><b>Volksversicherungen</b><p>Sie sichern unter anderem staatliche Altersrente und Hinterbliebene sowie Langzeitpflege ab und knüpfen überwiegend an Wohnen oder Arbeiten in den Niederlanden an.</p></article><article><b>Arbeitnehmerversicherungen</b><p>Sie sichern vor allem Arbeitslosigkeit und Erwerbsminderung von Beschäftigten; Beiträge werden grundsätzlich über den Arbeitgeber abgeführt.</p></article></div><aside className="legal-key"><small>Merksatz</small><h3>Deutschland: fünf Zweige – Niederlande: Volksversicherung, Arbeitnehmerversicherung und verpflichtende Basis-Krankenversicherung.</h3></aside></div></LegalSection>
      <LegalSection number="18" kicker="Beschäftigtenschutz" title="Arbeitsschutz im Rettungsdienst"><div className="legal-copy"><p>Dieses Lernfeld bündelt ausschließlich die Schutzvorschriften für Beschäftigte im Rettungsdienst. Berufsrecht, Landesrecht und Patientenrechte sind in den vorherigen Themen getrennt aufgebaut.</p><h3>Vorschriften zum Schutz von Arbeitnehmern</h3><div className="legal-grid"><article><b>ArbSchG</b><p>Grundpflichten des Arbeitgebers, Gefährdungsbeurteilung, Schutzmaßnahmen, Unterweisung und Notfallorganisation.</p></article><article><b>ArbZG</b><p>Höchstarbeitszeit, Pausen, Ruhezeiten sowie Regeln für Nacht-, Sonn- und Feiertagsarbeit.</p></article><article><b>BioStoffV und TRBA 250</b><p>Gefährdungsbeurteilung, Hygiene, sichere Arbeitsverfahren, Stichverletzungsprävention und persönliche Schutzausrüstung im Gesundheitsdienst.</p></article><article><b>ArbMedVV</b><p>Pflicht-, Angebots- und Wunschvorsorge abhängig von den Gefährdungen am Arbeitsplatz.</p></article><article><b>GefStoffV und BetrSichV</b><p>Sicherer Umgang mit Gefahrstoffen sowie sichere Bereitstellung und Benutzung von Arbeitsmitteln.</p></article><article><b>SGB VII und DGUV</b><p>Gesetzliche Unfallversicherung, Prävention, Unfallverhütung sowie Leistungen nach Arbeits- oder Wegeunfällen.</p></article><article><b>MuSchG</b><p>Besonderer Schutz während Schwangerschaft, nach Entbindung und in der Stillzeit.</p></article><article><b>JArbSchG</b><ul><li>Beschäftigte unter 18 Jahren</li><li>Grundsätzlich höchstens 8 Stunden täglich und 40 Stunden wöchentlich</li><li><b>Fünf-Tage-Woche</b></li><li><b>Nachtruhe grundsätzlich von 20 bis 6 Uhr</b></li><li>Gesetzliche Ausnahmen für bestimmte Branchen und Ausbildungszwecke</li><li>Vorgeschriebene Ruhezeiten und Ausgleichstage beachten</li></ul></article></div><div className="legal-callout"><b>Prüfungsmerksatz</b><p>Arbeitgeber beurteilt Gefahren, organisiert Schutz und unterweist; Beschäftigte beachten die Unterweisung, nutzen PSA und melden Gefahren oder Defekte.</p></div></div></LegalSection>
    </div>
    <RechtskundeStudyFinale onProgressChange={onProgressChange} />
    <ExamPreparationLink area="Rechtskunde" />
    <section className="legal-sources"><span className="eyebrow">Grundlage und Rechtsstand</span><h2>Verwendete Unterlagen</h2><p>Hauptgrundlage: „Rechtskunde.docx“. Fachlich abgeglichen mit GG, NotSanG, BGB, StGB, BtMG/BtMVV, ArbSchG, DSGVO/BDSG, JGG, SGB, StVO sowie ThürRettG, ThürKHG und ThürPsychKG in der für Thüringen maßgeblichen Fassung. Die Internetquellen ergänzen und korrigieren nur, wo es rechtlich erforderlich ist.</p></section>
  </section>;
}

type TopicReaderProps = { topicNumber: number; onBack: () => void; onOpenTraining: (topic: TrainingTopic) => void; onProgressChange: (progress: QuestionProgress) => void; completed: boolean; onToggleComplete: () => void };

function ChapterActionIcon({ name }: { name: "read" | "listen" | "quiz" | "cards" | "print" }) {
  const paths = {
    read: <><path d="M3.5 5.5c2.8-.9 5.2-.4 7.5 1.2v11.8c-2.3-1.6-4.7-2-7.5-1.2z"/><path d="M20.5 5.5c-2.8-.9-5.2-.4-7.5 1.2v11.8c2.3-1.6 4.7-2 7.5-1.2z"/><path d="M12 7v11.5"/></>,
    listen: <><path d="M5 10v4h3l4 3V7l-4 3z"/><path d="M15 9.2a4 4 0 0 1 0 5.6"/><path d="M17.8 6.7a7.5 7.5 0 0 1 0 10.6"/></>,
    quiz: <><path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 5.8 1.2 1.3 2-2.4M3.5 11.8l1.2 1.3 2-2.4M3.5 17.8l1.2 1.3 2-2.4"/></>,
    cards: <><rect x="4" y="6" width="13" height="14" rx="2"/><path d="M8 6V4.5A1.5 1.5 0 0 1 9.5 3H19a1.5 1.5 0 0 1 1.5 1.5V16a2 2 0 0 1-2 2H17"/></>,
    print: <><path d="M7 8V3.5h10V8"/><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/><path d="M17.5 11.5h.01"/></>,
  };
  return <svg className="chapter-action-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function TopicReader(props: TopicReaderProps) {
  const chapter = useTopicReaderContent(props) as ReactElement<{ children?: ReactNode }>;
  const [sectionLinks, setSectionLinks] = useState<Array<{ id: string; title: string }>>([]);
  const [learnedSections, setLearnedSections] = useState<Record<string, boolean>>({});
  const [sectionMenuOpen, setSectionMenuOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeChapterAction, setActiveChapterAction] = useState<"read" | "cards">("read");
  const rootRef = useRef<HTMLDivElement>(null);
  const slug = (props.topicNumber === 9 || props.topicNumber === 12 ? "bronchoobstruktion" : topicSlugByIndex[props.topicNumber]) as TrainingTopic | undefined;
  const storageKey = `notsan-chapter-sections-v2:${props.topicNumber}`;
  const progressStorageKey = `notsan-chapter-progress-v1:${props.topicNumber}`;

  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [props.topicNumber]);

  useEffect(() => {
    markTopicOpened(props.topicNumber + 1);
    if (slug) recordLastLearningLocation({ kind: "oral", title: topics[props.topicNumber] || "Mündliches Prüfungsthema", detail: "Mündliches Kapitel", path: `/muendlich/${slug}` });
    const root = rootRef.current;
    if (!root) return;
    const sectionSelector = ".rib-section, .lesson-section, .reader-accordion, .legal-section";
    const sections = [...root.querySelectorAll<HTMLElement>(sectionSelector)]
      .filter((section) => !section.parentElement?.closest(sectionSelector));
    const saved: Record<string, boolean> = JSON.parse(localStorage.getItem(storageKey) || "{}");
    const savedProgress: Record<string, boolean> = JSON.parse(localStorage.getItem(progressStorageKey) || "{}");
    const links = sections.map((section, index) => {
      const heading = section.querySelector<HTMLElement>("h2");
      const id = `chapter-${props.topicNumber + 1}-section-${index + 1}`;
      section.id = id;
      section.style.scrollMarginTop = "88px";
      const shouldOpen = id in saved ? saved[id] : index === 0;
      if (section instanceof HTMLDetailsElement) section.open = shouldOpen;
      else section.classList.toggle("qol-collapsed", !shouldOpen);
      return heading ? { id, title: heading.textContent?.trim() || `Abschnitt ${index + 1}` } : null;
    }).filter((item): item is { id: string; title: string } => !!item);
    setSectionLinks(links);
    setLearnedSections(Object.fromEntries(links.map((link) => [link.id, Boolean(savedProgress[link.id])])));
    const persist = () => {
      const state = Object.fromEntries(sections.map((item) => [item.id, item instanceof HTMLDetailsElement ? item.open : !item.classList.contains("qol-collapsed")]));
      localStorage.setItem(storageKey, JSON.stringify(state));
      notifyPersonalFeatureChanged();
    };
    const nonDetailsCleanups: Array<() => void> = [];
    sections.forEach((section) => {
      section.addEventListener("toggle", persist);
      if (section instanceof HTMLDetailsElement) return;
      const heading = section.querySelector<HTMLElement>(".chapter-heading");
      if (!heading) return;
      heading.classList.add("chapter-toggle-heading");
      heading.setAttribute("role", "button");
      heading.setAttribute("tabindex", "0");
      const syncExpanded = () => heading.setAttribute("aria-expanded", String(!section.classList.contains("qol-collapsed")));
      const toggle = () => {
        section.classList.toggle("qol-collapsed");
        syncExpanded();
        persist();
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        toggle();
      };
      syncExpanded();
      heading.addEventListener("click", toggle);
      heading.addEventListener("keydown", onKeyDown);
      nonDetailsCleanups.push(() => {
        heading.removeEventListener("click", toggle);
        heading.removeEventListener("keydown", onKeyDown);
        heading.classList.remove("chapter-toggle-heading");
        heading.removeAttribute("role");
        heading.removeAttribute("tabindex");
        heading.removeAttribute("aria-expanded");
      });
    });
    return () => {
      sections.forEach(section => section.removeEventListener("toggle", persist));
      nonDetailsCleanups.forEach(cleanup => cleanup());
    };
  }, [props.topicNumber, progressStorageKey, slug, storageKey]);

  const toggleSectionLearned = (id: string) => {
    setLearnedSections((current) => {
      const next = { ...current, [id]: !current[id] };
      localStorage.setItem(progressStorageKey, JSON.stringify(next));
      notifyPersonalFeatureChanged();
      return next;
    });
  };

  const setAll = (open: boolean) => {
    const root = rootRef.current;
    if (!root) return;
    const sectionSelector = ".rib-section, .lesson-section, .reader-accordion, .legal-section";
    const sections = [...root.querySelectorAll<HTMLElement>(sectionSelector)]
      .filter((section) => !section.parentElement?.closest(sectionSelector));
    sections.forEach(section => {
      if (section instanceof HTMLDetailsElement) section.open = open;
      else {
        section.classList.toggle("qol-collapsed", !open);
        section.querySelector<HTMLElement>(".chapter-toggle-heading")?.setAttribute("aria-expanded", String(open));
      }
    });
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(sections.map((section) => [section.id, open]))));
    notifyPersonalFeatureChanged();
  };
  const printChapter = async () => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;
    const sections = [...root.querySelectorAll<HTMLElement>(".rib-section, .lesson-section, .reader-accordion, .legal-section")];
    const sectionState = sections.map(section => ({
      section,
      open: section instanceof HTMLDetailsElement ? section.open : undefined,
      collapsed: section.classList.contains("qol-collapsed"),
    }));
    const previousTitle = document.title;
    const images = [...root.querySelectorAll<HTMLImageElement>("img")];
    const imageState = images.map(image => ({ image, loading: image.getAttribute("loading") }));
    let restored = false;
    let fallbackTimer = 0;
    const restore = () => {
      if (restored) return;
      restored = true;
      window.clearTimeout(fallbackTimer);
      document.body.classList.remove("printing-topic");
      root.classList.remove("topic-print-root");
      document.title = previousTitle;
      imageState.forEach(({ image, loading }) => loading === null ? image.removeAttribute("loading") : image.setAttribute("loading", loading));
      sectionState.forEach(({ section, open, collapsed }) => {
        if (section instanceof HTMLDetailsElement && typeof open === "boolean") section.open = open;
        section.classList.toggle("qol-collapsed", collapsed);
      });
    };

    sectionState.forEach(({ section }) => {
      if (section instanceof HTMLDetailsElement) section.open = true;
      section.classList.remove("qol-collapsed");
    });
    // Der sichtbare Titel steht bereits im Kapitelkopf. Ein leerer Dokumenttitel
    // verhindert, dass Browser ihn zusätzlich auf jeder PDF-Seite wiederholen.
    document.title = "";
    document.body.classList.add("printing-topic");
    root.classList.add("topic-print-root");
    images.forEach(image => image.setAttribute("loading", "eager"));

    // Lazy geladene Kapitelbilder müssen vor dem Öffnen der Druckvorschau fertig
    // sein. Sonst fehlen sie in Safari/Chrome gelegentlich oder werden erst nach
    // der Seitenaufteilung nachgeladen und verschieben anschließend den Text.
    const imageReady = Promise.all(images.map(async image => {
      if (!image.complete) await new Promise<void>(resolve => {
        image.addEventListener("load", () => resolve(), { once: true });
        image.addEventListener("error", () => resolve(), { once: true });
      });
      try { await image.decode?.(); } catch { /* Ein defektes Bild blockiert den übrigen PDF-Export nicht. */ }
    }));
    const timeout = new Promise<void>(resolve => window.setTimeout(resolve, 4_000));
    await Promise.race([imageReady, timeout]);
    try { await document.fonts?.ready; } catch { /* Systemschrift bleibt als sichere Druckalternative erhalten. */ }

    window.addEventListener("afterprint", restore, { once: true });
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      window.print();
      // afterprint ist der reguläre Rückweg. Der lange Fallback verhindert, dass
      // ein Browser ohne dieses Ereignis dauerhaft im Drucklayout verbleibt.
      fallbackTimer = window.setTimeout(restore, 120_000);
    }));
  };
  const jumpTo = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (target instanceof HTMLDetailsElement) target.open = true;
    target.classList.remove("qol-collapsed");
    target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    setSectionMenuOpen(false);
    setActiveChapterAction("read");
    target.querySelector<HTMLElement>("summary, h2")?.focus({ preventScroll: true });
  };

  const openFlashcards = () => {
    const finale = rootRef.current?.querySelector<HTMLElement>(".study-finale");
    if (!finale) return;
    setActiveChapterAction("cards");
    finale.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    const chooseFlashcards = () => {
      const choices = finale.querySelectorAll<HTMLButtonElement>(".study-mode-grid > button");
      if (choices[1]) {
        choices[1].click();
        window.requestAnimationFrame(() => finale.querySelector<HTMLElement>(".flashcard-training")?.scrollIntoView({ block: "start" }));
        return;
      }
      const changeMode = finale.querySelector<HTMLButtonElement>(".change-study-mode");
      if (changeMode) {
        changeMode.click();
        window.requestAnimationFrame(() => window.requestAnimationFrame(chooseFlashcards));
      }
    };
    chooseFlashcards();
  };

  const toggleReading = () => {
    if (typeof window === "undefined") return;
    const speechSynthesis = window.speechSynthesis;
    if (!speechSynthesis) {
      window.alert("Die Vorlesefunktion wird von diesem Browser nicht unterstützt.");
      return;
    }
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const root = rootRef.current;
    if (!root) return;
    const copy = root.cloneNode(true) as HTMLElement;
    copy.querySelectorAll(".chapter-qol, .reader-hero, .study-finale, .chapter-completion, .lesson-source, .universal-prep, .medication-preparation").forEach((element) => element.remove());
    const speechSectionSelector = ".rib-section, .lesson-section, .reader-accordion, .legal-section";
    const speechSections = [...copy.querySelectorAll<HTMLElement>(speechSectionSelector)]
      .filter((section) => !section.parentElement?.closest(speechSectionSelector));
    const speechText = speechSections.map((section) => {
      const heading = section.querySelector<HTMLElement>("h2")?.textContent?.trim() || "";
      section.querySelectorAll("summary, header.chapter-heading, button, img, svg, picture, figure, figcaption, .image-viewer, .lesson-figure, .source-badge").forEach((element) => element.remove());
      const body = (section.innerText || section.textContent || "").trim();
      return heading && body ? `${heading}. … ${body}` : heading || body;
    }).filter(Boolean).join(". …\n\n");
    const text = speechText
      .replace(/\n+/g, ". ")
      .replace(/\s+/g, " ")
      .replace(/\s*,\s*/g, ", ")
      .replace(/\s*;\s*/g, "; ")
      .replace(/\s*:\s*/g, ": ")
      .replace(/\.{2,}/g, ".")
      .replace(/([.!?])\s*[.,]/g, "$1 ")
      .trim();
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "de-DE";
    const germanVoices = speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("de"));
    const voiceQuality = (voice: SpeechSynthesisVoice) => {
      const name = `${voice.name} ${voice.voiceURI}`.toLowerCase();
      let score = voice.lang.toLowerCase() === "de-de" ? 30 : 15;
      if (/premium|enhanced|natural|neural/.test(name)) score += 80;
      if (/google deutsch|anna|petra|markus|helena|martin/.test(name)) score += 45;
      if (voice.localService) score += 10;
      if (voice.default) score += 5;
      return score;
    };
    const preferredVoice = germanVoices.sort((a, b) => voiceQuality(b) - voiceQuality(a))[0];
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.rate = 0.78;
    utterance.pitch = 1.06;
    utterance.volume = 1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const sections = Children.toArray(chapter.props.children);
  const heroIndex = sections.findIndex((section) => isValidElement<{ className?: string }>(section) && section.props.className?.includes("reader-hero"));
  const lessonIndex = heroIndex + 1;
  const lesson = sections[lessonIndex];
  const preparation = <MedicationPreparation key={`medication-preparation-${props.topicNumber}`} topicNumber={props.topicNumber} />;
  if (heroIndex >= 0 && isValidElement<{ children?: ReactNode }>(lesson) && lesson.props.children) {
    const lessonChildren = Children.toArray(lesson.props.children);
    sections[lessonIndex] = cloneElement(lesson, undefined, ...((props.topicNumber === 8 || props.topicNumber === 19 || props.topicNumber === 25 || props.topicNumber === 31 || props.topicNumber === 43 || props.topicNumber === 44) ? [...lessonChildren, preparation] : [preparation, ...lessonChildren]));
  }
  else if (heroIndex >= 0) sections.splice(lessonIndex + 1, 0, preparation);
  const learnedCount = sectionLinks.filter((link) => learnedSections[link.id]).length;
  const controls = <nav className="chapter-qol" aria-label="Kapitelaktionen">{typeof window !== "undefined" && new URLSearchParams(window.location.search).get("return") === "training" && <button type="button" className="return-training" onClick={() => window.close()}>← Zurück zum Training</button>}<div className="chapter-primary-actions"><button type="button" className={activeChapterAction === "read" ? "active" : ""} aria-current={activeChapterAction === "read" ? "location" : undefined} onClick={() => jumpTo(sectionLinks[0]?.id)}><ChapterActionIcon name="read"/><span>Lesen</span></button><button type="button" className={isSpeaking ? "speaking" : ""} onClick={toggleReading} aria-pressed={isSpeaking}><ChapterActionIcon name="listen"/><span>{isSpeaking ? "Vorlesen stoppen" : "Vorlesen"}</span></button>{slug && <button type="button" onClick={() => props.onOpenTraining(slug)}><ChapterActionIcon name="quiz"/><span>MC üben</span></button>}<button type="button" className={activeChapterAction === "cards" ? "active" : ""} aria-current={activeChapterAction === "cards" ? "location" : undefined} onClick={openFlashcards}><ChapterActionIcon name="cards"/><span>Karteikarten</span></button><button type="button" onClick={printChapter} title="Als A4-PDF speichern oder drucken" aria-label="Kapitel als A4-PDF speichern oder drucken"><ChapterActionIcon name="print"/><span>PDF</span></button></div><span className="chapter-action-divider" aria-hidden="true"/><div className="chapter-secondary-actions">{sectionLinks.length > 1 && <div className="section-picker"><button type="button" aria-expanded={sectionMenuOpen} onClick={() => setSectionMenuOpen(open => !open)}>Abschnitte <span className="section-progress-count">{learnedCount}/{sectionLinks.length}</span><span className="section-picker-chevron" aria-hidden="true">⌄</span></button>{sectionMenuOpen && <div className="section-picker-menu section-progress-menu">{sectionLinks.map(link => <div className="section-progress-row" key={link.id}><button type="button" className="section-jump" onClick={() => jumpTo(link.id)}>{link.title}</button><button type="button" className={`section-learned ${learnedSections[link.id] ? "is-learned" : ""}`} aria-pressed={Boolean(learnedSections[link.id])} aria-label={`${link.title} ${learnedSections[link.id] ? "als noch nicht gelernt markieren" : "als gelernt markieren"}`} onClick={() => toggleSectionLearned(link.id)}>{learnedSections[link.id] ? "✓ Gelernt" : "○ Offen"}</button></div>)}</div>}</div>}<div className="collapse-actions"><button type="button" onClick={() => setAll(false)}>Alles einklappen</button><button type="button" onClick={() => setAll(true)}>Alles ausklappen</button></div></div></nav>;
  sections.splice(heroIndex + 1, 0, controls);
  return <div ref={rootRef}>{cloneElement(chapter, undefined, ...sections)}</div>;
}
function useTopicReaderContent({ topicNumber, onBack, onProgressChange, completed, onToggleComplete }: TopicReaderProps) {
  const title = topics[topicNumber];
  const [openSections, setOpenSections] = useState<number[]>(chapterSections.map((_, index) => index));
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.querySelector<HTMLElement>(".main-content")?.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [topicNumber]);
  const toggleSection = (index: number) => setOpenSections((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  const groupName = topicGroups.find((group) => (group.topicNumbers as readonly number[]).includes(topicNumber + 1))?.name;
  const hasContent = topicNumber === 0 || topicNumber === 1 || topicNumber === 5 || topicNumber === 6 || topicNumber === 8 || topicNumber === 9 || topicNumber === 12 || topicNumber === 48 || topicNumber === 13 || topicNumber === 14 || topicNumber === 16 || topicNumber === 19 || topicNumber === 20 || topicNumber === 23 || topicNumber === 25 || topicNumber === 27 || topicNumber === 28 || topicNumber === 29 || topicNumber === 30 || topicNumber === 31 || topicNumber === 32 || topicNumber === 24 || topicNumber === 33 || topicNumber === 34 || topicNumber === 35 || topicNumber === 36 || topicNumber === 21 || topicNumber === 22 || topicNumber === 15 || topicNumber === 2 || topicNumber === 3 || topicNumber === 4 || topicNumber === 7 || topicNumber === 10 || topicNumber === 11 || topicNumber === 17 || topicNumber === 18 || topicNumber === 26 || topicNumber === 37 || topicNumber === 38 || topicNumber === 39 || topicNumber === 40 || topicNumber === 42 || topicNumber === 43 || topicNumber === 44 || topicNumber === 46;
  if (topicNumber === 19) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 20</span><h1>Amputationsverletzung</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><AmputationsverletzungLesson Figure={SourceFigure} Vfa={VfaFigure}><AmputationsverletzungStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></AmputationsverletzungLesson></section>;
  if (topicNumber === 20) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 21</span><h1>Beckentrauma</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><BeckentraumaLesson Figure={SourceFigure} Vfa={VfaFigure}><BeckentraumaStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></BeckentraumaLesson></section>;
  if (topicNumber === 27) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 28</span><h1>Elektrounfall</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><ElektrounfallLesson Figure={SourceFigure} Vfa={VfaFigure}><ElektrounfallStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></ElektrounfallLesson></section>;
  if (topicNumber === 34) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 35</span><h1>Barotrauma</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><BarotraumaLesson Figure={SourceFigure} Vfa={VfaFigure}><BarotraumaStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></BarotraumaLesson></section>;
  if (topicNumber === 28) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 29</span><h1>Anaphylaktischer Schock</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><AnaphylaxieLesson Figure={SourceFigure} Vfa={VfaFigure}><AnaphylaxieStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></AnaphylaxieLesson></section>;
  if (topicNumber === 16) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 17</span><h1>Instabile Bradykardie</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><InstabileBradykardieLesson Figure={SourceFigure} Vfa={VfaFigure}><InstabileBradykardieStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></InstabileBradykardieLesson></section>;
  if (topicNumber === 36) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 37</span><h1>Alkoholintoxikation</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><AlkoholintoxikationLesson Figure={SourceFigure} Vfa={VfaFigure}><AlkoholintoxikationStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></AlkoholintoxikationLesson></section>;
  if (topicNumber === 14) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 15</span><h1>Akutes Abdomen</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><AkutesAbdomenLesson Figure={SourceFigure} Vfa={VfaFigure}><AkutesAbdomenStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></AkutesAbdomenLesson></section>;
  if (topicNumber === 44) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 45</span><h1>Akute Pankreatitis</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><PankreatitisLesson Figure={SourceFigure} Vfa={VfaFigure}><PankreatitisStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></PankreatitisLesson></section>;
  if (topicNumber === 8) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 09</span><h1>Ulkusblutung</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><UlkusblutungLesson Figure={SourceFigure}><UlkusblutungStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></UlkusblutungLesson></section>;
  if (topicNumber === 25) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 26</span><h1>Schussverletzungen</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><SchussverletzungLesson Figure={SourceFigure} Vfa={VfaFigure}><SchussverletzungStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></SchussverletzungLesson></section>;
  if (topicNumber === 31) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 32</span><h1>Stichverletzungen</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><StichverletzungLesson Figure={SourceFigure} Vfa={VfaFigure}><StichverletzungStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></StichverletzungLesson></section>;
  if (topicNumber === 43) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 44</span><h1>Explosionsverletzungen</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><ExplosionsverletzungLesson Figure={SourceFigure} Vfa={VfaFigure}><ExplosionsverletzungStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></ExplosionsverletzungLesson></section>;
  if (topicNumber === 37) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 38</span><h1>Opiatintoxikation</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><OpiatintoxikationLesson Figure={SourceFigure} Vfa={VfaFigure}><OpiatintoxikationStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></OpiatintoxikationLesson></section>;
  if (topicNumber === 6) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 07</span><h1>Venenthrombose</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><VenenthromboseLesson Figure={SourceFigure}><VenenthromboseStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></VenenthromboseLesson></section>;
  if (topicNumber === 40) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 41</span><h1>Periphere arterielle Verschlusskrankheit</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><PavkLesson Figure={SourceFigure}><PavkStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></PavkLesson></section>;
  if (topicNumber === 5) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 06</span><h1>Pneumonie</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><PneumonieLesson Figure={SourceFigure} Vfa={VfaFigure}><PneumonieStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></PneumonieLesson></section>;
  if (topicNumber === 9 || topicNumber === 12) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Themen 10 &amp; 13</span><h1>Asthma bronchiale vs. COPD</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><BronchoobstruktionLesson Vfa={VfaFigure}><BronchoStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird für das ausgewählte Prüfungsthema gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></BronchoobstruktionLesson></section>;
  if (topicNumber === 13) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 14</span><h1>Hypertensiver Notfall</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><HypertensiverNotfallLesson Figure={SourceFigure} Vfa={VfaFigure}><HypertensiverNotfallStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></HypertensiverNotfallLesson></section>;
  if (topicNumber === 48) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 49</span><h1>Pseudokrupp vs. Epiglottitis</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><PseudokruppEpiglottitisLesson Figure={SourceFigure} Vfa={VfaFigure}><PseudokruppEpiglottitisStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></PseudokruppEpiglottitisLesson></section>;
  if (topicNumber === 45) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 46</span><h1>Herzrhythmusstörungen</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><HerzrhythmusstoerungenLesson Figure={SourceFigure} Vfa={VfaFigure}><HerzrhythmusstoerungenStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></HerzrhythmusstoerungenLesson></section>;
  if (topicNumber === 47) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 48</span><h1>Herzbeuteltamponade</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><HerzbeuteltamponadeLesson Figure={SourceFigure} Vfa={VfaFigure}><HerzbeuteltamponadeStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></HerzbeuteltamponadeLesson></section>;
  const displayTitle = topicNumber === 2 ? "Akutes Koronarsyndrom (ACS)" : topicNumber === 3 ? "Apoplex (Schlaganfall)" : topicNumber === 4 ? "Schädel-Hirn-Trauma (SHT)" : topicNumber === 10 ? "Hyperventilationssyndrom" : topicNumber === 11 ? "Geburt und Versorgung eines Neugeborenen" : topicNumber === 46 ? "Unterkühlung" : title;
  if (topicNumber === 32) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 33</span><h1>Schock</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><SchockLesson Figure={SourceFigure} Vfa={VfaFigure}><SchockStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></SchockLesson></section>;
  if (topicNumber === 0) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 01</span><h1>Myokardinfarkt</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><MyokardinfarktLesson Figure={SourceFigure} Vfa={VfaFigure}><MyokardinfarktStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></MyokardinfarktLesson></section>;
  if (topicNumber === 1) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 02</span><h1>Angina Pectoris</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><AnginaPectorisLesson Figure={SourceFigure} Vfa={VfaFigure}><AnginaPectorisStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></AnginaPectorisLesson></section>;
  if (topicNumber === 23) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 24</span><h1>Vorhofflimmern</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><VorhofflimmernLesson Figure={SourceFigure} Vfa={VfaFigure}><VorhofflimmernStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></VorhofflimmernLesson></section>;
  if (topicNumber === 24) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 25</span><h1>Krampfanfall Erwachsener</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><KrampfanfallLesson Figure={SourceFigure} Vfa={VfaFigure}><KrampfanfallStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></KrampfanfallLesson></section>;
  if (topicNumber === 29) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 30</span><h1>Krampfanfall Kind (&lt; 30 kg)</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><KrampfanfallKindLesson Figure={SourceFigure} Vfa={VfaFigure}><KrampfanfallKindStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></KrampfanfallKindLesson></section>;
  if (topicNumber === 30) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 31</span><h1>Polytrauma</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><PolytraumaLesson Vfa={VfaFigure}><PolytraumaStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></PolytraumaLesson></section>;
  if (topicNumber === 46) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 47</span><h1>{displayTitle}</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><UnterkuehlungLesson Figure={SourceFigure}><UnterkuehlungStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></UnterkuehlungLesson></section>
  if (topicNumber === 33) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 34</span><h1>{displayTitle}</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><RippenfrakturLesson Figure={SourceFigure} Vfa={VfaFigure}><RippenfrakturStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></RippenfrakturLesson></section>;
  if (topicNumber === 35) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 36</span><h1>{displayTitle}</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><VerbrennungLesson Figure={SourceFigure} Vfa={VfaFigure}><VerbrennungStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></VerbrennungLesson></section>;
  if (topicNumber === 21) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 22</span><h1>{displayTitle}</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><LungenoedemLesson Figure={SourceFigure} Vfa={VfaFigure}><LungenoedemStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></LungenoedemLesson></section>;
  if (topicNumber === 41) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 42</span><h1>{displayTitle}</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><EugLesson Figure={SourceFigure} Vfa={VfaFigure}><EugStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></EugLesson></section>;
  if (topicNumber === 22) return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className="reader-hero reader-hero-ready"><div><span className="eyebrow light">{groupName} · Thema 23</span><h1>{displayTitle}</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : "Kapitel offen"}</span></div><ExtremitaetentraumaLesson Figure={SourceFigure} Vfa={VfaFigure}><ExtremitaetentraumaStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></ExtremitaetentraumaLesson></section>;
  return <section className="page-section topic-reader"><button className="back-button" onClick={onBack}>← Alle Themen</button><div className={`reader-hero ${hasContent ? "reader-hero-ready" : ""}`}><div><span className="eyebrow light">{groupName} · Thema {String(topicNumber + 1).padStart(2, "0")}</span><h1>{displayTitle}</h1></div><span className={`reader-status ${completed ? "completed" : ""}`}>{completed ? "Kapitel absolviert" : hasContent ? "Kapitel offen" : "Kapitel in Vorbereitung"}</span></div>{topicNumber === 15 ? <WirbelsaeulentraumaLesson Figure={SourceFigure} Vfa={VfaFigure}><WirbelsaeulentraumaStudyFinale onProgressChange={onProgressChange} /><section className={`chapter-completion ${completed ? "completed" : ""}`}><div><span>{completed ? "✓" : "○"}</span><div><b>{completed ? "Kapitel absolviert" : "Kapitel noch offen"}</b><p>Dein Bearbeitungsstand wird in der Themenübersicht gespeichert.</p></div></div><button onClick={onToggleComplete}>{completed ? "Als offen markieren" : "Als absolviert markieren"}</button></section></WirbelsaeulentraumaLesson> : topicNumber === 2 ? <AcsLesson completed={completed} onToggleComplete={onToggleComplete}><AcsStudyFinale onProgressChange={onProgressChange} /></AcsLesson> : topicNumber === 3 ? <ApoplexLesson completed={completed} onToggleComplete={onToggleComplete}><StudyFinale onProgressChange={onProgressChange} /></ApoplexLesson> : topicNumber === 4 ? <ShtLesson completed={completed} onToggleComplete={onToggleComplete}><ShtStudyFinale onProgressChange={onProgressChange} /></ShtLesson> : topicNumber === 7 ? <LaeLesson completed={completed} onToggleComplete={onToggleComplete}><LaeStudyFinale onProgressChange={onProgressChange} /></LaeLesson> : topicNumber === 10 ? <HyperventilationLesson completed={completed} onToggleComplete={onToggleComplete}><HyperventilationStudyFinale onProgressChange={onProgressChange} /></HyperventilationLesson> : topicNumber === 11 ? <GeburtLesson completed={completed} onToggleComplete={onToggleComplete}><GeburtStudyFinale onProgressChange={onProgressChange} /></GeburtLesson> : topicNumber === 17 ? <ThoraxtraumaLesson completed={completed} onToggleComplete={onToggleComplete}><ThoraxtraumaStudyFinale onProgressChange={onProgressChange} /></ThoraxtraumaLesson> : topicNumber === 18 ? <AbdominaltraumaLesson completed={completed} onToggleComplete={onToggleComplete}><AbdominaltraumaStudyFinale onProgressChange={onProgressChange} /></AbdominaltraumaLesson> : topicNumber === 26 ? <HypoglykaemieLesson completed={completed} onToggleComplete={onToggleComplete}><HypoglykaemieStudyFinale onProgressChange={onProgressChange} /></HypoglykaemieLesson> : topicNumber === 38 ? <GallensteinkolikLesson completed={completed} onToggleComplete={onToggleComplete}><GallensteinkolikStudyFinale onProgressChange={onProgressChange} /></GallensteinkolikLesson> : topicNumber === 39 ? <NierensteinkolikLesson completed={completed} onToggleComplete={onToggleComplete}><NierensteinkolikMultipleChoiceFinale onProgressChange={onProgressChange} /></NierensteinkolikLesson> : topicNumber === 42 ? <HodentorsionLesson completed={completed} onToggleComplete={onToggleComplete}><HodentorsionStudyFinale onProgressChange={onProgressChange} /></HodentorsionLesson> : <div className="reader-layout"><div className="reader-sections reading-flow">{chapterSections.map((section, index) => { const isOpen = openSections.includes(index); return <section className={`reader-accordion ${isOpen ? "open" : ""}`} key={section.title}><button className="reader-section-toggle" onClick={() => toggleSection(index)} aria-expanded={isOpen}><div className="reader-section-head"><span>{String(index + 1).padStart(2, "0")}</span><div><h2>{section.title}</h2><p>{section.hint}</p></div></div><i>{isOpen ? "−" : "+"}</i></button>{isOpen && <div className="accordion-content"><div className="material-placeholder"><i>＋</i><span>Noch kein Material hinterlegt</span></div></div>}</section>; })}<section className="vfa-placeholder"><div className="reader-section-head"><span>10</span><div><h2>Verfahrensanweisung Thüringen</h2><p>Passende VFA-Seite am Ende des Kapitels</p></div></div><div className="vfa-drop"><b>VFA 2026/2027</b><span>Nummer und Seite werden mit dem Fachinhalt ergänzt.</span></div></section><QuestionPanel /></div></div>}</section>;
}

type FlashcardSection = "definition" | "anatomy" | "pathophysiology" | "symptoms" | "complications" | "materials" | "initial" | "differentials" | "further";
type Flashcard = { question: string; answer: string };

const flashcardSets: Record<FlashcardSection, Flashcard[]> = {
  definition: [{ question: "Grenzen Sie den ischämischen vom hämorrhagischen Insult ab.", answer: "Ischämisch: Gefäßverschluss, ca. 80–85 %. Hämorrhagisch: Blutung, ca. 10–15 %." }],
  anatomy: [{ question: "Leiten Sie die arterielle Versorgung bis zum Circulus arteriosus cerebri her.", answer: "Versorgung über A. carotis interna und A. vertebralis. A. basilaris teilt sich in die Aa. cerebri posteriores; die Gefäße bilden den Circulus arteriosus cerebri (Willisii)." }, { question: "Welche zwei großen Venen bilden den hier relevanten venösen Abflussweg?", answer: "Innere Drosselvene (V. jugularis interna) → obere Hohlvene." }],
  pathophysiology: [{ question: "Stellen Sie die ischämische Schädigungskaskade vollständig dar.", answer: "Thrombus / Embolus → Gefäßverschluss → verminderte Perfusion → Infarktgebiet; Glukosemangel → Funktionsstörung der ATP-abhängigen Ionenpumpe; Kalziumeinstrom → freie Sauerstoffradikale → Zellschädigung; Natrium-Wassereinstrom → Hirnödem." }, { question: "Welche Folgen der Blutung führen beim hämorrhagischen Schlaganfall zur vitalen Gefahr?", answer: "Blutung verdrängt Hirngewebe → Hirndruckanstieg → Einklemmungsgefahr; Cushing-Triade beachten." }],
  symptoms: [{ question: "Mit welchen Befunden stützen Sie die Arbeitsdiagnose Schlaganfall?", answer: "Hemiparese / Hemiplegie, Fazialisparese, Aphasie, Sensibilitätsstörungen, Gesichtsfelddefekte, Doppelbilder, Gangunsicherheit, Schwindel, mögliche Bewusstseinsstörung und BEFAST mind. 1 positiv." }],
  complications: [{ question: "Entwickeln Sie die Gefahrenkette vom Hirnödem bis zum vitalen Versagen.", answer: "Hirnödem → Hirndrucksteigerung → Hirneinklemmung → Atem- und Kreislaufversagen." }],
  materials: [{ question: "Welche Einsatzmaterialien nehmen Sie zum vermuteten Schlaganfall mit?", answer: "EKG, Rucksack, Sauerstoff / Medumat, Medikamente, Absaugung, BZ und Zugang mind. Größe 18 G." }],
  initial: [{ question: "Strukturieren Sie Erstmaßnahmen und Anamnese beim Schlaganfall.", answer: "Kritisch / nicht kritisch, meist hämodynamisch stabil, BEFAST, Lagerung, SAMPLERS, NEF-Nachforderung, BZ und neurologische Tests. Besonders wichtig: Symptombeginn beziehungsweise letzter sicher symptomfreier Zeitpunkt, Verlauf, Antikoagulanzien oder Thrombozytenaggregationshemmer mit letzter Einnahme, relevante Vorgeschichte und bereits erfolgte Maßnahmen." }],
  differentials: [{ question: "Welche Differenzialdiagnosen müssen gegeneinander abgegrenzt werden?", answer: "Hypoglykämie; epileptischer Anfall / postiktaler Zustand; intrakranielle Blutung anderer Ursache, SHT; Meningitis / Enzephalitis; Migräne mit Aura; Intoxikationen und metabolische Entgleisungen." }],
  further: [{ question: "Welche Zeit-, Lagerungs- und Transportziele gelten?", answer: "30 Grad OKH, Versorgungszeit < 20 min, Prähospitalzeit < 60 min, Monitoring während Fahrt und telefonische Anmeldung." }, { question: "Wann und mit welchem Ziel erfolgt eine Blutdrucksenkung?", answer: "Nach VFA-Schlaganfall: 15 % bei > 220 / > 120." }],
};

type TrainingFlashcard = Flashcard & { id: string; area: string };

const collectedFlashcards: TrainingFlashcard[] = Object.entries(flashcardSets).flatMap(([area, cards]) => cards.map((card, index) => ({ ...card, id: `apoplex-card-${area}-${index + 1}`, area })));

const acsFlashcards: TrainingFlashcard[] = [
  { id: "acs-card-01", area: "Definition", question: "Ordnen Sie die drei Krankheitsbilder des akuten Koronarsyndroms voneinander ab.", answer: "ACS umfasst instabile Angina pectoris, NSTEMI und STEMI. STEMI: anhaltende ST-Hebung; NSTEMI: Infarkt ohne anhaltende ST-Hebung; instabile Angina: typische Beschwerden ohne ST-Hebung und ohne nachgewiesene Myokardnekrose." },
  { id: "acs-card-02", area: "Koronaranatomie", question: "Beschreiben Sie die arterielle Blutversorgung des Herzens.", answer: "Rechte und linke Koronararterie zweigen aus der Aorta ab. Die rechte Koronararterie versorgt unter anderem rechten Vorhof, rechte Kammer, Hinterwand und Teile des Reizleitungssystems. Die linke Koronararterie teilt sich in RCX und RIVA und versorgt große Teile des linken Herzens und der Kammerscheidewand." },
  { id: "acs-card-03", area: "Erregungsleitung", question: "Leiten Sie die normale kardiale Erregung vom Schrittmacherzentrum bis zum Arbeitsmyokard her.", answer: "Sinusknoten → Vorhöfe → AV-Knoten mit Verzögerung → His-Bündel → rechter und linker Tawara-Schenkel → Purkinje-Fasern → Kammermyokard." },
  { id: "acs-card-04", area: "Pathophysiologie", question: "Entwickeln Sie die zelluläre Schädigungskaskade vom Koronarverschluss bis zur Nekrose.", answer: "Minderperfusion → Sauerstoffmangel → Abfall der aeroben ATP-Produktion → anaerober Stoffwechsel mit Laktat und Azidose → Versagen ATP-abhängiger Ionenpumpen → Kaliumaustritt sowie intrazelluläre Natrium-, Wasser- und Kalziumansammlung → elektrische Instabilität und Kontraktionsverlust → anhaltende Ischämie → Nekrose." },
  { id: "acs-card-05", area: "Symptome", question: "Welche Befundkonstellation stützt die Arbeitsdiagnose ACS und bei wem ist eine atypische Präsentation besonders wichtig?", answer: "Retrosternaler Druck oder Schmerz mit Ausstrahlung, Dyspnoe, kalter Schweiß, Blässe, Übelkeit, Angst, Schwindel und Arrhythmien. Bei Frauen, Menschen mit Diabetes und Niereninsuffizienz können Dyspnoe, Schwäche oder Übelkeit ohne klassischen Thoraxschmerz dominieren." },
  { id: "acs-card-06", area: "EKG", question: "Welche präklinische Bedeutung haben ein unauffälliges Erst-EKG und das Zehn-Minuten-Ziel?", answer: "Ein unauffälliges Einzel-EKG schließt ACS nicht aus. Nach Thüringer VFA soll innerhalb von zehn Minuten ein 12-Kanal-EKG mit 50 mm/s geschrieben und beurteilt werden; Klinik und Verlauf bleiben entscheidend." },
  { id: "acs-card-07", area: "ST-Strecke / Infarktregionen", question: "Wie beurteilen Sie ST-Veränderungen und ordnen die wichtigsten Ableitungsgruppen zu?", answer: "ST-Veränderungen werden am J-Punkt in anatomisch zusammengehörigen Ableitungen und mit den ableitungs-, alters- und teilweise geschlechtsabhängigen Grenzwerten beurteilt. II, III und aVF sind inferior; I, aVL, V5 und V6 lateral; V1 bis V4 septal bis anterior. V3R/V4R prüfen eine Rechtsherzbeteiligung, V7 bis V9 einen posterioren Infarkt." },
  { id: "acs-card-08", area: "Gefahren", question: "Leiten Sie die beiden zentralen vitalen Gefahren eines akuten Myokardinfarkts her.", answer: "Elektrische Instabilität kann zu Kammerflimmern und Kreislaufstillstand führen. Verlust kontraktilen Myokards kann Herzinsuffizienz, Lungenödem, Hypotonie und kardiogenen Schock verursachen." },
  { id: "acs-card-09", area: "Erstmaßnahmen", question: "Strukturieren Sie das präklinische Vorgehen bei ACS-Verdacht bis zur Transportentscheidung.", answer: "Eigenschutz, cABCDE, körperliche Ruhe, Lagerung nach Kreislauf und Beschwerden, nicht laufen lassen, defibrillationsbereites Monitoring, 12-Kanal-EKG innerhalb von zehn Minuten, SAMPLERS und OPQRST, Sauerstoff nur nach VFA-Indikation sowie parallele NEF-, Zielklinik- und Transportplanung." },
  { id: "acs-card-10", area: "Differenzialdiagnosen", question: "Welche Befunde müssen vor einer antithrombotischen ACS-Therapie besonders an eine Aortendissektion denken lassen?", answer: "Reißender Schmerz zwischen den Schulterblättern, Blutdruckdifferenz über 20 mmHg zwischen den Armen, bekannte thorakale Aortenaneurysma, fehlende Leistenpulse oder einseitig fehlender Radialispuls sowie neurologisches Defizit." },
  { id: "acs-card-11", area: "Glyceroltrinitrat", question: "Welche Kontraindikationen gelten nach Thüringer VFA vor Glyceroltrinitrat-Spray?", answer: "PDE-5-Hemmer innerhalb der letzten 48 Stunden, systolischer Blutdruck unter 120 mmHg und Verdacht auf Hinterwandinfarkt." },
  { id: "acs-card-12", area: "VFA / Transport", question: "Welche Versorgungskette fordert der Thüringer ACS-Basisalgorithmus bei STEMI beziehungsweise neuem LSB?", answer: "cABCDE, zielgerichtete Sauerstoffgabe, 12-Kanal-EKG innerhalb zehn Minuten, Therapie nach den verknüpften Thüringer Algorithmen, frühzeitige Information einer Klinik mit Herzkatheterlabor einschließlich digitaler EKG-Übermittlung, Direktübergabe an das Herzkatheterlabor anstreben sowie kontinuierliches Monitoring und Transport." },
  { id: "acs-card-13", area: "O₂-Bilanz", question: "Welche Größen bestimmen Sauerstoffangebot und Sauerstoffbedarf des Myokards?", answer: "Das Angebot wird vor allem durch Koronarfluss und Sauerstoffgehalt des Blutes bestimmt. Herzfrequenz, Kontraktionskraft und Wandspannung bestimmen den Bedarf. Tachykardie ist doppelt ungünstig: Sie erhöht die Herzarbeit und verkürzt die für die Koronarperfusion wichtige Diastole. Ein reines Angebots-Bedarfs-Missverhältnis ist nicht automatisch ein atherothrombotisches Typ-1-ACS." },
  { id: "acs-card-14", area: "Stabil oder instabil", question: "Grenzen Sie stabile von instabiler Angina pectoris ab.", answer: "Stabile Angina ist reproduzierbar belastungsabhängig und folgt einem bekannten Muster. Instabil ist eine neu aufgetretene, in Ruhe bestehende, deutlich zunehmende oder länger anhaltende Angina; sie gehört zum ACS und lässt sich präklinisch nicht sicher vom NSTEMI trennen." },
  { id: "acs-card-15", area: "Diagnostik", question: "Welche drei Säulen führen von der ACS-Arbeitsdiagnose zur klinischen Einordnung?", answer: "Klinischer Kontext mit Beschwerden und Stabilität, 12-Kanal-EKG einschließlich Verlauf sowie hochsensitives Troponin im klinischen Verlauf. Präklinisch werden EKG und Klinik sofort bewertet; auf ein Troponinergebnis darf der zeitkritische Transport nicht warten." },
  { id: "acs-card-16", area: "EKG", question: "Was ist der J-Punkt und wann werden V3R/V4R oder V7–V9 ergänzt?", answer: "Der J-Punkt ist der Übergang vom Ende des QRS-Komplexes zur ST-Strecke und dient als Bezug der ST-Beurteilung. V3R/V4R helfen bei Verdacht auf Rechtsherzbeteiligung, V7–V9 bei möglichem posterioren Verschluss." },
  { id: "acs-card-17", area: "Pharmakologie", question: "Vergleichen Sie ASS und Heparin hinsichtlich Angriffspunkt und Wirkung.", answer: "ASS hemmt COX-1 irreversibel, senkt Thromboxan A₂ und damit die Thrombozytenaggregation. Unfraktioniertes Heparin verstärkt Antithrombin und hemmt besonders Thrombin sowie Faktor Xa. Beide bremsen die Thrombusprogression, lösen einen Koronarverschluss aber nicht mechanisch auf." },
  { id: "acs-card-18", area: "Heparingefahr", question: "Warum ist die heparininduzierte Thrombozytopenie Typ II trotz niedriger Thrombozytenzahl thrombotisch gefährlich?", answer: "HIT Typ II ist eine immunvermittelte Plättchenaktivierung. Dadurch sinkt die Thrombozytenzahl, gleichzeitig steigt das Risiko neuer arterieller oder venöser Thrombosen. Eine bekannte HIT muss vor Heparingabe berücksichtigt werden." },
];

const laeFlashcards: TrainingFlashcard[] = [
  { id: "lae-card-01", area: "Definition", question: "Definieren Sie die Lungenarterienembolie und erklären Sie die unmittelbare Folge hinter dem Verschluss.", answer: "Eine Lungenarterie oder einer ihrer Äste wird durch einen eingeschwemmten Embolus teilweise oder vollständig verschlossen. Hinter dem Verschluss bricht die Perfusion ein, während die Ventilation zunächst fortbestehen kann." },
  { id: "lae-card-02", area: "Physiologie", question: "Erklären Sie den alveolären Gasaustausch anhand der Partialdruckgefälle.", answer: "O₂ diffundiert wegen des höheren alveolären Partialdrucks aus den Alveolen in das venöse Blut. CO₂ diffundiert wegen seines höheren Partialdrucks im venösen Blut aus dem Blut in die Alveolen." },
  { id: "lae-card-03", area: "Ursachen", question: "Nennen Sie die Virchow-Trias und leiten Sie daraus das Thromboserisiko ab.", answer: "Veränderung der Blutströmung, der Gefäßwand und der Bluteigenschaften. Jede dieser Veränderungen begünstigt die Thrombusbildung; häufig liegt der Ursprung in tiefen Bein- oder Beckenvenen." },
  { id: "lae-card-04", area: "Embolusweg", question: "Beschreiben Sie den Weg eines venösen Thromboembolus bis zum Verschluss der Lungenstrombahn.", answer: "Tiefe Bein- oder Beckenvenen → venöses System → rechtes Herz → Truncus pulmonalis beziehungsweise Lungenarterien und deren Äste." },
  { id: "lae-card-05", area: "Pathophysiologie", question: "Entwickeln Sie die vollständige hämodynamische Gefahrenkette einer schweren LAE.", answer: "Gefäßverschluss → Ventilations-Perfusions-Mismatch und Hypoxämie → Widerstandsanstieg im Lungenkreislauf → akute Nachlasterhöhung des rechten Ventrikels → Rechtsherzinsuffizienz → sinkendes Herzzeitvolumen → Hypotonie und obstruktiver Schock." },
  { id: "lae-card-06", area: "Symptome", question: "Welche Befundkonstellation stützt präklinisch die Arbeitsdiagnose LAE?", answer: "Plötzliche Dyspnoe/Tachypnoe, Tachykardie, thorakaler oder atemabhängiger Schmerz, Synkope, Zyanose/Hypoxie, mögliche Hypotonie, gestaute Halsvenen sowie einseitige TVT-Zeichen. Die drei T sind Tachypnoe, Tachykardie und Thoraxschmerz." },
  { id: "lae-card-07", area: "EKG", question: "Erklären und bewerten Sie das vollständige S₁Q₃T₃-Muster.", answer: "Ausgeprägte S-Zacke in I, Q-Zacke in III und negative T-Welle in III. Das Muster kann eine akute Rechtsherzbelastung anzeigen, ist aber weder sensitiv noch beweisend für eine LAE." },
  { id: "lae-card-08", area: "Gefahren", question: "Warum ist der Schock bei massiver LAE primär obstruktiv und nicht einfach kardiogen?", answer: "Der Embolus behindert mechanisch die Lungenstrombahn. Dadurch steigt die rechtsventrikuläre Nachlast akut, das rechte Herz versagt und das Herzzeitvolumen sinkt. Ausgangspunkt ist die Obstruktion." },
  { id: "lae-card-09", area: "Erstmaßnahmen", question: "Strukturieren Sie die ersten präklinischen Maßnahmen bei Verdacht auf LAE.", answer: "Eigenschutz und Überblick, cABCDE, Basismaßnahmen, Ruhe und symptomgerechte Lagerung, Patient nicht laufen lassen, engmaschiges Monitoring einschließlich 12-Kanal-EKG, SAMPLERS, Notarzt- und Transportplanung, i.v. Zugang bei Indikation sowie Reanimationsbereitschaft." },
  { id: "lae-card-10", area: "Anamnese", question: "Welche LAE-spezifischen Punkte ergänzen Sie in SAMPLERS?", answer: "Immobilisation oder lange Reise, Operationen, frühere TVT/LAE, hormonelle Kontrazeption, Antikoagulation, Tumorerkrankung, Schwangerschaft, Exsikkose sowie einseitige Beinschwellung, Schmerz oder Rötung." },
  { id: "lae-card-11", area: "Differenzialdiagnosen", question: "Welche wichtigen Differenzialdiagnosen grenzen Sie präklinisch ab und mit welchen Hinweisen?", answer: "ACS/Myokardinfarkt, Lungenödem mit grobem Brodeln, Pneumonie mit feinem Brodeln, Pneumothorax, Asthma und Aortendissektion; bei letzterer Blutdruckseitenvergleich und periphere Pulse beachten." },
  { id: "lae-card-12", area: "Lyse / VFA", question: "Erklären Sie das Wirkprinzip der Lyse und ordnen Sie die Thüringer Zuständigkeit ein.", answer: "Aktivierung von Plasminogen zu Plasmin → Spaltung des stabilisierenden Fibrinnetzes → Auflösung des Thrombus. Anlage B2A führt Alteplase bei Lungenembolie nur für das NEF; Tenecteplase ist für LAE als erprobt, aber nicht zugelassen gekennzeichnet." },
];

const nierensteinkolikFlashcards: TrainingFlashcard[] = [
  { id: "nieren-card-01", area: "Definition", question: "Grenzen Sie Urolithiasis, Nephrolithiasis und Ureterolithiasis ab und erklären Sie, wann eine Kolik entsteht.", answer: "Urolithiasis bezeichnet Steinleiden im Harntrakt, Nephrolithiasis Steine in Niere/Nierenhohlsystem und Ureterolithiasis Harnleitersteine. Kolik entsteht vor allem bei akuter Abflussbehinderung mit Druck, Dehnung, Peristaltik gegen das Hindernis und lokaler Entzündung; ein Nierenstein kann symptomlos sein." },
  { id: "nieren-card-02", area: "Nierenfunktion", question: "Nennen Sie fünf zentrale Nierenfunktionen und ordnen Sie Aldosteron korrekt zu.", answer: "Ausscheidung; Regulation von Wasser/Elektrolyten und Säure-Basen-Haushalt; Renin/RAAS; Erythropoetin; Vitamin-D-Aktivierung. Aldosteron entsteht in der Nebennierenrinde, die Niere ist Zielorgan." },
  { id: "nieren-card-03", area: "Harnbildung", question: "Erklären Sie Primärharn, Filtration, Rückresorption, Sekretion und Endharn.", answer: "Filtration: Flüssigkeit/filtrierbare Stoffe aus Glomerulusblut in den Kapselraum; das Filtrat ist Primärharn. Rückresorption führt Stoffe aus dem Tubulus ins Blut zurück, Sekretion Stoffe aus Blut/Tubuluszellen ins Lumen. Übrig bleibt End- oder Sekundärharn." },
  { id: "nieren-card-04", area: "Anatomie", question: "Beschreiben Sie Harnweg und drei klassische Harnleiterengstellen.", answer: "Kelche → Nierenbecken → Harnleiter → Blase → Harnröhre. Engstellen: Übergang Nierenbecken/Harnleiter, Überkreuzung der Iliakalgefäße am Beckeneingang, Eintritt in die Blasenwand." },
  { id: "nieren-card-05", area: "Pathophysiologie", question: "Erklären Sie Steinbildung und Schmerzentstehung als zwei Ketten.", answer: "Übersättigung → Kristallbildung → Wachstum/Zusammenlagerung → Stein. Obstruktion → Druckanstieg oberhalb → Dehnung plus Peristaltik gegen das Hindernis und lokale Entzündung → starker kolikartiger Schmerz." },
  { id: "nieren-card-06", area: "Symptome", question: "Welche Befunde stützen eine Nierensteinkolik, ohne sie zu beweisen?", answer: "Plötzlicher wellenförmiger Flanken-/Rückenschmerz, Ausstrahlung in Unterbauch/Leiste/Genitale, Unruhe, Übelkeit/Erbrechen, vegetative Zeichen, Hämaturie sowie lageabhängig Harndrang, Pollakisurie oder Dysurie. Fehlende sichtbare Hämaturie schließt den Stein nicht aus." },
  { id: "nieren-card-07", area: "Begriffe", question: "Trennen Sie Harnstau, Harnverhalt, Oligurie und Anurie.", answer: "Harnstau: Rückstau oberhalb eines Hindernisses. Harnverhalt: Blase kann sich nicht ausreichend entleeren. Oligurie orientierend < etwa 500 ml/24 h, Anurie < etwa 100 ml/24 h beim Erwachsenen; Mengen allein diagnostizieren keine AKI." },
  { id: "nieren-card-08", area: "Warnzeichen", question: "Welche Konstellationen machen die vermutete Kolik besonders dringlich und warum?", answer: "Fieber/Schüttelfrost, Hypotonie, Bewusstseinsänderung, schlechter Allgemeinzustand, Anurie, Einzelniere oder unbeherrschbarer Schmerz. Besonders infizierte Obstruktion droht zur Urosepsis zu eskalieren und benötigt dringliche klinische Entlastung plus Antibiotika." },
  { id: "nieren-card-09", area: "Untersuchung", question: "Strukturieren Sie Ihre präklinische Untersuchung und Anamnese.", answer: "cABCDE; Bewusstsein, AF/SpO₂, Puls/RR, Temperatur, Haut/Kreislauf, NRS und Verlauf. OPQRST; frühere Steine, Infekt/Erbrechen, letzte Miktion/Urinmenge, Hämaturie/Dysurie, Nierenerkrankung/Einzelniere, Eingriffe, Medikamente/Allergien, Schwangerschaft und Gefäßrisiken. Abdomen/Flanken schonend untersuchen." },
  { id: "nieren-card-10", area: "Differenzialdiagnosen", question: "Welche lebens- oder organschädigenden Alternativen dürfen nicht übersehen werden?", answer: "Infizierte Obstruktion/Pyelonephritis, Aortenaneurysma oder -dissektion, akutes Abdomen/Peritonitis, EUG und andere gynäkologische Notfälle, Hodentorsion sowie bei passender atypischer Klinik ACS." },
  { id: "nieren-card-11", area: "VFA 39", question: "Leiten Sie den Thüringer Therapiepfad bei erwachsener Nierensteinkolik her.", answer: "Schwangerschaft und Stillzeit ausschließen; bei Schmerz oberhalb des Bauchnabels STEMI-Kriterien prüfen. Bei RRsys mindestens 100 mmHg nach Metamizol-Risikoaufklärung 1 g Metamizol als Kurzinfusion in 100 ml NaCl 0,9 % über fünf Minuten. Bei kolikartigem Schmerz zusätzlich 20 mg Butylscopolamin, mit 9 ml NaCl 0,9 % verdünnt, langsam geben. Kontinuierliches Monitoring und Transport." },
  { id: "nieren-card-12", area: "Flüssigkeit", question: "Warum wird ein Stein nicht mit forcierter Infusion oder Diuretika ‚ausgespült‘?", answer: "Mehr Flüssigkeit beseitigt die mechanische Obstruktion nicht zuverlässig und kann den Druck erhöhen. Volumen wird bedarfsgerecht bei tatsächlichen Verlusten oder Kreislaufproblem und unter Beachtung von Begleiterkrankungen gegeben." },
  { id: "nieren-card-13", area: "Transport", question: "Begründen Sie Zielklinik, Nachforderung und Übergabe.", answer: "Bei Instabilität, Sepsisverdacht oder unzureichender Symptomkontrolle ärztliche Unterstützung nachfordern. Geeignete Klinik, bei komplizierter Konstellation mit zeitnaher Urologie. SINNHAFT mit Beginn/Verlauf, Befunden, Urinausscheidung, Warnzeichen, Maßnahmen, Wirkung und Risiken." },
  { id: "nieren-card-14", area: "Fall", question: "Ein Patient mit Einzelniere berichtet Anurie und Flankenschmerz. Begründen Sie Ihre nächste Priorität.", answer: "Eine Obstruktion kann die gesamte Nierenfunktion gefährden. Nach cABCDE, Monitoring und Symptomkontrolle ist die Konstellation zeitkritisch urologisch abzuklären; keine Verzögerung durch Ausspülversuche." },
];

const shtFlashcards: TrainingFlashcard[] = [
  { id: "sht-card-01", area: "Definition", question: "Grenzen Sie Schädelprellung, geschlossenes SHT und offenes SHT voneinander ab.", answer: "Ein SHT setzt eine Verletzung von Gehirn oder Hirnhüllen durch äußere Gewalt voraus. Beim geschlossenen SHT besteht keine Verbindung nach außen; beim offenen SHT sind Kopfhaut, Schädel und Dura eröffnet, wodurch zusätzlich eine hohe Infektionsgefahr entsteht." },
  { id: "sht-card-02", area: "Anatomie", question: "Ordnen Sie die Schichten vom Schädelknochen bis zur Hirnoberfläche und die typischen Blutungsräume zu.", answer: "Schädelknochen → Epiduralraum → Dura mater → Subduralraum → Arachnoidea → Subarachnoidalraum → Pia mater. Epiduralblutung zwischen Knochen und Dura, Subduralblutung zwischen Dura und Arachnoidea, SAB zwischen Arachnoidea und Pia." },
  { id: "sht-card-03", area: "Mechanismus", question: "Erklären Sie Coup und Contrecoup anhand der Krafteinwirkung auf das Gehirn.", answer: "Coup bezeichnet die Verletzung am direkten Aufprallort. Contrecoup entsteht durch die Bewegung des Gehirns innerhalb des Schädels auf der gegenüberliegenden Seite." },
  { id: "sht-card-04", area: "Pathophysiologie", question: "Entwickeln Sie die Kette vom Primärschaden bis zur möglichen Einklemmung.", answer: "Mechanische Primärverletzung → Blutung/Ödem → intrakranielles Volumen und ICP steigen → zerebrale Perfusion sinkt → Ischämie und weiterer Sekundärschaden → mögliche Herniation. Hypoxie und Hypotonie verschärfen diese Kette." },
  { id: "sht-card-05", area: "Schweregrad", question: "Ordnen Sie die GCS-Bereiche den drei SHT-Schweregraden zu und nennen Sie typische Begleitmerkmale.", answer: "Leicht: GCS 13–15, Bewusstlosigkeit unter 15 Minuten. Mittelschwer: GCS 9–12, Bewusstlosigkeit über 15 Minuten und mögliche organische Schädigung. Schwer: GCS unter 9 mit tiefer, länger anhaltender Bewusstlosigkeit und schwerer Kontusion/Druckschädigung." },
  { id: "sht-card-06", area: "Hirndruck", question: "Welche Befunde bilden die Cushing-Reaktion und weshalb ist sie gefährlich?", answer: "Arterielle Hypertonie, Bradykardie beziehungsweise bradykarder Druckpuls und pathologische Atmung wie Cheyne-Stokes oder Biot. Sie weist auf fortgeschrittenen Hirndruck mit drohender Einklemmung hin." },
  { id: "sht-card-07", area: "Symptome", question: "Welche Befundkonstellation stützt präklinisch ein SHT mit möglicher intrakranieller Raumforderung?", answer: "Passender Mechanismus, Bewusstseinsänderung oder fallende GCS, Amnesie, Kopfschmerz, Erbrechen, Pupillendifferenz, fokale Ausfälle oder Krampfanfall sowie äußere Zeichen wie Brillenhämatom, Stufe oder Blut/klare Flüssigkeit aus Nase oder Ohr." },
  { id: "sht-card-08", area: "Erstmaßnahmen", question: "Strukturieren Sie die ersten Maßnahmen beim kritischen SHT.", answer: "STUVW und cABCDE, HWS manuell stabilisieren, Blutung kontrollieren, Oxygenierung und Atemweg sichern, Monitoring/BZ, kritische Einordnung, NEF früh, achsengerechte Rettung, zeitkritischer Transport und wiederholte GCS-, Pupillen- und Vitalwertkontrolle." },
  { id: "sht-card-09", area: "Beatmung", question: "Wann kommt eine milde Hyperventilation infrage und warum ist eine routinemäßige Hyperventilation problematisch?", answer: "Nur vorübergehend bei Zeichen einer drohenden Einklemmung. Unnötige Hypokapnie führt zur zerebralen Vasokonstriktion und kann die Hirnperfusion verschlechtern." },
  { id: "sht-card-10", area: "Trauma-VFA", question: "Welche Zeit- und Kreislaufziele sind beim führenden SHT besonders wichtig?", answer: "Load, go and treat; präklinische Gesamtzeit einschließlich Anfahrt und Transport unter 60 Minuten. Beim führenden oder isolierten SHT RRsys mindestens 90 mmHg, um einen zusätzlichen hypotonen Sekundärschaden zu vermeiden." },
  { id: "sht-card-11", area: "Analgesie", question: "Nennen Sie die drei verlangten Medikamentenverdünnungen beziehungsweise Konzentrationen für die intravenöse Anwendung.", answer: "Morphin 10 mg/1 ml plus 9 ml NaCl: 1 mg/ml. Esketamin 50 mg/2 ml plus 8 ml NaCl: 5 mg/ml. Midazolam 5 mg/5 ml unverdünnt: 1 mg/ml." },
  { id: "sht-card-12", area: "Entscheidungsfindung", question: "Warum müssen neurologischer Ausgangsbefund und Verlauf vor und nach Analgosedierung exakt dokumentiert werden?", answer: "Analgetika und Sedativa können Vigilanz, Atmung und neurologischen Befund verändern. Nur mit dokumentiertem Ausgangsbefund, Zeitpunkt, Dosis, Wirkung und serieller Reevaluation lassen sich Traumaentwicklung und Medikamenteneffekt beurteilen." },
  { id: "sht-card-13", area: "Schädelbasis", question: "Was ist das Battle-Zeichen und wie ordnen Sie es ein?", answer: "Eine retroaurikuläre beziehungsweise über dem Mastoid liegende Ekchymose nach Kopftrauma. Sie ist ein Hinweis auf eine mögliche Schädelbasisfraktur, besonders im Bereich der mittleren Schädelgrube, und kann zeitverzögert auftreten. Weitere Hinweise sind Brillenhämatom, Hämatotympanon sowie klare oder blutige Flüssigkeit aus Nase oder Ohr; das Fehlen dieser Zeichen schließt eine Fraktur nicht aus." },
];

const hypoglykaemieFlashcards: TrainingFlashcard[] = [
  { id: "hypo-card-01", area: "Definition", question: "Nennen Sie die Blutzucker-Richtwerte dieser Unterlage und ordnen Sie deren klinische Bedeutung ein.", answer: "Unter 50 mg/dl beziehungsweise etwa 2,8 mmol/l gilt als Hypoglykämie-Richtwert. Begleitsymptome können bereits bei 60–80 mg/dl auftreten; Messwert, Klinik und Verlauf müssen gemeinsam beurteilt werden." },
  { id: "hypo-card-02", area: "Anatomie", question: "Erklären Sie exokrine und endokrine Funktion des Pankreas und nennen Sie die drei Inselzelltypen.", answer: "Exokrin: Pankreassaft mit Verdauungsenzymen über den Ausführungsgang ins Duodenum. Endokrin: β-Zellen bilden Insulin, α-Zellen Glukagon und δ-Zellen Somatostatin; die Hormone gelangen direkt ins Blut." },
  { id: "hypo-card-03", area: "Physiologie", question: "Stellen Sie die gegensätzliche Wirkung von Insulin und Glukagon auf den Blutzucker dar.", answer: "Insulin ermöglicht die Glukoseaufnahme in Zielzellen und ihre Nutzung zur ATP-Gewinnung. Glukagon fördert in der Leber die Umwandlung von Glykogen zu Glukose und erhöht dadurch den Blutzucker." },
  { id: "hypo-card-04", area: "Pathophysiologie", question: "Leiten Sie die neurologische Gefahrenkette einer anhaltenden Hypoglykämie her.", answer: "Zerebraler Glukosemangel → rasche Entleerung verfügbarer Energiespeicher → neuronale Funktionsstörung → Verlust von Schutzreflexen, Krampfanfall und Bewusstlosigkeit → mögliche Nervenzellschädigung." },
  { id: "hypo-card-05", area: "Ursachen", question: "Welche Konstellationen führen bei einem behandelten Diabetes besonders häufig zur Hypoglykämie?", answer: "Missverhältnis aus blutzuckersenkender Medikation, Nahrungsaufnahme und Verbrauch: zu hohe Dosis, ausgelassene Mahlzeit, ungewohnte Belastung, Alkohol, Gastroenteritis, Pumpendefekt, Interaktion oder absichtliche Fehlanwendung." },
  { id: "hypo-card-06", area: "Symptome", question: "Trennen Sie autonome von neuroglykopenischen Zeichen und nennen Sie jeweils vier Beispiele.", answer: "Autonom: Heißhunger, Schwitzen, Zittern, Blässe, Unruhe, Tachykardie. Neuroglykopenisch: Schwindel, Kopfschmerz, Sehstörung, Verwirrtheit, Sprachstörung, fokales Defizit, Krampfanfall, Bewusstlosigkeit." },
  { id: "hypo-card-07", area: "Gefahren", question: "Welche unmittelbaren Gefahren entstehen durch Hypoglykämie und durch die intravenöse Glukosegabe?", answer: "Hypoglykämie: Krampf, Aspiration, Trauma, Koma, Hypothermie, Rhythmusstörung und Kreislaufstillstand. Glukose: Venenreizung, Hyperglykämie, möglicher Kaliumabfall und bei Paravasat Gewebsnekrose." },
  { id: "hypo-card-08", area: "Erstmaßnahmen", question: "Strukturieren Sie die ersten Maßnahmen bis zur Entscheidung über den Applikationsweg.", answer: "Eigenschutz, cABCDE, kritische Einordnung, frühe kapilläre BZ-Messung, Monitoring, Lagerung, Wärme, Sauerstoff nach Bedarf, Absaugbereitschaft und SAMPLERS. Dann Wachheit, Kooperation, Schutzreflexe und sicheren Gefäßzugang beurteilen." },
  { id: "hypo-card-09", area: "Anamnese", question: "Welche hypoglykämiespezifischen Punkte müssen innerhalb von SAMPLERS geklärt werden?", answer: "Diabetestyp, frühere Hypoglykämien, Insulin oder orale Antidiabetika mit Dosis und Zeitpunkt, Pumpe, letzte Mahlzeit, Alkohol, Belastung, Erbrechen/Diarrhö, Therapieänderung, Nieren-/Lebererkrankung, Infekt und mögliche Fehlanwendung." },
  { id: "hypo-card-10", area: "Differenzialdiagnosen", question: "Wie gehen Sie bei fokalem Defizit und bestätigter Hypoglykämie diagnostisch vor?", answer: "Hypoglykämie sofort behandeln, danach BZ und Neurologie reevaluierten. Persistiert das Defizit oder erklärt die klinische Reaktion den Befund nicht, werden Schlaganfall und weitere Differenzialdiagnosen parallel weiterverfolgt." },
  { id: "hypo-card-11", area: "VFA", question: "Stellen Sie den VFA-Entscheidungsweg für Erwachsene beziehungsweise Kinder über 50 kg dar.", answer: "Wach und kooperativ: 100 ml Glukose 20 % oder Substitution per os, insgesamt 20 g. Nicht wach: 100 ml Glukose 20 % langsam intravenös über sicheren Zugang. Kapilläre Kontrolle; bei fehlender Besserung einmalige Wiederholung i.v. und Suche nach anderen Ursachen." },
  { id: "hypo-card-12", area: "Verlauf", question: "Warum endet die Versorgung nicht mit einem normalisierten Einzelwert?", answer: "Glukose wirkt kurz; der Blutzucker kann erneut abfallen. Ursache, klinische Besserung, wiederholte kapilläre Werte, EKG, sichere Transportfähigkeit, Überwachung und vollständige Dokumentation bleiben entscheidend." },
  { id: "hypo-card-13", area: "Gegenregulation", question: "Wie reagiert ein gesunder Körper auf fallenden Blutzucker, und weshalb kann dieser Schutz versagen?", answer: "Zuerst sinkt die Insulinfreisetzung; anschließend erhöhen vor allem Glukagon und Adrenalin die hepatische Glykogenolyse und Glukoneogenese. Injiziertes Insulin lässt sich nicht abschalten, Sulfonylharnstoffe können die Insulinfreisetzung länger steigern, und bei wiederholten Hypoglykämien kann die Adrenalinwarnreaktion abgeschwächt sein." },
];

const hodentorsionFlashcards: TrainingFlashcard[] = [
  { id: "hoden-card-01", area: "Definition", question: "Definieren Sie die Hodentorsion und begründen Sie ihre Zeitkritik.", answer: "Hoden und Samenstrang drehen sich teilweise oder vollständig um die eigene Achse. Zuerst wird der venöse Abfluss, anschließend die arterielle Versorgung beeinträchtigt; ohne rasche operative Versorgung drohen Ischämie, Nekrose und Hodenverlust." },
  { id: "hoden-card-02", area: "Anatomie", question: "Welche Strukturen des Samenstrangs erklären die Folgen einer Torsion?", answer: "Der Samenstrang führt Samenleiter, Arterien, venösen Plexus und Nerven. Seine Rotation behindert zunächst den venösen Rückstrom und später den arteriellen Zufluss zum Hoden." },
  { id: "hoden-card-03", area: "Pathophysiologie", question: "Leiten Sie die Schädigungskaskade vollständig her.", answer: "Rotation → venöse Abflussbehinderung → Stauung und Schwellung → steigender Gewebedruck und eingeschränkter arterieller Zufluss → Ischämie → irreversible Nekrose." },
  { id: "hoden-card-04", area: "Risikokonstellation", question: "Welche Auslöser und Altersgruppen sind typisch?", answer: "Häufig idiopathisch im Schlaf, außerdem bei Sport, äußeren Reizen mit Cremasterkontraktion, Trauma oder erotischer Aktivität. Besonders betroffen sind Säuglinge sowie Jugendliche und junge Erwachsene; erhöhte Hodenbeweglichkeit begünstigt die Torsion." },
  { id: "hoden-card-05", area: "Symptome", question: "Welche Konstellation stützt die Arbeitsdiagnose Hodentorsion?", answer: "Plötzlicher starker einseitiger Hoden-, Leisten- oder Unterbauchschmerz, Schwellung und Druckschmerz, Hochstand, vegetative Zeichen sowie möglicher Seitenunterschied. Ger-, Brunzel- und Prehn-Zeichen können stützen, aber keines schließt allein sicher aus." },
  { id: "hoden-card-06", area: "Zeitfenster", question: "Welche Bedeutung hat das 4–6-Stunden-Fenster?", answer: "Mit zunehmender Ischämiedauer sinkt die Rettungswahrscheinlichkeit des Hodens erheblich. Verdacht, Analgesie und Transport werden deshalb parallel bearbeitet; Diagnostik darf die operative Versorgung nicht verzögern." },
  { id: "hoden-card-07", area: "Anamnese", question: "Welche spezifischen Angaben erheben Sie in OPQRST und SAMPLERS?", answer: "Exakter Beginn und Verlauf, Seite und Ausstrahlung, Stärke und Charakter, vorherige Episoden, Beginn im Schlaf, Sport oder Trauma, urologische Vorgeschichte/Operationen, Einzelhoden, Medikamente und letzte Nahrungsaufnahme." },
  { id: "hoden-card-08", area: "Diagnostik", question: "Was kann die Duplexsonografie zeigen und weshalb darf sie nicht falsch beruhigen?", answer: "Im Seitenvergleich können fehlende oder verminderte Perfusion und das Whirlpool-Zeichen sichtbar sein. Bei früher oder partieller Torsion kann arterielle Restperfusion bestehen; die Untersuchung darf bei hohem Verdacht die Operation nicht verzögern." },
  { id: "hoden-card-09", area: "Differenzialdiagnosen", question: "Nennen und gewichten Sie wichtige Differenzialdiagnosen des akuten Skrotums.", answer: "Hydatidentorsion, Epididymitis, Orchitis und Trauma; bei Unterbauch-/Leistenschmerz außerdem akutes Abdomen und Nierenkolik. Bei klinischem Torsionsverdacht bleibt die zeitkritische urologische Vorstellung vorrangig." },
  { id: "hoden-card-10", area: "Präklinik", question: "Strukturieren Sie die präklinische Versorgung bis zur Übergabe.", answer: "cABCDE, diskrete schonende Untersuchung im Seitenvergleich, NRS/OPQRST und SAMPLERS, Monitoring, Zugang und Analgesie nach VFA, Antiemese bei Bedarf, nüchtern belassen, früh urologisch voranmelden und ohne vermeidbare Verzögerung transportieren." },
  { id: "hoden-card-11", area: "VFA", question: "Welche Analgesiepfade zeigt VFA 35 bei traumatisch bedingtem starken Schmerz?", answer: "Nach cABCDE, Leitalgorithmen und OPQRST führt der traumatische Schmerzpfad – entsprechend der Vorgabe des zuständigen ÄLRD – zu Morphin nach VFA 38 oder Esketamin nach VFA 36. Überwachung und Transport werden fortgeführt." },
  { id: "hoden-card-12", area: "Esketamin", question: "Welche Sicherheitsmaßnahmen und Verlaufskontrollen verlangt die Esketamin-VFA?", answer: "Angepasste Sauerstoffgabe mit Ziel SpO₂ über 90 %, Beatmungsbereitschaft, EKG und Blutdruck, langsame intravenöse Gabe, dokumentierte NRS-Kontrollen nach fünf und zehn Minuten sowie kontinuierliches Monitoring und Transport." },
];

function shuffledFlashcards(sourceCards: TrainingFlashcard[], previous: TrainingFlashcard[] = []) {
  const next = [...sourceCards];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }
  if (previous.length === next.length && previous.every((card, index) => card.id === next[index].id)) next.push(next.shift()!);
  return next;
}

function StudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Wie möchtest du dich prüfen?</h2><p>Beide Trainingsformen prüfen das gesamte Schlaganfallkapitel und speichern die Ergebnisse in derselben Lernstatistik.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere richtige Aussagen pro Aufgabe – mit zunehmend anspruchsvollen Fall- und VFA-Entscheidungen auf Staatsexamensniveau.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>12</span><div><small>Gesammelte Gebiete</small><h3>Karteikarten-Prüfung</h3><p>Freie Antworten zu Anatomie, Pathophysiologie, Diagnostik, Maßnahmen und Gefahren.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={apoplexMultipleChoiceQuestions} condition="Schlaganfall" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={collectedFlashcards} condition="Schlaganfall" onProgressChange={onProgressChange} />}</>}</section>;
}

function AcsStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>ACS-Wissen auf Prüfungsniveau testen</h2><p>Die Aufgaben prüfen EKG, Pathophysiologie, Differenzialdiagnosen und die Thüringer VFA 12 bis 14.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{acsMultipleChoiceQuestions.length} Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Anspruchsvolle Falllogik zu EKG, Pathophysiologie, Differenzialdiagnosen und Thüringer VFA.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{acsFlashcards.length}</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Freies Herleiten von Koronaranatomie, Ischämiekaskade, Diagnostik und Versorgung.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={acsMultipleChoiceQuestions} condition="Akutes Koronarsyndrom" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={acsFlashcards} condition="Akutes Koronarsyndrom" onProgressChange={onProgressChange} />}</>}</section>;
}

function AnginaPectorisStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Angina pectoris auf Staatsexamensniveau</h2><p>Die Aufgaben verlangen eine sichere Trennung von stabiler und instabiler Angina sowie begründete Entscheidungen nach den Thüringer VFA 12 bis 14.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{anginaPectorisQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unterschiedliche richtige Aussagen, ähnliche Distraktoren und anspruchsvolle Fallentscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{anginaPectorisFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Koronarphysiologie, Instabilitätskriterien, Differenzialdiagnosen und Nitro-VFA frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={anginaPectorisQuestions} condition="Angina pectoris" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={anginaPectorisFlashcards} condition="Angina pectoris" onProgressChange={onProgressChange} />}</>}</section>;
}

function MyokardinfarktStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Myokardinfarkt auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Koronaranatomie, Ischämiekaskade, EKG, gefährliche Differenzialdiagnosen und die Thüringer VFA 12 bis 14.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{myokardinfarktQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere voneinander unabhängige richtige Aussagen, enge Distraktoren und anspruchsvolle Fallentscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{myokardinfarktFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Pathophysiologie, EKG-Lokalisation, Pharmakologie und Reperfusionsstrategie frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={myokardinfarktQuestions} condition="Myokardinfarkt" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={myokardinfarktFlashcards} condition="Myokardinfarkt" onProgressChange={onProgressChange} />}</>}</section>;
}

function OpiatintoxikationStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Opiatintoxikation auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Neuroanatomie, Atemphysiologie, Differenzialdiagnostik, Naloxon und die Thüringer VFA 40.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{opiatintoxikationQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unabhängige richtige Aussagen, enge Distraktoren und anspruchsvolle VFA-Entscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{opiatintoxikationFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Rezeptorwirkung, Atemdepression, Antidotgrenzen und Spritzenzubereitung frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={opiatintoxikationQuestions} condition="Opiatintoxikation" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={opiatintoxikationFlashcards} condition="Opiatintoxikation" onProgressChange={onProgressChange} />}</>}</section>;
}

function AlkoholintoxikationStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Alkoholintoxikation auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Leberstoffwechsel, Neurophysiologie, Gefahren, Differenzialdiagnostik und das eskalierende Atemwegsmanagement.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{alkoholintoxikationQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unabhängige richtige Aussagen, enge Distraktoren und anspruchsvolle Fallentscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{alkoholintoxikationFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Stoffwechsel, Hirnwirkung, Red Flags, Differenzialdiagnosen und Atemwegsentscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={alkoholintoxikationQuestions} condition="Alkoholintoxikation" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={alkoholintoxikationFlashcards} condition="Alkoholintoxikation" onProgressChange={onProgressChange} />}</>}</section>;
}

function InstabileBradykardieStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Instabile Bradykardie auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Erregungsleitung, AV-Block-Diagnostik, Na⁺/K⁺-ATPase, Instabilitätszeichen, VFA 19 und Schrittmachertherapie.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{instabileBradykardieQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>EKG-Muster sicher unterscheiden, Risiken bewerten und die VFA-Schritte korrekt priorisieren.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{instabileBradykardieFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Erregungsleitung, Blockbilder, Medikamente, Zubereitung und Pacing frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={instabileBradykardieQuestions} condition="Instabile Bradykardie" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={instabileBradykardieFlashcards} condition="Instabile Bradykardie" onProgressChange={onProgressChange} />}</>}</section>;
}

function HerzrhythmusstoerungenStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Herzrhythmusstörungen auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Herzanatomie, Reizleitung, getrennte Brady- und Tachykardie-Pathophysiologie, EKG-Systematik sowie Thüringer VFA 19 und 20.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{herzrhythmusstoerungenQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unabhängige richtige Aussagen, enge EKG-Distraktoren und anspruchsvolle Fallentscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{herzrhythmusstoerungenFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Rhythmusmechanismen, EKG, Instabilität, Medikamente und VFA-Abläufe frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={herzrhythmusstoerungenQuestions} condition="Herzrhythmusstörungen" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={herzrhythmusstoerungenFlashcards} condition="Herzrhythmusstörungen" onProgressChange={onProgressChange} />}</>}</section>;
}

function HerzbeuteltamponadeStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Herzbeuteltamponade auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Perikardanatomie, obstruktiven Schock, Beck-Trias, POCUS, Beatmungsrisiko, Differenzialdiagnosen und zeitkritische Versorgung.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{herzbeuteltamponadeQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unabhängige richtige Aussagen, enge Distraktoren und anspruchsvolle präklinische Entscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{herzbeuteltamponadeFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Pathophysiologie, Diagnostik, Schockmechanik und Versorgung frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={herzbeuteltamponadeQuestions} condition="Herzbeuteltamponade" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={herzbeuteltamponadeFlashcards} condition="Herzbeuteltamponade" onProgressChange={onProgressChange} />}</>}</section>;
}

function ElektrounfallStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Elektrounfall auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Einsatzsicherheit, Elektrizitätslehre, kardiale und neurologische Folgen, Tiefenschäden, Blitzbesonderheiten und Thüringer VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{elektrounfallQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unabhängige richtige Aussagen, enge Distraktoren und fallbasierte Risikoentscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{elektrounfallFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Eigenschutz, Stromwirkung, Diagnostik, Komplikationen und Transportentscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={elektrounfallQuestions} condition="Elektrounfall" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={elektrounfallFlashcards} condition="Elektrounfall" onProgressChange={onProgressChange} />}</>}</section>;
}

function AkutesAbdomenStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Akutes Abdomen auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Schmerzphysiologie, gefährliche Differenzialdiagnosen, Red Flags, Metamizol, Butylscopolamin und die Thüringer VFA 39.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{akutesAbdomenQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere voneinander unabhängige richtige Aussagen, enge Distraktoren und fallbasierte Entscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{akutesAbdomenFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Anatomie, Pathophysiologie, Red Flags, Arzneimittel und Zubereitung frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={akutesAbdomenQuestions} condition="Akutes Abdomen" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={akutesAbdomenFlashcards} condition="Akutes Abdomen" onProgressChange={onProgressChange} />}</>}</section>;
}

function PankreatitisStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Akute Pankreatitis auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Pankreasanatomie, Enzymaktivierung, systemische Komplikationen, Differenzialdiagnosen und die Thüringer Schmerz-VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{pankreatitisQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte Mehrfachauswahl mit eng unterscheidbaren Aussagen aus Anatomie, Pathophysiologie und Versorgung.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{pankreatitisFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Zusammenhänge, Red Flags, Differenzialdiagnosen und VFA-Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={pankreatitisQuestions} condition="Akute Pankreatitis" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={pankreatitisFlashcards} condition="Akute Pankreatitis" onProgressChange={onProgressChange} />}</>}</section>;
}

function UlkusblutungStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Ulkusblutung auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Magenwand, Schleimhautschutz, Blutungszeichen, Schock, Differenzialdiagnosen und die kritische Einordnung von Tranexamsäure.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{ulkusblutungQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte Mehrfachauswahl mit eng unterscheidbaren Aussagen zu Pathophysiologie, Gefahren und Versorgung.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{ulkusblutungFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Anatomie, Blutungsbeurteilung, Schock, Differenzialdiagnosen und Therapiegrenzen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={ulkusblutungQuestions} condition="Ulkusblutung" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={ulkusblutungFlashcards} condition="Ulkusblutung" onProgressChange={onProgressChange} />}</>}</section>;
}

function SchussverletzungStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Schussverletzungen auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Wundballistik, Gefäßanatomie, Blutungskontrolle, cABCDE, Entlastungspunktion, Analgesie und taktisch sichere Entscheidungen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{schussverletzungQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte Mehrfachauswahl mit eng unterscheidbaren Aussagen und typischen Prüfungsfallen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{schussverletzungFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Pathophysiologie, Stop-the-Bleed, Thoraxentlastung und Transportentscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={schussverletzungQuestions} condition="Schussverletzungen" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={schussverletzungFlashcards} condition="Schussverletzungen" onProgressChange={onProgressChange} />}</>}</section>;
}

function StichverletzungStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Stichverletzungen auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Thorax- und Abdomenanatomie, Eigenschutz, regionale Gefahren, Blutungskontrolle, Schock, TXA, Analgesie und Thüringer VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{stichverletzungQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte Mehrfachauswahl mit unabhängigen richtigen Aussagen, engen Distraktoren und typischen Prüfungsfallen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{stichverletzungFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Wundbeurteilung, regionale Anatomie, cABCDE, Schock und VFA-Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={stichverletzungQuestions} condition="Stichverletzungen" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={stichverletzungFlashcards} condition="Stichverletzungen" onProgressChange={onProgressChange} />}</>}</section>;
}

function AmputationsverletzungStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Amputationsverletzungen auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Gefäß- und Schockphysiologie, Tourniquet, letale Trias, Amputatversorgung, RTH-Entscheidung, Analgesie und Thüringer VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{amputationsverletzungQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte Mehrfachauswahl mit unabhängigen richtigen Aussagen und typischen Prüfungsfallen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{amputationsverletzungFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Blutungskontrolle, Verpackung, Transport und Medikamentenpfade frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={amputationsverletzungQuestions} condition="Amputationsverletzung" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={amputationsverletzungFlashcards} condition="Amputationsverletzung" onProgressChange={onProgressChange} />}</>}</section>;
}

function ExplosionsverletzungStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Explosionsverletzungen auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Druckwellenphysik, Verletzungsmechanismen, Blast Lung, MANV, cABCDE, Verbrennung und die Thüringer VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{explosionsverletzungQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte Mehrfachauswahl mit unabhängigen richtigen Aussagen und typischen Prüfungsfallen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{explosionsverletzungFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Mechanismen, Pathophysiologie, MANV, Zielklinik und VFA-Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={explosionsverletzungQuestions} condition="Explosionsverletzungen" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={explosionsverletzungFlashcards} condition="Explosionsverletzungen" onProgressChange={onProgressChange} />}</>}</section>;
}

function VenenthromboseStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Venenthrombose auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Gefäßanatomie, Virchow-Trias, Embolieweg, Differenzialdiagnosen und rettungsdienstliche Entscheidungen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{venenthromboseQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unabhängige richtige Aussagen mit besonders anspruchsvollen Anatomie- und Fallfragen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{venenthromboseFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Gefäßwand, Rückstrommechanismen, Pathophysiologie und Emboliegefahr frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={venenthromboseQuestions} condition="Venenthrombose" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={venenthromboseFlashcards} condition="Venenthrombose" onProgressChange={onProgressChange} />}</>}</section>;
}

function PavkStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>pAVK auf Staatsexamensniveau</h2><p>Die Aufgaben verbinden Gefäßanatomie, Atherosklerose, Fontaine-Stadien, 6 P, Reperfusion und zeitkritische rettungsdienstliche Entscheidungen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{pavkQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Chronische pAVK und akute Extremitätenischämie in anspruchsvollen Fällen sicher unterscheiden.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{pavkFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Anatomie, Pathophysiologie, Befunde und präklinische Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={pavkQuestions} condition="Periphere arterielle Verschlusskrankheit" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={pavkFlashcards} condition="Periphere arterielle Verschlusskrankheit" onProgressChange={onProgressChange} />}</>}</section>;
}

function LaeStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>LAE-Wissen auf Prüfungsniveau testen</h2><p>Die Aufgaben prüfen Pathophysiologie, Diagnostik, Maßnahmen und die Grenzen der Thüringer VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Anspruchsvolle Mehrfachauswahl mit plausiblen Antworten und steigender Schwierigkeit.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>12</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Freies Herleiten von Pathophysiologie, Diagnostik, Maßnahmen und VFA-Grenzen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={laeMultipleChoiceQuestions} condition="Lungenarterienembolie" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={laeFlashcards} condition="Lungenarterienembolie" onProgressChange={onProgressChange} />}</>}</section>;
}

function ShtStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>SHT-Wissen auf Prüfungsniveau testen</h2><p>Die Aufgaben verbinden Neuroanatomie, Hirndruck, Traumaversorgung, Analgesie und die Thüringer VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Anspruchsvolle Mehrfachauswahl mit plausiblen Antworten und steigender Schwierigkeit.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>12</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Freies Herleiten von Schädigungskaskade, Diagnostik, Maßnahmen und Medikamentenvorbereitung.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={shtMultipleChoiceQuestions} condition="Schädel-Hirn-Trauma" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={shtFlashcards} condition="Schädel-Hirn-Trauma" onProgressChange={onProgressChange} />}</>}</section>;
}

function WirbelsaeulentraumaStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Wirbelsäulentrauma auf Prüfungsniveau</h2><p>Fallentscheidungen, neurologische Befunde, Rettung und Dosierungsrechnungen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unterschiedliche richtige Aussagen und plausible Distraktoren.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>14</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Zusammenhänge und Entscheidungen frei begründen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={wirbelsaeulentraumaQuestions} condition="Wirbelsäulentrauma" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={wirbelsaeulentraumaFlashcards} condition="Wirbelsäulentrauma" onProgressChange={onProgressChange} />}</>}</section>;
}

function ThoraxtraumaStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Thoraxtrauma auf Prüfungsniveau testen</h2><p>Die Aufgaben verbinden Pleura- und Thoraxanatomie, Verletzungsmuster, Schockformen, Entlastungspunktion und Analgesie.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unterschiedliche richtige Aussagen pro Aufgabe mit anspruchsvollen Fall- und VFA-Entscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>12</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Anatomie, Pathophysiologie, Diagnostik, Entlastung und Schmerztherapie frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={thoraxtraumaQuestions} condition="Thoraxtrauma" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={thoraxtraumaFlashcards} condition="Thoraxtrauma" onProgressChange={onProgressChange} />}</>}</section>;
}

function ExtremitaetentraumaStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Extremitätentrauma auf Prüfungsniveau</h2><p>Anatomie, pDMS, Blutung, Kompartmentsyndrom, Schienung und Thüringer Schmerz-VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 anspruchsvolle Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallentscheidungen mit mehreren inhaltlich unterschiedlichen richtigen Antworten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>13</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Versorgung, Risiken und VFA-Entscheidungen frei erklären.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={extremitaetentraumaQuestions} condition="Extremitätentrauma" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={extremitaetentraumaFlashcards} condition="Extremitätentrauma" onProgressChange={onProgressChange} />}</>}</section>;
}

function HypertensiverNotfallStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Hypertensiver Notfall auf Prüfungsniveau</h2><p>Grenzwerte, Organschäden, RAAS, VFA-Abzweigungen und Medikamentenzubereitung in Fällen entscheiden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{hypertensiverNotfallQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unterschiedliche richtige Antworten je Frage; die Fälle verlangen eine begründete Entscheidung.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{hypertensiverNotfallFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Physiologie, Differenzialdiagnosen und VFA-Schritte frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={hypertensiverNotfallQuestions} condition="Hypertensiver Notfall" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={hypertensiverNotfallFlashcards} condition="Hypertensiver Notfall" onProgressChange={onProgressChange} />}</>}</section>;
}

function VorhofflimmernStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Vorhofflimmern auf Prüfungsniveau</h2><p>EKG, Hämodynamik, Embolierisiko und Thüringer VFA 20 anhand von Fällen entscheiden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{vorhofflimmernQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unterschiedliche richtige Aussagen je Frage; die Fälle verlangen Priorisierung.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{vorhofflimmernFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Rhythmus, Anatomie und VFA-Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={vorhofflimmernQuestions} condition="Vorhofflimmern" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={vorhofflimmernFlashcards} condition="Vorhofflimmern" onProgressChange={onProgressChange} />}</>}</section>;
}

function KrampfanfallKindStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Kindlicher Krampfanfall auf Prüfungsniveau</h2><p>Fieberkrampf, Differenzialdiagnosen, Gewichtstabelle und Thüringer VFA 30 sicher unterscheiden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{krampfanfallKindQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallentscheidungen mit mehreren inhaltlich verschiedenen richtigen Antworten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{krampfanfallKindFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Entscheidungen und Dosierungen frei begründen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={krampfanfallKindQuestions} condition="Krampfanfall Kind" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={krampfanfallKindFlashcards} condition="Krampfanfall Kind" onProgressChange={onProgressChange} />}</>}</section>;
}

function KrampfanfallStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Krampfanfall auf Prüfungsniveau</h2><p>Anfallsverlauf, Ursachen, Atemweg und Thüringer VFA 29 sicher entscheiden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{krampfanfallQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallentscheidungen mit mehreren unterschiedlichen richtigen Antworten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{krampfanfallFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Neurophysiologie, Differenzialdiagnosen und VFA frei begründen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={krampfanfallQuestions} condition="Krampfanfall Erwachsener" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={krampfanfallFlashcards} condition="Krampfanfall Erwachsener" onProgressChange={onProgressChange} />}</>}</section>;
}

function PseudokruppEpiglottitisStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Obere Atemwegsnotfälle auf Prüfungsniveau</h2><p>Pseudokrupp und Epiglottitis in Fallbeispielen unterscheiden, Gefahren erkennen und VFA 24 sicher anwenden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{pseudokruppEpiglottitisQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich unterschiedliche richtige Antworten je Fall.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{pseudokruppEpiglottitisFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Differenzialdiagnose und VFA-Schritte frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={pseudokruppEpiglottitisQuestions} condition="Pseudokrupp vs. Epiglottitis" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={pseudokruppEpiglottitisFlashcards} condition="Pseudokrupp vs. Epiglottitis" onProgressChange={onProgressChange} />}</>}</section>;
}

function UnterkuehlungStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Unterkühlung auf Prüfungsniveau</h2><p>Kältephysiologie, Stadien, Rettung und die ERC-2025-Sonderregeln sicher entscheiden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{unterkuehlungQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallentscheidungen mit mehreren inhaltlich unterschiedlichen richtigen Antworten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{unterkuehlungFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Zusammenhänge und Maßnahmen frei begründen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={unterkuehlungQuestions} condition="Unterkühlung" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={unterkuehlungFlashcards} condition="Unterkühlung" onProgressChange={onProgressChange} />}</>}</section>;
}

function VerbrennungStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Verbrennung auf Prüfungsniveau</h2><p>Verbrennungstiefe und Fläche, Atemweg, CO-Risiko sowie Thüringer VFA 34 in Fallsituationen beurteilen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{verbrennungQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich unterschiedliche richtige Antworten je Frage.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{verbrennungFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Zusammenhänge und VFA-Entscheidungen frei erklären.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={verbrennungQuestions} condition="Verbrennung / Verbrühung" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={verbrennungFlashcards} condition="Verbrennung / Verbrühung" onProgressChange={onProgressChange} />}</>}</section>;
}

function BronchoStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Asthma vs. COPD auf Prüfungsniveau</h2><p>Obstruktion, Differenzialdiagnosen, VFA 21/06 und sichere Medikamentenzubereitung entscheiden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{bronchoQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich unterschiedliche Antworten je Fall.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{bronchoFlashcards.length}</span><div><small>Beide Krankheitsbilder</small><h3>Karteikarten-Prüfung</h3><p>Pathophysiologie, VFA und Entscheidungen frei begründen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={bronchoQuestions} condition="Asthma bronchiale vs. COPD" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={bronchoFlashcards} condition="Asthma bronchiale vs. COPD" onProgressChange={onProgressChange} />}</>}</section>;
}

function PneumonieStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Pneumonie auf Staatsexamensniveau</h2><p>Gasaustausch, Erregermuster, Aspiration, Sepsis, Differenzialdiagnosen und die bedingte Anwendung der VFA 21/06 sicher verbinden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{pneumonieQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere voneinander unabhängige richtige Aussagen, enge Distraktoren und anspruchsvolle Einsatzentscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{pneumonieFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Pathophysiologie, Red Flags, Aspiration, VFA-Grenzen und Medikamentenvorbereitung frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={pneumonieQuestions} condition="Pneumonie" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={pneumonieFlashcards} condition="Pneumonie" onProgressChange={onProgressChange} />}</>}</section>;
}

function RippenfrakturStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Rippenfraktur auf Prüfungsniveau</h2><p>Atembefund und Kreislauf zusammenführen, Entscheidungen begründen und VFA-Dosierungen berechnen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{rippenfrakturQuestions.length} Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallentscheidungen mit mehreren unterschiedlichen richtigen Antworten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{rippenfrakturFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Zusammenhänge frei erklären und Maßnahmen priorisieren.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={rippenfrakturQuestions} condition="Rippenfraktur" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={rippenfrakturFlashcards} condition="Rippenfraktur" onProgressChange={onProgressChange} />}</>}</section>;
}

function PolytraumaStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Polytrauma auf Staatsexamensniveau</h2><p>cABCDE, Schockdynamik, Beckenschlinge, Thoraxentlastung, Analgesie und Tranexamsäure in anspruchsvollen Einsatzentscheidungen verbinden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{polytraumaQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich unterschiedliche richtige Antworten mit eng abgegrenzten Distraktoren.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{polytraumaFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Prioritäten, Pathophysiologie und VFA-Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={polytraumaQuestions} condition="Polytrauma" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={polytraumaFlashcards} condition="Polytrauma" onProgressChange={onProgressChange} />}</>}</section>;
}

function SchockStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Schock auf Staatsexamensniveau</h2><p>Blut, Sauerstoffangebot, Schockformen, neurogenen Schock, Differenzialdiagnostik und Thüringer Trauma-VFA in anspruchsvollen Fällen verbinden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{schockQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere voneinander unabhängige richtige Aussagen und eng abgegrenzte Distraktoren.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{schockFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Hämodynamik, Prüfungsfallen und VFA-Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={schockQuestions} condition="Schock" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={schockFlashcards} condition="Schock" onProgressChange={onProgressChange} />}</>}</section>;
}

function BeckentraumaStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Beckentrauma auf Staatsexamensniveau</h2><p>Beckenanatomie, Blutungsdynamik, S-KIPS, Schlingenindikation, Schocktherapie, Analgesie und Tranexamsäure in anspruchsvollen Einsatzentscheidungen verbinden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{beckentraumaQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich unterschiedliche richtige Antworten mit eng abgegrenzten Distraktoren.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{beckentraumaFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Anatomie, Pathophysiologie und VFA-Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={beckentraumaQuestions} condition="Beckentrauma" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={beckentraumaFlashcards} condition="Beckentrauma" onProgressChange={onProgressChange} />}</>}</section>;
}

function BarotraumaStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Barotrauma auf Staatsexamensniveau</h2><p>Gasgesetze, Tauchphasen, pulmonale Überdehnung, Abgrenzung von Dekompressionskrankheit und arterieller Gasembolie, Druckkammer und Zusammenarbeit in anspruchsvollen Fällen verbinden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{barotraumaQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich unterschiedliche richtige Aussagen und eng abgegrenzte Distraktoren.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{barotraumaFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Physik, Pathophysiologie und Einsatzentscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={barotraumaQuestions} condition="Barotrauma" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={barotraumaFlashcards} condition="Barotrauma" onProgressChange={onProgressChange} />}</>}</section>;
}

function AnaphylaxieStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Anaphylaxie auf Staatsexamensniveau</h2><p>Immunabwehr, Histamin- und Adrenorezeptoren, Gefäßreaktion, Atemwegsgefahr sowie VFA 25/26 in anspruchsvollen Einsatzentscheidungen verbinden.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{anaphylaxieQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich unterschiedliche richtige Aussagen mit eng abgegrenzten Distraktoren.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{anaphylaxieFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Pathophysiologie, Rezeptoren und Therapieentscheidungen frei begründen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={anaphylaxieQuestions} condition="Anaphylaktischer Schock" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={anaphylaxieFlashcards} condition="Anaphylaktischer Schock" onProgressChange={onProgressChange} />}</>}</section>;
}

function LungenoedemStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>Kardiales Lungenödem auf Prüfungsniveau</h2><p>Gasaustausch, klinische Abgrenzung, CPAP/ASB und Thüringer VFA 06/15.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{lungenoedemQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich verschiedene richtige Antworten je Frage.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{lungenoedemFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Zusammenhänge und Entscheidungen frei begründen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={lungenoedemQuestions} condition="Kardiales Lungenödem" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={lungenoedemFlashcards} condition="Kardiales Lungenödem" onProgressChange={onProgressChange} />}</>}</section>;
}

function EugStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Wissen anwenden</span><h2>EUG auf Prüfungsniveau</h2><p>Anatomie, Tubentransport, innere Blutung, Differenzialdiagnosen und Thüringer VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{eugQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallentscheidungen mit mehreren inhaltlich verschiedenen richtigen Antworten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{eugFlashcards.length}</span><div><small>Alle Kapitelbereiche</small><h3>Karteikarten-Prüfung</h3><p>Zusammenhänge und Entscheidungen frei begründen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={eugQuestions} condition="EUG" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={eugFlashcards} condition="EUG" onProgressChange={onProgressChange} />}</>}</section>;
}

function AbdominaltraumaStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Abdominaltrauma auf Prüfungsniveau testen</h2><p>Die Aufgaben verbinden Anatomie, Verletzungsmechanismen, Schockbeurteilung, zeitkritische Traumaversorgung, Analgesie und Tranexamsäure.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere unterschiedliche richtige Aussagen pro Aufgabe mit anspruchsvollen Fall- und VFA-Entscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>14</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Anatomie, Pathophysiologie, Diagnostik, Versorgung und Medikamentenanwendung frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={abdominaltraumaQuestions} condition="Abdominaltrauma" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={abdominaltraumaFlashcards} condition="Abdominaltrauma" onProgressChange={onProgressChange} />}</>}</section>;
}

function GallensteinkolikStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Gallensteinkolik auf Prüfungsniveau testen</h2><p>Die Aufgaben verbinden Anatomie, Abflussstörung, Warnzeichen, Differenzialdiagnostik und die Thüringer VFA 18 und 39.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fünf eng abgegrenzte Optionen, mehrere unterschiedliche richtige Aussagen und fallbasierte VFA-Entscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>14</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Anatomie, Pathophysiologie, Diagnostik, Gefahren und Versorgung frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={gallensteinkolikQuestions} condition="Gallensteinkolik" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={gallensteinkolikFlashcards} condition="Gallensteinkolik" onProgressChange={onProgressChange} />}</>}</section>;
}

function NierensteinkolikMultipleChoiceFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Nierensteinkolik auf Prüfungsniveau testen</h2><p>Anatomie, Pathophysiologie, Warnzeichen, Differenzialdiagnostik und die Thüringer VFA 18 und 39.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere richtige Aussagen pro Aufgabe mit enger Abgrenzung und anspruchsvollen VFA-Entscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>14</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Wissen frei herleiten und mit ausführlichen Musterantworten vergleichen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={nierensteinkolikQuestions} condition="Nierensteinkolik" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={nierensteinkolikFlashcards} condition="Nierensteinkolik" onProgressChange={onProgressChange} />}</>}</section>;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function NierensteinkolikStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Nierensteinkolik auf Prüfungsniveau testen</h2><p>Anatomie, Pathophysiologie, Warnzeichen, Differenzialdiagnostik und sichere Versorgung.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice</h3><p>Vier Optionen, klare Mehrfachauswahl und nachvollziehbare Erklärungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>14</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Wissen frei herleiten und mit ausführlichen Musterantworten vergleichen.</p><b>Training auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={nierensteinkolikQuestions} condition="Nierensteinkolik" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={nierensteinkolikFlashcards} condition="Nierensteinkolik" onProgressChange={onProgressChange} />}</>}</section>;
}

function HypoglykaemieStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Hypoglykämie auf Prüfungsniveau testen</h2><p>Die Aufgaben verbinden Stoffwechsel, neurologische Differenzialdiagnostik, sichere Glukosegabe und die Thüringer VFA 27/28.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>In jeder Aufgabe können mehrere Antworten richtig sein. Auswahl und Reihenfolge werden bei jedem Start neu gemischt.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>12</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Freies Herleiten von Pankreasphysiologie, Diagnostik, Gefahren und VFA-Entscheidungen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={hypoglykaemieQuestions} condition="Hypoglykämie" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={hypoglykaemieFlashcards} condition="Hypoglykämie" onProgressChange={onProgressChange} />}</>}</section>;
}

function HodentorsionStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Hodentorsion auf Prüfungsniveau testen</h2><p>Die Aufgaben verbinden Anatomie, Zeitkritik, Differenzialdiagnostik, präklinische Entscheidungen und die Thüringer Schmerz-VFA.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere richtige Antworten pro Aufgabe mit enger Abgrenzung und zunehmend anspruchsvollen Fallentscheidungen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>12</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Freies Herleiten von Gefäßkaskade, Symptomen, Diagnostik, Maßnahmen und VFA-Zuordnung.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={hodentorsionQuestions} condition="Hodentorsion" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={hodentorsionFlashcards} condition="Hodentorsion" onProgressChange={onProgressChange} />}</>}</section>;
}

function HyperventilationStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Hyperventilation auf Prüfungsniveau testen</h2><p>Die Aufgaben verbinden Atemphysiologie, Säure-Basen-Haushalt, Red Flags, Differenzialdiagnostik und präklinische Entscheidungen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>21 Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere richtige Antworten pro Aufgabe mit engen Abgrenzungen und anspruchsvollen Fallsituationen.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>12</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Freies Herleiten von Puffersystem, Tetanie, Red Flags, Diagnostik und Entscheidungsfindung.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={hyperventilationQuestions} condition="Hyperventilationssyndrom" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={hyperventilationFlashcards} condition="Hyperventilationssyndrom" onProgressChange={onProgressChange} />}</>}</section>;
}

function GeburtStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Geburt und Neugeborenenversorgung prüfen</h2><p>Die Aufgaben verbinden Geburtsphasen, Notfallanamnese, geburtshilfliche Gefahren, Erstversorgung und die Thüringer VFA 41 bis 43 sowie ERC 49.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{geburtQuestions.length} Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere richtige Antworten pro Aufgabe mit zeitkritischen Entscheidungen auf NotSan-Prüfungsniveau.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{geburtFlashcards.length}</span><div><small>Alle Prüfungsbereiche</small><h3>Karteikarten-Prüfung</h3><p>Freies Herleiten von Geburtsmechanik, Gefahren, Neugeborenenversorgung und VFA.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={geburtQuestions} condition="Geburt und Neugeborenenversorgung" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={geburtFlashcards} condition="Geburt und Neugeborenenversorgung" onProgressChange={onProgressChange} />}</>}</section>;
}

function RechtskundeStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale legal-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Rechtskunde auf Staatsexamensniveau prüfen</h2><p>Die Aufgaben verbinden Bundesrecht, Thüringer Landesrecht und rettungsdienstliche Fallentscheidungen. In jeder MC-Aufgabe sind mehrere Antworten richtig.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{rechtskundeQuestions.length} Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Anspruchsvolle Abgrenzungen zu Befugnis, Einwilligung, Fixierung, Schweigepflicht und Verantwortung.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{rechtskundeFlashcards.length}</span><div><small>Alle Rechtsgebiete</small><h3>Karteikarten-Prüfung</h3><p>Normen, Voraussetzungen und Entscheidungswege frei und präzise herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={rechtskundeQuestions} condition="Rechtskunde Thüringen" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={rechtskundeFlashcards} condition="Rechtskunde Thüringen" onProgressChange={onProgressChange} />}</>}</section>;
}

function KommunikationStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale communication-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Kommunikation auf Abschlussprüfungsniveau anwenden</h2><p>Die Aufgaben verbinden Modelle mit Patientengespräch, Deeskalation, Teamführung und Übergabe. In jeder MC-Aufgabe können mehrere inhaltlich unterschiedliche Antworten richtig sein.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{kommunikationQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte Entscheidungen mit eng abgegrenzten, plausiblen Antwortmöglichkeiten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{kommunikationFlashcards.length}</span><div><small>Modelle und Einsatzpraxis</small><h3>Karteikarten-Prüfung</h3><p>Quizlet-Themen fachlich korrigiert, erweitert und als freie Prüfungsantwort trainierbar.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={kommunikationQuestions} condition="Kommunikation & Interaktion" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={kommunikationFlashcards} condition="Kommunikation & Interaktion" onProgressChange={onProgressChange} />}</>}</section>;
}

function OrganisationStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale organisation-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Organisation &amp; Einsatztaktik auf Staatsexamensniveau</h2><p>Die Aufgaben prüfen Lageführung, Gefahrenerkennung, MANV-Strukturen, Sichtung und organisationsübergreifende Entscheidungen. In jeder MC-Aufgabe können mehrere inhaltlich unterschiedliche Antworten richtig sein.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{organisationQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte taktische Entscheidungen mit eng abgegrenzten Antwortmöglichkeiten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{organisationFlashcards.length}</span><div><small>Thüringer Rettungsdienst und Einsatzführung</small><h3>Karteikarten-Prüfung</h3><p>Definitionen, Strukturen und Entscheidungswege frei in einer mündlichen Prüfungsantwort herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={organisationQuestions} condition="Organisation & Einsatztaktik" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={organisationFlashcards} condition="Organisation & Einsatztaktik" onProgressChange={onProgressChange} />}</>}</section>;
}

function QmStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale qm-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Qualitätsmanagement auf Staatsexamensniveau anwenden</h2><p>Die Aufgaben verbinden Qualitätsdimensionen, Prozesssteuerung, PDCA, Audit, Fehlerkultur und Dokumentation mit konkreten Situationen aus dem Rettungsdienst. In jeder MC-Aufgabe können mehrere inhaltlich unterschiedliche Antworten richtig sein.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{qmQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fallbasierte Entscheidungen mit eng abgegrenzten, plausiblen Antwortmöglichkeiten.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{qmFlashcards.length}</span><div><small>Grundlagen und Einsatzpraxis</small><h3>Karteikarten-Prüfung</h3><p>Begriffe, Modelle und Verbesserungsprozesse frei und präzise herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={qmQuestions} condition="Qualitätsmanagement" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={qmFlashcards} condition="Qualitätsmanagement" onProgressChange={onProgressChange} />}</>}</section>;
}

function TerminologyStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale terminology-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Terminologie sicher anwenden</h2><p>Die Aufgaben prüfen nicht nur Übersetzungen, sondern Abgrenzungen, Wortbildung und klinische Anwendung. In jeder MC-Aufgabe können mehrere Antworten richtig sein.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{terminologyQuestions.length} Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Fachbegriffe in anspruchsvollen, eng abgegrenzten Aufgaben anwenden.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{terminologyFlashcards.length}</span><div><small>Geprüft und bereinigt</small><h3>Karteikarten-Prüfung</h3><p>Die Inhalte des bereitgestellten Lernsets ohne Dopplungen und mit fachlichen Korrekturen.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={terminologyQuestions} condition="Terminologie" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={terminologyFlashcards} condition="Terminologie" onProgressChange={onProgressChange} />}</>}</section>;
}

function MedicalEnglishStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale terminology-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Medical English sicher anwenden</h2><p>Die Aufgaben prüfen kurze Einsatzformulierungen, Befundbegriffe, Sprachsicherheit und die strukturierte Übergabe. Mehrere Antworten können richtig sein.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{medicalEnglishQuestions.length} Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Englische Einsatzkommunikation in prüfungsnahen Situationen anwenden.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{medicalEnglishFlashcards.length}</span><div><small>Rettungsdienstliche Schlüsselbegriffe</small><h3>Karteikarten-Prüfung</h3><p>Fragen, Anweisungen, Befunde und Übergabestruktur frei formulieren.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={medicalEnglishQuestions} condition="Medical English" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={medicalEnglishFlashcards} condition="Medical English" onProgressChange={onProgressChange} />}</>}</section>;
}


function WissenschaftStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  const condition = "Wissenschaftliches Arbeiten";
  return <section className="study-finale terminology-finale">
    <div className="study-finale-heading"><span className="eyebrow">Prüfungstraining</span><h2>Wissenschaftliches Arbeiten üben</h2><p>Wiederhole die Grundlagen oder wende sie auf prüfungsnahe Fälle an. Bei den MC-Fragen können mehrere Antworten richtig sein.</p></div>
    {mode === null ? <div className="study-mode-grid">
      <button type="button" onClick={() => setMode("quiz")}><span>MC</span><div><small>{wissenschaftQuestions.length} Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Studien, Gütekriterien und evidenzbasierte Entscheidungen beurteilen.</p><b>Training auswählen →</b></div></button>
      <button type="button" onClick={() => setMode("flashcards")}><span>{wissenschaftFlashcards.length}</span><div><small>Begriffe und Merksätze</small><h3>Karteikarten-Prüfung</h3><p>Gütekriterien, PICO und die sechs Schritte frei aufsagen.</p><b>Karteikarten auswählen →</b></div></button>
    </div> : <>
      <button type="button" className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>
      {mode === "quiz" ? <MultipleChoiceQuiz questionBank={wissenschaftQuestions} condition={condition} onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={wissenschaftFlashcards} condition={condition} onProgressChange={onProgressChange} />}
    </>}
  </section>;
}

function DiagnostikStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | "paediatrics" | null>(null);
  const paediatricQuestions = diagnostikQuestions.filter((question) => /pädiatr/i.test(question.source));
  return <section className="study-finale qm-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Medizinische Diagnostik sicher anwenden</h2><p>Die Aufgaben verbinden neurologische Befunde, GCS, EKG, Zugänge, SpO₂, Kapnografie, Sauerstoff, CPAP/ASB, kontrollierte Beatmung, Arbeitsschutz, Trauma, Thoraxentlastung, Reanimationsqualität und wissenschaftliches Arbeiten mit anspruchsvollen Fallsituationen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{diagnostikQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere inhaltlich unterschiedliche Antworten können richtig sein.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("paediatrics")}><span>PÄD</span><div><small>{paediatricQuestions.length} gezielte Fragen</small><h3>Pädiatrie-Prüfungsblock</h3><p>APGAR, Dekompensation, Atemweg, Zugänge, Trauma und Medikamentensicherheit konzentriert üben.</p><b>Pädiatrie auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{diagnostikFlashcards.length}</span><div><small>27 Lernfelder</small><h3>Karteikarten-Prüfung</h3><p>Definitionen, Grenzen und klinische Entscheidungen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={diagnostikQuestions} condition="Medizinische Diagnostik" onProgressChange={onProgressChange} /> : mode === "paediatrics" ? <MultipleChoiceQuiz questionBank={paediatricQuestions} condition="Pädiatrie" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={diagnostikFlashcards} condition="Medizinische Diagnostik" onProgressChange={onProgressChange} />}</>}</section>;
}

function HygieneStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale qm-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Hygiene und Infektionsschutz sicher anwenden</h2><p>Die Aufgaben verbinden Grundbegriffe, Übertragungswege, TRBA 250, Desinfektion, Tuberkulose und Postexpositionsmaßnahmen mit präklinischen Fallsituationen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{hygieneQuestions.length} schwere Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere fachlich unterschiedliche Antworten können richtig sein.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{hygieneFlashcards.length}</span><div><small>Acht Lernfelder</small><h3>Karteikarten-Prüfung</h3><p>Definitionen, Schutzmaßnahmen und praktische Konsequenzen frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={hygieneQuestions} condition="Hygiene & Infektionsschutz" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={hygieneFlashcards} condition="Hygiene & Infektionsschutz" onProgressChange={onProgressChange} />}</>}</section>;
}

function PharmakologieStudyFinale({ onProgressChange }: { onProgressChange: (progress: QuestionProgress) => void }) {
  const [mode, setMode] = useState<"quiz" | "flashcards" | null>(null);
  return <section className="study-finale qm-finale"><div className="study-finale-heading"><span className="eyebrow">Kapitel abgeschlossen</span><h2>Pharmakologie sicher anwenden</h2><p>Die Aufgaben verbinden Pharmakokinetik, Pharmakodynamik, Gerinnung und Muskelrelaxanzien mit prüfungsnahen rettungsdienstlichen Situationen.</p></div>{mode === null ? <div className="study-mode-grid"><button onClick={() => setMode("quiz")}><span>MC</span><div><small>{pharmakologieQuestions.length} Prüfungsfragen</small><h3>Multiple-Choice-Training</h3><p>Mehrere fachlich unterschiedliche Antworten können richtig sein.</p><b>Training auswählen →</b></div></button><button onClick={() => setMode("flashcards")}><span>{pharmakologieFlashcards.length}</span><div><small>Zwölf Lernfelder</small><h3>Karteikarten-Prüfung</h3><p>Begriffe, Wirkprinzipien und sicherheitsrelevante Zusammenhänge frei herleiten.</p><b>Karteikarten auswählen →</b></div></button></div> : <><button className="change-study-mode" onClick={() => setMode(null)}>← Andere Trainingsform wählen</button>{mode === "quiz" ? <MultipleChoiceQuiz questionBank={pharmakologieQuestions} condition="Pharmakologie" onProgressChange={onProgressChange} /> : <FlashcardTraining sourceCards={pharmakologieFlashcards} condition="Pharmakologie" onProgressChange={onProgressChange} />}</>}</section>;
}

function FlashcardTraining({ sourceCards, condition, onProgressChange }: { sourceCards: TrainingFlashcard[]; condition: string; onProgressChange: (progress: QuestionProgress) => void }) {
  const [cards, setCards] = useState<TrainingFlashcard[]>(() => shuffledFlashcards(sourceCards));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [known, setKnown] = useState(0);
  const [finished, setFinished] = useState(false);
  const [lastAssessment, setLastAssessment] = useState<{ index: number; known: boolean; previous?: QuestionLearningRecord } | null>(null);
  const card = cards[index];

  const assess = (isKnown: boolean) => {
    setLastAssessment({ index, known: isKnown, previous: readQuestionProgress()[card.id] });
    onProgressChange(recordQuestionAnswer(card.id, isKnown));
    if (isKnown) setKnown((current) => current + 1);
    if (index === cards.length - 1) setFinished(true);
    else { setIndex((current) => current + 1); setRevealed(false); }
  };

  const undoAssessment = () => {
    if (!lastAssessment) return;
    const restoredCard = cards[lastAssessment.index];
    onProgressChange(restoreQuestionAnswer(restoredCard.id, lastAssessment.previous));
    setIndex(lastAssessment.index);
    setKnown((current) => lastAssessment.known ? Math.max(0, current - 1) : current);
    setFinished(false);
    setRevealed(true);
    setLastAssessment(null);
  };

  const restart = () => {
    setCards((current) => shuffledFlashcards(sourceCards, current));
    setIndex(0);
    setRevealed(false);
    setKnown(0);
    setFinished(false);
    setLastAssessment(null);
  };

  if (finished) return <section className="flashcard-training flashcard-result"><span className="eyebrow">Karteikarten abgeschlossen</span><h2>{known} von {cards.length} gewusst</h2><p>Deine Selbsteinschätzung wurde in der Lernstatistik gespeichert. „Noch üben“ setzt die betreffende Karte auf {formatProgressPercent(0)} zurück.</p><div className="flashcard-result-actions"><button className="secondary-button" onClick={undoAssessment}>Letzte Bewertung rückgängig</button><button className="primary-button" onClick={restart}>Neu starten und mischen</button></div></section>;

  return <section className="flashcard-training"><div className="flashcard-training-head"><span>Karte {index + 1} von {cards.length}</span><small>{condition} · Notfallsanitäter-Staatsexamen Thüringen</small></div><div className={`exam-flashcard ${revealed ? "revealed" : ""}`}><small>Prüfungsfrage</small><h2>{card.question}</h2>{revealed ? <div className="flashcard-answer"><small>Musterantwort aus dem Kapitel</small><p>{card.answer}</p></div> : <p>Formuliere deine Antwort zunächst vollständig, bevor du die Musterantwort aufdeckst.</p>}</div>{!revealed ? <button className="primary-button reveal-card" onClick={() => setRevealed(true)}>Musterantwort aufdecken</button> : <div className="flashcard-assessment"><button className="known" onClick={() => assess(true)}>✓ Gewusst</button><button className="practice" onClick={() => assess(false)}>↺ Noch üben</button></div>}{lastAssessment && <button className="undo-assessment" onClick={undoAssessment}>↶ Letzte Bewertung rückgängig</button>}</section>;
}

type ChoiceOption = { text: string; correct?: boolean };
type MultipleChoiceQuestion = { id: string; prompt: string; options: ChoiceOption[]; source: string; difficulty: 1 | 2 | 3; mode?: "single" | "multiple"; sourceTopic?: TrainingTopic; sourceTitle?: string; sourcePath?: string };

const acsMultipleChoiceQuestions: MultipleChoiceQuestion[] = [
  { id: "acs-sc-01", prompt: "Welche Gruppe beschreibt das akute Koronarsyndrom vollständig?", options: [{ text: "Instabile Angina pectoris, NSTEMI und STEMI", correct: true }, { text: "Stabile Angina pectoris, Perikarditis und STEMI" }, { text: "NSTEMI, Myokarditis und Aortendissektion" }, { text: "STEMI, Lungenödem und stabile Angina pectoris" }], source: "Das ACS umfasst instabile Angina pectoris, NSTEMI und STEMI.", difficulty: 1 },
  { id: "acs-sc-02", prompt: "Welche Abfolge bildet die zelluläre Ischämiekaskade am besten ab?", options: [{ text: "Koronare Minderperfusion → Sauerstoffmangel → ATP-Mangel → Pumpenversagen und Ionenverschiebung → elektrische Instabilität → Nekrose", correct: true }, { text: "Koronare Minderperfusion → ATP-Anstieg → Kalziumabfall → stabile Membran → Nekrose" }, { text: "Koronarverschluss → gesteigerte aerobe Glykolyse → Laktatabbau → Hypertrophie" }, { text: "Sauerstoffmangel → verbesserte Ionenpumpenfunktion → Rhythmusstabilisierung → Narbenbildung" }], source: "Sauerstoffmangel führt zum Ausfall der aeroben ATP-Produktion, zum Ionenpumpenversagen, zu Rhythmusstörungen und schließlich zur Nekrose.", difficulty: 1 },
  { id: "acs-sc-03", prompt: "In welche Hauptäste teilt sich die linke Koronararterie?", options: [{ text: "Ramus circumflexus und Ramus interventricularis anterior", correct: true }, { text: "Ramus marginalis dexter und Ramus interventricularis posterior" }, { text: "A. pulmonalis und Ramus circumflexus" }, { text: "Ramus interventricularis posterior und V. cardiaca magna" }], source: "Die linke Koronararterie teilt sich in RCX und RIVA.", difficulty: 1 },
  { id: "acs-sc-04", prompt: "Welche Reihenfolge der kardialen Erregungsleitung ist korrekt?", options: [{ text: "Sinusknoten → AV-Knoten → His-Bündel → Tawara-Schenkel → Purkinje-Fasern", correct: true }, { text: "AV-Knoten → Sinusknoten → Purkinje-Fasern → His-Bündel → Tawara-Schenkel" }, { text: "Sinusknoten → His-Bündel → AV-Knoten → Purkinje-Fasern → Tawara-Schenkel" }, { text: "Purkinje-Fasern → Tawara-Schenkel → His-Bündel → AV-Knoten → Sinusknoten" }], source: "Die Erregung läuft vom Sinusknoten über AV-Knoten, His-Bündel und Tawara-Schenkel zu den Purkinje-Fasern.", difficulty: 1 },
  { id: "acs-sc-05", prompt: "Welche Kombination stützt die Arbeitsdiagnose ACS am stärksten?", options: [{ text: "Retrosternales Druckgefühl mit Ausstrahlung, kalter Schweiß, Übelkeit und Dyspnoe", correct: true }, { text: "Isolierter lageabhängiger Beinschmerz ohne vegetative Symptome" }, { text: "Fieber, produktiver Husten und seit Tagen zunehmende Halsschmerzen" }, { text: "Einseitige Beinschwellung ohne Thoraxbeschwerden oder Kreislaufreaktion" }], source: "Typisch sind retrosternaler Schmerz oder Druck, Ausstrahlung, Dyspnoe, Schwitzen, Übelkeit und Angst.", difficulty: 1 },
  { id: "acs-sc-06", prompt: "Welche Aussage zur ST-Strecke trifft zu?", options: [{ text: "Sie liegt zwischen Kammerdepolarisation und Repolarisation und ist bei der ACS-Beurteilung besonders wichtig", correct: true }, { text: "Sie entspricht ausschließlich der Vorhofkontraktion" }, { text: "Sie bildet nur die AV-Überleitungszeit ab" }, { text: "Sie ist identisch mit dem QRS-Komplex" }], source: "Die ST-Strecke liegt zwischen vollständiger Kammerdepolarisation und Repolarisation.", difficulty: 1 },
  { id: "acs-sc-07", prompt: "Bei welcher Konstellation muss besonders an ein atypisch präsentiertes ACS gedacht werden?", options: [{ text: "Frau mit Diabetes, Dyspnoe, Übelkeit und Schwäche ohne ausgeprägten Thoraxschmerz", correct: true }, { text: "Junger Patient mit isoliertem Knöcheltrauma" }, { text: "Patient mit lokaler Hautrötung ohne Allgemeinsymptome" }, { text: "Patient mit kurzzeitigem Nasenbluten und normalem Allgemeinzustand" }], source: "Frauen, Menschen mit Diabetes und Niereninsuffizienz können atypische Beschwerden ohne klassischen Thoraxschmerz zeigen.", difficulty: 2 },
  { id: "acs-sc-08", prompt: "Welches Zeit- und Technikziel gilt für das 12-Kanal-EKG beim akuten Koronarsyndrom?", options: [{ text: "12-Kanal-EKG mit 50 mm/s innerhalb von zehn Minuten", correct: true }, { text: "3-Kanal-EKG mit 25 mm/s innerhalb von 30 Minuten" }, { text: "12-Kanal-EKG erst nach vollständiger Schmerzfreiheit" }, { text: "Nur Pulsoxymetrie, sofern kein Kammerflimmern vorliegt" }], source: "VFA 12 fordert ein 12-Kanal-EKG mit 50 mm/s innerhalb von zehn Minuten.", difficulty: 2 },
  { id: "acs-sc-09", prompt: "Welche Aussagen zur Beurteilung von ST-Veränderungen sind richtig?", options: [{ text: "Der J-Punkt bildet den Übergang vom QRS-Komplex zur ST-Strecke", correct: true }, { text: "ST-Veränderungen werden in anatomisch zusammengehörigen Ableitungen bewertet", correct: true }, { text: "Die exakten Hebungsgrenzen hängen unter anderem von der Ableitung ab", correct: true }, { text: "Eine einzelne pauschale Millimetergrenze gilt unverändert für alle Ableitungen" }, { text: "Eine isolierte ST-Veränderung in einer beliebigen Ableitung beweist immer einen STEMI" }], source: "J-Punkt, benachbarte Ableitungen und die jeweils gültigen Grenzwerte werden gemeinsam beurteilt; das EKG bleibt Teil des klinischen Gesamtbilds.", difficulty: 2 },
  { id: "acs-sc-10", prompt: "Ein Patient zeigt typische ACS-Beschwerden, das erste 12-Kanal-EKG ist unauffällig. Welche Schlussfolgerung ist richtig?", options: [{ text: "ACS bleibt möglich; Klinik, Verlauf, Monitoring und geeigneter Transport bleiben entscheidend", correct: true }, { text: "ACS ist sicher ausgeschlossen und der Patient kann zu Hause bleiben" }, { text: "Ohne ST-Hebung ist keine weitere kardiale Diagnostik erforderlich" }, { text: "Ein unauffälliges EKG beweist eine gastroenterologische Ursache" }], source: "NSTEMI und instabile Angina können ohne anhaltende ST-Hebung auftreten; ein Einzel-EKG schließt ACS nicht aus.", difficulty: 2 },
  { id: "acs-sc-11", prompt: "Welche Kombination enthält ausschließlich Gegenanzeigen für Glyceroltrinitrat bei akutem Thoraxschmerz?", options: [{ text: "PDE-5-Hemmer innerhalb 48 Stunden, systolischer RR unter 120 mmHg, Verdacht auf Hinterwandinfarkt", correct: true }, { text: "Tachykardie, Übelkeit und Ausstrahlung in den Kiefer" }, { text: "Systolischer RR über 120 mmHg, fehlende PDE-5-Einnahme und Vorderwandinfarkt" }, { text: "Dyspnoe, Kaltschweißigkeit und pathologische ST-Hebung" }], source: "Kontraindikationen sind PDE-5-Hemmer in den letzten 48 Stunden, RRsys < 120 mmHg und der Verdacht auf Hinterwandinfarkt.", difficulty: 2 },
  { id: "acs-sc-12", prompt: "Welche Aussage zur Sauerstoffgabe entspricht dem Thüringer ACS-Basisalgorithmus?", options: [{ text: "Sauerstoff wird zielgerichtet mit einer Ziel-SpO₂ über 90 % eingesetzt", correct: true }, { text: "Jeder ACS-Patient erhält unabhängig von der Sättigung maximalen Sauerstofffluss" }, { text: "Sauerstoff ist bei ACS grundsätzlich kontraindiziert" }, { text: "Sauerstoff wird erst nach dem Herzkatheterlabor begonnen" }], source: "VFA 12 sieht eine zielgerichtete O₂-Gabe mit Ziel-SpO₂ > 90 % vor.", difficulty: 2 },
  { id: "acs-sc-13", prompt: "Ein Patient hat anhaltenden retrosternalen Druck, ST-Hebungen in benachbarten Ableitungen und bleibt kreislaufstabil. Welche Versorgungskette ist am besten begründet?", options: [{ text: "ACS-Algorithmus fortführen, verknüpfte VFA prüfen, Herzkatheterklinik früh informieren, EKG digital übermitteln und Direktübergabe anstreben", correct: true }, { text: "Transport bis zum Troponinergebnis am Einsatzort aufschieben" }, { text: "Nur Schmerz dokumentieren und ohne Monitoring transportieren" }, { text: "ST-Hebungen ignorieren, sofern die Sättigung normal ist" }], source: "VFA 12 fordert frühe Information einer Herzkatheterklinik, digitale EKG-Übermittlung, Direktübergabe, Monitoring und Transport.", difficulty: 3 },
  { id: "acs-sc-14", prompt: "Ein Patient mit Thoraxschmerz hat ein neurologisches Defizit, einseitig fehlenden Radialispuls und eine deutliche Blutdruckdifferenz. Welche Entscheidung ist am besten begründet?", options: [{ text: "Akute Aortendissektion vorrangig bedenken und vor ASS/Heparin die VFA-Kontraindikationen beachten", correct: true }, { text: "Befunde als typisches unkompliziertes ACS werten und Differenzialdiagnosen verwerfen" }, { text: "Neurologisches Defizit spricht sicher gegen eine Aortenerkrankung" }, { text: "Pulsdifferenz ist für die Therapieentscheidung ohne Bedeutung" }], source: "Neurologisches Defizit, Pulsdefizit und RR-Differenz sind Hinweise auf eine akute Aortendissektion; sie ist eine Kontraindikation.", difficulty: 3 },
  { id: "acs-sc-15", prompt: "Welcher Mechanismus erklärt den kardiogenen Schock nach ausgedehntem Myokardinfarkt am besten?", options: [{ text: "Nekrose reduziert die Kontraktionskraft, dadurch sinken Schlagvolumen, Herzzeitvolumen und Organperfusion", correct: true }, { text: "Ein isolierter Sauerstoffüberschuss steigert die Kontraktionskraft und verursacht Hypotonie" }, { text: "Eine venöse Obstruktion der Lungenstrombahn ist immer der primäre Mechanismus" }, { text: "Eine reine periphere Vasodilatation ohne Pumpversagen ist definitionsgemäß die Ursache" }], source: "Anhaltende Ischämie führt zur Myokardnekrose und verminderten Kontraktionskraft; Pumpversagen kann Hypotonie und kardiogenen Schock auslösen.", difficulty: 3 },
  { id: "acs-sc-16", prompt: "Ein Patient mit inferioren ST-Hebungen hat einen systolischen Blutdruck von 116 mmHg und berichtet eine PDE-5-Hemmer-Einnahme am Vortag. Wie ist Glyceroltrinitrat einzuordnen?", options: [{ text: "Nicht geben: Mehrere Kontraindikationen der Thüringer VFA liegen vor", correct: true }, { text: "Geben: Inferiore ST-Hebungen heben die Kontraindikationen auf" }, { text: "Geben: Nur ein systolischer Blutdruck unter 90 mmHg wäre relevant" }, { text: "Geben: PDE-5-Hemmer sind nur nach mehr als 48 Stunden kontraindiziert" }], source: "PDE-5-Hemmer innerhalb 48 Stunden, RRsys < 120 mmHg und Verdacht auf Hinterwandinfarkt sind Kontraindikationen.", difficulty: 3 },
  { id: "acs-sc-17", prompt: "Welche Aussage zur Merkhilfe MONA ist im Kontext dieses Kapitels korrekt?", options: [{ text: "MONA ist keine starre Reihenfolge; jede Maßnahme richtet sich nach Indikation, Kontraindikationen und Thüringer VFA", correct: true }, { text: "Alle vier Bestandteile müssen bei jedem ACS zwingend in derselben Reihenfolge gegeben werden" }, { text: "Eine normale SpO₂ verpflichtet zur routinemäßigen Sauerstoffgabe" }, { text: "Nitrate dürfen unabhängig von Blutdruck und Begleitmedikation gegeben werden" }], source: "MONA ist eine Merkhilfe; maßgeblich bleibt der konkrete Thüringer Algorithmus.", difficulty: 3 },
  { id: "acs-sc-18", prompt: "Welche Kombination passt zur Gabe von ASS und Heparin bei STEMI oder neuem Linksschenkelblock?", options: [{ text: "STEMI oder neu aufgetretener LSB plus Ausschluss aktiver Blutung, frischem Schlaganfall und akuter Aortendissektion vor ASS und Heparin", correct: true }, { text: "Jeder Thoraxschmerz erhält ASS und Heparin ohne Prüfung einer Aortendissektion" }, { text: "ASS und Heparin sind nur bei isolierter Übelkeit ohne EKG-Veränderungen vorgesehen" }, { text: "Ein frischer Schlaganfall ist eine Indikation für die Kombination" }], source: "Indikationen sind STEMI oder Linksschenkelblock; aktive Blutung, frischer Schlaganfall und akute Aortendissektion sind Kontraindikationen.", difficulty: 3 },
  { id: "acs-sc-19", mode: "multiple", prompt: "Welche Aussagen zur Sauerstoffbilanz des Myokards sind richtig?", options: [{ text: "Koronarfluss und Sauerstoffgehalt des Blutes bestimmen wesentlich das Angebot", correct: true }, { text: "Tachykardie erhöht den Bedarf und verkürzt gleichzeitig die Diastole", correct: true }, { text: "Hypoxämie oder schwere Anämie können das Angebot vermindern", correct: true }, { text: "Fieber oder starke Druckbelastung können den Bedarf erhöhen", correct: true }, { text: "Jedes Angebots-Bedarfs-Missverhältnis beweist einen akuten Plaquethrombus" }], source: "Angebot und Bedarf können aus verschiedenen Gründen aus dem Gleichgewicht geraten; nicht jede Ischämie ist automatisch ein atherothrombotisches Typ-1-ACS.", difficulty: 2 },
  { id: "acs-sc-20", mode: "multiple", prompt: "Welche Aussagen grenzen stabile und instabile Angina pectoris sinnvoll voneinander ab?", options: [{ text: "Reproduzierbare Beschwerden bei bekannter Belastung sprechen eher für eine stabile Angina", correct: true }, { text: "Neue Ruhebeschwerden oder eine deutliche Zunahme sprechen für Instabilität", correct: true }, { text: "Instabile Angina gehört zum Spektrum des akuten Koronarsyndroms", correct: true }, { text: "Eine Besserung in Ruhe schließt ein ACS sicher aus" }, { text: "Instabile Angina lässt sich präklinisch sicher vom NSTEMI trennen" }], source: "Dynamik und Auftreten in Ruhe kennzeichnen Instabilität; die definitive Abgrenzung zum NSTEMI erfordert klinische Diagnostik.", difficulty: 2 },
  { id: "acs-sc-21", mode: "multiple", prompt: "Welche Aussagen zur EKG-Beurteilung bei ACS sind richtig?", options: [{ text: "Der J-Punkt liegt am Übergang vom QRS-Komplex zur ST-Strecke", correct: true }, { text: "ST-Veränderungen werden in zusammengehörigen Ableitungen beurteilt", correct: true }, { text: "V3R/V4R können eine Rechtsherzbeteiligung erfassen", correct: true }, { text: "V7–V9 können einen posterioren Verschluss sichtbarer machen", correct: true }, { text: "Ein unauffälliges Einzel-EKG schließt ein ACS aus" }], source: "Ableitungszusammenhang, Zusatzableitungen und Verlauf sind für die Ischämiebeurteilung entscheidend.", difficulty: 3 },
  { id: "acs-sc-22", mode: "multiple", prompt: "Anhaltender Thoraxdruck bei zunächst unauffälligem EKG: Welche nächsten Schritte sind fachlich begründet?", options: [{ text: "Klinische Stabilität und Beschwerden wiederholt beurteilen", correct: true }, { text: "Kontinuierliches EKG-Monitoring und Defibrillationsbereitschaft fortführen", correct: true }, { text: "Bei anhaltenden oder wiederkehrenden Beschwerden ein weiteres 12-Kanal-EKG schreiben", correct: true }, { text: "Den zeitkritischen Transport bis zu einem präklinischen Troponinergebnis aussetzen" }, { text: "Eine koronare Ursache wegen des ersten EKGs verwerfen" }], source: "Das EKG ist eine Momentaufnahme; dynamische Verläufe verlangen Wiederholung, Monitoring und geeignete Zielklinikplanung.", difficulty: 3 },
  { id: "acs-sc-23", mode: "multiple", prompt: "Welche Aussagen beschreiben ASS und Heparin im Koronarthrombus korrekt?", options: [{ text: "ASS vermindert über irreversible COX-1-Hemmung die Thromboxan-A₂-Bildung", correct: true }, { text: "Heparin verstärkt die Wirkung von Antithrombin", correct: true }, { text: "Heparin hemmt dadurch besonders Thrombin und Faktor Xa", correct: true }, { text: "Beide Medikamente ersetzen die mechanische Reperfusion" }, { text: "ASS wirkt primär durch direkte Auflösung des Fibrinnetzes" }], source: "ASS greift an der Thrombozytenfunktion, Heparin an der plasmatischen Gerinnung an; die verschlossene Koronararterie muss dennoch reperfundiert werden.", difficulty: 3 },
  { id: "acs-sc-24", mode: "multiple", prompt: "Welche Aussagen zur Sauerstoffgabe und zu Nitraten sind korrekt?", options: [{ text: "Sauerstoff wird bei Hypoxämie beziehungsweise nach dem gültigen VFA-Ziel eingesetzt", correct: true }, { text: "Normoxämie allein begründet keine routinemäßige Hochdosis-Sauerstoffgabe", correct: true }, { text: "Eine Schmerzbesserung nach Nitro beweist keine koronare Ursache", correct: true }, { text: "PDE-5-Hemmer und Verdacht auf Hinterwandinfarkt müssen vor Nitro berücksichtigt werden", correct: true }, { text: "Nitro darf unabhängig von Blutdruck und Herzfrequenz diagnostisch getestet werden" }], source: "O₂ und Nitro sind indikationsgebundene Maßnahmen; Nitroreaktion ist kein diagnostischer Beweis.", difficulty: 3 },
  { id: "acs-sc-25", mode: "multiple", prompt: "Welche Aussagen zur heparininduzierten Thrombozytopenie Typ II treffen zu?", options: [{ text: "Sie ist immunvermittelt", correct: true }, { text: "Sie kann trotz fallender Thrombozyten neue Thrombosen verursachen", correct: true }, { text: "Eine bekannte HIT ist vor Heparingabe relevant", correct: true }, { text: "Sie ist gleichbedeutend mit einer harmlosen kurzfristigen Verdünnungsthrombozytopenie" }, { text: "Sie wird durch eine irreversible COX-1-Hemmung ausgelöst" }], source: "HIT Typ II aktiviert Thrombozyten immunologisch und ist wegen paradoxer Thrombosen gefährlich.", difficulty: 3 },
  ...supplementalQuestions.acs,
];

const apoplexMultipleChoiceQuestions: MultipleChoiceQuestion[] = [
  { id: "apoplex-tf-01", prompt: "Wie wird das Nervensystem anatomisch korrekt unterteilt?", options: [{ text: "ZNS: Gehirn und Rückenmark; PNS: Hirn- und Spinalnerven", correct: true }, { text: "ZNS: Gehirn und Hirnnerven; PNS: Rückenmark und Spinalnerven" }, { text: "ZNS: Gehirn und Spinalnerven; PNS: Rückenmark und Hirnnerven" }, { text: "ZNS: Gehirn, Rückenmark und Hirnnerven; PNS: nur Spinalnerven" }], source: "Zentral: Gehirn und Rückenmark. Peripher: Hirnnerven und Spinalnerven.", difficulty: 1 },
  { id: "apoplex-tf-02", prompt: "Welche Zahlenkombination für Hirn- und Spinalnerven ist korrekt?", options: [{ text: "12 Hirnnerven und 31 Spinalnerven", correct: true }, { text: "31 Hirnnerven und 12 Spinalnerven" }, { text: "12 Hirnnerven und 31 Rückenmarkssegmente" }, { text: "31 Hirnnerven und 12 Rückenmarkssegmente" }], source: "Das periphere Nervensystem umfasst 12 Hirnnerven und 31 Spinalnerven.", difficulty: 1 },
  { id: "apoplex-tf-03", prompt: "Welche Funktionszuordnung trifft auf das Kleinhirn zu?", options: [{ text: "Gleichgewichtskontrolle und Abstimmung von Bewegungsabläufen", correct: true }, { text: "Steuerung von Atmung und Kreislauf" }, { text: "Umschaltstation für sensible Informationen" }, { text: "Regulation über Hypothalamus und Hypophyse" }], source: "Kleinhirn: Gleichgewichtskontrolle und Abstimmung von Bewegungsabläufen.", difficulty: 1 },
  { id: "apoplex-tf-04", prompt: "Welche Aussage beschreibt den Stoffwechselbedarf des Gehirns korrekt?", options: [{ text: "Hoher Energie- und Sauerstoffbedarf", correct: true }, { text: "Hoher Energie-, aber niedriger Sauerstoffbedarf" }, { text: "Niedriger Energie-, aber hoher Sauerstoffbedarf" }, { text: "Niedriger Energie- und Sauerstoffbedarf" }], source: "Das Gehirn hat einen hohen Energie- und Sauerstoffbedarf.", difficulty: 1 },
  { id: "apoplex-tf-05", prompt: "Welche Abfolge beschreibt den ischämischen Schlaganfall korrekt?", options: [{ text: "Thrombus/Embolus → Gefäßverschluss → verminderte Perfusion → Infarktgebiet", correct: true }, { text: "Thrombus/Embolus → Blutung → Hirndruckanstieg → Infarktgebiet" }, { text: "Gefäßverschluss → Einklemmung → verminderte Perfusion → Hirnödem" }, { text: "Blutung → Gefäßverschluss → freie Sauerstoffradikale → Infarktgebiet" }], source: "Meist Thrombus oder Embolus → Gefäßverschluss → verminderte Perfusion → Infarktgebiet.", difficulty: 1 },
  { id: "apoplex-tf-06", prompt: "Welche Gefahrenkette ist für einen hämorrhagischen Schlaganfall charakteristisch?", options: [{ text: "Blutung → Verdrängung von Hirngewebe → Hirndruckanstieg → Einklemmungsgefahr", correct: true }, { text: "Blutung → Gefäßverschluss → Glukosemangel → Infarktgebiet" }, { text: "Blutung → verminderte Perfusion → Natriumverlust → Einklemmungsgefahr" }, { text: "Blutung → freie Sauerstoffradikale → Blutdruckabfall → Infarktgebiet" }], source: "Die Blutung verdrängt Hirngewebe; der Hirndruck steigt bis zur Einklemmungsgefahr.", difficulty: 1 },
  { id: "apoplex-tf-07", prompt: "Neurologische Symptome haben sich nach wenigen Minuten vollständig zurückgebildet. Wie ist die Situation zu bewerten?", options: [{ text: "TIA bleibt ein Notfall; eine Stroke Unit ist notwendig", correct: true }, { text: "TIA ist ausgeschlossen; weitere Maßnahmen entfallen" }, { text: "Nur bei positivem BEFAST ist eine Stroke Unit notwendig" }, { text: "Die Rückbildung spricht gegen einen neurologischen Notfall" }], source: "Bei der TIA bilden sich die Symptome meist innerhalb von Minuten komplett zurück – sie bleibt aber ein Notfall; Stroke Unit notwendig.", difficulty: 2 },
  { id: "apoplex-tf-08", prompt: "Welcher zusätzliche Befund kann die Arbeitsdiagnose Schlaganfall stützen?", options: [{ text: "Bewusstseinsstörung", correct: true }, { text: "Vollständig unauffälliger BEFAST-Test" }, { text: "Ausschließlich hämodynamische Instabilität" }, { text: "Fehlende neurologische Auffälligkeiten" }], source: "Eine Bewusstseinsstörung ist beim Schlaganfall möglich.", difficulty: 2 },
  { id: "apoplex-tf-09", prompt: "Welcher BEFAST-Befund stützt den Verdacht auf einen Schlaganfall?", options: [{ text: "Mindestens ein positiver Befund", correct: true }, { text: "Erst zwei positive Befunde" }, { text: "Nur ein Befund bei gleichzeitig gestörtem Bewusstsein" }, { text: "Nur ein Befund bei zusätzlicher Hypoglykämie" }], source: "Bereits mindestens ein positiver BEFAST-Befund stützt die Arbeitsdiagnose.", difficulty: 2 },
  { id: "apoplex-tf-10", prompt: "Welches Maßnahmenpaket ist bei einem vermuteten Schlaganfall vorgesehen?", options: [{ text: "BZ-Kontrolle und venöser Zugang mindestens 18 G", correct: true }, { text: "BZ-Kontrolle und venöser Zugang höchstens 18 G" }, { text: "BEFAST und venöser Zugang erst in der Stroke Unit" }, { text: "30°-Lagerung ohne BZ-Kontrolle und ohne Zugang" }], source: "Vorgesehen sind eine BZ-Kontrolle und ein Zugang mindestens Größe 18 G.", difficulty: 2 },
  { id: "apoplex-tf-11", prompt: "Welche Kombination enthält ausschließlich relevante Differenzialdiagnosen des Schlaganfalls?", options: [{ text: "Hypoglykämie, postiktaler Zustand, Migräne mit Aura", correct: true }, { text: "Hypoglykämie, TIA, Hirnödem" }, { text: "SAB, Cushing-Triade, Migräne mit Aura" }, { text: "Hemiparese, postiktaler Zustand, Hypoglykämie" }], source: "Zu den Differenzialdiagnosen gehören unter anderem Hypoglykämie, epileptischer Anfall/postiktaler Zustand und Migräne mit Aura.", difficulty: 2 },
  { id: "apoplex-tf-12", prompt: "Welche Lagerung ist für die weitere Versorgung vorgesehen?", options: [{ text: "30° Oberkörperhochlagerung", correct: true }, { text: "30° Beinhochlagerung" }, { text: "Flache Rückenlage ohne Oberkörperhochlagerung" }, { text: "Ausschließlich stabile Seitenlage" }], source: "Vorgesehen ist eine 30°-Oberkörperhochlagerung.", difficulty: 2 },
  { id: "apoplex-tf-13", prompt: "Welche Zuordnung der zellulären Schädigungsmechanismen ist korrekt?", options: [{ text: "Kalziumeinstrom → freie Sauerstoffradikale/Zellschädigung; Natrium-Wassereinstrom → Hirnödem", correct: true }, { text: "Kalziumeinstrom → Hirnödem; Natrium-Wassereinstrom → freie Sauerstoffradikale" }, { text: "Kalziumeinstrom → Gefäßverschluss; Natrium-Wassereinstrom → Infarktgebiet" }, { text: "Kalziumeinstrom → ATP-Aufbau; Natrium-Wassereinstrom → verbesserte Perfusion" }], source: "Kalziumeinstrom führt zu freien Sauerstoffradikalen und Zellschädigung; Natrium-Wassereinstrom zum Hirnödem.", difficulty: 3 },
  { id: "apoplex-tf-14", prompt: "Welche anatomische Zuordnung einer Subarachnoidalblutung ist korrekt?", options: [{ text: "SAB: zwischen Pia Mater und Arachnoidea", correct: true }, { text: "SAB: zwischen Arachnoidea und Dura Mater" }, { text: "SAB: innerhalb des Hirngewebes" }, { text: "SAB: zwischen Schädelknochen und Dura Mater" }], source: "Die Subarachnoidalblutung liegt zwischen Pia Mater und Arachnoidea.", difficulty: 3 },
  { id: "apoplex-tf-15", prompt: "Welche Versorgungsgebiete sind richtig zugeordnet?", options: [{ text: "A. cerebri posterior → Hinterhauptlappen; A. cerebri anterior → Innenseite des Gehirns", correct: true }, { text: "A. cerebri posterior → Innenseite; A. cerebri anterior → Hinterhauptlappen" }, { text: "A. cerebri posterior → Kleinhirn; A. cerebri anterior → Hirnstamm" }, { text: "A. cerebri posterior → Hirnstamm; A. cerebri anterior → Kleinhirn" }], source: "A. cerebri posterior: Hinterhauptlappen. A. cerebri anterior: Innenseite des Gehirns.", difficulty: 3 },
  { id: "apoplex-tf-16", prompt: "Welche Aussage verbindet arterielle Versorgung und Circulus Willisii korrekt?", options: [{ text: "A. carotis interna und A. vertebralis versorgen das Gehirn; ihre Verbindungen bilden einen geschlossenen Arterienkreis", correct: true }, { text: "V. jugularis interna und obere Hohlvene bilden den geschlossenen Arterienkreis" }, { text: "A. basilaris und V. jugularis interna bilden ausschließlich den venösen Abfluss" }, { text: "A. carotis interna und obere Hohlvene bilden den Circulus Willisii" }], source: "Die Versorgung erfolgt über A. carotis interna und A. vertebralis; verbundene Arterien bilden den Circulus arteriosus cerebri (Willisii).", difficulty: 3 },
  { id: "apoplex-tf-17", prompt: "Welcher im Kapitel bewusst vereinfachte venöse Abflussweg ist korrekt?", options: [{ text: "V. jugularis interna → obere Hohlvene", correct: true }, { text: "Obere Hohlvene → V. jugularis interna" }, { text: "A. carotis interna → obere Hohlvene" }, { text: "V. jugularis interna → A. basilaris" }], source: "Innere Drosselvene (V. jugularis interna) → obere Hohlvene.", difficulty: 3 },
  { id: "apoplex-tf-18", prompt: "Welches Versorgungspaket passt zur präklinischen Versorgung Erwachsener mit Schlaganfall?", options: [{ text: "30° OKH; Versorgungszeit < 20 min; Prähospitalzeit < 60 min; Blutdrucksenkung um 15 % bei > 220/> 120", correct: true }, { text: "30° OKH; Versorgungszeit < 60 min; Prähospitalzeit < 20 min; Blutdrucksenkung um 15 % bei > 220/> 120" }, { text: "Flache Lagerung; Versorgungszeit < 20 min; Prähospitalzeit < 60 min; Blutdrucksenkung bei jedem erhöhten Wert" }, { text: "30° OKH; Versorgungszeit < 20 min; Prähospitalzeit < 60 min; Blutdrucksenkung um 30 % bei > 220/> 120" }], source: "Vorgesehen sind 30° OKH, eine Versorgungszeit unter 20 Minuten, eine Prähospitalzeit unter 60 Minuten und 15 % Blutdrucksenkung bei > 220/> 120.", difficulty: 3 },
  ...supplementalQuestions.apoplex,
];

const shtMultipleChoiceQuestions: MultipleChoiceQuestion[] = [
  { id: "sht-sc-01", prompt: "Welche Konstellation erfüllt die Definition eines Schädel-Hirn-Traumas?", options: [{ text: "Äußere Gewalteinwirkung mit Verletzung des Gehirns oder seiner Hüllen", correct: true }, { text: "Isolierte Druckschmerzhaftigkeit der Kopfhaut ohne neurologische oder intrakranielle Verletzung" }, { text: "Spontane intrazerebrale Blutung ohne äußere Gewalteinwirkung" }, { text: "Kopfschmerz nach Schlafmangel ohne Trauma" }], source: "Ein SHT ist eine durch äußere Gewalt verursachte Verletzung des Gehirns und seiner Hüllen.", difficulty: 1 },
  { id: "sht-sc-02", prompt: "Welche anatomische Reihenfolge vom Schädelknochen zur Hirnoberfläche ist korrekt?", options: [{ text: "Epiduralraum → Dura mater → Subduralraum → Arachnoidea → Subarachnoidalraum → Pia mater", correct: true }, { text: "Subduralraum → Dura mater → Epiduralraum → Pia mater → Arachnoidea" }, { text: "Dura mater → Epiduralraum → Arachnoidea → Subduralraum → Pia mater" }, { text: "Pia mater → Subarachnoidalraum → Dura mater → Epiduralraum → Arachnoidea" }], source: "Vom Schädel nach innen folgen Epiduralraum, Dura, Subduralraum, Arachnoidea, Subarachnoidalraum und Pia.", difficulty: 1 },
  { id: "sht-sc-03", prompt: "Welche Aussage beschreibt eine Contrecoup-Verletzung?", options: [{ text: "Die Hirnschädigung entsteht auf der dem Aufprall gegenüberliegenden Seite", correct: true }, { text: "Die Verletzung bleibt ausschließlich auf die Kopfhaut begrenzt" }, { text: "Die Schädigung liegt definitionsgemäß nur direkt unter der Aufprallstelle" }, { text: "Die Verletzung entsteht ausschließlich durch eine offene Schädelfraktur" }], source: "Contrecoup bezeichnet eine Schädigung auf der gegenüberliegenden Seite der direkten Gewalteinwirkung.", difficulty: 1 },
  { id: "sht-sc-04", prompt: "Welche GCS-Zuordnung ist korrekt?", options: [{ text: "Leicht 13–15, mittelschwer 9–12, schwer unter 9", correct: true }, { text: "Leicht 12–15, mittelschwer 8–11, schwer unter 8" }, { text: "Leicht 14–15, mittelschwer 10–13, schwer unter 10" }, { text: "Leicht 9–15, mittelschwer 6–8, schwer unter 6" }], source: "Die Einteilung lautet GCS 13–15, 9–12 und unter 9.", difficulty: 1 },
  { id: "sht-sc-05", prompt: "Welche Befundkombination stützt ein SHT mit möglicher intrakranieller Verletzung am stärksten?", options: [{ text: "Passender Mechanismus, Amnesie, wiederholtes Erbrechen und Pupillendifferenz", correct: true }, { text: "Isolierte Hautabschürfung am Unterarm bei vollständig unauffälligem Kopf" }, { text: "Chronische Knieschmerzen ohne Sturz oder Bewusstseinsänderung" }, { text: "Juckende Kopfhaut ohne äußere Gewalteinwirkung" }], source: "Mechanismus, Bewusstseins- oder Gedächtnisstörung, Erbrechen und Pupillenveränderungen stützen die Arbeitsdiagnose.", difficulty: 1 },
  { id: "sht-sc-06", prompt: "Welche Beschreibung trifft das offene SHT?", options: [{ text: "Kopfhaut, Schädel und Dura sind eröffnet; es besteht eine Verbindung zur Außenwelt", correct: true }, { text: "Nur die Haut ist gerötet, alle tieferen Strukturen sind intakt" }, { text: "Eine intrakranielle Blutung liegt vor, die Haut muss aber definitionsgemäß intakt sein" }, { text: "Jede kurzzeitige Bewusstlosigkeit gilt automatisch als offenes SHT" }], source: "Beim offenen SHT sind die schützenden Schichten bis zur Dura eröffnet; zusätzlich besteht Infektionsgefahr.", difficulty: 1 },
  { id: "sht-sc-07", prompt: "Welche Kette beschreibt die sekundäre Hirnschädigung am besten?", options: [{ text: "Blutung/Ödem → intrakranielles Volumen und ICP steigen → Perfusion sinkt → Ischämie", correct: true }, { text: "Blutung/Ödem → ICP sinkt → Perfusion steigt → Ischämie" }, { text: "Hypoxie → zerebrale Perfusion steigt zuverlässig → Sekundärschaden endet" }, { text: "Hypotonie → Hirndurchblutung verbessert sich → Einklemmung wird verhindert" }], source: "Schwellung und Blutung erhöhen den Hirndruck, vermindern die Perfusion und fördern Ischämie.", difficulty: 2 },
  { id: "sht-sc-08", prompt: "Welche Zuordnung einer intrakraniellen Blutung ist korrekt?", options: [{ text: "Subduralblutung zwischen Dura und Arachnoidea, häufig aus Brückenvenen", correct: true }, { text: "Epiduralblutung zwischen Arachnoidea und Pia" }, { text: "Subarachnoidalblutung zwischen Schädelknochen und Dura" }, { text: "Intrazerebrale Blutung ausschließlich im Subduralraum" }], source: "Die Subduralblutung liegt zwischen Dura und Arachnoidea und betrifft häufig Brückenvenen.", difficulty: 2 },
  { id: "sht-sc-09", prompt: "Nach einem zunächst klaren Intervall verschlechtert sich ein Patient neurologisch rasch. Welche Verletzung passt besonders zu diesem Verlauf?", options: [{ text: "Epiduralblutung mit freiem Intervall", correct: true }, { text: "Isolierte Schädelprellung ohne Hirnbeteiligung" }, { text: "Unkomplizierte Hautabschürfung" }, { text: "Chronische Spannungskopfschmerzen" }], source: "Für die Epiduralblutung ist ein freies Intervall mit anschließender rascher Verschlechterung möglich.", difficulty: 2 },
  { id: "sht-sc-10", prompt: "Welche Befundgruppe entspricht der Cushing-Reaktion?", options: [{ text: "Arterielle Hypertonie, Bradykardie und pathologische Atmung", correct: true }, { text: "Hypotonie, Tachykardie und regelmäßige Eupnoe" }, { text: "Normotonie, Tachypnoe und beidseits enge Pupillen" }, { text: "Fieber, Hypotonie und Bronchospasmus" }], source: "Hypertonie, Bradykardie/bradykarder Druckpuls und Cheyne-Stokes- oder Biot-Atmung sind späte Hirndruckzeichen.", difficulty: 2 },
  { id: "sht-sc-11", prompt: "Welche Maßnahme schützt bei führendem SHT am unmittelbarsten vor einem zusätzlichen hypotonen Sekundärschaden?", options: [{ text: "RRsys mindestens 90 mmHg anstreben und Hypotonie konsequent vermeiden", correct: true }, { text: "RRsys kontrolliert unter 80 mmHg absenken" }, { text: "Blutdruck unabhängig vom Wert nicht mehr messen" }, { text: "Eine Hypotonie als erwünschte Senkung des Hirndrucks akzeptieren" }], source: "VFA L2 nennt beim führenden oder isolierten SHT RRsys ≥ 90 mmHg als Ziel.", difficulty: 2 },
  { id: "sht-sc-12", prompt: "Welche Verlaufskontrolle ist beim SHT besonders aussagekräftig?", options: [{ text: "Serielle GCS-, Pupillen- und Vitalwertkontrolle mit genauer Dokumentation", correct: true }, { text: "Einmalige GCS ohne spätere Reevaluation" }, { text: "Nur die erste Blutdruckmessung, unabhängig von neurologischen Veränderungen" }, { text: "Ausschließlich Schmerzstärke ohne Bewusstseins- oder Pupillenbefund" }], source: "Wiederholte GCS-, Pupillen- und Vitalwertkontrollen machen eine Verschlechterung erkennbar.", difficulty: 2 },
  { id: "sht-sc-13", prompt: "Ein SHT-Patient entwickelt eine fallende GCS, Anisokorie und eine Cushing-Reaktion. Wie ist die Beatmung einzuordnen?", options: [{ text: "Bei drohender Einklemmung kann vorübergehend mild hyperventiliert werden; routinemäßige starke Hyperventilation vermeiden", correct: true }, { text: "Unabhängig vom Befund maximal hyperventilieren, weil Hypokapnie die Hirnperfusion erhöht" }, { text: "Beatmung ist bei Hirndruckzeichen grundsätzlich kontraindiziert" }, { text: "Nur bei normalem neurologischem Befund hyperventilieren" }], source: "Milde Hyperventilation ist nur bei Zeichen drohender Herniation eine vorübergehende Option; Hypokapnie verursacht zerebrale Vasokonstriktion.", difficulty: 3 },
  { id: "sht-sc-14", prompt: "Welche Entscheidung entspricht beim kritischen SHT dem Thüringer Traumaalgorithmus?", options: [{ text: "Load, go and treat; lebensrettende Maßnahmen parallel und zeitkritischer Transport ins geeignete Traumazentrum", correct: true }, { text: "Alle Diagnosen am Einsatzort abschließend sichern und den Transport bis dahin zurückstellen" }, { text: "Transport erst nach vollständiger Normalisierung der GCS beginnen" }, { text: "Auf Re-Evaluation verzichten, um die präklinische Zeit zu verkürzen" }], source: "Beim kritischen Trauma gilt load, go and treat; Versorgung und Transportplanung laufen parallel.", difficulty: 3 },
  { id: "sht-sc-15", prompt: "Wie wird Morphinsulfat 10 mg/1 ml nach der Thüringer Medikamentenliste für die i.v. Anwendung vorbereitet?", options: [{ text: "1 ml Morphin plus 9 ml NaCl 0,9 %; Endkonzentration 1 mg/ml", correct: true }, { text: "1 ml Morphin plus 4 ml NaCl 0,9 %; Endkonzentration 1 mg/ml" }, { text: "2 ml Morphin plus 8 ml NaCl 0,9 %; Endkonzentration 5 mg/ml" }, { text: "Unverdünnt; Endkonzentration 1 mg/ml" }], source: "Morphin 10 mg/1 ml wird mit 9 ml NaCl auf 10 ml verdünnt; 1 ml enthält dann 1 mg.", difficulty: 3 },
  { id: "sht-sc-16", prompt: "Welche Vorbereitung von Esketamin 50 mg/2 ml entspricht der Thüringer Medikamentenliste für i.v./i.m.?", options: [{ text: "2 ml Esketamin plus 8 ml NaCl 0,9 %; Endkonzentration 5 mg/ml", correct: true }, { text: "2 ml Esketamin plus 3 ml NaCl 0,9 %; Endkonzentration 5 mg/ml" }, { text: "1 ml Esketamin plus 9 ml NaCl 0,9 %; Endkonzentration 1 mg/ml" }, { text: "2 ml Esketamin unverdünnt; Endkonzentration 1 mg/ml" }], source: "Esketamin 50 mg/2 ml wird mit 8 ml NaCl auf 10 ml verdünnt; 1 ml enthält dann 5 mg.", difficulty: 3 },
  { id: "sht-sc-17", prompt: "Welche Kombination aus Esketamin-Analgesie und Midazolam-Vorbereitung ist korrekt?", options: [{ text: "Midazolam i.v. 5 mg/5 ml bleibt unverdünnt bei 1 mg/ml; zur Esketaminanalgesie gehören 1,0 mg i.v.", correct: true }, { text: "Midazolam i.v. wird auf 5 mg/ml verdünnt und darf nie mit Esketamin kombiniert werden" }, { text: "Midazolam i.v. hat unverdünnt 5 mg/ml; bei Esketaminanalgesie sind 5 mg Midazolam i.v. Standarddosis" }, { text: "Midazolam wird für i.v. auf 0,1 mg/ml verdünnt und ersetzt Esketamin vollständig" }], source: "Midazolam 5 mg/5 ml wird i.v. unverdünnt mit 1 mg/ml geführt; VFA 36 zeigt 1,0 mg i.v. vor Esketamin.", difficulty: 3 },
  { id: "sht-sc-18", prompt: "Warum ist die neurologische Dokumentation vor und nach einer Analgosedierung beim SHT besonders wichtig?", options: [{ text: "Medikamente können Vigilanz, Atmung und neurologischen Befund verändern; Ausgangsbefund und Verlauf müssen unterscheidbar bleiben", correct: true }, { text: "Nach Analgosedierung sind GCS und Pupillen grundsätzlich ohne jede Bedeutung" }, { text: "Eine Analgesie verbessert die GCS immer zuverlässig, sodass keine Reevaluation nötig ist" }, { text: "Die Dokumentation ist nur bei fehlender Traumaanamnese erforderlich" }], source: "Ausgangsbefund, Zeitpunkt, Dosis, Wirkung und serielle Neurologie ermöglichen die Trennung von Traumaentwicklung und Medikamenteneffekt.", difficulty: 3 },
  { id: "sht-sc-19", mode: "multiple", prompt: "Welche Aussagen zum Battle-Zeichen sind fachlich korrekt?", options: [{ text: "Es beschreibt eine Ekchymose hinter dem Ohr über dem Mastoid", correct: true }, { text: "Es stützt den Verdacht auf eine Schädelbasisfraktur", correct: true }, { text: "Es kann erst Stunden bis Tage nach dem Trauma sichtbar werden", correct: true }, { text: "Begleitzeichen können Hämatotympanon, Brillenhämatom und Liquorrhö sein", correct: true }, { text: "Sein Fehlen schließt eine Schädelbasisfraktur sicher aus" }], source: "Das Battle-Zeichen ist ein häufig verzögert sichtbarer Hinweis auf eine Schädelbasisfraktur und wird zusammen mit weiteren Kopf-, Ohr-, Nasen- und neurologischen Befunden bewertet.", difficulty: 2 },
  ...supplementalQuestions.sht,
];

const laeMultipleChoiceQuestions: MultipleChoiceQuestion[] = [
  { id: "lae-sc-01", prompt: "Welche Beschreibung trifft den Kern einer Lungenarterienembolie am genauesten?", options: [{ text: "Teilweiser oder vollständiger Verschluss einer Lungenarterie oder ihrer Äste durch einen eingeschwemmten Embolus", correct: true }, { text: "Entzündlich bedingte Verengung der Bronchien mit gestörter Ventilation" }, { text: "Flüssigkeitsübertritt aus den Lungenkapillaren in die Alveolen" }, { text: "Spontane Eröffnung einer Verbindung zwischen Lungenarterie und Lungenvene" }], source: "Die LAE ist der teilweise oder vollständige Verschluss einer Lungenarterie beziehungsweise ihrer Äste durch einen Embolus.", difficulty: 1 },
  { id: "lae-sc-02", prompt: "In welche Richtung diffundiert Sauerstoff beim regelrechten alveolären Gasaustausch?", options: [{ text: "Von den Alveolen in das venöse Blut, weil der alveoläre O₂-Partialdruck höher ist", correct: true }, { text: "Vom venösen Blut in die Alveolen, weil der venöse O₂-Partialdruck höher ist" }, { text: "Von den Alveolen in das Blut unabhängig von einem Partialdruckgefälle" }, { text: "Vom arteriellen Blut in die Alveolen, weil dort der Gesamtdruck niedriger ist" }], source: "O₂ diffundiert entlang des Partialdruckgefälles von den Alveolen in das venöse Blut.", difficulty: 1 },
  { id: "lae-sc-03", prompt: "Welche Zuordnung des CO₂-Transports ist physiologisch korrekt?", options: [{ text: "CO₂ diffundiert wegen seines höheren Partialdrucks im venösen Blut in die Alveolen", correct: true }, { text: "CO₂ diffundiert wegen seines höheren Partialdrucks in den Alveolen in das venöse Blut" }, { text: "CO₂ wird ausschließlich aktiv durch die Alveolarmembran transportiert" }, { text: "CO₂ gelangt über die Lungenarterien direkt in die Ausatemluft, ohne zu diffundieren" }], source: "CO₂ diffundiert aus dem venösen Blut entlang seines Partialdruckgefälles in die Alveolen.", difficulty: 1 },
  { id: "lae-sc-04", prompt: "Welcher Weg eines Thromboembolus ist bei einer typischen LAE korrekt?", options: [{ text: "Tiefe Bein-/Beckenvene → venöses System → rechtes Herz → Lungenarterie", correct: true }, { text: "Tiefe Beinvene → linkes Herz → Aorta → Lungenarterie" }, { text: "Beckenarterie → untere Hohlvene → linkes Herz → Lungenarterie" }, { text: "Lungenvene → rechtes Herz → Truncus pulmonalis → Beinvene" }], source: "Der Thromboembolus stammt häufig aus tiefen Bein- oder Beckenvenen und gelangt über das rechte Herz in die Lungenarterien.", difficulty: 1 },
  { id: "lae-sc-05", prompt: "Welche Kombination bildet die Virchow-Trias vollständig ab?", options: [{ text: "Veränderung von Blutströmung, Gefäßwand und Bluteigenschaften", correct: true }, { text: "Veränderung von Atemfrequenz, Gefäßweite und Herzfrequenz" }, { text: "Veränderung von Ventilation, Diffusion und Perfusion" }, { text: "Veränderung von Vorlast, Nachlast und Kontraktilität" }], source: "Die Virchow-Trias umfasst Blutströmung, Gefäßwand und Bluteigenschaften.", difficulty: 1 },
  { id: "lae-sc-06", prompt: "Welche Gruppe enthält ausschließlich mögliche Embolieformen aus dem Kapitel?", options: [{ text: "Thrombo-, Fett-, Fruchtwasser-, Fremdkörper- und Luftembolie", correct: true }, { text: "Thrombo-, Schleim-, Wasser-, Fremdkörper- und Luftembolie" }, { text: "Fett-, Fruchtwasser-, Flüssigkeits-, Asthma- und Luftembolie" }, { text: "Thrombo-, Ödem-, Pleura-, Fremdkörper- und Luftembolie" }], source: "Mögliche Formen sind Thromboembolie, Fettembolie, Fruchtwasserembolie, Fremdkörperembolie und Luftembolie.", difficulty: 1 },
  { id: "lae-sc-07", prompt: "Warum entsteht hinter einem embolisch verschlossenen Lungenarterienast ein Ventilations-Perfusions-Mismatch?", options: [{ text: "Die Ventilation kann zunächst fortbestehen, während die Perfusion des Areals einbricht", correct: true }, { text: "Perfusion und Ventilation steigen im gleichen Verhältnis an" }, { text: "Die Perfusion bleibt erhalten, während ausschließlich die oberen Atemwege verschlossen sind" }, { text: "Der alveoläre CO₂-Partialdruck blockiert mechanisch die Lungenarterie" }], source: "Hinter dem Gefäßverschluss fehlt die Perfusion, obwohl das Lungenareal zunächst weiter ventiliert sein kann.", difficulty: 2 },
  { id: "lae-sc-08", prompt: "Welche hämodynamische Veränderung belastet bei schwerer LAE den rechten Ventrikel unmittelbar?", options: [{ text: "Akuter Anstieg des pulmonalvaskulären Widerstands und damit der rechtsventrikulären Nachlast", correct: true }, { text: "Akuter Abfall des systemischen Gefäßwiderstands als alleiniger Primärmechanismus" }, { text: "Akuter Anstieg der linksventrikulären Vorlast durch Mehrdurchblutung der Lunge" }, { text: "Akuter Abfall der rechtsventrikulären Nachlast durch Umgehung des Lungenkreislaufs" }], source: "Die Obstruktion steigert den Widerstand im Lungenkreislauf und damit die Nachlast des rechten Ventrikels.", difficulty: 2 },
  { id: "lae-sc-09", prompt: "Welche Befundgruppe entspricht den drei T als präklinischer Warnkonstellation?", options: [{ text: "Tachypnoe, Tachykardie und Thoraxschmerz", correct: true }, { text: "Tachypnoe, Tremor und Temperaturanstieg" }, { text: "Tachykardie, Teilnahmslosigkeit und Tinnitus" }, { text: "Thoraxschmerz, Trachealverlagerung und Temperaturabfall" }], source: "Die drei T stehen für Tachypnoe, Tachykardie und Thoraxschmerz.", difficulty: 2 },
  { id: "lae-sc-10", prompt: "Welche Anamnesekonstellation erhöht den Verdacht auf eine thromboembolische LAE am stärksten?", options: [{ text: "Kürzliche Operation, Immobilisation und neu einseitig geschwollenes schmerzhaftes Bein", correct: true }, { text: "Langjähriger Heuschnupfen und beidseitig gleiche Unterschenkelödeme" }, { text: "Isoliertes Fieber nach Kontakt zu einem Infekt ohne Dyspnoe" }, { text: "Kurzzeitige Belastungsdyspnoe nach Sport ohne Risikofaktoren oder Beinbefund" }], source: "Operation, Immobilisation und einseitige TVT-Zeichen sind relevante Hinweise in der LAE-Anamnese.", difficulty: 2 },
  { id: "lae-sc-11", prompt: "Welche Beschreibung und Bewertung des McGinn-White-Musters ist korrekt?", options: [{ text: "S in I, Q in III und negative T-Welle in III; möglicher Hinweis auf Rechtsherzbelastung, aber kein Beweis einer LAE", correct: true }, { text: "S in I, Q in III ohne T-Veränderung; beweist eine LAE" }, { text: "S in III, Q in I und positive T-Welle in III; schließt eine LAE aus" }, { text: "ST-Hebung in I, Q in III und T-Negativierung in aVL; spezifisch für LAE" }], source: "S₁Q₃T₃ bedeutet S-Zacke in I, Q-Zacke und T-Negativierung in III. Es ist ein mögliches Zeichen akuter Rechtsherzbelastung, aber nicht diagnostisch beweisend.", difficulty: 2 },
  { id: "lae-sc-12", prompt: "Welche Kombination aus Befund und Einordnung ist korrekt?", options: [{ text: "Neuer Rechtsschenkelblock: möglicher Hinweis auf Rechtsherzbelastung, jedoch nicht LAE-spezifisch", correct: true }, { text: "Vorhofflimmern: pathognomonischer Nachweis einer LAE" }, { text: "Sinustachykardie: sicherer Ausschluss einer Aortendissektion" }, { text: "Normales EKG: sicherer Ausschluss einer LAE" }], source: "EKG-Befunde können die Arbeitsdiagnose stützen, sind aber einzeln nicht beweisend oder ausschließend.", difficulty: 2 },
  { id: "lae-sc-13", prompt: "Ein Patient mit Verdacht auf massive LAE wird hypotensiv und zeigt gestaute Halsvenen. Welcher Mechanismus erklärt den Schock am besten?", options: [{ text: "Mechanische Obstruktion der Lungenstrombahn erhöht die RV-Nachlast, senkt das Herzzeitvolumen und verursacht einen obstruktiven Schock", correct: true }, { text: "Primärer Flüssigkeitsverlust senkt die RV-Nachlast und verursacht einen hypovolämischen Schock" }, { text: "Isolierte Bronchokonstriktion steigert die LV-Vorlast und verursacht einen distributiven Schock" }, { text: "Periphere Vasodilatation ohne Rechtsherzbelastung verursacht einen neurogenen Schock" }], source: "Die schwere LAE führt über die mechanische Obstruktion und akute Rechtsherzbelastung zum obstruktiven Schock.", difficulty: 3 },
  { id: "lae-sc-14", prompt: "Welche präklinische Zuordnung hilft bei der Differenzialdiagnose am ehesten?", options: [{ text: "Aortendissektion: Blutdruckseitenvergleich und periphere Pulse; Lungenödem: grobes Brodeln", correct: true }, { text: "Aortendissektion: einseitige Beinschwellung; Lungenödem: fehlende Atemgeräusche einer Seite" }, { text: "Pneumothorax: grobes Brodeln; Pneumonie: Blutdruckdifferenz der Arme" }, { text: "Asthma: S₁Q₃T₃ als Leitsymptom; ACS: feines Brodeln als beweisender Befund" }], source: "Das Kapitel ordnet der Aortendissektion Blutdruckdifferenz/Pulsbefund und dem Lungenödem grobes Brodeln zu.", difficulty: 3 },
  { id: "lae-sc-15", prompt: "Welcher Befund spricht bei Anlage eines intravenösen Zugangs gegen die Punktion an der vorgesehenen Stelle?", options: [{ text: "Lokale Infektion oder Verletzung im Punktionsbereich", correct: true }, { text: "Erforderliche intravenöse Medikamentengabe" }, { text: "Kritischer Patient mit notwendiger Infusionstherapie" }, { text: "Bedarf an sicherem intravenösem Zugang bei passender Indikation" }], source: "Eine lokale Infektion oder Verletzung ist eine Kontraindikation für den gewählten Punktionsort.", difficulty: 3 },
  { id: "lae-sc-16", prompt: "Welche Vorgehensweise ist bei einem schwierigen intravenösen Zugang am ehesten angezeigt?", options: [{ text: "Erfolg durch sichere Lage und freien Lauf kontrollieren; nach maximal zwei Wiederholungen Alternativen prüfen", correct: true }, { text: "Erfolg ausschließlich an sichtbarem Blutrückfluss festmachen und beliebig oft erneut punktieren" }, { text: "Bei kritischen Patienten grundsätzlich auf jede Alternative zum peripheren Zugang verzichten" }, { text: "Nach einem Fehlversuch die Maßnahme ohne weitere Lagekontrolle als erfolgreich dokumentieren" }], source: "Die VFA verlangt Erfolgskontrolle und begrenzt die Wiederholungen; anschließend sind Alternativen zu prüfen.", difficulty: 3 },
  { id: "lae-sc-17", prompt: "Welche Entscheidung ist bei einem kreislaufinstabilen LAE-Verdacht mit Synkope und Hypotonie am besten begründet?", options: [{ text: "Notarztnachforderung nach L5 früh prüfen und parallel die zeitkritische Transportplanung fortführen", correct: true }, { text: "Transport bis zum beweisenden EKG-Zeichen aufschieben" }, { text: "Notarzt nur nach gesicherter klinischer Diagnose in der Zielklinik nachfordern" }, { text: "Auf Monitoring verzichten, solange die Sauerstoffsättigung messbar ist" }], source: "L5 und der Notarztindikationskatalog werden früh mit der klinischen Kritikalität abgeglichen; die Transportplanung läuft parallel.", difficulty: 3 },
  { id: "lae-sc-18", prompt: "Welche Aussage verbindet das Wirkprinzip der Lyse mit der Thüringer Anlage B2A korrekt?", options: [{ text: "Plasminogen wird zu Plasmin aktiviert, Plasmin spaltet Fibrin; Alteplase ist bei LAE in B2A nur für das NEF aufgeführt", correct: true }, { text: "Plasmin wird zu Plasminogen deaktiviert, dadurch wächst das Fibrinnetz; Alteplase ist eine regelhafte NotSan-Maßnahme" }, { text: "Fibrin wird zu Plasmin umgewandelt; Tenecteplase ist bei LAE ausdrücklich regulär zugelassen" }, { text: "Thrombozyten werden mechanisch aufgelöst; die Arzneimittelwahl ist unabhängig von der ärztlichen Indikation" }], source: "Fibrinolytika aktivieren Plasminogen zu Plasmin; Plasmin baut Fibrin ab. Die Thüringer Anlage B2A kennzeichnet Alteplase bei LAE als nur NEF.", difficulty: 3 },
  ...supplementalQuestions.lae,
];

const nierensteinkolikQuestions: MultipleChoiceQuestion[] = [
 { id:"nieren-q-01", mode:"multiple", prompt:"Welche Aussagen beschreiben die Nierensteinkolik fachlich korrekt?", options:[{text:"Sie entsteht typischerweise durch eine steinbedingte Harnleiterobstruktion",correct:true},{text:"Der Schmerz zeigt häufig wellenförmige Spitzen, kann zwischen den Spitzen aber fortbestehen",correct:true},{text:"Jeder symptomlose Stein im Nierenparenchym ist bereits eine Kolik"},{text:"Eine bakterielle Nierenentzündung ist definitionsgemäß die alleinige Ursache"}], source:"Die typische Kolik entsteht durch akute Abflussbehinderung mit Druck, Dehnung und gesteigerter Harnleiterperistaltik.", difficulty:1 },
 { id:"nieren-q-02", mode:"multiple", prompt:"Welche Aufgaben übernimmt die Niere?", options:[{text:"Regulation von Wasser und Elektrolyten",correct:true},{text:"Reninfreisetzung und Erythropoetinbildung",correct:true},{text:"Beteiligung an Säure-Basen-Haushalt und Vitamin-D-Aktivierung",correct:true},{text:"Bildung von Aldosteron in der Nierenrinde"}], source:"Aldosteron entsteht in der Nebennierenrinde; alle übrigen Aussagen sind Nierenfunktionen.", difficulty:1 },
 { id:"nieren-q-03", mode:"multiple", prompt:"Welche Aussagen zur renalen Rückresorption sind richtig?", options:[{text:"Stoffe werden aus dem Tubuluslumen zurück in die Blutbahn transportiert",correct:true},{text:"Sie trägt dazu bei, Wasser, Elektrolyte und verwertbare Substanzen im Körper zu halten",correct:true},{text:"Blutzellen werden dabei regelhaft in die Bowman-Kapsel filtriert"},{text:"Sie bezeichnet ausschließlich die Entleerung der Harnblase"}], source:"Rückresorbierte Stoffe gelangen aus dem Tubulus zurück in die Blutbahn und werden dem Körper erhalten.", difficulty:1 },
 { id:"nieren-q-04", mode:"multiple", prompt:"Welche Orte gelten klassisch als Harnleiterengstellen?", options:[{text:"Übergang vom Nierenbecken in den Harnleiter",correct:true},{text:"Überkreuzung der Iliakalgefäße",correct:true},{text:"Eintritt in die Blasenwand",correct:true},{text:"Übergang der Harnröhre in die Außenhaut"}], source:"Die drei klassischen Engstellen liegen am Nierenbeckenabgang, an den Iliakalgefäßen und intramural an der Blase.", difficulty:1 },
 { id:"nieren-q-05", mode:"multiple", prompt:"Welche Aussagen zur Steinbildung sind korrekt?", options:[{text:"Übersättigung des Urins kann Kristallbildung und anschließende Aggregation begünstigen",correct:true},{text:"Geringes Urinvolumen sowie pH- und Stoffwechselveränderungen können die Entstehung fördern",correct:true},{text:"Filtrierte Erythrozyten sind der regelhafte Ausgangsstoff jedes Harnsteins"},{text:"Harnleiterperistaltik führt unabhängig von weiteren Faktoren immer zur Steinbildung"}], source:"Steine entstehen aus übersättigtem Urin über Kristallbildung und Kristallwachstum; mehrere individuelle Faktoren beeinflussen das Risiko.", difficulty:1 },
 { id:"nieren-q-06", mode:"multiple", prompt:"Welche Beschwerden passen zur Harnleiterkolik?", options:[{text:"Wellenförmiger Flankenschmerz mit Ausstrahlung",correct:true},{text:"Motorische Unruhe und Übelkeit",correct:true},{text:"Hämaturie oder lageabhängige Miktionsbeschwerden",correct:true},{text:"Fehlende Makrohämaturie schließt einen Stein sicher aus"}], source:"Typische Beschwerden stützen die Arbeitsdiagnose; sichtbares Blut kann fehlen.", difficulty:1 },
 { id:"nieren-q-07", mode:"multiple", prompt:"Welche Aussagen grenzen Harnstau und Harnverhalt korrekt voneinander ab?", options:[{text:"Harnstau ist ein Rückstau oberhalb einer Abflussbehinderung",correct:true},{text:"Harnverhalt betrifft die unzureichende oder unmögliche Entleerung der Harnblase",correct:true},{text:"Eine einseitige Obstruktion führt zwingend sofort zur Anurie"},{text:"Harnstau bezeichnet ausschließlich häufige Miktionen kleiner Mengen"}], source:"Die Begriffe beschreiben verschiedene Orte und Mechanismen; bei einseitigem Stau kann die Gegenseite weiter Urin bilden.", difficulty:2 },
 { id:"nieren-q-08", mode:"multiple", prompt:"Fall: Starke wellenförmige Flankenschmerzen, Unruhe und Übelkeit bei stabilem Kreislauf. Welche Entscheidungen sind begründet?", options:[{text:"Nierensteinkolik als Arbeitsdiagnose formulieren und cABCDE durchführen",correct:true},{text:"Symptomtherapie überwachen und gefährliche Differenzialdiagnosen parallel weiter prüfen",correct:true},{text:"Den Stein als sicher bewiesen ansehen und die weitere Untersuchung beenden"},{text:"Eine forcierte Infusion zum Ausspülen beginnen"}], source:"Die Konstellation passt zur Nierensteinkolik, beweist sie aber nicht; gefährliche Ursachen bleiben zu prüfen.", difficulty:2 },
 { id:"nieren-q-09", mode:"multiple", prompt:"Welche Befunde sind Warnzeichen einer komplizierten Konstellation?", options:[{text:"Fieber oder Schüttelfrost",correct:true},{text:"Hypotonie oder Bewusstseinsänderung",correct:true},{text:"Anurie oder bekannte Einzelniere",correct:true},{text:"Gut beherrschbarer Schmerz ohne Begleitzeichen"}], source:"Infektion, Instabilität, Anurie, Einzelniere und unbeherrschbarer Schmerz erhöhen die Dringlichkeit.", difficulty:2 },
 { id:"nieren-q-10", mode:"multiple", prompt:"Fall: Flankenschmerz mit Fieber, Schüttelfrost und Kreislaufverschlechterung. Welche Prioritäten gelten?", options:[{text:"Eine infizierte Abflussbehinderung mit Sepsisverdacht annehmen und stabilisieren",correct:true},{text:"Dringliche urologische Zielversorgung mit möglicher Entlastung und klinischer Antibiotikatherapie organisieren",correct:true},{text:"Den Transport bis zum Auftreten sichtbarer Hämaturie zurückstellen"},{text:"Eine Infektion ausschließen, weil der Schmerz kolikartig ist"}], source:"Eine infizierte Abflussbehinderung ist ein urologischer Notfall mit Bedarf an rascher Entlastung und Antibiotikatherapie in der Klinik.", difficulty:2 },
 { id:"nieren-q-11", mode:"multiple", prompt:"Welche Elemente gehören zur sinnvollen präklinischen Beurteilung?", options:[{text:"cABCDE sowie serielle Vitalwerte, Temperatur und NRS",correct:true},{text:"OPQRST, gezielte urologische Anamnese und wiederholte klinische Reevaluation",correct:true},{text:"Ausschließliches Beklopfen des Nierenlagers zur Diagnosesicherung"},{text:"Verzicht auf die Blutdruckmessung bei normaler Sauerstoffsättigung"}], source:"Systematische Beurteilung und Verlaufskontrolle verhindern, dass Schock, Sepsis oder gefährliche Alternativen übersehen werden.", difficulty:2 },
 { id:"nieren-q-12", mode:"multiple", prompt:"Welche Aussagen zur Therapie sind korrekt?", options:[{text:"Analgesie früh, überwacht und nach gültiger Vorgabe",correct:true},{text:"Antiemese bei entsprechender Symptomatik",correct:true},{text:"Flüssigkeit bedarfsgerecht bei Verlust/Kreislaufproblem",correct:true},{text:"Diuretika routinemäßig zum Ausspülen"}], source:"Symptome werden behandelt; forcierte Flüssigkeit oder Diuretika allein zum Ausspülen sind nicht angezeigt.", difficulty:2 },
 { id:"nieren-q-13", mode:"multiple", prompt:"Fall: Ein älterer Patient hat plötzlich Rücken-/Bauchschmerz und Hypotonie. Welche Schlussfolgerungen sind geboten?", options:[{text:"Aortenaneurysma oder Aortendissektion als lebensbedrohliche Alternative priorisieren",correct:true},{text:"Die Kreislaufinstabilität als Red Flag behandeln und eine zeitkritische Versorgung einleiten",correct:true},{text:"Eine unkomplizierte Kolik allein aufgrund des Alters als bewiesen ansehen"},{text:"Wegen fehlender Hämaturie von einem harmlosen muskulären Schmerz ausgehen"}], source:"Plötzlicher Rücken-, Bauch- oder Flankenschmerz mit Instabilität verlangt die Prüfung einer akuten Aortenerkrankung.", difficulty:3 },
 { id:"nieren-q-14", mode:"multiple", prompt:"Fall: Nahezu fehlende Urinausscheidung bei bekannter Einzelniere und Flankenschmerz. Welche Aussagen sind richtig?", options:[{text:"Eine funktionsbedrohende Obstruktion muss nach Stabilisierung zeitkritisch abgeklärt werden",correct:true},{text:"Bei einer Einzelniere fehlt die Möglichkeit der Kompensation durch die Gegenseite",correct:true},{text:"Abwarten ist vertretbar, weil eine zweite Niere die Ausscheidung übernimmt"},{text:"Der Befund beweist ohne weitere Untersuchung einen Harnverhalt der Blase"}], source:"Bei Einzelniere fehlt eine kompensierende Gegenseite; Anurie beziehungsweise nahezu fehlende Ausscheidung ist ein Warnzeichen.", difficulty:3 },
 { id:"nieren-q-15", mode:"multiple", prompt:"Welche Aussagen zur medikamentösen Einordnung stimmen?", options:[{text:"EAU empfiehlt NSAR bei geeigneten Patienten als erste Wahl",correct:true},{text:"Nierenfunktion, Risiken und Kontraindikationen beeinflussen die Auswahl",correct:true},{text:"Lokale VFA und Fachinformation bleiben maßgeblich",correct:true},{text:"Spasmolytika zusätzlich zu NSAR haben laut EAU immer einen bewiesenen Zusatznutzen"}], source:"Allgemeine Evidenz und lokale Vorgaben sind zu trennen; ein Zusatznutzen von Spasmolytika zu NSAR ist dort nicht belegt.", difficulty:3 },
 { id:"nieren-q-16", mode:"multiple", prompt:"Welche Aussagen zu Metamizol sind fachlich korrekt?", options:[{text:"Pyrazolon-Nichtopioidanalgetikum mit analgetischer, antipyretischer und spasmolytischer Wirkung",correct:true},{text:"Langsame i.v.-Anwendung und Überwachung sind relevant",correct:true},{text:"Agranulozytose kann nach früherer problemloser Anwendung auftreten",correct:true},{text:"Agranulozytose ist sicher dosisabhängig und durch eine frühere Gabe ausgeschlossen"}], source:"Zu den Risiken gehören Hypotonie, Überempfindlichkeit und eine nicht dosisabhängige Agranulozytose.", difficulty:3 },
 { id:"nieren-q-17", mode:"multiple", prompt:"Welche Aussagen zum Bewegungsverhalten bei Kolik und Peritonealreizung sind korrekt?", options:[{text:"Motorische Unruhe passt eher zu einer Kolik, beweist sie aber nicht",correct:true},{text:"Bewegungsvermeidung kann für eine Peritonealreizung sprechen, ersetzt jedoch keine Untersuchung",correct:true},{text:"Unruhe sichert die Diagnose eines Harnleitersteins"},{text:"Das Bewegungsverhalten macht cABCDE und Differenzialdiagnostik entbehrlich"}], source:"Das Bewegungsverhalten liefert Hinweise, ist aber kein zuverlässiger Einzeltest.", difficulty:3 },
 { id:"nieren-q-18", mode:"multiple", prompt:"Was gehört in Transportentscheidung und SINNHAFT-Übergabe?", options:[{text:"Warnzeichen, Einzelniere und letzte Miktion/Urinmenge",correct:true},{text:"Ausgangs-NRS, Vitalverlauf, Maßnahmen und Wirkung",correct:true},{text:"Zielklinik mit zeitnaher Urologie bei komplizierter Lage",correct:true},{text:"Nur die ungesicherte Diagnose ohne Differenzialdiagnosen"}], source:"Eine strukturierte Übergabe vermittelt Befunde, Risiken, Verlauf, Therapieansprechen und die begründete Zielwahl.", difficulty:3 },
  ...supplementalQuestions.nierensteinkolik,
];

const hypoglykaemieQuestions: MultipleChoiceQuestion[] = [
  { id: "hypo-q-01", mode: "multiple", prompt: "Welche Aussagen bilden die Blutzucker-Richtwerte dieser Lernunterlage korrekt ab?", options: [{ text: "Unter 50 mg/dl (etwa 2,8 mmol/l) gilt als Richtwert", correct: true }, { text: "Begleitsymptome können bereits bei 60–80 mg/dl auftreten", correct: true }, { text: "Unter 80 mg/dl ist immer eine schwere Hypoglykämie bewiesen" }, { text: "Der Messwert ist bedeutungslos, wenn autonome Zeichen fehlen" }], source: "Als Richtwert gilt < 50 mg/dl beziehungsweise etwa 2,8 mmol/l. Beschwerden können individuell bereits bei 60–80 mg/dl beginnen.", difficulty: 1 },
  { id: "hypo-q-02", mode: "multiple", prompt: "Welche Zuordnungen der endokrinen Pankreaszellen sind korrekt?", options: [{ text: "β-Zellen bilden Insulin", correct: true }, { text: "α-Zellen bilden Glukagon", correct: true }, { text: "δ-Zellen bilden Somatostatin", correct: true }, { text: "Azini bilden Insulin und geben es in den Ductus pancreaticus ab" }], source: "In den Langerhans-Inseln bilden β-Zellen Insulin, α-Zellen Glukagon und δ-Zellen Somatostatin.", difficulty: 1 },
  { id: "hypo-q-03", mode: "multiple", prompt: "Welcher Mechanismus erklärt die neurologischen Ausfälle bei ausgeprägter Hypoglykämie am unmittelbarsten?", options: [{ text: "Zerebraler Glukosemangel stört die Energiegewinnung und damit die neuronale Funktion", correct: true }, { text: "Glukagon blockiert die Sauerstoffdiffusion an der Alveole" }, { text: "Insulin verschließt mechanisch die Hirnarterien" }, { text: "Eine Hyperkapnie entleert die Glykogenspeicher der Schädelknochen" }], source: "Das Gehirn ist auf Glukose angewiesen; der Energiemangel führt bis zum Ausfall von Schutzreflexen und zur Zellschädigung.", difficulty: 1 },
  { id: "hypo-q-04", mode: "multiple", prompt: "Welche Befunde gehören typischerweise zu den autonomen Warnzeichen?", options: [{ text: "Schwitzen und Blässe", correct: true }, { text: "Zittern und Heißhunger", correct: true }, { text: "Tachykardie und Unruhe", correct: true }, { text: "Persistierende Hemiplegie als ausschließlich autonomes Zeichen" }], source: "Autonome Zeichen umfassen unter anderem Schwitzen, Blässe, Zittern, Heißhunger, Unruhe und Tachykardie.", difficulty: 1 },
  { id: "hypo-q-05", mode: "multiple", prompt: "Welche Messstrategie ist bei ungeklärter Bewusstseinsstörung korrekt?", options: [{ text: "Blutzucker früh aus kapillärem Blut bestimmen und nach der Intervention erneut messen", correct: true }, { text: "Erst nach Ausschluss eines Schlaganfalls messen" }, { text: "Den Kontrollwert aus der laufenden Infusionsleitung entnehmen" }, { text: "Bei fehlendem Heißhunger auf die Messung verzichten" }], source: "Die frühe kapilläre BZ-Messung gehört zur Beurteilung; Kontrollwerte werden nicht aus einer Flexüle gewonnen.", difficulty: 1 },
  { id: "hypo-q-06", mode: "multiple", prompt: "Welche Konstellationen können bei behandelten Diabetiker:innen eine Hypoglykämie auslösen?", options: [{ text: "Insulindosis ohne passende Nahrungsaufnahme", correct: true }, { text: "Ungewohnte körperliche Belastung", correct: true }, { text: "Alkohol oder Gastroenteritis", correct: true }, { text: "Eine regelrechte Mahlzeit bei unveränderter Therapie schließt jede Hypoglykämie sicher aus" }], source: "Auslöser sind besonders ein Missverhältnis aus Medikament, Nahrung und Verbrauch sowie Alkohol, Erkrankung oder Pumpenproblem.", difficulty: 1 },
  { id: "hypo-q-07", mode: "multiple", prompt: "Ein wacher, kooperativer Erwachsener hat typische Hypoglykämie-Symptome und 42 mg/dl. Welche Behandlung ist angezeigt?", options: [{ text: "100 ml Glukose 20 % oder eine entsprechende Substitution per os, danach kapilläre Kontrolle", correct: true }, { text: "Orale Gabe wegen Aspirationsgefahr grundsätzlich vermeiden" }, { text: "Sofort 2 ml/kgKG Glukose 20 % intravenös ohne Zugangskontrolle" }, { text: "Erst transportieren und in der Klinik behandeln" }], source: "Bei Wachheit und Kooperation sieht VFA 27 eine orale Gabe von 20 g Glukose und anschließend eine kapilläre Kontrolle vor.", difficulty: 2 },
  { id: "hypo-q-08", mode: "multiple", prompt: "Welche Befunde sprechen für eine neuroglykopenische Beteiligung?", options: [{ text: "Verwirrtheit oder atypisches Verhalten", correct: true }, { text: "Sprach- oder Sehstörung", correct: true }, { text: "Krampfanfall oder Bewusstlosigkeit", correct: true }, { text: "Isolierter Heißhunger ohne neurologische Veränderung" }], source: "Neuroglykopenische Zeichen reichen von kognitiver und fokaler Störung bis zu Krampf und Bewusstlosigkeit.", difficulty: 2 },
  { id: "hypo-q-09", mode: "multiple", prompt: "Nach Glukose normalisiert sich der BZ, die Aphasie bleibt jedoch bestehen. Welche Schlussfolgerung ist am besten begründet?", options: [{ text: "Die Hypoglykämie wurde behandelt; ein Schlaganfall oder eine andere Ursache muss weiterverfolgt werden", correct: true }, { text: "Der Normalwert beweist, dass keine weitere neurologische Diagnostik nötig ist" }, { text: "Persistierende Aphasie ist eine erwartete autonome Reaktion" }, { text: "Die Glukosegabe muss ohne erneute klinische Prüfung beliebig oft wiederholt werden" }], source: "Nach Behandlung erfolgt die Re-Evaluation. Persistierende Defizite verlangen die weitere Suche nach Differenzialdiagnosen.", difficulty: 2 },
  { id: "hypo-q-10", mode: "multiple", prompt: "Welche Punkte müssen vor einer intravenösen Glukosegabe besonders gesichert sein?", options: [{ text: "Sicherer Gefäßzugang mit freiem Lauf", correct: true }, { text: "Absaug- und Atemwegsbereitschaft bei eingeschränkter Vigilanz", correct: true }, { text: "Ausgangswert und klinischer Befund für die Verlaufskontrolle", correct: true }, { text: "Die Glukose darf bevorzugt paravasal gegeben werden, um Venenreizungen zu vermeiden" }], source: "Ein sicherer Zugang schützt vor Gewebsnekrose; zugleich müssen Atemweg, Ausgangsbefund und Verlauf kontrolliert werden.", difficulty: 2 },
  { id: "hypo-q-11", mode: "multiple", prompt: "Welche Kombination trennt Typ-1- und Typ-2-Diabetes korrekt, ohne die akute Hypoglykämie falsch zu erklären?", options: [{ text: "Typ 1: autoimmune β-Zell-Zerstörung und absoluter Insulinmangel; Typ 2: Insulinresistenz plus Sekretionsstörung", correct: true }, { text: "Typ 1: Insulinresistenz; Typ 2: vollständige autoimmune β-Zell-Zerstörung" }, { text: "Beide Typen verursachen Hypoglykämie ausschließlich durch körpereigene Insulinüberproduktion" }, { text: "Der Diabetestyp ersetzt die Prüfung von Medikament, Nahrung und Belastung" }], source: "Typ 1 und Typ 2 unterscheiden sich in der Grunderkrankung; die akute Hypoglykämie wird meist durch ein Therapie-Nahrungs-Verbrauchs-Missverhältnis ausgelöst.", difficulty: 2 },
  { id: "hypo-q-12", mode: "multiple", prompt: "Welche Maßnahmen gehören zur sicheren Verlaufsbeobachtung nach zunächst erfolgreicher Glukosegabe?", options: [{ text: "Wiederholte kapilläre BZ-Kontrolle", correct: true }, { text: "Neurologische und allgemeine klinische Reevaluation", correct: true }, { text: "Ursachensuche sowie Transport- und Überwachungsentscheidung", correct: true }, { text: "Beendigung jeder Beobachtung unmittelbar nach dem ersten Normalwert" }], source: "Glukose wirkt kurz; deshalb müssen BZ, Klinik, Ursache und Transportfähigkeit weiter beurteilt werden.", difficulty: 2 },
  { id: "hypo-q-13", mode: "multiple", prompt: "Eine bewusstlose erwachsene Patientin hat 31 mg/dl und einen sicher laufenden i.v. Zugang. Was ist bei schwerer Hypoglykämie zunächst vorgesehen?", options: [{ text: "100 ml Glukose 20 % (= 20 g) langsam intravenös, danach kapilläre Kontrolle", correct: true }, { text: "100 ml Glukose 40 % als Bolus ohne Kontrolle" }, { text: "Orale Glukose trotz fehlender Schutzreflexe" }, { text: "2 ml/kgKG Glukose 20 % nach dem Kinderalgorithmus" }], source: "Bei fehlender Wachheit werden 100 ml Glukose 20 % langsam intravenös über einen sicheren Zugang gegeben und anschließend kontrolliert.", difficulty: 3 },
  { id: "hypo-q-14", mode: "multiple", prompt: "Trotz initialer Behandlung bessert sich die Bewusstseinslage nicht. Welche Schritte sind gleichzeitig begründet?", options: [{ text: "Kapillären BZ erneut kontrollieren", correct: true }, { text: "Nach VFA eine einmalige weitere intravenöse Gabe prüfen", correct: true }, { text: "Apoplex, Trauma, Intoxikation, Infekt und Krampfanfall weiter abklären", correct: true }, { text: "Monitoring und Transport bis zur vollständigen Diagnose am Einsatzort aussetzen" }], source: "VFA 27 verbindet die einmalige Wiederholung bei fehlender Besserung mit der Suche nach anderen Ursachen, Überwachung und Transport.", difficulty: 3 },
  { id: "hypo-q-15", mode: "multiple", prompt: "Warum kann eine Glukosegabe trotz klinischer Besserung einen erneuten Abfall nicht verhindern?", options: [{ text: "Glukose wird direkt verwertet und wirkt kurz; die fortbestehende Ursache kann den BZ erneut senken", correct: true }, { text: "Intravenöse Glukose wird grundsätzlich nicht metabolisiert" }, { text: "Insulin wird durch Glukose dauerhaft neutralisiert" }, { text: "Ein erster Normalwert beendet jede Wirkung blutzuckersenkender Medikamente" }], source: "Die Wirkung ist kurz; ohne Beseitigung der Ursache kann der Blutzucker erneut abfallen.", difficulty: 3 },
  { id: "hypo-q-16", mode: "multiple", prompt: "Welche Risiken müssen bei einer schweren Hypoglykämie mit Krampfanfall aktiv mitgedacht werden?", options: [{ text: "Aspiration und Verlust der Schutzreflexe", correct: true }, { text: "Trauma und Hypothermie", correct: true }, { text: "Rhythmusstörung bis Herz-Kreislauf-Stillstand", correct: true }, { text: "Sicherer Ausschluss einer Intoxikation durch den niedrigen BZ" }], source: "Krampf, Aspiration, Verletzung, Hypothermie, Rhythmusstörung und Kreislaufstillstand gehören zu den vitalen Gefahren.", difficulty: 3 },
  { id: "hypo-q-17", mode: "multiple", prompt: "Ein 38-kg-Kind ist nicht wach und hat 2,7 mmol/l. Welche Anfangsdosis gilt bei kindlicher Hypoglykämie?", options: [{ text: "2 ml/kgKG Glukose 20 % langsam intravenös", correct: true }, { text: "100 ml Glukose 20 % unabhängig vom Gewicht" }, { text: "1 ml/kgKG Glukose 20 % als erste Dosis" }, { text: "Orale Gabe trotz fehlender Wachheit" }], source: "VFA 28 sieht bei Kindern unter 50 kg initial 2 ml/kgKG Glukose 20 % i.v. vor; bei fehlender Besserung folgt 1 ml/kgKG.", difficulty: 3 },
  { id: "hypo-q-18", mode: "multiple", prompt: "Welche Dokumentation ermöglicht eine fachlich belastbare Übergabe nach schwerer Hypoglykämie?", options: [{ text: "Ausgangswert, Messort und klinischer Ausgangsbefund", correct: true }, { text: "Applikationsweg, Menge, Zeitpunkt und sichere Zugangslage", correct: true }, { text: "Kontrollwerte, neurologischer Verlauf, vermutete Ursache und Begleitmedikation", correct: true }, { text: "Nur der letzte Normalwert ohne Angaben zum Verlauf" }], source: "Die Übergabe braucht Ausgangsbefund, Intervention, Kontrollwerte, Wirkung, vermutete Ursache und Verlauf.", difficulty: 3 },
  ...supplementalQuestions.hypoglykaemie,
];

const hodentorsionQuestions: MultipleChoiceQuestion[] = [
  { id: "hoden-q-01", mode: "multiple", prompt: "Welche Aussagen beschreiben die Hodentorsion korrekt?", options: [{ text: "Hoden und Samenstrang können sich teilweise oder vollständig um die eigene Achse drehen", correct: true }, { text: "Die Gefäßbeeinträchtigung kann über eine Ischämie in eine irreversible Nekrose übergehen", correct: true }, { text: "Es handelt sich primär um eine bakterielle Entzündung des Nebenhodens" }, { text: "Ein unauffälliger Urinstatus schließt die Diagnose mit hoher Sicherheit aus" }], source: "Die Hodentorsion ist die axiale Drehung von Hoden und Samenstrang mit Durchblutungsstörung bis zur Nekrose; Labor und Urin sind häufig nicht wegweisend.", difficulty: 1 },
  { id: "hoden-q-02", mode: "multiple", prompt: "Welche Strukturen und Funktionen sind für das Verständnis der Hodentorsion wesentlich?", options: [{ text: "Der Samenstrang enthält unter anderem Samenleiter, Blutgefäße und Nerven", correct: true }, { text: "Der Nebenhoden dient Reifung und Speicherung der Spermien", correct: true }, { text: "Der Hoden bildet Spermien und Testosteron", correct: true }, { text: "Der Musculus cremaster bildet die Spermien und gibt sie direkt in die Harnröhre ab" }], source: "Hoden, Nebenhoden, Samenleiter und die im Samenstrang verlaufenden Gefäße erklären Funktion und Schädigungsmechanismus.", difficulty: 1 },
  { id: "hoden-q-03", mode: "multiple", prompt: "Welche Stationen gehören zur typischen vaskulären Schädigungskaskade?", options: [{ text: "Venöse Abflussbehinderung mit Stauung und Schwellung", correct: true }, { text: "Nachfolgende Einschränkung der arteriellen Versorgung", correct: true }, { text: "Ischämie mit möglicher irreversibler Nekrose", correct: true }, { text: "Primär gesteigerter arterieller Zustrom mit dauerhafter Hyperperfusion" }], source: "Die Rotation behindert zunächst den venösen Rückstrom; Schwellung und Druck beeinträchtigen anschließend den arteriellen Zufluss.", difficulty: 1 },
  { id: "hoden-q-04", mode: "multiple", prompt: "Welche Konstellationen passen zu Auftreten und Auslösern einer Hodentorsion?", options: [{ text: "Plötzlicher Beginn im Schlaf ohne erinnerliches Trauma", correct: true }, { text: "Beginn bei Sport oder nach äußerem Reiz mit kräftiger Cremasterreaktion", correct: true }, { text: "Häufigkeit im Säuglingsalter sowie in Pubertät und jungem Erwachsenenalter", correct: true }, { text: "Ausschließlich Patienten über 65 Jahre nach Harnwegsinfekt" }], source: "Die Torsion kann idiopathisch im Schlaf, bei Sport, Trauma oder erotischer Aktivität auftreten; typische Altersgipfel liegen früh im Leben.", difficulty: 1 },
  { id: "hoden-q-05", mode: "multiple", prompt: "Welche Befunde stützen bei akutem Skrotalschmerz die Arbeitsdiagnose Hodentorsion?", options: [{ text: "Plötzlicher starker einseitiger Schmerz mit Übelkeit oder Erbrechen", correct: true }, { text: "Hochstand und deutlicher Seitenunterschied des betroffenen Hodens", correct: true }, { text: "Schwellung, Spannung und ausgeprägte Druckempfindlichkeit", correct: true }, { text: "Schmerzfreiheit bei jeder Bewegung als typischer Leitsymptombefund" }], source: "Akuter Schmerz, Hochstand, Schwellung und vegetative Begleitzeichen bilden die typische klinische Konstellation.", difficulty: 1 },
  { id: "hoden-q-06", mode: "multiple", prompt: "Welche Aussagen zu Ger-, Brunzel- und Prehn-Zeichen sind richtig?", options: [{ text: "Das Brunzel-Zeichen bezeichnet den Hochstand des betroffenen Hodens", correct: true }, { text: "Das Ger-Zeichen beschreibt eine Einziehung beziehungsweise Verkürzung der Skrotalhaut", correct: true }, { text: "Eine Schmerzabnahme beim Anheben wird traditionell als positives Prehn-Zeichen bezeichnet und spricht eher für eine Epididymitis", correct: true }, { text: "Ein positives oder negatives Prehn-Zeichen schließt eine Hodentorsion sicher aus" }], source: "Die klinischen Zeichen können den Verdacht lenken, sind aber einzeln nicht zuverlässig genug, um eine Hodentorsion sicher ein- oder auszuschließen.", difficulty: 1 },
  { id: "hoden-q-07", mode: "multiple", prompt: "Ein 16-Jähriger klagt nur über plötzlich einsetzenden Unterbauch- und Leistenschmerz mit Erbrechen. Welche Konsequenzen sind begründet?", options: [{ text: "Die Genitalregion diskret in die fokussierte Untersuchung einbeziehen", correct: true }, { text: "Eine Hodentorsion trotz fehlender spontaner Angabe von Hodenschmerz mitdenken", correct: true }, { text: "Beginn und frühere selbstlimitierte Episoden exakt erfragen", correct: true }, { text: "Eine urologische Ursache erst nach unauffälligem Abdomen-CT erwägen" }], source: "Eine Hodentorsion kann sich als Unterbauch- oder Leistenschmerz präsentieren; die Zeitachse und urologische Untersuchung bleiben entscheidend.", difficulty: 2 },
  { id: "hoden-q-08", mode: "multiple", prompt: "Welche Anamnesepunkte beeinflussen die präklinische Entscheidung besonders?", options: [{ text: "Exakter Symptombeginn und Verlauf", correct: true }, { text: "Frühere gleichartige Episoden und urologische Vorgeschichte", correct: true }, { text: "Letzte Nahrungsaufnahme wegen möglicher sofortiger Operation", correct: true }, { text: "Erstmalige Schulnote in Biologie ohne Bezug zum Ereignis" }], source: "Zeitpunkt, Verlauf, Rezidive, Vorgeschichte, Auslöser und Nüchternheit sind für Verdacht, Dringlichkeit und Klinikübergabe relevant.", difficulty: 2 },
  { id: "hoden-q-09", mode: "multiple", prompt: "Welche Aussagen zur klinischen Diagnostik und Sonografie treffen zu?", options: [{ text: "Die Duplexsonografie wird im Seitenvergleich beurteilt", correct: true }, { text: "Fehlende oder verminderte Perfusion kann die Torsion stützen", correct: true }, { text: "Ein Whirlpool-Zeichen kann einen verdrehten Samenstrang darstellen", correct: true }, { text: "Nachweisbare arterielle Restperfusion schließt eine partielle Torsion sicher aus" }], source: "Seitenvergleich, Perfusion und Whirlpool-Zeichen sind hilfreich; bei früher oder partieller Torsion kann Restperfusion bestehen.", difficulty: 2 },
  { id: "hoden-q-10", mode: "multiple", prompt: "Welche Differenzialdiagnosen müssen beim akuten Skrotum beziehungsweise ausstrahlenden Leistenschmerz berücksichtigt werden?", options: [{ text: "Hydatidentorsion", correct: true }, { text: "Epididymitis oder Orchitis", correct: true }, { text: "Trauma oder Nierenkolik", correct: true }, { text: "Eine unkomplizierte Myopie als typische Ursache des akuten Skrotums" }], source: "Hydatidentorsion, Entzündungen, Trauma, akutes Abdomen und Nierenkolik gehören zu den relevanten Differenzialdiagnosen.", difficulty: 2 },
  { id: "hoden-q-11", mode: "multiple", prompt: "Welche präklinischen Maßnahmen laufen bei relevantem Torsionsverdacht sinnvoll parallel?", options: [{ text: "cABCDE, Monitoring und symptomorientierte Stabilisierung", correct: true }, { text: "OPQRST/SAMPLERS und schonender lokaler Befund im Seitenvergleich", correct: true }, { text: "Analgesie und frühzeitige Anmeldung in einer Klinik mit Urologie und OP-Möglichkeit", correct: true }, { text: "Abwarten auf eine spontane Schmerzfreiheit vor Beginn der Transportplanung" }], source: "Strukturierte Erstversorgung, fokussierte Anamnese, Analgesie und zeitkritische Transportorganisation erfolgen parallel.", difficulty: 2 },
  { id: "hoden-q-12", mode: "multiple", prompt: "Welche Aussagen zur Bedeutung des 4–6-Stunden-Fensters sind fachlich richtig?", options: [{ text: "Mit zunehmender Ischämiedauer sinkt die Wahrscheinlichkeit des Hodenerhalts", correct: true }, { text: "Vermeidbare Diagnostik- und Transportverzögerungen sind zu reduzieren", correct: true }, { text: "Ein klinisch relevanter Verdacht rechtfertigt die dringliche urologische Vorstellung", correct: true }, { text: "Vor Ablauf von sechs Stunden besteht grundsätzlich kein Risiko einer Gewebeschädigung" }], source: "Vier bis sechs Stunden sind ein kritisches Orientierungsfenster, keine garantierte schadensfreie Frist.", difficulty: 2 },
  { id: "hoden-q-13", mode: "multiple", prompt: "Welche Grundsätze gelten bei starken Schmerzen und gleichzeitigem Verdacht auf Hodentorsion?", options: [{ text: "cABCDE und OPQRST werden strukturiert durchgeführt", correct: true }, { text: "Die Analgesie wird in die zeitkritische Transportorganisation integriert", correct: true }, { text: "Kontinuierliches Monitoring und Transport werden auch nach Schmerzlinderung fortgeführt", correct: true }, { text: "Die definitive urologische Versorgung darf bis zur vollständigen Schmerzfreiheit zurückgestellt werden" }], source: "Schmerztherapie, Überwachung und zeitkritischer Transport laufen parallel; eine Symptomverbesserung hebt die Dringlichkeit nicht auf.", difficulty: 3 },
  { id: "hoden-q-14", mode: "multiple", prompt: "Welche Aussagen gelten bei Hodentorsion nach direktem Trauma mit NRS 9 für die präklinische Schmerztherapie?", options: [{ text: "Die traumatische Ursache führt in den Pfad für starke traumatische Schmerzen", correct: true }, { text: "Morphin kann entsprechend Indikation und Kontraindikationen relevant sein", correct: true }, { text: "Analgesie ersetzt weder urologische Voranmeldung noch zeitkritischen Transport", correct: true }, { text: "Eine Schmerzreduktion beweist, dass keine Torsion mehr besteht" }], source: "Bei traumatischer Ursache gilt der entsprechende Schmerzpfad; Symptomkontrolle ändert die urologische Zeitkritik nicht.", difficulty: 3 },
  { id: "hoden-q-15", mode: "multiple", prompt: "Bei welchen Situationen ist Esketamin zur Analgesie bei Erwachsenen vorgesehen?", options: [{ text: "Traumabedingter Schmerz", correct: true }, { text: "Transthorakale Schrittmachertherapie", correct: true }, { text: "Notfallkardioversion", correct: true }, { text: "Jeder atraumatische Skrotalschmerz unabhängig von der Ursache" }], source: "VFA 36 nennt traumabedingten Schmerz, transthorakale Schrittmachertherapie und Notfallkardioversion als Indikationen.", difficulty: 3 },
  { id: "hoden-q-16", mode: "multiple", prompt: "Welche Sicherheits- und Kontrollschritte gehören zur Esketamin-Analgesie?", options: [{ text: "Angepasste Sauerstoffgabe mit Ziel SpO₂ über 90 % und Beatmungsbereitschaft", correct: true }, { text: "EKG- und Blutdrucküberwachung", correct: true }, { text: "NRS-Kontrolle und Pflichtdokumentation nach den vorgegebenen Zeitintervallen", correct: true }, { text: "Verzicht auf Monitoring, sobald der Schmerz innerhalb von fünf Minuten sinkt" }], source: "VFA 36 verbindet Esketamin mit O₂-Anpassung, Beatmungsbereitschaft, EKG, RR, serieller NRS-Dokumentation, Monitoring und Transport.", difficulty: 3 },
  { id: "hoden-q-17", mode: "multiple", prompt: "Der Schmerz lässt während des Transports plötzlich deutlich nach. Welche Bewertungen bleiben richtig?", options: [{ text: "Eine spontane Detorsion ist möglich, beseitigt aber den Abklärungsbedarf nicht", correct: true }, { text: "Intermittierende Torsion mit erneuter Verdrehung bleibt möglich", correct: true }, { text: "Zeitpunkt und klinische Veränderung müssen dokumentiert und übergeben werden", correct: true }, { text: "Die Zielklinik kann wegen der Besserung ohne Rücksprache auf eine allgemeine Hausarztpraxis geändert werden" }], source: "Schmerzabnahme schließt die Torsion nicht sicher aus; Rezidiv oder Resttorsion bleiben möglich und verlangen urologische Abklärung.", difficulty: 3 },
  { id: "hoden-q-18", mode: "multiple", prompt: "Welche Übergabe zeigt bei vermuteter Hodentorsion die höchste fachliche Qualität?", options: [{ text: "Exakter Beginn, Verlauf, Seite, Ausstrahlung und Schmerzstärke", correct: true }, { text: "Inspektions- und Tastbefund einschließlich Hochstand und Seitenunterschied", correct: true }, { text: "Vegetative Zeichen, Vorereignisse, letzte Nahrungsaufnahme, Analgesie und Wirkung", correct: true }, { text: "Nur die Vermutung ‚akutes Skrotum‘ ohne Zeitangabe, Befunde oder Maßnahmen" }], source: "Die operative Zeitentscheidung braucht eine präzise Zeitachse, fokussierte Befunde, relevante Anamnese und den dokumentierten Maßnahmenverlauf.", difficulty: 3 },
  ...supplementalQuestions.hodentorsion,
];

const legacyTutorRoutes: Record<string, string> = {
  "Akutes Koronarsyndrom": "/muendlich/acs",
  "Apoplex": "/muendlich/apoplex",
  "Schädel-Hirn-Trauma": "/muendlich/sht",
  "Lungenarterienembolie": "/muendlich/lae",
  "Nierensteinkolik": "/muendlich/nierensteinkolik",
  "Hypoglykämie": "/muendlich/hypoglykaemie",
  "Hodentorsion": "/muendlich/hodentorsion",
};

function convertQuestionsToTutorKnowledge(topic: string, questions: readonly MultipleChoiceQuestion[]) {
  return questions.map((question) => ({
    id: `mc-${question.id}`,
    topic,
    area: `Multiple Choice · Schwierigkeit ${question.difficulty}`,
    question: question.prompt,
    answer: `${question.options.filter((option) => option.correct).map((option) => `• ${option.text}`).join("\n")}\n\nBegründung: ${question.source}`,
    href: legacyTutorRoutes[topic],
  }));
}

const legacyTutorKnowledge = [
  ...convertQuestionsToTutorKnowledge("Akutes Koronarsyndrom", acsMultipleChoiceQuestions),
  ...convertQuestionsToTutorKnowledge("Apoplex", apoplexMultipleChoiceQuestions),
  ...convertQuestionsToTutorKnowledge("Schädel-Hirn-Trauma", shtMultipleChoiceQuestions),
  ...convertQuestionsToTutorKnowledge("Lungenarterienembolie", laeMultipleChoiceQuestions),
  ...convertQuestionsToTutorKnowledge("Nierensteinkolik", nierensteinkolikQuestions),
  ...convertQuestionsToTutorKnowledge("Hypoglykämie", hypoglykaemieQuestions),
  ...convertQuestionsToTutorKnowledge("Hodentorsion", hodentorsionQuestions),
];

const totalQuestionCount = [schockQuestions, elektrounfallQuestions, anaphylaxieQuestions, barotraumaQuestions, beckentraumaQuestions, amputationsverletzungQuestions, instabileBradykardieQuestions, akutesAbdomenQuestions, pankreatitisQuestions, ulkusblutungQuestions, schussverletzungQuestions, stichverletzungQuestions, explosionsverletzungQuestions, alkoholintoxikationQuestions, opiatintoxikationQuestions, venenthromboseQuestions, pavkQuestions, myokardinfarktQuestions, polytraumaQuestions, bronchoQuestions, pneumonieQuestions, pseudokruppEpiglottitisQuestions, hypertensiverNotfallQuestions, vorhofflimmernQuestions, krampfanfallKindQuestions, krampfanfallQuestions, unterkuehlungQuestions, anginaPectorisQuestions, acsMultipleChoiceQuestions, apoplexMultipleChoiceQuestions, shtMultipleChoiceQuestions, laeMultipleChoiceQuestions, nierensteinkolikQuestions, hypoglykaemieQuestions, hodentorsionQuestions, hyperventilationQuestions, geburtQuestions, thoraxtraumaQuestions, abdominaltraumaQuestions, gallensteinkolikQuestions, wirbelsaeulentraumaQuestions, extremitaetentraumaQuestions, eugQuestions, lungenoedemQuestions, rippenfrakturQuestions, verbrennungQuestions, rechtskundeQuestions, kommunikationQuestions, organisationQuestions, qmQuestions, terminologyQuestions, medicalEnglishQuestions].reduce((sum, bank) => sum + bank.length, 0);

const additionalCorrectAnswers: Record<string, string> = {
  "acs-sc-01": "Bei STEMI und NSTEMI liegt ein Myokardinfarkt vor; die instabile Angina zeigt keine Infarktnekrose",
  "acs-sc-02": "Der Wechsel zur anaeroben Energiegewinnung fördert Laktatbildung und intrazelluläre Azidose",
  "acs-sc-03": "Der RIVA verläuft im vorderen Sulcus interventricularis und versorgt große Vorderwandanteile",
  "acs-sc-04": "Der Sinusknoten bildet unter physiologischen Bedingungen den primären Schrittmacher des Herzens",
  "acs-sc-05": "Ein ACS kann sich auch ohne ausgeprägten Thoraxschmerz durch Dyspnoe, Übelkeit oder Schwäche zeigen",
  "acs-sc-06": "Eine pathologische ST-Hebung muss in anatomisch benachbarten Ableitungen beurteilt werden",
  "acs-sc-07": "Diabetes, weibliches Geschlecht und Niereninsuffizienz erhöhen die Wahrscheinlichkeit einer atypischen Präsentation",
  "acs-sc-08": "Bei fortbestehendem Verdacht können Verlauf und erneute 12-Kanal-Ableitungen diagnostisch entscheidend sein",
  "acs-sc-09": "V3R/V4R und V7–V9 können bei passender Klinik zusätzliche Ischämiegebiete sichtbar machen",
  "acs-sc-10": "Klinischer Verlauf, Monitoring und eine geeignete Zielklinik bleiben trotz unauffälligem Erst-EKG relevant",
  "acs-sc-11": "Glyceroltrinitrat senkt die Vorlast und kann eine bestehende Hypotonie weiter verschärfen",
  "acs-sc-12": "Die Sauerstofftherapie wird anhand von Pulsoxymetrie und klinischem Atemzustand überwacht und angepasst",
  "acs-sc-13": "Wegen möglicher Rhythmusstörungen ist ein kontinuierliches defibrillationsbereites Monitoring erforderlich",
  "acs-sc-14": "Antithrombotische Medikamente können eine Blutung bei Aortendissektion gefährlich verstärken",
  "acs-sc-15": "Linksventrikuläres Pumpversagen kann zusätzlich einen Rückstau mit pulmonaler Stauung verursachen",
  "acs-sc-16": "Unabhängig von der Nitratentscheidung müssen Monitoring, Voranmeldung und zeitgerechter Transport fortgeführt werden",
  "acs-sc-17": "Sauerstoff, Nitrat und Analgesie werden nicht schematisch, sondern nur bei erfüllter Indikation eingesetzt",
  "acs-sc-18": "Parallel zur Medikamentenentscheidung werden Herzkatheterzentrum, EKG-Übermittlung und Direktübergabe organisiert",
  "apoplex-tf-01": "Hirnnerven und Spinalnerven bilden die Verbindung zwischen Zentralnervensystem und Peripherie",
  "apoplex-tf-02": "Die 31 Spinalnervenpaare treten segmental aus dem Rückenmark aus",
  "apoplex-tf-03": "Eine Kleinhirnstörung kann sich durch Ataxie und gestörte Zielbewegungen zeigen",
  "apoplex-tf-04": "Wegen geringer Energiespeicher reagiert das Gehirn empfindlich auf unterbrochene Sauerstoff- oder Glukosezufuhr",
  "apoplex-tf-05": "Das minderversorgte Randgewebe kann als Penumbra zunächst funktionell gestört, aber noch rettbar sein",
  "apoplex-tf-06": "Die Raumforderung kann die zerebrale Perfusion zusätzlich vermindern und eine Herniation auslösen",
  "apoplex-tf-07": "Der Zeitpunkt des Symptombeginns beziehungsweise Last-known-well bleibt auch nach Rückbildung entscheidend",
  "apoplex-tf-08": "Fokale Sprach-, Gesichts- oder Extremitätendefizite müssen unabhängig von der Vigilanz gezielt geprüft werden",
  "apoplex-tf-09": "BEFAST ersetzt weder die Blutzuckermessung noch die vollständige neurologische Verlaufskontrolle",
  "apoplex-tf-10": "Der Symptombeginn und die neurologischen Ausfälle müssen zeitgenau dokumentiert werden",
  "apoplex-tf-11": "Auch Intoxikation und periphere Fazialisparese können einzelne Schlaganfallzeichen imitieren",
  "apoplex-tf-12": "Atemweg, Kreislauf und neurologischer Verlauf müssen bei jeder Lagerung fortlaufend kontrollierbar bleiben",
  "apoplex-tf-13": "Der ATP-Mangel führt zum Versagen energieabhängiger Ionenpumpen der Zellmembran",
  "apoplex-tf-14": "Blut im Subarachnoidalraum kann einen plötzlich einsetzenden Vernichtungskopfschmerz verursachen",
  "apoplex-tf-15": "Die Arteria cerebri media versorgt große laterale Anteile der Hemisphäre",
  "apoplex-tf-16": "Der Circulus Willisii liegt an der Hirnbasis und ermöglicht potenzielle Kollateralwege",
  "apoplex-tf-17": "Die Arteriae carotides internae gehören zur arteriellen Versorgung und nicht zum venösen Abflussweg",
  "apoplex-tf-18": "Die geeignete Stroke Unit wird früh vorangemeldet und der neurologische Verlauf wiederholt dokumentiert",
  "sht-sc-01": "Eine reine Verletzung des Gesichtsschädels ohne Beteiligung von Gehirn oder Hirnhäuten erfüllt die Definition nicht automatisch",
  "sht-sc-02": "Der Liquorraum liegt zwischen Arachnoidea und Pia mater im Subarachnoidalraum",
  "sht-sc-03": "Coup- und Contrecoup-Schäden können bei plötzlicher Beschleunigung und Abbremsung gleichzeitig auftreten",
  "sht-sc-04": "Eine GCS unter 9 begründet eine schwere Bewusstseinsstörung mit besonderer Atemwegsgefährdung",
  "sht-sc-05": "Eine neu auftretende Pupillendifferenz oder GCS-Verschlechterung verlangt eine sofortige Reevaluation",
  "sht-sc-06": "Ein offenes SHT erhöht zusätzlich das Kontaminations- und Infektionsrisiko",
  "sht-sc-07": "Hypoxie und Hypotonie verstärken die sekundäre Hirnschädigung unabhängig von der Primärverletzung",
  "sht-sc-08": "Ein epidurales Hämatom liegt zwischen Schädelknochen und Dura mater und ist häufig arteriellen Ursprungs",
  "sht-sc-09": "Ein freies Intervall schließt eine lebensbedrohliche intrakranielle Blutung nicht aus",
  "sht-sc-10": "Die Cushing-Reaktion ist ein spätes Warnzeichen eines kritisch erhöhten intrakraniellen Drucks",
  "sht-sc-11": "Gleichzeitig müssen Hypoxie und relevante Ventilationsstörungen konsequent vermieden werden",
  "sht-sc-12": "Ein einzelner GCS-Wert ist weniger aussagekräftig als ein sauber dokumentierter zeitlicher Trend",
  "sht-sc-13": "Eine routinemäßige starke Hyperventilation kann durch zerebrale Vasokonstriktion die Hirnperfusion verschlechtern",
  "sht-sc-14": "GCS, Pupillen und Vitalparameter werden während der Transportphase wiederholt dokumentiert",
  "sht-sc-15": "Nach der Verdünnung muss jede aufgezogene Millilitermenge eindeutig der enthaltenen Morphindosis zugeordnet werden",
  "sht-sc-16": "Die hergestellte Konzentration muss vor jeder Dosisberechnung eindeutig beschriftet und kontrolliert werden",
  "sht-sc-17": "Unter Analgosedierung gehören Beatmungsbereitschaft, EKG-, Blutdruck- und SpO₂-Überwachung zur Sicherheit",
  "sht-sc-18": "Zeitpunkt, Dosis, Wirkung und mögliche Veränderung von Vigilanz oder Atmung müssen dokumentiert werden",
  "lae-sc-01": "Der Gefäßverschluss kann den pulmonalen Widerstand erhöhen und den rechten Ventrikel akut überlasten",
  "lae-sc-02": "Die Diffusion wird durch das Partialdruckgefälle zwischen Alveole und Kapillarblut angetrieben",
  "lae-sc-03": "Veränderungen der CO₂-Abatmung wirken sich unmittelbar auf den Säure-Basen-Haushalt aus",
  "lae-sc-04": "Ein Thrombus aus einer tiefen Bein- oder Beckenvene passiert das rechte Herz vor Erreichen der Lungenstrombahn",
  "lae-sc-05": "Immobilisation begünstigt vor allem die Stase, während Operation oder Trauma das Endothel schädigen können",
  "lae-sc-06": "Die thromboembolische Form entsteht häufig aus einer tiefen Venenthrombose der Beine oder des Beckens",
  "lae-sc-07": "Das betroffene Areal erzeugt funktionellen Totraum, weil Ventilation ohne ausreichende Perfusion besteht",
  "lae-sc-08": "Die akute Druckbelastung kann zur rechtsventrikulären Dilatation und zum Abfall des Herzzeitvolumens führen",
  "lae-sc-09": "Die drei T sind Warnzeichen, beweisen eine Lungenarterienembolie jedoch nicht allein",
  "lae-sc-10": "Frühere TVT oder LAE und eine aktive Tumorerkrankung erhöhen die klinische Wahrscheinlichkeit zusätzlich",
  "lae-sc-11": "Das S1Q3T3-Muster ist weder sensitiv noch spezifisch genug, um die Diagnose allein zu sichern",
  "lae-sc-12": "Auch Sinustachykardie und Rechtsachsenabweichung können die Rechtsherzbelastung unterstützen",
  "lae-sc-13": "Die verminderte linksventrikuläre Vorlast trägt trotz freier linker Ausflussbahn zur Hypotonie bei",
  "lae-sc-14": "Einseitig fehlendes Atemgeräusch spricht eher für einen Pneumothorax als für eine isolierte LAE",
  "lae-sc-15": "Punktionsort, Kathetergröße, Anzahl der Versuche und Durchgängigkeit gehören in die Dokumentation",
  "lae-sc-16": "Wiederholte erfolglose Punktionsversuche dürfen den zeitkritischen Transport nicht unverhältnismäßig verzögern",
  "lae-sc-17": "Eine positive Druckbeatmung kann beim schweren Rechtsherzversagen den venösen Rückstrom weiter vermindern",
  "lae-sc-18": "Eine Lyse kann schwere Blutungen verursachen und erfordert deshalb eine strenge Indikations- und Kontraindikationsprüfung",
  "hypo-q-01": "Klinische Symptome und individuelle Ausgangswerte bleiben neben dem Messwert für die Beurteilung entscheidend",
  "hypo-q-03": "Autonome Warnzeichen entstehen durch die gegenregulatorische Aktivierung des sympathischen Nervensystems",
  "hypo-q-05": "Nach jeder Behandlung müssen Messwert und klinisch-neurologischer Zustand erneut gemeinsam beurteilt werden",
  "hypo-q-07": "Orale Glukose setzt sichere Schutzreflexe und eine verlässliche Kooperation voraus",
  "hypo-q-09": "Hypoglykämie und eine akute zerebrale Erkrankung können gleichzeitig vorliegen",
  "hypo-q-11": "Die akute Hypoglykämie entsteht meist durch ein Missverhältnis von Medikation, Nahrungszufuhr und Verbrauch",
  "hypo-q-13": "Vor der intravenösen Gabe müssen Zugangslage, Aspirationsbereitschaft und Ausgangsbefund gesichert sein",
  "hypo-q-15": "Blutzuckersenkende Medikamente oder fehlende Nahrungszufuhr können nach der Initialtherapie weiterwirken",
  "hypo-q-17": "Nach der initialen Therapie werden Blutzucker und klinischer Zustand erneut kontrolliert",
};

function multipleChoiceQuestions(questionBank: MultipleChoiceQuestion[]) {
  return questionBank.map((question, questionIndex) => {
    const correctOptions = question.options.filter((option) => option.correct);
    if (correctOptions.length > 1) return { ...question, mode: "multiple" as const };

    const additionalCorrect = additionalCorrectAnswers[question.id];
    const originalCorrect = correctOptions[0];
    const distractors = question.options.filter((option) => !option.correct);
    const replacedDistractor = [...distractors].sort((left, right) => Math.abs(right.text.length - originalCorrect.text.length) - Math.abs(left.text.length - originalCorrect.text.length))[0];
    const retainedDistractors = distractors.filter((option) => option !== replacedDistractor);
    const longestRetained = [...retainedDistractors].sort((left, right) => right.text.length - left.text.length)[0];
    const longestCorrectLength = Math.max(originalCorrect.text.length, additionalCorrect.length);

    const options = question.options.map((option) => {
      if (option === replacedDistractor) return { text: additionalCorrect, correct: true };
      if (questionIndex % 2 === 0 && option === longestRetained && option.text.length <= longestCorrectLength) {
        const otherDistractor = retainedDistractors.find((candidate) => candidate !== option);
        return { text: `${option.text}; ${otherDistractor?.text.charAt(0).toLowerCase()}${otherDistractor?.text.slice(1)}` };
      }
      return option;
    });

    const focus = question.prompt.replace(/\?$/, "");
    return {
      ...question,
      prompt: `Zum Prüfungsaspekt „${focus}“: Welche Aussagen sind richtig?`,
      source: `${question.source} Zusätzlich richtig: ${additionalCorrect}`,
      mode: "multiple" as const,
      options,
    };
  });
}

function shuffledQuestions(questionBank: MultipleChoiceQuestion[], previous: MultipleChoiceQuestion[] = []) {
  const multipleBank = multipleChoiceQuestions(questionBank);
  const next = ([1, 2, 3] as const).flatMap((difficulty) => {
    const tier = multipleBank.filter((question) => question.difficulty === difficulty).map((question) => {
      const options = [...question.options];
      for (let index = options.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
      }
      return { ...question, options };
    });
    for (let index = tier.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [tier[index], tier[swapIndex]] = [tier[swapIndex], tier[index]];
    }
    return tier;
  });
  if (previous.length === next.length && previous.every((question, index) => question.id === next[index].id)) next.push(next.shift()!);
  return next;
}

type StoredMultipleChoiceSession = {
  version: 1;
  questions: MultipleChoiceQuestion[];
  questionIndex: number;
  selections: Record<string, number[]>;
  answeredKeys: string[];
  correctAnswers: number;
  wrongQuestionIds: string[];
  roundSize: 5 | 10 | "all";
  skipStreak: number;
  updatedAt?: string;
};

function validateMultipleChoiceSession(saved: StoredMultipleChoiceSession | null, questionBank: MultipleChoiceQuestion[]) {
  if (!saved || saved.version !== 1 || !Array.isArray(saved.questions) || !saved.questions.length) return null;
  const availableIds = new Set(questionBank.map((question) => question.id));
  if (saved.questions.some((question) => !availableIds.has(question.id))) return null;
  return saved;
}

function readMultipleChoiceSession(storageKey: string, questionBank: MultipleChoiceQuestion[]) {
  if (!storageKey || typeof window === "undefined") return null;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null") as StoredMultipleChoiceSession | null;
    return validateMultipleChoiceSession(saved, questionBank);
  } catch { return null; }
}

function fitsInitialSelection(saved: StoredMultipleChoiceSession | null, initialQuestionIds?: string[]) {
  if (!saved || !initialQuestionIds) return saved;
  const answeredIds = new Set(saved.answeredKeys);
  const openIds = new Set(saved.questions.map((question) => question.id).filter((id) => !answeredIds.has(id)));
  return openIds.size === initialQuestionIds.length && initialQuestionIds.every((id) => openIds.has(id)) ? saved : null;
}

function mcDayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function MultipleChoiceQuiz({ questionBank, condition, onProgressChange, standalone = false, onTrainingStateChange, initialRoundSize = 10, autoStart = false, persistenceKey = "", initialQuestionIds }: { questionBank: MultipleChoiceQuestion[]; condition: string; onProgressChange: (progress: QuestionProgress) => void; standalone?: boolean; onTrainingStateChange?: (state: { current: number; total: number } | null) => void; initialRoundSize?: 5 | 10 | "all"; autoStart?: boolean; persistenceKey?: string; initialQuestionIds?: string[] }) {
  const resolvedPersistenceKey = persistenceKey || (condition === "Fällige Wiederholung" ? `${condition}:${mcDayKey()}:${autoStart ? questionBank[0]?.id || "einzeln" : "alle"}` : condition);
  const sessionStorageKey = `notsan-mc-session-v1:${resolvedPersistenceKey}`;
  const [restoredSession] = useState(() => fitsInitialSelection(readMultipleChoiceSession(sessionStorageKey, questionBank), initialQuestionIds));
  const sessionUserId = getActiveLearningUserId();
  const [cloudHydratedUserId, setCloudHydratedUserId] = useState<string | null>(() => sessionUserId ? null : "guest");
  const [questions, setQuestions] = useState<MultipleChoiceQuestion[]>(() => restoredSession?.questions || (autoStart ? initialQuestionIds ? questionBank.filter((question) => initialQuestionIds.includes(question.id)) : questionBank.slice(0, 1) : []));
  const [questionIndex, setQuestionIndex] = useState(() => restoredSession ? Math.min(restoredSession.questionIndex, restoredSession.questions.length - 1) : 0);
  const [selections, setSelections] = useState<Record<string, number[]>>(() => restoredSession?.selections || {});
  const [answeredKeys, setAnsweredKeys] = useState<string[]>(() => restoredSession?.answeredKeys || []);
  const [correctAnswers, setCorrectAnswers] = useState(() => restoredSession?.correctAnswers || 0);
  const [finished, setFinished] = useState(false);
  const [roundSize, setRoundSize] = useState<5 | 10 | "all">(() => restoredSession?.roundSize || initialRoundSize);
  const [wrongQuestions, setWrongQuestions] = useState<MultipleChoiceQuestion[]>(() => restoredSession ? restoredSession.questions.filter((question) => restoredSession.wrongQuestionIds.includes(question.id)) : []);
  const [bookmarks, setBookmarks] = useState<string[]>(() => readBookmarks());
  const [skipStreak, setSkipStreak] = useState(() => restoredSession?.skipStreak || 0);
  const [sessionQuestionBank] = useState(questionBank);
  const [sessionInitialIds] = useState(initialQuestionIds);
  const [sessionTrainingStateChange] = useState(() => onTrainingStateChange);
  // Question ids are repository-wide identities. Mixed rounds must not invent a
  // second progress/bookmark identity for the same question.
  const keyOf = (question: MultipleChoiceQuestion) => question.id;

  useEffect(() => {
    if (!sessionUserId) return;
    let active = true;
    void loadMultipleChoiceSession(sessionUserId, resolvedPersistenceKey).then((remote) => {
      if (!active) return;
      const remoteSession = fitsInitialSelection(validateMultipleChoiceSession(remote?.payload as StoredMultipleChoiceSession | null, sessionQuestionBank), sessionInitialIds);
      const localTimestamp = restoredSession?.updatedAt || "";
      const remoteTimestamp = remote?.updatedAt || remoteSession?.updatedAt || "";
      if (remoteSession && remoteTimestamp > localTimestamp) {
        setQuestions(remoteSession.questions);
        setQuestionIndex(Math.min(remoteSession.questionIndex, remoteSession.questions.length - 1));
        setSelections(remoteSession.selections || {});
        setAnsweredKeys(remoteSession.answeredKeys || []);
        setCorrectAnswers(remoteSession.correctAnswers || 0);
        setWrongQuestions(remoteSession.questions.filter((question) => remoteSession.wrongQuestionIds.includes(question.id)));
        setRoundSize(remoteSession.roundSize || initialRoundSize);
        setSkipStreak(remoteSession.skipStreak || 0);
        setFinished(false);
        localStorage.setItem(sessionStorageKey, JSON.stringify({ ...remoteSession, updatedAt: remoteTimestamp }));
        sessionTrainingStateChange?.({ current: Math.min(remoteSession.answeredKeys.length + 1, remoteSession.questions.length), total: remoteSession.questions.length });
      }
      setCloudHydratedUserId(sessionUserId);
    }).catch(() => { if (active) setCloudHydratedUserId(sessionUserId); });
    return () => { active = false; };
  }, [initialRoundSize, resolvedPersistenceKey, restoredSession, sessionInitialIds, sessionQuestionBank, sessionStorageKey, sessionTrainingStateChange, sessionUserId]);

  useEffect(() => {
    if (!sessionStorageKey) return;
    if (finished) {
      localStorage.removeItem(sessionStorageKey);
      if (sessionUserId && cloudHydratedUserId === sessionUserId) void deleteMultipleChoiceSession(sessionUserId, resolvedPersistenceKey).catch(() => undefined);
      return;
    }
    if (!questions.length) return;
    if (sessionUserId && cloudHydratedUserId !== sessionUserId) return;
    const updatedAt = new Date().toISOString();
    const session: StoredMultipleChoiceSession = { version: 1, questions, questionIndex, selections, answeredKeys, correctAnswers, wrongQuestionIds: wrongQuestions.map((question) => question.id), roundSize, skipStreak, updatedAt };
    localStorage.setItem(sessionStorageKey, JSON.stringify(session));
    if (!sessionUserId) return;
    const timer = window.setTimeout(() => { void saveMultipleChoiceSession(sessionUserId, resolvedPersistenceKey, session, updatedAt).catch(() => undefined); }, 500);
    return () => window.clearTimeout(timer);
  }, [answeredKeys, cloudHydratedUserId, correctAnswers, finished, questionIndex, questions, resolvedPersistenceKey, roundSize, selections, sessionStorageKey, sessionUserId, skipStreak, wrongQuestions]);

  useEffect(() => {
    const total = restoredSession?.questions.length ?? (autoStart ? sessionInitialIds?.length ?? Math.min(sessionQuestionBank.length, 1) : 0);
    if (total) sessionTrainingStateChange?.({ current: Math.min((restoredSession?.answeredKeys.length || 0) + 1, total), total });
  }, [autoStart, restoredSession, sessionInitialIds, sessionQuestionBank, sessionTrainingStateChange]);

  const start = () => {
    const bank = sessionInitialIds ? questionBank.filter((question) => sessionInitialIds.includes(question.id)) : questionBank;
    const shuffled = shuffledQuestions(bank, questions);
    const limit = roundSize === "all" ? shuffled.length : Math.min(roundSize, shuffled.length);
    setQuestions(shuffled.slice(0, limit)); setQuestionIndex(0); setSelections({}); setAnsweredKeys([]); setCorrectAnswers(0); setFinished(false); setWrongQuestions([]); setSkipStreak(0);
    onTrainingStateChange?.({ current: 1, total: limit });
  };
  const question = questions[questionIndex];
  const currentKey = question ? keyOf(question) : "";
  const selected = selections[currentKey] || [];
  const answered = answeredKeys.includes(currentKey);
  const evaluate = () => {
    if (!question || answered) return;
    const correct = question.options.flatMap((option, index) => option.correct ? [index] : []);
    const isCorrect = selected.length === correct.length && selected.every(index => correct.includes(index));
    setAnsweredKeys(current => [...current, currentKey]); setSkipStreak(0);
    if (isCorrect) setCorrectAnswers(current => current + 1); else setWrongQuestions(current => [...current, question]);
    onProgressChange(recordQuestionAnswer(currentKey, isCorrect));
  };
  const next = () => {
    const open = questions.findIndex((item, index) => index > questionIndex && !answeredKeys.includes(keyOf(item)));
    const wrapped = questions.findIndex(item => !answeredKeys.includes(keyOf(item)));
    const target = open >= 0 ? open : wrapped;
    if (target < 0) { setFinished(true); return; }
    setQuestionIndex(target); onTrainingStateChange?.({ current: answeredKeys.length + 1, total: questions.length });
  };
  const skip = () => {
    if (answered) return;
    const nextStreak = skipStreak + 1; setSkipStreak(nextStreak);
    if (nextStreak >= questions.length - answeredKeys.length) return;
    const open = questions.findIndex((item, index) => index > questionIndex && !answeredKeys.includes(keyOf(item)));
    setQuestionIndex(open >= 0 ? open : questions.findIndex(item => !answeredKeys.includes(keyOf(item))));
  };
  const toggleBookmark = () => {
    const next = bookmarks.includes(currentKey) ? bookmarks.filter(key => key !== currentKey) : [...bookmarks, currentKey];
    setBookmarks(next); writeBookmarks(next);
  };
  if (!questions.length) return <div className={`ai-question-panel quiz-launch ${standalone ? "standalone" : ""}`}><div><span className="eyebrow">{standalone ? "MC-Training" : "Nach dem Lesen"}</span><h2>Multiple-Choice-Runde</h2><p>Fragen und Antworten werden bei jedem Neustart neu gemischt. Dein Lernstand wird erst beim Prüfen einer Antwort verändert.</p><fieldset className="round-size"><legend>Umfang der Runde</legend>{([5,10,"all"] as const).map(size => <button type="button" key={size} className={roundSize === size ? "active" : ""} onClick={() => setRoundSize(size)}>{size === "all" ? `Alle (${questionBank.length})` : `${Math.min(size, questionBank.length)} Fragen`}</button>)}</fieldset></div><button className="primary-button" onClick={start}>Training starten</button></div>;
  const unanswered = questions.length - answeredKeys.length;
  if (finished) return <section className={`chapter-quiz quiz-result ${standalone ? "standalone" : ""}`}><span className="eyebrow">Rundenergebnis</span><h2>{correctAnswers} richtig · {wrongQuestions.length} falsch · {unanswered} unbeantwortet</h2><p>Übersprungene Fragen wurden nicht bewertet und haben deinen Lernstand nicht verändert.</p><div className="quiz-result-actions">{unanswered > 0 && <button onClick={() => { setFinished(false); setSkipStreak(0); setQuestionIndex(questions.findIndex(item => !answeredKeys.includes(keyOf(item)))); onTrainingStateChange?.({ current: answeredKeys.length + 1, total: questions.length }); }}>Offene Fragen beantworten</button>}<button className="primary-button" onClick={start}>Neue Runde</button></div></section>;
  const correctIndices = question.options.flatMap((option,index) => option.correct ? [index] : []);
  const wasCorrect = answered && selected.length === correctIndices.length && selected.every(index => correctIndices.includes(index));
  const bookmarked = bookmarks.includes(currentKey);
  return <section className={`chapter-quiz ${standalone ? "standalone" : ""}`}><div className="chapter-quiz-head"><div><span className="choice-type-badge multiple">Multiple Choice</span><small>{question.sourceTitle || condition} · {answeredKeys.length} bearbeitet · {unanswered} offen · {questions.length} insgesamt</small></div><button className={`bookmark-question ${bookmarked ? "active" : ""}`} type="button" onClick={toggleBookmark} aria-pressed={bookmarked} aria-label={bookmarked ? "Frage nicht mehr merken" : "Frage merken"}>{bookmarked ? "★ Gemerkt" : "☆ Merken"}</button></div><h2>{question.prompt}</h2><div className="multiple-choice-actions">{question.options.map((option,index) => { const chosen=selected.includes(index); const answerClass=answered ? option.correct ? "correct" : chosen ? "wrong" : "dimmed" : chosen ? "selected" : ""; return <button key={option.text} type="button" className={answerClass} disabled={answered} aria-pressed={chosen} onClick={() => setSelections(current => ({...current,[currentKey]:toggleMultipleChoiceSelection(current[currentKey] || [], index)}))}><span>{String.fromCharCode(65+index)}</span><b>{option.text}</b></button>})}</div>{!answered && <div className="quiz-open-actions"><button className="check-multiple-answer" onClick={evaluate} disabled={!selected.length}>Auswahl prüfen</button><button type="button" onClick={skip}>Später beantworten</button>{skipStreak >= unanswered && <button type="button" onClick={() => { setFinished(true); onTrainingStateChange?.(null); }}>Runde mit offenen Fragen beenden</button>}</div>}{answered && <div className={`quiz-source-answer ${wasCorrect ? "correct" : "wrong"}`}><b>{wasCorrect ? "Richtig beantwortet" : "Falsch beantwortet"}</b><p>{question.source}</p><div className="quiz-explanation-actions">{(question.sourcePath || question.sourceTopic) && <button type="button" onClick={() => window.open(`${question.sourcePath || `/muendlich/${question.sourceTopic}`}?return=training`, "notsan-reading", "noopener")}>Kapitel nachlesen</button>}<button onClick={next}>{unanswered ? "Nächste offene Frage" : "Ergebnis anzeigen"} →</button></div></div>}</section>;
}
function QuestionPanel() {
  return <div className="ai-question-panel"><div><span className="eyebrow">Nach dem Lesen</span><h2>Fragen aus diesem Kapitel erstellen</h2><p>Die KI-Funktion wird später ausschließlich den hinterlegten Kapitelinhalt als Grundlage verwenden.</p></div><button className="primary-button" disabled>KI-Fragen erstellen</button></div>;
}

function WrittenExamFolders({ onSelect }: { onSelect: (topic: TrainingTopic) => void }) {
  const folders = [
    { icon: "§", title: "Rechtskunde", text: "Bundesrecht, Thüringer Landesrecht und prüfungsrelevante Fallentscheidungen.", ready: true, topic: "rechtskunde" as TrainingTopic, count: rechtskundeQuestions.length },
    { icon: "⌖", title: "Organisation & Einsatztaktik", text: "Gefahrenanalyse, Lageführung, MANV, Sichtung und Führungsorganisation.", ready: true, topic: "organisation" as TrainingTopic, count: organisationQuestions.length },
    { icon: "↔", title: "Kommunikation", text: "Gesprächsführung, Kommunikationsmodelle, Deeskalation, Teamkommunikation und Übergaben.", ready: true, topic: "kommunikation" as TrainingTopic, count: kommunikationQuestions.length },
    { icon: "◎", title: "Qualitätsmanagement", text: "Struktur-, Prozess- und Ergebnisqualität, Fehlerkultur, Dokumentation und PDCA.", ready: true, topic: "qualitaetsmanagement" as TrainingTopic, count: qmQuestions.length },
    { icon: "Ab", title: "Terminologie", text: "Wortbildung, Anatomie, Epidemiologie, Therapie, Prävention und Fachsprache.", ready: true, topic: "terminologie" as TrainingTopic, count: terminologyQuestions.length },
    { icon: "＋", title: "Medizinische Diagnostik", text: "GCS, EKG, Zugänge, SpO₂, Kapnografie, Sauerstoffberechnung, Immobilisation und Reanimation.", ready: true, topic: "diagnostik" as TrainingTopic, count: diagnostikQuestions.length },
    { icon: "✦", title: "Hygiene & Infektionsschutz", text: "Infektionsketten, TRBA 250, Tuberkulose, Desinfektion und Postexpositionsmaßnahmen.", ready: true, topic: "hygiene" as TrainingTopic, count: hygieneQuestions.length },
    { icon: "Rx", title: "Pharmakologie", text: "Pharmakokinetik, Pharmakodynamik, Gerinnung und Muskelrelaxanzien.", ready: true, topic: "pharmakologie" as TrainingTopic, count: pharmakologieQuestions.length },
    { icon: "EN", title: "Medical English", text: "Erstkontakt, Anamnese, Anweisungen, Befundbegriffe und Übergabe auf Englisch.", ready: true, topic: "medical-english" as TrainingTopic, count: medicalEnglishQuestions.length },
    { icon: "W", title: "Wissenschaftliches Arbeiten", text: "Gütekriterien, evidenzbasierte Notfallmedizin, PICO und Literaturbewertung.", ready: true, topic: "wissenschaftliches-arbeiten" as TrainingTopic, count: wissenschaftQuestions.length },
  ];
  return <div className="written-folder-grid">{folders.map((folder) => folder.ready ? <button key={folder.title} onClick={() => onSelect(folder.topic!)}><span>{folder.icon}</span><div><small>Schriftliches Kapitel</small><h2>{folder.title}</h2><p>{folder.text}</p><b>{folder.count} Multiple-Choice-Fragen · starten →</b></div></button> : <article key={folder.title}><span>{folder.icon}</span><div><small>Schriftlicher Ordner</small><h2>{folder.title}</h2><p>{folder.text}</p><b>0 Fragen · bereit für dein Material</b></div></article>)}</div>;
}

const oralTrainingChapters: Array<{ topic: TrainingTopic; number: string; title: string; text: string }> = [
  { topic: "elektrounfall", number: "28", title: "Elektrounfall", text: "Eigenschutz, Stromwirkung, Rhythmusstörungen, tiefe Gewebeschäden, Blitzbesonderheiten und Thüringer VFA 19/20/34/35/36/38." },
  { topic: "anaphylaxie", number: "29", title: "Anaphylaktischer Schock", text: "IgE-vermittelte Immunreaktion, Histamin- und Adrenorezeptoren, Gefäßreaktion, Atemwegsgefahr sowie Thüringer VFA 25/26." },
  { topic: "beckentrauma", number: "21", title: "Beckentrauma", text: "Beckenanatomie, Blutung und Schock, S-KIPS, Beckenschlinge, Tranexamsäure sowie Thüringer Trauma- und Schmerz-VFA." },
  { topic: "instabile-bradykardie", number: "17", title: "Instabile Bradykardie", text: "Erregungsleitung, AV-Blöcke, Instabilitätszeichen, Atropin, Epinephrin und transkutanes Pacing nach VFA 19." },
  { topic: "herzrhythmusstoerungen", number: "46", title: "Herzrhythmusstörungen", text: "Herzanatomie, Reizleitung, bradykarde und tachykarde Pathophysiologie, EKG-Systematik sowie Thüringer VFA 19 und 20." },
  { topic: "herzbeuteltamponade", number: "48", title: "Herzbeuteltamponade", text: "Perikardanatomie, obstruktiver Schock, Beck-Trias, POCUS, Beatmungsrisiko und zeitkritische definitive Entlastung." },
  { topic: "akutes-abdomen", number: "15", title: "Akutes Abdomen", text: "Schmerzphysiologie, Red Flags, Ileus, Ischämie, Metamizol, Butylscopolamin und Thüringer VFA 39." },
  { topic: "akute-pankreatitis", number: "45", title: "Akute Pankreatitis", text: "Pankreasanatomie, vorzeitige Enzymaktivierung, Autodigestion, systemische Gefahren, Differenzialdiagnosen sowie VFA 39." },
  { topic: "ulkusblutung", number: "09", title: "Ulkusblutung", text: "Magenwand, Schleimhautschutz, obere GI-Blutung, hämorrhagischer Schock, Differenzialdiagnosen und die TXA-Prüfungsgrenze." },
  { topic: "schussverletzung", number: "26", title: "Schussverletzungen", text: "Wundballistik, Gefäßverletzung, Stop-the-Bleed, cABCDE, Entlastungspunktion und Analgesie nach Thüringer VFA." },
  { topic: "stichverletzung", number: "32", title: "Stichverletzungen", text: "Thorax- und Abdomenanatomie, Eigenschutz, regionale Gefahren, Blutungskontrolle, Schock, TXA und Analgesie nach Thüringer VFA." },
  { topic: "explosionsverletzung", number: "44", title: "Explosionsverletzungen", text: "Primäre bis quartäre und quinäre Mechanismen, Blast Lung, MANV, Verbrennung und Thüringer Trauma-/Schmerz-VFA." },
  { topic: "alkoholintoxikation", number: "37", title: "Alkoholintoxikation", text: "Leberstoffwechsel, ZNS-Wirkung, Hypoglykämie, Trauma, Mischintoxikation und eskalierendes Atemwegsmanagement." },
  { topic: "opiatintoxikation", number: "38", title: "Opiatintoxikation", text: "Neuroanatomie, Atemdepression, Differenzialdiagnosen, Naloxon und Thüringer VFA 40 mit B2A-Zubereitung." },
  { topic: "myokardinfarkt", number: "01", title: "Myokardinfarkt", text: "Koronaranatomie, Ischämiekaskade, EKG, Reperfusionsstrategie und Thüringer VFA 12 bis 14." },
  { topic: "pneumonie", number: "06", title: "Pneumonie", text: "Alveolärer Gasaustausch, bakterielle und virale Muster, Aspiration, Sepsis sowie VFA 21/06 bei passender Indikation." },
  { topic: "venenthrombose", number: "07", title: "Venenthrombose", text: "Gefäßwand, venöser Rückstrom, Virchow-Trias, Embolieweg und präklinische Entscheidungen." },
  { topic: "polytrauma", number: "31", title: "Polytrauma", text: "cABCDE, letale Trias, Beckenschlinge, Entlastungspunktion, Analgesie und Tranexamsäure nach Thüringer VFA." },
  { topic: "schock", number: "33", title: "Schock", text: "Blut und Sauerstofftransport, vier Schockformen, neurogener Schock, Mikrozirkulation, Differenzialdiagnostik und Thüringer Trauma-VFA." },
  { topic: "bronchoobstruktion", number: "10/13", title: "Asthma bronchiale vs. COPD", text: "Beide obstruktiven Atemwegserkrankungen vergleichen und VFA 21/06 anwenden." },
  { topic: "pseudokrupp-epiglottitis", number: "49", title: "Pseudokrupp vs. Epiglottitis", text: "Zwei obere Atemwegsnotfälle klar unterscheiden und Thüringer VFA 24 anwenden." },
  { topic: "hypertensiver-notfall", number: "14", title: "Hypertensiver Notfall", text: "Grenzwerte, Organbeteiligung, RAAS sowie Urapidil- und Nifedipin-Algorithmus." },
  { topic: "vorhofflimmern", number: "24", title: "Vorhofflimmern", text: "Herz-Erregungsleitung, EKG, Embolierisiko, hämodynamische Entscheidung und Thüringer VFA 20." },
  { topic: "krampfanfall-kind", number: "30", title: "Krampfanfall Kind (< 30 kg)", text: "Fieberkrampf, kindliche Red Flags, Gewichtstabelle, Diazepam und Midazolam nach Thüringer VFA 30." },
  { topic: "krampfanfall", number: "25", title: "Krampfanfall Erwachsener", text: "Anfallsformen, Status, Differenzialdiagnosen, Midazolam nach Thüringer VFA 29 und B2A." },
  { topic: "unterkuehlung", number: "47", title: "Unterkühlung", text: "Kältephysiologie, schonende Rettung, klinische Stadien und ERC 2025 bei hypothermem Kreislaufstillstand." },
  { topic: "rippenfraktur", number: "34", title: "Rippenfraktur", text: "Atemmechanik, instabiler Thorax, Schockformen, Analgesie und VFA 07/35/36/38." },
  { topic: "barotrauma", number: "35", title: "Barotrauma", text: "Gasgesetze, Tauchphasen, pulmonales Barotrauma, Abgrenzung von Dekompressionskrankheit und arterieller Gasembolie, Druckkammer und Zusammenarbeit am Gewässer." },
  { topic: "verbrennung", number: "36", title: "Verbrennung / Verbrühung", text: "Haut, Verbrennungsgrade, Inhalationstrauma, CO-Risiko und Thüringer VFA 34." },
  { topic: "wirbelsaeulentrauma", number: "16", title: "Wirbelsäulentrauma", text: "Neurologie, Verletzungsmechanismen, Rettung und Analgesie mit Dosierungsrechnungen." },
  { topic: "extremitaetentrauma", number: "23", title: "Extremitätentrauma", text: "Frakturzeichen, pDMS, Schienung, Blutverlust sowie Thüringer Morphin- und Esketamin-VFA." },
  { topic: "angina-pectoris", number: "02", title: "Angina pectoris", text: "Stabile und instabile Angina, Koronarphysiologie, Nitro und Thüringer VFA 12 bis 14." },
  { topic: "acs", number: "03", title: "Akutes Koronarsyndrom", text: "Koronaranatomie, Ischämiekaskade, EKG und Thüringer VFA 12 bis 14." },
  { topic: "apoplex", number: "04", title: "Apoplex (Schlaganfall)", text: "Neurologie, Pathophysiologie, Diagnostik und Thüringer VFA 44." },
  { topic: "sht", number: "05", title: "Schädel-Hirn-Trauma", text: "Neuroanatomie, Hirndruck, Trauma, Analgesie und Medikamentenverdünnungen." },
  { topic: "lae", number: "08", title: "Lungenarterienembolie", text: "Gasaustausch, Rechtsherzbelastung, Lyse und Thüringer VFA." },
  { topic: "lungenoedem", number: "22", title: "Kardiales Lungenödem", text: "Atemphysiologie, Differenzialdiagnosen, CPAP/ASB und Thüringer VFA 06/15." },
  { topic: "hyperventilation", number: "11", title: "Hyperventilationssyndrom", text: "Atemphysiologie, Säure-Basen-Haushalt, Red Flags und Differenzialdiagnostik." },
  { topic: "geburt", number: "12", title: "Geburt und Neugeborenenversorgung", text: "Geburtsphasen, Notfälle, Erstversorgung und Thüringer VFA 41 bis 43 sowie ERC 49." },
  { topic: "eug", number: "42", title: "Extrauteringravidität (EUG)", text: "Anatomie, Tubentransport, Schockzeichen und Thüringer VFA L5/01." },
  { topic: "thoraxtrauma", number: "18", title: "Thoraxtrauma", text: "Pleura, Verletzungsmuster, Schockformen, Entlastungspunktion sowie Esketamin- und Morphin-VFA." },
  { topic: "abdominaltrauma", number: "19", title: "Abdominaltrauma", text: "Stumpfe und penetrierende Verletzungen, Schock, Tranexamsäure sowie Thüringer Trauma- und Schmerz-VFA." },
  { topic: "amputationsverletzung", number: "20", title: "Amputationsverletzung", text: "Blutungskontrolle, Tourniquet, letale Trias, Amputatverpackung, RTH-Entscheidung und Analgesie nach Thüringer VFA." },
  { topic: "hypoglykaemie", number: "27", title: "Hypoglykämie", text: "Pankreasphysiologie, neuroglykopenische Zeichen, Differenzialdiagnostik und VFA 27/28." },
  { topic: "gallensteinkolik", number: "39", title: "Gallensteinkolik", text: "Gallenwege, Obstruktion, Red Flags, Differenzialdiagnostik sowie Thüringer VFA 18 und 39." },
  { topic: "nierensteinkolik", number: "40", title: "Nierensteinkolik", text: "Harnbildung, Obstruktion, Red Flags sowie Thüringer VFA 18 und 39." },
  { topic: "pavk", number: "41", title: "Periphere arterielle Verschlusskrankheit", text: "Gefäßwand, Atherosklerose, Fontaine-Stadien, 6 P, Reperfusionsgefahr und präklinische Entscheidungen." },
  { topic: "hodentorsion", number: "43", title: "Hodentorsion", text: "Zeitkritik, Anatomie, akutes Skrotum, präklinische Entscheidungen und Schmerz-VFA." },
];

const trainingQuestionBanks: Partial<Record<TrainingTopic, MultipleChoiceQuestion[]>> = {
  ["verdauung" as unknown as TrainingTopic]: verdauungQuestions,
  schock: schockQuestions,
  elektrounfall: elektrounfallQuestions,
  kommunikation: kommunikationQuestions,
  organisation: organisationQuestions,
  qualitaetsmanagement: qmQuestions,
  terminologie: terminologyQuestions,
  "medical-english": medicalEnglishQuestions,
  "wissenschaftliches-arbeiten": wissenschaftQuestions,
  diagnostik: diagnostikQuestions,
  hygiene: hygieneQuestions,
  pharmakologie: pharmakologieQuestions,
  anaphylaxie: anaphylaxieQuestions,
  barotrauma: barotraumaQuestions,
  beckentrauma: beckentraumaQuestions,
  amputationsverletzung: amputationsverletzungQuestions,
  "instabile-bradykardie": instabileBradykardieQuestions,
  herzrhythmusstoerungen: herzrhythmusstoerungenQuestions,
  herzbeuteltamponade: herzbeuteltamponadeQuestions,
  alkoholintoxikation: alkoholintoxikationQuestions,
  "akute-pankreatitis": pankreatitisQuestions,
  ulkusblutung: ulkusblutungQuestions,
  schussverletzung: schussverletzungQuestions,
  stichverletzung: stichverletzungQuestions,
  explosionsverletzung: explosionsverletzungQuestions,
  "akutes-abdomen": akutesAbdomenQuestions, opiatintoxikation: opiatintoxikationQuestions, venenthrombose: venenthromboseQuestions, pavk: pavkQuestions, myokardinfarkt: myokardinfarktQuestions, polytrauma: polytraumaQuestions, bronchoobstruktion: bronchoQuestions, pneumonie: pneumonieQuestions, "pseudokrupp-epiglottitis": pseudokruppEpiglottitisQuestions, "hypertensiver-notfall": hypertensiverNotfallQuestions, vorhofflimmern: vorhofflimmernQuestions, "krampfanfall-kind": krampfanfallKindQuestions, krampfanfall: krampfanfallQuestions, unterkuehlung: unterkuehlungQuestions, rippenfraktur: rippenfrakturQuestions, verbrennung: verbrennungQuestions, "wirbelsaeulentrauma": wirbelsaeulentraumaQuestions, extremitaetentrauma: extremitaetentraumaQuestions, "angina-pectoris": anginaPectorisQuestions, acs: acsMultipleChoiceQuestions, apoplex: apoplexMultipleChoiceQuestions, sht: shtMultipleChoiceQuestions, lae: laeMultipleChoiceQuestions, lungenoedem: lungenoedemQuestions, hyperventilation: hyperventilationQuestions, geburt: geburtQuestions, eug: eugQuestions, thoraxtrauma: thoraxtraumaQuestions, abdominaltrauma: abdominaltraumaQuestions, hypoglykaemie: hypoglykaemieQuestions, gallensteinkolik: gallensteinkolikQuestions, nierensteinkolik: nierensteinkolikQuestions, hodentorsion: hodentorsionQuestions, rechtskunde: rechtskundeQuestions,
};

const specialOralTopicIndexes: Partial<Record<TrainingTopic, number>> = { bronchoobstruktion: 12 };
const writtenLearningPlanTopics = [
  { topic: "rechtskunde", number: "S01", title: "Rechtskunde", questions: rechtskundeQuestions, writtenPath: "/schriftlich/rechtskunde" },
  { topic: "organisation", number: "S02", title: "Organisation und Einsatztaktik", questions: organisationQuestions, writtenPath: "/schriftlich/organisation" },
  { topic: "kommunikation", number: "S03", title: "Kommunikation und Interaktion", questions: kommunikationQuestions, writtenPath: "/schriftlich/kommunikation" },
  { topic: "qualitaetsmanagement", number: "S04", title: "Qualitätsmanagement", questions: qmQuestions, writtenPath: "/schriftlich/qualitaetsmanagement" },
  { topic: "terminologie", number: "S05", title: "Terminologie", questions: terminologyQuestions, writtenPath: "/schriftlich/terminologie" },
  { topic: "diagnostik", number: "S06", title: "Medizinische Diagnostik", questions: diagnostikQuestions, writtenPath: "/schriftlich/diagnostik" },
  { topic: "hygiene", number: "S07", title: "Hygiene und Infektionsschutz", questions: hygieneQuestions, writtenPath: "/schriftlich/hygiene" },
  { topic: "pharmakologie", number: "S08", title: "Pharmakologie", questions: pharmakologieQuestions, writtenPath: "/schriftlich/pharmakologie" },
  { topic: "medical-english", number: "S09", title: "Medical English", questions: medicalEnglishQuestions, writtenPath: "/schriftlich/medical-english" },
  { topic: "wissenschaftliches-arbeiten", number: "S10", title: "Wissenschaftliches Arbeiten", questions: wissenschaftQuestions, writtenPath: "/schriftlich/wissenschaftliches-arbeiten" },
].map(({ questions, ...topic }) => ({ ...topic, questionIds: questions.map((question) => question.id) }));

const learningPlanTopics = [...oralTrainingChapters.map((chapter) => ({
  topic: chapter.topic,
  number: chapter.number,
  title: chapter.title,
  questionIds: (trainingQuestionBanks[chapter.topic] || []).map((question) => question.id),
  oralIndex: specialOralTopicIndexes[chapter.topic] ?? topicIndexBySlug[chapter.topic],
})), ...writtenLearningPlanTopics];
const learningPlanQuestionLabels = Object.fromEntries(Object.entries(trainingQuestionBanks).flatMap(([topic, questions]) => {
  const topicTitle = learningPlanTopics.find((chapter) => chapter.topic === topic)?.title || topic;
  return (questions || []).map((question) => [question.id, { prompt: question.prompt, topicTitle }]);
}));

function getAvailableQuestionIds() {
  return [...new Set(Object.values(trainingQuestionBanks).flatMap((questions) => (questions || []).map((question) => question.id)))];
}

function QuizLanding({ track, setTrack, onSelect, onMixed, progress }: { track: "oral" | "written"; setTrack: (track: "oral" | "written") => void; onSelect: (topic: TrainingTopic) => void; onMixed: (questions: MultipleChoiceQuestion[]) => void; progress: QuestionProgress }) {
  const [search, setSearch] = useState(() => typeof sessionStorage === "undefined" ? "" : sessionStorage.getItem("notsan-mc-search") || "");
  const [group, setGroup] = useState("all");
  const [sort, setSort] = useState<"order" | "alpha" | "recent" | "weak">("order");
  const [multiMode, setMultiMode] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState<TrainingTopic[]>([]);
  const [mixedSize, setMixedSize] = useState<5 | 10 | "all">(10);
  const questionCounts: Partial<Record<TrainingTopic, number>> = {
    schock: schockQuestions.length,
    elektrounfall: elektrounfallQuestions.length,
    anaphylaxie: anaphylaxieQuestions.length,
    barotrauma: barotraumaQuestions.length,
    beckentrauma: beckentraumaQuestions.length,
    amputationsverletzung: amputationsverletzungQuestions.length,
    "instabile-bradykardie": instabileBradykardieQuestions.length,
    herzrhythmusstoerungen: herzrhythmusstoerungenQuestions.length,
    herzbeuteltamponade: herzbeuteltamponadeQuestions.length,
    "akutes-abdomen": akutesAbdomenQuestions.length,
    "akute-pankreatitis": pankreatitisQuestions.length,
    ulkusblutung: ulkusblutungQuestions.length,
    schussverletzung: schussverletzungQuestions.length,
    stichverletzung: stichverletzungQuestions.length,
    explosionsverletzung: explosionsverletzungQuestions.length,
    alkoholintoxikation: alkoholintoxikationQuestions.length,
    opiatintoxikation: opiatintoxikationQuestions.length,
    venenthrombose: venenthromboseQuestions.length,
    pavk: pavkQuestions.length,
    myokardinfarkt: myokardinfarktQuestions.length,
    polytrauma: polytraumaQuestions.length,
    bronchoobstruktion: bronchoQuestions.length,
    pneumonie: pneumonieQuestions.length,
    "pseudokrupp-epiglottitis": pseudokruppEpiglottitisQuestions.length,
    "hypertensiver-notfall": hypertensiverNotfallQuestions.length,
    vorhofflimmern: vorhofflimmernQuestions.length,
    "krampfanfall-kind": krampfanfallKindQuestions.length,
    krampfanfall: krampfanfallQuestions.length,
    unterkuehlung: unterkuehlungQuestions.length,
    "angina-pectoris": anginaPectorisQuestions.length,
    rippenfraktur: rippenfrakturQuestions.length,
    verbrennung: verbrennungQuestions.length,
    geburt: geburtQuestions.length,
    lungenoedem: lungenoedemQuestions.length,
  };
  const visibleChapters = useMemo(() => {

    const rows = oralTrainingChapters.map((chapter, order) => {
      const number = Number.parseInt(chapter.number, 10);
      const category = topicGroups.find((candidate) => (candidate.topicNumbers as readonly number[]).includes(number))?.name || "Weitere";
      const ids = Object.keys(progress).filter((id) => id.startsWith(chapter.topic));
      const records = ids.map((id) => progress[id]);
      const security = records.length ? records.reduce((sum, record) => sum + record.correctCount / 3, 0) / records.length : null;
      const recent = records.reduce((latest, record) => Math.max(latest, Date.parse(record.updatedAt)), 0);
      return { ...chapter, order, category, security, recent, searchScore: Math.max(topicSearchScore(chapter.title.replace(/ \(.+\)$/, ""), search), search.trim() && chapter.text.toLocaleLowerCase("de").includes(search.trim().toLocaleLowerCase("de")) ? 10 : 0) };
    }).filter((chapter) => chapter.searchScore > 0 && (group === "all" || chapter.category === group));
    return rows.sort((a, b) => search.trim() ? b.searchScore - a.searchScore || a.order - b.order : sort === "alpha" ? a.title.localeCompare(b.title, "de") : sort === "recent" ? b.recent - a.recent || a.order - b.order : sort === "weak" ? (a.security === null ? 1 : b.security === null ? -1 : a.security - b.security) : a.order - b.order);
  }, [group, progress, search, sort]);
  useEffect(() => { sessionStorage.setItem("notsan-mc-search", search); }, [search]);
  return <section className="quiz-page mc-training-page">
    <div className="section-heading"><div><span className="eyebrow">MC-Training · Prüfungsteil wählen</span><h1>Mündlich oder schriftlich trainieren?</h1><p>Die Fragenpools bleiben nach Prüfungsteil getrennt. {oralTrainingChapters.length} Krankheitsbilder gehören zu Mündlich; Rechtskunde, Organisation, Kommunikation, Qualitätsmanagement und Terminologie liegen im schriftlichen Bereich.</p></div><div className="source-badge"><b>{totalQuestionCount}</b><span>Fragen</span></div></div>
    <div className="training-track-tabs" role="tablist" aria-label="Prüfungsteil"><button className={track === "oral" ? "active" : ""} onClick={() => setTrack("oral")} role="tab" aria-selected={track === "oral"}><span>◫</span><b>Mündlich</b><small>Krankheitsbilder</small></button><button className={track === "written" ? "active" : ""} onClick={() => setTrack("written")} role="tab" aria-selected={track === "written"}><span>✎</span><b>Schriftlich</b><small>Separate Fragen</small></button></div>
    {track === "oral" ? <><div className="mc-library-tools"><label className="topic-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="MC-Thema suchen …" aria-label="MC-Thema suchen" /><small>{visibleChapters.length} Treffer</small></label><select value={group} onChange={(event) => setGroup(event.target.value)} aria-label="Fachgruppe"><option value="all">Alle Fachgruppen</option>{topicGroups.map((item) => <option key={item.name}>{item.name}</option>)}</select><select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} aria-label="Sortierung"><option value="order">Fachliche Reihenfolge</option><option value="alpha">Alphabetisch</option><option value="recent">Zuletzt geübt</option><option value="weak">Niedrigste Fragensicherheit</option></select>{(search || group !== "all" || sort !== "order") && <button onClick={() => { setSearch(""); setGroup("all"); setSort("order"); }}>Zurücksetzen</button>}</div><div className="mixed-training-controls"><button type="button" onClick={() => { const marked=new Set(readBookmarks()); const rows=oralTrainingChapters.flatMap(chapter => (trainingQuestionBanks[chapter.topic] || []).filter(question => marked.has(question.id) || marked.has(stableQuestionKey(chapter.topic,question.id))).map(question => ({...question,sourceTopic:chapter.topic,sourceTitle:chapter.title}))); if (rows.length) onMixed(rows); else window.alert("Du hast in diesem Prüfungsteil noch keine Fragen gemerkt."); }}>★ Gemerkte Fragen</button><button type="button" aria-pressed={multiMode} onClick={() => setMultiMode(mode => !mode)}>{multiMode ? "Einzelthema wählen" : "Mehrere Themen auswählen"}</button>{multiMode && <><span><b>{selectedTopics.length}</b> Themen · {selectedTopics.reduce((sum,topic) => sum + (trainingQuestionBanks[topic]?.length || 0),0)} Fragen</span><fieldset className="round-size"><legend>Rundengröße</legend>{([5,10,"all"] as const).map(size => <button type="button" key={size} className={mixedSize===size?"active":""} onClick={() => setMixedSize(size)}>{size === "all" ? "Alle" : size}</button>)}</fieldset><button type="button" disabled={!selectedTopics.length} onClick={() => { const available=selectedTopics.reduce((sum,topic)=>sum+(trainingQuestionBanks[topic]?.length||0),0); const limit=mixedSize==="all"?available:Math.min(mixedSize,available); const rows=buildBalancedRound(selectedTopics.map(topic=>({topic,questions:trainingQuestionBanks[topic]||[]})),limit).map(({topic,question})=>({...question,sourceTopic:topic as TrainingTopic,sourceTitle:oralTrainingChapters.find(item=>item.topic===topic)?.title||topic})); onMixed(rows); }}>Gemischte Runde starten</button><button type="button" onClick={() => setSelectedTopics([])}>Auswahl aufheben</button></>}</div>{visibleChapters.length ? <div className="study-mode-grid chapter-choice-grid">{visibleChapters.map(chapter => <button key={chapter.topic} aria-pressed={multiMode ? selectedTopics.includes(chapter.topic) : undefined} onClick={() => multiMode ? setSelectedTopics(current => current.includes(chapter.topic) ? current.filter(topic=>topic!==chapter.topic) : [...current,chapter.topic]) : onSelect(chapter.topic)}><span>{chapter.number}</span><div><small>{questionCounts[chapter.topic] ?? 21} Fragen{chapter.security === null ? " · noch nicht geübt" : ` · ${formatProgressPercent(chapter.security * 100)} Wiederholungsstand`}</small><h3>{chapter.title}</h3><p>{chapter.text}</p><b>Kapitel trainieren →</b></div></button>)}</div> : <div className="mc-no-results"><h2>Keine MC-Themen gefunden</h2><p>Ändere den Suchbegriff oder setze die Filter zurück.</p><button onClick={() => { setSearch(""); setGroup("all"); }}>Filter zurücksetzen</button></div>}</> : <WrittenExamFolders onSelect={onSelect} />}
    <div className="mc-training-rule"><span>3×</span><p><b>Dreistufiger Lernstand</b>Richtig beantwortete Fragen steigen auf {formatProgressPercent(33)}, {formatProgressPercent(67)} und {formatProgressPercent(100)}. Eine falsche Antwort setzt nur die betreffende Frage auf {formatProgressPercent(0)} zurück.</p></div>
  </section>;
}

function QuizTraining({ onProgressChange, progress, selectedTopic, reviewMode, reviewQuestionId, dailyQuestionRound, setSelectedTopic, onReviewBack }: { onProgressChange: (progress: QuestionProgress) => void; progress: QuestionProgress; selectedTopic: TrainingTopic | null; reviewMode: ReviewMode; reviewQuestionId: string | null; dailyQuestionRound: DailyQuestionRound | null; setSelectedTopic: (topic: TrainingTopic | null) => void; onReviewBack: () => void }) {
  const [track, setTrack] = useState<"oral" | "written">("oral");
  const [trainingProgress, setTrainingProgress] = useState<{ current: number; total: number } | null>(null);
  const [mixedQuestions, setMixedQuestions] = useState<MultipleChoiceQuestion[] | null>(null);
  if (reviewMode === "due") {
    const dueIds = new Set(dailyQuestionRound?.allIds ?? dueQuestionIds(progress));
    const seen = new Set<string>();
    const dueQuestions = Object.entries(trainingQuestionBanks).flatMap(([topic, questions]) => questions.flatMap((question) => {
      if ((!dueIds.has(question.id) && question.id !== reviewQuestionId) || seen.has(question.id)) return [];
      seen.add(question.id);
      const chapter = oralTrainingChapters.find((item) => item.topic === topic);
      const written = writtenLearningPlanTopics.find((item) => item.topic === topic);
      return [{ ...question, sourceTopic: topic as TrainingTopic, sourceTitle: written?.title || chapter?.title || topic, sourcePath: written?.writtenPath }];
    })).sort((a, b) => Number(b.id === reviewQuestionId) - Number(a.id === reviewQuestionId));
    const reviewQuestions = reviewQuestionId ? dueQuestions.filter((question) => question.id === reviewQuestionId) : dueQuestions;
    return <section className={`quiz-page mc-training-page ${trainingProgress ? "is-active" : ""}`}><button className="back-button" onClick={() => { setTrainingProgress(null); onReviewBack(); }}>← Zurück zum Lernplan</button>{trainingProgress ? <div className="active-training-heading"><div><span className="eyebrow">Fällige Wiederholung</span><h1>{reviewQuestionId ? "Gezielte Frage" : "Alle fälligen Fragen"}</h1></div><b>Frage {trainingProgress.current} von {trainingProgress.total}</b></div> : !reviewQuestionId && <div className="section-heading"><div><span className="eyebrow">Lernplan · Wiederholen</span><h1>Alle fälligen Fragen sind ausgewählt.</h1><p>Die Runde enthält alle heute fälligen Fragen aus deinen begonnenen Themen. Du musst keine Kapitel einzeln auswählen.</p></div><div className="source-badge"><b>{reviewQuestions.length}</b><span>fällig</span></div></div>}{reviewQuestions.length || trainingProgress ? <MultipleChoiceQuiz key={reviewQuestionId || "all-due"} standalone autoStart={Boolean(reviewQuestionId || dailyQuestionRound)} initialQuestionIds={dailyQuestionRound?.openIds} persistenceKey={dailyQuestionRound ? `Fällige Wiederholung:${dailyQuestionRound.day}:alle` : ""} initialRoundSize="all" questionBank={reviewQuestions} condition="Fällige Wiederholung" onProgressChange={onProgressChange} onTrainingStateChange={setTrainingProgress} /> : <div className="written-training-empty"><span>✓</span><div><small>Wiederholung erledigt</small><h2>Keine Fragen mehr fällig</h2><p>Dein Lernplan wird nach der nächsten Fälligkeit automatisch aktualisiert.</p></div></div>}</section>;
  }
  if (selectedTopic === "opiatintoxikation") {
    const filteredBank = reviewMode === "wrong" ? opiatintoxikationQuestions.filter((question) => progress[question.id]?.correctCount === 0) : reviewMode === "once" ? opiatintoxikationQuestions.filter((question) => progress[question.id]?.correctCount === 1) : reviewMode === "twice" ? opiatintoxikationQuestions.filter((question) => progress[question.id]?.correctCount === 2) : opiatintoxikationQuestions;
    const questionBank = reviewMode ? filteredBank : opiatintoxikationQuestions;
    const reviewLabel = reviewMode === "wrong" ? "Falsche Antworten wiederholen" : reviewMode === "once" ? "Einmal richtig beantwortete Fragen festigen" : reviewMode === "twice" ? "Zweimal richtig beantwortete Fragen festigen" : "Vollständiges Kapitel";
    return <section className={`quiz-page mc-training-page ${trainingProgress ? "is-active" : ""}`}><button className="back-button" onClick={() => { setTrainingProgress(null); if (reviewMode) onReviewBack(); else setSelectedTopic(null); }}>← {reviewMode ? "Zurück zum Fortschritt" : "Anderes Kapitel wählen"}</button>{trainingProgress ? <div className="active-training-heading"><div><span className="eyebrow">MC-Training · Mündlich</span><h1>Opiatintoxikation</h1></div><b>Frage {trainingProgress.current} von {trainingProgress.total}</b></div> : <div className="section-heading"><div><span className="eyebrow">MC-Training · Mündlich · Opiatintoxikation</span><h1>{reviewLabel}</h1><p>Neuroanatomie, Atemphysiologie und VFA-Entscheidungen müssen gemeinsam beurteilt werden.</p></div><div className="source-badge"><b>{questionBank.length}</b><span>Fragen</span></div></div>}{questionBank.length || trainingProgress ? <MultipleChoiceQuiz standalone questionBank={questionBank} condition="Opiatintoxikation" onProgressChange={onProgressChange} onTrainingStateChange={setTrainingProgress} /> : <div className="written-training-empty"><span>✓</span><div><small>Wiederholung erledigt</small><h2>Keine passenden Fragen mehr offen</h2><p>Durch deine letzten Antworten hat sich dieser Wiederholungsstapel geleert.</p></div></div>}</section>;
  }
  if (!selectedTopic && !mixedQuestions) return <QuizLanding track={track} setTrack={setTrack} onSelect={setSelectedTopic} onMixed={setMixedQuestions} progress={progress} />;
  if (mixedQuestions) return <section className={`quiz-page mc-training-page ${trainingProgress ? "is-active" : ""}`}><button className="back-button" onClick={() => { setTrainingProgress(null); setMixedQuestions(null); }}>← Themenauswahl</button><div className="section-heading"><div><span className="eyebrow">MC-Training · Mündlich</span><h1>Gemischte Runde</h1><p>Aus {new Set(mixedQuestions.map(question => question.sourceTopic)).size} ausgewählten Themen, ausgewogen zusammengestellt.</p></div></div><MultipleChoiceQuiz standalone questionBank={mixedQuestions} condition="Gemischte Themen" onProgressChange={onProgressChange} onTrainingStateChange={setTrainingProgress} /></section>;
  if (!selectedTopic) return <section className="quiz-page mc-training-page"><div className="section-heading"><div><span className="eyebrow">MC-Training · Prüfungsteil wählen</span><h1>Mündlich oder schriftlich trainieren?</h1><p>Die Fragenpools bleiben nach Prüfungsteil getrennt. Neunzehn Krankheitsbilder gehören zu Mündlich; Rechtskunde liegt im schriftlichen Bereich.</p></div><div className="source-badge"><b>{totalQuestionCount}</b><span>Fragen</span></div></div><div className="training-track-tabs" role="tablist" aria-label="Prüfungsteil"><button className={track === "oral" ? "active" : ""} onClick={() => setTrack("oral")} role="tab" aria-selected={track === "oral"}><span>◫</span><b>Mündlich</b><small>Krankheitsbilder</small></button><button className={track === "written" ? "active" : ""} onClick={() => setTrack("written")} role="tab" aria-selected={track === "written"}><span>✎</span><b>Schriftlich</b><small>Separate Fragen</small></button></div>{track === "oral" ? <div className="study-mode-grid chapter-choice-grid"><button onClick={() => setSelectedTopic("acs")}><span>03</span><div><small>21 Multiple-Choice-Fragen</small><h3>Akutes Koronarsyndrom</h3><p>Koronaranatomie, Ischämiekaskade, EKG und Thüringer VFA 12 bis 14.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("apoplex")}><span>04</span><div><small>21 Multiple-Choice-Fragen</small><h3>Apoplex (Schlaganfall)</h3><p>Neurologie, Pathophysiologie, Diagnostik und Thüringer VFA 44.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("sht")}><span>05</span><div><small>21 Multiple-Choice-Fragen</small><h3>Schädel-Hirn-Trauma</h3><p>Neuroanatomie, Hirndruck, Trauma, Analgesie und Medikamentenverdünnungen.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("lae")}><span>08</span><div><small>21 Multiple-Choice-Fragen</small><h3>Lungenarterienembolie</h3><p>Gasaustausch, Rechtsherzbelastung, Lyse und Thüringer VFA.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("hyperventilation")}><span>11</span><div><small>21 Multiple-Choice-Fragen</small><h3>Hyperventilationssyndrom</h3><p>Atemphysiologie, Säure-Basen-Haushalt, Red Flags und Differenzialdiagnostik.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("geburt")}><span>12</span><div><small>{geburtQuestions.length} Multiple-Choice-Fragen</small><h3>Geburt und Neugeborenenversorgung</h3><p>Geburtsphasen, Notfälle, Erstversorgung und Thüringer VFA 41 bis 43 sowie ERC 49.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("hypoglykaemie")}><span>27</span><div><small>21 Multiple-Choice-Fragen</small><h3>Hypoglykämie</h3><p>Pankreasphysiologie, neuroglykopenische Zeichen, Differenzialdiagnostik und VFA 27/28.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("hodentorsion")}><span>43</span><div><small>21 Multiple-Choice-Fragen</small><h3>Hodentorsion</h3><p>Zeitkritik, Anatomie, akutes Skrotum, präklinische Entscheidungen und VFA 18/35/36/38.</p><b>Kapitel trainieren →</b></div></button></div> : <WrittenExamFolders onSelect={setSelectedTopic} />}<div className="mc-training-rule"><span>3×</span><p><b>Dreistufiger Lernstand</b>Richtig beantwortete Fragen steigen auf {formatProgressPercent(33)}, {formatProgressPercent(67)} und {formatProgressPercent(100)}. Eine falsche Antwort setzt nur die betreffende Frage auf {formatProgressPercent(0)} zurück.</p></div></section>;
const conditionNames: Partial<Record<TrainingTopic, string>> = { organisation: "Organisation & Einsatztaktik", kommunikation: "Kommunikation & Interaktion", anaphylaxie: "Anaphylaktischer Schock", barotrauma: "Barotrauma", beckentrauma: "Beckentrauma", "instabile-bradykardie": "Instabile Bradykardie", herzrhythmusstoerungen: "Herzrhythmusstörungen", herzbeuteltamponade: "Herzbeuteltamponade", "akutes-abdomen": "Akutes Abdomen", "akute-pankreatitis": "Akute Pankreatitis", explosionsverletzung: "Explosionsverletzungen", alkoholintoxikation: "Alkoholintoxikation", venenthrombose: "Venenthrombose", pavk: "Periphere arterielle Verschlusskrankheit", myokardinfarkt: "Myokardinfarkt", polytrauma: "Polytrauma", "angina-pectoris": "Angina pectoris", bronchoobstruktion: "Asthma bronchiale vs. COPD", pneumonie: "Pneumonie", "pseudokrupp-epiglottitis": "Pseudokrupp vs. Epiglottitis", "hypertensiver-notfall": "Hypertensiver Notfall", vorhofflimmern: "Vorhofflimmern", "krampfanfall-kind": "Krampfanfall Kind", krampfanfall: "Krampfanfall Erwachsener", unterkuehlung: "Unterkühlung", rippenfraktur: "Rippenfraktur", verbrennung: "Verbrennung / Verbrühung", lungenoedem: "Kardiales Lungenödem", eug: "EUG", extremitaetentrauma: "Extremitätentrauma", wirbelsaeulentrauma: "Wirbelsäulentrauma", rechtskunde: "Rechtskunde Thüringen", acs: "Akutes Koronarsyndrom", sht: "Schädel-Hirn-Trauma", lae: "Lungenarterienembolie", hyperventilation: "Hyperventilationssyndrom", geburt: "Geburt und Neugeborenenversorgung", thoraxtrauma: "Thoraxtrauma", abdominaltrauma: "Abdominaltrauma", hypoglykaemie: "Hypoglykämie", gallensteinkolik: "Gallensteinkolik", nierensteinkolik: "Nierensteinkolik", hodentorsion: "Hodentorsion", apoplex: "Schlaganfall", opiatintoxikation: "Opiatintoxikation", stichverletzung: "Stichverletzungen" };
conditionNames.qualitaetsmanagement = "Qualitätsmanagement";
conditionNames.terminologie = "Terminologie";
conditionNames["medical-english"] = "Medical English";
conditionNames["wissenschaftliches-arbeiten"] = "Wissenschaftliches Arbeiten";
(conditionNames as Record<string, string>)["verdauung"] = "Verdauung & Krankheitslehre";
conditionNames.diagnostik = "Medizinische Diagnostik";
conditionNames.hygiene = "Hygiene & Infektionsschutz";
conditionNames.pharmakologie = "Pharmakologie";
const condition = selectedTopic === "schock" ? "Schock" : selectedTopic === "elektrounfall" ? "Elektrounfall" : selectedTopic === "ulkusblutung" ? "Ulkusblutung" : selectedTopic === "schussverletzung" ? "Schussverletzungen" : selectedTopic === "amputationsverletzung" ? "Amputationsverletzung" : conditionNames[selectedTopic] ?? "Prüfungstraining";
const completeBank = trainingQuestionBanks[selectedTopic] ?? [];
/* Dustin branch version retained temporarily during merge resolution.
  if (!selectedTopic) return <section className="quiz-page mc-training-page"><div className="section-heading"><div><span className="eyebrow">MC-Training · Prüfungsteil wählen</span><h1>Mündlich oder schriftlich trainieren?</h1><p>Die Fragenpools bleiben nach Prüfungsteil getrennt. Die sechs ausgearbeiteten Krankheitsbilder gehören zu deinen mündlichen Themen.</p></div><div className="source-badge"><b>108</b><span>Fragen</span></div></div><div className="training-track-tabs" role="tablist" aria-label="Prüfungsteil"><button className={track === "oral" ? "active" : ""} onClick={() => setTrack("oral")} role="tab" aria-selected={track === "oral"}><span>◫</span><b>Mündlich</b><small>Krankheitsbilder</small></button><button className={track === "written" ? "active" : ""} onClick={() => setTrack("written")} role="tab" aria-selected={track === "written"}><span>✎</span><b>Schriftlich</b><small>Separate Fragen</small></button></div>{track === "oral" ? <div className="study-mode-grid chapter-choice-grid"><button onClick={() => setSelectedTopic("acs")}><span>03</span><div><small>18 Single-Choice-Fragen</small><h3>Akutes Koronarsyndrom</h3><p>Koronaranatomie, Ischämiekaskade, EKG und Thüringer VFA 12 bis 14.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("apoplex")}><span>04</span><div><small>18 Single-Choice-Fragen</small><h3>Apoplex (Schlaganfall)</h3><p>Neurologie, Pathophysiologie, Diagnostik und Thüringer VFA 44.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("sht")}><span>05</span><div><small>18 Single-Choice-Fragen</small><h3>Schädel-Hirn-Trauma</h3><p>Neuroanatomie, Hirndruck, Trauma, Analgesie und Medikamentenverdünnungen.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("lae")}><span>08</span><div><small>18 Single-Choice-Fragen</small><h3>Lungenarterienembolie</h3><p>Gasaustausch, Rechtsherzbelastung, Lyse und Thüringer VFA.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("hypoglykaemie")}><span>27</span><div><small>18 Single- &amp; Multiple-Choice-Fragen</small><h3>Hypoglykämie</h3><p>Pankreasphysiologie, neuroglykopenische Zeichen, Differenzialdiagnostik und VFA 27/28.</p><b>Kapitel trainieren →</b></div></button><button onClick={() => setSelectedTopic("nierensteinkolik")}><span>40</span><div><small>18 Single- &amp; Multiple-Choice-Fragen</small><h3>Nierensteinkolik</h3><p>Harnbildung, Obstruktion, Red Flags, Differenzialdiagnostik und Versorgung.</p><b>Kapitel trainieren →</b></div></button></div> : <WrittenExamFolders />}<div className="mc-training-rule"><span>3×</span><p><b>Dreistufiger Lernstand</b>Richtig beantwortete Fragen steigen auf 33 %, 67 % und 100 %. Eine falsche Antwort setzt nur die betreffende Frage auf 0 % zurück.</p></div></section>;
  const condition = selectedTopic === "acs" ? "Akutes Koronarsyndrom" : selectedTopic === "sht" ? "Schädel-Hirn-Trauma" : selectedTopic === "lae" ? "Lungenarterienembolie" : selectedTopic === "hypoglykaemie" ? "Hypoglykämie" : selectedTopic === "nierensteinkolik" ? "Nierensteinkolik" : "Schlaganfall";
  const completeBank = selectedTopic === "acs" ? acsSingleChoiceQuestions : selectedTopic === "sht" ? shtSingleChoiceQuestions : selectedTopic === "lae" ? laeSingleChoiceQuestions : selectedTopic === "hypoglykaemie" ? hypoglykaemieQuestions : selectedTopic === "nierensteinkolik" ? nierensteinkolikQuestions : apoplexSingleChoiceQuestions;
*/
  const filteredBank = reviewMode === "wrong" ? completeBank.filter((question) => progress[question.id]?.correctCount === 0) : reviewMode === "once" ? completeBank.filter((question) => progress[question.id]?.correctCount === 1) : reviewMode === "twice" ? completeBank.filter((question) => progress[question.id]?.correctCount === 2) : completeBank;
  const questionBank = reviewMode ? filteredBank : completeBank;
  const reviewLabel = reviewMode === "wrong" ? "Falsche Antworten wiederholen" : reviewMode === "once" ? "Einmal richtig beantwortete Fragen festigen" : reviewMode === "twice" ? "Zweimal richtig beantwortete Fragen festigen" : "Vollständiges Kapitel";
  /* Alte, durch die zusammengeführte schriftliche Themenlogik ersetzte Ansicht.
  return <section className={`quiz-page mc-training-page ${trainingProgress ? "is-active" : ""}`}><button className="back-button" onClick={() => { setTrainingProgress(null); if (reviewMode) onReviewBack(); else setSelectedTopic(null); }}>← {reviewMode ? "Zurück zum Fortschritt" : "Anderes Kapitel wählen"}</button>{trainingProgress ? <div className="active-training-heading"><div><span className="eyebrow">MC-Training · {selectedTopic === "rechtskunde" ? "Schriftlich" : "Mündlich"}</span><h1>{condition}</h1></div><b>Frage {trainingProgress.current} von {trainingProgress.total}</b></div> : <div className="section-heading"><div><span className="eyebrow">MC-Training · {selectedTopic === "rechtskunde" ? "Schriftlich" : "Mündlich"} · {condition}</span><h1>{reviewLabel}</h1><p>{reviewMode ? "Diese Auswahl enthält ausschließlich die Fragen, die deinem gewählten Wiederholungsstand entsprechen." : "Mehrere plausible Aussagen erfordern Verständnis und genaues Abwägen. Die Schwierigkeit steigt bis zum Staatsexamensniveau."}</p></div><div className="source-badge"><b>{questionBank.length}</b><span>Fragen</span></div></div>}{questionBank.length || trainingProgress ? <MultipleChoiceQuiz standalone questionBank={questionBank} condition={condition} onProgressChange={onProgressChange} onTrainingStateChange={setTrainingProgress} /> : <div className="written-training-empty"><span>✓</span><div><small>Wiederholung erledigt</small><h2>Keine passenden Fragen mehr offen</h2><p>Durch deine letzten Antworten hat sich dieser Wiederholungsstapel geleert.</p></div></div>}{!trainingProgress && <div className="mc-training-rule"><span>3×</span><p><b>Dreistufiger Lernstand</b>Richtig beantwortete Fragen steigen auf 33 %, 67 % und 100 %. Eine falsche Antwort setzt nur die betreffende Frage auf 0 % zurück.</p></div>}</section>;
  */
  const isWrittenTopic = selectedTopic === "rechtskunde" || selectedTopic === "kommunikation" || selectedTopic === "organisation" || selectedTopic === "qualitaetsmanagement" || selectedTopic === "terminologie" || selectedTopic === "medical-english" || selectedTopic === "wissenschaftliches-arbeiten" || selectedTopic === ("verdauung" as unknown as TrainingTopic) || selectedTopic === "diagnostik" || selectedTopic === "hygiene" || selectedTopic === "pharmakologie";
  return <section className={`quiz-page mc-training-page ${trainingProgress ? "is-active" : ""}`}><button className="back-button" onClick={() => { setTrainingProgress(null); if (reviewMode) onReviewBack(); else setSelectedTopic(null); }}>← {reviewMode ? "Zurück zum Fortschritt" : "Anderes Kapitel wählen"}</button>{trainingProgress ? <div className="active-training-heading"><div><span className="eyebrow">MC-Training · {isWrittenTopic ? "Schriftlich" : "Mündlich"}</span><h1>{condition}</h1></div><b>Frage {trainingProgress.current} von {trainingProgress.total}</b></div> : <div className="section-heading"><div><span className="eyebrow">MC-Training · {isWrittenTopic ? "Schriftlich" : "Mündlich"} · {condition}</span><h1>{reviewLabel}</h1><p>{reviewMode ? "Diese Auswahl enthält ausschließlich die Fragen, die deinem gewählten Wiederholungsstand entsprechen." : "Mehrere plausible Aussagen erfordern Verständnis und genaues Abwägen. Die Schwierigkeit steigt bis zum Staatsexamensniveau."}</p></div><div className="source-badge"><b>{questionBank.length}</b><span>Fragen</span></div></div>}{questionBank.length || trainingProgress ? <MultipleChoiceQuiz standalone questionBank={questionBank} condition={condition} onProgressChange={onProgressChange} onTrainingStateChange={setTrainingProgress} /> : <div className="written-training-empty"><span>✓</span><div><small>Wiederholung erledigt</small><h2>Keine passenden Fragen mehr offen</h2><p>Durch deine letzten Antworten hat sich dieser Wiederholungsstapel geleert.</p></div></div>}{!trainingProgress && <div className="mc-training-rule"><span>3×</span><p><b>Dreistufiger Lernstand</b>Richtig beantwortete Fragen steigen auf {formatProgressPercent(33)}, {formatProgressPercent(67)} und {formatProgressPercent(100)}. Eine falsche Antwort setzt nur die betreffende Frage auf {formatProgressPercent(0)} zurück.</p></div>}</section>;
}

function ChapterProgressCard({ title, category, questions, progress, onTrain }: { title: string; category: string; questions: MultipleChoiceQuestion[]; progress: QuestionProgress; onTrain: (mode: Exclude<ReviewMode, null>) => void }) {
  const records = questions.map((question) => progress[question.id]);
  const answered = records.filter(Boolean);
  const wrong = answered.filter((record) => record.correctCount === 0).length;
  const once = answered.filter((record) => record.correctCount === 1).length;
  const twice = answered.filter((record) => record.correctCount === 2).length;
  const mastered = answered.filter((record) => record.correctCount === 3).length;
  const metrics = progressMetrics(progress, questions.map((question) => question.id));
  /* Alte Kartenansicht ohne getrennten Bearbeitungsfortschritt.
  return <section className="chapter-progress-card"><div className="chapter-progress-main"><div className="chapter-progress-title"><span>{category}</span><h2>{title}</h2><p>{answered.length} von {questions.length} Fragen begonnen. Hier erscheinen nur gezielte Wiederholungsstapel.</p></div><div className="chapter-score"><b>{answered.length}/{questions.length}</b><span>bearbeitet · Festigung {average}% von allen verfügbaren Stufen</span></div></div><div className="chapter-progress-track"><span style={{ width: `${average}%` }} /></div><div className="review-action-grid"><button className="wrong" onClick={() => onTrain("wrong")} disabled={!wrong}><span>✕</span><div><b>{wrong} falsche</b><small>{wrong ? "Jetzt wiederholen" : "Keine offen"}</small></div></button><button className="once" onClick={() => onTrain("once")} disabled={!once}><span>1×</span><div><b>{once} einmal richtig</b><small>{once ? "Jetzt festigen" : "Keine offen"}</small></div></button><button className="twice" onClick={() => onTrain("twice")} disabled={!twice}><span>2×</span><div><b>{twice} zweimal richtig</b><small>{twice ? "Freiwillig festigen" : "Keine offen"}</small></div></button><div className="mastered-count"><span>3×</span><div><b>{mastered} gefestigt</b><small>Weiterhin freiwillig im vollständigen Kapitel übbar</small></div></div></div></section>;
  */
  return <section className="chapter-progress-card"><div className="chapter-progress-main"><div className="chapter-progress-title"><span>{category}</span><h2>{title}</h2><p>{answered.length} von {questions.length} Fragen bearbeitet. Hier erscheinen nur gezielte Wiederholungsstapel.</p></div><div className="chapter-score"><b>{formatProgressPercent(metrics.completionPercent)}</b><span>Bearbeitungsfortschritt · Festigung {formatProgressPercent(metrics.consolidationPercent)} separat</span></div></div><div className="chapter-progress-track"><span style={{ width: `${metrics.completionPercent}%` }} /></div><div className="review-action-grid"><button className="wrong" onClick={() => onTrain("wrong")} disabled={!wrong}><span>✕</span><div><b>{wrong} falsche</b><small>{wrong ? "Jetzt wiederholen" : "Keine offen"}</small></div></button><button className="once" onClick={() => onTrain("once")} disabled={!once}><span>1×</span><div><b>{once} einmal richtig</b><small>{once ? "Jetzt festigen" : "Keine offen"}</small></div></button><button className="twice" onClick={() => onTrain("twice")} disabled={!twice}><span>2×</span><div><b>{twice} zweimal richtig</b><small>{twice ? "Freiwillig festigen" : "Keine offen"}</small></div></button><div className="mastered-count"><span>3×</span><div><b>{mastered} gefestigt</b><small>Weiterhin freiwillig im vollständigen Kapitel übbar</small></div></div></div></section>;
}

function ProgressView({ progress, onTrain, onStart }: { progress: QuestionProgress; onTrain: (topic: TrainingTopic, mode?: ReviewMode) => void; onStart: () => void }) {
  const [progressPageNow] = useState(() => Date.now());
  const chapters: Array<{ topic: TrainingTopic; title: string; category: string; questions: MultipleChoiceQuestion[] }> = [{ topic: "acs", title: "Akutes Koronarsyndrom", category: "Mündlich · Herz & Kreislauf · Thema 03", questions: acsMultipleChoiceQuestions }, { topic: "apoplex", title: "Schlaganfall", category: "Mündlich · Neurologie · Thema 04", questions: apoplexMultipleChoiceQuestions }, { topic: "sht", title: "Schädel-Hirn-Trauma", category: "Mündlich · Trauma · Thema 05", questions: shtMultipleChoiceQuestions }, { topic: "lae", title: "Lungenarterienembolie", category: "Mündlich · Herz & Kreislauf · Thema 08", questions: laeMultipleChoiceQuestions }, { topic: "hyperventilation", title: "Hyperventilationssyndrom", category: "Mündlich · Atmung & Atemwege · Thema 11", questions: hyperventilationQuestions }, { topic: "geburt", title: "Geburt und Neugeborenenversorgung", category: "Mündlich · Gynäkologie & Geburt · Thema 12", questions: geburtQuestions }, { topic: "hypoglykaemie", title: "Hypoglykämie", category: "Mündlich · Stoffwechsel · Thema 27", questions: hypoglykaemieQuestions }, { topic: "hodentorsion", title: "Hodentorsion", category: "Mündlich · Urologie · Thema 43", questions: hodentorsionQuestions }, { topic: "akute-pankreatitis", title: "Akute Pankreatitis", category: "Mündlich · Abdomen & Verdauung · Thema 45", questions: pankreatitisQuestions }, { topic: "rechtskunde", title: "Rechtskunde", category: "Schriftlich · Rechtskunde", questions: rechtskundeQuestions }];
  chapters.push({ topic: "kommunikation", title: "Kommunikation & Interaktion", category: "Schriftlich · Kommunikation", questions: kommunikationQuestions });
  chapters.push({ topic: "organisation", title: "Organisation & Einsatztaktik", category: "Schriftlich · Organisation", questions: organisationQuestions });
  chapters.push({ topic: "qualitaetsmanagement", title: "Qualitätsmanagement", category: "Schriftlich · Qualitätsmanagement", questions: qmQuestions });
  chapters.push({ topic: "terminologie", title: "Terminologie", category: "Schriftlich · Terminologie", questions: terminologyQuestions });
  chapters.push({ topic: "medical-english", title: "Medical English", category: "Schriftlich · Medical English", questions: medicalEnglishQuestions });
  chapters.push({ topic: "wissenschaftliches-arbeiten", title: "Wissenschaftliches Arbeiten", category: "Schriftlich · Wissenschaftliches Arbeiten", questions: wissenschaftQuestions });
  chapters.push({ topic: "diagnostik", title: "Medizinische Diagnostik", category: "Schriftlich · Medizinische Diagnostik", questions: diagnostikQuestions });
  chapters.push({ topic: "hygiene", title: "Hygiene & Infektionsschutz", category: "Schriftlich · Hygiene", questions: hygieneQuestions });
  chapters.push({ topic: "pharmakologie", title: "Pharmakologie", category: "Schriftlich · Pharmakologie", questions: pharmakologieQuestions });
  chapters.unshift({ topic: "angina-pectoris", title: "Angina pectoris", category: "Mündlich · Herz & Kreislauf · Thema 02", questions: anginaPectorisQuestions });
  chapters.unshift({ topic: "venenthrombose", title: "Venenthrombose", category: "Mündlich · Herz & Kreislauf · Thema 07", questions: venenthromboseQuestions });
  chapters.push({ topic: "pavk", title: "Periphere arterielle Verschlusskrankheit", category: "Mündlich · Herz & Kreislauf · Thema 41", questions: pavkQuestions });
  chapters.unshift({ topic: "myokardinfarkt", title: "Myokardinfarkt", category: "Mündlich · Herz & Kreislauf · Thema 01", questions: myokardinfarktQuestions });
  chapters.unshift({ topic: "pneumonie", title: "Pneumonie", category: "Mündlich · Atmung & Atemwege · Thema 06", questions: pneumonieQuestions });
  chapters.splice(7, 0, { topic: "nierensteinkolik" as const, title: "Nierensteinkolik", category: "Mündlich · Urologie · Thema 40", questions: nierensteinkolikQuestions });
  chapters.splice(7, 0, { topic: "gallensteinkolik" as const, title: "Gallensteinkolik", category: "Mündlich · Abdomen & Verdauung · Thema 39", questions: gallensteinkolikQuestions });
  chapters.splice(6, 0, { topic: "abdominaltrauma" as const, title: "Abdominaltrauma", category: "Mündlich · Trauma · Thema 19", questions: abdominaltraumaQuestions });
  chapters.splice(6, 0, { topic: "thoraxtrauma" as const, title: "Thoraxtrauma", category: "Mündlich · Trauma · Thema 18", questions: thoraxtraumaQuestions });
/* Dustin branch version retained temporarily during merge resolution.
  const chapters = [{ topic: "acs" as const, title: "Akutes Koronarsyndrom", category: "Mündlich · Herz & Kreislauf · Thema 03", questions: acsSingleChoiceQuestions }, { topic: "apoplex" as const, title: "Schlaganfall", category: "Mündlich · Neurologie · Thema 04", questions: apoplexSingleChoiceQuestions }, { topic: "sht" as const, title: "Schädel-Hirn-Trauma", category: "Mündlich · Trauma · Thema 05", questions: shtSingleChoiceQuestions }, { topic: "lae" as const, title: "Lungenarterienembolie", category: "Mündlich · Herz & Kreislauf · Thema 08", questions: laeSingleChoiceQuestions }, { topic: "hypoglykaemie" as const, title: "Hypoglykämie", category: "Mündlich · Stoffwechsel · Thema 27", questions: hypoglykaemieQuestions }, { topic: "nierensteinkolik" as const, title: "Nierensteinkolik", category: "Mündlich · Urologie · Thema 40", questions: nierensteinkolikQuestions }];
*/
  chapters.splice(6, 0, { topic: "wirbelsaeulentrauma", title: "Wirbelsäulentrauma", category: "Mündlich · Trauma · Thema 16", questions: wirbelsaeulentraumaQuestions });
  chapters.splice(9, 0, { topic: "extremitaetentrauma", title: "Extremitätentrauma", category: "Mündlich · Trauma · Thema 23", questions: extremitaetentraumaQuestions });
  chapters.splice(12, 0, { topic: "eug", title: "Extrauteringravidität (EUG)", category: "Mündlich · Gynäkologie & Geburt · Thema 42", questions: eugQuestions });
  chapters.splice(4, 0, { topic: "lungenoedem", title: "Kardiales Lungenödem", category: "Mündlich · Herz & Kreislauf · Thema 22", questions: lungenoedemQuestions });
  chapters.push({ topic: "rippenfraktur", title: "Rippenfraktur", category: "Mündlich · Trauma · Thema 34", questions: rippenfrakturQuestions });
  chapters.push({ topic: "barotrauma", title: "Barotrauma", category: "Mündlich · Trauma · Thema 35", questions: barotraumaQuestions });
  chapters.push({ topic: "anaphylaxie", title: "Anaphylaktischer Schock", category: "Mündlich · Allergologie · Thema 29", questions: anaphylaxieQuestions });
  chapters.push({ topic: "verbrennung", title: "Verbrennung / Verbrühung", category: "Mündlich · Trauma · Thema 36", questions: verbrennungQuestions });
  chapters.push({ topic: "bronchoobstruktion", title: "Asthma bronchiale vs. COPD", category: "Mündlich · Atmung · Themen 10 und 13", questions: bronchoQuestions });
  chapters.push({ topic: "unterkuehlung", title: "Unterkühlung", category: "Mündlich · Umwelt & Temperatur · Thema 47", questions: unterkuehlungQuestions });
  chapters.push({ topic: "krampfanfall", title: "Krampfanfall Erwachsener", category: "Mündlich · Neurologie · Thema 25", questions: krampfanfallQuestions });
  chapters.push({ topic: "krampfanfall-kind", title: "Krampfanfall Kind", category: "Mündlich · Pädiatrie · Thema 30", questions: krampfanfallKindQuestions });
  chapters.push({ topic: "hypertensiver-notfall", title: "Hypertensiver Notfall", category: "Mündlich · Herz & Kreislauf · Thema 14", questions: hypertensiverNotfallQuestions });
  chapters.push({ topic: "pseudokrupp-epiglottitis", title: "Pseudokrupp vs. Epiglottitis", category: "Mündlich · Pädiatrie · Thema 49", questions: pseudokruppEpiglottitisQuestions });
  chapters.push({ topic: "vorhofflimmern", title: "Vorhofflimmern", category: "Mündlich · Herz & Kreislauf · Thema 24", questions: vorhofflimmernQuestions });
  chapters.push({ topic: "polytrauma", title: "Polytrauma", category: "Mündlich · Trauma · Thema 31", questions: polytraumaQuestions });
  chapters.push({ topic: "schock", title: "Schock", category: "Mündlich · Herz & Kreislauf · Thema 33", questions: schockQuestions });
  chapters.push({ topic: "beckentrauma", title: "Beckentrauma", category: "Mündlich · Trauma · Thema 21", questions: beckentraumaQuestions });
  chapters.push({ topic: "opiatintoxikation", title: "Opiatintoxikation", category: "Mündlich · Intoxikationen · Thema 38", questions: opiatintoxikationQuestions });
  chapters.push({ topic: "akutes-abdomen", title: "Akutes Abdomen", category: "Mündlich · Abdomen & Verdauung · Thema 15", questions: akutesAbdomenQuestions });
  chapters.push({ topic: "ulkusblutung", title: "Ulkusblutung", category: "Mündlich · Abdomen & Verdauung · Thema 09", questions: ulkusblutungQuestions });
  chapters.push({ topic: "schussverletzung", title: "Schussverletzungen", category: "Mündlich · Trauma & Verletzungen · Thema 26", questions: schussverletzungQuestions });
  chapters.push({ topic: "stichverletzung", title: "Stichverletzungen", category: "Mündlich · Trauma & Verletzungen · Thema 32", questions: stichverletzungQuestions });
  chapters.push({ topic: "amputationsverletzung", title: "Amputationsverletzung", category: "Mündlich · Trauma & Verletzungen · Thema 20", questions: amputationsverletzungQuestions });
  chapters.push({ topic: "explosionsverletzung", title: "Explosionsverletzungen", category: "Mündlich · Trauma & Verletzungen · Thema 44", questions: explosionsverletzungQuestions });
  chapters.push({ topic: "instabile-bradykardie", title: "Instabile Bradykardie", category: "Mündlich · Herz & Kreislauf · Thema 17", questions: instabileBradykardieQuestions });
  chapters.push({ topic: "herzrhythmusstoerungen", title: "Herzrhythmusstörungen", category: "Mündlich · Herz & Kreislauf · Thema 46", questions: herzrhythmusstoerungenQuestions });
  chapters.push({ topic: "herzbeuteltamponade", title: "Herzbeuteltamponade", category: "Mündlich · Herz & Kreislauf · Thema 48", questions: herzbeuteltamponadeQuestions });
  chapters.push({ topic: "elektrounfall", title: "Elektrounfall", category: "Mündlich · Trauma & Verletzungen · Thema 28", questions: elektrounfallQuestions });
  chapters.push({ topic: "alkoholintoxikation", title: "Alkoholintoxikation", category: "Mündlich · Intoxikationen · Thema 37", questions: alkoholintoxikationQuestions });
  const startedChapters = chapters.filter((chapter) => chapter.questions.some((question) => progress[question.id]));
  const startedQuestionIds = chapters.flatMap((chapter) => chapter.questions.map((question) => question.id)).filter((id) => progress[id]);
  const startedProgress = Object.fromEntries(startedQuestionIds.map((id) => [id, progress[id]]));
  const summary = summarizeQuestionProgress(startedProgress);
  const wrong = Object.values(startedProgress).filter((item) => item.correctCount === 0).length;
  const once = Object.values(startedProgress).filter((item) => item.correctCount === 1).length;
  const twice = Object.values(startedProgress).filter((item) => item.correctCount === 2).length;
  const mastered = Object.values(startedProgress).filter((item) => item.correctCount === 3).length;
  const availableQuestionIds = [...new Set(chapters.flatMap((chapter) => chapter.questions.map((question) => question.id)))];
  const metrics = progressMetrics(progress, availableQuestionIds);
  const due = dueQuestionIds(startedProgress).length;
  const stale = Object.values(startedProgress).filter((item) => progressPageNow - Date.parse(item.updatedAt) >= 30 * 86400000).length;
  /* Alte Fortschrittsansicht, durch die getrennte Bearbeitungs- und Festigungsanzeige ersetzt.
  return <section className="page-section progress-page"><div className="section-heading"><div><span className="eyebrow">GEZIELT WIEDERHOLEN</span><h1>Hier geht’s weiter.</h1><p>Konzentriere dich auf die Fragen, die du noch nicht sicher beantwortest.</p></div></div><div className="progress-overview"><div className="progress-ring-stat"><div className="progress-ring" style={{ "--progress": `${summary.average * 3.6}deg` } as React.CSSProperties}><div><b>{summary.average}%</b></div></div><span>Wiederholungsstand</span></div><div><span className="eyebrow">DEIN LERNSTAND</span><h2>{summary.total ? `${wrong + once + twice} Fragen können gezielt wiederholt werden` : "Dein Fortschritt beginnt hier."}</h2><p>{summary.total ? `${metrics.answered} von ${metrics.available} verfügbaren Fragen bearbeitet · ${wrong} falsch · ${once} einmal · ${twice} zweimal · ${mastered} dreimal richtig` : "Du hast noch keine Fragen beantwortet. Starte jetzt dein erstes MC-Training; danach findest du hier gezielte Wiederholungen."}</p><div className="progress-track large"><span style={{ width: `${summary.average}%` }} /></div>{summary.total ? <p className="due-summary"><b>{due} heute fällig</b> (getrennt vom Lernstand) · {stale} länger als 30 Tage nicht geübt. Intervalle: 1, 3, 7, 14 und 30 Tage; sie sind eine einfache Produktlogik.</p> : null}{!summary.total && <button className="primary-button progress-start" onClick={onStart}>Erstes MC-Training starten</button>}</div></div>{startedChapters.length ? <div className="chapter-progress-list">{startedChapters.map((chapter) => <ChapterProgressCard key={chapter.topic} title={chapter.title} category={chapter.category} questions={chapter.questions} progress={progress} onTrain={(mode) => onTrain(chapter.topic, mode)} />)}</div> : <div className="progress-empty"><span>↗</span><div><h2>Noch keine Fragen beantwortet</h2><p>Deine begonnenen MC-Kapitel erscheinen nach dem ersten Training automatisch hier.</p></div></div>}<div className="progress-rule"><span>↺</span><div><b>Gezielte Wiederholung</b><p>Fälligkeit und Lernstufe sind getrennt. Falsche sowie ein- oder zweimal richtige Fragen lassen sich jederzeit freiwillig wiederholen.</p></div></div></section>;
  */
  return <section className="page-section progress-page"><div className="section-heading"><div><span className="eyebrow">GEZIELT WIEDERHOLEN</span><h1>Hier geht’s weiter.</h1><p>Konzentriere dich auf die Fragen, die du noch nicht sicher beantwortest.</p></div></div><div className="progress-overview"><div className="progress-ring-stat"><div className="progress-ring" style={{ "--progress": `${metrics.completionPercent * 3.6}deg` } as React.CSSProperties}><div><b>{formatProgressPercent(metrics.completionPercent)}</b></div></div><span>Bearbeitungsfortschritt</span></div><div><span className="eyebrow">DEIN LERNSTAND</span><h2>{summary.total ? `${wrong + once + twice} Fragen können gezielt wiederholt werden` : "Dein Fortschritt beginnt hier."}</h2><p>{metrics.answered} von {metrics.available} Fragen bearbeitet · {wrong} falsch · {once} einmal · {twice} zweimal · {mastered} dreimal richtig</p><div className="progress-track large" aria-label={`${formatProgressPercent(metrics.completionPercent)} Bearbeitungsfortschritt`}><span style={{ width: `${metrics.completionPercent}%` }} /></div><p className="due-summary"><b>Festigung: {formatProgressPercent(metrics.consolidationPercent)}</b>{summary.total ? <> · {due} heute fällig · {stale} länger als 30 Tage nicht geübt.</> : <> · noch keine Punkte erreicht.</>} Festigung und Wiederholungsintervalle sind vom Bearbeitungsfortschritt getrennt.</p>{!summary.total && <button className="primary-button progress-start" onClick={onStart}>Erstes MC-Training starten</button>}</div></div>{startedChapters.length ? <div className="chapter-progress-list">{startedChapters.map((chapter) => <ChapterProgressCard key={chapter.topic} title={chapter.title} category={chapter.category} questions={chapter.questions} progress={progress} onTrain={(mode) => onTrain(chapter.topic, mode)} />)}</div> : <div className="progress-empty"><span>↗</span><div><h2>Noch keine Fragen beantwortet</h2><p>Deine begonnenen MC-Kapitel erscheinen nach dem ersten Training automatisch hier.</p></div></div>}<div className="progress-rule"><span>↺</span><div><b>Gezielte Wiederholung</b><p>Fälligkeit und Lernstufe sind getrennt. Falsche sowie ein- oder zweimal richtige Fragen lassen sich jederzeit freiwillig wiederholen.</p></div></div></section>;
/* Dustin branch version retained temporarily during merge resolution.
  return <section className="page-section progress-page"><div className="section-heading"><div><span className="eyebrow">Gezielt wiederholen</span><h1>Nur das, was noch nicht sitzt.</h1><p>Hier erscheinen ausschließlich bereits begonnene mündliche MC-Kapitel. Wiederholt werden nur falsche oder genau einmal richtig beantwortete Fragen.</p></div></div><div className="progress-overview"><div className="progress-ring" style={{ "--progress": `${summary.average * 3.6}deg` } as React.CSSProperties}><div><b>{summary.average}%</b><span>Begonnen</span></div></div><div><span className="eyebrow">Wiederholungsbedarf</span><h2>{summary.total ? `${wrong + once + twice} Fragen können gezielt wiederholt werden` : "Noch kein MC-Kapitel begonnen"}</h2><p>{summary.total ? `${metrics.answered} von ${metrics.available} verfügbaren Fragen bearbeitet · ${wrong} falsch · ${once} einmal · ${twice} zweimal · ${mastered} dreimal richtig` : "Starte ein mündliches Thema im MC-Training. Erst danach wird es hier angezeigt."}</p><div className="progress-track large"><span style={{ width: `${summary.average}%` }} /></div></div></div>{startedChapters.length ? <div className="chapter-progress-list">{startedChapters.map((chapter) => <ChapterProgressCard key={chapter.topic} title={chapter.title} category={chapter.category} questions={chapter.questions} progress={progress} onTrain={(mode) => onTrain(chapter.topic, mode)} />)}</div> : <div className="progress-empty"><span>↗</span><div><h2>Noch keine begonnenen Themen</h2><p>Unbearbeitete Themen bleiben hier ausgeblendet. Du findest ACS, Schlaganfall, SHT, LAE, Hypoglykämie und Nierensteinkolik unter MC-Training → Mündlich.</p></div></div>}<div className="progress-rule"><span>↺</span><div><b>Gezielte Wiederholung</b><p>Falsche Antworten fallen auf 0 %. Einmal richtig beantwortete Fragen stehen bei 33 %. Nur diese beiden Stapel lassen sich von hier aus erneut starten.</p></div></div></section>;
*/
}
