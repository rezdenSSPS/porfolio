import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Phone, Video } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Scene3D } from "@/components/Scene3D";
import type { BookingData } from "@/components/three/scenes";

interface Day {
  date: string;
  slots: string[];
}

const TZ = "Europe/Prague";
const timeFmt = new Intl.DateTimeFormat("cs-CZ", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const longFmt = new Intl.DateTimeFormat("cs-CZ", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
const monthFmt = new Intl.DateTimeFormat("cs-CZ", { month: "long", year: "numeric", timeZone: "UTC" });
const WEEK = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];

const inputClass =
  "w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none";
const labelClass = "mb-2 block text-sm font-medium text-foreground";

/** "2026-12-14" as a UTC midnight Date, for calendar arithmetic without time-zone surprises. */
const utcDay = (iso: string) => new Date(`${iso}T00:00:00Z`);
const isoOf = (d: Date) => d.toISOString().slice(0, 10);

export function BookingPage() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", topic: "", channel: "phone" as "phone" | "video" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [booked, setBooked] = useState<string>("");
  const timesRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  const fetchSlots = () =>
    fetch("/api/booking/slots")
      .then((r) => r.json())
      .then((r) => {
        if (!r.success) throw new Error();
        setDays(r.data.days as Day[]);
      })
      .catch(() => setLoadError(true));
  const load = () => {
    setLoadError(false);
    fetchSlots();
  };
  useEffect(() => void fetchSlots(), []);

  const byDate = useMemo(() => new Map((days ?? []).map((d) => [d.date, d.slots])), [days]);

  // Calendar weeks from the Monday of the first free day to the Sunday of the last one.
  const weeks = useMemo(() => {
    if (!days?.length) return [];
    const first = utcDay(days[0].date), last = utcDay(days[days.length - 1].date);
    const start = new Date(first);
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
    const out: Date[][] = [];
    for (let d = new Date(start); d <= last; ) {
      const week: Date[] = [];
      for (let i = 0; i < 7; i++) {
        week.push(new Date(d));
        d.setUTCDate(d.getUTCDate() + 1);
      }
      out.push(week);
    }
    return out;
  }, [days]);

  const sceneData = useMemo<BookingData>(
    () => ({ date: slot ?? (date ? `${date}T11:00:00Z` : null), hasTime: !!slot, confirmed: status === "success" }),
    [slot, date, status],
  );

  const scrollTo = (el: HTMLElement | null) => {
    if (!el || window.matchMedia("(min-width: 1024px)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const pickDate = (iso: string) => {
    setDate(iso);
    setSlot(null);
    requestAnimationFrame(() => scrollTo(timesRef.current));
  };
  const pickSlot = (s: string) => {
    setSlot(s);
    requestAnimationFrame(() => scrollTo(formRef.current));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot) return;
    if (honeypot) {
      setStatus("success");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, start: slot }),
      });
      const r = await res.json().catch(() => ({}));
      if (r.success) {
        setBooked(r.data?.when || `${longFmt.format(new Date(slot))} v ${timeFmt.format(new Date(slot))}`);
        setStatus("success");
        requestAnimationFrame(() => doneRef.current?.focus());
      } else {
        setStatus("error");
        setError(r.error || "Rezervace se nepodařila.");
        if (res.status === 409) {
          // the slot is gone: refresh the list and let them pick again
          setSlot(null);
          load();
        }
      }
    } catch {
      setStatus("error");
      setError("Rezervace se nepodařila. Zkuste to prosím znovu.");
    }
  };

  const slots = date ? byDate.get(date) ?? [] : [];
  const morning = slots.filter((s) => +timeFmt.format(new Date(s)).slice(0, 2) < 12);
  const afternoon = slots.filter((s) => +timeFmt.format(new Date(s)).slice(0, 2) >= 12);

  const slotButton = (s: string) => (
    <button
      key={s}
      type="button"
      onClick={() => pickSlot(s)}
      aria-pressed={slot === s}
      className={`h-11 rounded-lg border text-[15px] tabular-nums transition-colors ${
        slot === s ? "border-foreground bg-foreground text-background" : "border-input-border bg-input text-foreground hover:border-foreground/60"
      }`}
    >
      {timeFmt.format(new Date(s))}
    </button>
  );

  return (
    <>
      <Navbar />
      <SEO
        title="Rezervace 15minutového hovoru"
        description="Vyberte si termín a probereme váš web, e-shop nebo aplikaci po telefonu nebo přes video. 15 minut, zdarma a nezávazně."
        keywords="konzultace webu zdarma, rezervace hovoru, web na míru konzultace, Denis Řezníček"
        canonical="https://www.reznicek.xyz/rezervace"
      />
      <main className="min-h-screen pt-16">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16 lg:px-8 lg:py-20">
          <Link to="/" className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft size={16} strokeWidth={1.5} className="mr-2" aria-hidden="true" />
            Zpět na hlavní stránku
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-14">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h1 className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
                Zavolejme si na 15&nbsp;minut
              </h1>
              <p className="mt-4 max-w-md text-lg leading-[1.6] text-muted-foreground">
                Řeknete mi, co potřebujete, já vám řeknu, jak bych to postavil, za kolik a za jak dlouho.
                Zdarma a bez závazků.
              </p>
              <Scene3D variant="booking" progress={1} data={sceneData} className="mt-6 h-56 sm:h-72 lg:h-80" />
              <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-3"><Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-subtle-foreground" aria-hidden="true" />Po telefonu nebo přes video, jak se vám to hodí</li>
                <li className="flex gap-3"><Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-subtle-foreground" aria-hidden="true" />Pozvánka do kalendáře vám přijde e-mailem</li>
                <li className="flex gap-3"><Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-subtle-foreground" aria-hidden="true" />Časy jsou v českém čase</li>
              </ul>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-6 sm:p-8">
              {status === "success" ? (
                <div className="py-6" role="status">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                    <Check size={20} strokeWidth={1.5} className="text-positive" aria-hidden="true" />
                  </div>
                  <h2 ref={doneRef} tabIndex={-1} className="mt-5 text-2xl font-medium text-foreground focus:outline-none">
                    Hovor je zarezervovaný
                  </h2>
                  <p className="mt-2 text-lg text-foreground first-letter:uppercase">{booked}</p>
                  <p className="mt-2 max-w-md text-muted-foreground">
                    Potvrzení a pozvánku do kalendáře jsem vám poslal na {form.email || "e-mail"}.
                    {form.channel === "video" ? " Odkaz na videohovor dostanete před hovorem." : ` Zavolám vám na ${form.phone}.`}
                  </p>
                  <Link to="/poptavka" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-foreground underline underline-offset-4">
                    Mezitím si můžete spočítat orientační cenu
                    <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <>
                  <h2 className="text-lg font-medium text-foreground">1. Vyberte den</h2>
                  {loadError ? (
                    <p className="mt-4 text-sm text-destructive" role="alert">
                      Volné termíny se nepodařilo načíst.{" "}
                      <button type="button" onClick={load} className="underline underline-offset-4">Zkusit znovu</button>
                    </p>
                  ) : !days ? (
                    <div className="mt-4 h-64 animate-pulse rounded-lg bg-secondary" aria-label="Načítám termíny" />
                  ) : !days.length ? (
                    <p className="mt-4 text-muted-foreground">
                      Teď nemám volný termín. Napište mi na{" "}
                      <a href="mailto:denis@reznicek.xyz" className="text-foreground underline underline-offset-4">denis@reznicek.xyz</a>.
                    </p>
                  ) : (
                    <div className="mt-4">
                      <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-subtle-foreground">
                        {WEEK.map((d) => <span key={d}>{d}</span>)}
                      </div>
                      <div className="mt-2 space-y-1.5">
                        {weeks.map((week, wi) => {
                          // label a week by the month of its Monday; show it when the month changes
                          const monthDay = week[0];
                          const showMonth = wi === 0 || weeks[wi - 1][0].getUTCMonth() !== monthDay.getUTCMonth();
                          return (
                            <div key={isoOf(week[0])}>
                              {showMonth && (
                                <p className="mb-1.5 mt-3 text-sm text-muted-foreground first-letter:uppercase">{monthFmt.format(monthDay)}</p>
                              )}
                              <div className="grid grid-cols-7 gap-1.5">
                                {week.map((d) => {
                                  const iso = isoOf(d);
                                  const free = byDate.get(iso)?.length ?? 0;
                                  const on = date === iso;
                                  return (
                                    <button
                                      key={iso}
                                      type="button"
                                      disabled={!free}
                                      onClick={() => pickDate(iso)}
                                      aria-pressed={on}
                                      aria-label={`${longFmt.format(new Date(`${iso}T11:00:00Z`))}${free ? `, ${free} volných časů` : ", nedostupné"}`}
                                      className={`relative flex h-11 items-center justify-center rounded-lg text-[15px] tabular-nums transition-colors sm:h-12 ${
                                        on
                                          ? "bg-foreground text-background"
                                          : free
                                            ? "border border-input-border bg-input text-foreground hover:border-foreground/60"
                                            : "text-subtle-foreground/60"
                                      }`}
                                    >
                                      {d.getUTCDate()}
                                      {free > 0 && !on && <span aria-hidden="true" className="absolute bottom-1.5 h-1 w-1 rounded-full bg-accent" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div ref={timesRef} className="scroll-mt-24">
                    {date && (
                      <div className="mt-8 border-t border-border pt-6">
                        <h2 className="text-lg font-medium text-foreground">
                          2. Vyberte čas <span className="font-normal text-muted-foreground">· {longFmt.format(new Date(`${date}T11:00:00Z`))}</span>
                        </h2>
                        {[["Dopoledne", morning], ["Odpoledne", afternoon]].map(([label, list]) =>
                          (list as string[]).length ? (
                            <div key={label as string} className="mt-4">
                              <p className="mb-2 text-sm text-muted-foreground">{label as string}</p>
                              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">{(list as string[]).map(slotButton)}</div>
                            </div>
                          ) : null,
                        )}
                      </div>
                    )}
                  </div>

                  <div ref={formRef} className="scroll-mt-24">
                    {slot && (
                      <form onSubmit={submit} className="mt-8 space-y-5 border-t border-border pt-6">
                        <h2 className="text-lg font-medium text-foreground">3. Kontakt</h2>
                        <div className="absolute left-[-9999px]" aria-hidden="true">
                          <label htmlFor="bk-website">Nevyplňujte toto pole</label>
                          <input id="bk-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                        </div>
                        <fieldset>
                          <legend className={labelClass}>Jak si zavoláme?</legend>
                          <div className="grid grid-cols-2 gap-2">
                            {([["phone", "Telefon", Phone], ["video", "Videohovor", Video]] as const).map(([id, label, Icon]) => (
                              <label
                                key={id}
                                className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-foreground/40 ${
                                  form.channel === id ? "border-foreground bg-secondary text-foreground" : "border-input-border bg-input text-muted-foreground hover:border-foreground/60"
                                }`}
                              >
                                <input type="radio" name="channel" className="sr-only" checked={form.channel === id} onChange={() => setForm({ ...form, channel: id })} />
                                <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                                {label}
                              </label>
                            ))}
                          </div>
                        </fieldset>
                        <div>
                          <label htmlFor="bk-name" className={labelClass}>Jméno a příjmení</label>
                          <input id="bk-name" required autoComplete="name" className={inputClass} placeholder="Jan Novák"
                            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label htmlFor="bk-email" className={labelClass}>E-mail</label>
                            <input id="bk-email" type="email" required autoComplete="email" className={inputClass} placeholder="jan@firma.cz"
                              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                          </div>
                          <div>
                            <label htmlFor="bk-phone" className={labelClass}>Telefon</label>
                            <input id="bk-phone" type="tel" required autoComplete="tel" className={inputClass} placeholder="+420 777 123 456"
                              value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="bk-topic" className={labelClass}>
                            O čem si promluvíme? <span className="font-normal text-subtle-foreground">(nepovinné)</span>
                          </label>
                          <textarea id="bk-topic" rows={3} className={`${inputClass} h-auto resize-none py-3 leading-[1.6]`}
                            placeholder="Nový web pro autoservis, rezervace online"
                            value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
                        </div>

                        {status === "error" && (
                          <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>
                        )}

                        <button
                          type="submit"
                          disabled={status === "sending"}
                          className="btn-press inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {status === "sending"
                            ? "Rezervuji"
                            : <>Rezervovat {longFmt.format(new Date(slot)).split(" ").slice(1).join(" ")} v {timeFmt.format(new Date(slot))}</>}
                        </button>
                      </form>
                    )}
                  </div>
                  {status === "error" && !slot && (
                    <p className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
