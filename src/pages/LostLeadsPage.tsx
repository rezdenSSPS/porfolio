import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import { LEAD_SHEETS, type LeadsData } from "@/components/three/toolScenes";
import {
  CONVERSION_CEILING,
  MAX_MULTIPLIER,
  PROBLEMS,
  estimateLostLeads,
  formatCount,
  formatKc,
  formatRange,
} from "@/lib/lostLeads";

const inputClass =
  "w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] tabular-nums text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none";
const labelClass = "mb-2 block text-sm font-medium text-foreground";
const pct = (n: number) => `${new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 }).format(n * 100)} %`;

interface NumberFieldProps {
  id: string;
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  suffix?: string;
}

/** A number box with a slider under it; both edit the same value. */
function NumberField({ id, label, hint, value, onChange, min, max, step, suffix }: NumberFieldProps) {
  const [text, setText] = useState(String(value));
  const set = (n: number) => {
    const v = Math.max(0, Math.min(n, max * 10));
    onChange(v);
    setText(String(v));
  };
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          className={`${inputClass} ${suffix ? "pr-14" : ""}`}
          value={text}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d]/g, "");
            setText(raw);
            if (raw) onChange(Math.min(Number(raw), max * 10));
          }}
          onBlur={() => set(Number(text) || 0)}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-subtle-foreground">{suffix}</span>}
      </div>
      <input
        type="range"
        aria-label={`${label}, posuvník`}
        className="range mt-3 w-full"
        min={min}
        max={max}
        step={step}
        value={Math.min(value, max)}
        style={{ "--fill": `${((Math.min(value, max) - min) / (max - min)) * 100}%` } as React.CSSProperties}
        onChange={(e) => set(Number(e.target.value))}
      />
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-subtle-foreground">{hint}</p>}
    </div>
  );
}

