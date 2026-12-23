import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { thuerbkgExamSlice, thuerbkgFlashcards, thuerbkgQuestions } from "../app/thuerbkg-data.ts";

test("ThürBKG has distinct cards and difficult questions with correct answers and explanations", () => {
  assert.equal(thuerbkgFlashcards.length, 8);
  const entries = [...thuerbkgFlashcards, ...thuerbkgQuestions];
  assert.equal(new Set(entries.map(({ id }) => id)).size, entries.length);
  for (const q of thuerbkgQuestions) {
    assert.equal(q.difficulty, 3);
    assert.equal(q.mode, "multiple");
    const correct = q.options.filter((option) => option.correct).length;
    assert.ok(correct > 1 && correct < q.options.length);
    assert.ok(q.source.length > 40);
  }
});

test("new day-3 attempts rotate through ThürBKG, without changing legacy exam ordering", () => {
  const firstThree = [1, 2, 3].flatMap((attempt) => {
    const slice = thuerbkgExamSlice(attempt);
    assert.equal(slice.length, 2);
    return slice.map((q) => q.id);
  });
  assert.equal(new Set(firstThree).size, thuerbkgQuestions.length);
  assert.deepEqual(thuerbkgExamSlice(4), thuerbkgExamSlice(1));
  const exam = readFileSync(new URL("../app/written-state-exam.tsx", import.meta.url), "utf8");
  assert.match(exam, /isLawDay && updatedCatalogue[\s\S]*?questions\.push\(\.\.\.thuerbkgExamSlice\(attempt\)\)/);
  assert.match(exam, /!LEGACY_EXCLUDED_LAW_IDS\.has\(q\.id\) && !THUERBKG_IDS\.has\(q\.id\)/);
});
