/**
 * Small 3D scenes in one visual language: thin paper sheets with hairline shading and
 * amber edges, each telling one section's story as the reader scrolls past it.
 *
 *   process   four layers of a web page (sketch, design, code, live) lift apart
 *   projects  three finished sites fan out like a hand of cards
 *   services  a website, a phone and building blocks rise into place
 *   contact   an envelope opens and a letter slides out
 *
 * Plain three.js and render-on-demand: a frame is drawn only while something is easing,
 * so an idle page costs nothing.
 */
import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";

export type BaseVariant = "process" | "projects" | "services" | "contact";
export type PageVariant =
  | "svc-web" | "svc-app" | "svc-system"
  | "ind-remeslnici" | "ind-gastro" | "ind-e-shopy" | "ind-prezentacni-weby" | "ind-realitni-makleri"
  | "ind-autoservisy" | "ind-doprava-a-kuryri" | "ind-salony-krasy" | "ind-ubytovani";
export type SceneVariant = BaseVariant | PageVariant;

export interface SceneHandle {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  refreshTheme(): void;
  resize(): void;
  dispose(): void;
}

export interface Palette {
  paper: string;
  ink: string;
  muted: string;
  faint: string;
  line: string;
  accent: string;
  positive: string;
  edge: string;
  shadow: string;
}

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const dark = document.documentElement.classList.contains("dark");
  return {
    paper: v("--card") || "#ffffff",
    ink: v("--foreground") || "#1f1b16",
    muted: v("--muted-foreground") || "#5e554a",
    faint: dark ? "#3a3631" : "#ece7df",
    line: dark ? "#4a453f" : "#d8d2c8",
    accent: v("--accent") || "#f2b300",
    positive: v("--positive") || "#1f8a4c",
    edge: dark ? "#2e2b27" : "#e4dfd7",
    shadow: dark ? "rgba(0,0,0,0.55)" : "rgba(60,45,20,0.18)",
  };
}

/* ---------- drawing helpers ---------- */

export type Ctx = CanvasRenderingContext2D;
export const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};

/** A canvas-backed texture that can be redrawn when the theme changes. */
export class Face {
  canvas = document.createElement("canvas");
  ctx: Ctx;
  tex: CanvasTexture;
  draw: (c: Ctx, p: Palette, w: number, h: number) => void;
  constructor(w: number, h: number, draw: (c: Ctx, p: Palette, w: number, h: number) => void, aniso: number) {
    this.draw = draw;
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx = this.canvas.getContext("2d")!;
    this.tex = new CanvasTexture(this.canvas);
    this.tex.colorSpace = SRGBColorSpace;
    this.tex.anisotropy = aniso;
  }
  paint(p: Palette) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.draw(this.ctx, p, this.canvas.width, this.canvas.height);
    this.tex.needsUpdate = true;
  }
}

export const page = (c: Ctx, p: Palette, w: number, h: number) => {
  c.fillStyle = p.paper;
  c.fillRect(0, 0, w, h);
};

