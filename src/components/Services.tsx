import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SectionHeader } from "./SectionHeader";
import { CARE_PATH, carePlans, formatMonthly, priceOf } from "@/data/carePlan";
import { Scene3D } from "./Scene3D";

// Most-chosen first. Prices are the site's existing starting prices.
const services = [
  {
    title: "Web a webová aplikace",
    description: "Responzivní weby a webové aplikace na míru",
    features: ["Responzivní design", "React a TypeScript", "Správa obsahu (CMS)", "SEO optimalizace", "Rychlé načítání", "Podpora a údržba"],
    price: "od 8 000 Kč",
    popular: true,
    link: "/poptavka?typ=web",
    page: "/sluzby/weby",
  },
  {
    title: "Mobilní aplikace",
    description: "Nativní a multiplatformní mobilní aplikace",
    features: ["iOS a Android", "Nativní výkon", "Offline režim", "Push notifikace", "Integrace API", "Publikování v App Store"],
    price: "od 25 000 Kč",
    popular: false,
    link: "/poptavka?typ=app",
    page: "/sluzby/mobilni-aplikace",
  },
  {
    title: "Individuální projekt",
    description: "Řešení podle vašich konkrétních požadavků",
    features: ["Analýza potřeb", "Návrh na míru", "Škálovatelné řešení", "Dlouhodobá spolupráce", "Technická podpora", "Rozšiřování funkcí"],
    price: "Cena na míru",
    popular: false,
    link: "/poptavka?typ=system",
    page: "/sluzby/interni-systemy",
  },
];

/** A ruled price list instead of three look-alike cards: one row per offer, read top to bottom. */
export function ServiceCards() {
  return (
    <>
    <ul className="border-t border-border">
      {services.map((service) => (
        <li
          key={service.title}
          className="grid grid-cols-1 gap-6 border-b border-border py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto] lg:gap-12"
        >
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h3 className="text-xl font-medium text-foreground">
                <Link to={service.page} className="underline-offset-4 hover:underline">{service.title}</Link>
              </h3>
              {service.popular && (
                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent-ink">
                  Nejčastější volba
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
            <p className="mt-6 text-3xl font-medium tracking-[-0.01em] tabular-nums text-foreground">
              {service.price}
            </p>
          </div>

          <ul className="grid grid-cols-1 content-start gap-x-8 gap-y-3 sm:grid-cols-2 lg:pt-1.5" aria-label={`Co obsahuje: ${service.title}`}>
            {service.features.map((feature) => (
              <li key={feature} className="flex items-center gap-3 text-sm text-foreground">
                <Check size={16} strokeWidth={1.5} className="shrink-0 text-subtle-foreground" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-stretch lg:pt-0.5">
            <Link
              to={service.link}
              aria-label={`Zadat poptávku: ${service.title}`}
              className={`btn-press inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium sm:w-auto ${
                service.popular
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              Spočítat cenu
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
            </Link>
            <Link
              to={service.page}
              className="inline-flex min-h-11 items-center justify-center px-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Postup, ceny a otázky
            </Link>
          </div>
        </li>
      ))}
    </ul>
    <Link
      to={CARE_PATH}
      className="group flex min-h-16 flex-col gap-1 border-b border-border py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
      <span>
        <span className="font-medium text-foreground underline-offset-4 group-hover:underline">Už web máte? Postarám se o něj.</span>
        <span className="mt-1 block text-sm text-muted-foreground">Hosting, zálohy, aktualizace a úpravy za měsíční paušál, bez závazku.</span>
      </span>
      <span className="flex items-center gap-3 text-sm tabular-nums text-muted-foreground">
        od {formatMonthly(priceOf(carePlans[0]))} měsíčně
        <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
      </span>
    </Link>
    </>
  );
}

/** The two free tools, as a quiet strip under the price list. */
export function FreeTools() {
  const tools = [
    { to: "/audit-webu", title: "Audit webu", text: "Rychlost na mobilu, zobrazení na telefonu a SEO za půl minuty." },
    { to: "/kalkulacka", title: "Kolik vás stojí starý web", text: "Odhad poptávek a tržeb, které vám zastaralý web bere." },
  ];
  return (
    <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
      {tools.map((t) => (
        <Link key={t.to} to={t.to} className="group flex items-start justify-between gap-4 bg-background p-6 transition-colors hover:bg-secondary sm:p-7">
          <span>
            <span className="block text-sm text-subtle-foreground">Zdarma</span>
            <span className="mt-1 block text-lg font-medium text-foreground">{t.title}</span>
            <span className="mt-1 block text-[15px] text-muted-foreground">{t.text}</span>
          </span>
          <ArrowRight size={18} strokeWidth={1.5} className="mt-7 shrink-0 text-subtle-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

export function Services() {
  return (
    <section id="services" className="border-t border-border py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <SectionHeader
            label="Služby a ceny"
            title="Co pro vás můžu postavit"
            description="Orientační ceny pro představu. Přesnou cenovou nabídku vám připravím na míru po krátké konzultaci."
          />
          <div className="mb-8 lg:mb-6">
            <Scene3D variant="services" start="top 90%" end="top 25%" className="h-52 sm:h-72 lg:h-80" />
          </div>
        </div>
        <ServiceCards />
        <FreeTools />
      </div>
    </section>
  );
}
