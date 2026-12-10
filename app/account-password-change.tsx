"use client";

import { type FormEvent, useState } from "react";
import { getSupabaseClient } from "./lib/supabaseClient";

export default function AccountPasswordChange() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const currentPassword = String(fields.get("current-password") ?? "");
    const password = String(fields.get("new-password") ?? "");
    if (password.length < 12) { setMessage("Bitte wähle mindestens 12 Zeichen."); return; }
    if (password !== fields.get("confirm-password")) { setMessage("Die beiden neuen Passwörter stimmen nicht überein."); return; }
    if (password === currentPassword) { setMessage("Wähle ein anderes Passwort als dein bisheriges."); return; }
    const client = getSupabaseClient();
    if (!client) { setMessage("Die Kontofunktion ist gerade nicht verfügbar."); return; }

    setBusy(true);
    setMessage("");
    try {
      const { error } = await client.auth.updateUser({ password, current_password: currentPassword });
      if (error) {
        switch (error.code) {
          case "invalid_credentials":
            setMessage("Das aktuelle Passwort stimmt nicht."); break;
          case "weak_password":
            setMessage("Das neue Passwort erfüllt die Sicherheitsanforderungen nicht. Wähle ein stärkeres Passwort."); break;
          case "same_password":
            setMessage("Wähle ein anderes Passwort als dein bisheriges."); break;
          case "reauthentication_needed":
          case "session_expired":
          case "session_not_found":
            setMessage("Bitte melde dich erneut an und versuche es direkt danach noch einmal."); break;
          case "over_request_rate_limit":
            setMessage("Zu viele Versuche. Bitte warte kurz und versuche es erneut."); break;
          default:
            setMessage("Das Passwort konnte nicht geändert werden. Bitte versuche es erneut.");
        }
        return;
      }
      form.reset();
      setMessage("Dein neues Passwort wurde gespeichert.");
    } catch {
      setMessage("Das Passwort konnte nicht geändert werden. Bitte prüfe deine Verbindung und versuche es erneut.");
    } finally {
      setBusy(false);
    }
  };

  return <details className="account-password-change">
    <summary>Passwort ändern</summary>
    <form onSubmit={submit}>
      <label>Aktuelles Passwort<input name="current-password" type="password" autoComplete="current-password" required disabled={busy} /></label>
      <label>Neues Passwort<input name="new-password" type="password" autoComplete="new-password" minLength={12} required disabled={busy} /></label>
      <label>Neues Passwort wiederholen<input name="confirm-password" type="password" autoComplete="new-password" minLength={12} required disabled={busy} /></label>
      <button className="password-reset-button" type="submit" disabled={busy}>{busy ? "Wird gespeichert …" : "Neues Passwort speichern"}</button>
      {message && <p className="account-setting-message" role="status">{message}</p>}
    </form>
  </details>;
}