/** A finished web page, in a few layouts. */
export function drawSite(kind: "hero" | "listing" | "table" | "calendar") {
  return (c: Ctx, p: Palette, w: number, h: number) => {
    page(c, p, w, h);
    const pad = w * 0.055;
    const iw = w - pad * 2;
    rr(c, pad, pad, iw * 0.18, h * 0.035, 6, p.ink); // logo
    for (let i = 0; i < 3; i++) rr(c, w - pad - (i + 1) * iw * 0.09, pad, iw * 0.06, h * 0.03, 6, p.line);
    const top = pad + h * 0.1;
    if (kind === "hero") {
      rr(c, pad, top, iw * 0.55, h * 0.06, 8, p.ink);
      rr(c, pad, top + h * 0.085, iw * 0.42, h * 0.06, 8, p.ink);
      rr(c, pad, top + h * 0.19, iw * 0.5, h * 0.025, 6, p.line);
      rr(c, pad, top + h * 0.235, iw * 0.45, h * 0.025, 6, p.line);
      rr(c, pad, top + h * 0.3, iw * 0.17, h * 0.07, 10, p.accent);
      rr(c, pad + iw * 0.64, top, iw * 0.36, h * 0.4, 16, p.faint);
      for (let i = 0; i < 3; i++) rr(c, pad + i * (iw / 3) + (i ? 8 : 0), top + h * 0.48, iw / 3 - 16, h * 0.25, 16, p.faint);
    } else if (kind === "listing") {
      rr(c, pad, top, iw * 0.5, h * 0.06, 8, p.ink);
      rr(c, pad, top + h * 0.09, iw * 0.3, h * 0.025, 6, p.line);
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 3; i++) {
          const x = pad + i * (iw / 3) + (i ? 8 : 0), y = top + h * 0.18 + r * h * 0.33;
          rr(c, x, y, iw / 3 - 16, h * 0.2, 14, p.faint);
          rr(c, x, y + h * 0.22, iw * 0.2, h * 0.025, 6, p.ink);
          rr(c, x, y + h * 0.26, iw * 0.12, h * 0.025, 6, i === 1 && r === 0 ? p.accent : p.line);
        }
    } else if (kind === "table") {
      rr(c, pad, top, iw * 0.35, h * 0.06, 8, p.ink);
      rr(c, w - pad - iw * 0.16, top, iw * 0.16, h * 0.06, 10, p.accent);
      for (let r = 0; r < 7; r++) {
        const y = top + h * 0.13 + r * h * 0.095;
        rr(c, pad, y, iw, h * 0.075, 8, r % 2 ? p.paper : p.faint);
        rr(c, pad + iw * 0.03, y + h * 0.025, iw * 0.2, h * 0.025, 5, p.muted);
        rr(c, pad + iw * 0.4, y + h * 0.025, iw * 0.14, h * 0.025, 5, p.line);
        rr(c, pad + iw * 0.8, y + h * 0.02, iw * 0.12, h * 0.035, 8, r === 2 ? p.positive : p.line);
      }
    } else {
      rr(c, pad, top, iw * 0.4, h * 0.06, 8, p.ink);
      const cw = iw / 7, ch = h * 0.1;
      for (let r = 0; r < 5; r++)
        for (let i = 0; i < 7; i++) {
          const on = (r * 7 + i) % 5 === 1 || (r === 2 && i === 3);
          rr(c, pad + i * cw + 3, top + h * 0.12 + r * (ch + 6), cw - 6, ch, 8, on ? p.accent : p.faint);
        }
    }
  };
}

/** The four process layers. */
function drawStep(step: number) {
  return (c: Ctx, p: Palette, W: number, H: number) => {
    page(c, p, W, H);
    c.fillStyle = p.muted;
    c.font = "500 34px 'Geist Mono Variable', ui-monospace, monospace";
    c.fillText(String(step + 1).padStart(2, "0"), 56, 84);
    const pad = 56, top = 130, iw = W - pad * 2;
    const blocks = (fill: string) => {
      rr(c, pad + iw * 0.66, top, iw * 0.34, 236, 18, fill);
      for (let i = 0; i < 3; i++) rr(c, pad + i * (iw / 3) + (i ? 10 : 0), top + 290, iw / 3 - 20, 150, 18, fill);
    };
    if (step === 0) {
      c.strokeStyle = p.muted;
      c.lineWidth = 4;
      c.setLineDash([16, 12]);
      const box = (x: number, y: number, w: number, h: number) => { c.beginPath(); c.roundRect(x, y, w, h, 12); c.stroke(); };
      box(pad, top, iw * 0.58, 70);
      box(pad, top + 100, iw * 0.4, 36);
      box(pad + iw * 0.66, top, iw * 0.34, 236);
      for (let i = 0; i < 3; i++) box(pad + i * (iw / 3) + (i ? 10 : 0), top + 290, iw / 3 - 20, 150);
      c.setLineDash([]);
    } else if (step === 1) {
      rr(c, pad, top, iw * 0.55, 34, 8, p.ink);
      rr(c, pad, top + 50, iw * 0.42, 34, 8, p.ink);
      rr(c, pad, top + 112, iw * 0.5, 18, 6, p.faint);
      rr(c, pad, top + 142, iw * 0.44, 18, 6, p.faint);
      rr(c, pad, top + 190, 150, 44, 10, p.muted);
      blocks(p.faint);
    } else if (step === 2) {
      const rows = [[0, .34, 0], [1, .52, 1], [2, .4, 0], [2, .62, 0], [1, .3, 1], [2, .48, 0], [3, .36, 0], [3, .55, 1], [2, .28, 0], [1, .22, 0], [0, .18, 0]];
      rows.forEach(([ind, len, a], i) => rr(c, pad + ind * 48, top + i * 40, iw * len, 18, 9, a ? p.accent : p.line));
    } else {
      drawSite("hero")(c, p, W, H);
      c.fillStyle = p.muted;
      c.fillText("04", 56, 84);
    }
  };
}

