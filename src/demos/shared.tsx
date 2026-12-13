/**
 * Frame shared by all demo sites: a thin bar that says it is a demo of a made-up business,
 * and a notice that replaces real form submits (nothing leaves the browser).
 */
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { NoticeCtx, type Notify } from "./hooks";

export function DemoShell({
  children,
  industry,
  business,
  backTo,
  inquiry,
}: {
  children: ReactNode;
  industry: string;
  business: string;
  backTo: string;
  inquiry: string;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const notify = useCallback<Notify>((what) => setNotice(what), []);

  useEffect(() => {
    if (!notice) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNotice(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [notice]);

  return (
    <NoticeCtx.Provider value={notify}>
      <div className="font-sans">
        <div
          role="region"
          aria-label="Informace o ukázce"
          className="sticky top-0 z-[60] flex min-h-11 items-center gap-3 bg-[#161513] px-3 text-[13px] text-[#e9e6df] sm:px-5"
        >
          <Link to={backTo} className="inline-flex min-h-11 items-center gap-1.5 text-[#bdb8ad] hover:text-white">
            <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden sm:inline">reznicek.xyz</span>
          </Link>
          <span className="h-4 w-px bg-white/15" aria-hidden="true" />
          <p className="min-w-0 flex-1 truncate whitespace-nowrap">
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#f2b300] align-middle" aria-hidden="true" />
            <span className="md:hidden">Ukázka, smyšlená firma</span>
            <span className="hidden md:inline">
              Ukázka webu pro obor {industry}. <span className="text-[#bdb8ad]">{business} je smyšlená firma, formuláře nic neodesílají.</span>
            </span>
          </p>
          <Link
            to={inquiry}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-[#f2b300] px-3 font-medium text-[#161513] hover:bg-[#ffc31a]"
          >
            <span className="sm:hidden">Chci web</span>
            <span className="hidden sm:inline">Chci podobný web</span>
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
        {children}
        {notice && (
          <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => setNotice(null)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-notice-title"
              className="relative w-full max-w-md rounded-xl bg-[#f6f5f2] p-6 text-[#161513] shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-md text-[#5f5b52] hover:bg-black/5"
                aria-label="Zavřít"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
              <p id="demo-notice-title" className="pr-8 text-lg font-medium">{notice}: hotovo, jen naoko</p>
              <p className="mt-2 leading-[1.6] text-[#5f5b52]">
                Na skutečném webu by teď přišel e-mail vám i zákazníkovi. Tady je to jen ukázka, nic se neodeslalo.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to={inquiry} className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#161513] px-4 text-sm font-medium text-white">
                  Chci takový web
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </Link>
                <button type="button" onClick={() => setNotice(null)} className="inline-flex h-11 items-center rounded-lg border border-black/15 px-4 text-sm font-medium">
                  Pokračovat v ukázce
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </NoticeCtx.Provider>
  );
}

/**
 * Stand-in for a photo the client supplies. A toned block with an icon and a caption,
 * so the layout reads as finished without pretending to be a real photo.
 */
export function PhotoSlot({
  icon: Icon,
  label,
  className = "",
  tone = "#d9d4ca",
  ink = "#00000033",
  quiet = false,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  tone?: string;
  ink?: string;
  /** No icon and the caption in the top corner, for slots that carry text on top */
  quiet?: boolean;
}) {
  const solid = ink.slice(0, 7);
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{
        backgroundColor: tone,
        backgroundImage: `radial-gradient(circle at 30% 20%, #ffffff40, transparent 60%), repeating-linear-gradient(135deg, ${solid}12 0 1px, transparent 1px 22px)`,
      }}
      role="img"
      aria-label={`Místo pro fotku: ${label}`}
    >
      {!quiet && <Icon size={36} strokeWidth={1} style={{ color: ink }} aria-hidden="true" />}
      <span className={`absolute text-[11px] font-medium tracking-wide ${quiet ? "right-3 top-2" : "bottom-2 left-3"}`} style={{ color: ink }}>
        {label}
      </span>
    </div>
  );
}
