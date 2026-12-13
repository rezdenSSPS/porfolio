import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Breadcrumbs, FaqList, H2, Steps, btnSecondary, container, sectionY } from "@/components/landing";
import { metaForPath } from "@/data/pages";
import { CARE_PATH, careFaq, careMeta, careProcess, carePlans, CARE_DISCOUNT, formatMonthly, priceOf, type CarePlan } from "@/data/carePlan";

const inputClass =
  "w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none";
const labelClass = "mb-2 block text-sm font-medium text-foreground";

const btnFull =
  "btn-press inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium";

export function CarePlanPage() {
  const meta = metaForPath(CARE_PATH)!;
  const [plan, setPlan] = useState<CarePlan["id"]>("firma");
  const [form, setForm] = useState({ url: "", name: "", email: "", phone: "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const orderRef = useRef<HTMLElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  const chosen = carePlans.find((p) => p.id === plan)!;
  const discountPct = Math.round(CARE_DISCOUNT * 100);

  const pick = (id: CarePlan["id"]) => {
    setPlan(id);
    orderRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    window.setTimeout(() => urlRef.current?.focus({ preventScroll: true }), 400);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      setStatus("success");
      return;
    }
    setStatus("sending");
    setError("");
    const price = `${formatMonthly(priceOf(chosen))} měsíčně${CARE_DISCOUNT ? ` (po slevě ${discountPct} %, běžně ${formatMonthly(chosen.price)})` : ""}`;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          subject: `Péče o web: ${chosen.name}, ${price}`,
          message: form.message.trim() || "(bez zprávy, vše je v odpovědích výše)",
          details: [
            { label: "Služba", value: "Péče o web" },
            { label: "Balíček", value: `${chosen.name}, ${price}` },
            { label: "Web", value: form.url.trim() || "Zatím nemám" },
          ],
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (result.success) setStatus("success");
      else {
        setStatus("error");
        setError(result.error || "Objednávku se nepodařilo odeslat.");
      }
    } catch {
      setStatus("error");
      setError("Objednávku se nepodařilo odeslat. Zkuste to prosím znovu.");
    }
  };

  return (
    <>
      <Navbar />
      <SEO rawTitle title={meta.title} description={meta.description} ogImage={meta.ogImage} jsonLd={meta.jsonLd} />
      <main className="min-h-screen pt-16">
        <section className="pt-10 pb-16 sm:pt-14 lg:pb-20" aria-labelledby="page-title">
          <div className={container}>
            <Breadcrumbs items={[{ name: "Služby", to: "/services" }, { name: "Péče o web" }]} />
            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
              <div>
                <h1 id="page-title" className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
                  {careMeta.h1}
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-[1.6] text-muted-foreground">{careMeta.intro}</p>
              </div>
              <p className="text-sm leading-[1.6] text-muted-foreground lg:pb-1.5 lg:text-right">
                {CARE_DISCOUNT > 0 && (
                  <span className="mb-3 inline-block rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent-ink">
                    Teď sleva {discountPct} % na všechny balíčky
                  </span>
                )}
                <br />
                Měsíční platba, bez závazku.
                <br />
                Zrušit jde kdykoli.
              </p>
            </div>

            {/* Plans */}
            <ul className="mt-12 grid grid-cols-1 border-t border-border lg:grid-cols-3" aria-label="Balíčky péče o web">
              {carePlans.map((p, i) => (
                <li
                  key={p.id}
                  className={`flex flex-col border-b border-border py-8 lg:border-b-0 lg:px-8 lg:py-10 ${i > 0 ? "lg:border-l" : "lg:pl-0"} ${i === carePlans.length - 1 ? "lg:pr-0" : ""}`}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="text-xl font-medium text-foreground">{p.name}</h2>
                    {p.popular && (
                      <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent-ink">Nejčastější volba</span>
                    )}
                  </div>
                  <p className="mt-2 min-h-[3rem] text-sm leading-[1.6] text-muted-foreground">{p.forWho}</p>
                  <p className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-4xl font-medium tracking-[-0.02em] tabular-nums text-foreground">{formatMonthly(priceOf(p))}</span>
                    <span className="text-sm text-muted-foreground">měsíčně</span>
                    {CARE_DISCOUNT > 0 && (
                      <span className="text-sm tabular-nums text-subtle-foreground">
                        <span className="sr-only">Běžná cena </span>
                        <s>{formatMonthly(p.price)}</s>
                      </span>
                    )}
                  </p>
                  <p className="mt-2 text-sm text-subtle-foreground">{p.summary}</p>
                  <ul className="mt-6 flex-1 space-y-3" aria-label={`Co obsahuje balíček ${p.name}`}>
                    {p.includes.map((it) => (
                      <li key={it} className="flex items-start gap-3 text-sm leading-[1.5] text-foreground">
                        <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent-ink" aria-hidden="true" />
                        {it}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => pick(p.id)}
                    aria-label={`Objednat balíček ${p.name}`}
                    className={`${btnFull} mt-8 ${
                      p.popular
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "border border-border bg-card text-foreground hover:bg-secondary"
                    }`}
                  >
                    Objednat {p.name}
                    <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={sectionY} aria-labelledby="process">
          <div className={container}>
            <H2 id="process">Jak začneme</H2>
            <div className="mt-10"><Steps steps={careProcess} /></div>
          </div>
        </section>

        <section ref={orderRef} className={`${sectionY} scroll-mt-16`} aria-labelledby="order">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <div>
              <H2 id="order">Objednat péči</H2>
              <p className="mt-4 max-w-sm leading-[1.6] text-muted-foreground">
                Do 24 hodin se ozvu, web zkontroluji a domluvíme začátek. Platit začnete až od prvního měsíce péče.
              </p>
            </div>

            {status === "success" ? (
              <div className="border-t border-border pt-6" role="status">
                <p className="text-2xl font-medium text-foreground">Děkuji, objednávka je u mě.</p>
                <p className="mt-3 max-w-lg leading-[1.6] text-muted-foreground">
                  Balíček {chosen.name} za {formatMonthly(priceOf(chosen))} měsíčně. Do 24 hodin se vám ozvu na {form.email || "váš e-mail"}.
                </p>
                <Link to="/" className={`${btnSecondary} mt-6`}>Zpět na úvod</Link>
              </div>
            ) : (
              <form onSubmit={submit} className="border-t border-border pt-6">
                <fieldset>
                  <legend className={labelClass}>Balíček</legend>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {carePlans.map((p) => (
                      <label
                        key={p.id}
                        className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                          plan === p.id ? "border-foreground bg-card" : "border-border hover:border-foreground/60"
                        }`}
                      >
                        <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
                        <span className="font-medium text-foreground">{p.name}</span>
                        <span className="text-sm tabular-nums text-muted-foreground">{formatMonthly(priceOf(p))}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="absolute left-[-9999px]" aria-hidden="true">
                  <label htmlFor="care-website">Nevyplňujte toto pole</label>
                  <input id="care-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="care-url" className={labelClass}>
                      Adresa webu <span className="font-normal text-subtle-foreground">(pokud už ho máte)</span>
                    </label>
                    <input id="care-url" ref={urlRef} inputMode="url" autoComplete="url" className={inputClass} placeholder="www.vasefirma.cz"
                      value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="care-name" className={labelClass}>Jméno a příjmení</label>
                      <input id="care-name" required autoComplete="name" className={inputClass} placeholder="Jan Novák"
                        value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div>
                      <label htmlFor="care-phone" className={labelClass}>Telefon</label>
                      <input id="care-phone" type="tel" required autoComplete="tel" className={inputClass} placeholder="+420 777 123 456"
                        value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="care-email" className={labelClass}>E-mail</label>
                    <input id="care-email" type="email" required autoComplete="email" className={inputClass} placeholder="jan@firma.cz"
                      value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="care-message" className={labelClass}>
                      Poznámka <span className="font-normal text-subtle-foreground">(nepovinné)</span>
                    </label>
                    <textarea id="care-message" rows={3} className={`${inputClass} h-auto resize-none py-3 leading-[1.6]`}
                      placeholder="Na čem web běží, co vás na něm trápí, od kdy chcete začít"
                      value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                  </div>
                </div>

                {status === "error" && (
                  <p className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
                    {error}
                  </p>
                )}

                <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    {chosen.name}, <span className="tabular-nums text-foreground">{formatMonthly(priceOf(chosen))}</span> měsíčně{CARE_DISCOUNT > 0 && ` po slevě ${discountPct} %`}
                  </p>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="btn-press inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending" ? "Odesílám" : "Odeslat objednávku"}
                    {status !== "sending" && <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />}
                  </button>
                </div>
                <p className="mt-4 text-xs leading-[1.6] text-subtle-foreground">
                  Odesláním nic neplatíte. Péči spustíme, až spolu domluvíme detaily.
                </p>
              </form>
            )}
          </div>
        </section>

        <section className={sectionY} aria-labelledby="faq">
          <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <H2 id="faq">Časté otázky</H2>
            <FaqList faq={careFaq} />
          </div>
        </section>

        <section className={sectionY} aria-labelledby="new-web">
          <div className={`${container} grid grid-cols-1 items-end gap-8 lg:grid-cols-[1.4fr_1fr]`}>
            <div>
              <H2 id="new-web">Web ještě nemáte, nebo potřebuje nový?</H2>
              <p className="mt-4 max-w-xl text-lg leading-[1.6] text-muted-foreground">
                Postavím vám nový a péči k němu můžete přidat hned od spuštění.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link to="/sluzby/weby" className={btnSecondary}>Tvorba webů</Link>
              <Link to="/poptavka?typ=web" className="btn-press inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Spočítat cenu webu
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
