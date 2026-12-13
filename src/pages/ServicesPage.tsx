import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { SectionHeader } from "@/components/SectionHeader";
import { ServiceCards, ServiceExtras } from "@/components/Services";
import { metaForPath } from "@/data/pages";

export function ServicesPage() {
  const meta = metaForPath("/services")!;
  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} />
      <main className="min-h-screen pt-16" role="main">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
          <SectionHeader
            as="h1"
            label="Služby a ceny"
            title="Co pro vás můžu postavit"
            description="Každý projekt vyžaduje jiný přístup. Podívejte se, s čím vám mohu pomoci, a nechte si připravit cenovou nabídku na míru."
          />
          <h2 className="sr-only">Služby a ceny</h2>
          <ServiceCards />
          <ServiceExtras />
        </div>
      </main>
      <Footer />
    </>
  );
}
