import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

test("PAX shelf starts empty and can drop a synthetic item on a free slot", () => {
  class Element {
    children = [];
    dataset = {};
    handlers = {};
    classList = { toggle() {} };
    style = {};
    setPointerCapture() {}
    remove() {}
    setAttribute() {}
    append(...children) { this.children.push(...children); }
    replaceChildren() { this.children = []; }
    querySelectorAll() { return this.children.map(row => row.children[0]); }
    querySelector() { return this.submit ??= new Element(); }
    reset() {}
    reportValidity() { return true; }
    showModal() { this.open = true; }
    addEventListener(name, fn) { this.handlers[name] = fn; }
    fire(name, event = {}) { this.handlers[name]?.(event); }
  }
  const elements = Object.fromEntries(["scene", "stock-items", "stock-empty", "placement-status", "place-stock", "mode-learn", "mode-edit", "bag-fullscreen", "bag-editor", "ampoule-form", "drug-drawer", "drug-content", "drawer-edit", "pax-app", "cancel-ampoule", "close-drawer", "edit-drug", "move-drug", "delete-drug", "bag-personal-actions", "bag-edit-personal", "bag-save-personal", "bag-account-status"].map(id => [id, new Element()]));
  const bag = new Map();
  const window = new Element();
  const origin = "http://localhost:3001";
  const messages = [];
  window.parent = { postMessage: (data, target) => messages.push([data.type, target]) };
  window.PaxXL = {
    getSelected: () => "lid-1-01",
    getDropTarget: (x) => x > 0 ? "lid-1-01" : null,
    getSlotPosition: (_id, x, y) => ({ x, y }),
    setMode() {},
    getMedication: id => bag.get(id),
    setMedication: (id, value) => bag.set(id, value),
    moveMedication: (from, to, position) => {
      const record = bag.get(from);
      bag.delete(from);
      bag.set(to, { ...record, position });
      return true;
    },
  };
  const script = readFileSync(new URL("../public/pax-xl/src/placement.js", import.meta.url), "utf8");
  window.PaxXL.setTemplateWritable = () => {};
  runInNewContext(script, { window, URLSearchParams, setTimeout, location: { origin, search: "?templates=account" }, document: { body:new Element(), getElementById: id => elements[id], querySelectorAll: () => [], createElement: () => new Element(), addEventListener() {} } });
  elements["bag-fullscreen"].fire("click");
  assert.deepEqual(messages, [["notsan-pax-xl-fullscreen", origin]]);
  const fullscreenState = { origin, source: window.parent, data: { type: "notsan-pax-xl-fullscreen-state", active: true } };
  window.fire("message", { ...fullscreenState, origin: "https://example.com" });
  assert.equal(elements["bag-fullscreen"].textContent, undefined);
  window.fire("message", fullscreenState);
  assert.equal(elements["bag-fullscreen"].textContent, "Vollbild beenden");
  window.fire("message",{origin,source:window.parent,data:{type:"notsan-pax-xl-account-controls",visible:true,edit:true,save:true}});
  assert.equal(elements["bag-personal-actions"].hidden,false);
  assert.equal(elements["bag-save-personal"].disabled,false);
  elements["bag-edit-personal"].fire("click");
  assert.deepEqual(messages.at(-1),["notsan-pax-xl-edit-personal",origin]);
  elements["bag-save-personal"].fire("click");
  assert.deepEqual(messages.at(-1),["notsan-pax-xl-save-personal",origin]);
  window.fire("message",{origin,source:window.parent,data:{type:"notsan-pax-xl-account-controls",visible:true,guest:true,edit:true,save:false}});
  assert.equal(elements["bag-edit-personal"].textContent,"Ohne Konto bearbeiten");
  assert.equal(elements["bag-save-personal"].hidden,true);
  assert.equal(elements["stock-items"].children.length, 0);
  assert.equal(bag.size, 0);
  function add(name, carrier = "") {
    elements["ampoule-form"].elements = { name: { value: name }, activeIngredient: { value: "Training" }, strengthMg: { valueAsNumber: 1 }, volumeMl: { value: "5" }, carrier: { value: carrier }, notes: { value: "" } };
    elements["ampoule-form"].fire("submit", { preventDefault() {} });
  }
  add("Read-only attempt");
  assert.equal(elements["stock-items"].children.length, 0);
  elements["mode-edit"].fire("click");
  assert.equal(elements["mode-edit"].hidden, true);
  add("Read-only standard attempt");
  assert.equal(elements["stock-items"].children.length, 0);
  window.PaxXL.setTemplateEditing(true, true);
  add("Synthetic test item", "Testlösung");
  add("Second test item");
  const touchButton=elements["stock-items"].children[1].children[0];
  const touch={pointerType:"touch",pointerId:6,clientX:-50,clientY:20};
  touchButton.fire("pointerdown",{...touch,target:touchButton.children[0]});
  touchButton.fire("pointerup",{...touch,clientX:50});
  assert.equal(bag.size,0);
  touchButton.fire("pointerdown",{...touch,target:touchButton.children[1]});
  touchButton.fire("pointermove",{...touch,clientX:50});
  touchButton.fire("pointerup",{...touch,clientX:50});
  assert.equal(bag.get("lid-1-01").name,"Second test item");
  bag.clear();
  function drag(item) {
    const data = new Map();
    const dataTransfer = { get types() { return [...data.keys()]; }, setData: (key, value) => data.set(key, value), getData: key => data.get(key) };
    elements["stock-items"].children[item].children[0].fire("dragstart", { dataTransfer });
    const drop = x => ({ dataTransfer, clientX: x, clientY: 0, preventDefault() {} });
    return drop;
  }
  elements.scene.fire("drop", drag(0)(-1));
  assert.equal(bag.size, 0);
  const target = drag(0)(50);
  elements.scene.fire("dragover", target);
  assert.equal(elements.scene.dataset.dropReady, "true");
  elements.scene.fire("drop", target);
  assert.equal(bag.get("lid-1-01").name, "Synthetic test item");
  elements.scene.fire("drop", drag(1)(50));
  assert.equal(bag.get("lid-1-01").name, "Synthetic test item");
  window.fire("pax:move-finish", { detail: { from: "lid-1-01", to: null, x: 2, y: 3 } });
  assert.equal(bag.get("lid-1-01").position.x, 2);
  assert.equal(bag.get("lid-1-01").carrier, "Testlösung");
  assert.equal(bag.get("lid-1-01").volumeMl, 5);
  elements["mode-learn"].fire("click");
  window.fire("pax:slot-selected", { detail: { slot: { id: "lid-1-01" }, medication: bag.get("lid-1-01") } });
  assert.deepEqual(messages.at(-1), ["notsan-pax-xl-learning-card", origin]);
  assert.equal(elements["drug-drawer"].open, undefined);
  window.fire("message", { origin, source: window.parent, data: { type: "notsan-pax-xl-package-card" } });
  assert.equal(elements["drug-drawer"].open, true);
  const [drug, carrier] = elements["drug-content"].children[0].children;
  assert.deepEqual(drug.children[0].children.map(field => field.textContent), ["Training", "Synthetic test item", "1 mg"]);
  assert.equal(drug.children[1].children[0].dataset.volume, "5ml");
  assert.deepEqual(carrier.children[0].children.map(field => field.textContent), ["Trägerlösung", "Testlösung"]);
  elements["delete-drug"].fire("click");
  assert.equal(bag.size, 1);
  window.PaxXL.setTemplateEditing(true,true);
  bag.set("pocket-1",{name:"Testartikel"});
  bag.set("pocket-2",{name:"Anderer Artikel"});
  window.fire("pax:move-finish",{detail:{from:"pocket-1",to:"pocket-2",x:7,y:3}});
  assert.equal(bag.get("pocket-1").position.x,7);
  assert.equal(bag.get("pocket-2").name,"Anderer Artikel");
});
