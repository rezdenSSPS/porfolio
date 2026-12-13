import { Link } from "react-router-dom";
import { Logo } from "./Logo";

const footerLinks = [
  { label: "Projekty", href: "/projects" },
  { label: "O mně", href: "/about" },
  { label: "Služby", href: "/services" },
  { label: "Obory", href: "/obory" },
  { label: "Ukázky webů", href: "/ukazky" },
  { label: "Poptávka", href: "/poptavka" },
  { label: "Rezervace hovoru", href: "/rezervace" },
  { label: "Audit webu zdarma", href: "/audit-webu" },
  { label: "Kolik vás stojí starý web", href: "/kalkulacka" },
  { label: "Kontakt", href: "/contact" },
  { label: "Klientská zóna", href: "/klient" },
];

const socialLinks = [
  { href: "https://www.linkedin.com/in/denis-řezníček-151b6a3ab", label: "LinkedIn" },
  { href: "https://github.com/rezdenSSPS", label: "GitHub" },
];

const legalLinks = [
  { href: "/zasady-ochrany-osobnich-udaju.html", label: "Ochrana osobních údajů" },
  { href: "/obchodni-podminky.html", label: "Obchodní podmínky" },
  { href: "/zasady-pouzivani-cookies.html", label: "Cookies" },
  { href: "/gdpr-informace.html", label: "GDPR" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const linkClass = "inline-flex min-h-11 items-center text-sm text-muted-foreground md:min-h-0 transition-colors hover:text-foreground";

  return (
    <footer className="border-t border-border" role="contentinfo">
      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <div className="col-span-2">
            <Link to="/" aria-label="Denis Řezníček, domovská stránka" className="inline-flex min-h-11 items-center">
              <Logo height={28} />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-[1.6] text-muted-foreground">
              Weby a webové aplikace na míru pro firmy. Praha, Česká republika.
            </p>
            <a href="mailto:denis@reznicek.xyz" className="mt-2 inline-flex min-h-11 items-center text-sm text-foreground underline-offset-4 hover:underline">
              denis@reznicek.xyz
            </a>
          </div>

          <nav aria-label="Odkazy v patičce">
            <p className="text-sm font-medium text-foreground">Stránky</p>
            <ul className="mt-2 md:mt-4 md:space-y-3">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className={linkClass}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-sm font-medium text-foreground">Profily</p>
            <ul className="mt-2 md:mt-4 md:space-y-3">
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-subtle-foreground">© {currentYear} Denis Řezníček</p>
          <nav className="flex flex-wrap gap-x-6" aria-label="Právní dokumenty">
            {legalLinks.map((l) => (
              <a key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-sm text-subtle-foreground transition-colors hover:text-foreground md:min-h-0">
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
