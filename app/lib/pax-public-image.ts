type Item = { assetId?: string; name?: string; activeIngredient?: string; strengthMg?: number; volumeMl?: number };

export function resolvePublicPaxImage(item: Item, files: readonly string[]) {
  if (item.assetId && files.includes(item.assetId)) return item.assetId;
  const slug = (v: string) => v.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/(?:µ|μ)g/g,"ug").replace(/(\d)\s+(mg|ml|ug|g)\b/g,"$1$2").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const names = [item.name, item.activeIngredient].flatMap(v => (v ?? "").split(/\s*\/\s*/)).map(slug).filter(Boolean);
  const byExactName = files.find(file => names.includes(file.slice(0,-4)));
  if (byExactName) return byExactName;
  if (!item.strengthMg || !item.volumeMl) return;
  const n = (v: number) => String(Number(v.toPrecision(10))).replace(".","-");
  const suffix = [n(item.strengthMg)+"mg", n(item.strengthMg*1000)+"ug", n(item.strengthMg/1000)+"g"]
    .map(value=>"-"+value+"-"+n(item.volumeMl!)+"ml.png");
  const candidates = files.filter(file=>names.some(name=>file.startsWith(name+"-"))&&suffix.some(end=>file.endsWith(end)));
  return candidates.length===1 ? candidates[0] : undefined;
}
