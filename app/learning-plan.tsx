"use client";

import { useEffect, useMemo, useState } from "react";
import { dueQuestionIds, type QuestionProgress } from "./lib/questionProgress";
import { loadMultipleChoiceSession, saveMultipleChoiceSession } from "./lib/cloudProgress";
import { notifyPersonalFeatureChanged } from "./lib/personalFeatureSync";
import OfflineStatusCard from "./offline-support";
import "./learning-plan-actions.css";

export type LearningPlanTopic = {
  topic: string;
  number: string;
  title: string;
  questionIds: string[];
  oralIndex?: number;
  writtenPath?: string;
};

export type LearningPlanQuestion = { prompt: string; topicTitle: string };
export type DailyQuestionRound = { day: string; allIds: string[]; openIds: string[] };

type PlanSettings = { examDate: string; dailyMinutes: number; updatedAt: string };

const DEFAULT_SETTINGS: PlanSettings = { examDate: "", dailyMinutes: 30, updatedAt: "" };
const CLOUD_SETTINGS_KEY = "learning-plan-settings-v1";

function readSettings(storageKey: string): PlanSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return {
      examDate: typeof saved.examDate === "string" ? saved.examDate : "",
      dailyMinutes: [15, 30, 45, 60].includes(saved.dailyMinutes) ? saved.dailyMinutes : 30,
      updatedAt: typeof saved.updatedAt === "string" ? saved.updatedAt : "",
    };
  } catch { return DEFAULT_SETTINGS; }
}

function parseSettings(value: unknown): PlanSettings | null {
  if (!value || typeof value !== "object") return null;
  const saved = value as Partial<PlanSettings>;
  if (typeof saved.examDate !== "string" || ![15, 30, 45, 60].includes(Number(saved.dailyMinutes))) return null;
  return { examDate: saved.examDate, dailyMinutes: Number(saved.dailyMinutes), updatedAt: typeof saved.updatedAt === "string" ? saved.updatedAt : "" };
}

