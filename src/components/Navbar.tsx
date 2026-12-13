import { Linkedin, Github, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";

const navLinks = [
  { name: "Projekty", href: "/projects" },
  { name: "O mně", href: "/about" },
  { name: "Služby", href: "/services" },
  { name: "Obory", href: "/obory" },
  { name: "Ukázky", href: "/ukazky" },
];

const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/denis-řezníček-151b6a3ab", icon: Linkedin },
  { label: "GitHub", href: "https://github.com/rezdenSSPS", icon: Github },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-1.5 text-sm transition-colors ${
      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/90 backdrop-blur-md"
      role="navigation"
      aria-label="Hlavní navigace"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex min-h-11 items-center" aria-label="Denis Řezníček, domovská stránka">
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
                aria-label={`${label} profil`}
              >
                <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
            ))}
            <ThemeToggle />

            <Link
              to="/contact"
              className="ml-3 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 btn-press"
            >
              Kontakt
            </Link>
          </div>

          {/* Mobile button */}
          <button
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground md:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? "Zavřít menu" : "Otevřít menu"}
          >
            {isOpen ? <X size={20} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.5} aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div id="mobile-menu" className="border-t border-border pb-6 pt-2 md:hidden">
            <div className="flex flex-col">
              {[...navLinks, { name: "Kontakt", href: "/contact" }].map((link) => (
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
                  aria-label={`${label} profil`}
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                </a>
              ))}
              <ThemeToggle />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
