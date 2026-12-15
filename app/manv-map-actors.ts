import * as T from "three";

type Colors = { jacket: string; pants: string; helmet?: string; pack?: boolean; reflective?: boolean };

export function createActorKit() {
  const boxGeo = new T.BoxGeometry(1, 1, 1);
  const rounded = new T.SphereGeometry(1, 8, 6);
  const materials = new Map<string, T.MeshStandardMaterial>();
  const part = (parent: T.Object3D, color: string, x: number, y: number, z: number, w: number, h: number, d: number, soft = false) => {
    let material = materials.get(color);
    if (!material) { material = new T.MeshStandardMaterial({ color, roughness: .8 }); materials.set(color, material); }
    const mesh = new T.Mesh(soft ? rounded : boxGeo, material);
    mesh.position.set(x, y, z); mesh.scale.set(w, h, d); parent.add(mesh);
    return mesh;
  };
  function person(colors: Colors) {
    const root = new T.Group();
    const torso = new T.Group(); root.add(torso);
    part(torso, colors.jacket, 0, 1.24, 0, .35, .50, .26);
    part(torso, "#dcb39c", 0, 1.64, .02, .112, .145, .105, true);
    part(torso, colors.helmet ?? "#4d3934", 0, 1.74, -.013, .133, .092, .127, true);
    if (colors.pack) {
      part(torso, "#667a7a", 0, 1.25, -.19, .13, .27, .12, true);
      part(torso, "#282f36", 0, 1.60, .12, .17, .092, .046);
    }
    const limbs = (arm: boolean) => [-1, 1].map(side => {
      const joint = new T.Group(); joint.position.set(side * (arm ? .24 : .095), arm ? 1.46 : .98, 0); torso.add(joint);
      const length = arm ? .32 : .45;
      part(joint, arm ? colors.jacket : colors.pants, 0, -length / 2, 0, arm ? .125 : .16, length, arm ? .135 : .17);
      const hinge = new T.Group(); hinge.position.y = -length; joint.add(hinge);
      part(hinge, arm ? colors.jacket : colors.pants, 0, -length * .5, 0, arm ? .11 : .14, length, .13);
      part(hinge, arm ? "#dcb39c" : "#18222b", 0, -length, arm ? 0 : .055, .13, .086, arm ? .115 : .24);
      if (colors.reflective) part(hinge, "#e5f495", 0, -length * .68, 0, .147, .047, .158);
      return { joint, hinge };
    });
    const arms = limbs(true), legs = limbs(false);
    if (colors.reflective) part(torso, "#e8efa1", 0, 1.15, 0, .36, .053, .271);
    const pose = (pace: number, walking: number, crouch: number, carrying: boolean) => {
      torso.position.y = -crouch * .26 + Math.abs(Math.sin(pace)) * .045 * walking;
      torso.rotation.x = crouch * .27;
      legs.forEach(({ joint, hinge }, i) => {
        const swing = Math.sin(pace + i * Math.PI) * .58 * walking;
        joint.rotation.x = swing - crouch * .46;
        hinge.rotation.x = Math.max(0, -swing) * .9 + crouch * .92;
      });
      arms.forEach(({ joint, hinge }, i) => {
        joint.rotation.x = carrying ? -1.02 - crouch * .3 : Math.sin(pace + (1 - i) * Math.PI) * .39 * walking - crouch * .4;
        hinge.rotation.x = carrying ? -.24 : -.12;
      });
    };
    return { root, pose };
  }
  function stretcher(color: string) {
    const group = new T.Group();
    part(group, "#b6c1ca", 0, .76, 0, .80, .115, 2.11);
    part(group, "#272f3a", 0, .84, 0, .69, .12, 1.96);
    for (const x of [-.32, .32]) for (const z of [-.67, .67]) {
      part(group, "#99aab3", x, .45, z, .065, .60, .072).rotation.x = z > 0 ? .22 : -.22;
      part(group, "#293541", x, .13, z, .098, .12, .12, true);
    }
    part(group, "#bd9e87", 0, 1.02, .69, .135, .12, .139, true);
    part(group, "#84a5b6", 0, 1, -.02, .49, .19, 1.19);
    part(group, color, .24, 1.11, .38, .20, .035, .25);
    return group;
  }
  function badge(parent: T.Object3D, color: string) {
    return part(parent, color, 0, 1.34, .15, .16, .15, .035);
  }
  return { person, stretcher, badge, dispose: () => { boxGeo.dispose(); rounded.dispose(); materials.forEach(item => item.dispose()); } };
}
