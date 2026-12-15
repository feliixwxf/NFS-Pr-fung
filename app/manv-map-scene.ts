import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { ACCESS_CLEARED_AT, ARRIVAL_DURATION, BHP_OPEN, CATEGORY, EXIT_DURATION, FIRST_RTW, FIRST_RTW_CASES, FIRST_RTW_MOVES, FIRST_RTW_PARK, FIRST_RTW_REPOSITION_END, FISHBONE_BAYS, FISHBONE_YAW, HAZARD_GATE, INBOUND, OUTBOUND, PATIENT_ROUTE, PATIENTS, SAFE_WAIT, VEHICLES, ZONES, firstRtwAssessment, phaseAt, unitAction, type MapPoint, type ZoneId } from "./manv-map-data";
import { asphaltTexture, drfDecal, duskBackdrop, softParticleTexture, terrainTexture, updateLamps, type LampMode, type Lamps } from "./manv-map-effects";
import { createActorKit } from "./manv-map-actors";
import { ease, response, smoothRoute as route, turn } from "./manv-map-motion";

export type MapSelection = "overview" | "handoff" | "leadership" | "landing" | ZoneId | `unit:${string}` | `sector:${string}` | `patient:${string}` | `crew:${string}`;
export type Layers = { zones: boolean; flow: boolean; labels: boolean; roads: boolean; lights: LampMode };
export type Ride = { type: "vehicle" | "patient" | "crew" | "first"; id: string };
type Frame = { minute: number; view: MapSelection; focus: number; layers: Layers; ride: Ride | null };

