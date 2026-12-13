import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { SectionHeader } from "@/components/SectionHeader";
import { ServiceCards, ServiceExtras } from "@/components/Services";
import { metaForPath } from "@/data/pages";
import { useLang } from "@/lib/i18n";

export function ServicesPage() {
  const en = useLang() === "en";
  const meta = metaForPath(en ? "/en/services" : "/services")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} />
      <main className="min-h-screen pt-16" role="main">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
          <SectionHeader
            as="h1"
            label={en ? "Services and pricing" : "Služby a ceny"}
            title={en ? "What I can build for you" : "Co pro vás můžu postavit"}
            description={en ? "Every project needs a different approach. See what I can help with, then get a fixed quote tailored to you. Prices in US dollars." : "Každý projekt vyžaduje jiný přístup. Podívejte se, s čím vám mohu pomoci, a nechte si připravit cenovou nabídku na míru."}
          />
          <h2 className="sr-only">{en ? "Services and pricing" : "Služby a ceny"}</h2>
          <ServiceCards />
          <ServiceExtras />
        </div>
      </main>
      <Footer />
    </>
  );
}
