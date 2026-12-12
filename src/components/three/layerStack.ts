/**
 * "How a site gets built" in 3D: four thin sheets stacked like layers of a web page.
 * Bottom to top they are the four process steps: sketch, design, code, live site.
 * As the reader scrolls the process section the sheets lift apart and each reached
 * step gets an amber edge, matching the amber rule in the step list.
 *
 * Plain three.js (no React renderer) and render-on-demand: a frame is drawn only while
 * something is still easing, so an idle page costs nothing.
 */
import {
  Color,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Shape,
  CanvasTexture,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";

export interface LayerStackHandle {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  refreshTheme(): void;
  resize(): void;
  dispose(): void;
}

interface Palette {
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

const W = 3.2; // sheet width in world units
const D = 2.0; // sheet depth
const T = 0.045; // sheet thickness
const STEPS = 4;
const TEX_W = 1024;
const TEX_H = 640;

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const dark = document.documentElement.classList.contains("dark");
  return {
    paper: v("--card") || "#ffffff",
    ink: v("--foreground") || "#1f1b16",
    muted: v("--muted-foreground") || "#5e554a",
    faint: dark ? "#3a3631" : "#e6e1d8",
    line: dark ? "#4a453f" : "#d8d2c8",
    accent: v("--accent") || "#f2b300",
    positive: v("--positive") || "#1f8a4c",
    edge: dark ? "#2e2b27" : "#e9e5de",
    shadow: dark ? "rgba(0,0,0,0.55)" : "rgba(60,45,20,0.18)",
  };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Draws the face of one step. Kept abstract: shapes, not words, so it reads at any size. */
function drawStep(ctx: CanvasRenderingContext2D, step: number, c: Palette) {
  ctx.clearRect(0, 0, TEX_W, TEX_H);
  ctx.fillStyle = c.paper;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Step number, top left, like the list beside it
  ctx.fillStyle = c.muted;
  ctx.font = "500 34px 'Geist Mono Variable', ui-monospace, monospace";
  ctx.fillText(String(step + 1).padStart(2, "0"), 56, 84);

  const pad = 56;
  const top = 130;
  const innerW = TEX_W - pad * 2;

  if (step === 0) {
    // Sketch: dashed wireframe boxes
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 12]);
    roundRect(ctx, pad, top, innerW * 0.58, 70, 10); ctx.stroke();
    roundRect(ctx, pad, top + 100, innerW * 0.4, 36, 8); ctx.stroke();
    roundRect(ctx, pad + innerW * 0.66, top, innerW * 0.34, 236, 14); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, pad + i * (innerW / 3) + (i ? 10 : 0), top + 290, innerW / 3 - 20, 150, 14);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  } else if (step === 1) {
    // Design: solid layout blocks
    ctx.fillStyle = c.ink;
    roundRect(ctx, pad, top, innerW * 0.55, 34, 8); ctx.fill();
    roundRect(ctx, pad, top + 50, innerW * 0.42, 34, 8); ctx.fill();
    ctx.fillStyle = c.faint;
    roundRect(ctx, pad, top + 112, innerW * 0.5, 18, 6); ctx.fill();
    roundRect(ctx, pad, top + 142, innerW * 0.44, 18, 6); ctx.fill();
    roundRect(ctx, pad + innerW * 0.66, top, innerW * 0.34, 236, 18); ctx.fill();
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, pad + i * (innerW / 3) + (i ? 10 : 0), top + 290, innerW / 3 - 20, 150, 18);
      ctx.fill();
    }
    ctx.fillStyle = c.muted;
    roundRect(ctx, pad, top + 190, 150, 44, 10); ctx.fill();
  } else if (step === 2) {
    // Code: indented lines, a few in amber
    const rows = [
      [0, 0.34, "m"], [1, 0.52, "a"], [2, 0.4, "m"], [2, 0.62, "m"], [1, 0.3, "a"],
      [2, 0.48, "m"], [3, 0.36, "m"], [3, 0.55, "a"], [2, 0.28, "m"], [1, 0.22, "m"], [0, 0.18, "m"],
    ] as const;
    rows.forEach(([indent, len, kind], i) => {
      ctx.fillStyle = kind === "a" ? c.accent : c.line;
      roundRect(ctx, pad + indent * 48, top + i * 40, innerW * len, 18, 9);
      ctx.fill();
    });
  } else {
    // Live: the finished page, with the amber call to action and the green status dot
    ctx.fillStyle = c.ink;
    roundRect(ctx, pad, top, innerW * 0.55, 38, 8); ctx.fill();
    roundRect(ctx, pad, top + 54, innerW * 0.4, 38, 8); ctx.fill();
    ctx.fillStyle = c.line;
    roundRect(ctx, pad, top + 118, innerW * 0.5, 16, 6); ctx.fill();
    roundRect(ctx, pad, top + 146, innerW * 0.46, 16, 6); ctx.fill();
    ctx.fillStyle = c.accent;
    roundRect(ctx, pad, top + 190, 170, 48, 10); ctx.fill();
    // photo block
    const g = ctx.createLinearGradient(0, top, 0, top + 236);
    g.addColorStop(0, c.faint);
    g.addColorStop(1, c.line);
    ctx.fillStyle = g;
    roundRect(ctx, pad + innerW * 0.66, top, innerW * 0.34, 236, 18); ctx.fill();
    ctx.fillStyle = c.paper;
    roundRect(ctx, pad + innerW * 0.66 + 16, top + 192, 150, 30, 8); ctx.fill();
    ctx.fillStyle = c.positive;
    ctx.beginPath(); ctx.arc(pad + innerW * 0.66 + 34, top + 207, 7, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = c.faint;
      roundRect(ctx, pad + i * (innerW / 3) + (i ? 10 : 0), top + 290, innerW / 3 - 20, 150, 18);
      ctx.fill();
    }
  }
}

