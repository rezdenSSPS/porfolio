import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SectionHeader } from "./SectionHeader";
import { Scene3D } from "./Scene3D";
import { useLang } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const steps = [
  {
    title: "Poptávka a konzultace",
    description:
      "Ozvete se přes formulář nebo telefon. Probereme cíle, rozsah a termín. Do 24 hodin se vám ozvu s orientační cenou.",
  },
  {
    title: "Návrh a nabídka",
    description:
      "Připravím návrh řešení a pevnou cenovou nabídku. Než začneme pracovat, všechno spolu odsouhlasíme.",
  },
  {
    title: "Vývoj",
    description:
      "Web nebo aplikaci postavím na moderních technologiích. Průběžně vidíte pokrok a máte prostor na zpětnou vazbu.",
  },
  {
    title: "Spuštění a podpora",
    description:
      "Projekt spustíme naostro, předám vám všechny přístupy a jsem tu i nadále pro další úpravy a údržbu.",
  },
];

const stepsEn = [
  {
    title: "Inquiry and call",
    description:
      "Send a message or book a video call. We go over goals, scope and timeline. Within 24 hours you get a ballpark price.",
  },
  {
    title: "Proposal and quote",
    description:
      "I put together a proposal and a fixed-price quote. We agree on everything before any work starts.",
  },
  {
    title: "Build",
    description:
      "I build the website or app on a modern stack. You see progress along the way and can give feedback at every step.",
  },
  {
    title: "Launch and support",
    description:
      "We go live, you get every login and all the code, and I'm still here for changes and maintenance.",
  },
];

/**
 * The one scroll moment on the page: an amber rule fills across the four steps as the
 * section passes through the viewport, so the sequence reads as progress. Scrubbed, so it
 * follows the reader in both directions. Reduced motion: every rule is simply full.
 */
export function Process() {
  const list = useRef<HTMLOListElement>(null);
  const en = useLang() === "en";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: list.current, start: "top 85%", end: "bottom 55%", scrub: 0.6 },
        });
        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
          tl.from(step.querySelector("[data-step-bar]"), { scaleX: 0, duration: 1 }).from(
            step.querySelector("[data-step-num]"),
            { color: "var(--subtle-foreground)", duration: 0.2 },
            "<0.1",
          );
        });

        // Content above (projects) loads async and changes the page height; keep trigger positions true.
        let raf = 0;
        const ro = new ResizeObserver(() => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => ScrollTrigger.refresh());
        });
        ro.observe(document.body);
        return () => {
          ro.disconnect();
          cancelAnimationFrame(raf);
        };
      });
    },
    { scope: list },
  );

  return (
    <section id="process" className="border-t border-border py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          <SectionHeader
            label={en ? "How we'll work" : "Jak spolupráce probíhá"}
            title={en ? "From the first call to launch" : "Od prvního hovoru po spuštění"}
            description={en ? "Four steps. At each one you know what's happening and what comes next." : "Čtyři kroky. V každém víte, co se děje a co vás čeká dál."}
          />
          <div className="mb-8 lg:mb-6">
            <Scene3D variant="process" progressTarget={list} />
          </div>
        </div>

        <ol ref={list} className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {(en ? stepsEn : steps).map((step, index) => (
            <li key={step.title} data-step className="relative border-t border-border pt-6 pb-8">
              <span
                data-step-bar
                aria-hidden="true"
                className="absolute -top-px left-0 h-0.5 w-full origin-left bg-accent"
              />
              <span data-step-num className="font-mono text-sm tabular-nums text-accent-ink">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-lg font-medium text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-[1.6] text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
