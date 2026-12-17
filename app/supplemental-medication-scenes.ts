import * as T from "three";
import type { AdditionalDrug } from "./supplemental-medication-profiles";

export const additionalStages = {
  levetiracetam: [["1 · Vesikel", "Ein Vesikel speichert Botenstoffe. Das blaue SV2A sitzt in seiner Membran."], ["2 · Botenstoffe freisetzen", "Das Vesikel verschmilzt mit der Membran der Nervenzelle. Botenstoffe gelangen in den synaptischen Spalt."], ["3 · Bindung an SV2A", "Im vergrößerten Ausschnitt bindet Levetiracetam an SV2A. Wie diese Bindung die Freisetzung im Detail verändert, ist nicht vollständig geklärt."]],
  fenoterol: [["Bronchus verengt", "Die Bronchialmuskulatur ist angespannt."], ["β₂ aktiviert", "Die glatte Muskulatur entspannt sich; der Atemwegsquerschnitt nimmt zu."]],
  haloperidol: [["Dopamin bindet", "Dopamin aktiviert den D₂-Rezeptor und löst ein Signal aus."], ["D₂ blockiert", "Haloperidol besetzt den Rezeptor, ohne ihn zu aktivieren. Das D₂-Signal nimmt ab."]],
  lidocain: [["Natriumkanal leitet", "Natriumeinstrom trägt zur Depolarisation bei."], ["Natriumkanal gehemmt", "Lidocain vermindert den Natriumeinstrom und bremst die Erregungsleitung."]],
  oxytocin: [["Gebärmutter entspannt", "Die Muskelfasern erzeugen wenig Zug."], ["Kontraktion", "Oxytocin erhöht intrazelluläres Calcium. Die Gebärmuttermuskulatur zieht sich zusammen."]],
  piritramid: [["Schmerzsignal", "Nervenzellen leiten nozizeptive Signale weiter."], ["μ-Rezeptor aktiviert", "Piritramid vermindert die Weitergabe von Schmerzsignalen."]],
  rocuronium: [["Acetylcholin bindet", "Ein Signal an der motorischen Endplatte aktiviert den Muskel."], ["Rezeptor kompetitiv blockiert", "Rocuronium verhindert die Aktivierung durch Acetylcholin. Anders als Succinylcholin löst es keine initiale Depolarisation aus."]],
  aktivkohle: [["Gift im Darmlumen", "Ein geeigneter Giftstoff kann in Richtung Darmwand gelangen."], ["Adsorption an Kohle", "Bindbare Moleküle lagern sich an der Kohleoberfläche an. Nicht bindbare Stoffe sind hier nicht dargestellt."]],
  diazepam: [["GABA hemmt", "GABA aktiviert seinen Rezeptor."], ["GABA-Hemmung verstärkt", "Diazepam bindet an die Benzodiazepin-Stelle. GABA wirkt stärker hemmend."]],
  etomidat: [["GABA-A-Grundaktivität", "GABA hemmt die Nervenzelle."], ["Hypnose", "Etomidat verstärkt die GABA-A-vermittelte Hemmung."], ["Cortisolsynthese gehemmt", "Etomidat hemmt die 11β-Hydroxylase. Die Cortisolsynthese kann vorübergehend abnehmen."]],
  dexamethason: [["Zellkern", "Entzündungsrelevante Gene können abgelesen werden."], ["Genregulation", "Der aktivierte Glukokortikoidrezeptor beeinflusst im Zellkern die Genexpression. Entzündungssignale nehmen zeitverzögert ab."]],
  clonidin: [["Sympathikus aktiv", "Sympathische Signale beeinflussen Herz und Gefäße."], ["α₂ aktiviert", "Weniger zentrale sympathische Signale erreichen Herz und Gefäße; Herzfrequenz und Blutdruck können sinken."]],
  propofol: [["GABA-A-Grundaktivität", "GABA aktiviert einen Chloridkanal und hemmt die Nervenzelle."], ["Hemmung verstärkt", "Propofol verstärkt die GABA-A-vermittelte Hemmung. Die Nervenzelle wird weniger erregbar."]],
  succinylcholin: [["Kurzes ACh-Signal", "Acetylcholin löst eine kurze Muskelaktivierung aus."], ["Faszikulationen", "Succinylcholin aktiviert den nikotinischen Rezeptor. Die Muskelfasern zucken zunächst."], ["Depolarisationsblock", "Die Endplatte bleibt depolarisiert. Die Muskelfaser kann nicht erneut regulär erregt werden."]],
  alteplase: [["Fibrinnetz", "Fibrin stabilisiert den Thrombus."], ["Plasmin spaltet Fibrin", "Alteplase aktiviert Plasminogen. Das entstehende Plasmin spaltet das Fibrinnetz."]],
  flumazenil: [["Benzodiazepin gebunden", "Das Benzodiazepin verstärkt die Wirkung von GABA an seinem Rezeptor."], ["Bindungsstelle blockiert", "Flumazenil konkurriert um die Benzodiazepin-Bindungsstelle. Die zusätzliche Hemmung fällt weg; die GABA-Grundwirkung bleibt."]],
  adenosin: [["Erregung wird geleitet", "Ein Signal läuft über den AV-Knoten von den Vorhöfen zu den Kammern."], ["AV-Überleitung pausiert", "Über A₁-Rezeptoren bremst Adenosin die AV-Überleitung kurzzeitig. Ein AV-knotenabhängiger Reentry kann abbrechen."]],
  magnesium: [["Signal an der Endplatte", "Calcium unterstützt die Freisetzung von Acetylcholin."], ["Übertragung gedämpft", "Magnesium kann die calciumabhängige Transmitterfreisetzung bremsen. Das Modell zeigt nur diesen Teilmechanismus."]],
  theophyllin: [["Bronchus verengt", "Angespannte glatte Muskulatur verkleinert den Atemwegsquerschnitt."], ["Bronchus weiter", "Entspannung der glatten Muskulatur weitet den Bronchus. Das Modell zeigt die Organwirkung, nicht den gesamten molekularen Mechanismus."]],
} as const satisfies Record<AdditionalDrug, readonly (readonly [string, string])[]>;

