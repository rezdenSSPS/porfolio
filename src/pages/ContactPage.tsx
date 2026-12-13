import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Contact } from "@/components/Contact";
import { useLang } from "@/lib/i18n";

export function ContactPage() {
  const en = useLang() === "en";
  return (
    <>
      <Navbar />
      {en ? (
        <SEO
          title="Contact"
          description="Tell me about your project and get a ballpark price within 24 hours. Denis Řezníček, freelance web designer and developer. Email: denis@reznicek.xyz."
          keywords="contact, hire web developer, website quote, freelance developer"
        />
      ) : <SEO
        title="Kontakt"
        description="Máte zájem o spolupráci nebo potřebujete nový web? Kontaktujte mě - Denis Řezníček, web designer a developer z Prahy. Email: denis@reznicek.xyz, Tel: +420 776 523 655."
        keywords="kontakt, spolupráce, poptávka, web na míru, Praha, Denis Řezníček"
      />}
      <main className="min-h-screen" role="main">
        <Contact asPage />
      </main>
      <Footer />
    </>
  );
}
