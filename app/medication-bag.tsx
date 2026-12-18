"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { PaxCardReference } from "./lib/pax-learning-card";
import { getSupabaseClient } from "./lib/supabaseClient";
import standardPlacements from "./medication-bag-standard.json";
import publicPaxAssets from "./pax-public-assets.json";
import { resolvePublicPaxImage } from "./lib/pax-public-image";
import { lockViewportScroll } from "./lib/viewport-scroll-lock";

const standardName = "RTW- DRK Saalfeld";
const publicPaxAsset = (value:string) => publicPaxAssets.includes(value);
const localStandardKey = "notsan:pax-xl:local-standard-active:v1";
const isLoopback = () => ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
type Placements = Record<string, unknown>;
type Template = { name: string; placements: Placements };
type BagViewer = { loadTemplate: (placements: Placements) => boolean; getTemplate: () => Placements; setTemplateEditing: (allowed: boolean, start?: boolean) => void };

export default function MedicationBag({ userId, renderLearningCard }: { userId: string | null; renderLearningCard?: (record: PaxCardReference) => ReactNode }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const learningDialog = useRef<HTMLDialogElement>(null);
  const [pickedCard, setPickedCard] = useState<{ card: ReactNode; editing: boolean } | null>(null);
  const [packageCardOpen, setPackageCardOpen] = useState(false);
  const templatesId = useId();
  const bagId = useId();
  const [disclosure, setDisclosure] = useState<"initial" | "open" | "closed">("initial");
  const bagOpen = disclosure === "open";
  const baseline = useRef("{}");
  const [height, setHeight] = useState<number>();
  const [maximized, setMaximized] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [personal, setPersonal] = useState<Template | null>(null);
  const [shared, setShared] = useState<Placements | null>(null);
  const [canPublish, setCanPublish] = useState(false);
  const [ownerCheck, setOwnerCheck] = useState<"loading" | "ready" | "error">("loading");
  const [editingShared, setEditingShared] = useState(false);
  const [unmapped, setUnmapped] = useState<Array<{slot:string;name:string}>>([]);
  const [imageChoices, setImageChoices] = useState<Record<string,{name:string;assetId:string}>>({});
  const standard: Placements = standardPlacements;
  const [localStandard, setLocalStandard] = useState<Placements | null>(null);
  const [localEditing, setLocalEditing] = useState(false);
  const [selection, setSelection] = useState<"standard" | "personal" | "draft">("standard");
  const [creating, setCreating] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [name, setName] = useState("");
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const displayedStandard = editingShared ? shared ?? standard : localStandard ?? shared ?? standard;
  const activeTemplate = selection === "standard"
    ? standardName + (editingShared ? " · Öffentliche Vorlage bearbeiten" : !userId ? " · Gastkopie, wird nicht gespeichert" : localEditing ? " · Lokal" : " · Nur ansehen")
    : name + (selection === "draft" ? " · Entwurf" : "");

  function viewer() {
    return (frame.current?.contentWindow as (Window & { PaxXL?: BagViewer }) | null)?.PaxXL;
  }

  useEffect(() => {
    let active = true;
    const client = getSupabaseClient();
    if (!client) return;
    void client.from("medication_bag_standard").select("placements").eq("singleton",true).maybeSingle().then(({data,error})=>{
      if(active && !error && data?.placements) setShared(data.placements);
    });
    if(userId) void client.from("medication_bag_owner").select("user_id").eq("user_id",userId).maybeSingle().then(({data,error})=>{
      if(active) {
        setCanPublish(!error && data?.user_id===userId);
        setOwnerCheck(error?"error":"ready");
      }
    });
    return ()=>{active=false;};
  }, [userId]);

  useEffect(() => {
    function showLearningCard(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow ||
          event.data?.type !== "notsan-pax-xl-learning-card" || !event.data.record) return;
      const card = renderLearningCard?.(event.data.record);
      if (card) setPickedCard({ card, editing: event.data.editing === true });
      else frame.current?.contentWindow?.postMessage({ type: "notsan-pax-xl-package-card" }, window.location.origin);
    }
    window.addEventListener("message", showLearningCard);
    return () => window.removeEventListener("message", showLearningCard);
  }, [renderLearningCard]);

  useEffect(() => {
    if (pickedCard && !learningDialog.current?.open) learningDialog.current?.showModal();
  }, [pickedCard]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !isLoopback()) return;
    setLocalEditing(true);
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
    const current = JSON.stringify(bag.getTemplate());
    if (current === baseline.current && current !== JSON.stringify(displayedStandard) && bag.loadTemplate(displayedStandard)) {
      baseline.current = JSON.stringify(bag.getTemplate());
    }
    bag.setTemplateEditing(editingShared || localEditing || !userId);
  }, [ready, selection, displayedStandard, localEditing, userId, editingShared]);

  useEffect(() => {
    if (editingShared || !userId || !localEditing || selection !== "standard") return;
    function saveLocal(event: MessageEvent) {
      const activeFrame = frame.current;
      if (event.origin !== window.location.origin || event.source !== activeFrame?.contentWindow ||
          event.data?.type !== "notsan-pax-xl-placement-changed") return;
      const bag = (activeFrame?.contentWindow as (Window & { PaxXL?: BagViewer }) | null)?.PaxXL;
      if (!bag?.getTemplate) return;
      const placements = bag.getTemplate();
      const serialized = JSON.stringify(placements);
      try {
        window.localStorage.setItem(localStandardKey, serialized);
        baseline.current = serialized;
        setLocalStandard(placements);
        activeFrame?.contentWindow?.postMessage({type:"notsan-pax-xl-save-state", ok:true}, window.location.origin);
      } catch {
        activeFrame?.contentWindow?.postMessage({type:"notsan-pax-xl-save-state", ok:false}, window.location.origin);
      }
    }
    window.addEventListener("message", saveLocal);
    return () => window.removeEventListener("message", saveLocal);
  }, [localEditing, selection, userId, editingShared]);

  function canDiscard(bag: BagViewer) {
    return JSON.stringify(bag.getTemplate()) === baseline.current || window.confirm("Vorlage wechseln und ungespeicherte Änderungen verwerfen?");
  }

  function switchTemplate(next: "standard" | "personal") {
    const bag = viewer();
    if (!bag?.getTemplate || next === selection || (next === "personal" && !personal)) return;
    if (!canDiscard(bag)) return;
    if (!bag.loadTemplate(next === "personal" && personal ? personal.placements : displayedStandard)) return;
    bag.setTemplateEditing(next === "personal" || localEditing || !userId);
    baseline.current = JSON.stringify(bag.getTemplate());
    setSelection(next);
    setEditingShared(false);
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
    setEditingShared(false);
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

  function editShared() {
    const bag=viewer();
    if(!canPublish||!userId||!ready||saving||!bag?.getTemplate||!canDiscard(bag))return;
    if(!bag.loadTemplate(shared??standard))return;
    baseline.current=JSON.stringify(bag.getTemplate());
    setSelection("standard");
    setEditingShared(true);
    setUnmapped([]);
    setImageChoices({});
    setTemplatesOpen(false);
    setMessage("");
    bag.setTemplateEditing(true,true);
  }

  async function publishShared() {
    const bag=viewer();
    if(!canPublish||!userId||!editingShared||saving||!bag?.getTemplate)return;
    const source=bag.getTemplate();
    const placements:Placements={};
    const missing:typeof unmapped=[];
    for(const [slot,item] of Object.entries(source)){
      const record=item as {assetId?:string;name?:string;activeIngredient?:string;strengthMg?:number;volumeMl?:number;position?:{x:number;y:number}};
      const choice=imageChoices[slot];
      const assetId=resolvePublicPaxImage(record,publicPaxAssets)??(choice?.name===record.name?choice?.assetId:undefined);
      if(!assetId||!publicPaxAsset(assetId)){
        missing.push({slot,name:record.name||"Artikel"});
        continue;
      }
      const {position}=record;
      const cleanPosition=Number.isFinite(position?.x)&&Number.isFinite(position?.y)?{x:position?.x,y:position?.y}:undefined;
      placements[slot]={name:assetId.replace(/\.png$/,"").replace(/-/g," "),assetId,publicCatalog:true,position:cleanPosition};
    }
    setUnmapped(missing);
    if(missing.length){
      setTemplatesOpen(true);
      setMessage("Für diese Steckplätze konnte kein Bild eindeutig zugeordnet werden. Wähle das passende öffentliche Bild aus und klicke erneut auf „Standardtasche veröffentlichen“.");
      return;
    }
    if(!window.confirm("Diese Bestückung wird zur gemeinsamen Standardtasche für alle. Jetzt veröffentlichen?"))return;
    setSaving(true);
    try{
      const client=getSupabaseClient();
      if(!client)throw Error();
      const {data,error}=await client.from("medication_bag_standard").update({placements}).eq("singleton",true).select("placements").single();
      if(error||!data)throw Error();
      setShared(data.placements);
      setImageChoices({});
      baseline.current=JSON.stringify(source);
      setMessage("Standardtasche veröffentlicht. Andere sehen sie beim nächsten Laden.");
    }catch{setMessage("Veröffentlichen fehlgeschlagen. Die Bestückung bleibt hier geöffnet.");}
    finally{setSaving(false);}
  }

  function editPersonal() {
    if (!ready || saving) return;
    const bag = viewer();
    if (!bag?.getTemplate) return;
    if (!userId) { bag.setTemplateEditing(true, true); return; }
    if (selection === "standard") {
      if (!personal) {
        setDraftName("");
        setCreating(true);
        setTemplatesOpen(true);
        return;
      }
      if (!canDiscard(bag) || !bag.loadTemplate(personal.placements)) return;
      baseline.current = JSON.stringify(bag.getTemplate());
      setName(personal.name);
      setSelection("personal");
      setMessage("");
    }
    bag.setTemplateEditing(true, true);
  }

  function sendAccountControls() {
    frame.current?.contentWindow?.postMessage({
      type: "notsan-pax-xl-account-controls",
      visible: true, guest: !userId, edit: ready && !saving, save: !!userId && ready && selection !== "standard" && !!name.trim() && loadState === "ready" && !saving,
      canPublish, editingShared,
      saving, message,
    }, window.location.origin);
  }

  useEffect(() => {
    function accountAction(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "notsan-pax-xl-edit-personal") editPersonal();
      if (event.data?.type === "notsan-pax-xl-save-personal") void savePersonal();
      if (event.data?.type === "notsan-pax-xl-edit-shared") editShared();
      if (event.data?.type === "notsan-pax-xl-publish-shared") void publishShared();
    }
    window.addEventListener("message", accountAction);
    sendAccountControls();
    return () => window.removeEventListener("message", accountAction);
  });

  useEffect(() => {
    function resize(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "notsan-pax-xl-fullscreen") { setMaximized(value => !value); return; }
      if (event.data?.type === "notsan-pax-xl-package-card-state") { setPackageCardOpen(event.data.open === true); return; }
      if (event.data?.type === "notsan-pax-xl-templates") { setTemplatesOpen(value => !value); return; }
      if (event.data?.type !== "notsan-pax-xl-height") return;
      const next = event.data.height;
      if (Number.isFinite(next) && next >= 250 && next <= 3500) setHeight(next + 2);
    }
    window.addEventListener("message", resize);
    return () => window.removeEventListener("message", resize);
  }, []);

  const lockBackground = maximized || Boolean(pickedCard) || packageCardOpen;
  useLayoutEffect(() => {
    if (lockBackground) return lockViewportScroll(window);
  }, [lockBackground]);

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: "notsan-pax-xl-active", label: activeTemplate }, window.location.origin);
  }, [activeTemplate]);

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: "notsan-pax-xl-fullscreen-state", active: maximized }, window.location.origin);
    if (!maximized) return;
    const exit = (event: KeyboardEvent) => { if (event.key === "Escape" && !learningDialog.current?.open) setMaximized(false); };
    document.addEventListener("keydown", exit);
    return () => document.removeEventListener("keydown", exit);
  }, [maximized]);

  return <section className="medication-bag-section" aria-labelledby="medication-bag-title">
    <h2 id="medication-bag-title" className="medication-bag-heading">
      <button type="button" className="medication-bag-toggle" aria-expanded={bagOpen} aria-controls={bagId}
        onClick={() => setDisclosure(bagOpen ? "closed" : "open")}>
        <span className="medication-bag-toggle-icon" aria-hidden="true">✚</span>
        <span className="medication-bag-toggle-label"><strong>Medikamententasche</strong><small>Interaktives Ampullarium · PAX XL</small></span>
        <span className="medication-bag-toggle-action" aria-hidden="true">{bagOpen ? "Zuklappen" : "Aufklappen"}</span>
        <span className="medication-bag-chevron" aria-hidden="true" />
      </button>
    </h2>
    <div id={bagId} hidden={!bagOpen} className={`medication-bag${maximized ? " medication-bag-maximized" : ""}${templatesOpen ? " medication-bag-templates-open" : ""}`}>
    <header>
      <div className="medication-bag-active-template"><span className="eyebrow">Aktive Vorlage</span><p><strong>{activeTemplate}</strong></p></div>
      <div className="medication-bag-toolbar">
        <button type="button" className="secondary-button" aria-expanded={templatesOpen} aria-controls={templatesId} onClick={() => setTemplatesOpen(open => !open)}>Vorlage wechseln</button>
        {maximized && <button type="button" className="secondary-button" onClick={() => setMaximized(false)}>Vollbild beenden</button>}
      </div>
      {!templatesOpen && message && <p className="medication-bag-notice" role="status">{message}</p>}
      <div className="medication-bag-publish" hidden={!templatesOpen || (!canPublish && ownerCheck !== "error")} aria-label="Gemeinsame Standardtasche">
        <button type="button" className="secondary-button" disabled={!canPublish||!ready||saving||editingShared} onClick={editShared}>Standardtasche bearbeiten</button>
        <button type="button" className="secondary-button" disabled={!canPublish||!editingShared||saving} onClick={()=>void publishShared()}>
          {saving&&editingShared?"Veröffentlicht …":"Standardtasche veröffentlichen"}
        </button>
        <p role="status">{ownerCheck==="error" ? "Veröffentlichungsrecht konnte nicht geprüft werden. Lade die Seite neu."
          : !canPublish ? "Dieses Konto darf nur die eigene Tasche speichern."
          : !editingShared ? "Wähle zuerst „Standardtasche bearbeiten“." : "Änderungen werden erst mit „Standardtasche veröffentlichen“ für alle sichtbar."}</p>
      </div>
      {templatesOpen&&editingShared&&unmapped.length>0&&<div className="medication-bag-templates" aria-label="Fehlende öffentliche Bilder zuordnen">
        {unmapped.map(({slot,name})=><label key={slot}>{name} · {slot}
          <select value={imageChoices[slot]?.assetId??""} onChange={event=>setImageChoices(current=>({...current,[slot]:{name,assetId:event.target.value}}))}>
            <option value="">Öffentliches Bild auswählen …</option>
            {publicPaxAssets.map(file=><option key={file} value={file}>{file.replace(/\.png$/,"")}</option>)}
          </select>
        </label>)}
      </div>}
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
        {!userId && <p>Du kannst die Gastkopie bearbeiten. Nach dem Neuladen gehen Änderungen verloren. Melde dich an, um eine eigene Vorlage zu speichern.</p>}
        {userId && loadState === "error" && <p role="status">Die Kontovorlage konnte nicht geladen werden. <button className="secondary-button" type="button" onClick={() => { setLoadState("loading"); setRetry(value => value + 1); }}>Erneut versuchen</button></p>}
        {message && <p role="status">{message}</p>}
      </div>
    </header>
    {disclosure !== "initial" && <iframe ref={frame} src="/pax-xl/index.html?templates=account" title="Interaktive Medikamententasche PAX XL"
      onLoad={() => {
        setPackageCardOpen(false);
        const bag = viewer();
        sendAccountControls();
        frame.current?.contentWindow?.postMessage({ type: "notsan-pax-xl-fullscreen-state", active: maximized }, window.location.origin);
        frame.current?.contentWindow?.postMessage({ type: "notsan-pax-xl-active", label: activeTemplate }, window.location.origin);
        if (!bag?.getTemplate) return;
        bag.loadTemplate(displayedStandard);
        bag.setTemplateEditing(localEditing || !userId);
        baseline.current = JSON.stringify(bag.getTemplate());
        setSelection("standard");
        setReady(true);
      }}
      style={height && !maximized ? { height } : undefined} allowFullScreen referrerPolicy="no-referrer" />}
    <dialog ref={learningDialog} className="pax-learning-dialog" aria-label="Medikamentenlernkarte" onClose={() => setPickedCard(null)}>
      {pickedCard && <>
        <div className="pax-learning-toolbar">
          {pickedCard.editing && <button type="button" className="secondary-button" onClick={() => {
            learningDialog.current?.close();
            frame.current?.contentWindow?.postMessage({ type: "notsan-pax-xl-package-card" }, window.location.origin);
          }}>Steckplatz bearbeiten</button>}
          <button type="button" className="secondary-button" onClick={() => learningDialog.current?.close()} aria-label="Lernkarte schließen">×</button>
        </div>
        {pickedCard.card}
      </>}
    </dialog>
    </div>
  </section>;
}
