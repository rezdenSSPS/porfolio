/**
 * The project gallery: finished projects as thin rounded panels in a curved row.
 * Drag or swipe sideways to flip through them, click a side panel to bring it to the
 * front, click the front one to open the project. Vertical swipes still scroll the page.
 *
 * Render-on-demand like the other scenes: frames are drawn only while something moves.
 */
import {
  Color,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  Shape,
  SRGBColorSpace,
  CanvasTexture,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";

export interface GalleryItem {
  title: string;
  image: string | null;
}

export interface GalleryHandle {
  goTo(index: number): void;
  resize(): void;
  refreshTheme(): void;
  dispose(): void;
}

interface Options {
  items: GalleryItem[];
  start: number;
  still: boolean;
  onActive(index: number): void;
  onSelect(index: number): void;
}

const W = 3.2;
const H = 2; // 16:10, same as the card images
const DEPTH = 0.05;

function palette() {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
  const dark = document.documentElement.classList.contains("dark");
  return {
    card: v("--secondary", "#efebe4"),
    ink: v("--subtle-foreground", "#8a8173"),
    edge: dark ? "#3a3631" : "#dcd6cc",
    shadow: dark ? "rgba(0,0,0,0.6)" : "rgba(60,45,20,0.2)",
    bg: v("--background", "#f6f5f2"),
  };
}

function roundedRect(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Title card for a project without a screenshot (and while the screenshot loads). */
function drawTitle(c: HTMLCanvasElement, title: string) {
  const p = palette();
  const ctx = c.getContext("2d")!;
  const w = c.width, h = c.height;
  ctx.fillStyle = p.card;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = p.ink;
  ctx.font = `500 ${Math.round(h * 0.085)}px "Geist Variable", Geist, system-ui, sans-serif`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(title.split(" - ")[0], w * 0.06, h * 0.88, w * 0.88);
}

function drawShadow(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d")!;
  const w = c.width;
  ctx.clearRect(0, 0, w, w);
  const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, palette().shadow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w);
}

/** Show the top of the image at the card's aspect ratio, like object-fit: cover; object-position: top. */
function cover(tex: Texture) {
  const img = tex.image as { width: number; height: number };
  const ia = img.width / img.height, ca = W / H;
  tex.repeat.set(1, 1);
  tex.offset.set(0, 0);
  if (ia > ca) {
    tex.repeat.x = ca / ia;
    tex.offset.x = (1 - tex.repeat.x) / 2;
  } else {
    tex.repeat.y = ia / ca;
    tex.offset.y = 1 - tex.repeat.y;
  }
  tex.needsUpdate = true;
}

export function mountGallery(canvas: HTMLCanvasElement, opts: Options): GalleryHandle {
  const { items } = opts;
  const n = items.length;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  const root = new Group();
  scene.add(root);

  // One geometry for every panel; UVs remapped so the face spans 0..1.
  const geo = new ExtrudeGeometry(roundedRect(W, H, 0.09), { depth: DEPTH, bevelEnabled: false, curveSegments: 8 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  uv.needsUpdate = true;
  geo.translate(0, 0, -DEPTH);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  drawShadow(shadowCanvas);
  const shadowTex = new CanvasTexture(shadowCanvas);
  const shadowGeo = new PlaneGeometry(W * 1.3, 0.9);
  const shadowMat = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

  const shadow = new Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -H / 2 - 0.06, 0.1);
  scene.add(shadow);

  const edgeMat = new MeshBasicMaterial({ color: new Color(palette().edge) });
  const loader = new TextureLoader();
  loader.setCrossOrigin("anonymous");

  const panels = items.map((item, i) => {
    const titleCanvas = document.createElement("canvas");
    titleCanvas.width = 800;
    titleCanvas.height = 500;
    drawTitle(titleCanvas, item.title);
    const titleTex = new CanvasTexture(titleCanvas);
    titleTex.colorSpace = SRGBColorSpace;
    const face = new MeshBasicMaterial({ map: titleTex, color: new Color(1, 1, 1) });
    const mesh = new Mesh(geo, [face, edgeMat]);
    mesh.userData.index = i;
    const g = new Group();
    g.add(mesh);
    root.add(g);
    const panel = { g, mesh, face, titleCanvas, titleTex, photo: null as Texture | null };
    if (item.image) {
      loader.load(
        item.image,
        (tex) => {
          if (disposed) return tex.dispose();
          tex.colorSpace = SRGBColorSpace;
          tex.anisotropy = aniso;
          cover(tex);
          panel.photo = tex;
          face.map = tex;
          face.needsUpdate = true;
          kick();
        },
        undefined,
        () => {}, // keep the title card
      );
    }
    return panel;
  });

  /* ---------- layout ---------- */

  let current = Math.max(0, Math.min(n - 1, opts.start));
  let target = current;
  let reported = Math.round(current);
  let spread = 1; // horizontal spacing, set from the aspect ratio
  const hover = { x: 0, y: 0, tx: 0, ty: 0 };

  function layout() {
    panels.forEach((p, i) => {
      const d = i - current;
      const near = Math.max(-1, Math.min(1, d));
      const far = d - near;
      const ad = Math.abs(d);
      p.g.position.set(near * W * 0.78 * spread + far * W * 0.32 * spread, 0, -Math.abs(near) * 1.5 - Math.abs(far) * 0.5);
      p.g.rotation.y = -near * 0.62;
      const front = Math.max(0, 1 - ad);
      p.mesh.rotation.x = hover.y * 0.12 * front;
      p.mesh.rotation.y = hover.x * 0.16 * front;
      const shade = 1 - Math.min(ad, 2.5) * 0.16;
      p.face.color.setScalar(shade);
      p.g.visible = ad < 3.5;
    });
  }

  function fit() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    // The front panel takes about 82% of the width on a phone and 46% on a wide screen.
    const share = w < 640 ? 0.78 : w < 1024 ? 0.56 : 0.48;
    spread = w < 640 ? 0.92 : 1;
    const vfov = (camera.fov * Math.PI) / 180;
    const viewW = W / share;
    const distW = viewW / (2 * Math.tan(vfov / 2) * aspect);
    const distH = (H * 1.3) / (2 * Math.tan(vfov / 2));
    const dist = Math.max(distW, distH);
    camera.position.set(0, 0.35, dist);
    camera.lookAt(0, -0.05, 0);
    camera.updateProjectionMatrix();
  }

  /* ---------- loop ---------- */

  let raf = 0;
  let disposed = false;
  let dragging = false;

  function frame() {
    raf = 0;
    if (disposed) return;
    const k = opts.still ? 1 : 0.14;
    current += (target - current) * k;
    hover.x += (hover.tx - hover.x) * 0.1;
    hover.y += (hover.ty - hover.y) * 0.1;
    const idx = Math.round(current);
    if (idx !== reported) {
      reported = idx;
      opts.onActive(idx);
    }
    layout();
    renderer.render(scene, camera);
    const moving =
      Math.abs(target - current) > 0.0005 || Math.abs(hover.tx - hover.x) > 0.001 || Math.abs(hover.ty - hover.y) > 0.001;
    if (moving || dragging) kick();
    else current = target;
  }
  function kick() {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */

  const ray = new Raycaster();
  const ndc = new Vector2();
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function pick(e: PointerEvent): number | null {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(panels.map((p) => p.mesh), false)[0];
    return hit ? (hit.object.userData.index as number) : null;
  }

  let downX = 0, downTarget = 0, moved = 0, lastX = 0, lastT = 0, vel = 0, pid = -1;
  const pxPerCard = () => canvas.clientWidth * 0.45;

  function onDown(e: PointerEvent) {
    if (e.button !== 0) return;
    pid = e.pointerId;
    downX = lastX = e.clientX;
    lastT = performance.now();
    downTarget = target;
    moved = 0;
    vel = 0;
  }
  function onMove(e: PointerEvent) {
    if (pid === e.pointerId) {
      const dx = e.clientX - downX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) {
        if (!dragging) {
          dragging = true;
          canvas.setPointerCapture(pid);
          canvas.style.cursor = "grabbing";
        }
        const now = performance.now();
        vel = (e.clientX - lastX) / Math.max(1, now - lastT);
        lastX = e.clientX;
        lastT = now;
        target = Math.max(-0.35, Math.min(n - 0.65, downTarget - dx / pxPerCard()));
        kick();
      }
      return;
    }
    if (!fine) return;
    const r = canvas.getBoundingClientRect();
    hover.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    hover.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    canvas.style.cursor = pick(e) !== null ? "pointer" : "grab";
    kick();
  }
  function onUp(e: PointerEvent) {
    if (pid !== e.pointerId) return;
    pid = -1;
    if (dragging) {
      dragging = false;
      canvas.style.cursor = "grab";
      const flick = Math.abs(vel) > 0.4 ? -Math.sign(vel) : 0;
      const base = Math.abs(target - downTarget) < 0.5 && flick ? Math.round(downTarget) + flick : Math.round(target);
      target = Math.max(0, Math.min(n - 1, base));
      kick();
      return;
    }
    const hit = pick(e);
    if (hit === null) return;
    if (hit === Math.round(target)) opts.onSelect(hit);
    else {
      target = hit;
      kick();
    }
  }
  function onCancel(e: PointerEvent) {
    if (pid !== e.pointerId) return;
    pid = -1;
    dragging = false;
    target = Math.max(0, Math.min(n - 1, Math.round(target)));
    kick();
  }
  function onLeave() {
    hover.tx = hover.ty = 0;
    kick();
  }

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.style.cursor = "grab";

  fit();
  layout();
  renderer.render(scene, camera);
  // Redraw title cards once the web font is in
  document.fonts?.ready.then(() => {
    if (disposed) return;
    panels.forEach((p, i) => {
      drawTitle(p.titleCanvas, items[i].title);
      p.titleTex.needsUpdate = true;
    });
    kick();
  });

  return {
    goTo(i) {
      target = Math.max(0, Math.min(n - 1, i));
      kick();
    },
    resize() {
      fit();
      kick();
    },
    refreshTheme() {
      edgeMat.color.set(palette().edge);
      drawShadow(shadowCanvas);
      shadowTex.needsUpdate = true;
      panels.forEach((p, i) => {
        drawTitle(p.titleCanvas, items[i].title);
        p.titleTex.needsUpdate = true;
      });
      kick();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointerleave", onLeave);
      panels.forEach((p) => {
        p.face.dispose();
        p.titleTex.dispose();
        p.photo?.dispose();
      });
      geo.dispose();
      edgeMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      renderer.dispose();
    },
  };
}
