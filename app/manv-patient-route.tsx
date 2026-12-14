"use client";

import { useState } from "react";
import AnimationAccordion from "./animation-accordion";

const places = {
  scene: { label: "Schadensstelle", short: "Schadensstelle", x: 78, y: 58, kind: "patient", text: "Hier passiert das Ereignis. Im Beispiel wird die verletzte Person aus dem Gefahrenbereich gerettet und zur sicheren Patientenablage gebracht." },
  collection: { label: "Patientenablage", short: "Patientenablage", x: 280, y: 78, kind: "patient", text: "An einem sicheren Ort außerhalb des Gefahrenbereichs werden Verletzte gesammelt, gekennzeichnet und soweit möglich erstversorgt. Von hier kann es zum Behandlungsplatz oder direkt zum Transport gehen." },
  treatment: { label: "Behandlungsplatz", short: "Behandlungsplatz", x: 78, y: 160, kind: "patient", text: "Hier werden Patienten nach Sichtung strukturiert notfallmedizinisch versorgt und auf den Weitertransport vorbereitet. Ein Behandlungsplatz ist nicht bei jeder Lage nötig." },
  handover: { label: "Übergabe zum Transport", short: "Transportübergabe", x: 280, y: 200, kind: "patient", text: "Der Patient wird am vorgesehenen Übergabepunkt an die Fahrzeugbesatzung übergeben. Die Transportorganisation koordiniert Priorität, geeignetes Fahrzeug und Zielklinik." },
  hospital: { label: "Zielklinik", short: "Zielklinik", x: 280, y: 303, kind: "patient", text: "Das Rettungsmittel bringt den Patienten in die zugewiesene geeignete Klinik. Die Verteilung berücksichtigt den Versorgungsbedarf und die verfügbaren Kapazitäten." },
  standby: { label: "Bereitstellungsraum", short: "Bereitstellungsraum", x: 78, y: 260, kind: "vehicle", text: "Hier warten registrierte Einsatzkräfte und -mittel auf ihren Auftrag. Von hier können bei Bedarf Transportfahrzeuge zum Rettungsmittelhalteplatz nachrücken." },
  parking: { label: "Rettungsmittelhalteplatz", short: "Rettungsmittel- halteplatz", x: 78, y: 345, kind: "vehicle", text: "Hier stehen abrufbereite Transportfahrzeuge. Sie fahren auf Auftrag zur Patientenübernahme – der Rettungsmittelhalteplatz ist keine Sammelstelle für Patienten." },
} as const;
type Place = keyof typeof places;

const routes = {
  direct: ["scene","collection","handover","hospital"],
  treatment: ["scene","collection","treatment","handover","hospital"],
} as const;
const edges: Record<string,string> = {
  "scene-collection": "M148 58H187Q208 58 208 74V78H210",
  "collection-treatment": "M230 106 151 152",
  "collection-handover": "M280 106V170",
  "treatment-handover": "M149 160 209 189",
  "handover-hospital": "M280 227V273",
  "standby-parking": "M78 287V316",
  "parking-handover": "M148 345H180V219H205",
};
const vehiclePlaces: Place[] = ["standby","parking"];