export const EXTRA_POINTS = { handoff: HAZARD_GATE, leadership: [-65, 43], landing: [125, -49] } as const;
const v = ([x, z]: MapPoint, y = 0) => new T.Vector3(x, y, z);
const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function mountManvScene(host: HTMLElement, read: () => Frame, select: (id: MapSelection) => void, unavailable: () => void) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute("aria-label", "Interaktive 3D-Karte. Alternativ die Bereichs- und Einheitenauswahl verwenden.");
  renderer.domElement.addEventListener("webglcontextlost", unavailable);
  const overlay = new CSS2DRenderer();
  overlay.domElement.className = "manv-3d-label-layer";
  host.append(renderer.domElement, overlay.domElement);
  const scene = new T.Scene();
  const sky = duskBackdrop();
  scene.background = sky;
  scene.fog = new T.FogExp2("#46556b", .00145);
  const camera = new T.PerspectiveCamera(43, 1, .2, 1000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = .1;
  controls.minDistance = 18;
  controls.maxDistance = 680;
  controls.maxPolarAngle = Math.PI * .48;
  controls.mouseButtons = { LEFT: T.MOUSE.ROTATE, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.PAN };
  controls.touches = { ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_PAN };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hitObjects: T.Object3D[] = [];
  const borders = new T.Group(), flow = new T.Group(), roads = new T.Group(), labels = new T.Group();
  scene.add(borders, flow, roads, labels, new T.HemisphereLight("#b5cfff", "#677866", 1.45));
  const sun = new T.DirectionalLight("#ffcb97", 2.15);
  sun.position.set(-145, 105, -70);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -190, right: 190, top: 125, bottom: -125, near: 20, far: 380 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .12;
  sun.shadow.bias = -.00012;
  sun.shadow.radius = 3;
  scene.add(sun);
  const materials = new Map<string, T.MeshStandardMaterial>();
  const cube = new T.BoxGeometry(1, 1, 1);
  const sphere = new T.IcosahedronGeometry(1, 1);
  const cone = new T.ConeGeometry(1, 1, 10);
  const cylinder = new T.CylinderGeometry(1, 1, 1, 12);
  const ghosts = new T.MeshBasicMaterial({ visible: false });
  const asphalt = asphaltTexture();
  const grass = terrainTexture();
  const soft = softParticleTexture();
  const decal = drfDecal();
  const actors = createActorKit();
  const glowGeometry = new T.PlaneGeometry(1, 1);
  const streetLights = Array.from({ length: 3 }, () => new T.PointLight("#4780ff", 0, 17, 2));
  scene.add(...streetLights);
  const sectorPoints = new Map<string, MapPoint>();
  function material(color: string) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .88 }));
    return materials.get(color)!;
  }
  function model(parent: T.Object3D, geometry: T.BufferGeometry, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    const mesh = new T.Mesh(geometry, material(color));
    mesh.position.set(x, y, z); mesh.scale.set(w, h, d); parent.add(mesh);
    return mesh;
  }
  function box(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    return model(parent, cube, color, x, y, z, w, h, d);
  }
  function glow(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, d: number, opacity: number) {
    const surface = new T.MeshBasicMaterial({ color, map: soft, opacity, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
    const projection = new T.Mesh(glowGeometry, surface);
    projection.rotation.x = -Math.PI / 2; projection.position.set(x, y, z); projection.scale.set(w, d, 1);
    parent.add(projection);
    return surface;
  }
  function lens(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number, strength = 1) {
    const surface = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: strength, roughness: .27 });
    const mesh = new T.Mesh(cube, surface);
    mesh.position.set(x, y, z); mesh.scale.set(w, h, d); parent.add(mesh);
    return surface;
  }
  function beacon(parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    const lamp = new T.PointLight(color, 0, 15, 2);
    lamp.position.set(x, y + .2, z);
    const item = { lens: lens(parent, color, x, y, z, w, h, d, 0), lamp, reflection: glow(parent, color, x, .033, z, 15, 9, 0), color };
    return item;
  }
  function line(parent: T.Object3D, color: string, a: MapPoint, b: MapPoint, width: number, y = .2): T.Mesh {
    const obj = box(parent, color, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), .1, width);
    obj.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    return obj;
  }
  function hit(parent: T.Object3D, id: MapSelection, x: number, y: number, z: number, w: number, h: number, d: number) {
    const mesh = new T.Mesh(cube, ghosts);
    mesh.position.set(x, y, z); mesh.scale.set(w, h, d);
    mesh.userData.selection = id; parent.add(mesh); hitObjects.push(mesh);
    return mesh;
  }
  function label(parent: T.Object3D, title: string, subtitle: string, point: MapPoint, y: number, color: string, className: string, icon?: SVGSVGElement) {
    const node = document.createElement("div"); node.className = `manv-3d-label ${className}`; node.style.setProperty("--tag", color);
    if (icon) node.append(icon);
    const heading = document.createElement("b"); heading.textContent = title; node.append(heading);
    if (className === "is-zone") {
      heading.dataset.short = ({ "Behandlungsplatz (BHP)": "BHP", Transportorganisation: "Transport", Patientenablage: "PA", Schadensstelle: "Schadensstelle" } as Record<string, string>)[title];
      heading.setAttribute("aria-label", title);
    }
    if (subtitle) { const small = document.createElement("small"); small.textContent = subtitle; node.append(small); }
    const object = new CSS2DObject(node); object.position.copy(v(point, y)); parent.add(object);
    return object;
  }
  function arrow(parent: T.Object3D, color: string, height: number, size: number) {
    const group = new T.Group(); group.position.y = height;
    const g = new T.Shape(); g.moveTo(-2, -.22); g.lineTo(.1, -.22); g.lineTo(.1, -.65); g.lineTo(1.35, 0); g.lineTo(.1, .65); g.lineTo(.1, .22); g.lineTo(-2, .22); g.closePath();
    const mesh = new T.Mesh(new T.ShapeGeometry(g), new T.MeshBasicMaterial({ color, side: T.DoubleSide, toneMapped: false }));
    mesh.rotation.x = -Math.PI / 2; mesh.scale.setScalar(size);
    group.add(mesh); parent.add(group);
    return group;
  }
  function placeArrow(group: T.Group, sample: ReturnType<ReturnType<typeof route>>) {
    group.position.x = sample.point.x; group.position.z = sample.point.z;
    group.rotation.y = -Math.atan2(sample.direction.z, sample.direction.x);
  }

  const ground = box(scene, "#405545", 0, -.7, 0, 405, 1, 230);
  ground.receiveShadow = true;
  ground.material = new T.MeshStandardMaterial({ map: grass, color: "#b2bdb0", roughness: .95 });
  const grid = new T.GridHelper(400, 18, "#425750", "#354940"); grid.position.y = -.16;
  grid.material.transparent = true; grid.material.opacity = .24;
  grid.scale.z = .56; scene.add(grid);
  for (const z of [-8, 8, 53, 63]) {
    const road = box(scene, "#30373e", 0, .02, z, 350, .25, z < 20 ? 15 : 9);
    road.material = new T.MeshStandardMaterial({ map: asphalt, roughness: .44, metalness: .2, color: "#acb4c3" });
    road.receiveShadow = true;
    for (let x = -172; x <= 171; x += 10) box(scene, "#859394", x, .17, z, 4, .04, .2);
  }
  for (const z of [-16, -.25, .25, 16, 48, 68]) box(scene, "#92a4a4", 0, .17, z, 348, .035, .16);
  for (const z of [-.65, .65]) box(scene, "#6e8185", 0, .36, z, 350, .32, .25);
  for (const z of [-16.4, 16.4]) {
    const rails = z > 0 ? [[-173,-72],[-56,76],[144,173]] : [[-173,173]];
    for (const [a, b] of rails) {
      box(scene, "#87989e", (a+b)/2, 1.15, z, b-a, .29, .22);
      box(scene, "#647883", (a+b)/2, .83, z, b-a, .14, .16);
      for (let x = a+2; x < b; x += 8) box(scene, "#7b898a", x, .65, z, .18, 1.25, .24);
    }
  }
  for (const x of [-106, -45, 28, 90, 150, 160]) box(scene, "#343d42", x, .05, x >= 150 ? 40 : 35, x >= 150 ? 8 : 10, .22, x >= 150 ? 60 : 38);
  box(scene, "#354044", 138, .09, 48, 56, .21, 7);
  box(scene, "#354044", 114, .09, 36, 8, .21, 24);
  box(scene, "#526066", 111, .14, 21, 54, .12, 24);
  box(scene, "#536261", 125, .06, -49, 35, .18, 35);
  for (const dx of [-3, 3]) box(scene, "#e1ece7", 125 + dx, .2, -49, 1.1, .06, 10);
  box(scene, "#e1ece7", 125, .2, -49, 6, .06, 1.1);
  for (const dx of [-16, 16]) for (const dz of [-16, 16]) {
    lens(scene, "#dcefff", 125 + dx, .28, -49 + dz, .62, .2, .62, 1.7);
    glow(scene, "#b7dafa", 125 + dx, .23, -49 + dz, 13, 13, .22);
  }
  for (const [x, z] of Object.values(FISHBONE_BAYS)) {
    for (const side of [-1, 1]) line(scene, "#dbe6dd", [x - 3.6 - side * 2.4, z - 3.6 + side * 2.4], [x + 3.6 - side * 2.4, z + 3.6 + side * 2.4], .19, .23);
    line(scene, "#91edc6", [x - 5.2, z - 2], [x - 2, z - 5.2], .32, .24);
  }
  for (const [x, z, w, h, d] of [[-142,-47,34,11,20],[-93,-49,48,13,22],[-47,-51,28,8,19],[15,-52,32,12,23],[62,-58,30,8,16],[-124,84,38,9,23],[35,85,32,8,18],[77,85,29,12,16]]) {
    box(scene, "#576a6a", x, h / 2, z, w, h, d).castShadow = true;
    box(scene, "#7b8a88", x, h + .45, z, w + 1, .9, d + 1);
    for (let i = -1; i <= 1; i++) {
      box(scene, "#38484f", x + i * w / 4, 2.5, z + d / 2, 4, 5, .15);
      box(scene, "#a6b0a5", x + i * w / 4, h - 2, z + d / 2, 3, 1, .18);
    }
  }
  for (let i = 0; i < 36; i++) {
    const x = [-161, -108, -39, 39, 108, 166][i % 6] + (i * 31 % 27) - 13, z = i < 18 ? -77 - (i * 7 % 22) : 95 + (i * 11 % 15);
    box(scene, "#675747", x, 1.45, z, .45, 2.9, .45);
    model(scene, cone, i % 2 ? "#365e50" : "#47745e", x, 4.2, z, 2.6, 6, 2.6).castShadow = true;
    model(scene, sphere, i % 2 ? "#46705f" : "#526e57", x + .9, 4.3, z + .7, 1.9, 3.1, 2);
  }
  for (const x of [-155, -117, -65, -12, 47, 98, 146]) {
    box(scene, "#738489", x, 3.75, -16.7, .27, 7.5, .27);
    lens(scene, "#ffda9d", x, 7.5, -15.7, 1.6, .25, 2, 1.6);
    glow(scene, "#f5bc7e", x, .185, -11.2, 14, 11, .26);
  }

  const routeTints = [[INBOUND, "#7ff0c7"], [OUTBOUND, "#f7faf1"]] as const;
  routeTints.forEach(([points, tint]) => {
    const sample = route(points);
    points.slice(1).forEach((point, i) => line(roads, tint, points[i], point, .42, .39));
    for (let i = 1; i < 11; i++) placeArrow(arrow(roads, tint, .48, 1.2), sample(i / 11));
  });
  const zoneSigns = ZONES.map(zone => {
    const [x, z] = zone.center, [w, d] = zone.size;
    const overlayMesh = new T.Mesh(cube, new T.MeshBasicMaterial({ color: zone.color, opacity: .20, transparent: true, depthWrite: false }));
    overlayMesh.position.set(x, .18, z); overlayMesh.scale.set(w, .03, d); borders.add(overlayMesh);
    const corners: MapPoint[] = [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
    corners.forEach((point, i) => line(borders, zone.color, point, corners[(i + 1) % 4], .48, .3));
    for (const [px, pz] of corners) {
      model(borders, cone, zone.color, px, .66, pz, .54, 1.05, .54);
      glow(borders, zone.color, px, .33, pz, 6, 6, .22);
    }
    hit(scene, zone.id, x, .19, z, w, .05, d);
    return { zone, tag: label(scene, zone.name, zone.status[0], zone.label, 4, zone.color, "is-zone") };
  });
  for (let z = -23; z <= 28; z += 3.8) {
    if (z > 13 && z < 19) continue;
    box(borders, "#fa7373", -65, 1.06, z, .35, 2.12, .35);
    if (z < 12 || (z > 19 && z < 25)) for (let i = 0; i < 6; i++) box(borders, i % 2 ? "#f3ede0" : "#fc5359", -65, 1.46, z + .32 + i * .58, .12, .23, .6).rotation.x = .18 * (i % 3 - 1);
  }
  hit(scene, "handoff", -65, 2, 16, 7, 4, 9);
  hit(scene, "leadership", -68, .47, 44, 32, .15, 11);
  hit(scene, "landing", 125, .25, -49, 35, .08, 35);
  label(scene, "Übergabepunkt", "", EXTRA_POINTS.handoff, 7, "#ffb17a", "is-poi");
  label(scene, "Führungsstelle", "", [-65, 43], 8, "#8bc8ff", "is-poi");
  label(scene, "RTH-Landefläche", "", [125, -60], 4, "#d5f9ec", "is-poi");

  function tent(x: number, z: number, color: string, size = 1) {
    const tentGroup = new T.Group(); tentGroup.position.set(x, .23, z); tentGroup.scale.setScalar(size); scene.add(tentGroup);
    for (const x of [-6.4, 6.4]) box(tentGroup, "#e5e0d9", x, 2.1, 0, .24, 4, 10).castShadow = true;
    box(tentGroup, "#e5e0d9", 0, 2.1, -4.92, 13, 4, .24).castShadow = true;
    for (const x of [-4.25, 4.25]) box(tentGroup, "#e5e0d9", x, 2.1, 4.89, 4.5, 4, .24).castShadow = true;
    box(tentGroup, "#423a3b", 0, .2, 0, 12.6, .16, 9.72).receiveShadow = true;
    for (const rib of [-5.9, -2.95, 0, 2.95, 5.9]) for (const side of [-1, 1]) {
      box(tentGroup, "#bc4c51", rib, 2.25, side * 5, .25, 4.1, .34);
      box(tentGroup, color, rib, .83, side * 5.2, 1.15, .16, .07);
    }
    for (const direction of [-1, 1]) {
      const roof = box(tentGroup, "#ae424a", 0, 5.3, direction * 2.65, 14, .3, 6.1);
      roof.rotation.x = direction * .48;
      for (const rib of [-5.9, 0, 5.9]) box(tentGroup, "#e6ded5", rib, 5.48, direction * 2.65, .21, .22, 6.05).rotation.x = direction * .48;
    }
    box(tentGroup, "#a14550", 0, 3.55, 5, 4, .45, .2);
    box(tentGroup, "#c3d5ca", 0, .26, 6, 6, .3, 1.8);
    lens(tentGroup, color, 0, 3.64, 5.15, 3.5, .24, .26, 1.4);
    glow(tentGroup, color, 0, .05, 7, 11, 6, .3);
    return tentGroup;
  }
  const aid = tent(-37, 22, "#ce8e58", .8);
  const blankets = new T.Group(); scene.add(blankets);
  for (let i = 0; i < 8; i++) {
    box(blankets, i % 2 ? "#c9ab58" : "#b17b42", -37 + i % 4 * 3.2, .28, 29 + Math.floor(i / 4) * 2.8, 2.45, .04, 1.42);
  }
  const floodlights = new T.Group(); scene.add(floodlights);
  for (const [x, z] of [[13, 30], [72, 30]]) {
    box(floodlights, "#a9b5b8", x, 3.2, z, .13, 6.4, .13);
    model(floodlights, sphere, "#f1e2b6", x, 6.4, z, .69, .6, .69);
    glow(floodlights, "#ffe4a6", x, .32, z, 23, 18, .24);
  }
  const sectors = [
    { sk: "SK I", point: [22, 7], color: "#e85e65", detail: "Sofortbehandlung" },
    { sk: "SK II", point: [43, 7], color: "#edd26c", detail: "Dringlich" },
    { sk: "SK III", point: [63, 7], color: "#74ca93", detail: "Nicht dringlich" },
    { sk: "SK IV", point: [43, 25], color: "#78baff", detail: "Palliativ · nicht belegt" },
    { sk: "EX", point: [63, 25], color: "#859199", detail: "Verstorbene · getrennt · nicht belegt" },
  ] as const;
  const tents = sectors.map(({ sk, point, color, detail }) => {
    const group = tent(point[0], point[1], color, sk === "EX" || sk === "SK IV" ? .75 : 1);
    label(group, sk, detail, [0, 0], 6.6, color, "is-sector");
    sectorPoints.set(sk, point);
    hit(group, `sector:${sk}`, 0, 2.5, 0, 13, 5, 11);
    return group;
  });

  function vehicle(parent: T.Group, color: string, type: string) {
    const wheels: T.Group[] = [];
    const steering: T.Group[] = [];
    const beacons: Lamps = [];
    const doors: { hinge: T.Group; dir: number; slide?: boolean }[] = [];
    const crewDoors: { hinge: T.Group; dir: number; slide?: boolean }[] = [];
    if (type === "RTH") {
      const red = "#D90429";
      model(parent, sphere, red, -1.32, 1.85, 0, 1.6, 1.06, 1.08).castShadow = true;
      model(parent, sphere, red, 1.35, 1.72, 0, 1.42, 1.03, 1.09).castShadow = true;
      model(parent, sphere, "#234a61", 1.82, 2.17, 0, 1.12, .68, 1.05);
      box(parent, "#f4f3ee", .02, 2.81, 0, 3.25, .48, 1.76).castShadow = true;
      box(parent, red, -.12, .92, 0, 3.6, .39, 2.01);
      box(parent, "#24353e", -.26, 1.41, -.35, 2.6, .12, 1.04);
      box(parent, "#eae8df", -3.2, 2.04, 0, 3.2, .42, .62);
      box(parent, red, -3.5, 1.89, 0, 2.98, .36, .51);
      box(parent, red, -4.16, 2.12, 0, .67, .13, 2.45);
      const fin = model(parent, cone, red, -5.15, 3.05, 0, .88, 2.1, .32);
      fin.rotation.z = .26;
      const ring = new T.Mesh(new T.TorusGeometry(.61, .14, 8, 24), material(red));
      ring.position.set(-5.1, 3.02, .26); parent.add(ring);
      for (const side of [-1, 1]) {
        const z = side * 1.045;
        const door = new T.Group(); door.position.set(0, 0, z); parent.add(door);
        box(door, red, 0, 1.87, 0, 2.14, 1.45, .13);
        box(door, "#284e60", 0, 2.36, side * .075, 1.69, .38, .05);
        box(door, "#faf8f3", 0, 2.68, side * .08, 2.13, .15, .07);
        const badge = new T.Mesh(glowGeometry, new T.MeshBasicMaterial({ map: decal, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
        badge.position.set(0, 1.68, side * .08); badge.scale.set(1.46, 1.46, 1); badge.rotation.y = side < 0 ? Math.PI : 0; door.add(badge);
        if (side > 0) doors.push({ hinge: door, dir: 1, slide: true });
        for (const x of [-1.18, 1.05]) box(parent, "#d5dbe0", x, .53, side * 1.05, .13, .66, .13).rotation.x = side * .23;
        box(parent, "#d5dbe0", .14, .21, side * 1.2, 4.45, .12, .13);
      }
      const rotor = new T.Group(); rotor.position.y = 4; parent.add(rotor);
      box(parent, "#9fa9aa", 0, 3.51, 0, .19, .9, .19);
      for (let i = 0; i < 5; i++) {
        const blade = new T.Group(); blade.rotation.y = i * Math.PI * .4; rotor.add(blade);
        box(blade, "#a4b0ba", 2.75, 0, 0, 5.34, .065, .22);
        box(blade, "#ece5c7", 5.34, .01, 0, .29, .065, .25);
      }
      const disk = new T.Mesh(new T.CircleGeometry(5.5, 36), new T.MeshBasicMaterial({ color: "#b7c3d6", side: T.DoubleSide, transparent: true, opacity: .14, depthWrite: false }));
      disk.rotation.x = -Math.PI / 2; disk.position.y = 4.035; parent.add(disk);
      const tail = new T.Group(); tail.position.set(-5.1, 3.02, .27); parent.add(tail);
      for (let i = 0; i < 7; i++) box(tail, "#b4bec5", 0, 0, 0, 1.08, .069, .055).rotation.z = i * Math.PI / 7;
      beacons.push(beacon(parent, "#ff665e", -4.8, 3.98, .27, .23, .18, .22));
      lens(parent, "#f7e3bb", 2.8, 1.07, 0, .55, .18, 1.1, 2);
      return { rotor, tail, disk, wheels, steering, beacons, doors, crewDoors };
    }
    const bus = type === "Bus";
    const fire = type === "HLF" || type === "RW";
    const long = ["HLF", "RW", "GW-San", "ELW 2", "Bus"].includes(type), low = ["NEF", "PKW"].includes(type);
    const emergency = type !== "PKW" && !bus;
    const ambulance = type === "RTW" || type === "KTW";
    const w = bus ? 13 : long ? 8 : low ? 4.8 : 6.1, h = bus ? 3.15 : long ? 2.65 : low ? 1.08 : 2.32;
    box(parent, "#30373f", 0, .55, 0, w + .1, .9, 2.7);
    if (ambulance) {
      for (const side of [-1, 1]) box(parent, color, -.62, 1 + h / 2, side * 1.36, w - 1.2, h, .16).castShadow = true;
      box(parent, color, -.62, 1 + h, 0, w - 1.2, .15, 2.85).castShadow = true;
      box(parent, "#b8c5c6", -.62, 1.03, 0, w - 1.2, .17, 2.7);
      box(parent, "#53646b", -.3, 1.18, -.82, 2.2, .17, .8);
    } else box(parent, color, -.62, 1 + h / 2, 0, w - 1.2, h, 2.85).castShadow = true;
    box(parent, color, w / 2 - .94, 1.15, 0, 1.85, 1.32, 2.82).castShadow = true;
    box(parent, "#132e43", w / 2 - .63, bus ? 2.98 : 1.94, 0, 1.18, bus ? 1.35 : .65, 2.73);
    box(parent, color, w / 2 - .68, bus ? 3.75 : 2.34, 0, 1.32, .15, 2.85);
    box(parent, "#262e35", w / 2 + .03, .74, 0, .12, .2, 2.7);
    box(parent, "#a2aab4", w / 2 + .018, 1.15, 0, .09, .12, .97);
    if (ambulance) {
      box(parent, color, -w / 2 - .02, 2.78, 0, .10, .45, 2.8);
      for (const s of [-1, 1]) {
        const hinge = new T.Group(); hinge.position.set(-w / 2 - .088, 0, s * 1.36); parent.add(hinge);
        box(hinge, color, 0, 1.73, -s * .66, .10, 1.86, 1.29);
        box(hinge, "#274355", -.058, 2.26, -s * .67, .052, .38, .95);
        for (let i = 0; i < 3; i++) box(hinge, i % 2 ? "#e45d3f" : "#f8d656", -.064, 1.36, -s * (.25 + i * .38), .04, .20, .37).rotation.x = s * .43;
        doors.push({ hinge, dir: -s });
      }
    } else {
      box(parent, color, -w / 2 - .025, 1.63, 0, .1, low ? .65 : 1.42, 2.66);
      if (!low) box(parent, "#3a3f45", -w / 2 - .08, 1.63, 0, .05, 1.4, .065);
    }
    for (const side of [-1, 1]) {
      const z = side * 1.44;
      box(parent, "#142e43", w / 2 - 1.28, 1.93, z, .94, .64, .04);
      if (emergency) {
        const hinge = new T.Group(); hinge.position.set(w / 2 - .55, 0, z + side * .051); parent.add(hinge);
        box(hinge, color, -.62, 1.38, 0, 1.18, .73, .06);
        box(hinge, "#294657", -.62, 1.94, 0, 1.18, .48, .07);
        box(hinge, "#b1bdc1", -1.02, 1.59, side * .045, .18, .055, .045);
        crewDoors.push({ hinge, dir: side });
      }
      box(parent, "#2a3943", w / 2 - .55, 1.94, side * 1.62, .32, .28, .29);
      box(parent, emergency ? fire ? "#f8ece0" : "#da4440" : "#91a4aa", -.45, 1.34, z, w - 1.65, .26, .05);
      if (bus || low) {
        const n = bus ? 7 : 2;
        for (let k = 0; k < n; k++) box(parent, "#243e53", -w / 2 + .75 + k * (bus ? 1.6 : 1), bus ? 3.09 : 1.76, z, bus ? 1.46 : .88, bus ? .9 : .4, .052);
      } else {
        const shutters = fire || type === "GW-San";
        for (const px of shutters ? [-2.7, -.83, 1.03] : [-1.4]) {
          box(parent, shutters ? "#778892" : "#a8adaf", px, 2.26, z, shutters ? 1.55 : 1.68, 1.3, .035);
          if (shutters) for (let k = 0; k < 7; k++) box(parent, "#aebac0", px, 1.72 + k * .16, z + side * .025, 1.45, .035, .035);
          else {
            box(parent, color, px, 2.26, z + side * .022, 1.55, 1.18, .03);
            box(parent, "#284659", px, 2.55, z + side * .045, 1.23, .42, .035);
            box(parent, "#4a575f", px + .56, 2.15, z + side * .054, .16, .075, .035);
          }
        }
      }
      for (const x of [-w * .33, w * .32]) {
        const axle = new T.Group(); axle.position.set(x, .54, side * 1.42); parent.add(axle);
        const wheel = new T.Group(); axle.add(wheel); wheels.push(wheel);
        if (x > 0) steering.push(axle);
        model(wheel, cylinder, "#17212a", 0, 0, 0, .54, .39, .54).rotation.x = Math.PI / 2;
        model(wheel, cylinder, "#7b8998", 0, 0, side * .21, .27, .075, .27).rotation.x = Math.PI / 2;
        for (const angle of [0, Math.PI / 3, 2 * Math.PI / 3]) box(wheel, "#b2b9bc", 0, 0, side * .257, .065, .4, .027).rotation.z = angle;
      }
      lens(parent, "#fff3c8", w / 2 + .075, 1.01, side * 1.01, .1, .22, .45, emergency ? 1.45 : .48);
      lens(parent, "#e64e51", -w / 2 - .083, 1.04, side * 1.03, .11, .35, .29, emergency ? .9 : .25);
      if (emergency) {
        lens(parent, "#ffdc75", -w / 2 - .087, 1.43, side * .81, .03, .32, .36, .44);
        beacons.push(beacon(parent, "#4780ff", w / 2 + .095, 1.29, side * .69, .1, .15, .23));
      } else beacons.push(beacon(parent, "#ffad53", -w / 2 - .1, 1.09, side * .72, .11, .15, .24));
    }
    if (emergency) {
      const roof = low ? 2.45 : long ? 3.78 : 3.44;
      box(parent, "#283242", w / 2 - 1.8, roof, 0, .53, .16, 2.2);
      beacons.push(beacon(parent, "#4780ff", w / 2 - 1.8, roof + .16, 0, .49, .22, 2.08));
      glow(parent, "#ffebaa", w / 2 + 5.2, .016, 0, 15, 8, .26);
      for (let i = 0; !ambulance && i < 6; i++) {
        const mark = box(parent, i % 2 ? "#e45d3f" : "#f8d656", -w / 2 - .086, 1.96, (i - 2.5) * .38, .035, .14, .38);
        mark.rotation.x = i < 3 ? -.47 : .47;
      }
    }
    const amber: ReturnType<typeof lens>[] = [];
    if (fire) {
      for (const z of [-.61, -.11]) box(parent, "#a9b5b8", -.75, 4.03, z, 4.25, .1, .12);
      for (let i = 0; i < 9; i++) box(parent, "#acb6bd", -2.7 + i * .48, 4.03, -.36, .09, .1, .5);
      for (let i = 0; i < 7; i++) amber.push(lens(parent, "#ffbc42", -w / 2 - .093, 3.19, (i - 3) * .33, .09, .16, .24, 0));
    }
    if (type === "ELW 1" || type === "ELW 2") {
      box(parent, "#9aa7ad", -.8, 5, -.8, .07, 3.3, .07);
      box(parent, "#a1abb1", -.8, 6.6, -.8, 1.15, .075, .075);
      box(parent, "#e4d7b4", -1.05, 3.35, 2.04, 2.85, .13, 1.68).rotation.x = -.1;
      box(parent, "#8d9da2", -2.37, 1.72, 2.79, .085, 3.3, .085);
      lens(parent, "#66f1a4", -.8, 3.62, .75, .25, .26, .25, 1.6);
      glow(parent, "#66f1a4", -.8, .02, .75, 7, 6, .13);
    }
    return { rotor: null, tail: null, disk: null, wheels, steering, beacons, amber, doors, crewDoors };
  }
  const wrecks: { group: T.Group; model: ReturnType<typeof vehicle> }[] = [];
  const bus = new T.Group();
  scene.add(bus); bus.position.set(-112, .19, 3.35); bus.rotation.set(.095, -.47, .12);
  wrecks.push({ group: bus, model: vehicle(bus, "#dddaca", "Bus") });
  box(bus, "#53646b", 6.23, 1.33, .35, .4, .52, 1.78).rotation.z = -.37;
  line(scene, "#191c22", [-132, -3], [-115, 4], .27, .155);
  for (const [i, x, z, angle, color] of [[0,-119,-4,.71,"#718ab2"],[1,-101,7,-.48,"#aca68f"]] as const) {
    const wreck = new T.Group(); scene.add(wreck); wreck.position.set(x, .22, z); wreck.rotation.y = angle;
    wrecks.push({ group: wreck, model: vehicle(wreck, color, "PKW") });
    for (let j = 0; j < 5; j++) box(scene, "#948d80", x + j * 1.45 - 4, .27, z + 4 + ((j * i) % 3), .43, .22, .28).rotation.y = j;
  }
  const smoke = Array.from({ length: 22 }, (_, i) => {
    const particle = new T.Sprite(new T.SpriteMaterial({ map: soft, color: i % 2 ? "#93a5b4" : "#738396", transparent: true, opacity: .22, depthWrite: false }));
    scene.add(particle); particle.position.set(-110, 2 + i * .8, -.5);
    return particle;
  });
  const approachLane = new T.Group(); scene.add(approachLane);
  const parkCorners: MapPoint[] = [[-53,31],[-42,31],[-42,37],[-53,37]];
  parkCorners.forEach((point, index) => line(approachLane, "#b8eee2", point, parkCorners[(index + 1) % 4], .16, .43));
  const parkTag = label(approachLane, "Standplatz 1. RTW", "Außerhalb der Gefahrenzone", FIRST_RTW_PARK, 3.8, "#a2e8d7", "is-poi");
  parkTag.visible = false;
  const gateTag = label(scene, "Zugang gesperrt", "Warten auf Freigabe", HAZARD_GATE, 5, "#ffc783", "is-poi");
  const gateLight = lens(scene, "#f5b676", HAZARD_GATE[0], 1.55, HAZARD_GATE[1] + 1.45, .32, .25, .25, 1.6);

  function sign(kind: string) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 34 22");
    svg.setAttribute("aria-hidden", "true");
    const paths = kind === "person" ? ["M17 2a9 9 0 1 1 0 18 9 9 0 1 1 0-18", "M11 11h12M16 7v8M13 8v6"] :
      ["M4 3h26v13H4z", kind === "air" ? "M8 20h18M10 19v-3m14 3v-3M11 9h12m-6-4v8m-3-7v6" :
        kind === "fire" ? "M8 19h4m10 0h4M10 9h14m-7-4v8" : kind === "command" ? "M8 19h4m10 0h4M12 12l5-6 5 6" : "M8 19h4m10 0h4M11 9h12m-6-4v8m-3-7v6"];
    for (const d of paths) {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", "1.5"); svg.append(p);
    }
    return svg;
  }
  const units = VEHICLES.map(unit => {
    const group = new T.Group(); scene.add(group);
    const color = unit.kind === "fire" ? "#c33e40" : unit.kind === "command" ? "#db5855" : unit.kind === "air" ? "#f5c46e" : "#f1f0e2";
    const isPerson = unit.kind === "person";
    let modelDetails: ReturnType<typeof vehicle> | null = null;
    if (isPerson) {
      const officer = actors.person({ jacket: unit.type === "LNA" ? "#f2db78" : "#b9d578", pants: "#263746", helmet: "#dbede8", reflective: true });
      group.add(officer.root);
    } else modelDetails = vehicle(group, color, unit.type);
    const unitLabel = label(labels, unit.type === "HLF" ? "HLF 20" : unit.type, unit.call, unit.to, 6, color, "is-unit", sign(unit.kind));
    hit(group, `unit:${unit.id}`, 0, 1.5, 0, isPerson ? 4.5 : 8.2, 4, 4.5);
    const [x, z] = unit.to;
    const bayMouth: MapPoint = unit.bay ? [unit.bay[0] + 6, unit.bay[1] + 6] : unit.to;
    const bayEntry: MapPoint = [bayMouth[0] + 6, bayMouth[1] + 6];
    const arrival = route(unit.kind === "air" ? [[194, -100], [150, -70], unit.to] : unit.bay && unit.id !== FIRST_RTW
      ? [[151,70],[151,58],[x + 12,58],bayEntry,bayMouth,unit.bay] : [[151,70],[151,58],[x,58],[x,z + 6],unit.to]);
    const reposition = unit.bay && unit.id === FIRST_RTW ? route([unit.to,[x,48],[bayEntry[0],48],bayEntry,bayMouth,unit.bay]) : null;
    const exit = route(unit.kind === "air" ? [unit.to, [152, -67], [194, -100]] : unit.bay
      ? [unit.bay,bayMouth,bayEntry,[160,48],[160,75],[182,78]] : [unit.to, [x, 48], [160, 48], [160, 75], [182, 78]]);
    const crew = isPerson ? [] : Array.from({ length: 2 }, (_, index) => {
      const member = actors.person({ jacket: unit.kind === "fire" ? "#38445a" : "#de414b", pants: "#303d50", helmet: unit.kind === "fire" ? "#d9c282" : "#ebede6", pack: unit.kind === "fire", reflective: true });
      scene.add(member.root); hit(member.root, `crew:${unit.id}`, 0, 1, 0, .73, 2, .75);
      return { ...member, index };
    });
    return { unit, group, unitLabel, arrival, exit, reposition, modelDetails, crew, status: unitLabel.element.querySelector("small")!, lastStatus: "" };
  });

  const getPath = route(PATIENT_ROUTE);
  const trace = new T.MeshBasicMaterial({ color: "#f6a56c", toneMapped: false });
  PATIENT_ROUTE.slice(1).forEach((point, i) => { line(flow, "#f9a868", PATIENT_ROUTE[i], point, .54, .43).material = trace; });
  const arrows = Array.from({ length: 9 }, () => arrow(flow, "#ffd09a", .53, .88));
  const patientMarkers = PATIENTS.map((patient, index) => {
    const group = new T.Group(); scene.add(group);
    const walking = patient.category === "III";
    const figure = walking ? actors.person({ jacket: "#86a2ad", pants: "#46545f" }) : null;
    const bed = figure ? null : actors.stretcher("#b7c8ce");
    if (figure) group.add(figure.root);
    if (bed) group.add(bed);
    const groundPatient = patient.priority === 3 && bed ? actors.person({ jacket: "#86a2ad", pants: "#46545f" }) : null;
    if (groundPatient) { groundPatient.root.rotation.x = -Math.PI / 2; groundPatient.root.position.set(0, .13, .82); group.add(groundPatient.root); }
    const triageBadge = actors.badge(group, CATEGORY[patient.category].color);
    if (bed) triageBadge.position.set(.30, 1.12, .43);
    hit(group, `patient:${patient.id}`, 0, .76, 0, 1.5, 1.65, 2.25);
    const tag = label(group, patient.id, "", [0, 0], walking ? 2.16 : 1.75, CATEGORY[patient.category].color, "is-patient");
    const transport = units.find(item => item.unit.priority === patient.priority);
    const offsetX = (index % 5 - 2) * 3.2, offsetZ = (Math.floor(index / 5) - .5) * 3.7;
    const incident: MapPoint = patient.firstCase?.point ?? [-105 + offsetX, 11 + offsetZ];
    const collect: MapPoint = patient.priority === 3 ? [-38, 29] : [-25 + offsetX, 27 + offsetZ];
    const treat: MapPoint = [(patient.category === "I" ? 22 : patient.category === "II" ? 43 : 63) + (index % 4 - 1.5) * 2.3, 17 + (index % 3) * 2.4];
    const bay = transport?.unit.bay;
    const load: MapPoint = bay ? [bay[0] - 3.4, bay[1] - 3.4] : transport?.unit.kind === "air" ? [125, -45] : [105 + offsetX, 35 + offsetZ];
    return { patient, group, figure, bed, groundPatient, triageBadge, tag, transport, rescue: route([incident, [-76, 14], [-71, 16], HAZARD_GATE, [-60, 16], collect], 1.35), transfer: route([collect, [-4, 33], [15, 34], treat]), stage: route(transport?.unit.kind === "air" ? [treat, [79, 30], [86, -31], [114, -45], load] : [treat, [77, 36], [85, 9], [load[0] - 4, load[1]], load]) };
  });
  const offsetCase = ([x, z]: MapPoint): MapPoint => [x - 1.2, z + 1.4];
  const firstPath = [
    { from: 4.85, to: 8.5, path: route([[-47, 31], [-53, 24], SAFE_WAIT], 1) },
    { from: ACCESS_CLEARED_AT, to: 19, path: route([SAFE_WAIT, [-62, 16], HAZARD_GATE, [-71, 16], offsetCase(FIRST_RTW_CASES[3].point)], 1.25) },
    { from: 20.48, to: 22, path: route([offsetCase(FIRST_RTW_CASES[3].point), offsetCase(FIRST_RTW_CASES[7].point)]) },
    { from: 23.48, to: 25, path: route([offsetCase(FIRST_RTW_CASES[7].point), offsetCase(FIRST_RTW_CASES[9].point)]) },
    { from: 26.48, to: 27.3, path: route([offsetCase(FIRST_RTW_CASES[9].point), offsetCase(FIRST_RTW_CASES[3].point)]) },
    { from: 38, to: 41, path: route([[-38, 29], [-45, 28], [-47, 31]], 1.25) },
  ];

  let w = 0, h = 0, inView = true, animation = 0, previousFocus = -1, flying = false, focusMs = 0, lastMinute = -1, shadowMinute = -1, lastPhase = -1, lastFrame = 0;
  const from = camera.position.clone(), fromTarget = controls.target.clone();
  const destination = camera.position.clone(), target = controls.target.clone();
  const resize = () => {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); overlay.setSize(w, h);
  };
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; });
  visibility.observe(host);
  const orient = (view: MapSelection, now: number, immediate: boolean) => {
    const zone = ZONES.find(item => item.id === view);
    const unit = units.find(item => `unit:${item.unit.id}` === view);
    let point: MapPoint = [3, 12];
    if (zone) point = zone.center;
    if (view === "handoff" || view === "landing" || view === "leadership") point = EXTRA_POINTS[view];
    if (view.startsWith("sector:")) point = sectorPoints.get(view.slice(7)) ?? point;
    if (unit) point = unit.group.visible ? [unit.group.position.x, unit.group.position.z] : unit.unit.to;
    const actor = view.startsWith("patient:") ? patientMarkers.find(item => item.patient.id === view.slice(8))?.group : view.startsWith("crew:") ? units.find(item => item.unit.id === view.slice(5))?.crew[0]?.root : undefined;
    if (actor?.visible) point = [actor.position.x, actor.position.z];
    const narrow = camera.aspect < 1;
    const fit = Math.max(1, 1.77 / Math.max(.66, camera.aspect));
    const offset = view === "overview" ? new T.Vector3(0, 194 * fit, 164 * fit) : actor ? new T.Vector3(4, 6, 8) : unit || view.startsWith("sector:") ? new T.Vector3(9, 26, 28) : new T.Vector3(13, 69, 58).multiplyScalar(narrow ? 1.15 : 1);
    target.copy(v(point, 1)); destination.copy(target).add(offset);
    from.copy(camera.position); fromTarget.copy(controls.target); focusMs = now;
    if (immediate || reduced) { camera.position.copy(destination); controls.target.copy(target); controls.update(); flying = false; }
    else flying = true;
  };
  controls.addEventListener("start", () => { flying = false; });
  const ray = new T.Raycaster(), cursor = new T.Vector2();
  let down: { x: number; y: number; id: number } | null = null;
  const start = (event: PointerEvent) => { down = event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY, id: event.pointerId } : null; };
  const reset = () => { down = null; };
  const pick = (event: PointerEvent) => {
    const initial = down; down = null;
    if (!initial || initial.id !== event.pointerId || Math.hypot(initial.x - event.clientX, initial.y - event.clientY) > 7) return;
    const rect = renderer.domElement.getBoundingClientRect();
    cursor.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    ray.setFromCamera(cursor, camera);
    const intersections = ray.intersectObjects(hitObjects.filter(object => object.visible && object.parent?.visible), false);
    const match = intersections.find(item => !ZONES.some(zone => zone.id === item.object.userData.selection)) ?? intersections[0];
    if (match) select(match.object.userData.selection);
  };
  renderer.domElement.addEventListener("pointerdown", start);
  renderer.domElement.addEventListener("pointercancel", reset);
  renderer.domElement.addEventListener("pointerup", pick);

  const loadingPoint = new T.Vector3();
  const chase = new T.Vector3(), aim = new T.Vector3();
  const up = new T.Vector3(0, 1, 0);
  const wave = (elapsed: number, duration: number, edge = .35) => ease(Math.min(elapsed / edge, (duration - elapsed) / edge));
  function applyDoor(list: { hinge: T.Group; dir: number; slide?: boolean }[], amount: number) {
    for (const door of list) {
      if (door.slide) { door.hinge.position.x = -1.84 * amount; door.hinge.position.z = 1.045 + .23 * amount; }
      else door.hinge.rotation.y = door.dir * amount * 1.38;
    }
  }

  function render(now: number) {
    animation = requestAnimationFrame(render);
    if (!w || !h || !inView || document.hidden) return;
    const { minute, view, focus, layers, ride } = read();
    const delta = Math.min(.055, Math.max(0, (now - (lastFrame || now - 16.67)) / 1000));
    lastFrame = now;
    const cleared = minute >= ACCESS_CLEARED_AT;
    parkTag.visible = minute < FIRST_RTW_MOVES && view !== "overview";
    if (cleared !== (lastMinute >= ACCESS_CLEARED_AT)) {
      gateTag.element.firstElementChild!.textContent = cleared ? "Zugang freigegeben" : "Zugang gesperrt";
      gateTag.element.lastElementChild!.textContent = cleared ? "Gesicherter Arbeitsbereich" : "Warten auf Freigabe";
      gateTag.element.style.setProperty("--tag", cleared ? "#98ecc0" : "#ffc783");
      gateLight.color.set(cleared ? "#70e0a6" : "#f5b676");
      gateLight.emissive.copy(gateLight.color);
    }
    borders.visible = layers.zones; flow.visible = layers.flow; labels.visible = layers.labels; roads.visible = layers.roads;
    const phase = phaseAt(minute);
    if (phase !== lastPhase) {
      lastPhase = phase;
      for (const { zone, tag } of zoneSigns) {
        const status = tag.element.querySelector("small");
        if (status) { status.textContent = zone.status[phase]; status.title = zone.status[phase]; }
      }
    }
    if (minute !== lastMinute) {
      lastMinute = minute;
      aid.visible = minute >= 12; blankets.visible = minute >= 4;
      floodlights.visible = minute >= BHP_OPEN;
      tents.forEach(group => { group.visible = minute >= BHP_OPEN; });
      for (const entry of units) {
        const { unit, group, unitLabel, modelDetails, arrival, exit, reposition } = entry;
        const leave = unit.leaves ?? Infinity;
        const parked = unit.at + ARRIVAL_DURATION;
        const landed = minute >= parked;
        const leaving = minute >= leave;
        group.visible = minute >= unit.at && minute < leave + EXIT_DURATION;
        unitLabel.visible = group.visible;
        if (!group.visible) continue;
        const movingBay = reposition && minute >= FIRST_RTW_MOVES && minute < FIRST_RTW_REPOSITION_END;
        const inBay = !!unit.bay && (reposition ? minute >= FIRST_RTW_REPOSITION_END : landed);
        const bayProgress = ease((minute - FIRST_RTW_MOVES) / (FIRST_RTW_REPOSITION_END - FIRST_RTW_MOVES));
        const approach = ease((minute - unit.at) / ARRIVAL_DURATION);
        const exitProgress = ease((minute - leave) / EXIT_DURATION);
        const pose = leaving ? exit(exitProgress) : inBay ? { point: v(unit.bay!), direction: new T.Vector3(1, 0, 1).normalize() } : movingBay ? reposition(bayProgress) : arrival(approach);
        const altitude = unit.kind === "air" ? leaving ? 32 * ease((minute - leave) / 2.45) : 26 * (1 - approach) : 0;
        group.position.copy(pose.point); group.position.y = .22 + altitude;
        const angle = -Math.atan2(pose.direction.z, pose.direction.x);
        const tilt = movingBay ? bayProgress : approach;
        group.rotation.y = inBay && !leaving ? FISHBONE_YAW : landed && !leaving && !movingBay ? (unit.id === FIRST_RTW ? Math.PI / 2 : 0) : !leaving && unit.bay && (movingBay || !reposition) ? turn(angle, FISHBONE_YAW, ease((tilt - .76) / .16)) : angle;
        unitLabel.position.set(group.position.x, group.position.y + (unit.kind === "air" ? 6.2 : 4.7), group.position.z);
        const status = unitAction(unit, minute).name;
        if (entry.lastStatus !== status) { entry.lastStatus = status; entry.status.textContent = `${unit.call} · ${status}`; }
        if (modelDetails) {
          applyDoor(modelDetails.crewDoors, Math.max(wave(minute - parked, 2.2), reposition ? wave(minute - FIRST_RTW_MOVES + 2, 2) : 0));
          const loading = wave(minute - (leave - 2.8), 2.8, .45);
          applyDoor(modelDetails.doors, Math.max(loading, unit.kind === "air" ? wave(minute - parked, 2.2) : 0));
        }
        if (modelDetails && !reduced) {
          const progress = leaving ? exitProgress : movingBay ? bayProgress : approach;
          for (const wheel of modelDetails.wheels) wheel.rotation.z = -(progress * (leaving ? 14 : 35));
          const road = leaving ? exit : movingBay ? reposition : arrival;
          const next = road(progress + .035).direction, previous = road(progress - .035).direction;
          const steer = !leaving && landed && !movingBay ? 0 : Math.atan2(previous.z * next.x - previous.x * next.z, previous.dot(next));
          for (const axle of modelDetails.steering) axle.rotation.y = Math.max(-.52, Math.min(.52, steer));
        }
      }
      arrows.forEach((item, index) => {
        placeArrow(item, getPath((index / arrows.length + (reduced ? 0 : minute / 45)) % 1));
        item.visible = minute >= 14;
      });
      patientMarkers.forEach(({ patient, group, figure, bed, groundPatient, triageBadge, tag, transport, rescue, transfer, stage }) => {
        group.visible = minute < patient.departure;
        if (!group.visible) return;
        const leg = minute < patient.release ? [rescue, patient.release - 3, patient.release] as const : minute < patient.treatment ? [transfer, patient.treatment - 4, patient.treatment] as const : [stage, patient.staging - 5, patient.staging] as const;
        const progress = ease((minute - leg[1]) / (leg[2] - leg[1]));
        const pose = leg[0](progress);
        group.position.copy(pose.point); group.position.y = .3;
        group.rotation.y = Math.atan2(pose.direction.x, pose.direction.z);
        const marked = minute >= patient.triage;
        triageBadge.visible = marked;
        if (groundPatient && bed) {
          const lifted = ease((minute - 29.5) / 2.5);
          groundPatient.root.visible = lifted < .72;
          groundPatient.root.position.y = .13 + lifted * .85;
          bed.visible = lifted > .35;
          bed.position.y = -(1 - lifted) * .65;
          triageBadge.position.y = .27 + lifted * .85;
        }
        if (transport && minute >= patient.departure - 2.35) {
          const p = ease((minute - (patient.departure - 2.35)) / 1.95);
          loadingPoint.set(transport.unit.kind === "air" ? -.15 : -1.18, .27, 0).applyAxisAngle(up, transport.group.rotation.y).add(transport.group.position);
          group.position.lerp(loadingPoint, p);
          group.rotation.y = transport.group.rotation.y + (transport.unit.kind === "air" ? 0 : Math.PI / 2);
          group.visible = p < .98;
        }
        if (figure) figure.pose(minute * 8, reduced ? 0 : progress > 0 && progress < 1 ? 1 : 0, minute >= patient.treatment && minute < patient.staging - 5 ? .75 : 0, false);
        const title = marked ? `${patient.id} · SK ${patient.category}` : patient.id;
        tag.element.style.setProperty("--tag", marked ? CATEGORY[patient.category].color : "#c2ccd1");
        if (tag.element.textContent !== title) tag.element.firstElementChild!.textContent = title;
      });
      for (const { unit, group, crew } of units) {
        const parked = unit.at + ARRIVAL_DURATION;
        const leave = unit.leaves ?? Infinity;
        const assigned = patientMarkers.find(item => item.transport?.unit.id === unit.id);
        const rescue = unit.zone === "incident" || unit.zone === "collection" ? patientMarkers.find((item, index) => index % 3 === (unit.id === "hlf" ? 0 : unit.id === "rw" ? 1 : 2) && (unit.zone === "incident" ? minute >= item.patient.release - 3 && minute < item.patient.release : minute >= item.patient.treatment - 4 && minute < item.patient.treatment)) : undefined;
        const assessment = unit.id === FIRST_RTW && minute < FIRST_RTW_MOVES - 2 ? firstRtwAssessment(minute) : undefined;
        const firstRescue = unit.id === FIRST_RTW && minute >= 27.3 && minute < 38 ? assigned : undefined;
        const firstWalk = unit.id === FIRST_RTW && minute >= firstPath[0].from && minute < FIRST_RTW_MOVES - 2
          ? firstPath.findLast(leg => minute >= leg.from) : undefined;
        for (const member of crew) {
          const elapsed = minute - parked - member.index * .42;
          const repositioning = unit.id === FIRST_RTW && minute >= FIRST_RTW_MOVES && minute < FIRST_RTW_REPOSITION_END;
          member.root.visible = group.visible && elapsed >= .09 && minute < leave && !repositioning;
          if (!member.root.visible) continue;
          const side = unit.kind === "air" ? 1 : member.index === 0 ? 1 : -1;
          const boarding = unit.id === FIRST_RTW && minute >= FIRST_RTW_MOVES - 2 && minute < FIRST_RTW_MOVES ? 1 - clamp((minute - FIRST_RTW_MOVES + 2) / 2) : null;
          const step = boarding ?? ease(elapsed / 1.65);
          const patient = assigned && minute >= leave - 7 && assigned.group.visible ? assigned : firstRescue ?? (unit.id === FIRST_RTW ? undefined : rescue);
          const offset = new T.Vector3(unit.kind === "air" ? -.4 : 1.45, .05 + (1 - step) * .55, side * (1.3 + step * 2 + member.index * .5));
          member.root.position.copy(offset).applyAxisAngle(up, group.rotation.y).add(group.position);
          member.root.rotation.y = group.rotation.y + side * .7;
          if (firstWalk && !firstRescue) {
            const advance = ease((minute - firstWalk.from - member.index * .15) / (firstWalk.to - firstWalk.from));
            const sample = firstWalk.path(advance);
            const blend = firstWalk === firstPath[0] ? ease((minute - firstWalk.from) / .55) : 1;
            member.root.position.lerp(sample.point.add(new T.Vector3(0, .3, member.index * .82)), blend);
            member.root.rotation.y = Math.atan2(sample.direction.x, sample.direction.z);
          }
          if (patient) {
            const shift = new T.Vector3(member.index ? -.32 : .32, 0, patient.figure ? -.55 : member.index ? 1.42 : -1.42).applyAxisAngle(up, patient.group.rotation.y);
            const entry = firstRescue ? 1 : assigned === patient ? ease((minute - (leave - 7)) / 1.6) : 1;
            member.root.position.lerp(shift.add(patient.group.position), entry);
            member.root.rotation.y = patient.group.rotation.y + (member.index ? Math.PI : 0);
          }
          const evaluating = !!assessment || !!firstRescue && (minute < 32 || minute >= 35);
          const moving = !!firstWalk && minute < firstWalk.to || step < 1 || !!patient && !evaluating;
          member.pose(minute * 8 + member.index, reduced ? 0 : moving && !evaluating ? .9 : 0, evaluating || patient && minute >= leave - 2.8 ? .75 : step < 1 ? .35 : 0, !!patient && !patient.figure && (!firstRescue || minute >= 29.5 && minute < 35));
        }
      }
    }
    smoke.forEach((sprite, i) => {
      const age = (i / smoke.length + (reduced ? 0 : now / 12200)) % 1;
      const drift = Math.sin(i * 2.39) * age;
      sprite.position.set(-107 + 9 * age + drift * 3, 3.5 + 15 * age, 2.1 - 9 * age + drift * 4);
      sprite.scale.set(2.45 + 10 * age, 2 + 8.5 * age, 1);
      sprite.material.opacity = (.29 * Math.sin(age * Math.PI) + .09 * (1 - age)) * clamp((64 - minute) / 26);
    });
    const nearby: { group: T.Group; entry: Lamps[number] }[] = [];
    for (const { group, unit, modelDetails } of units) {
      if (!modelDetails || !group.visible) continue;
      updateLamps(modelDetails.beacons, now, layers.lights, reduced, true);
      if (modelDetails.rotor && modelDetails.tail) {
        const parked = unit.at + ARRIVAL_DURATION, leave = unit.leaves ?? Infinity;
        const speed = minute <= parked ? .96 : Math.max(.06, 1 - ease((minute - parked) / 3), ease((minute - leave + 2.7) / 2.7));
        modelDetails.rotor.rotation.y = reduced ? .2 : (modelDetails.rotor.rotation.y + speed * 20 * delta) % (2 * Math.PI);
        modelDetails.tail.rotation.z = reduced ? -.2 : (modelDetails.tail.rotation.z + speed * 32 * delta) % (2 * Math.PI);
        if (modelDetails.disk) { modelDetails.disk.visible = !reduced; modelDetails.disk.material.opacity = ease((speed - .52) / .35) * .14; }
      }
      if (modelDetails.amber) for (const [index, light] of modelDetails.amber.entries()) {
        light.emissiveIntensity = layers.lights === "off" ? 0 : reduced || layers.lights === "soft" ? .75 : Math.floor(now / 116) % 7 === index ? 2.8 : .18;
      }
      if (unit.kind !== "air") nearby.push({ group, entry: modelDetails.beacons[2] });
    }
    for (const { model } of wrecks) updateLamps(model.beacons, now + 530, layers.lights, reduced, minute < 58);
    nearby.sort((a, b) => a.group.position.distanceToSquared(controls.target) - b.group.position.distanceToSquared(controls.target));
    for (const [index, light] of streetLights.entries()) {
      const vehicle = nearby[index];
      light.intensity = vehicle ? vehicle.entry.lamp.intensity : 0;
      if (vehicle) {
        light.position.copy(vehicle.entry.lamp.position).applyAxisAngle(T.Object3D.DEFAULT_UP, vehicle.group.rotation.y).add(vehicle.group.position);
      }
    }
    const first = ride?.type === "first" ? units.find(item => item.unit.id === FIRST_RTW) : undefined;
    const firstOnFoot = first && minute >= first.unit.at + ARRIVAL_DURATION + .2 && (minute < FIRST_RTW_MOVES || minute >= FIRST_RTW_REPOSITION_END && minute < (first.unit.leaves ?? Infinity) - .35);
    const followed = first ? (firstOnFoot && first.crew[0]?.root.visible ? first.crew[0].root : first.group) : ride?.type === "vehicle" ? units.find(item => item.unit.id === ride.id)?.group :
      ride?.type === "crew" ? units.find(item => item.unit.id === ride.id)?.crew[0]?.root :
      ride?.type === "patient" ? patientMarkers.find(item => item.patient.id === ride.id)?.group : undefined;
    const tracking = !!followed?.visible;
    controls.enabled = !tracking;
    if (focus !== previousFocus) { orient(view, now, previousFocus === -1); previousFocus = focus; }
    if (flying) {
      const t = clamp((now - focusMs) / 720), smooth = t * t * (3 - 2 * t);
      camera.position.lerpVectors(from, destination, smooth); controls.target.lerpVectors(fromTarget, target, smooth);
      if (t === 1) flying = false;
    }
    if (ride && followed?.visible) {
      flying = false;
      const behindVehicle = ride.type === "vehicle" || ride.type === "first" && !firstOnFoot;
      chase.set(behindVehicle ? -11 : 4, behindVehicle ? 6.3 : 3.1, behindVehicle ? 4.6 : -6.5);
      chase.applyAxisAngle(up, followed.rotation.y).add(followed.position);
      aim.copy(followed.position); aim.y += 1.2;
      camera.position.lerp(chase, reduced ? 1 : response(7.5, delta)); controls.target.lerp(aim, reduced ? 1 : response(9.2, delta));
    }
    controls.update();
    overlay.domElement.classList.toggle("is-distant", camera.position.distanceToSquared(controls.target) > 61 ** 2);
    if (Math.abs(shadowMinute - minute) >= .5 || shadowMinute < 0) { renderer.shadowMap.needsUpdate = true; shadowMinute = minute; }
    renderer.render(scene, camera); overlay.render(scene, camera);
  }
  animation = requestAnimationFrame(render);
  return () => {
    cancelAnimationFrame(animation); observer.disconnect(); visibility.disconnect(); controls.dispose();
    renderer.domElement.removeEventListener("webglcontextlost", unavailable);
    renderer.domElement.removeEventListener("pointerdown", start);
    renderer.domElement.removeEventListener("pointercancel", reset);
    renderer.domElement.removeEventListener("pointerup", pick);
    const geometry = new Set<T.BufferGeometry>(), textures = new Set<T.Material>();
    scene.traverse(object => {
      if (object instanceof T.Mesh) { geometry.add(object.geometry); const meshMaterials = Array.isArray(object.material) ? object.material : [object.material]; meshMaterials.forEach(item => textures.add(item)); }
      if (object instanceof T.Sprite) textures.add(object.material);
    });
    grid.geometry.dispose(); (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach(item => item.dispose());
    geometry.forEach(item => item.dispose()); textures.forEach(item => item.dispose()); asphalt.dispose(); grass.dispose(); sky.dispose(); soft.dispose(); decal.dispose(); sun.shadow.dispose(); renderer.dispose();
    renderer.domElement.remove(); overlay.domElement.remove();
  };
}
