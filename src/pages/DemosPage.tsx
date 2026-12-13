import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { SectionHeader } from "@/components/SectionHeader";
import { ClosingCta, container } from "@/components/landing";
import { demos } from "@/data/demos";
import { industryBySlug, metaForPath } from "@/data/pages";

export function DemosPage() {
  const meta = metaForPath("/ukazky")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} />
      <main className="min-h-screen pt-16">
        <div className={`${container} py-16 lg:py-24`}>
          <SectionHeader
            as="h1"
            title="Klikací ukázky webů podle oboru"
            description="Vyzkoušejte si, jak může fungovat web pro váš obor: rezervace, košík, kalkulačka nebo kalendář. Firmy v ukázkách jsou smyšlené a formuláře nic neodesílají."
          />
          <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {demos.map((d) => {
              const ind = industryBySlug(d.slug)!;
              return (
                <li key={d.slug}>
                  <Link to={`/ukazky/${d.slug}`} className="group block">
                    <div className="relative overflow-hidden rounded-lg border border-border" style={{ background: d.swatch[0] }}>
                      <img
                        src={`/ukazky/${d.slug}.jpg`}
                        alt=""
                        width={1280}
                        height={800}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs text-foreground">{ind.name}</span>
                    </div>
                    <p className="mt-4 flex items-start justify-between gap-3 text-lg font-medium text-foreground">
                      <span>
                        <span className="block underline-offset-4 group-hover:underline">{d.business}</span>
                        <span className="mt-0.5 block text-sm font-normal text-muted-foreground">{d.kind}</span>
                      </span>
                      <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" className="mt-1 shrink-0 text-muted-foreground" />
                    </p>
                    <ul className="mt-2 space-y-1 text-sm leading-[1.6] text-muted-foreground">
                      {d.tryIt.map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <ClosingCta
          title="Chcete něco podobného pro svou firmu?"
          text="Ukázky jsou výchozí bod. Váš web postavím podle toho, jak pracujete vy, s vašimi texty a fotkami."
          to="/poptavka"
          label="Zadat poptávku"
        />
      </main>
      <Footer />
    </>
  );
}
