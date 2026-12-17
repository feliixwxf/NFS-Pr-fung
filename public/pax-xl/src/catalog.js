(function () {
  "use strict";
  const num = value => Number(value.replace(/\./g, "").replace(",", "."));
  const format = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 8 });
  function fromPackages(packages) {
    const records = [];
    for (const [heading, rows] of Object.entries(packages)) {
      const [, substance = heading, alias = ""] = heading.match(/^(.*?)\s*\(([^()]*)\)$/) || [];
      for (const [form, size, concentration] of rows) {
        if (/tablette|tropfen|spray|aerosol|zäpfchen|kapsel|tube|fertigspritze|kohle/i.test(form + " " + size) ||
            /nicht in der liste|kartenpräparat/i.test(form) || (/^pulver$/i.test(form))) continue;
        const explicitName = form.includes(" · ") ? form.split(" · ")[0] : / i\.v\.$/i.test(form) ? form : "";
        const name = explicitName && !/^(?:injektionslösung|trockensubstanz|adrenalin|atropin|heparin|oxytocin|haloperidol|dexamethason)$/i.test(explicitName)
          ? explicitName : alias || explicitName || substance;
        const carrier = size.match(/\+\s*(\d+(?:,\d+)?\s*ml\s+Lösungsmittel)\b/i)?.[1] || "";
        const volume = size.match(/^(\d+(?:[,.]\d+)?)\s*-?\s*ml\b(?: oder (\d+(?:[,.]\d+)?)\s*ml)?/i);
        const exactConc = concentration.match(/^(\d[\d.,]*)\s*(mg|µg|I\.E\.)\/ml\b/);
        const powderStrength = size.match(/^(\d+(?:,\d+)?)\s*-?\s*(mg|g)\b/) || (carrier && form.match(/(\d+(?:,\d+)?)\s*(mg|g)\b/));
        for (const ml of volume ? volume.slice(1).filter(Boolean).map(num) : [undefined]) {
          const amount = ml && exactConc ? ml * num(exactConc[1]) : powderStrength ? num(powderStrength[1]) : undefined;
          const unit = exactConc?.[2] || (powderStrength && powderStrength[2]) || "";
          records.push({
            id: "local-package-" + records.length, name, activeIngredient: substance,
            strength: amount !== undefined ? format.format(amount) + " " + unit : concentration,
            strengthMg: amount === undefined ? undefined : unit === "mg" ? amount : unit === "µg" ? amount / 1000 : unit === "g" ? amount * 1000 : undefined,
            volumeMl: ml, packageVolume: ml ? format.format(ml) + " ml" : size, carrier,
            concentration, notes: form
          });
        }
      }
    }
    return records;
  }
  globalThis.PAX_CATALOG={fromPackages};
})();
