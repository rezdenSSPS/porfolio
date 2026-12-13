import { Star } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { useLang } from "@/lib/i18n";

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  project?: string;
  rating: number; // 1–5
};

// Skutečné recenze od klientů. Dokud je seznam prázdný, sekce se na webu
// nezobrazuje. Novou recenzi přidej jako další objekt do pole.
const testimonials: Testimonial[] = [
  {
    quote:
      "Spolupráce s Denisem byla skvělá, vše se mnou řešil obratem, i když jsem ho zahltil úkoly a požadavky. Konečná práce odpovídala přesně mým představám a byl jsem maximálně spokojený, mohu jen doporučit. Jeho weby vypadají moderně, přehledně a poradí vám, jak správně kombinovat designové prvky s textem, aby web odpovídal všem standardům, i když jim sami například nerozumíte.",
    name: "Vojta Tuturil",
    role: "Realitní makléř, Praha",
    project: "Web pro realitního makléře",
    rating: 5,
  },
];

// English translation of the same reviews, in the same order. Marked as translated on the page.
const testimonialsEn: Testimonial[] = [
  {
    quote:
      "Working with Denis was great. He handled everything right away, even when I swamped him with tasks and requests. The final result was exactly what I had in mind and I was completely satisfied. I can only recommend him. His websites look modern and clean, and he'll show you how to combine design and text so the site meets every standard, even the ones you don't understand yourself.",
    name: "Vojta Tuturil",
    role: "Real estate agent, Prague",
    project: "Real estate agent website, translated from Czech",
    rating: 5,
  },
];

function Rating({ value }: { value: number }) {
  const en = useLang() === "en";
  return (
    <div className="flex gap-0.5" role="img" aria-label={en ? `Rated ${value} out of 5` : `Hodnocení ${value} z 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          strokeWidth={1.5}
          className={i < value ? "fill-accent text-accent" : "text-input-border"}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function Testimonials() {
  const en = useLang() === "en";
  const list = en ? testimonialsEn : testimonials;
  if (list.length === 0) return null;
  const single = list.length === 1;

  return (
    <section id="testimonials" className="border-t border-border py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <SectionHeader title={en ? "What clients say" : "Co říkají klienti"} />

        <div className={single ? "" : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"}>
          {list.map((item) => (
            <figure
              key={item.name}
              className={`flex flex-col rounded-2xl border border-border bg-card ${
                single ? "p-8 sm:p-12 lg:grid lg:grid-cols-[1fr_2.2fr] lg:gap-16" : "p-8"
              }`}
            >
              <figcaption className={single ? "order-first mb-8 lg:mb-0" : "order-last mt-8"}>
                <Rating value={item.rating} />
                <p className="mt-4 font-medium text-foreground">{item.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.role}</p>
                {item.project && (
                  <p className="mt-3 font-mono text-xs text-subtle-foreground">{item.project}</p>
                )}
              </figcaption>
              <blockquote
                className={`text-foreground ${
                  single ? "text-xl leading-[1.6] sm:text-2xl sm:leading-[1.5] tracking-[-0.01em]" : "leading-[1.7]"
                }`}
              >
                {en ? `“${item.quote}”` : `„${item.quote}“`}
              </blockquote>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
