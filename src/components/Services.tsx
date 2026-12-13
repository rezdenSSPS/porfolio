import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SectionHeader } from "./SectionHeader";
import { Scene3D } from "./Scene3D";
import { ToolShelf } from "./ToolShelf";
import { useLang } from "@/lib/i18n";
import { enPricing, usd } from "@/data/pricing.en";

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

// The English list: prices in USD (src/data/pricing.en.ts). There are no English service
// pages or price wizard yet, so both buttons lead to the contact form with the topic filled in.
const servicesEn = [
  {
    title: "Website or web app",
    description: "Custom, responsive websites and web apps",
    features: ["Mobile-first design", "React and TypeScript", "Content management (CMS)", "SEO basics", "Fast loading", "Support and maintenance"],
    price: `from ${usd(enPricing.website)}`,
    popular: true,
    link: "/en/contact?topic=website",
    page: "/en/contact?topic=website",
  },
  {
    title: "Mobile app",
    description: "Native and cross-platform mobile apps",
    features: ["iOS and Android", "Native performance", "Offline mode", "Push notifications", "API integration", "App Store publishing"],
    price: `from ${usd(enPricing.mobileApp)}`,
    popular: false,
    link: "/en/contact?topic=app",
    page: "/en/contact?topic=app",
  },
  {
    title: "Custom project",
    description: "Internal tools and systems built around how you work",
    features: ["Needs analysis", "Custom design", "Built to scale", "Long-term partnership", "Technical support", "New features over time"],
    price: enPricing.custom ? `from ${usd(enPricing.custom)}` : "Custom quote",
    popular: false,
    link: "/en/contact?topic=custom",
    page: "/en/contact?topic=custom",
  },
];

/** A ruled price list instead of three look-alike cards: one row per offer, read top to bottom. */
export function ServiceCards() {
  const en = useLang() === "en";
  return (
    <ul className="border-t border-border">
      {(en ? servicesEn : services).map((service) => (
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
                  {en ? "Most popular" : "Nejčastější volba"}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
            <p className="mt-6 text-3xl font-medium tracking-[-0.01em] tabular-nums text-foreground">
              {service.price}
            </p>
          </div>

          <ul className="grid grid-cols-1 content-start gap-x-8 gap-y-3 sm:grid-cols-2 lg:pt-1.5" aria-label={`${en ? "What’s included" : "Co obsahuje"}: ${service.title}`}>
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
              aria-label={`${en ? "Get a quote" : "Zadat poptávku"}: ${service.title}`}
              className={`btn-press inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium sm:w-auto ${
                service.popular
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {en ? "Get a quote" : "Spočítat cenu"}
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
            </Link>
            {!en && <Link
              to={service.page}
              className="inline-flex min-h-11 items-center justify-center px-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Postup, ceny a otázky
            </Link>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Everything around the price list (care plan, demos, free tools) as 3D cards. */
export function ServiceExtras({ className = "mt-16" }: { className?: string }) {
  if (useLang() === "en") {
    return (
      <div className={className}>
        <h3 className="text-xl font-medium text-foreground">Smaller jobs and ongoing work</h3>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Changes to an existing site, fixes and maintenance: {usd(enPricing.hourly)} an hour. Bigger projects always
          get a fixed quote before any work starts, so you know the full cost up front.
        </p>
      </div>
    );
  }
  return (
    <div className={className}>
      <h3 className="text-xl font-medium text-foreground">Vyzkoušejte si to dřív, než mi napíšete</h3>
      <p className="mt-2 max-w-xl text-muted-foreground">Ukázky, nástroje zdarma a péče o web, který už máte.</p>
      <ToolShelf className="mt-8" label="Ukázky, nástroje a péče o web" items={["ukazky", "audit", "kalkulacka", "pece"]} />
    </div>
  );
}

export function Services() {
  const en = useLang() === "en";
  return (
    <section id="services" className="border-t border-border py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <SectionHeader
            label={en ? "Services and pricing" : "Služby a ceny"}
            title={en ? "What I can build for you" : "Co pro vás můžu postavit"}
            description={en ? "Starting prices in US dollars, to give you an idea. You get an exact fixed quote after a short call." : "Orientační ceny pro představu. Přesnou cenovou nabídku vám připravím na míru po krátké konzultaci."}
          />
          <div className="mb-8 lg:mb-6">
            <Scene3D variant="services" start="top 90%" end="top 25%" className="h-52 sm:h-72 lg:h-80" />
          </div>
        </div>
        <ServiceCards />
        <ServiceExtras />
      </div>
    </section>
  );
}
