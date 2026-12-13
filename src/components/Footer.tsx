import { Link } from "react-router-dom";
import { Github, Linkedin } from "lucide-react";
import { Logo } from "./Logo";

// Only the key pages: the tools and side pages are linked from the pages themselves (ToolShelf).
const footerLinks = [
  { label: "Projekty", href: "/projects" },
  { label: "Služby", href: "/services" },
  { label: "Kontakt", href: "/contact" },
  { label: "Klientská zóna", href: "/klient" },
];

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

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border" role="contentinfo">
      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link to="/" aria-label="Denis Řezníček, domovská stránka" className="inline-flex min-h-11 items-center">
              <Logo height={24} />
            </Link>
            <a href="mailto:denis@reznicek.xyz" className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              denis@reznicek.xyz
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <nav aria-label="Odkazy v patičce">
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
            <ul className="-mx-2 flex items-center" aria-label="Profily">
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} profil`}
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
          <p className="text-sm text-subtle-foreground">© {currentYear} Denis Řezníček, Praha</p>
          <nav className="flex flex-wrap gap-x-5" aria-label="Právní dokumenty">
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
