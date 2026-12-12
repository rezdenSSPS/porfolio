import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SectionHeader } from "./SectionHeader";

const services = [
  {
    title: "Mobilní aplikace",
    description: "Nativní a multiplatformní mobilní aplikace",
    features: [
      "iOS a Android",
      "Nativní výkon",
      "Offline režim",
      "Push notifikace",
      "Integrace API",
      "Publikování v App Store",
    ],
    price: "od 25 000 Kč",
    popular: false,
    link: "/poptavka/app",
  },
  {
    title: "Web a webová aplikace",
    description: "Responzivní weby a webové aplikace na míru",
    features: [
      "Responzivní design",
      "React a TypeScript",
      "Správa obsahu (CMS)",
      "SEO optimalizace",
      "Rychlé načítání",
      "Podpora a údržba",
    ],
    price: "od 8 000 Kč",
    popular: true,
    link: "/poptavka/web",
  },
  {
    title: "Individuální projekt",
    description: "Řešení podle vašich konkrétních požadavků",
    features: [
      "Analýza potřeb",
      "Návrh na míru",
      "Škálovatelné řešení",
      "Dlouhodobá spolupráce",
      "Technická podpora",
      "Rozšiřování funkcí",
    ],
    price: "Cena na míru",
    popular: false,
    link: "/poptavka/custom",
  },
];

export function ServiceCards() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {services.map((service) => (
        <div
          key={service.title}
          className={`flex flex-col rounded-2xl border bg-card p-8 ${
            service.popular ? "border-foreground/25 shadow-[var(--shadow-lg)]" : "border-border"
          }`}
        >
          <p className={`mb-2 text-xs ${service.popular ? "text-accent-ink" : "text-transparent select-none"}`} aria-hidden={!service.popular}>
            Nejčastější volba
          </p>
          <h3 className="text-lg font-medium text-foreground">{service.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>

          <p className="mt-6 border-b border-border pb-6 text-3xl font-medium tracking-[-0.01em] tabular-nums text-foreground">
            {service.price}
          </p>

          <ul className="mt-6 space-y-3">
            {service.features.map((feature) => (
              <li key={feature} className="flex items-center gap-3 text-sm text-foreground">
                <Check size={16} strokeWidth={1.5} className="shrink-0 text-subtle-foreground" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>

          <Link
            to={service.link}
            className={`mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-[background-color,transform] active:scale-[0.98] ${
              service.popular
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "border border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            Zadat poptávku
            {service.popular && <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />}
          </Link>
        </div>
      ))}
    </div>
  );
}

export function Services() {
  return (
    <section id="services" className="border-t border-border py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <SectionHeader
          label="Služby a ceny"
          title="Co pro vás můžu postavit"
          description="Orientační ceny pro představu. Přesnou cenovou nabídku vám připravím na míru po krátké konzultaci."
        />
        <ServiceCards />
      </div>
    </section>
  );
}