export function LostLeadsPage() {
  const [visitors, setVisitors] = useState(1500);
  const [inquiries, setInquiries] = useState(8);
  const [orderValue, setOrderValue] = useState(15000);
  const [closeRate, setCloseRate] = useState(30);
  const [problems, setProblems] = useState<string[]>(["mobile", "cta"]);

  const est = useMemo(
    () => estimateLostLeads({ visitors, inquiries, orderValue, closeRate: closeRate / 100, problems }),
    [visitors, inquiries, orderValue, closeRate, problems],
  );
  const sceneData = useMemo<LeadsData>(() => ({ lost: est.lostShare * LEAD_SHEETS }), [est.lostShare]);
  // on phones the result sits below the form: a small bar keeps the number in sight until it scrolls in
  const resultRef = useRef<HTMLElement>(null);
  const [resultVisible, setResultVisible] = useState(false);
  useEffect(() => {
    const el = resultRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setResultVisible(e.isIntersecting), { rootMargin: "0px 0px -20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const toggle = (id: string) => setProblems((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const [lo, hi] = est.extraInquiries;
  const nothing = !problems.length || hi < 0.05;
  const tooFew = inquiries > visitors;

  return (
    <>
      <Navbar />
      <SEO
        title="Kolik vás stojí starý web? Kalkulačka ušlých poptávek"
        description="Zadejte návštěvnost a počet poptávek a spočítejte si, kolik poptávek a tržeb vám zastaralý web odhadem bere. Zdarma, bez registrace."
        keywords="kolik stojí starý web, ušlé poptávky, konverze webu kalkulačka, nový web pro firmu"
        canonical="https://www.reznicek.xyz/kalkulacka"
      />
      <main className="min-h-screen pt-16">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16 lg:px-8 lg:py-20">
          <Link to="/" className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft size={16} strokeWidth={1.5} className="mr-2" aria-hidden="true" />
            Zpět na hlavní stránku
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
            <div className="lg:col-start-1 lg:row-start-1">
              <h1 className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
                Kolik vás stojí starý web?
              </h1>
              <p className="mt-4 max-w-lg text-lg leading-[1.6] text-muted-foreground">
                Zadejte pár čísel ze svého webu a zaškrtněte, co ho trápí. Spočítám, kolik poptávek a peněz vám odhadem utíká.
              </p>
              <Scene3D variant="leads" progress={1} data={sceneData} className="mt-4 h-56 sm:h-72 lg:h-80" />
              <p className="text-sm text-subtle-foreground">
                Na hromádce jsou poptávky, které vám chodí. Ty, které padají ze stolu, vám odhadem bere starý web.
              </p>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="min-w-0 space-y-7 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
              aria-label="Údaje o vašem webu"
            >
              <NumberField id="ll-visitors" label="Návštěvníků za měsíc" value={visitors} onChange={setVisitors}
                min={100} max={20000} step={100} hint="Najdete v Google Analytics. Když nevíte, odhadněte." />
              <NumberField id="ll-inquiries" label="Poptávek za měsíc teď" value={inquiries} onChange={setInquiries}
                min={0} max={100} step={1} hint="Formuláře, e-maily a telefonáty, které přišly přes web." />
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                <NumberField id="ll-value" label="Průměrná zakázka" value={orderValue} onChange={setOrderValue}
                  min={1000} max={200000} step={1000} suffix="Kč" />
                <NumberField id="ll-close" label="Z poptávky je zakázka" value={closeRate} onChange={(n) => setCloseRate(Math.min(100, n))}
                  min={5} max={100} step={5} suffix="%" />
              </div>

              <fieldset>
                <legend className={labelClass}>Co váš web trápí?</legend>
                <div className="space-y-2">
                  {PROBLEMS.map((p) => {
                    const on = problems.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className={`flex cursor-pointer gap-3 rounded-lg border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-foreground/40 ${
                          on ? "border-foreground bg-secondary" : "border-input-border bg-input hover:border-foreground/60"
                        }`}
                      >
                        <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(p.id)} />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${on ? "border-foreground bg-foreground text-background" : "border-input-border"}`}
                        >
                          {on && <Check size={14} strokeWidth={2} />}
                        </span>
                        <span>
                          <span className="block text-[15px] font-medium text-foreground">{p.label}</span>
                          <span className="block text-sm text-muted-foreground">{p.hint}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <p className="text-sm text-subtle-foreground">
                Nevíte, co web trápí?{" "}
                <Link to="/audit-webu" className="text-foreground underline underline-offset-4">Nechte si ho zdarma změřit</Link>.
              </p>
            </form>

            <section ref={resultRef} id="vysledek" aria-live="polite" aria-label="Výsledek" className="scroll-mt-24 lg:col-start-1 lg:row-start-2">
              {tooFew ? (
                <p className="rounded-lg border border-border px-5 py-4 text-muted-foreground">
                  Poptávek je víc než návštěvníků. Zkontrolujte prosím čísla.
                </p>
              ) : nothing ? (
                <div className="border-t border-border pt-6">
                  <p className="text-2xl font-medium text-foreground">Vypadá to, že moc neztrácíte.</p>
                  <p className="mt-2 max-w-lg text-muted-foreground">
                    {problems.length
                      ? "S tak malým počtem poptávek je odhad blízko nule. Víc řekne audit webu."
                      : "Když web nic netrápí, nový nepotřebujete. Jestli si nejste jistí, ověřte to bezplatným auditem."}
                  </p>
                  <Link to="/audit-webu" className="btn-press mt-5 inline-flex h-12 items-center gap-2 rounded-lg border border-border px-5 text-[15px] font-medium text-foreground hover:border-foreground/60">
                    Audit webu zdarma
                    <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="border-t border-border pt-6">
                  <p className="text-sm text-muted-foreground">Odhadem vám web bere</p>
                  <p className="mt-1 text-4xl font-medium tracking-[-0.02em] tabular-nums text-foreground sm:text-5xl">
                    {formatRange(est.yearlyRevenue[0], est.yearlyRevenue[1], formatKc)}
                  </p>
                  <p className="mt-1 text-muted-foreground">tržeb ročně</p>
                  <dl className="mt-6 grid grid-cols-2 gap-6 border-t border-border pt-5">
                    <div>
                      <dt className="text-sm text-muted-foreground">Ušlé poptávky</dt>
                      <dd className="mt-1 text-2xl font-medium tabular-nums text-foreground">
                        {formatRange(lo, hi, formatCount)} <span className="text-base font-normal text-muted-foreground">měsíčně</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-muted-foreground">Z návštěvníků teď poptá</dt>
                      <dd className="mt-1 text-2xl font-medium tabular-nums text-foreground">{pct(est.conversion)}</dd>
                    </div>
                  </dl>
                  <p className="mt-5 max-w-lg text-sm text-muted-foreground">
                    Pro srovnání: nový prezentační web stojí od 8&nbsp;000&nbsp;Kč a cenu znáte předem.
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Link to="/poptavka?typ=web" className="btn-press inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-medium text-primary-foreground hover:bg-primary/90">
                      Spočítat cenu nového webu
                      <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                    <Link to="/audit-webu" className="btn-press inline-flex h-12 items-center justify-center rounded-lg border border-border px-5 text-[15px] font-medium text-foreground hover:border-foreground/60">
                      Změřit současný web
                    </Link>
                  </div>
                </div>
              )}

              <details className="group mt-8 border-t border-border pt-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-[15px] font-medium text-foreground">
                  Jak to počítám
                  <span aria-hidden="true" className="text-subtle-foreground transition-transform group-open:rotate-45">+</span>
                </summary>
                <div className="mt-3 space-y-3 text-sm leading-[1.6] text-muted-foreground">
                  <p>
                    Je to odhad, ne slib. Vychází z vašich čísel: dnes vám poptá {pct(est.conversion)} návštěvníků.
                    Ke každému zaškrtnutému problému počítám, o kolik víc lidí by se ozvalo, kdyby byl vyřešený:
                  </p>
                  <ul className="space-y-1">
                    {PROBLEMS.map((p) => (
                      <li key={p.id} className={`flex justify-between gap-4 ${problems.includes(p.id) ? "text-foreground" : ""}`}>
                        <span>{p.label}</span>
                        <span className="shrink-0 tabular-nums">+{Math.round(p.lift[0] * 100)} až {Math.round(p.lift[1] * 100)} %</span>
                      </li>
                    ))}
                  </ul>
                  <p>
                    Tahle procenta jsou můj předpoklad z praxe, ne statistika. Účinky se násobí, ale dohromady nejvýš
                    {" "}{MAX_MULTIPLIER}× víc poptávek a nejvýš {pct(CONVERSION_CEILING)} návštěvníků, kteří poptají.
                    {est.capped ? " Tady se strop uplatnil." : ""} Ušlé tržby = ušlé poptávky × kolik z nich je zakázka × průměrná zakázka × 12 měsíců.
                    Částky zaokrouhluji, přesnost na korunu by byla falešná.
                  </p>
                </div>
              </details>
            </section>
          </div>
        </div>
      </main>
      {!resultVisible && !nothing && !tooFew && (
        <a
          href="#vysledek"
          className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-lg lg:hidden"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <span className="min-w-0">
            <span className="block text-xs text-muted-foreground">Odhadem vám web bere ročně</span>
            <span className="block truncate text-[15px] font-medium tabular-nums text-foreground">
              {formatRange(est.yearlyRevenue[0], est.yearlyRevenue[1], formatKc)}
            </span>
          </span>
          <ArrowRight size={18} strokeWidth={1.5} className="shrink-0 rotate-90 text-subtle-foreground" aria-hidden="true" />
        </a>
      )}
      <Footer />
    </>
  );
}
