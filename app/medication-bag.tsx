"use client";

import { useEffect, useId, useRef, useState } from "react";
import { getSupabaseClient } from "./lib/supabaseClient";
import standardPlacements from "./medication-bag-standard.json";

const standardName = "RTW- DRK Saalfeld";
const localStandardKey = "notsan:pax-xl:local-standard-active:v1";
const isLoopback = () => ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
type Placements = Record<string, unknown>;
type Template = { name: string; placements: Placements };
type BagViewer = { loadTemplate: (placements: Placements) => boolean; getTemplate: () => Placements; setTemplateEditing: (allowed: boolean, start?: boolean) => void };

export default function MedicationBag({ userId }: { userId: string | null }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const templatesId = useId();
  const baseline = useRef("{}");
  const [height, setHeight] = useState<number>();
  const [maximized, setMaximized] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [personal, setPersonal] = useState<Template | null>(null);
  const standard: Placements = standardPlacements;
  const [localStandard, setLocalStandard] = useState<Placements | null>(null);
  const [selection, setSelection] = useState<"standard" | "personal" | "draft">("standard");
  const [creating, setCreating] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [name, setName] = useState("");
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const displayedStandard = localStandard ?? standard;

  function openLocalEditor() {
    if (!isLoopback()) {
      setTemplatesOpen(true);
      setMessage("Der lokale Editor ist nur über localhost verfügbar.");
      return;
    }
    window.open("/pax-xl/index.html?local-standard=1", "_blank", "noopener,noreferrer");
  }

  function viewer() {
    return (frame.current?.contentWindow as (Window & { PaxXL?: BagViewer }) | null)?.PaxXL;
  }

  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !isLoopback()) return;
    function syncLocal() {
      try {
        const saved = JSON.parse(window.localStorage.getItem(localStandardKey) ?? "null");
        setLocalStandard(saved && typeof saved === "object" && !Array.isArray(saved) ? saved : null);
      } catch {
        setLocalStandard(null);
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === localStandardKey || event.key === null) syncLocal();
    }
    syncLocal();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    async function load() {
      try {
        const client = getSupabaseClient();
        if (!client) throw new Error("Missing account connection");
        const { data, error } = await client.from("medication_bag_templates").select("name, placements").eq("user_id", userId).maybeSingle();
        if (!active) return;
        if (error) throw error;
        setPersonal(data);
        setName(data?.name ?? "");
        setLoadState("ready");
      } catch {
        if (active) setLoadState("error");
      }
    }
    void load();
    return () => { active = false; };
  }, [userId, retry]);

  useEffect(() => {
    if (!ready || selection !== "standard") return;
    const bag = (frame.current?.contentWindow as (Window & { PaxXL?: BagViewer }) | null)?.PaxXL;
    if (!bag?.getTemplate) return;
    if (JSON.stringify(bag.getTemplate()) === baseline.current && bag.loadTemplate(displayedStandard)) {
      baseline.current = JSON.stringify(bag.getTemplate());
    }
    bag.setTemplateEditing(false);
  }, [ready, selection, displayedStandard]);

  function canDiscard(bag: BagViewer) {
    return JSON.stringify(bag.getTemplate()) === baseline.current || window.confirm("Vorlage wechseln und ungespeicherte Änderungen verwerfen?");
  }

  function switchTemplate(next: "standard" | "personal") {
    const bag = viewer();
    if (!bag?.getTemplate || next === selection || (next === "personal" && !personal)) return;
    if (!canDiscard(bag)) return;
    if (!bag.loadTemplate(next === "personal" && personal ? personal.placements : displayedStandard)) return;
    bag.setTemplateEditing(next === "personal");
    baseline.current = JSON.stringify(bag.getTemplate());
    setSelection(next);
    setName(personal?.name ?? "");
    setCreating(false);
    setMessage("");
  }

  function clearLocalStandard() {
    const bag = viewer();
    if (selection === "standard" && bag?.getTemplate && !canDiscard(bag)) return;
    try {
      window.localStorage.removeItem(localStandardKey);
      if (selection === "standard" && bag?.loadTemplate(standard)) baseline.current = JSON.stringify(bag.getTemplate());
      setLocalStandard(null);
      setMessage("Lokale Überschreibung deaktiviert. Dein lokaler Entwurf bleibt erhalten.");
    } catch {
      setMessage("Die lokale Überschreibung konnte nicht deaktiviert werden.");
    }
  }

  function createPersonal() {
    const bag = viewer(), title = draftName.trim();
    if (!userId || !bag?.getTemplate || !title || saving || !canDiscard(bag)) return;
    if (!bag.loadTemplate({})) return;
    baseline.current = JSON.stringify(bag.getTemplate());
    setSelection("draft");
    setName(title);
    setCreating(false);
    setMessage("");
    bag.setTemplateEditing(true, true);
  }

  async function savePersonal() {
    const bag = viewer(), title = name.trim();
    if (!userId || !bag?.getTemplate || !title || saving || selection === "standard" || loadState !== "ready") return;
    if (selection === "draft" && personal && !window.confirm("Deine bisherige Kontovorlage ersetzen?")) return;
    const placements = bag.getTemplate();
    setSaving(true);
    setMessage("");
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error("Missing account connection");
      const { error } = await client.from("medication_bag_templates").upsert({
        user_id: userId, name: title, placements, updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (error) throw error;
      baseline.current = JSON.stringify(placements);
      setPersonal({ name: title, placements });
      setSelection("personal");
      setMessage("Eigene Vorlage im Konto gespeichert.");
    } catch {
      setMessage("Speichern im Konto fehlgeschlagen. Die Bestückung bleibt hier geöffnet.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    function resize(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "notsan-pax-xl-fullscreen") { setMaximized(value => !value); return; }
      if (event.data?.type !== "notsan-pax-xl-height") return;
      const next = event.data.height;
      if (Number.isFinite(next) && next >= 250 && next <= 3500) setHeight(next + 2);
    }
    window.addEventListener("message", resize);
    return () => window.removeEventListener("message", resize);
  }, []);

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: "notsan-pax-xl-fullscreen-state", active: maximized }, window.location.origin);
    if (!maximized) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const exit = (event: KeyboardEvent) => { if (event.key === "Escape") setMaximized(false); };
    document.addEventListener("keydown", exit);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", exit); };
  }, [maximized]);

  return <section className={`medication-bag${maximized ? " medication-bag-maximized" : ""}`} aria-labelledby="medication-bag-title">
    <header>
      <div><span className="eyebrow">Interaktives Modell</span><h2 id="medication-bag-title">Medikamententasche</h2></div>
      <div className="medication-bag-toolbar">
        <button type="button" className="secondary-button" aria-expanded={templatesOpen} aria-controls={templatesId} onClick={() => setTemplatesOpen(open => !open)}>Vorlage wechseln</button>
        {process.env.NODE_ENV === "development" && <button type="button" className="secondary-button" onClick={openLocalEditor}>Standard lokal bearbeiten</button>}
        {maximized && <button type="button" className="secondary-button" onClick={() => setMaximized(false)}>Vollbild beenden</button>}
      </div>
      <p className="medication-bag-active-template">Aktiv: {selection === "standard" ? standardName : name} {selection === "standard" ? (localStandard ? "· Lokaler Standard" : "· Nur ansehen") : selection === "draft" ? "· Entwurf" : ""}</p>
      <div className="medication-bag-templates" id={templatesId} hidden={!templatesOpen}>
        <div className="medication-bag-template-choices" role="group" aria-label="Taschenvorlage auswählen">
          <button type="button" className="secondary-button" aria-pressed={selection === "standard"} disabled={!ready || saving || selection === "standard"} onClick={() => switchTemplate("standard")}>{standardName} · Standard</button>
          {personal && <button type="button" className="secondary-button" aria-pressed={selection === "personal"} disabled={!ready || saving || selection === "personal"} onClick={() => switchTemplate("personal")}>{personal.name} · Eigene Vorlage</button>}
          {userId && <button type="button" className="secondary-button" disabled={!ready || saving} aria-expanded={creating} onClick={() => { setDraftName(""); setCreating(value => !value); }}>Eigene Tasche erstellen</button>}
        </div>
        {creating && <form onSubmit={(event) => { event.preventDefault(); createPersonal(); }}>
          <label>Name der neuen Tasche<input maxLength={80} required value={draftName} onChange={(event) => setDraftName(event.target.value)} /></label>
          <button type="submit" className="secondary-button" disabled={!draftName.trim() || saving}>Erstellen und bestücken</button>
        </form>}
        {userId && selection !== "standard" && <form onSubmit={(event) => { event.preventDefault(); void savePersonal(); }}>
          <label>Name der eigenen Vorlage
            <input maxLength={80} required value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <button type="submit" className="secondary-button" disabled={!ready || !name.trim() || saving || loadState !== "ready"}>
            {saving ? "Speichert …" : "Im Konto speichern"}
          </button>
        </form>}
        {localStandard && <button type="button" className="secondary-button" disabled={!ready || saving} onClick={clearLocalStandard}>Lokale Überschreibung deaktivieren</button>}
        {!userId && <p>Melde dich an, um eine eigene Vorlage im Konto zu speichern.</p>}
        {userId && loadState === "error" && <p role="status">Die Kontovorlage konnte nicht geladen werden. <button className="secondary-button" type="button" onClick={() => { setLoadState("loading"); setRetry(value => value + 1); }}>Erneut versuchen</button></p>}
        {message && <p role="status">{message}</p>}
      </div>
    </header>
    <iframe ref={frame} src="/pax-xl/index.html?templates=account" title="Interaktive Medikamententasche PAX XL"
      onLoad={() => {
        const bag = viewer();
        frame.current?.contentWindow?.postMessage({ type: "notsan-pax-xl-fullscreen-state", active: maximized }, window.location.origin);
        if (!bag?.getTemplate) return;
        bag.loadTemplate(displayedStandard);
        bag.setTemplateEditing(false);
        baseline.current = JSON.stringify(bag.getTemplate());
        setSelection("standard");
        setReady(true);
      }}
      style={height && !maximized ? { height } : undefined} allowFullScreen referrerPolicy="no-referrer" />
  </section>;
}