export function drawPhone(c: Ctx, p: Palette, w: number, h: number) {
  c.fillStyle = p.ink;
  c.fillRect(0, 0, w, h);
  const s = w * 0.06;
  rr(c, s, s, w - 2 * s, h - 2 * s, w * 0.09, p.paper);
  const pad = w * 0.14, iw = w - pad * 2;
  rr(c, w / 2 - w * 0.12, s + h * 0.015, w * 0.24, h * 0.018, 20, p.ink);
  rr(c, pad, h * 0.1, iw * 0.6, h * 0.035, 8, p.ink);
  rr(c, pad, h * 0.16, iw, h * 0.2, 18, p.faint);
  for (let i = 0; i < 4; i++) {
    const y = h * 0.4 + i * h * 0.1;
    rr(c, pad, y, h * 0.07, h * 0.07, 14, i === 1 ? p.accent : p.faint);
    rr(c, pad + h * 0.09, y + h * 0.012, iw * 0.5, h * 0.02, 6, p.muted);
    rr(c, pad + h * 0.09, y + h * 0.042, iw * 0.32, h * 0.016, 6, p.line);
  }
  rr(c, pad, h * 0.84, iw, h * 0.06, 14, p.ink);
}

function drawLetter(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  const pad = w * 0.09, iw = w - pad * 2;
  rr(c, pad, h * 0.1, iw * 0.45, h * 0.05, 8, p.ink);
  for (let i = 0; i < 6; i++) rr(c, pad, h * 0.22 + i * h * 0.075, iw * (i === 5 ? 0.5 : 0.92 - (i % 2) * 0.12), h * 0.028, 6, p.line);
  rr(c, pad, h * 0.75, iw * 0.3, h * 0.08, 10, p.accent);
}

function drawEnvelope(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  c.strokeStyle = p.line;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, h); c.lineTo(w / 2, h * 0.45); c.lineTo(w, h);
  c.moveTo(0, 0); c.lineTo(w * 0.42, h * 0.5);
  c.moveTo(w, 0); c.lineTo(w * 0.58, h * 0.5);
  c.stroke();
}

function drawShadow(c: Ctx, p: Palette, w: number) {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, p.shadow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
}

/* ---------- geometry ---------- */

