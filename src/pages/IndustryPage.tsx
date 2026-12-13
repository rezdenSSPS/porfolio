import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import type { SceneVariant } from "@/components/three/scenes";
import {
  Breadcrumbs, CheckList, ClosingCta, ExampleProjects, FaqList, H2, Steps,
  btnPrimary, btnSecondary, container, sectionY,
} from "@/components/landing";
import { industries, industryBySlug, metaForPath, serviceBySlug } from "@/data/pages";

export function IndustryPage() {
  const { slug } = useParams();
  const ind = industryBySlug(slug);
  if (!ind) return <Navigate to="/obory" replace />;
  const meta = metaForPath(`/obory/${ind.slug}`)!;
  const main = serviceBySlug(ind.services[0])!;
  const others = industries.filter((o) => o.slug !== ind.slug);
  // the wizard opens at the right project type and carries the industry into the email
  const inquiry = `/poptavka?typ=${ind.slug === "e-shopy" ? "eshop" : new URLSearchParams(main.inquiry.split("?")[1]).get("typ") ?? "web"}&obor=${encodeURIComponent(ind.name)}`;

  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} jsonLd={meta.jsonLd} />
      <main className="min-h-screen pt-16">
        <section className="pt-10 pb-16 sm:pt-14 lg:pb-20" aria-labelledby="page-title">
          <div className={`${container} grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12`}>
            <div>
              <Breadcrumbs items={[{ name: "Obory", to: "/obory" }, { name: ind.name }]} />
              <h1 id="page-title" className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
                {ind.h1}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-[1.6] text-muted-foreground">{ind.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={inquiry} className={btnPrimary}>
                  Zadat poptávku
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
                </Link>
                <Link to="/contact" className={btnSecondary}>Napsat nebo zavolat</Link>
              </div>
            </div>
            <Scene3D variant={`ind-${ind.slug}` as SceneVariant} start="top 80%" end="bottom 30%" className="h-64 sm:h-80 lg:h-[28rem]" />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="needs">
          <div className={container}>
            <H2 id="needs">Co od webu potřebujete</H2>
            <div className="mt-10"><Steps steps={ind.needs} numbered={false} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="features">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <H2 id="features">Co může umět</H2>
            <CheckList items={ind.features} label={`Funkce pro obor ${ind.name}`} />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="examples">
          <div className={container}>
            <H2 id="examples">Ukázky z praxe</H2>
            <div className="mt-10"><ExampleProjects titles={ind.projects} note={ind.projectsNote} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="prices">
          <div className={container}>
            <H2 id="prices">Služby a ceny</H2>
            <ul className="mt-10 border-b border-border">
              {ind.services.map((sl) => serviceBySlug(sl)!).map((s) => (
                <li key={s.slug} className="border-t border-border">
                  <Link to={`/sluzby/${s.slug}`} className="group grid min-h-16 grid-cols-[1fr_auto] items-center gap-4 py-5">
                    <span>
                      <span className="block text-lg font-medium text-foreground underline-offset-4 group-hover:underline">{s.name}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">{s.priceNote}</span>
                    </span>
                    <span className="flex items-center gap-3 text-xl font-medium tabular-nums text-foreground">
                      {s.price}
                      <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow text-muted-foreground" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="faq">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <H2 id="faq">Časté otázky</H2>
            <FaqList faq={ind.faq} />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="other">
          <div className={container}>
            <H2 id="other">Další obory</H2>
            <ul className="mt-10 flex flex-wrap gap-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link to={`/obory/${o.slug}`} className="inline-flex h-11 items-center rounded-full border border-border bg-card px-4 text-sm text-foreground transition-colors hover:bg-secondary">
                    {o.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ClosingCta
          title="Řekněte mi, jak to máte vy"
          text="Krátký hovor stačí. Do 24 hodin se vám ozvu s orientační cenou."
          to={inquiry}
          label="Zadat poptávku"
        />
      </main>
      <Footer />
    </>
  );
}
