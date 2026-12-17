"use client";

import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { additionalStages, makeAdditionalScene, sceneLegends } from "./supplemental-medication-scenes";

const stages = {
  ...additionalStages,
  ondansetron: [
    ["Ohne Blockade", "Serotonin aktiviert den 5-HT₃-Rezeptor. Das Signal trägt zum Brechreiz bei."],
    ["Mit Ondansetron", "Ondansetron blockiert den Rezeptor. Das serotonerge Signal wird abgeschwächt."],
  ],
  noradrenalin: [
    ["Gefäß ohne Zusatzreiz", "Das Gefäß dient als Vergleich; die Darstellung zeigt keine Blutdruckmessung."],
    ["α₁ aktiviert", "Die Gefäßmuskulatur zieht sich zusammen. Der Gefäßwiderstand steigt."],
    ["β₁ am Herzen", "Noradrenalin kann die Kontraktionskraft steigern. Der Puls muss dabei nicht schneller werden."],
  ],
} as const;

export default function SupplementalMedicationModel({ drug }: { drug: keyof typeof stages }) {
  const host = useRef<HTMLDivElement>(null);
  const phase = useRef({ step: 0, started: 0 });
  const [step, setStep] = useState(0);
  const [fallback, setFallback] = useState(false);
  const labels = stages[drug];

  const select = (index: number) => {
    phase.current = { step: index, started: performance.now() };
    setStep(index);
  };

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setFallback(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.setAttribute("aria-hidden", "true");
    node.appendChild(renderer.domElement);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(33, 1, 0.1, 50);
    camera.position.set(0, 3.2, 8.5);
    camera.lookAt(0, 0, 0);
    const light = new T.DirectionalLight(0xfff3e3, 3);
    light.position.set(2, 5, 6);
    scene.add(light, new T.HemisphereLight(0xe5faff, 0x25445d, 2));
    const model = new T.Group();
    scene.add(model);
    const mesh = (geometry: T.BufferGeometry, color: number, x = 0, y = 0, z = 0) => {
      const object = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: 0.45 }));
      object.position.set(x, y, z);
      model.add(object);
      return object;
    };
    const sphere = (color: number, x: number, y: number, z: number, size: number) => mesh(new T.SphereGeometry(size, 24, 16), color, x, y, z);
    const vessel: T.Mesh[] = [];
    const cells: T.Mesh[] = [];
    const heart: T.Mesh[] = [];
    let serotonin: T.Mesh | undefined;
    let block: T.Mesh | undefined;
    let updateAdditional: ReturnType<typeof makeAdditionalScene> | undefined;
    if (drug === "ondansetron") {
      for (let x = -5; x <= 5; x++) for (const z of [-0.73, 0.73]) sphere(0x397d83, x * 0.35, -0.5, z, 0.13);
      for (let n = 0; n < 5; n++) {
        const angle = n * Math.PI * 2 / 5;
        const subunit = sphere(0x59d0c0, Math.cos(angle) * 0.38, -0.16, Math.sin(angle) * 0.38, 0.25);
        subunit.scale.y = 2.2;
      }
      serotonin = sphere(0xffbf5d, -1.6, 1, 0, 0.23);
      block = mesh(new T.IcosahedronGeometry(0.31, 1), 0xb69bff, 1.6, 1, 0);
      for (let i = 0; i < 4; i++) cells.push(sphere(0xffbf5d, 0, -0.5, 0, 0.07));
    } else if (drug === "noradrenalin") {
      for (let i = 0; i < 9; i++) {
        const ring = mesh(new T.TorusGeometry(0.76, 0.09, 12, 42), i % 2 ? 0xdf7170 : 0xf18f7e, (i - 4) * 0.42);
        ring.rotation.y = Math.PI / 2;
        vessel.push(ring);
      }
      for (let i = 0; i < 6; i++) cells.push(sphere(0xe04a59, 0, 0, 0, 0.11));
      const shape = new T.Shape();
      shape.moveTo(0, -0.95);
      shape.bezierCurveTo(-0.2, -0.58, -1.37, 0.02, -0.94, 0.63);
      shape.bezierCurveTo(-0.68, 1.05, -0.22, 0.97, 0, 0.57);
      shape.bezierCurveTo(0.22, 0.97, 0.68, 1.05, 0.94, 0.63);
      shape.bezierCurveTo(1.37, 0.02, 0.2, -0.58, 0, -0.95);
      heart.push(mesh(new T.ExtrudeGeometry(shape, { depth: .28, bevelThickness: .1, bevelSize: .11, bevelSegments: 4, bevelEnabled: true }), 0xe36a74));
      heart[0].position.z = -0.14;
    } else {
      updateAdditional = makeAdditionalScene(drug, mesh);
    }
    const resize = () => {
      const width = node.clientWidth;
      const height = node.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.position.multiplyScalar((camera.aspect < 1.55 ? 1.22 : 1) * 9.082 / camera.position.length());
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0;
    const draw = (now: number) => {
      const { step: current, started } = phase.current;
      const t = reduced.matches ? 1 : now / 1000;
      const duration = drug === "levetiracetam" ? (current === 1 ? 4400 : 2800) : 850;
      const progress = reduced.matches ? 1 : T.MathUtils.smoothstep((now - started) / duration, 0, 1);
      model.rotation.y = reduced.matches ? -0.18 : -0.18 + Math.sin(t * .75) * .19;
      if (updateAdditional) {
        updateAdditional(current, t, progress);
      } else if (serotonin && block) {
        serotonin.position.set(current ? -1.48 : -1.45 * (1 - progress), current ? .86 : 1 - .6 * progress, 0);
        block.visible = current === 1;
        block.position.set(1.55 * (1 - progress), 1.05 - .65 * progress, 0);
        cells.forEach((cell, i) => { cell.visible = current === 0; cell.position.y = -.45 - ((i * .27 + t * .65) % 1.05); });
      } else {
        const radius = current === 1 ? 1 - .43 * progress : 1;
        vessel.forEach(ring => { ring.visible = current !== 2; ring.scale.set(radius, radius, 1); });
        cells.forEach((cell, i) => {
          cell.visible = current !== 2;
          cell.position.set((i * .55 + t * 1.1) % 3.35 - 1.675, Math.sin(i * 2) * .27 * radius, Math.cos(i * 2) * .3 * radius);
        });
        heart.forEach(part => { part.visible = current === 2; part.scale.setScalar(reduced.matches ? 1 : 1 - .13 * Math.pow(Math.max(0, Math.sin(t * 4.3)), 2)); });
      }
      renderer.render(scene, camera);
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
      model.traverse(object => { if (object instanceof T.Mesh) { object.geometry.dispose(); object.material.dispose(); } });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [drug]);

  return <div className="supplemental-model">
    <div className="supplemental-model-steps" role="group" aria-label="Wirkungsschritt auswählen">
      {labels.map(([label], index) => <button key={label} type="button" aria-pressed={step === index} onClick={() => select(index)}>{label}</button>)}
      {drug === "levetiracetam" && step > 0 && !fallback && <button type="button" onClick={() => select(step)}>↻ Schritt wiederholen</button>}
    </div>
    {!fallback && <div ref={host} className="supplemental-model-stage" aria-hidden="true" />}
    {fallback && <p>3D ist auf diesem Gerät nicht verfügbar. Die Wirkungsschritte bleiben als Text lesbar.</p>}
    <p aria-live="polite"><strong>{labels[step][0]}:</strong> {labels[step][1]}</p>
    <p>{drug === "ondansetron" ? "Gold: Serotonin und Signal · Türkis: Rezeptor · Violett: Ondansetron" : drug === "noradrenalin" ? "Ringe: Gefäßwand · Rote Punkte: Blutzellen · Herzsymbol: Kontraktionskraft" : sceneLegends[drug]}</p>
    <small>Schematisches Lernmodell, nicht maßstabsgetreu.</small>
  </div>;
}
