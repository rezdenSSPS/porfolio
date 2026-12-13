import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { SectionHeader } from "@/components/SectionHeader";
import { Scene3D } from "@/components/Scene3D";
import { container } from "@/components/landing";
import { industries, metaForPath } from "@/data/pages";

export function IndustriesPage() {
  const meta = metaForPath("/obory")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} />
      <main className="min-h-screen pt-16">
        <div className={`${container} py-16 lg:py-24`}>
          <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
            <div>
            <SectionHeader
              as="h1"
              title="Weby a aplikace podle oboru"
              description="Každý obor potřebuje od webu něco jiného. Vyberte ten svůj a podívejte se, co pro vás můžu postavit a co už mám hotové."
            />
            <Link to="/ukazky" className="-mt-4 mb-8 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline">
              Vyzkoušet klikací ukázky webů
              <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            </div>
            <div className="mb-8 lg:mb-6">
              <Scene3D variant="ind-prezentacni-weby" start="top 90%" end="top 20%" className="h-56 sm:h-72 lg:h-80" />
            </div>
          </div>
          <ul className="grid grid-cols-1 gap-x-10 border-b border-border md:grid-cols-2">
            {industries.map((ind) => (
              <li key={ind.slug} className="border-t border-border">
                <Link to={`/obory/${ind.slug}`} className="group flex min-h-20 items-center justify-between gap-6 py-6">
                  <span>
                    <span className="block text-xl font-medium text-foreground underline-offset-4 group-hover:underline">{ind.name}</span>
                    <span className="mt-1.5 block text-sm leading-[1.6] text-muted-foreground">{ind.teaser}</span>
                  </span>
                  <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" className="btn-arrow shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
