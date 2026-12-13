import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { usePageReveal } from "@/hooks/usePageReveal";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { lp, useLang } from "@/lib/i18n";

const sections = [
  {
    title: "Moje cesta",
    body: "Do světa webového vývoje jsem se dostal před více než třemi lety, když jsem zjistil, že kombinace kreativity a logiky je přesně to, co mě baví. Začínal jsem jako samouk, postupně jsem prošel kurzy a praxí, až jsem se dostal k profesionálnímu webovému vývoji. Od té doby pomáhám klientům vybudovat si silnou online přítomnost.",
  },
  {
    title: "Co mě baví",
    body: "Baví mě celý proces od nápadu po fungující web. Největší radost mi dělá vidět, když projekt začne fungovat a přináší klientovi reálné výsledky. Specializuji se na React ekosystém, tedy Next.js, TypeScript a nástroje, které umožňují stavět rychlé a spolehlivé aplikace. Neustále se učím nové věci.",
  },
  {
    title: "Jak pracuji",
    body: "Věřím v otevřenou komunikaci a pravidelnou zpětnou vazbu. Každý projekt beru jako partnerství. Moje práce není hotová předáním kódu, ale tehdy, když klient dosáhne svých cílů. Proto dbám na to, aby weby nejen dobře vypadaly, ale hlavně fungovaly a přinášely hodnotu.",
  },
];

const sectionsEn = [
  {
    title: "My path",
    body: "I got into web development more than three years ago, when I found out that the mix of creativity and logic is exactly what I enjoy. I started out self-taught, then learned through courses and real projects until web development became my profession. Since then I've helped clients build a strong presence online.",
  },
  {
    title: "What I enjoy",
    body: "I like the whole journey from an idea to a working website. The best part is seeing a project go live and bring the client real results. I specialize in the React ecosystem, meaning Next.js, TypeScript and the tools that make fast, reliable apps possible, and I keep learning new things.",
  },
  {
    title: "How I work",
    body: "I believe in open communication and regular feedback, and I treat every project as a partnership. My job isn't done when I hand over the code, it's done when you reach your goals. That's why I make sure a website doesn't just look good but works and pays for itself.",
  },
  {
    title: "Working with me from the US",
    body: "I'm based in Prague, six hours ahead of New York and nine ahead of Los Angeles. We talk in English, by email or video call, and your mornings overlap with my afternoons. Every project gets a fixed price in US dollars before any work starts, and you own all the code and accounts when we're done.",
  },
];

export function AboutPage() {
  const lang = useLang();
  const en = lang === "en";
  const root = useRef<HTMLElement>(null);
  usePageReveal(root);
  return (
    <>
      <Navbar />
      {en ? (
        <SEO
          title="About"
          description="Denis Řezníček, a freelance web designer and developer with 3+ years of experience in React, Next.js and TypeScript. Based in Prague, working with US small businesses."
          keywords="about, Denis Řezníček, freelance web developer, React developer, remote developer"
        />
      ) : (
        <SEO
          title="O mně"
          description="Poznejte Denis Řezníčka - web designera a developera s více než 3 lety zkušeností. Specializace na React, Next.js, TypeScript a moderní webové technologie."
          keywords="o mně, Denis Řezníček, web developer, React vývojář, Praha, zkušenosti"
        />
      )}
      <main ref={root} className="min-h-screen pt-16" role="main">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <div data-reveal-photo className="max-w-[18rem] overflow-hidden rounded-2xl border border-border bg-secondary sm:max-w-sm lg:max-w-none">
                <img
                  src="/denis.jpg"
                  alt={en ? "Denis Řezníček, web designer and developer" : "Denis Řezníček, web designer a developer"}
                  width={480}
                  height={640}
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
              <p data-reveal className="mt-4 text-sm text-muted-foreground">{en ? "Denis Řezníček, Prague" : "Denis Řezníček, Praha"}</p>
            </div>

            <div>
              <p data-reveal className="text-sm text-subtle-foreground">{en ? "About" : "O mně"}</p>
              <h1 data-reveal-title className="mt-3 text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
                {en ? "I'm Denis, and I build websites that work for businesses" : "Jsem Denis a stavím weby, které firmám fungují"}
              </h1>
              <p data-reveal className="mt-6 text-lg leading-[1.6] text-muted-foreground">
                {en
                  ? "Web designer and developer from Prague. I design and build custom websites and web apps, from the first sketch to launch and beyond."
                  : "Web designer a developer z Prahy. Navrhuji a programuji weby a webové aplikace na míru, od prvního návrhu po spuštění a další údržbu."}
              </p>

              <div data-reveal className="mt-12">
                {(en ? sectionsEn : sections).map((section) => (
                  <section key={section.title} className="border-t border-border py-8">
                    <h2 className="text-xl font-medium text-foreground">{section.title}</h2>
                    <p className="mt-3 leading-[1.7] text-muted-foreground">{section.body}</p>
                  </section>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-8">
                <Link
                  to={lp("/contact", lang)}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 btn-press"
                >
                  {en ? "Get in touch" : "Napsat mi"}
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </Link>
                <Link
                  to={lp("/projects", lang)}
                  className="inline-flex h-11 items-center rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  {en ? "See my work" : "Zobrazit projekty"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