const teal = 0x55d7c6, gold = 0xffc460, violet = 0xc3a3ff, red = 0xe8757b, blue = 0x80bbfb;
export const sceneLegends: Record<AdditionalDrug, string> = {
  levetiracetam: "Türkis: synaptische Vesikel · Blau: SV2A · Violett: Levetiracetam · Gold: Botenstoffe",
  fenoterol: "Türkis: Bronchialwand · Blau: schematische Luftbewegung",
  haloperidol: "Gold: Dopamin · Violett: Haloperidol · Blau: D₂-Signal (kein Ionenstrom)",
  lidocain: "Türkis: Kanal · Blau: Natriumionen · Violett: Lidocain (schematisch)",
  oxytocin: "Rot: Muskelfasern · Blau: Calcium · Violett: Oxytocin-Signal",
  piritramid: "Gold: Schmerzsignal · Violett: μ-Rezeptor-Aktivierung",
  rocuronium: "Gold: Acetylcholin · Violett: Rocuronium · Rot: Muskelfasern",
  aktivkohle: "Dunkelgrau: Kohlepartikel · Gold: bindbare Moleküle · Türkis: Darmwand",
  diazepam: "Gold: GABA · Blau: Chlorid-Ionen · Violett: Diazepam",
  etomidat: "Blau: Chlorid-Ionen bzw. im letzten Schritt Cortisolsignal · Violett: Etomidat",
  dexamethason: "Türkis: Zellkern und DNA · Violett: aktivierter Rezeptorkomplex · Gold: Entzündungssignale",
  clonidin: "Gold: sympathische Signalimpulse · Violett: α₂-Aktivierung",
  propofol: "Türkis: GABA-A-Rezeptor · Blau: Chlorid-Ionen · Violett: Propofol",
  succinylcholin: "Türkis: nikotinischer Rezeptor · Gold: Acetylcholin · Violett: Succinylcholin · Rot: Muskelfasern",
  alteplase: "Gold: Fibrinstränge · Rot: Blutzellen · Violett: Plasminaktivität",
  flumazenil: "Gold: Benzodiazepin · Violett: Flumazenil · Blau: Chlorid-Ionen",
  adenosin: "Gold: elektrische Erregung · Türkis: AV-Knoten · Violett: Adenosinwirkung",
  magnesium: "Blau: Calcium · Gold: Acetylcholin · Violett: Magnesium",
  theophyllin: "Türkis: Bronchialwand · Blau: schematische Luftbewegung",
};

