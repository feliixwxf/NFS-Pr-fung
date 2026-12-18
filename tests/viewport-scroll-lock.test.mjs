import assert from "node:assert/strict";
import test from "node:test";
import { lockViewportScroll } from "../app/lib/viewport-scroll-lock.ts";

test("the medication modal freezes both axes and restores the original scroll and styles", () => {
  const body = { style: { position: "", top: "", left: "", width: "auto", overflow: "clip" } };
  const documentElement = { style: { overflow: "visible" } };
  const view = { document: { body, documentElement }, scrollX: 12, scrollY: 780, scrollTo: (position) => { view.restored = position; } };
  const unlock = lockViewportScroll(view);
  assert.deepEqual(body.style, { position: "fixed", top: "-780px", left: "-12px", width: "100%", overflow: "hidden" });
  assert.equal(documentElement.style.overflow, "hidden");
  unlock();
  assert.deepEqual(body.style, { position: "", top: "", left: "", width: "auto", overflow: "clip" });
  assert.equal(documentElement.style.overflow, "visible");
  assert.deepEqual(view.restored, { top: 780, left: 12, behavior: "instant" });
});
