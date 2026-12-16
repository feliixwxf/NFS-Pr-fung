import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rechtVertiefungCards, rechtVertiefungExamSlice, rechtVertiefungQuestions } from "../app/rechtskunde-vertiefung-data.ts";

test("legal refresher cards and difficult MC items have stable, unique IDs and complete keys", () => {
  assert.equal(rechtVertiefungCards.length, 29);
  assert.equal(rechtVertiefungQuestions.length, 17);
  const all = [...rechtVertiefungCards, ...rechtVertiefungQuestions];
  assert.equal(new Set(all.map(({ id }) => id)).size, all.length);
  for (const q of rechtVertiefungQuestions) {
    assert.equal(q.difficulty, 3);
    assert.equal(q.mode, "multiple");
    assert.ok(q.source && q.options.filter(o => o.correct).length > 1 && q.options.some(o => !o.correct));
  }
});

test("four new law items per attempt rotate the entire bank through day three in five catalogues", () => {
  const seen = new Set();
  for (let attempt = 1; attempt <= 5; attempt++) {
    const slice = rechtVertiefungExamSlice(attempt);
    assert.equal(new Set(slice.map(q => q.id)).size, 4);
    slice.forEach(q => seen.add(q.id));
  }
  assert.equal(seen.size, rechtVertiefungQuestions.length);
  const exam = readFileSync(new URL("../app/written-state-exam.tsx", import.meta.url), "utf8");
  assert.match(exam, /isLawDay && updatedCatalogue[\s\S]*?questions\.push\(\.\.\.rechtVertiefungExamSlice/);
  assert.match(exam, /LEGACY_EXCLUDED_LAW_IDS = new Set\(\[\.\.\.sozialQuestions\.slice\(16\), \.\.\.rechtVertiefungQuestions\]/);
});
