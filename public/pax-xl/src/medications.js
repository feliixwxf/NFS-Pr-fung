/* All compartments are empty. This map can later be populated by Codex using reviewed data.
 * Example record structure (no medication content included):
 * { name, assetId, activeIngredient, strength, volume, route, indications, contraindications,
 *   notes, sourceUrl, imageUrl, reviewedAt, ampoule: {type:'glass'|'plastic'|'vial',
 *   color:'clear'|'amber', lengthCm:number, diameterCm:number, labelColor:'#rrggbb'} }
 * Keys are stable slot IDs, for example 'lid-1-01'.
 */
window.PAX_MEDICATIONS = Object.create(null);
