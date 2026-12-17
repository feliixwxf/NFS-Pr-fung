export type PaxCardReference = { name?: string; activeIngredient?: string; assetId?: string; kind?: string };

const normalize = (value: string) => value.toLocaleLowerCase("de")
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .replace(/[^a-z0-9]+/g, " ").trim();

export function findPaxLearningCard<T extends { name: string; aliases?: readonly string[] }>(record: PaxCardReference, cards: readonly T[]): T | undefined {
  if (record.kind === "accessory" || record.kind === "carrier") return;
  const inputs = [record.activeIngredient, record.name, record.assetId?.replace(/\.png$/i, "")]
    .filter((value): value is string => typeof value === "string").map(normalize);
  const ranked = cards.map(card => {
    const terms = [card.name, ...card.name.replace(/[()]/g, "/").split("/"), ...(card.aliases ?? [])]
      .map(normalize).filter(term => term.length >= 3);
    const score = Math.max(0, ...terms.flatMap(term => inputs.map(input => input === term ? 1000 + term.length :
      input.startsWith(term + " ") && /^(?:\d|iv\b|intrapartal\b|akut\b)/.test(input.slice(term.length + 1)) ? term.length : 0)));
    return { card, score };
  }).sort((a, b) => b.score - a.score);
  if (!ranked[0]?.score || ranked[0].score === ranked[1]?.score) return;
  return ranked[0].card;
}
