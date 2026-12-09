"use client";

import { useEffect, useState } from "react";

const CHECK_UPDATE_EVENT = "notsan-check-app-update";

export function OfflineBootstrap({ installedVersion }: { installedVersion: string }) {
  const [updateReady, setUpdateReady] = useState(false);
  const [latestVersion, setLatestVersion] = useState("");
  const [installing, setInstalling] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has("app-version")) {
      currentUrl.searchParams.delete("app-version");
      window.history.replaceState(window.history.state, "", currentUrl);
    }
    const worker = "serviceWorker" in navigator ? navigator.serviceWorker : null;
    if (["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) {
      // Dev bundles change frequently. A cached bundle can leave localhost on the loading screen.
      void worker?.getRegistrations().then((registrations) => Promise.all(registrations.map((registration) => registration.unregister()))).catch(() => undefined);
      if ("caches" in window) void caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("notsan-offline-")).map((key) => caches.delete(key)))).catch(() => undefined);
      return;
    }
    const checkForUpdate = async () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      try {
        const response = await fetch(`/api/app-version?t=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) return;
        const payload = await response.json() as { version?: unknown };
        const remoteVersion = typeof payload.version === "string" ? payload.version : "";
        if (!remoteVersion || remoteVersion === "local") return;
        setLatestVersion(remoteVersion);
        setUpdateReady(installedVersion !== remoteVersion);
      } catch {
        // A transient network error must never block the learning app.
      }
    };
    const checkAfterResume = () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      void checkForUpdate();
      void worker?.getRegistration().then((registration) => registration?.update()).catch(() => undefined);
    };
    worker?.addEventListener("controllerchange", checkForUpdate);
    document.addEventListener("visibilitychange", checkAfterResume);
    window.addEventListener("online", checkAfterResume);
    window.addEventListener("pageshow", checkAfterResume);
    window.addEventListener(CHECK_UPDATE_EVENT, checkForUpdate);
    const interval = window.setInterval(() => { void checkForUpdate(); }, 5 * 60 * 1000);
    void worker?.register("/sw.js", { updateViaCache: "none" }).catch(() => undefined);
    void checkForUpdate();
    return () => {
      worker?.removeEventListener("controllerchange", checkForUpdate);
      document.removeEventListener("visibilitychange", checkAfterResume);
      window.removeEventListener("online", checkAfterResume);
      window.removeEventListener("pageshow", checkAfterResume);
      window.removeEventListener(CHECK_UPDATE_EVENT, checkForUpdate);
      window.clearInterval(interval);
    };
  }, [installedVersion]);
  const installUpdate = async () => {
    setInstalling(true);
    setUpdateMessage("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(`/api/app-version?t=${Date.now()}`, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error("Offline");
    } catch {
      setUpdateMessage("Keine Verbindung zur Lernseite. Bitte versuche es erneut.");
      setInstalling(false);
      return;
    } finally {
      window.clearTimeout(timeout);
    }
    // Reload even if the worker update is slow or Safari rejects it.
    if ("serviceWorker" in navigator) {
      await Promise.race([
        navigator.serviceWorker.getRegistration().then((registration) => registration?.update()).catch(() => undefined),
        new Promise((resolve) => window.setTimeout(resolve, 1500)),
      ]);
    }
    const url = new URL(window.location.href);
    url.searchParams.set("app-version", `${latestVersion.slice(0, 8)}-${Date.now()}`);
    window.location.replace(url.toString());
  };
  if (!updateReady) return null;
  return <aside className="app-update-notice" role="status" aria-live="polite">
    <div><strong>Neue Version verfügbar</strong><span>{updateMessage || "Aktualisiere die App, damit du alle neuen Inhalte und Korrekturen siehst."}</span></div>
    <div className="app-update-actions">
      <button type="button" onClick={() => void installUpdate()} disabled={installing}>{installing ? "Wird aktualisiert …" : "Jetzt aktualisieren"}</button>
      <button type="button" className="secondary" onClick={() => setUpdateReady(false)} disabled={installing}>Später</button>
    </div>
  </aside>;
}

export default function OfflineStatusCard() {
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    if ("serviceWorker" in navigator) navigator.serviceWorker.ready.then(() => setReady(true)).catch(() => setReady(false));
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  const refresh = async () => {
    setMessage("Offline-Paket wird aktualisiert …");
    window.dispatchEvent(new Event(CHECK_UPDATE_EVENT));
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration?.active) throw new Error("Offline-Paket noch nicht bereit");
      await registration.update();
      registration.active?.postMessage({ type: "CACHE_APP_SHELL" });
      setMessage("Offline-Paket wird im Hintergrund geladen.");
    } catch { setMessage("Aktualisierung war gerade nicht möglich."); }
  };
  return <section className="offline-status-card"><span className={online ? "online" : "offline"} aria-hidden="true">{online ? "✓" : "⌁"}</span><div><small>Offline lernen</small><h2>{online ? ready ? "Offline-Start ist vorbereitet" : "Offline-Paket wird vorbereitet" : "Du bist gerade offline"}</h2><p>Die App-Oberfläche und bereits geladene Inhalte bleiben ohne Verbindung erreichbar. Lernstand und Antworten werden weiterhin lokal auf diesem Gerät gespeichert und beim nächsten Online-Start wieder synchronisiert.</p>{message && <b role="status">{message}</b>}</div><button type="button" onClick={() => void refresh()} disabled={!online || !ready}>Offline-Paket aktualisieren</button></section>;
}
