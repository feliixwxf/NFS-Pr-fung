import type { MedicationEffect, MedicationMechanism } from "./medication-effects-library";
import { additionalProfiles, type AdditionalDrug } from "./supplemental-medication-profiles";

export type SupplementalDrug = "ondansetron" | "noradrenalin" | AdditionalDrug;
type SupplementalMedication = Omit<MedicationEffect, "aliases"> & { aliases: readonly string[]; mechanism: MedicationMechanism; model: SupplementalDrug; source: string; contextSource?: string };

export const supplementalMedications: readonly SupplementalMedication[] = [
  {
    name: "Ondansetron",
    aliases: ["Zofran", "Setron"],
    group: "Antiemetikum · 5-HT₃-Antagonist",
    mechanism: "Übelkeit & Spasmen",
    model: "ondansetron",
    effect: "Blockiert 5-HT₃-Rezeptoren an vagalen Nervenfasern und im Hirnstamm. Dadurch wird der Brechreiz gedämpft.",
    sideEffects: "Kopfschmerzen, Verstopfung, Wärmegefühl. Selten QT-Verlängerung bis hin zu Torsade de pointes.",
    interactions: "QT-verlängernde Mittel (z. B. Amiodaron) erhöhen das Rhythmusrisiko. Bei serotonergen Mitteln wurde über Serotoninsyndrome berichtet.",
    contraindications: "Überempfindlichkeit gegen Ondansetron bzw. Bestandteile oder andere 5-HT₃-Antagonisten (laut verlinktem Präparat). Keine Kombination mit Apomorphin: starker Blutdruckabfall und Bewusstseinsverlust möglich.",
    precautions: "Bei angeborenem Long-QT-Syndrom vermeiden. Niedriges Kalium oder Magnesium erhöht das Rhythmusrisiko.",
    source: "https://www.accord-healthcare.de/sites/default/files/2024-08/Accord_Fachinformation_Ondansetron_L%C3%B6sung%20zur%20Injektion_Infusion%20in%20einer%20Fertigspritze.pdf",
  },
  {
    name: "Noradrenalin (Sinora)",
    aliases: ["Norepinephrin", "Arterenol"],
    group: "Vasopressor · α- und β₁-Agonist",
    mechanism: "Kreislauf & Rhythmus",
    model: "noradrenalin",
    effect: "Vor allem α₁: Gefäße verengen sich, Gefäßwiderstand und Blutdruck steigen. β₁: Die Kontraktionskraft kann zunehmen; die Herzfrequenz kann reflektorisch sinken.",
    sideEffects: "Bluthochdruck, Reflexbradykardie, Rhythmusstörungen, Minderdurchblutung. Bei Paravasat droht Gewebeschaden bis zur Nekrose.",
    interactions: "MAO-Hemmer oder trizyklische Antidepressiva können die Blutdruckwirkung verstärken. Bestimmte Inhalationsanästhetika erhöhen das Rhythmusrisiko.",
    contraindications: "Laut Sinora-Fachinformation: Überempfindlichkeit oder Hypotonie durch Blutvolumenmangel. Noradrenalin ersetzt keinen Volumenersatz.",
    precautions: "Gegenanzeigen sind präparatespezifisch. Blutdruck, Herzrhythmus, Perfusion und Infusionsstelle überwachen.",
    source: "https://www.fachinfo.de/fi/detail/021315/sinora-1-mg-ml-konzentrat-zur-herstellung-einer-infusionsloesung",
  },
  ...(Object.keys(additionalProfiles) as AdditionalDrug[]).map(model => ({ ...additionalProfiles[model], model })),
];
