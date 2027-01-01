import { Link } from "react-router-dom";
import { Github, Linkedin } from "lucide-react";
import { Logo } from "./Logo";
import { lp, useLang } from "@/lib/i18n";

// Only the key pages: the tools and side pages are linked from the pages themselves (ToolShelf).
const copy = {
  cs: {
    links: [
      { label: "Projekty", href: "/projects" },
      { label: "Služby", href: "/services" },
      { label: "Kontakt", href: "/contact" },
      { label: "Klientská zóna", href: "/klient" },
    ],
    home: "Denis Řezníček, domovská stránka",
    footerNav: "Odkazy v patičce",
    profiles: "Profily",
    profile: "profil",
    place: "Praha",
    studio: "Spoluzakladatel webového studia",
    legalNav: "Právní dokumenty",
  },
  en: {
    links: [
      { label: "Work", href: "/en/projects" },
      { label: "Services", href: "/en/services" },
      { label: "Contact", href: "/en/contact" },
      { label: "Česky", href: "/" },
    ],
    home: "Denis Řezníček, home page",
    footerNav: "Footer links",
    profiles: "Profiles",
    profile: "profile",
    place: "Prague, Czech Republic",
    studio: "Co-founder of the web studio",
    legalNav: "Legal documents, in Czech",
  },
};

const socialLinks = [
  { href: "https://www.linkedin.com/in/denis-řezníček-151b6a3ab", label: "LinkedIn", icon: Linkedin },
  { href: "https://github.com/rezdenSSPS", label: "GitHub", icon: Github },
];

const legalLinks = [
  { href: "/zasady-ochrany-osobnich-udaju.html", label: "Ochrana osobních údajů" },
  { href: "/obchodni-podminky.html", label: "Obchodní podmínky" },
  { href: "/zasady-pouzivani-cookies.html", label: "Cookies" },
  { href: "/gdpr-informace.html", label: "GDPR" },
];

// The legal documents exist in Czech only; the English labels say so.
const legalLinksEn = [
  { href: "/zasady-ochrany-osobnich-udaju.html", label: "Privacy (CZ)" },
  { href: "/obchodni-podminky.html", label: "Terms (CZ)" },
  { href: "/zasady-pouzivani-cookies.html", label: "Cookies (CZ)" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const lang = useLang();
  const t = copy[lang];
  const footerLinks = t.links;

  return (
    <footer className="border-t border-border" role="contentinfo">
      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link to={lp("/", lang)} aria-label={t.home} className="inline-flex min-h-11 items-center">
              <Logo height={24} />
            </Link>
            <a href="mailto:denis@reznicek.xyz" className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              denis@reznicek.xyz
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <nav aria-label={t.footerNav}>
              <ul className="flex flex-wrap gap-x-6">
                {footerLinks.map((link) => (
                  <li key={link.label}>
                    <Link to={link.href} className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <ul className="-mx-2 flex items-center" aria-label={t.profiles}>
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} ${t.profile}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-subtle-foreground">
            © {currentYear} Denis Řezníček, {t.place}. {t.studio}{" "}
            <a href={lang === "en" ? "https://lwkstudio.com/en" : "https://lwkstudio.com/"} className="underline underline-offset-4 transition-colors hover:text-foreground">
              Lowkey Studio
            </a>
          </p>
          <nav className="flex flex-wrap gap-x-5" aria-label={t.legalNav}>
            {(lang === "en" ? legalLinksEn : legalLinks).map((l) => (
              <a key={l.href} href={l.href} hrefLang="cs" className="inline-flex min-h-11 items-center text-sm text-subtle-foreground transition-colors hover:text-foreground md:min-h-0">
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