function roundedShape(w: number, d: number, r: number) {
  const s = new Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A thin rounded slab whose top face takes a 0..1 mapped texture. Lies flat, face up. */
export function slab(w: number, d: number, t: number, r: number) {
  const geo = new ExtrudeGeometry(roundedShape(w, d, r), { depth: t, bevelEnabled: false, curveSegments: 6 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + d / 2) / d);
  uv.needsUpdate = true;
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
/** progress of a sub-range [a, b] of p */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/* ---------- scene variants ---------- */

export interface Built {
  root: Group;
  camera: { pos: [number, number, number]; look: [number, number, number]; fov: number; zoom: number };
  layout(p: number, tilt: { x: number; y: number }): void;
  /** extra light from the camera side, for faces that stand upright */
  frontLight?: number;
  shadow?: { size: [number, number]; y: number };
}

export interface Kit {
  face(w: number, h: number, draw: (c: Ctx, p: Palette, w: number, h: number) => void): Face;
  faceMat(f: Face): MeshStandardMaterial;
  edgeMat(): MeshStandardMaterial;
  accentEdge(m: MeshStandardMaterial, amount: number): void;
  /** a solid in the ink colour (follows the theme) */
  inkMat(): MeshStandardMaterial;
  track<T extends BufferGeometry>(g: T): T;
}

function buildProcess(k: Kit): Built {
  const root = new Group();
  const geo = k.track(slab(3.2, 2.0, 0.045, 0.12));
  const sheets = [0, 1, 2, 3].map((i) => {
    const edge = k.edgeMat();
    const m = new Mesh(geo, [k.faceMat(k.face(1024, 640, drawStep(i))), edge]);
    root.add(m);
    return { m, edge };
  });
  return {
    root,
    camera: { pos: [4.6, 6.6, 6.6], look: [0, 0.75, 0], fov: 28, zoom: 1.18 },
    shadow: { size: [5.1, 3.6], y: -0.02 },
    layout(p, tilt) {
      const e = ease(p);
      const gap = 0.14 + 0.56 * e;
      sheets.forEach((s, i) => {
        s.m.position.y = i * gap;
        k.accentEdge(s.edge, clamp01(p * 4 - i));
      });
      root.rotation.y = -0.18 + tilt.x * 0.22 + e * 0.1;
      root.rotation.x = tilt.y * 0.08;
    },
  };
}

function buildProjects(k: Kit): Built {
  const root = new Group();
  const geo = k.track(slab(2.4, 1.6, 0.04, 0.1));
  geo.rotateX(Math.PI / 2); // stand upright, face toward the camera
  const kinds = ["listing", "table", "calendar"] as const;
  const cards = kinds.map((kind) => {
    const pivot = new Group();
    const edge = k.edgeMat();
    const m = new Mesh(geo, [k.faceMat(k.face(960, 640, drawSite(kind))), edge]);
    m.position.y = 0.8; // pivot at the bottom edge, like cards held in a hand
    pivot.add(m);
    root.add(pivot);
    return { pivot, edge };
  });
  return {
    root,
    camera: { pos: [0.6, 1.9, 7.2], look: [0, 0.42, 0], fov: 28, zoom: 1.05 },
    frontLight: 0.7,
    shadow: { size: [5.5, 2.4], y: -0.4 },
    layout(p, tilt) {
      const e = ease(p);
      cards.forEach((c, i) => {
        const o = i - 1; // -1, 0, 1
        c.pivot.rotation.z = -o * 0.32 * e;
        c.pivot.position.x = o * 0.55 * e;
        c.pivot.position.z = -Math.abs(o) * 0.25 - i * 0.06;
        c.pivot.rotation.y = o * 0.18 * e;
        k.accentEdge(c.edge, i === 1 ? e : 0);
      });
      root.rotation.y = tilt.x * 0.25;
      root.rotation.x = -0.06 + tilt.y * 0.06;
    },
  };
}

function buildServices(k: Kit): Built {
  const root = new Group();
  // the website: a wide sheet lying flat
  const webEdge = k.edgeMat();
  const web = new Mesh(k.track(slab(2.6, 1.7, 0.05, 0.1)), [k.faceMat(k.face(960, 640, drawSite("hero"))), webEdge]);
  // the phone: a thicker slab, upright
  const phoneGeo = k.track(slab(0.78, 1.6, 0.09, 0.14));
  phoneGeo.rotateX(Math.PI / 2);
  const phoneEdge = k.edgeMat();
  const phone = new Mesh(phoneGeo, [k.faceMat(k.face(400, 820, drawPhone)), phoneEdge]);
  // custom work: building blocks, one amber
  const cube = k.track(new BoxGeometry(0.42, 0.42, 0.42));
  const plain = k.edgeMat();
  const amber = k.edgeMat();
  const blocks = [
    [0, 0, 0], [0.44, 0, 0], [0, 0, 0.44], [0, 0.44, 0],
  ].map(([x, y, z], i) => {
    const m = new Mesh(cube, i === 3 ? amber : plain);
    m.userData.base = new Vector3(x, y + 0.21, z);
    return m;
  });
  const blockGroup = new Group();
  blocks.forEach((b) => blockGroup.add(b));
  web.position.set(-0.55, 0, 0.25);
  phone.position.set(1.25, 0.8, -0.35);
  blockGroup.position.set(1.15, 0, 0.75);
  root.add(web, phone, blockGroup);
  return {
    root,
    camera: { pos: [3.8, 4.4, 6.8], look: [0.3, 0.45, 0], fov: 28, zoom: 1.12 },
    frontLight: 0.6,
    shadow: { size: [6, 4], y: -0.02 },
    layout(p, tilt) {
      const a = ease(seg(p, 0, 0.55)), b = ease(seg(p, 0.2, 0.75)), c = ease(seg(p, 0.4, 1));
      web.position.y = -0.6 * (1 - a);
      web.rotation.y = 0.25 * (1 - a);
      k.accentEdge(webEdge, a);
      phone.position.y = 0.8 - 0.9 * (1 - b);
      phone.rotation.y = -0.35 - 0.4 * (1 - b);
      k.accentEdge(phoneEdge, b);
      blocks.forEach((m, i) => {
        const t = ease(seg(c, i * 0.15, 0.55 + i * 0.15));
        const base = m.userData.base as Vector3;
        m.position.set(base.x, base.y + 1.2 * (1 - t), base.z);
        m.scale.setScalar(0.6 + 0.4 * t);
      });
      k.accentEdge(amber, 1);
      root.rotation.y = -0.1 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildContact(k: Kit): Built {
  const root = new Group();
  const W = 2.6, D = 1.7;
  const env = new Mesh(k.track(slab(W, D, 0.06, 0.08)), [k.faceMat(k.face(780, 510, drawEnvelope)), k.edgeMat()]);
  root.add(env);
  // the flap: a triangle hinged on the far edge
  const tri = new Shape();
  tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, -D * 0.55); tri.lineTo(-W / 2, 0);
  const flapGeo = k.track(new ShapeGeometry(tri));
  flapGeo.rotateX(-Math.PI / 2);
  const flapMat = k.edgeMat();
  flapMat.side = DoubleSide;
  const flap = new Mesh(flapGeo, flapMat);
  const hinge = new Group();
  hinge.position.set(0, 0.062, -D / 2);
  hinge.add(flap);
  root.add(hinge);
  // the letter
  const letterEdge = k.edgeMat();
  const letter = new Mesh(k.track(slab(W * 0.86, D * 0.92, 0.02, 0.05)), [k.faceMat(k.face(780, 520, drawLetter)), letterEdge]);
  root.add(letter);
  return {
    root,
    camera: { pos: [3.6, 5.6, 6.4], look: [0, 0.55, -0.3], fov: 28, zoom: 1.1 },
    frontLight: 0.5,
    shadow: { size: [4.6, 3.4], y: -0.02 },
    layout(p, tilt) {
      const open = ease(seg(p, 0, 0.45));
      const out = ease(seg(p, 0.35, 1));
      // closed: the flap lies over the envelope; open: it swings up and back on its hinge
      hinge.rotation.x = -Math.PI * open;
      // rises out of the envelope and tilts up toward the reader
      letter.position.set(0, 0.05 + out * 0.55, -out * 0.6);
      letter.rotation.x = out * 0.7;
      k.accentEdge(letterEdge, out);
      root.rotation.y = -0.2 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

const builders: Partial<Record<SceneVariant, (k: Kit) => Built>> = {
  process: buildProcess,
  projects: buildProjects,
  services: buildServices,
  contact: buildContact,
};

/** More scenes (the service and industry pages) register here, so this file stays the shared kit. */
export function registerScenes(more: Partial<Record<SceneVariant, (k: Kit) => Built>>) {
  Object.assign(builders, more);
}

/* ---------- mount ---------- */

export function mountScene(canvas: HTMLCanvasElement, opts: { variant: SceneVariant; still: boolean }): SceneHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, 0xd8cfc0, 2.2));
  const sun = new DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 8, 4);
  scene.add(sun);

  let palette = readPalette();
  const faces: Face[] = [];
  const materials: Material[] = [];
  const geometries: BufferGeometry[] = [];
  const textures: Texture[] = [];
  const edges: { m: MeshStandardMaterial; amount: number }[] = [];
  const inks: MeshStandardMaterial[] = [];
  const accent = new Color(palette.accent);
  const base = new Color(palette.edge);

  const kit: Kit = {
    face(w, h, draw) {
      const f = new Face(w, h, draw, aniso);
      f.paint(palette);
      faces.push(f);
      textures.push(f.tex);
      return f;
    },
    faceMat(f) {
      const m = new MeshStandardMaterial({ map: f.tex, roughness: 0.92, metalness: 0 });
      materials.push(m);
      return m;
    },
    edgeMat() {
      const m = new MeshStandardMaterial({ color: base.clone(), roughness: 0.8 });
      materials.push(m);
      edges.push({ m, amount: 0 });
      return m;
    },
    accentEdge(m, amount) {
      const e = edges.find((x) => x.m === m);
      if (e) e.amount = amount;
      m.color.copy(base).lerp(accent, amount);
    },
    inkMat() {
      const m = new MeshStandardMaterial({ color: new Color(palette.ink), roughness: 0.7 });
      materials.push(m);
      inks.push(m);
      return m;
    },
    track(g) {
      geometries.push(g);
      return g;
    },
  };

  const build = builders[opts.variant] ?? buildServices;
  const built = build(kit);
  scene.add(built.root);

  let shadowFace: Face | null = null;
  if (built.shadow) {
    shadowFace = new Face(256, 256, (c, p, w) => drawShadow(c, p, w), 1);
    shadowFace.paint(palette);
    textures.push(shadowFace.tex);
    const mat = new MeshBasicMaterial({ map: shadowFace.tex, transparent: true, depthWrite: false });
    materials.push(mat);
    const g = new PlaneGeometry(...built.shadow.size);
    geometries.push(g);
    const shadow = new Mesh(g, mat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = built.shadow.y;
    scene.add(shadow);
  }

  if (built.frontLight) {
    const front = new DirectionalLight(0xffffff, built.frontLight);
    front.position.set(...built.camera.pos);
    scene.add(front);
  }

  const cam = built.camera;
  const camera = new PerspectiveCamera(cam.fov, 1, 0.1, 50);
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.look);

  let progress = opts.still ? 1 : 0;
  let shown = progress;
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let raf = 0;
  let disposed = false;

  const draw = () => {
    built.layout(shown, tilt);
    renderer.render(scene, camera);
  };

  function frame() {
    raf = 0;
    if (disposed) return;
    shown += (progress - shown) * 0.12;
    tilt.x += (pointer.x - tilt.x) * 0.08;
    tilt.y += (pointer.y - tilt.y) * 0.08;
    draw();
    if (Math.abs(progress - shown) > 0.0005 || Math.abs(pointer.x - tilt.x) > 0.0005 || Math.abs(pointer.y - tilt.y) > 0.0005)
      raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  };

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = cam.zoom * Math.min(1, w / h / 1.35);
    camera.updateProjectionMatrix();
    if (opts.still) draw();
    else kick();
  }

  function refreshTheme() {
    palette = readPalette();
    accent.set(palette.accent);
    base.set(palette.edge);
    faces.forEach((f) => f.paint(palette));
    shadowFace?.paint(palette);
    edges.forEach((e) => e.m.color.copy(base).lerp(accent, e.amount));
    inks.forEach((m) => m.color.set(palette.ink));
    draw();
  }

  document.fonts?.ready.then(() => !disposed && refreshTheme());
  resize();

  return {
    setProgress(p) {
      if (opts.still) return;
      progress = clamp01(p);
      kick();
    },
    setPointer(x, y) {
      if (opts.still) return;
      pointer.x = x;
      pointer.y = y;
      kick();
    },
    refreshTheme,
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      geometries.forEach((g) => g.dispose());
      scene.traverse((o: Object3D) => (o as Mesh).isMesh && (o as Mesh).dispose?.());
      renderer.dispose();
    },
  };
}
