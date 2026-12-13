import { Mail, Phone, MapPin, Linkedin, Github, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { SectionHeader } from "./SectionHeader";
import { Scene3D } from "./Scene3D";

export function Contact({ asPage = false }: { asPage?: boolean }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState('');
  // Honeypot: skryté pole, které vyplní jen boti. Lidé ho nevidí.
  const [honeypot, setHoneypot] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Bot vyplnil skryté pole – tvařme se jako úspěch, ale nic neodesílejme.
    if (honeypot) {
      setFormStatus('success');
      return;
    }

    setFormStatus('sending');
    setFormError('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setFormStatus('success');
        setFormData({ name: '', phone: '', email: '', subject: '', message: '' });
      } else {
        setFormStatus('error');
        setFormError(result.error || 'Nepodařilo se odeslat zprávu');
      }
    } catch {
      setFormStatus('error');
      setFormError('Nepodařilo se odeslat zprávu. Zkuste to prosím znovu.');
    }
  };

  const contactInfo = [
    { icon: Mail, label: "Email", value: "denis@reznicek.xyz", href: "mailto:denis@reznicek.xyz" },
    { icon: Phone, label: "Telefon", value: "+420 776 523 655", href: "tel:+420776523655" },
    {
      icon: MapPin,
      label: "Lokalita",
      value: "Praha, Česká republika",
      href: "https://maps.google.com/?q=Praha,Česká+republika",
    },
  ];

  const socials = [
    { icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/denis-řezníček-151b6a3ab" },
    { icon: Github, label: "GitHub", href: "https://github.com/rezdenSSPS" },
  ];

  const inputClass =
    "w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none focus-visible:outline-none";
  const labelClass = "mb-2 block text-sm font-medium text-foreground";

  return (
    <section
      id="contact"
      className={asPage ? "pt-16" : "border-t border-border"}
    >
      <div className={`mx-auto max-w-6xl px-6 lg:px-8 ${asPage ? "py-20 lg:py-24" : "py-16 sm:py-24 lg:py-32"}`}>
        <SectionHeader
          as={asPage ? "h1" : "h2"}
          label="Kontakt"
          title="Pojďme spolu něco postavit"
          description="Máte nápad na projekt nebo potřebujete nový web? Napište mi pár vět a do 24 hodin se vám ozvu."
        />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          {/* Contact info */}
          <div>
            <ul>
              {contactInfo.map((item) => (
                <li key={item.label} className="border-t border-border last:border-b">
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group flex items-center gap-4 py-5"
                  >
                    <item.icon size={18} strokeWidth={1.5} className="shrink-0 text-subtle-foreground" aria-hidden="true" />
                    <span className="w-20 shrink-0 text-sm text-muted-foreground">{item.label}</span>
                    <span className="text-foreground underline-offset-4 group-hover:underline">{item.value}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex items-center gap-2">
              {socials.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-sm text-foreground transition-colors hover:bg-secondary"
                >
                  <Icon size={16} strokeWidth={1.5} className="text-subtle-foreground" aria-hidden="true" />
                  {label}
                </a>
              ))}
            </div>

            <ul className="mt-10 border-t border-border">
              {[
                { to: "/rezervace", title: "Rezervovat 15minutový hovor", text: "Vyberte si čas, zavolám vám" },
                { to: "/poptavka", title: "Spočítat orientační cenu", text: "Pět otázek, cena hned" },
              ].map((l) => (
                <li key={l.to} className="border-b border-border">
                  <Link to={l.to} className="group flex items-center justify-between gap-4 py-4">
                    <span>
                      <span className="block font-medium text-foreground underline-offset-4 group-hover:underline">{l.title}</span>
                      <span className="block text-sm text-muted-foreground">{l.text}</span>
                    </span>
                    <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow shrink-0 text-subtle-foreground" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10 hidden sm:block">
              <Scene3D variant="contact" start="top 95%" end="center 45%" className="h-64 lg:h-72" />
            </div>
          </div>

          {/* Form */}
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            {formStatus === "success" ? (
              <div className="py-12 text-center" role="status">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                  <Check size={20} strokeWidth={1.5} className="text-positive" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-xl font-medium text-foreground">Zpráva je odeslaná</h3>
                <p className="mt-2 text-muted-foreground">Děkuji za zájem. Ozvu se vám do 24 hodin.</p>
                <button
                  onClick={() => setFormStatus("idle")}
                  className="mt-6 text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Poslat další zprávu
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Honeypot against spam bots. Hidden from people. */}
                <div className="absolute left-[-9999px]" aria-hidden="true">
                  <label htmlFor="website">Nevyplňujte toto pole</label>
                  <input
                    type="text"
                    id="website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="contact-name" className={labelClass}>Jméno a příjmení</label>
                  <input
                    type="text"
                    name="name"
                    id="contact-name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={inputClass}
                    placeholder="Jan Novák"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className={labelClass}>Telefon</label>
                    <input
                      type="tel"
                      name="phone"
                      id="contact-phone"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={inputClass}
                      placeholder="+420 777 123 456"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={labelClass}>Email</label>
                    <input
                      type="email"
                      name="email"
                      id="contact-email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={inputClass}
                      placeholder="jan@firma.cz"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className={labelClass}>Předmět</label>
                  <input
                    type="text"
                    name="subject"
                    id="contact-subject"
                    autoComplete="off"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className={inputClass}
                    placeholder="Nový web pro autoservis"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className={labelClass}>Zpráva</label>
                  <textarea
                    name="message"
                    id="contact-message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={5}
                    className={`${inputClass} h-auto resize-none py-3 leading-[1.6]`}
                    placeholder="Co má web umět, do kdy ho potřebujete a jaký máte rozpočet"
                    required
                  />
                </div>

                {formStatus === "error" && (
                  <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
                    {formError}
                  </p>
                )}

                <div className="flex flex-col-reverse items-start gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-subtle-foreground">Všechna pole jsou povinná</p>
                  <button
                    type="submit"
                    disabled={formStatus === "sending"}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 btn-press disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {formStatus === "sending" ? "Odesílám" : "Odeslat zprávu"}
                    {formStatus !== "sending" && <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