function daysUntil(date: string) {
  if (!date) return null;
  const target = new Date(`${date}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function localDayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dayKeyFromTimestamp(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : localDayKey(date);
}

function millisecondsUntilNextLocalDay(now = new Date()) {
  const nextDay = new Date(now);
  nextDay.setHours(24, 0, 0, 50);
  return Math.max(250, nextDay.getTime() - now.getTime());
}

function dailyScore(value: string) {
  let hash = 2166136261;
  for (const character of value) { hash ^= character.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}

export default function LearningPlan({
  progress,
  completedTopics,
  topics,
  userId,
  onTrain,
  onRead,
  onDueReview,
  questionLabels,
}: {
  progress: QuestionProgress;
  completedTopics: number[];
  topics: LearningPlanTopic[];
  userId: string | null;
  onTrain: (topic: string) => void;
  onRead: (topic: LearningPlanTopic) => void;
  onDueReview: (selection: string | DailyQuestionRound) => void;
  questionLabels: Record<string, LearningPlanQuestion>;
}) {
  const storageKey = `notsan-learning-plan-v1:${userId || "local"}`;
  const [settings, setSettings] = useState<PlanSettings>(DEFAULT_SETTINGS);
  const [loadedStorageKey, setLoadedStorageKey] = useState("");
  const [planDay, setPlanDay] = useState(() => localDayKey());

  // Lokale Daten starten sofort. Im Lernkonto gewinnt danach der zeitlich neuere Stand
  // zwischen diesem Gerät und der privaten Cloud-Zeile.
  useEffect(() => {
    let cancelled = false;
    const local = readSettings(storageKey);
    const load = async () => {
      let next = local;
      if (userId) {
        try {
          const remote = await loadMultipleChoiceSession(userId, CLOUD_SETTINGS_KEY);
          const parsedRemote = parseSettings(remote?.payload);
          const remoteSettings = parsedRemote ? { ...parsedRemote, updatedAt: parsedRemote.updatedAt || remote?.updatedAt || "" } : null;
          if (remoteSettings && (!local.updatedAt || remoteSettings.updatedAt > local.updatedAt)) next = remoteSettings;
          else if (local.updatedAt) await saveMultipleChoiceSession(userId, CLOUD_SETTINGS_KEY, local, local.updatedAt);
          else if (!remoteSettings && local.examDate) {
            next = { ...local, updatedAt: new Date().toISOString() };
            await saveMultipleChoiceSession(userId, CLOUD_SETTINGS_KEY, next, next.updatedAt);
          }
        } catch { /* Offline bleibt der lokale Stand erhalten und wird später erneut gespeichert. */ }
      }
      if (!cancelled) { setSettings(next); setLoadedStorageKey(storageKey); }
    };
    void load();
    return () => { cancelled = true; };
  }, [storageKey, userId]);
  useEffect(() => {
    if (loadedStorageKey !== storageKey) return;
    localStorage.setItem(storageKey, JSON.stringify(settings));
    if (userId && settings.updatedAt) void saveMultipleChoiceSession(userId, CLOUD_SETTINGS_KEY, settings, settings.updatedAt).catch(() => undefined);
  }, [loadedStorageKey, settings, storageKey, userId]);

  const updateSettings = (change: Partial<Pick<PlanSettings, "examDate" | "dailyMinutes">>) => {
    setSettings((current) => ({ ...current, ...change, updatedAt: new Date().toISOString() }));
  };

  useEffect(() => {
    let timer = 0;
    const scheduleNextDay = () => {
      timer = window.setTimeout(() => {
        setPlanDay(localDayKey());
        scheduleNextDay();
      }, millisecondsUntilNextLocalDay());
    };
    scheduleNextDay();
    return () => window.clearTimeout(timer);
  }, []);

  const dueIds = useMemo(() => {
    void planDay; // Recalculate when the local calendar day changes at midnight.
    return new Set(dueQuestionIds(progress));
  }, [planDay, progress]);
  const duePlanKey = `notsan-learning-plan-due-v1:${userId || "local"}:${planDay}`;
  const [dailyDuePlan, setDailyDuePlan] = useState<{ key: string; ids: string[] }>({ key: "", ids: [] });
  useEffect(() => {
    const timer = window.setTimeout(() => {
      let stored: string[] = [];
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(duePlanKey) || "[]");
        if (Array.isArray(saved)) stored = saved.filter((value): value is string => typeof value === "string");
      } catch { /* Start with the currently due questions. */ }
      const next = [...new Set([...stored, ...dueIds])];
      setDailyDuePlan({ key: duePlanKey, ids: next });
      localStorage.setItem(duePlanKey, JSON.stringify(next));
      notifyPersonalFeatureChanged();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [duePlanKey, dueIds]);
  const plannedDueIds = [...new Set([...(dailyDuePlan.key === duePlanKey ? dailyDuePlan.ids : []), ...dueIds])]
    .filter((id) => Object.hasOwn(questionLabels, id));
  const openIds = plannedDueIds.filter((id) => dayKeyFromTimestamp(progress[id]?.updatedAt) !== planDay);
  const openDailyRound = () => onDueReview({ day: planDay, allIds: plannedDueIds, openIds });
  const dailySeed = `${planDay}:${settings.examDate || "ohne-pruefungsdatum"}:${userId || "local"}`;
  const ranked = useMemo(() => topics.map((topic) => {
    const records = topic.questionIds.map((id) => progress[id]).filter(Boolean);
    const answered = records.length;
    const wrong = records.filter((record) => record.lastResult === "wrong").length;
    const due = topic.questionIds.filter((id) => dueIds.has(id)).length;
    const security = answered ? records.reduce((sum, record) => sum + record.correctCount / 3, 0) / answered : null;
    const priority = due * 10 + wrong * 7 + (security === null ? 0 : (1 - security) * 5) + (answered ? 2 : 0);
    return { ...topic, answered, wrong, due, security, priority, dailyOrder: dailyScore(`${dailySeed}:${topic.topic}`) };
  }).sort((a, b) => b.priority - a.priority || b.wrong - a.wrong || a.dailyOrder - b.dailyOrder), [dailySeed, dueIds, progress, topics]);

  const weak = ranked.find((topic) => topic.answered > 0) || ranked[0];
  const fresh = ranked.find((topic) => topic.topic !== weak?.topic && (topic.writtenPath !== undefined || (topic.oralIndex !== undefined && !completedTopics.includes(topic.oralIndex + 1))) && !topic.questionIds.some((id) => progress[id]));
  const minutes = settings.dailyMinutes;
  const examDays = daysUntil(settings.examDate);
  const today = [
    openIds.length ? { icon: "↺", label: "Wiederholen", title: `${openIds.length} offene Frage${openIds.length === 1 ? "" : "n"}`, text: "Bearbeite die offenen Fragen gemeinsam in einer Runde.", action: "Wiederholung starten", run: openDailyRound } : null,
    weak ? { icon: "◎", label: "Schwerpunkt", title: weak.title, text: weak.answered ? `${weak.wrong} zuletzt falsch · ${weak.due} heute fällig. Trainiere gezielt statt wahllos.` : "Beginne mit einem prüfungsrelevanten Themenblock.", action: "MC-Training starten", run: () => onTrain(weak.topic) } : null,
    fresh ? { icon: "+", label: "Neuer Stoff", title: fresh.title, text: `Plane etwa ${Math.max(10, Math.round(minutes * .4))} Minuten für Lesen, Verstehen und anschließende Selbstkontrolle ein.`, action: "Kapitel lesen", run: () => onRead(fresh) } : null,
  ].filter(Boolean).slice(0, minutes <= 15 ? 2 : minutes <= 30 ? 3 : 4) as Array<{ icon: string; label: string; title: string; text: string; action: string; run: () => void }>;

  return <section className="page-section learning-plan-page">
    <div className="section-heading"><div><span className="eyebrow">Persönlicher Lernplan</span><h1>Heute gezielt lernen.</h1><p>Der Plan verbindet fällige Wiederholungen, deine bisherigen Fehler und neue Kapitel. Er passt sich nach jeder beantworteten Frage automatisch an.</p></div><div className="source-badge"><b>{minutes}</b><span>Minuten heute</span></div></div>
    <section className="learning-plan-settings" aria-label="Lernplan einstellen"><label><span>Prüfungsdatum</span><input type="date" value={settings.examDate} min={new Date().toISOString().slice(0, 10)} onChange={(event) => updateSettings({ examDate: event.target.value })} /><small>{settings.examDate ? userId ? "✓ Im Lernkonto gespeichert und geräteübergreifend synchronisiert" : "✓ Dauerhaft auf diesem Gerät gespeichert" : "Datum einmal auswählen – es bleibt gespeichert"}</small></label><label><span>Zeit pro Tag</span><select value={settings.dailyMinutes} onChange={(event) => updateSettings({ dailyMinutes: Number(event.target.value) })}>{[15, 30, 45, 60].map((value) => <option key={value} value={value}>{value} Minuten</option>)}</select><small>Der Tagesplan endet um 00:00 Uhr und wird dann automatisch neu aufgebaut.</small></label><div className="learning-plan-countdown"><small>Bis zur Prüfung</small><b>{examDays === null ? "Datum wählen" : examDays < 0 ? "Termin vorbei" : examDays === 0 ? "Heute" : `${examDays} Tage`}</b></div></section>
    {plannedDueIds.length > 0 && <section className="learning-plan-due-overview" aria-label="Fällige Fragen">
      <header><div><small>Direkte Wiederholung</small><h2>Deine heutigen Fragen</h2></div><b>{plannedDueIds.length - openIds.length} / {plannedDueIds.length} erledigt</b></header>
      {openIds.length > 0 && <button className="primary-button learning-plan-round-button" type="button" onClick={openDailyRound}>{openIds.length === 1 ? "Offene Frage starten" : `Alle ${openIds.length} offenen Fragen starten`} →</button>}
      <div>{plannedDueIds.map((id) => {
        const item = questionLabels[id];
        const done = dayKeyFromTimestamp(progress[id]?.updatedAt) === planDay;
        return <article className={done ? "completed" : ""} key={id}><span aria-hidden="true">{done ? "✓" : "?"}</span><div><small>{item.topicTitle}</small><p>{item.prompt}</p></div><button type="button" onClick={() => onDueReview(id)}>{done ? "Noch einmal öffnen" : "Direkt zur Frage"} →</button></article>;
      })}</div>
    </section>}
    <div className="learning-plan-list">{today.map((task, index) => <article key={`${task.label}-${task.title}`}><span className="learning-plan-step">{String(index + 1).padStart(2, "0")}</span><div className="learning-plan-icon" aria-hidden="true">{task.icon}</div><div><small>{task.label}</small><h2>{task.title}</h2><p>{task.text}</p></div><button type="button" onClick={task.run}>{task.action} <span>→</span></button></article>)}</div>
    {!Object.keys(progress).length && <aside className="learning-plan-note"><b>Der Plan lernt mit dir.</b><p>Zu Beginn erhältst du einen ausgewogenen Einstieg. Sobald du Fragen beantwortet hast, rücken falsche und fällige Inhalte automatisch nach oben.</p></aside>}
    <OfflineStatusCard />
  </section>;
}
