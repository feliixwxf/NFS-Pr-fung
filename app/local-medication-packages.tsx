"use client";

import { createContext, useContext, useEffect, useId, useState, type ReactNode } from "react";

type PackageRow = [form: string, size: string, concentration: string];
type PackageMap = Record<string, PackageRow[]>;
const LocalPackageContext = createContext<PackageMap | null>(null);

const packageNumber = (value: string) => Number(value.replace(/\./g, "").replace(",", "."));
const displayNumber = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });

function packageLabel([, size, concentration]: PackageRow) {
  const volume = size.match(/^(\d+(?:,\d+)?)\s*(?:-|\s)?ml\b(?: oder (\d+(?:,\d+)?)\s*ml)?/i);
  const strength = concentration.match(/^(\d[\d.,]*)\s*(mg|µg|I\.E\.)(\/ml| je (?:Hub|Sprühstoß))/);
  if (volume && strength?.[3] === "/ml") {
    const amounts = [volume[1], volume[2]].filter(Boolean).map(ml => ({
      amount: `${displayNumber.format(packageNumber(ml) * packageNumber(strength[1]))} ${strength[2]}`,
      volume: `${ml} ml`,
    }));
    return {
      pack: amounts.map(entry => `${entry.amount} / ${entry.volume}`).join(" oder "),
      strength: strength[0],
    };
  }
  const quantity = size.match(/^\d+(?:,\d+)?(?:\s*|-)(?:ml|mg|g)\b/)?.[0];
  return { pack: quantity ?? "", strength: strength?.[0] ?? "" };
}

function isPackageMap(value: unknown): value is PackageMap {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.values(value).every(rows => Array.isArray(rows) && rows.every(row =>
      Array.isArray(row) && row.length === 3 && row.every(entry => typeof entry === "string")));
}

export function LocalMedicationPackages({ children }: { children: ReactNode }) {
  const [packages, setPackages] = useState<PackageMap | null>(null);
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) return;
    const request = new AbortController();
    fetch("/api/local-medication-packages", { cache: "no-store", signal: request.signal })
      .then(async response => { if (response.ok) { const result: unknown = await response.json(); if (isPackageMap(result)) setPackages(result); } })
      .catch(() => undefined);
    return () => request.abort();
  }, []);
  return <LocalPackageContext.Provider value={packages}>{children}</LocalPackageContext.Provider>;
}

export function LocalMedicationPackageLabel({ medication }: { medication: string }) {
  const packages = useContext(LocalPackageContext);
  const popoverId = useId();
  if (!packages) return null;
  const entries = Object.hasOwn(packages, medication) ? packages[medication] : [];
  const first = entries[0];
  const compact = first ? packageLabel(first) : { pack: "", strength: "" };
  const label = [compact.pack, compact.strength].filter(Boolean).join(" · ") || "Packungsinfo";
  return <div className="medication-package-label">
    <button type="button" className="medication-package-tag" popoverTarget={popoverId} aria-label={`Lokale Packungsangaben zu ${medication}: ${label}`}>
      <span className="medication-package-tag-values">{compact.pack && <span>{compact.pack}</span>}{compact.strength && <span>{compact.strength}</span>}{!compact.pack && !compact.strength && "Packungsinfo"}</span>
      {entries.length > 1 && <span className="medication-package-count">+{entries.length - 1}</span>}
    </button>
    <div id={popoverId} popover="auto" className="medication-package-popover" role="group" aria-labelledby={`${popoverId}-label`}>
      <div className="medication-package-popover-title">
        <strong id={`${popoverId}-label`}>Packungsangaben · {medication}</strong>
        <button type="button" popoverTarget={popoverId} popoverTargetAction="hide" aria-label="Packungsangaben schließen">×</button>
      </div>
      {entries.length ? <ul>{entries.map((entry) => {
        const [form, size, concentration] = entry;
        const total = packageLabel(entry).pack;
        return <li key={form}><strong>{form}</strong><p>{total.includes(" / ") ? total : size} · {concentration}</p></li>;
      })}</ul> : <p>Keine eindeutig zuordenbare Packungsangabe vorhanden.</p>}
      <p>Nur lokal. Keine Anwendungsdosis. Präparat und Etikett prüfen.</p>
    </div>
  </div>;
}
