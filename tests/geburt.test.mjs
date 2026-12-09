import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

test("Geburtskapitel zeigt Anatomie, Trimester und vollständige Geburtsmechanik", () => {
  const page = readFileSync(new URL("../app/core-oral-lessons.tsx", import.meta.url), "utf8");
  for (const text of ["<ObstetricAnatomy />", "1. Trimester", "13+6 SSW", "14+0 bis 27+6 SSW", "28+0 SSW", "geburtsmechanik-hd.png"]) {
    assert.ok(page.includes(text), text);
  }
  const image = readFileSync(new URL("../public/lessons/geburt/geburtsmechanik-hd.png", import.meta.url));
  assert.ok(image.readUInt32BE(16) >= 2000, "Geburtsmechanik hat mindestens 2.000 Pixel Breite");
});

test("Geburt und EUG verwenden dieselben zwei Anatomieansichten", () => {
  const lesson = readFileSync(new URL("../app/eug-lesson.tsx", import.meta.url), "utf8");
  assert.match(lesson, /<ObstetricAnatomy \/>/);
  assert.match(lesson, /einnistungsorte\.svg/);
  assert.ok(existsSync(new URL("../public/lessons/eug/einnistungsorte.svg", import.meta.url)));
  const anatomy = readFileSync(new URL("../app/obstetric-anatomy.tsx", import.meta.url), "utf8");
  assert.match(anatomy, /Innere Geschlechtsorgane/);
  assert.match(anatomy, /Äußere Geschlechtsorgane/);
  for (const file of ["anatomie-frontal-klar.png", "anatomie-sagittal-klar.png"]) {
    assert.ok(anatomy.includes(file), file);
    assert.ok(existsSync(new URL(`../public/lessons/eug/${file}`, import.meta.url)), file);
  }
});

test("zusätzliche VFA-43-Fragen prüfen Dosis, Zeit und Notfallsituationen", () => {
  const bank = readFileSync(new URL("../app/geburt-data.ts", import.meta.url), "utf8");
  const supplements = readFileSync(new URL("../app/supplemental-questions.ts", import.meta.url), "utf8");
  const ids = [...bank.matchAll(/id: "(geburt-q-\d+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, 25);
  assert.equal(new Set(ids).size, 25);
  assert.equal([...supplements.matchAll(/question\("geburt-extra-\d+"/g)].length, 3);
  for (const id of ["geburt-q-19", "geburt-q-20", "geburt-q-21", "geburt-q-22"]) {
    assert.ok(ids.includes(id), id);
  }
  assert.match(bank, /25 µg entsprechen 0,025 mg Wirkstoff", correct: true/);
  assert.match(bank, /innerhalb von 15 Minuten ist eine einmalige Wiederholung vorgesehen", correct: true/);
  assert.match(bank, /Querlage", correct: true/);
  assert.match(bank, /Nabelschnurvorfall", correct: true/);
});
