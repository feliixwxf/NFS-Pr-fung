import * as T from "three";

export type LampMode = "off" | "soft" | "full";
export type Lamps = { lens: T.MeshStandardMaterial; lamp: T.PointLight; reflection: T.MeshBasicMaterial; color: string }[];

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas textures unavailable");
  draw(ctx);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function drfDecal() {
  return canvasTexture(256, ctx => {
    ctx.fillStyle = "#fff";
    ctx.font = "bold 86px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("DRF", 128, 128);
    ctx.font = "bold 26px system-ui";
    ctx.fillText("LUFTRETTUNG", 128, 166);
  });
}

export function asphaltTexture() {
  const size = 256;
  const texture = canvasTexture(size, ctx => {
    let seed = 13483;
    const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
    const pixels = ctx.createImageData(size, size);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const shade = Math.floor(89 + random() * 40 + (random() > .92 ? 30 : 0));
      pixels.data.set([shade - 2, shade, shade + 5, 255], i);
    }
    ctx.putImageData(pixels, 0, 0);
    ctx.fillStyle = "rgba(227,230,232,.16)";
    for (let i = 0; i < 440; i++) ctx.fillRect(random() * size, random() * size, 1 + random() * 2, 1);
  });
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(28, 2);
  texture.anisotropy = 4;
  return texture;
}

export function terrainTexture() {
  const size = 256;
  const tex = canvasTexture(size, ctx => {
    ctx.fillStyle = "#738470"; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1450; i++) {
      ctx.fillStyle = ["#88917a", "#60775f", "#728477", "#9d9a83"][i % 4];
      ctx.globalAlpha = .14 + (i % 7) * .045;
      ctx.fillRect((i * 73 + i * i * 11) % size, (i * 43 + i * i * 7) % size, 1 + i % 4, 1 + i % 3);
    }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(28, 16); tex.anisotropy = 4;
  return tex;
}

export function duskBackdrop() {
  return canvasTexture(256, ctx => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    for (const [stop, tint] of [[0, "#111e35"], [.48, "#2c4460"], [.83, "#55647a"], [1, "#9d7f78"]] as const) gradient.addColorStop(stop, tint);
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 256, 256);
    const afterglow = ctx.createRadialGradient(99, 254, 5, 99, 254, 144);
    afterglow.addColorStop(0, "rgba(251,170,113,.42)"); afterglow.addColorStop(1, "rgba(181,115,131,0)");
    ctx.fillStyle = afterglow; ctx.fillRect(0, 0, 256, 256);
  });
}

export function softParticleTexture() {
  return canvasTexture(64, ctx => {
    const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "rgba(255,255,255,.92)");
    fade.addColorStop(.4, "rgba(255,255,255,.54)");
    fade.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 64, 64);
  });
}

// Two brief pulses per 1.4 seconds. All vehicles share the same base rhythm.
function doublePulse(now: number) {
  const t = (now / 1000) % 1.4;
  return Math.max(0, 1 - Math.abs(t - .105) / .105, 1 - Math.abs(t - .37) / .105);
}

export function updateLamps(lamps: Lamps, now: number, mode: LampMode, reduced: boolean, enabled: boolean) {
  const pulse = !enabled || mode === "off" ? 0 : reduced || mode === "soft" ? .22 + .12 * (1 + Math.sin(now / 310)) / 2 : doublePulse(now);
  for (const { lens, lamp, reflection, color } of lamps) {
    lens.emissiveIntensity = pulse * (color === "#4780ff" ? 3.2 : 1.8);
    lamp.intensity = pulse * 69;
    reflection.opacity = pulse * .32;
  }
}
