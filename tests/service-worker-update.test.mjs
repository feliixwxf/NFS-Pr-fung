import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");

async function navigate(path, online) {
  const handlers = new Map();
  const writes = [];
  vm.runInNewContext(source, {
    self: { location: { origin: "https://lernen.example" }, addEventListener: (name, handler) => handlers.set(name, handler) },
    fetch: async (_request, options) => {
      assert.equal(options.cache, "no-store");
      if (!online) throw new Error("offline");
      return new Response("Neue Version");
    },
    caches: {
      open: async () => ({ put: async (key) => { writes.push(key); } }),
      match: async () => new Response("Offline-Kopie"),
    },
    URL, Response,
  });
  let response;
  const pending = [];
  handlers.get("fetch")({
    request: { url: `https://lernen.example${path}`, method: "GET", mode: "navigate" },
    respondWith: (promise) => { response = promise; },
    waitUntil: (promise) => pending.push(promise),
  });
  await Promise.all(pending);
  return { response: await response, writes };
}

test("manual update loads from the network and caches the normal chapter URL", async () => {
  const { response, writes } = await navigate("/lernplan?tag=heute&app-version=neu-1", true);
  assert.equal(await response.text(), "Neue Version");
  assert.deepEqual(writes, ["https://lernen.example/lernplan?tag=heute"]);
});

test("failed update cannot silently pass off the offline copy as a new version", async () => {
  const update = await navigate("/lernplan?app-version=neu-1", false);
  assert.equal(update.response.status, 503);
  const normal = await navigate("/lernplan", false);
  assert.equal(await normal.response.text(), "Offline-Kopie");
});