type MeshFactory = (geometry: T.BufferGeometry, color: number, x?: number, y?: number, z?: number) => T.Mesh;
export function makeAdditionalScene(drug: AdditionalDrug, mesh: MeshFactory) {
  const ball = (color: number, size: number, x = 0, y = 0, z = 0) => mesh(new T.SphereGeometry(size, 16, 12), color, x, y, z);
  const orb = (color: number, radius: number, x = 0, y = 0, z = 0) => mesh(new T.TorusGeometry(radius, .065, 10, 40), color, x, y, z);
  const line = (color: number, points: [number, number, number][], radius = .045) => mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z))), 36, radius, 8, false), color);
  const dots = (count: number, color: number) => Array.from({ length: count }, () => ball(color, .085));
  const cycle = (time: number, index: number, rate = .65) => (time * rate + index * .21) % 1;
  const receptor = (y = 0) => Array.from({ length: 5 }, (_, i) => {
    const angle = i * Math.PI * 2 / 5;
    const part = ball(teal, .24, Math.cos(angle) * .38, y, Math.sin(angle) * .38);
    part.scale.y = 2.2;
    return part;
  });
  if (drug === "levetiracetam") {
    const membrane = [-.34, -1.25].map((y, index) =>
      mesh(new T.BoxGeometry(4.5, .15, 1.35), index === 0 ? 0x437e9a : 0x377a73, 0, y, -.12));
    const vesicle = orb(teal, .57);
    const protein = mesh(new T.CapsuleGeometry(.135, .23), blue);
    const ligand = mesh(new T.IcosahedronGeometry(.2, 1), violet);
    const halo = orb(violet, .42);
    const cargo = dots(8, gold);
    const postsynaptic = [-1.25, 0, 1.25].map(x => orb(teal, .18, x, -1.12, .43));
    return (s: number, t: number, p: number) => {
      const zoom = s === 2;
      const dock = s === 1 ? T.MathUtils.smoothstep(p, 0, .44) : 0;
      const release = s === 1 ? T.MathUtils.smoothstep(p, .40, .9) : 0;
      const center = zoom ? .15 : .82 - .59 * dock;
      const size = zoom ? 1.65 : 1;
      membrane.forEach(layer => { layer.visible = !zoom; });
      postsynaptic.forEach(ring => { ring.visible = !zoom; });
      vesicle.visible = release < .98;
      vesicle.position.set(zoom ? -.48 : 0, center, .27);
      vesicle.scale.set(size * (1 + release * .35), size * (1 - release * .94), size);
      protein.visible = release < .98;
      protein.position.set(zoom ? .41 : .53, center + .08, .42);
      protein.scale.setScalar(zoom ? 1.46 : 1);
      ligand.visible = zoom;
      ligand.position.set(T.MathUtils.lerp(1.8, .74, p), T.MathUtils.lerp(1.14, .29, p), .52);
      ligand.rotation.y = Math.PI * p;
      halo.visible = zoom && p > .85;
      halo.position.copy(protein.position);
      halo.position.z += .06;
      halo.scale.setScalar(1 + .06 * Math.sin(t * 3));
      cargo.forEach((dot, i) => {
        const angle = i * Math.PI * 2 / cargo.length;
        const x = Math.cos(angle) * .29;
        const y = Math.sin(angle) * .25;
        const spill = T.MathUtils.smoothstep(release, i * .025, .94 + i * .008);
        dot.position.set((zoom ? -.48 : 0) + x * size + spill * Math.cos(angle) * .85, center + y * size - spill * (1.13 + y), .53 + Math.sin(angle) * .07);
      });
    };
  }
  if (drug === "dexamethason") {
    orb(teal, 1.15);
    const dna = Array.from({ length: 2 }, (_, strand) => line(blue, Array.from({ length: 19 }, (_, i) => [i * .105 - .95, Math.sin(i * .6 + strand * Math.PI) * .23, Math.cos(i * .6 + strand * Math.PI) * .28])));
    const complex = ball(violet, .22);
    const messages = dots(6, gold);
    return (s: number, t: number, p: number) => {
      dna.forEach(part => { part.rotation.x = t * .55; });
      complex.visible = s === 1;
      complex.position.set(-1.85 + p * 1.45, .55, .4);
      messages.forEach((dot, i) => { dot.visible = s === 0 || i < 2; const f = cycle(t, i); dot.position.set(.9 + f, .35 + Math.sin(i * 2) * .57, .15); });
    };
  }
  if (drug === "clonidin" || drug === "adenosin" || drug === "piritramid") {
    const isAV = drug === "adenosin";
    line(blue, [[-2, .55, 0], [-1, .2, 0], [0, 0, 0], [1, -.2, 0], [2, -.55, 0]], .1);
    ball(teal, .37);
    const marker = orb(violet, .56);
    const signals = dots(7, gold);
    return (s: number, t: number) => {
      marker.visible = s === 1;
      marker.rotation.z = t * .5;
      signals.forEach((dot, i) => {
        const f = cycle(t, i, s && !isAV ? .28 : .64);
        dot.visible = !s || (isAV ? f < .46 : i < 2);
        dot.position.set(-2 + f * 4, .57 - f * 1.14, .19);
      });
    };
  }
  if (drug === "alteplase") {
    const strands = Array.from({ length: 12 }, (_, i) => {
      const a = i * Math.PI / 6;
      return line(gold, [[Math.cos(a) * 1.4, Math.sin(a) * .93, -.34], [0, .23 * Math.sin(i), .28], [-Math.cos(a) * 1.38, -Math.sin(a) * .92, .42]]);
    });
    const blood = dots(8, red);
    const enzyme = ball(violet, .22);
    return (s: number, t: number, p: number) => {
      strands.forEach((strand, i) => { strand.visible = !s || (i + 1) / 13 > p; });
      enzyme.visible = s === 1;
      enzyme.position.set(Math.sin(t * 2) * .75, .48, .55);
      blood.forEach((dot, i) => dot.position.set((cycle(t, i) * 3.7 - 1.85) * (s ? .15 + .85 * p : .15), Math.sin(i * 1.6) * .58, Math.cos(i) * .32));
    };
  }
  if (drug === "aktivkohle") {
    const charcoal = Array.from({ length: 5 }, (_, i) =>
      mesh(new T.DodecahedronGeometry(.28 + (i % 2) * .06), 0x35444f, -.67 + i * .33, .39 * Math.sin(i * 2), .2));
    const particles = dots(12, gold);
    Array.from({ length: 4 }, (_, i) => line(teal, [[-2, -.87 + i * .09, -.25], [0, -.87 + i * .09, -.25], [2, -.87 + i * .09, -.25]]));
    return (s: number, t: number, p: number) => {
      charcoal.forEach(piece => { piece.visible = !!s; });
      particles.forEach((dot, i) => {
        const target = charcoal[i % charcoal.length].position;
        const a = i * 2.4;
        dot.position.set(T.MathUtils.lerp(Math.cos(a) * 1.8, target.x + Math.cos(a) * .29, s ? p : 0), T.MathUtils.lerp(.66 - cycle(t, i) * 1.5, target.y + Math.sin(a) * .29, s ? p : 0), .32 + Math.sin(a) * .16);
      });
    };
  }
  if (drug === "oxytocin") {
    const fibers = Array.from({ length: 7 }, (_, i) => {
      const fiber = mesh(new T.CapsuleGeometry(.085, 2.5), red, 0, (i - 3) * .2, Math.cos(i * 2) * .3);
      fiber.rotation.z = Math.PI / 2;
      return fiber;
    });
    const calcium = dots(8, blue);
    const signal = orb(violet, .22, -1.5, .82);
    return (s: number, t: number, p: number) => {
      fibers.forEach(fiber => { fiber.scale.y = 1 - (s ? .31 * p + .08 * Math.sin(t * 3) * p : 0); });
      signal.visible = !!s;
      calcium.forEach((dot, i) => { dot.visible = !!s || i < 2; dot.position.set((cycle(t, i) - .5) * 2.2, -.55 + (i % 4) * .33, .52); });
    };
  }
  if (drug === "theophyllin" || drug === "fenoterol") {
    const rings = Array.from({ length: 9 }, (_, i) => {
      const ring = orb(teal, .77, (i - 4) * .42);
      ring.rotation.y = Math.PI / 2;
      return ring;
    });
    const air = dots(8, blue);
    return (s: number, t: number, p: number) => {
      const r = .55 + (s ? .54 * p : 0);
      rings.forEach(ring => ring.scale.set(r, r, 1));
      air.forEach((dot, i) => dot.position.set(cycle(t, i) * 3.7 - 1.85, Math.sin(i) * r * .46, Math.cos(i) * r * .46));
    };
  }
  const receptorParts = receptor(-.12);
  const ligand = ball(violet, .2);
  const natural = ball(gold, .17);
  const ions = dots(8, drug === "magnesium" ? gold : blue);
  const muscle = drug === "succinylcholin" || drug === "rocuronium" ? Array.from({ length: 4 }, (_, i) =>
    line(red, [[-1.6, -.92, i * .23 - .35], [0, -.92, i * .23 - .35], [1.6, -.92, i * .23 - .35]], .08)) : [];
  const calcium = drug === "magnesium" ? dots(5, blue) : [];
  const adrenal = drug === "etomidat" ? orb(red, .85) : undefined;
  return (s: number, t: number, p: number) => {
    const adrenalStep = drug === "etomidat" && s === 2;
    if (adrenal) adrenal.visible = adrenalStep;
    receptorParts.forEach(part => { part.visible = !adrenalStep; });
    ligand.visible = s > 0;
    ligand.position.set(1.25 - p * (drug === "succinylcholin" ? 1.25 : .72), .9 - p * .55, .24);
    natural.visible = !adrenalStep && drug !== "magnesium" && drug !== "lidocain" && (drug === "propofol" || drug === "diazepam" || drug === "etomidat" || s === 0 || drug === "flumazenil");
    natural.position.set(drug === "flumazenil" && s ? -1.35 : -.38, .36 + (drug === "flumazenil" && s ? .55 : 0), .13);
    ions.forEach((dot, i) => {
      const count = adrenalStep ? 1 : drug === "propofol" || drug === "diazepam" || drug === "etomidat" ? (s ? 8 : 3) : drug === "flumazenil" ? (s ? 3 : 8) : drug === "magnesium" ? (s ? 2 : 6) : drug === "lidocain" || drug === "haloperidol" || drug === "rocuronium" ? (s ? 0 : 5) : (s === 2 ? 0 : 4);
      dot.visible = i < count;
      dot.position.set(adrenalStep ? .85 + cycle(t, i) : Math.sin(i * 2) * .09, adrenalStep ? .24 : .61 - cycle(t, i) * 1.74, .11);
    });
    calcium.forEach((dot, i) => { dot.visible = !s || i < 2; dot.position.set(-1.1 + cycle(t, i) * .9, .8, Math.sin(i) * .22); });
    muscle.forEach((fiber, i) => { fiber.scale.x = s === 2 || (s === 1 && drug === "rocuronium") ? 1 : 1 - (s ? .22 : .08) * Math.max(0, Math.sin(t * 13 + i)); });
  };
}
