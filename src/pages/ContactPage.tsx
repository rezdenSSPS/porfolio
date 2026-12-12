import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Contact } from "@/components/Contact";

export function ContactPage() {
  return (
    <>
      <Navbar />
      <SEO
        title="Kontakt"
        description="Máte zájem o spolupráci nebo potřebujete nový web? Kontaktujte mě - Denis Řezníček, web designer a developer z Prahy. Email: denis@reznicek.xyz, Tel: +420 776 523 655."
        keywords="kontakt, spolupráce, poptávka, web na míru, Praha, Denis Řezníček"
      />
      <main className="min-h-screen" role="main">
        <Contact asPage />
      </main>
      <Footer />
    </>
  );
}
