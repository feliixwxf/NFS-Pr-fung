import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { communicationExamGroups, communicationExamQuestions } from "../app/communication-exam-questions.ts";
import { medicalEnglishCases } from "../app/medical-english-cases.ts";

const polytrauma = readFileSync(new URL("../app/polytrauma-lesson.tsx", import.meta.url), "utf8");
const polytraumaData = readFileSync(new URL("../app/polytrauma-data.ts", import.meta.url), "utf8");
const exam = readFileSync(new URL("../app/written-state-exam.tsx", import.meta.url), "utf8");
const highlighter = readFileSync(new URL("../app/text-highlighter.tsx", import.meta.url), "utf8");
const highlightStore = readFileSync(new URL("../app/lib/textHighlights.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../app/main-app.tsx", import.meta.url), "utf8");
const writtenSearch = readFileSync(new URL("../app/written-term-search.tsx", import.meta.url), "utf8");
const communicationLesson = readFileSync(new URL("../app/kommunikation-lesson.tsx", import.meta.url), "utf8");
const communicationData = readFileSync(new URL("../app/kommunikation-data.ts", import.meta.url), "utf8");
const terminologyLesson = readFileSync(new URL("../app/terminologie-lesson.tsx", import.meta.url), "utf8");
const terminologyData = readFileSync(new URL("../app/terminologie-data.ts", import.meta.url), "utf8");
const medicalEnglishLesson = readFileSync(new URL("../app/medical-english-lesson.tsx", import.meta.url), "utf8");
const medicalEnglishData = readFileSync(new URL("../app/medical-english-data.ts", import.meta.url), "utf8");
const verdauungLesson = readFileSync(new URL("../app/verdauung-lesson.tsx", import.meta.url), "utf8");
const verdauungData = readFileSync(new URL("../app/verdauung-data.ts", import.meta.url), "utf8");

test("the 2026 catalogue replaces digestion as a standalone written area", () => {
  assert.match(page, /\/schriftlich\/fragenkatalog/);
  assert.doesNotMatch(page, /title: "Verdauung & Krankheitslehre"/);
  const catalogue = readFileSync(new URL("../app/exam-preparation-2026-data.ts", import.meta.url), "utf8");
  const rows = catalogue.split("\n").filter((line) => line.trimStart().startsWith('{"id":'));
  const questions = rows.map((line) => JSON.parse(line.trim().replace(/,$/, "")));
  assert.deepEqual(questions.map((item) => item.id), Array.from({ length: 279 }, (_, index) => index + 1));
  assert.equal(new Set(questions.map((item) => item.topic)).size, 15);
  assert.ok(questions.every((item) => item.question && item.answer && item.area && item.path && item.reference));
  assert.match(verdauungLesson, /Verdauung verstehen/);
  assert.match(verdauungData, /verdauung-q-10/);
});

test("all 44 communication learning objectives have solutions and appear only in the catalogue", () => {
  const catalogue = readFileSync(new URL("../app/exam-preparation-2026-data.ts", import.meta.url), "utf8");
  assert.match(catalogue, /\.\.\.communicationExamQuestions/);
  assert.doesNotMatch(communicationLesson, /communicationExamGroups|Prüfungsfragen mit Musterlösungen/);
  assert.equal(communicationExamGroups.length, 3);
  assert.deepEqual(communicationExamQuestions.map(({ id }) => id), Array.from({ length: 44 }, (_, index) => 280 + index));
  assert.ok(communicationExamQuestions.every(({ question, answer, path }) => question && answer && path === "/schriftlich/kommunikation"));
});

test("both English cases include translation, vocabulary and documented ABCDE findings", () => {
  assert.match(medicalEnglishLesson, /medicalEnglishCases\.map/);
  assert.deepEqual(medicalEnglishCases.map(({ number }) => number), ["01", "03"]);
  for (const item of medicalEnglishCases) {
    assert.deepEqual(item.abcde.map(([stage]) => stage[0]), ["A", "B", "C", "D", "E"]);
    assert.ok(item.text.length && item.translation && item.dispatch && item.actions && item.findings && item.vocabulary.length);
  }
});