function drawShadow(ctx: CanvasRenderingContext2D, c: Palette) {
  const s = ctx.canvas.width;
  ctx.clearRect(0, 0, s, s);
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, c.shadow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
}

function sheetGeometry() {
  const r = 0.12;
  const s = new Shape();
  const x = -W / 2, y = -D / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + W - r, y);
  s.quadraticCurveTo(x + W, y, x + W, y + r);
  s.lineTo(x + W, y + D - r);
  s.quadraticCurveTo(x + W, y + D, x + W - r, y + D);
  s.lineTo(x + r, y + D);
  s.quadraticCurveTo(x, y + D, x, y + D - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 6 });
  // Map the faces' shape coordinates to 0..1 so the canvas texture fills the sheet.
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x) / W, (pos.getY(i) - y) / D);
  uv.needsUpdate = true;
  geo.rotateX(-Math.PI / 2); // lie flat, face up
  return geo;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function mountLayerStack(canvas: HTMLCanvasElement, opts: { still: boolean }): LayerStackHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(4.6, 6.6, 6.6);
  camera.lookAt(0, 0.95, 0);

  scene.add(new HemisphereLight(0xffffff, 0xd8cfc0, 2.2));
  const sun = new DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 8, 4);
  scene.add(sun);

  const stack = new Group();
  scene.add(stack);

  const geo = sheetGeometry();
  let palette = readPalette();

  const sheets = Array.from({ length: STEPS }, (_, i) => {
    const c = document.createElement("canvas");
    c.width = TEX_W;
    c.height = TEX_H;
    const ctx = c.getContext("2d")!;
    drawStep(ctx, i, palette);
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const face = new MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0 });
    const side = new MeshStandardMaterial({ color: new Color(palette.edge), roughness: 0.8 });
    const mesh = new Mesh(geo, [face, side]);
    stack.add(mesh);
    return { mesh, ctx, tex, face, side, lit: 0 };
  });

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 256;
  const shadowCtx = shadowCanvas.getContext("2d")!;
  drawShadow(shadowCtx, palette);
  const shadowTex = new CanvasTexture(shadowCanvas);
  const shadowMat = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadow = new Mesh(new PlaneGeometry(W * 1.9, D * 2.2), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  scene.add(shadow);

  // Targets and eased values
  let progress = opts.still ? 1 : 0;
  let shown = progress;
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let raf = 0;
  let disposed = false;

  const edgeColor = new Color();
  const accentColor = new Color(palette.accent);
  const baseEdge = new Color(palette.edge);

  function layout() {
    const p = ease(shown);
    const gap = 0.14 + 0.56 * p;
    sheets.forEach((s, i) => {
      s.mesh.position.y = i * gap;
      // the step is "reached" once progress passes its quarter
      const reached = Math.min(1, Math.max(0, shown * STEPS - i));
      edgeColor.copy(baseEdge).lerp(accentColor, reached);
      s.side.color.copy(edgeColor);
    });
    stack.rotation.y = -0.18 + tilt.x * 0.22 + p * 0.1;
    stack.rotation.x = tilt.y * 0.08;
    shadow.scale.setScalar(1 - p * 0.12);
    shadowMat.opacity = 1 - p * 0.35;
  }

  function frame() {
    raf = 0;
    if (disposed) return;
    const k = 0.12;
    shown += (progress - shown) * k;
    tilt.x += (pointer.x - tilt.x) * 0.08;
    tilt.y += (pointer.y - tilt.y) * 0.08;
    layout();
    renderer.render(scene, camera);
    const moving =
      Math.abs(progress - shown) > 0.0005 || Math.abs(pointer.x - tilt.x) > 0.0005 || Math.abs(pointer.y - tilt.y) > 0.0005;
    if (moving) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole stack in frame on narrow screens
    camera.zoom = 1.18 * Math.min(1, w / h / 1.35);
    camera.updateProjectionMatrix();
    if (opts.still) { shown = progress; layout(); renderer.render(scene, camera); } else kick();
  }

  function refreshTheme() {
    palette = readPalette();
    accentColor.set(palette.accent);
    baseEdge.set(palette.edge);
    sheets.forEach((s, i) => {
      drawStep(s.ctx, i, palette);
      s.tex.needsUpdate = true;
    });
    drawShadow(shadowCtx, palette);
    shadowTex.needsUpdate = true;
    layout();
    renderer.render(scene, camera);
  }

  // Redraw once the mono font for the step numbers has loaded
  document.fonts?.ready.then(() => !disposed && refreshTheme());

  resize();

  return {
    setProgress(p) {
      if (opts.still) return;
      progress = Math.min(1, Math.max(0, p));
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
      sheets.forEach((s) => {
        s.tex.dispose();
        s.face.dispose();
        s.side.dispose();
      });
      geo.dispose();
      shadow.geometry.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
      renderer.dispose();
    },
  };
}
