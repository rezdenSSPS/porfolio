import { Code, Palette, Gauge, Users, Smartphone, LayoutTemplate } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

const skills = [
  {
    icon: Code,
    title: "Vývoj webů",
    description: "React, Next.js a TypeScript pro weby, které se dají dál rozvíjet.",
  },
  {
    icon: Palette,
    title: "UI/UX design",
    description: "Rozhraní, ve kterém se zákazník rychle zorientuje.",
  },
  {
    icon: Gauge,
    title: "Rychlost a SEO",
    description: "Optimalizace načítání a technické SEO pro lepší pozice ve vyhledávání.",
  },
  {
    icon: Users,
    title: "Spolupráce",
    description: "Pravidelná komunikace a průběžné ukázky, žádná černá skříňka.",
  },
  {
    icon: Smartphone,
    title: "Responzivita",
    description: "Weby, které fungují stejně dobře na telefonu jako na monitoru.",
  },
  {
    icon: LayoutTemplate,
    title: "Napojení na CMS",
    description: "WordPress, Sanity nebo Strapi, abyste si obsah mohli spravovat sami.",
  },
];

export function About() {
  return (
    <section id="about" className="border-t border-border py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
          <div>
            <SectionHeader label="O mně" title="Web má být nástroj, ne překážka" />
            <div className="-mt-4 max-w-xl space-y-5 leading-[1.7] text-muted-foreground">
              <p>
                K webovému vývoji jsem se dostal před více než třemi lety, když jsem zjistil,
                že mě baví spojení kreativity a logiky. Od té doby stavím weby a aplikace
                pro firmy, které potřebují silnou online přítomnost.
              </p>
              <p>
                Nejde mi o to udělat jen hezky vypadající stránku, ale řešení, které
                skutečně funguje a přináší výsledky. Každý projekt proto začínám tím,
                co má web pro vaši firmu dělat.
              </p>
              <p>
                Specializuji se na React ekosystém, protože je dobrým základem pro rychlé,
                bezpečné a škálovatelné aplikace. Věřím v otevřenou komunikaci
                a pravidelnou zpětnou vazbu, jen tak vznikne práce, která splní očekávání.
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 content-start gap-x-10 sm:grid-cols-2 lg:pt-10">
            {skills.map((skill) => (
              <li key={skill.title} className="border-t border-border py-6">
                <div className="flex items-center gap-3">
                  <skill.icon size={18} strokeWidth={1.5} className="text-subtle-foreground" aria-hidden="true" />
                  <h3 className="font-medium text-foreground">{skill.title}</h3>
                </div>
                <p className="mt-2 pl-[30px] text-sm leading-[1.6] text-muted-foreground">{skill.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
