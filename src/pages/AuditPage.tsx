import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import type { AuditSceneData } from "@/components/three/toolScenes";
import { SCORE_LABELS, scoreState, type AuditResult, type AuditScores, type CheckState } from "@/lib/audit";

const inputClass =
  "w-full h-12 rounded-lg border border-input-border bg-input px-4 text-base text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none";

const STEPS = ["Načítám stránku", "Měřím rychlost na mobilu", "Kontroluji, jak se web zobrazí na telefonu", "Procházím SEO a přístupnost", "Skládám výsledky"];
const ORDER: (keyof AuditScores)[] = ["performance", "seo", "accessibility", "bestPractices"];

const stateText: Record<CheckState, string> = { good: "text-positive", warn: "text-accent-ink", bad: "text-destructive" };
const stateStroke: Record<CheckState, string> = { good: "var(--positive)", warn: "var(--accent)", bad: "var(--destructive)" };
const stateLabel: Record<CheckState, string> = { good: "v pořádku", warn: "stojí za úpravu", bad: "problém" };

function StateIcon({ state }: { state: CheckState }) {
  const Icon = state === "good" ? Check : state === "warn" ? AlertTriangle : X;
  return <Icon size={16} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${stateText[state]}`} aria-label={stateLabel[state]} />;
}

function Gauge({ label, score }: { label: string; score: number | null }) {
  const st = scoreState(score);
  const r = 26, c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="relative h-16 w-16 shrink-0">
        <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r={r} fill="none" stroke="var(--border)" strokeWidth="5" />
          {score != null && (
            <circle cx="32" cy="32" r={r} fill="none" stroke={stateStroke[st]} strokeWidth="5" strokeLinecap="round"
              strokeDasharray={`${(score / 100) * c} ${c}`} />
          )}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-medium tabular-nums text-foreground">
          {score ?? "–"}
        </span>
      </div>
      <p className="text-sm leading-snug text-muted-foreground">
        <span className="sr-only">{score == null ? "nezměřeno" : `${score} ze 100`}, </span>
        {label}
      </p>
    </div>
  );
}

export function AuditPage() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [step, setStep] = useState(0);
  const [shot, setShot] = useState<HTMLImageElement | null>(null);
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [mail, setMail] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [mailError, setMailError] = useState("");
  const resultRef = useRef<HTMLHeadingElement>(null);

  // the loading steps advance on a timer: PageSpeed gives no progress, the run takes 20 to 40 s
  useEffect(() => {
    if (status !== "loading") return;
    setStep(0);
    const t = setInterval(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), 6000);
    return () => clearInterval(t);
  }, [status]);

  // decode the screenshot before handing it to the 3D phone
  useEffect(() => {
    setShot(null);
    if (!result?.screenshot) return;
    const img = new Image();
    img.onload = () => setShot(img);
    img.src = result.screenshot;
  }, [result?.screenshot]);

  const sceneData = useMemo<AuditSceneData>(
    () => ({
      phase: status === "loading" ? "loading" : status === "done" ? "done" : "idle",
      screenshot: shot,
      scores: ORDER.map((k) => result?.scores[k] ?? null),
    }),
    [status, shot, result],
  );

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || status === "loading") return;
    setStatus("loading");
    setError("");
    setMail("idle");
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const r = await res.json().catch(() => ({}));
      if (!r.success) throw new Error(r.error || "Audit se nepodařil. Zkuste to prosím znovu.");
      setResult(r.data as AuditResult);
      setStatus("done");
      requestAnimationFrame(() => {
        const el = resultRef.current;
        if (!el) return;
        el.focus({ preventScroll: true });
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Audit se nepodařil.");
    }
  };

  const sendMail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result) return;
    setMail("sending");
    setMailError("");
    try {
      const res = await fetch("/api/audit/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: result.id, email, website: honeypot }),
      });
      const r = await res.json().catch(() => ({}));
      if (!r.success) throw new Error(r.error || "E-mail se nepodařilo odeslat.");
      setMail("sent");
    } catch (err) {
      setMail("error");
      setMailError(err instanceof Error ? err.message : "E-mail se nepodařilo odeslat.");
    }
  };

  const host = result ? new URL(result.finalUrl).hostname.replace(/^www\./, "") : "";
  const failing = result ? result.checks.filter((c) => c.state !== "good").length + result.issues.length : 0;

  return (
    <>
      <Navbar />
      <SEO
        title="Audit webu zdarma: rychlost, mobil a SEO"
        description="Zadejte adresu webu a za půl minuty uvidíte, jak rychlý je na mobilu, jak se zobrazí na telefonu a co mu chybí pro Google. Zdarma, bez registrace."
        keywords="audit webu zdarma, test rychlosti webu, kontrola SEO, web na mobilu, PageSpeed"
        canonical="https://www.reznicek.xyz/audit-webu"
      />
      <main className="min-h-screen pt-16">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16 lg:px-8 lg:py-20">
          <Link to="/" className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft size={16} strokeWidth={1.5} className="mr-2" aria-hidden="true" />
            Zpět na hlavní stránku
          </Link>

          <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <h1 className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
                Audit webu zdarma
              </h1>
              <p className="mt-4 max-w-lg text-lg leading-[1.6] text-muted-foreground">
                Zadejte adresu a za půl minuty uvidíte, jak rychlý je váš web na mobilu, jak vypadá na telefonu a co mu chybí pro Google.
              </p>
              <form onSubmit={run} className="mt-8 flex max-w-lg flex-col gap-3 sm:flex-row">
                <label htmlFor="audit-url" className="sr-only">Adresa webu</label>
                <input
                  id="audit-url"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  placeholder="mojefirma.cz"
                  className={inputClass}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="btn-press inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "loading" ? "Měřím" : "Spustit audit"}
                </button>
              </form>
              <div className="mt-3 min-h-6 max-w-lg text-sm" aria-live="polite">
                {status === "loading" ? (
                  <p className="text-muted-foreground">{STEPS[step]}… <span className="text-subtle-foreground">Trvá to 20 až 40 sekund.</span></p>
                ) : status === "error" ? (
                  <p className="text-destructive" role="alert">{error}</p>
                ) : (
                  <p className="text-subtle-foreground">Měří se jako na mobilu, přes Google PageSpeed. Nic neinstalujete.</p>
                )}
              </div>
            </div>
            <Scene3D variant="audit" progress={1} data={sceneData} className="h-64 sm:h-80 lg:h-[26rem]" />
          </div>

          {result && status !== "loading" && (
            <div className="mt-12 border-t border-border pt-10 sm:mt-16">
              <h2 ref={resultRef} tabIndex={-1} className="scroll-mt-24 text-3xl font-medium tracking-[-0.02em] text-foreground focus:outline-none">
                Výsledky pro {host}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {failing ? `Našel jsem ${failing} ${failing === 1 ? "věc, která stojí" : failing < 5 ? "věci, které stojí" : "věcí, které stojí"} za opravu.` : "Audit nenašel nic zásadního. Pěkná práce."}
                {" "}Měřeno {new Date(result.at).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}.
              </p>

              {result.lighthouse ? (
                <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
                  {ORDER.map((k) => <Gauge key={k} label={SCORE_LABELS[k]} score={result.scores[k]} />)}
                </div>
              ) : (
                <p className="mt-6 max-w-2xl rounded-lg border border-border px-5 py-4 text-sm text-muted-foreground">
                  Měření rychlosti od Googlu teď neodpovědělo, takže níže je jen základní kontrola. Zkuste audit za pár minut znovu.
                </p>
              )}

              <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-14">
                <div>
                  {result.metrics.length > 0 && (
                    <section aria-labelledby="audit-speed">
                      <h3 id="audit-speed" className="text-lg font-medium text-foreground">Rychlost na mobilu</h3>
                      <ul className="mt-4 divide-y divide-border border-y border-border">
                        {result.metrics.map((m) => (
                          <li key={m.id} className="flex items-start justify-between gap-4 py-3">
                            <span className="flex gap-3 text-[15px] text-foreground"><StateIcon state={m.state} />{m.label}</span>
                            <span className="shrink-0 tabular-nums text-muted-foreground">{m.value}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {result.issues.length > 0 && (
                    <section aria-labelledby="audit-fix" className="mt-10">
                      <h3 id="audit-fix" className="text-lg font-medium text-foreground">Co bych opravil jako první</h3>
                      <ol className="mt-4 space-y-3">
                        {result.issues.map((i, n) => (
                          <li key={i.title} className="flex gap-3 text-[15px] text-foreground">
                            <span className="w-5 shrink-0 font-mono text-sm tabular-nums text-accent-ink">{n + 1}</span>
                            <span>
                              {i.title}
                              {i.savings && <span className="text-muted-foreground"> · {i.savings}</span>}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </section>
                  )}
                </div>

                {result.checks.length > 0 && (
                  <section aria-labelledby="audit-basics">
                    <h3 id="audit-basics" className="text-lg font-medium text-foreground">Základy pro Google a mobil</h3>
                    <ul className="mt-4 divide-y divide-border border-y border-border">
                      {result.checks.map((c) => (
                        <li key={c.id} className="flex gap-3 py-3">
                          <StateIcon state={c.state} />
                          <span>
                            <span className="block text-[15px] text-foreground">{c.label}</span>
                            <span className="block text-sm text-muted-foreground">{c.detail}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              <div className="mt-14 grid grid-cols-1 gap-8 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-2 lg:gap-14">
                <div>
                  <h3 className="text-xl font-medium text-foreground">Chcete výsledky e-mailem?</h3>
                  <p className="mt-2 text-muted-foreground">Pošlu vám přehled, ať ho máte po ruce, třeba pro svého webaře.</p>
                  {mail === "sent" ? (
                    <p className="mt-5 flex items-center gap-2 text-foreground" role="status">
                      <Check size={18} strokeWidth={1.75} className="text-positive" aria-hidden="true" />
                      Odesláno na {email}.
                    </p>
                  ) : (
                    <form onSubmit={sendMail} className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <div className="absolute left-[-9999px]" aria-hidden="true">
                        <label htmlFor="audit-website">Nevyplňujte toto pole</label>
                        <input id="audit-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                      </div>
                      <label htmlFor="audit-email" className="sr-only">E-mail</label>
                      <input id="audit-email" type="email" required autoComplete="email" placeholder="jan@firma.cz" className={inputClass}
                        value={email} onChange={(e) => setEmail(e.target.value)} />
                      <button type="submit" disabled={mail === "sending"}
                        className="btn-press inline-flex h-12 shrink-0 items-center justify-center rounded-lg border border-border px-5 text-[15px] font-medium text-foreground hover:border-foreground/60 disabled:opacity-60">
                        {mail === "sending" ? "Odesílám" : "Poslat"}
                      </button>
                    </form>
                  )}
                  {mail === "error" && <p className="mt-3 text-sm text-destructive" role="alert">{mailError}</p>}
                  <p className="mt-3 text-xs text-subtle-foreground">E-mail použiju jen k odeslání výsledků a případné odpovědi. Žádný newsletter.</p>
                </div>
                <div className="lg:border-l lg:border-border lg:pl-14">
                  <h3 className="text-xl font-medium text-foreground">Opravit, nebo postavit znovu?</h3>
                  <p className="mt-2 text-muted-foreground">
                    Projdu výsledky s vámi a řeknu, co se vyplatí opravit a kdy je levnější nový web. Cenu znáte předem.
                  </p>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <Link to="/poptavka?typ=web" className="btn-press inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-medium text-primary-foreground hover:bg-primary/90">
                      Poslat poptávku
                      <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                    <Link to="/kalkulacka" className="btn-press inline-flex h-12 items-center justify-center rounded-lg border border-border px-5 text-[15px] font-medium text-foreground hover:border-foreground/60">
                      Kolik vás web stojí
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
