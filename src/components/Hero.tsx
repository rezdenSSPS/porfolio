import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SEO } from "./SEO";

const HERO_IMAGE = "/denis.jpg";
const EASE = [0.22, 1, 0.36, 1] as const;

// Only facts already stated elsewhere on the site.
const stats = [
  { value: "10+", label: "projektů" },
  { value: "7+", label: "klientů" },
  { value: "3", label: "roky praxe" },
];

export function Hero() {
  return (
    <section
      id="home"
      aria-label="Úvod"
      className="flex min-h-[100svh] items-center pt-16"
    >
      <SEO />
      <div className="mx-auto w-full max-w-6xl px-6 py-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <p className="text-sm text-muted-foreground">
              Denis Řezníček · web designer a developer, Praha
            </p>

            <h1 className="mt-6 text-4xl font-medium leading-[1.06] tracking-[-0.025em] text-foreground sm:text-5xl lg:text-[3.5rem]">
              Navrhuji a programuji weby a webové aplikace pro malé firmy
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-[1.6] text-muted-foreground">
              Od prezentačního webu pro řemeslníka po docházkový systém pro pivovar.
              Stavím na Reactu a TypeScriptu, takže web je rychlý, spolehlivý
              a dá se dál rozšiřovat.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-[background-color,transform] hover:bg-primary/90 active:scale-[0.98]"
              >
                Zadat poptávku
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                to="/projects"
                className="inline-flex h-12 items-center rounded-lg border border-border bg-card px-5 text-[15px] font-medium text-foreground transition-colors hover:bg-secondary"
              >
                Zobrazit projekty
              </Link>
            </div>

            <dl className="mt-14 grid max-w-lg grid-cols-3 gap-8 border-t border-border pt-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-3xl font-medium tracking-[-0.01em] tabular-nums text-foreground">{s.value}</dd>
                  <dd className="mt-1 text-sm text-muted-foreground">{s.label}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          {/* Portrait */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: EASE }}
            className="relative mx-auto w-full max-w-sm lg:ml-auto lg:mr-0 lg:max-w-md"
          >
            <Link
              to="/about"
              className="group block overflow-hidden rounded-2xl border border-border bg-secondary"
              aria-label="Více o mně"
            >
              <img
                src={HERO_IMAGE}
                alt="Denis Řezníček, web designer a developer z Prahy"
                width={448}
                height={597}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="aspect-[3/4] w-full object-cover"
              />
            </Link>

            {/* Signature: availability status */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-lg border border-border bg-card/95 px-3 py-2 text-sm text-foreground shadow-[var(--shadow-md)] backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-positive" aria-hidden="true" />
              Přijímám nové projekty
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
