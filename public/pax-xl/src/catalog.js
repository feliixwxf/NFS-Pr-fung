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
            volumeMl: ml, packageVolume: ml ? format.format(ml) + " ml" : size, carrier: "",
            concentration, notes: form
          });
          if(carrier && !records.some(record=>record.kind==="carrier"&&record.name===carrier)){
            const carrierVolume=carrier.match(/^([\d,]+)/)?.[1];
            records.push({id:"local-carrier-"+records.length,kind:"carrier",name:carrier,activeIngredient:"Lösungsmittel laut Packungsangabe",
              volumeMl:carrierVolume?num(carrierVolume):undefined,notes:"Separates Behältnis · "+name,ampoule:{type:"plastic",labelColor:"#80b9df"}});
          }
        }
      }
    }
    return records;
  }
  function fromImages(files) {
    const labels={aufziehkanuele:"Aufziehkanüle",dreiwegehahn:"Dreiwegehahn","mad-nasalzerstaeuber":"MAD-Nasalzerstäuber",rectiole:"Rektiole",zaepfchen:"Zäpfchen",tranexamsaeure:"Tranexamsäure"};
    return files.map(file=>{
      const id=file.replace(/\.png$/i,"");
      const pretty=id.replace(/(\d)-(\d)(?=(?:mg|ug|ml)\b)/g,"$1,$2").replace(/-(?!\d)/g," ")
        .replace(/-/g," ").replace(/(\d)(mg|ug|ml|ie|g)\b/gi,(_,n,u)=>n+" "+({ug:"µg",ie:"I.E."}[u]||u))
        .split(" ").map(word=>labels[word]||word).join(" ");
      const name=labels[id]||pretty.charAt(0).toUpperCase()+pretty.slice(1);
      const volume=id.match(/(?:^|-)(\d+(?:-\d+)?)ml$/)?.[1];
      const isAccessory=/^(?:spritze-|aufziehkanuele$|dreiwegehahn$|mad-)/.test(id);
      return {id:"image-"+id,assetId:file,name,kind:isAccessory?"accessory":"original",volumeMl:volume?Number(volume.replace("-",".")):undefined,notes:"Originalansicht aus dem lokalen PNG-Satz"};
    });
  }
  function matchImage(record, files) {
    if(record.kind==="carrier"||!Number.isFinite(record.strengthMg)||!record.volumeMl)return;
    const slug=value=>String(value||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/[^a-z0-9]+/g,"-");
    const words=[record.activeIngredient,record.name].flatMap(value=>String(value||"").split(/\s*\/\s*/)).map(slug).filter(Boolean);
    const amount=record.strengthMg;
    const n=value=>String(value).replace(".","-");
    const suffix=[n(amount)+"mg",n(amount*1000)+"ug",...(amount>=1000?[n(amount/1000)+"g"]:[])].map(value=>"-"+value+"-"+n(record.volumeMl)+"ml.png");
    const matches=files.filter(file=>words.some(word=>file.startsWith(word+"-"))&&suffix.some(end=>file.endsWith(end)));
    if(matches.length===1)return matches[0];
  }
  globalThis.PAX_CATALOG={fromPackages,fromImages,matchImage};
})();
