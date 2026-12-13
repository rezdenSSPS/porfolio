import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import type { EstimateData } from "@/components/three/scenes";
import {
  CONTENT, DESIGN, KINDS, TIMELINE, describe, emptyAnswers, estimate, formatKc, formatRange,
  type Answers, type Kind, type Option,
} from "@/lib/estimate";

const STEPS = ["Typ projektu", "Rozsah", "Funkce", "Design a termín", "Kontakt"] as const;

const inputClass =
  "w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none";
const labelClass = "mb-2 block text-sm font-medium text-foreground";

/** A single-choice row with a radio dot, for the scope / design / timeline questions. */
function Choice({ option, selected, onSelect, name, extra }: {
  option: Option; selected: boolean; onSelect: () => void; name: string; extra?: string;
}) {
  return (
    <label
      className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors ${
        selected ? "border-foreground bg-secondary" : "border-input-border bg-input hover:border-foreground/60"
      }`}
    >
      <input type="radio" name={name} checked={selected} onChange={onSelect} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border peer-focus-visible:ring-2 peer-focus-visible:ring-foreground/40 ${
          selected ? "border-foreground" : "border-input-border"
        }`}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-foreground" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] text-foreground">{option.label}</span>
        {option.hint && <span className="mt-0.5 block text-sm text-muted-foreground">{option.hint}</span>}
      </span>
      {extra && <span className="shrink-0 pt-0.5 font-mono text-xs text-subtle-foreground">{extra}</span>}
    </label>
  );
}

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-foreground">{legend}</legend>
      <div className="grid gap-2">{children}</div>
    </fieldset>
  );
}

