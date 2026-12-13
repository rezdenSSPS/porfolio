import { Linkedin, Github, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { lp, switchPath, useLang } from "@/lib/i18n";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";

const copy = {
  cs: {
    links: [
      { name: "Projekty", href: "/projects" },
      { name: "O mně", href: "/about" },
      { name: "Služby", href: "/services" },
      { name: "Obory", href: "/obory" },
      { name: "Ukázky", href: "/ukazky" },
    ],
    contact: { name: "Kontakt", href: "/contact" },
    nav: "Hlavní navigace",
    home: "Denis Řezníček, domovská stránka",
    profile: "profil",
    open: "Otevřít menu",
    close: "Zavřít menu",
  },
  en: {
    links: [
      { name: "Work", href: "/en/projects" },
      { name: "About", href: "/en/about" },
      { name: "Services", href: "/en/services" },
    ],
    contact: { name: "Contact", href: "/en/contact" },
    nav: "Main navigation",
    home: "Denis Řezníček, home page",
    profile: "profile",
    open: "Open menu",
    close: "Close menu",
  },
};

/** CS / EN switch: goes to the same page in the other language when it exists. */
function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const { pathname } = useLocation();
  const other = lang === "cs" ? "en" : "cs";
  return (
    <Link
      to={switchPath(pathname, other)}
      hrefLang={other}
      lang={other}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground ${className}`}
      aria-label={other === "en" ? "English version" : "Česká verze"}
    >
      {other.toUpperCase()}
    </Link>
  );
}

const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/denis-řezníček-151b6a3ab", icon: Linkedin },
  { label: "GitHub", href: "https://github.com/rezdenSSPS", icon: Github },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const lang = useLang();
  const t = copy[lang];
  const navLinks = t.links;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-1.5 text-sm transition-colors ${
      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/90 backdrop-blur-md"
      role="navigation"
      aria-label={t.nav}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to={lp("/", lang)} className="flex min-h-11 items-center" aria-label={t.home}>
            <Logo height={28} />
          </Link>

          {/* Desktop */}
          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <NavLink key={link.href} to={link.href} className={linkClass}>
                {link.name}
              </NavLink>
            ))}

            <div className="mx-3 h-4 w-px bg-border" aria-hidden="true" />

            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                aria-label={`${label} ${t.profile}`}
              >
                <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
            ))}
            <ThemeToggle />
            <LangSwitch />

            <Link
              to={t.contact.href}
              className="ml-3 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 btn-press"
            >
              {t.contact.name}
            </Link>
          </div>

          {/* Mobile button */}
          <button
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground md:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? t.close : t.open}
          >
            {isOpen ? <X size={20} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.5} aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div id="mobile-menu" className="border-t border-border pb-6 pt-2 md:hidden">
            <div className="flex flex-col">
              {[...navLinks, t.contact].map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `flex h-11 items-center text-base ${isActive ? "text-foreground" : "text-muted-foreground"}`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-1 border-t border-border pt-4">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                  aria-label={`${label} ${t.profile}`}
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                </a>
              ))}
              <ThemeToggle />
              <LangSwitch className="h-11 min-w-11" />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