export default function ManvPatientRoute() {
  const [branch,setBranch] = useState<keyof typeof routes>("direct");
  const [cursor,setCursor] = useState(0);
  const [info,setInfo] = useState<Place | null>(null);
  const [run,setRun] = useState(0);
  const route: readonly Place[] = routes[branch];
  const selected = info ?? route[cursor];
  const advance = (i: number) => { setCursor(i); setInfo(null); setRun(n=>n+1); };
  const chooseBranch = (next: keyof typeof routes) => {
    setBranch(next); advance(Math.min(cursor,1));
  };
  const choosePlace = (place: Place) => {
    const index = route.indexOf(place);
    if(index >= 0) advance(index);
    else setInfo(place);
  };
  const highlightedEdge = info === "standby" ? "standby-parking" : info === "parking" ? "parking-handover" : cursor>0 ? `${route[cursor-1]}-${route[cursor]}` : null;
  const branchEdges = route.slice(1).map((id,i)=>`${route[i]}-${id}`);

  return <AnimationAccordion title="MANV-Lagekarte: Wohin geht der Patient?" steps={route.length} onOpen={()=>setRun(n=>n+1)}>
    <div className="manv-map-lab">
      <div className="seizure-lab-steps manv-map-options" role="group" aria-label="Patientenweg wählen">
        <button type="button" aria-pressed={branch==="direct"} onClick={()=>chooseBranch("direct")}>Direkt zur Klinik</button>
        <button type="button" aria-pressed={branch==="treatment"} onClick={()=>chooseBranch("treatment")}>Über den Behandlungsplatz</button>
      </div>
      <div className="manv-map-stage">
        <div className="manv-map" role="group" aria-label="Einsatzräume auf der Lagekarte">
          <svg viewBox="0 0 360 382" aria-hidden="true">
            <path d="M10 24H171V92Q168 112 151 112H10Z" fill="#faeae2" stroke="#d6af99" strokeDasharray="4 4"/>
            <text x="20" y="18" fill="#75452f" fontSize="11" fontWeight="750">Gefahrenbereich</text>
            <text x="175" y="18" fill="#28595a" fontSize="11" fontWeight="750">Sicherer Bereich</text>
            {Object.entries(edges).map(([id,path])=>{
              const isVehicle=id==="standby-parking"||id==="parking-handover";
              const active=id===highlightedEdge;
              return <g key={id}><path d={path} fill="none" stroke={isVehicle?"#746694":branchEdges.includes(id)?"#3d8b82":"#b9cfcc"} strokeWidth={3} strokeLinecap="round" strokeDasharray={isVehicle?"4 6":undefined}/>
                {active && <path key={run} d={path} pathLength="1" className="manv-map-highlight" fill="none" stroke={isVehicle?"#644881":"#076b62"} strokeWidth={5} strokeLinecap="round"/>}
              </g>;
            })}
          </svg>
          {(Object.keys(places) as Place[]).map(id=>{
            const place=places[id];
            return <button type="button" key={id} style={{left:`${place.x/3.6}%`,top:`${place.y/3.82}%`}} data-kind={place.kind} data-route={route.includes(id)} aria-pressed={selected===id} aria-label={place.label} onClick={()=>choosePlace(id)}>
              {place.short.includes("- ") ? <>Rettungsmittel-<br/>halteplatz</> : place.short}
            </button>;
          })}
        </div>
        <div className="manv-map-side">
          <div className="seizure-lab-description" aria-live="polite">
            <small>{info ? vehiclePlaces.includes(info) ? "Fahrzeugweg" : "Einsatzraum" : `Patientenweg · Schritt ${cursor+1} von ${route.length}`}</small>
            <b>{places[selected].label}</b>
            <p>{places[selected].text}</p>
          </div>
          <div className="seizure-lab-controls manv-map-controls" role="group" aria-label="Patientenweg steuern">
            <button type="button" disabled={cursor===0&&!info} onClick={()=>advance(info ? cursor : cursor-1)}>{info ? "Zum Patientenweg" : "← Zurück"}</button>
            <button type="button" onClick={()=>advance(cursor===route.length-1 ? 0 : cursor+1)}>{cursor===route.length-1 ? "Von vorn" : "Nächste Station →"}</button>
          </div>
          <p className="manv-map-legend"><span>Durchgezogen: Patientenweg</span><span>Gestrichelt: Fahrzeugweg</span></p>
        </div>
      </div>
      <small className="seizure-lab-note">Schematisches Lernbeispiel, keine feste Raumordnung. Der tatsächliche Weg richtet sich nach Lage, Priorität und örtlichem MANV-Konzept. <a href="https://hlfs.hessen.de/sites/hlfs.hessen.de/files/2023-11/fbk-v_lernu_rettungsdienst-manv_01.00.00.pdf#page=13" target="_blank" rel="noopener noreferrer">Fachquelle zur Raumordnung</a></small>
    </div>
  </AnimationAccordion>;
}