test("polytrauma distinguishes immediate and delayed splenic rupture", () => {
  assert.match(polytrauma, /Einzeitige Milzruptur/);
  assert.match(polytrauma, /Zweizeitige Milzruptur/);
  assert.match(polytraumaData, /polytrauma-card-24/);
  assert.match(polytraumaData, /q\(36,/);
});

test("written exams use refreshed pools and visibly varied catalogues", () => {
  assert.match(exam, /notsan-written-exam-v2/);
  assert.match(exam, /catalogLabel/);
  assert.match(exam, /bei jedem Neustart neu gemischt/);
  assert.match(exam, /diagnostikQuestions/);
  assert.match(exam, /pharmakologieQuestions/);
});

test("personal highlighting offers four text-free swatches and preserves the color in account sync", () => {
  assert.match(highlighter, /className="text-highlight-swatch"[^>]+aria-label=/);
  assert.match(highlighter, /TEXT_HIGHLIGHT_COLORS\.map/);
  assert.match(highlightStore, /\["yellow", "red", "green", "blue"\] as const/);
  assert.match(highlightStore, /isTextHighlightColor\(row\.color\) \? row\.color : "yellow"/);
  assert.match(highlightStore, /color: highlight\.color \|\| "yellow"/);
  const migration = readFileSync(new URL("../supabase/migrations/202612130001_text_highlight_palette.sql", import.meta.url), "utf8");
  assert.match(migration, /check \(color in \('yellow', 'red', 'green', 'blue'\)\)/);
});

test("legal categories themselves follow a systematic learning order", () => {
  assert.doesNotMatch(page, /Rechtskunde in sechs sinnvollen Blöcken/);
  assert.match(page, /const legalSectionOrder/);
  assert.match(page, /"07": \{ order: 3, displayNumber: "03" \}/);
  assert.match(page, /"03": \{ order: 6, displayNumber: "06" \}/);
  assert.match(page, /"05": \{ order: 7, displayNumber: "07" \}/);
  assert.match(page, /"04": \{ order: 13, displayNumber: "13" \}/);
});

test("legal reader supports global folding and searchable jump results", () => {
  assert.match(page, /function LegalReaderTools/);
  assert.match(page, /Alles ausklappen/);
  assert.match(page, /Alles einklappen/);
  assert.match(page, /Begriff suchen, z\. B\. Deliktsfähigkeit/);
  assert.match(page, /querySelectorAll<HTMLDetailsElement>\("\.legal-section"\)/);
  assert.match(page, /scrollIntoView\(\{ behavior: "smooth", block: "center" \}\)/);
});

test("every written learning area exposes searchable jump results", () => {
  const lessonFiles = [
    "kommunikation-lesson.tsx",
    "organisation-lesson.tsx",
    "qm-lesson.tsx",
    "terminologie-lesson.tsx",
    "medical-english-lesson.tsx",
    "verdauung-lesson.tsx",
    "diagnostik-lesson.tsx",
    "hygiene-lesson.tsx",
    "pharmakologie-lesson.tsx",
  ];
  for (const file of lessonFiles) {
    const source = readFileSync(new URL(`../app/${file}`, import.meta.url), "utf8");
    assert.match(source, /<WrittenTermSearch rootRef=\{flowRef\} \/>/, file);
  }
  assert.match(writtenSearch, /Schriftlichen Lernbereich durchsuchen/);
  assert.match(writtenSearch, /:scope > details/);
  assert.match(writtenSearch, /scrollIntoView\(\{ behavior: "smooth", block: "center" \}\)/);
});

test("communication covers the complete school learning-goal expansion", () => {
  assert.match(communicationLesson, /<div><b>17<\/b><span>Lernfelder/);
  assert.match(communicationLesson, /Kinder, ältere und nichtsprechende Patienten/);
  assert.match(communicationLesson, /Angehörige, Trauer, Sucht und psychische Erkrankung/);
  assert.match(communicationLesson, /Konflikte erkennen, klären und Feedback geben/);
  assert.match(communicationLesson, /Deeskalation, Stress und direktive Kommunikation/);
  assert.match(communicationData, /komm-card-38/);
  assert.match(communicationData, /komm-q-60/);
});

test("medical English is a dedicated written learning area", () => {
  assert.doesNotMatch(terminologyLesson, /Englische Fachsprache im Rettungsdienst/);
  assert.doesNotMatch(terminologyData, /term-card-53/);
  assert.match(medicalEnglishLesson, /Schriftliche Prüfung · Medical English/);
  assert.match(medicalEnglishLesson, /Are you short of breath/);
  assert.match(medicalEnglishLesson, /Do you take blood thinners/);
  assert.match(medicalEnglishLesson, /Can you tell me what you understood/);
  assert.match(medicalEnglishData, /english-card-08/);
  assert.match(medicalEnglishData, /english-q-08/);
});
