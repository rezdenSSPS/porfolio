import { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { LayerStackHandle } from "./three/layerStack";

gsap.registerPlugin(ScrollTrigger);

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The 3D layer stack next to the process steps. three.js is only downloaded when the
 * section comes near the viewport, the space is reserved up front so nothing jumps,
 * and with reduced motion it renders a single still frame.
 */
export function ProcessScene({ progressTarget }: { progressTarget: RefObject<HTMLElement | null> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<LayerStackHandle | null>(null);
  const latest = useRef(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Load and mount when near the viewport
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (!hasWebGL()) {
      setFailed(true);
      return;
    }
    let cancelled = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        import("./three/layerStack")
          .then(({ mountLayerStack }) => {
            if (cancelled || !canvas.current) return;
            handle.current = mountLayerStack(canvas.current, { still });
            handle.current.setProgress(latest.current);
            setReady(true);
          })
          .catch(() => setFailed(true));
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);

    const ro = new ResizeObserver(() => handle.current?.resize());
    ro.observe(el);

    // Follow the light/dark toggle
    const mo = new MutationObserver(() => handle.current?.refreshTheme());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelled = true;
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      handle.current?.dispose();
      handle.current = null;
    };
  }, []);

  // Scroll drives the separation, in step with the amber rules in the list
  useEffect(() => {
    if (!progressTarget.current) return;
    const st = ScrollTrigger.create({
      trigger: progressTarget.current,
      start: "top 85%",
      end: "bottom 55%",
      onUpdate: (self) => {
        latest.current = self.progress;
        handle.current?.setProgress(self.progress);
      },
    });
    return () => st.kill();
  }, [progressTarget]);

  // A gentle tilt toward the mouse, only on devices with a real pointer
  useEffect(() => {
    const el = wrap.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const section = el.closest("section") ?? el;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = ((e.clientY - r.top) / r.height) * 2 - 1;
      handle.current?.setPointer(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
    };
    const leave = () => handle.current?.setPointer(0, 0);
    section.addEventListener("pointermove", move as EventListener);
    section.addEventListener("pointerleave", leave);
    return () => {
      section.removeEventListener("pointermove", move as EventListener);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  if (failed) return null;

  return (
    <div ref={wrap} aria-hidden="true" className="relative h-72 w-full sm:h-80 lg:h-[24rem]">
      <canvas
        ref={canvas}
        // soft fade at the bottom so the contact shadow never ends on a hard edge
        style={{ maskImage: "linear-gradient(to bottom, #000 88%, transparent)" }}
        className={`h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
