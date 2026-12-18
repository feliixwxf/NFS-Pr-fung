import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { findPaxLearningCard } from "../app/lib/pax-learning-card.ts";

test("PAX references resolve existing cards by exact substance or labelled PNG", () => {
  const cards=[{name:"Amiodaron (Cordarex)"},{name:"Tranexamsäure (Cyklokapron)"},{name:"Epinephrin / Adrenalin (Suprarenin)"}];
  assert.equal(findPaxLearningCard({name:"Cordarex"},cards),cards[0]);
  assert.equal(findPaxLearningCard({assetId:"tranexamsaeure-1g-10ml.png"},cards),cards[1]);
  assert.equal(findPaxLearningCard({assetId:"adrenalin-1mg-1ml.png"},cards),cards[2]);
  assert.equal(findPaxLearningCard({name:"Adrenalin",kind:"accessory"},cards),undefined);
  assert.equal(findPaxLearningCard({name:"Amiodaron-Ersatz unbekannt"},cards),undefined);
  assert.equal(findPaxLearningCard({name:"Amiodaronfake"},cards),undefined);
});

test("bag disclosure defers the first viewer load and keeps the viewer mounted on collapse", () => {
  const component = readFileSync(new URL("../app/medication-bag.tsx", import.meta.url), "utf8");
  assert.match(component, /useState<"initial" \| "open" \| "closed">\("initial"\)/);
  assert.match(component, /aria-expanded=\{bagOpen\} aria-controls=\{bagId\}/);
  assert.match(component, /id=\{bagId\} hidden=\{!bagOpen\}/);
  assert.match(component, /disclosure !== "initial" && <iframe/);
});
