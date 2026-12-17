const assert = require("node:assert/strict");
const test = require("node:test");
require("../public/pax-xl/src/catalog.js");

test("local catalog splits package sizes, keeps named diluents and excludes tablets", () => {
  const [a, b, powder, uncertain] = PAX_CATALOG.fromPackages({
    "Teststoff (Testmarke)": [["Injektionslösung", "2,5 ml oder 5 ml", "4 mg/ml"], ["Tablette", "20 mg", "Keine Konzentration"]],
    "Pulverstoff (Pulvermarke)": [["Pulvermarke 100 mg · Durchstechflasche", "Eine Durchstechflasche Pulver + 5 ml Lösungsmittel", "Nach Rekonstitution 20 mg/ml"]],
    "Anderer Teststoff (Testname)": [["Injektionslösung", "1 ml", "5 oder 10 I.E./ml, je nach Ampulle"]],
  });
  assert.deepEqual([a.name, a.strength, a.volumeMl, b.strength, b.volumeMl], ["Testmarke", "10 mg", 2.5, "20 mg", 5]);
  assert.equal(powder.carrier, "5 ml Lösungsmittel");
  assert.equal(powder.strength, "100 mg");
  assert.equal(powder.volumeMl, undefined);
  assert.equal(uncertain.strength, "5 oder 10 I.E./ml, je nach Ampulle");
});
