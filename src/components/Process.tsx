import { SectionHeader } from "./SectionHeader";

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

export function Process() {
  return (
    <section id="process" className="border-t border-border py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <SectionHeader
          label="Jak spolupráce probíhá"
          title="Od prvního hovoru po spuštění"
          description="Čtyři kroky. V každém víte, co se děje a co vás čeká dál."
        />

        <ol className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t border-border pt-6 pb-8">
              <span className="font-mono text-sm tabular-nums text-accent-ink">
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
