import { SectionHeader } from "./SectionHeader";
import { useLang } from "@/lib/i18n";

const skillsEn = [
  { title: "Web development", description: "React, Next.js and TypeScript, for websites that can keep growing with your business." },
  { title: "UI/UX design", description: "Interfaces your customers find their way around in seconds." },
  { title: "Speed and SEO", description: "Fast loading and technical SEO for better rankings on Google." },
  { title: "Collaboration", description: "Regular updates and previews as we go. No black box." },
  { title: "Mobile first", description: "Sites that work just as well on a phone as on a big screen." },
  { title: "CMS integration", description: "WordPress, Sanity or Strapi, so you can edit your own content." },
];

const skills = [
  {
    title: "Vývoj webů",
    description: "React, Next.js a TypeScript pro weby, které se dají dál rozvíjet.",
  },
  {
    title: "UI/UX design",
    description: "Rozhraní, ve kterém se zákazník rychle zorientuje.",
  },
  {
    title: "Rychlost a SEO",
    description: "Optimalizace načítání a technické SEO pro lepší pozice ve vyhledávání.",
  },
  {
    title: "Spolupráce",
    description: "Pravidelná komunikace a průběžné ukázky, žádná černá skříňka.",
  },
  {
    title: "Responzivita",
    description: "Weby, které fungují stejně dobře na telefonu jako na monitoru.",
  },
  {
    title: "Napojení na CMS",
    description: "WordPress, Sanity nebo Strapi, abyste si obsah mohli spravovat sami.",
  },
];

export function About() {
  const en = useLang() === "en";
  return (
    <section id="about" className="border-t border-border py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
          <div>
            <SectionHeader
              label={en ? "About" : "O mně"}
              title={en ? "A website should be a tool, not an obstacle" : "Web má být nástroj, ne překážka"}
            />
            {en ? (
              <div className="-mt-4 max-w-xl space-y-5 leading-[1.7] text-muted-foreground">
                <p>
                  I got into web development more than three years ago, when I found out how much I
                  enjoy where creativity meets logic. Since then I've been building websites and apps
                  for businesses that need to show up well online.
                </p>
                <p>
                  I'm not after a page that just looks nice. I'm after something that works and brings
                  you customers. So every project starts with what the website should do for your business.
                </p>
                <p>
                  I specialize in the React ecosystem because it's a solid base for fast, secure and
                  scalable apps. I'm based in Prague and work with clients remotely: clear written updates,
                  calls when you need them, and feedback at every step.
                </p>
              </div>
            ) : (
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
            )}
          </div>

          <ul className="grid grid-cols-1 content-start gap-x-10 sm:grid-cols-2 lg:pt-10">
            {(en ? skillsEn : skills).map((skill) => (
              <li key={skill.title} className="border-t border-border py-6">
                <h3 className="font-medium text-foreground">{skill.title}</h3>
                <p className="mt-2 text-sm leading-[1.6] text-muted-foreground">{skill.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
