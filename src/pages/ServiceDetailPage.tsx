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
import { CARE_PATH, carePlans, formatMonthly, priceOf } from "@/data/carePlan";
import { industryBySlug, metaForPath, serviceBySlug, services, type ServiceSlug } from "@/data/pages";

const sceneFor: Record<ServiceSlug, SceneVariant> = {
  weby: "svc-web",
  "mobilni-aplikace": "svc-app",
  "interni-systemy": "svc-system",
};

export function ServiceDetailPage() {
  const { slug } = useParams();
  const s = serviceBySlug(slug);
  if (!s) return <Navigate to="/services" replace />;
  const meta = metaForPath(`/sluzby/${s.slug}`)!;
  const others = services.filter((o) => o.slug !== s.slug);

  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} jsonLd={meta.jsonLd} />
      <main className="min-h-screen pt-16">
        <section className="pt-10 pb-16 sm:pt-14 lg:pb-20" aria-labelledby="page-title">
          <div className={`${container} grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12`}>
            <div>
              <Breadcrumbs items={[{ name: "Služby", to: "/services" }, { name: s.name }]} />
              <h1 id="page-title" className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
                {s.h1}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-[1.6] text-muted-foreground">{s.intro}</p>
              <div className="mt-8 border-t border-border pt-6">
                <p className="text-sm text-subtle-foreground">Cena</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.01em] tabular-nums text-foreground">{s.price}</p>
                <p className="mt-2 max-w-md text-sm leading-[1.6] text-muted-foreground">{s.priceNote}</p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={s.inquiry} className={btnPrimary}>
                  Zadat poptávku
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
                </Link>
                <Link to="/contact" className={btnSecondary}>Napsat nebo zavolat</Link>
              </div>
            </div>
            <Scene3D variant={sceneFor[s.slug]} start="top 80%" end="bottom 30%" className="h-64 sm:h-80 lg:h-[28rem]" />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="includes">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <H2 id="includes">Co dostanete</H2>
            <CheckList items={s.includes} label={`Co obsahuje: ${s.name}`} />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="process">
          <div className={container}>
            <H2 id="process">Jak to probíhá</H2>
            <div className="mt-10"><Steps steps={s.process} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="examples">
          <div className={container}>
            <H2 id="examples">Ukázky z praxe</H2>
            <div className="mt-10"><ExampleProjects titles={s.projects} note={s.projectsNote} /></div>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="industries">
          <div className={container}>
            <H2 id="industries">Pro koho to stavím nejčastěji</H2>
            <ul className="mt-10 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {s.industries.map((slug) => industryBySlug(slug)).filter(Boolean).map((ind) => (
                <li key={ind!.slug} className="border-t border-border">
                  <Link to={`/obory/${ind!.slug}`} className="group flex min-h-16 items-center justify-between gap-4 py-4">
                    <span>
                      <span className="block font-medium text-foreground underline-offset-4 group-hover:underline">{ind!.name}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">{ind!.teaser}</span>
                    </span>
                    <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="faq">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <H2 id="faq">Časté otázky</H2>
            <FaqList faq={s.faq} />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="other">
          <div className={container}>
            <H2 id="other">Další služby</H2>
            <ul className="mt-10 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {others.map((o) => (
                <li key={o.slug} className="border-t border-border">
                  <Link to={`/sluzby/${o.slug}`} className="group flex min-h-16 items-center justify-between gap-4 py-4">
                    <span className="font-medium text-foreground underline-offset-4 group-hover:underline">{o.name}</span>
                    <span className="flex items-center gap-3 text-sm tabular-nums text-muted-foreground">
                      {o.price}
                      <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
                    </span>
                  </Link>
                </li>
              ))}
              <li className="border-t border-border">
                <Link to={CARE_PATH} className="group flex min-h-16 items-center justify-between gap-4 py-4">
                  <span className="font-medium text-foreground underline-offset-4 group-hover:underline">Péče o web</span>
                  <span className="flex items-center gap-3 text-sm tabular-nums text-muted-foreground">
                    od {formatMonthly(priceOf(carePlans[0]))} měsíčně
                    <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </section>

        <ClosingCta
          title="Probereme to na krátkém hovoru"
          text="Napište, co potřebujete. Do 24 hodin se vám ozvu s orientační cenou."
          to={s.inquiry}
          label="Zadat poptávku"
        />
      </main>
      <Footer />
    </>
  );
}
