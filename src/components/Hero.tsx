import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { SEO } from "./SEO";
import { lp, useLang } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, SplitText);

const HERO_IMAGE = "/denis.jpg";

// Real, shipped work only. Shown in place of round-number stats.
const copy = {
  cs: {
    region: "Úvod",
    kicker: "Denis Řezníček, web designer a developer v\u00a0Praze",
    title: "Navrhuji a programuji weby a webové aplikace pro malé firmy",
    lead: "Od prezentačního webu pro řemeslníka po docházkový systém pro pivovar. Stavím na Reactu a TypeScriptu, takže web je rychlý, spolehlivý a dá se dál rozšiřovat.",
    primary: { label: "Zadat poptávku", to: "/poptavka" },
    secondary: "Zobrazit projekty",
    recentLabel: "Naposledy jsem dokončil",
    recent: [
      { name: "Sládek", what: "docházka pro Prokopský pivovar" },
      { name: "Šichtovnice", what: "plánování směn pro kurýry" },
      { name: "Web realitního makléře", what: "Vojta Tuturil, Praha" },
    ],
    more: "Více o mně",
    alt: "Denis Řezníček, web designer a developer z Prahy",
    status: "Přijímám nové projekty",
  },
  en: {
    region: "Intro",
    kicker: "Denis Řezníček, web designer and developer. Based in Prague, working with US clients.",
    title: "I design and build websites and web apps for small businesses",
    lead: "From a website for a local tradesman to a time-tracking system for a brewery. I build with React and TypeScript, so your site is fast, reliable and ready to grow. You work directly with me, in English, at a fixed price agreed up front.",
    primary: { label: "Get a quote", to: "/en/contact" },
    secondary: "See my work",
    recentLabel: "Recently shipped",
    recent: [
      { name: "Sládek", what: "time tracking for a craft brewery" },
      { name: "Šichtovnice", what: "shift scheduling for delivery couriers" },
      { name: "Real estate agent site", what: "Vojta Tuturil, Prague" },
    ],
    more: "More about me",
    alt: "Denis Řezníček, web designer and developer",
    status: "Taking on new projects",
  },
};

/**
 * The page's one orchestrated moment: the headline rises line by line out of a mask,
 * the portrait opens from the bottom, then the rest settles in. Plays once on load.
 * With reduced motion everything is simply there.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = copy[lang];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // autoSplit re-splits when the web font lands or the width changes; onSplit keeps the tween in sync.
        const split = SplitText.create("[data-hero-title]", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, { yPercent: 105, duration: 1.1, stagger: 0.09, ease: "expo.out" }),
        });
        gsap.from("[data-hero-portrait]", {
          clipPath: "inset(100% 0% 0% 0% round 1rem)",
          duration: 1.2,
          delay: 0.05,
          ease: "expo.inOut",
        });
        gsap.from("[data-hero-fade]", { autoAlpha: 0, y: 12, duration: 0.8, stagger: 0.07, delay: 0.45, ease: "expo.out" });
        gsap.from("[data-hero-status]", { autoAlpha: 0, y: 6, duration: 0.6, delay: 1.05, ease: "expo.out" });
        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="home" aria-label={t.region} className="flex min-h-[100svh] items-center pt-16">
      <SEO />
      {/* useGSAP runs before the first paint, so the start states never flash. */}
      <div className="mx-auto w-full max-w-6xl px-6 py-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div>
            <p data-hero-fade className="text-sm text-muted-foreground">
              {t.kicker}
            </p>

            <h1
              data-hero-title
              className="mt-6 text-[clamp(2rem,9vw,2.25rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.75rem]"
            >
              {t.title}
            </h1>

            <p data-hero-fade className="mt-6 max-w-xl text-lg leading-[1.6] text-muted-foreground">
              {t.lead}
            </p>

            <div data-hero-fade className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to={t.primary.to}
                className="btn-press inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-medium text-primary-foreground hover:bg-primary/90"
              >
                {t.primary.label}
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
              </Link>
              <Link
                to={lp("/projects", lang)}
                className="btn-press inline-flex h-12 items-center justify-center rounded-lg border border-border bg-card px-5 text-[15px] font-medium text-foreground hover:bg-secondary"
              >
                {t.secondary}
              </Link>
            </div>

            <div data-hero-fade className="mt-14 max-w-lg">
              <p className="text-sm text-subtle-foreground">{t.recentLabel}</p>
              <ul className="mt-3 border-t border-border">
                {t.recent.map((w) => (
                  <li
                    key={w.name}
                    className="flex flex-col gap-0.5 border-b border-border py-3 sm:flex-row sm:items-baseline sm:gap-4"
                  >
                    <span className="font-medium text-foreground sm:w-48 sm:shrink-0">{w.name}</span>
                    <span className="text-sm text-muted-foreground">{w.what}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm lg:ml-auto lg:mr-0 lg:max-w-md">
            <Link
              to={lp("/about", lang)}
              data-hero-portrait
              className="group block overflow-hidden rounded-2xl border border-border bg-secondary"
              aria-label={t.more}
            >
              <img
                src={HERO_IMAGE}
                alt={t.alt}
                width={448}
                height={597}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="photo-zoom aspect-[3/4] w-full object-cover"
              />
            </Link>

            {/* Signature: availability status */}
            <div
              data-hero-status
              className="absolute bottom-4 left-4 flex items-center gap-2 rounded-lg border border-border bg-card/95 px-3 py-2 text-sm text-foreground shadow-[var(--shadow-md)] backdrop-blur"
            >
              <span className="h-2 w-2 rounded-full bg-positive" aria-hidden="true" />
              {t.status}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