export function InquiryPage() {
  const [params] = useSearchParams();
  const initialKind = KINDS.some((k) => k.id === params.get("typ")) ? (params.get("typ") as Kind) : null;
  const obor = params.get("obor")?.slice(0, 80) ?? "";

  const [answers, setAnswers] = useState<Answers>({ ...emptyAnswers, kind: initialKind });
  const [step, setStep] = useState(initialKind ? 1 : 0);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", company: "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const kind = KINDS.find((k) => k.id === answers.kind) ?? null;
  const range = estimate(answers);

  // Move focus to the new step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepHeading.current?.focus({ preventScroll: true });
    const top = stepHeading.current?.getBoundingClientRect().top ?? 0;
    if (top < 80 || top > window.innerHeight * 0.6) {
      window.scrollTo({ top: window.scrollY + top - 120, behavior: "smooth" });
    }
  }, [step, status]);

  const sceneData = useMemo<EstimateData>(
    () => ({
      kind: answers.kind,
      blocks: answers.features.length,
      size: kind ? Math.max(0, kind.sizes.findIndex((s) => s.id === answers.size)) : 0,
      step: step / (STEPS.length - 1),
    }),
    [answers.kind, answers.features.length, answers.size, kind, step],
  );

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => setAnswers((a) => ({ ...a, [key]: value }));
  const pickKind = (id: Kind) => {
    // switching type clears the answers that belong to the old type
    setAnswers((a) => (a.kind === id ? a : { ...a, kind: id, size: null, features: [] }));
    setStep(1);
  };
  const toggleFeature = (id: string) =>
    setAnswers((a) => ({ ...a, features: a.features.includes(id) ? a.features.filter((f) => f !== id) : [...a.features, id] }));

  const canNext = [!!answers.kind, !!answers.size, true, !!answers.design && !!answers.content && !!answers.timeline, true][step];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      setStatus("success");
      return;
    }
    setStatus("sending");
    setError("");
    const details = describe(answers);
    if (obor) details.unshift({ label: "Obor", value: obor });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contact,
          message: contact.message.trim() || "(bez zprávy, vše je v odpovědích výše)",
          subject: `Poptávka: ${kind?.label ?? "projekt"}${range ? `, ${formatRange(range)}` : ""}`,
          details,
          estimate: range ? formatRange(range) : undefined,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (result.success) setStatus("success");
      else {
        setStatus("error");
        setError(result.error || "Poptávku se nepodařilo odeslat.");
      }
    } catch {
      setStatus("error");
      setError("Poptávku se nepodařilo odeslat. Zkuste to prosím znovu.");
    }
  };

  const summary = describe(answers);

  return (
    <>
      <Navbar />
      <SEO
        title="Poptávka a orientační cena"
        description="Odpovězte na pár otázek o svém webu, e-shopu nebo aplikaci a hned uvidíte orientační cenu. Nezávazně, do 24 hodin se vám ozvu s přesnou nabídkou."
        keywords="poptávka webu, cena webu, kolik stojí web, cena e-shopu, cena mobilní aplikace, kalkulačka ceny webu"
        canonical="https://www.reznicek.xyz/poptavka"
      />
      <main className="min-h-screen pt-16">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16 lg:px-8 lg:py-20">
          <Link to="/" className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft size={16} strokeWidth={1.5} className="mr-2" aria-hidden="true" />
            Zpět na hlavní stránku
          </Link>

          <div className="mt-6 max-w-2xl">
            <h1 className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
              Spočítejte si orientační cenu
            </h1>
            <p className="mt-4 text-lg leading-[1.6] text-muted-foreground">
              Pět krátkých otázek. Cenu vidíte hned, přesnou nabídku vám pošlu do 24 hodin.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
            {/* Wizard */}
            <div className="min-w-0">
              {status !== "success" && (
                <ol className="mb-8 grid grid-cols-5 gap-1.5" aria-label="Postup">
                  {STEPS.map((label, i) => (
                    <li key={label} className="min-w-0">
                      <button
                        type="button"
                        disabled={i > step || (i > 0 && !answers.kind)}
                        onClick={() => setStep(i)}
                        aria-current={i === step ? "step" : undefined}
                        className="group block w-full text-left disabled:cursor-default"
                      >
                        <span className={`block h-1 rounded-full transition-colors ${i <= step ? "bg-accent" : "bg-border"}`} />
                        <span className={`mt-2 hidden truncate text-xs sm:block ${i === step ? "text-foreground" : "text-subtle-foreground group-enabled:group-hover:text-foreground"}`}>
                          {label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}

              <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                {status === "success" ? (
                  <div className="py-6" role="status">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                      <Check size={20} strokeWidth={1.5} className="text-positive" aria-hidden="true" />
                    </div>
                    <h2 ref={stepHeading} tabIndex={-1} className="mt-5 text-2xl font-medium text-foreground focus:outline-none">
                      Poptávka je odeslaná
                    </h2>
                    <p className="mt-2 max-w-md text-muted-foreground">
                      Děkuji. Shrnutí jsem vám poslal e-mailem a do 24 hodin se ozvu s přesnou nabídkou.
                      Chcete to probrat rovnou? Zarezervujte si krátký hovor.
                    </p>
                    <Link
                      to="/rezervace"
                      className="btn-press mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      <Phone size={16} strokeWidth={1.5} aria-hidden="true" />
                      Rezervovat 15minutový hovor
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate={step < 4}>
                    <p className="font-mono text-xs text-subtle-foreground">
                      Krok {step + 1} z {STEPS.length}
                    </p>

                    {step === 0 && (
                      <>
                        <h2 ref={stepHeading} tabIndex={-1} className="mt-2 text-2xl font-medium text-foreground focus:outline-none">
                          Co potřebujete?
                        </h2>
                        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {KINDS.map((k) => (
                            <button
                              key={k.id}
                              type="button"
                              onClick={() => pickKind(k.id)}
                              aria-pressed={answers.kind === k.id}
                              className={`btn-press flex min-h-28 flex-col items-start rounded-xl border p-5 text-left transition-colors ${
                                answers.kind === k.id ? "border-foreground bg-secondary" : "border-input-border bg-input hover:border-foreground/60"
                              }`}
                            >
                              <span className="text-lg font-medium text-foreground">{k.label}</span>
                              <span className="mt-1 text-sm text-muted-foreground">{k.description}</span>
                              <span className="mt-auto pt-3 font-mono text-xs text-subtle-foreground">od {formatKc(k.base)}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {step === 1 && kind && (
                      <>
                        <h2 ref={stepHeading} tabIndex={-1} className="mt-2 text-2xl font-medium text-foreground focus:outline-none">
                          {kind.sizeQuestion}
                        </h2>
                        <div className="mt-6 grid gap-2" role="radiogroup">
                          {kind.sizes.map((s) => (
                            <Choice key={s.id} name="size" option={s} selected={answers.size === s.id} onSelect={() => set("size", s.id)} />
                          ))}
                        </div>
                      </>
                    )}

                    {step === 2 && kind && (
                      <>
                        <h2 ref={stepHeading} tabIndex={-1} className="mt-2 text-2xl font-medium text-foreground focus:outline-none">
                          Co má {kind.id === "eshop" ? "e-shop" : kind.id === "app" ? "aplikace" : kind.id === "system" ? "systém" : "web"} umět navíc?
                        </h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Vyberte, co se hodí. Responzivní zobrazení, základní SEO a kontaktní formulář jsou v ceně vždy.
                        </p>
                        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {kind.features.map((f) => {
                            const on = answers.features.includes(f.id);
                            return (
                              <button
                                key={f.id}
                                type="button"
                                role="checkbox"
                                aria-checked={on}
                                onClick={() => toggleFeature(f.id)}
                                className={`flex min-h-14 items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                                  on ? "border-foreground bg-secondary" : "border-input-border bg-input hover:border-foreground/60"
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border ${
                                    on ? "border-primary bg-primary" : "border-input-border"
                                  }`}
                                >
                                  {on && <Check className="h-3 w-3 text-primary-foreground" strokeWidth={2} />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-[15px] text-foreground">{f.label}</span>
                                  {f.hint && <span className="mt-0.5 block text-sm text-muted-foreground">{f.hint}</span>}
                                </span>
                                <span className="shrink-0 pt-0.5 font-mono text-xs text-subtle-foreground">+{(f.price / 1000).toLocaleString("cs-CZ")} tis.</span>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}

                    {step === 3 && (
                      <>
                        <h2 ref={stepHeading} tabIndex={-1} className="mt-2 text-2xl font-medium text-foreground focus:outline-none">
                          Design, obsah a termín
                        </h2>
                        <div className="mt-6 space-y-8">
                          <Group legend="Jak to bude s grafikou?">
                            {DESIGN.map((d) => (
                              <Choice key={d.id} name="design" option={d} selected={answers.design === d.id} onSelect={() => set("design", d.id)} />
                            ))}
                          </Group>
                          <Group legend="Texty a fotky">
                            {CONTENT.map((c) => (
                              <Choice
                                key={c.id}
                                name="content"
                                option={c}
                                selected={answers.content === c.id}
                                onSelect={() => set("content", c.id)}
                                extra={c.price ? `+${(c.price / 1000).toLocaleString("cs-CZ")} tis.` : undefined}
                              />
                            ))}
                          </Group>
                          <Group legend="Kdy to potřebujete?">
                            {TIMELINE.map((t) => (
                              <Choice key={t.id} name="timeline" option={t} selected={answers.timeline === t.id} onSelect={() => set("timeline", t.id)} />
                            ))}
                          </Group>
                        </div>
                      </>
                    )}

                    {step === 4 && (
                      <>
                        <h2 ref={stepHeading} tabIndex={-1} className="mt-2 text-2xl font-medium text-foreground focus:outline-none">
                          Kam vám mám poslat nabídku?
                        </h2>
                        <div className="absolute left-[-9999px]" aria-hidden="true">
                          <label htmlFor="wiz-website">Nevyplňujte toto pole</label>
                          <input id="wiz-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                        </div>
                        <div className="mt-6 space-y-5">
                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                              <label htmlFor="wiz-name" className={labelClass}>Jméno a příjmení</label>
                              <input id="wiz-name" required autoComplete="name" className={inputClass} placeholder="Jan Novák"
                                value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
                            </div>
                            <div>
                              <label htmlFor="wiz-company" className={labelClass}>
                                Firma <span className="font-normal text-subtle-foreground">(nepovinné)</span>
                              </label>
                              <input id="wiz-company" autoComplete="organization" className={inputClass} placeholder="Truhlářství Novák"
                                value={contact.company} onChange={(e) => setContact({ ...contact, company: e.target.value })} />
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                              <label htmlFor="wiz-email" className={labelClass}>E-mail</label>
                              <input id="wiz-email" type="email" required autoComplete="email" className={inputClass} placeholder="jan@firma.cz"
                                value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
                            </div>
                            <div>
                              <label htmlFor="wiz-phone" className={labelClass}>Telefon</label>
                              <input id="wiz-phone" type="tel" required autoComplete="tel" className={inputClass} placeholder="+420 777 123 456"
                                value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
                            </div>
                          </div>
                          <div>
                            <label htmlFor="wiz-message" className={labelClass}>
                              Něco dalšího? <span className="font-normal text-subtle-foreground">(nepovinné)</span>
                            </label>
                            <textarea id="wiz-message" rows={4} className={`${inputClass} h-auto resize-none py-3 leading-[1.6]`}
                              placeholder="Odkaz na současný web, weby, které se vám líbí, rozpočet"
                              value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} />
                          </div>
                        </div>
                      </>
                    )}

                    {status === "error" && (
                      <p className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
                        {error}
                      </p>
                    )}

                    <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
                      {step > 0 ? (
                        <button
                          type="button"
                          onClick={() => setStep(step - 1)}
                          className="inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:text-foreground"
                        >
                          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
                          Zpět
                        </button>
                      ) : <span />}
                      {step < 4 ? (
                        step > 0 && (
                          <button
                            type="button"
                            disabled={!canNext}
                            onClick={() => setStep(step + 1)}
                            className="btn-press inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {step === 2 && !answers.features.length ? "Stačí základ" : "Pokračovat"}
                            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />
                          </button>
                        )
                      ) : (
                        <button
                          type="submit"
                          disabled={status === "sending"}
                          className="btn-press inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {status === "sending" ? "Odesílám" : "Odeslat poptávku"}
                          {status !== "sending" && <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="btn-arrow" />}
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>

              {/* On phones the estimate card sits below the form, so the price rides along at the bottom. */}
              {range && status !== "success" && (
                <div className="sticky bottom-0 z-10 -mx-6 mt-4 border-t border-border bg-background/95 px-6 py-3 backdrop-blur lg:hidden">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-muted-foreground">Orientační cena</span>
                    <span className="text-lg font-medium tabular-nums text-foreground">{formatRange(range)}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Live estimate */}
            <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Orientační cena">
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <Scene3D variant="estimate" progress={sceneData.step} data={sceneData} className="-mx-2 -mt-2 h-44 sm:h-56" />
                <p className="mt-2 text-sm text-muted-foreground">Orientační cena</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.01em] tabular-nums text-foreground" aria-live="polite">
                  {range ? formatRange(range) : "Vyberte typ projektu"}
                </p>
                {summary.length > 0 && (
                  <dl className="mt-6 border-t border-border text-sm">
                    {summary.map((d) => (
                      <div key={d.label} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-border py-2.5">
                        <dt className="text-muted-foreground">{d.label}</dt>
                        <dd className="text-foreground">{d.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="mt-6 text-xs leading-[1.6] text-subtle-foreground">
                  Cena slouží pro představu a není závazná. Přesnou nabídku připravím po krátké konzultaci,
                  až budu vědět, co přesně potřebujete.
                </p>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Raději si zavoláme?{" "}
                <Link to="/rezervace" className="font-medium text-foreground underline underline-offset-4">
                  Rezervujte si 15 minut
                </Link>
              </p>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
