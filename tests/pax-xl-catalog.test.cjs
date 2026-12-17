const assert = require("node:assert/strict");
const test = require("node:test");
require("../public/pax-xl/src/catalog.js");

test("local catalog splits package sizes, keeps named diluents and excludes tablets", () => {
  const [a, b, powder, carrier, uncertain] = PAX_CATALOG.fromPackages({
    "Teststoff (Testmarke)": [["Injektionslösung", "2,5 ml oder 5 ml", "4 mg/ml"], ["Tablette", "20 mg", "Keine Konzentration"]],
    "Pulverstoff (Pulvermarke)": [["Pulvermarke 100 mg · Durchstechflasche", "Eine Durchstechflasche Pulver + 5 ml Lösungsmittel", "Nach Rekonstitution 20 mg/ml"]],
    "Anderer Teststoff (Testname)": [["Injektionslösung", "1 ml", "5 oder 10 I.E./ml, je nach Ampulle"]],
  });
  assert.deepEqual([a.name, a.strength, a.volumeMl, b.strength, b.volumeMl], ["Testmarke", "10 mg", 2.5, "20 mg", 5]);
  assert.equal(powder.carrier, "");
  assert.equal(carrier.name, "5 ml Lösungsmittel");
  assert.equal(carrier.kind, "carrier");
  assert.equal(powder.strength, "100 mg");
  assert.equal(powder.volumeMl, undefined);
  assert.equal(uncertain.strength, "5 oder 10 I.E./ml, je nach Ampulle");
});

test("original picture entries retain their exact file identity", () => {
  const [syringe, item]=PAX_CATALOG.fromImages(["spritze-10ml.png","salbutamol-1-25mg-2-5ml.png"]);
  assert.equal(syringe.kind,"accessory");
  assert.equal(syringe.volumeMl,10);
  assert.equal(item.assetId,"salbutamol-1-25mg-2-5ml.png");
  assert.equal(item.volumeMl,2.5);
});

test("pack images are linked only when both strength and volume match", () => {
  const record={name:"Testmarke",strengthMg:5,volumeMl:5};
  assert.equal(PAX_CATALOG.matchImage(record,["testmarke-5mg-2ml.png"]),undefined);
  assert.equal(PAX_CATALOG.matchImage(record,["testmarke-5mg-5ml.png"]),"testmarke-5mg-5ml.png");
});
