import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Check, Download, FileText, Link2, LogOut, Trash2, Upload } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import {
  CLIENT_TOKEN_KEY, STAGES, downloadFile, formatCzk, formatDay, formatSize, formatStamp, invoiceState, stageLabel,
  type ClientProject, type Invoice, type SharedFile,
} from "@/lib/clientZone";

const inputClass =
  "w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none";
const primaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50";
const quietButton =
  "inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-3.5 text-sm text-foreground transition-colors hover:border-foreground/40 md:min-h-9";

interface Me {
  client: { name: string; email: string; company: string };
  projects: ClientProject[];
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <SEO title="Klientská zóna" description="Stav vašeho projektu, faktury a podklady na jednom místě." noindex />
      <main className="min-h-screen pt-28 pb-24 md:pt-36">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">{children}</div>
      </main>
      <Footer />
    </>
  );
}

/* ---------- logged out ---------- */

function LoginForm({ notice }: { notice?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const r = await fetch("/api/klient/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }).then((r) => r.json());
      if (!r.success) throw new Error(r.error || r.message);
      setState("sent");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Odeslání se nepodařilo. Zkuste to prosím znovu.");
      setState("error");
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] sm:text-5xl">Klientská zóna</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Stav vašeho projektu, co je na řadě, faktury a podklady na jednom místě.
      </p>
      {notice && <p className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-foreground">{notice}</p>}
      {state === "sent" ? (
        <div className="mt-10 rounded-xl border border-border bg-card p-6">
          <p className="flex items-center gap-2 font-medium"><Check className="h-4 w-4 text-positive" aria-hidden /> Zkontrolujte e-mail</p>
          <p className="mt-2 text-[15px] text-muted-foreground">
            Pokud je {email} u mě vedený jako klient, právě vám přišel odkaz pro přihlášení. Platí 30 minut.
            Nic nepřišlo? Mrkněte do spamu, nebo mi napište na{" "}
            <a href="mailto:denis@reznicek.xyz" className="text-accent-ink underline underline-offset-4">denis@reznicek.xyz</a>.
          </p>
          <button type="button" onClick={() => setState("idle")} className="mt-4 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
            Zadat jiný e-mail
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-10">
          <label htmlFor="client-email" className="mb-2 block text-sm font-medium">E-mail, na který mi píšete</label>
          <input
            id="client-email" type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="jana@firma.cz"
          />
          {state === "error" && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
          <button type="submit" disabled={state === "sending"} className={`${primaryButton} mt-4 w-full sm:w-auto`}>
            {state === "sending" ? "Posílám odkaz" : "Poslat přihlašovací odkaz"}
          </button>
          <p className="mt-6 text-sm text-subtle-foreground">
            Bez hesla: pošlu vám odkaz na e-mail. Ještě spolu nespolupracujeme?{" "}
            <Link to="/poptavka" className="text-foreground underline underline-offset-4">Začněte poptávkou</Link>.
          </p>
        </form>
      )}
    </div>
  );
}

/* ---------- logged in ---------- */

function StageTrack({ stage }: { stage: ClientProject["stage"] }) {
  const current = STAGES.findIndex((s) => s.key === stage);
  return (
    <div>
      <ol className="grid grid-cols-5 gap-1.5" aria-label="Fáze projektu">
        {STAGES.map((s, i) => {
          const state = stage === "paused" ? "todo" : i < current ? "done" : i === current ? "now" : "todo";
          return (
            <li key={s.key} aria-current={state === "now" ? "step" : undefined}>
              <div className={`h-1.5 rounded-full ${state === "done" ? "bg-foreground" : state === "now" ? "bg-accent" : "bg-muted"}`} />
              <p className={`mt-2 truncate text-xs sm:text-sm ${state === "now" ? "font-medium text-foreground" : state === "done" ? "text-muted-foreground" : "text-subtle-foreground"}`}>
                {s.label}
              </p>
            </li>
          );
        })}
      </ol>
      {stage === "paused" && <p className="mt-3 text-sm text-muted-foreground">Projekt je teď pozastavený.</p>}
    </div>
  );
}

const toneClass: Record<ReturnType<typeof invoiceState>["tone"], string> = {
  ok: "text-positive",
  warn: "text-accent-ink",
  late: "text-destructive",
  off: "text-subtle-foreground line-through",
};

function Invoices({ invoices, onDownload }: { invoices: Invoice[]; onDownload: (id: string, name: string) => void }) {
  if (!invoices.length) return <p className="text-[15px] text-subtle-foreground">Zatím žádné faktury.</p>;
  const open = invoices.filter((i) => invoiceState(i).tone === "warn" || invoiceState(i).tone === "late");
  const due = open.reduce((s, i) => s + i.amountHal, 0);
  return (
    <>
      {due > 0 && (
        <p className="mb-4 text-[15px]">K úhradě celkem <span className="font-medium">{formatCzk(due)}</span></p>
      )}
      <ul className="divide-y divide-border border-y border-border">
        {invoices.map((inv) => {
          const st = invoiceState(inv);
          return (
            <li key={inv.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
              <div className="min-w-0">
                <p className="font-medium">{inv.label || `Faktura ${inv.number}`}</p>
                <p className="font-mono text-xs text-subtle-foreground">
                  č. {inv.number}, vystaveno {formatDay(inv.issuedOn)}{inv.dueOn ? `, splatnost ${formatDay(inv.dueOn)}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="tabular-nums">{formatCzk(inv.amountHal)}</p>
                  <p className={`text-xs ${toneClass[st.tone]}`}>{st.label}</p>
                </div>
                {inv.fileId ? (
                  <button type="button" onClick={() => onDownload(inv.fileId!, `faktura-${inv.number}.pdf`)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border hover:border-foreground/40" aria-label={`Stáhnout fakturu ${inv.number}`}>
                    <Download className="h-4 w-4" aria-hidden />
                  </button>
                ) : inv.url ? (
                  <a href={inv.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border hover:border-foreground/40" aria-label={`Otevřít fakturu ${inv.number}`}>
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Files({
  project, onDownload, onUploaded, onDelete,
}: {
  project: ClientProject;
  onDownload: (id: string, name: string) => void;
  onUploaded: () => void;
  onDelete: (f: SharedFile) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) {
        if (file.size > 10 * 1024 * 1024) throw new Error(`${file.name} má přes 10 MB. Pošlete ho prosím odkazem (WeTransfer, Disk Google).`);
        const fd = new FormData();
        fd.append("file", file);
        const r = await fetch(`/api/klient/projects/${project.id}/files`, {
          method: "POST",
          headers: { Authorization: `Bearer ${localStorage.getItem(CLIENT_TOKEN_KEY)}` },
          body: fd,
        }).then((r) => r.json());
        if (!r.success) throw new Error(r.error || "Nahrání se nepodařilo.");
      }
      onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nahrání se nepodařilo.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <>
      {project.files.length ? (
        <ul className="divide-y divide-border border-y border-border">
          {project.files.map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex min-w-0 items-center gap-3">
                {f.isUpload ? <FileText className="h-4 w-4 shrink-0 text-subtle-foreground" aria-hidden /> : <Link2 className="h-4 w-4 shrink-0 text-subtle-foreground" aria-hidden />}
                <div className="min-w-0">
                  {f.isUpload ? (
                    <button type="button" onClick={() => onDownload(f.id, f.name)} className="block max-w-full truncate text-left hover:underline underline-offset-4">{f.name}</button>
                  ) : (
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className="block truncate hover:underline underline-offset-4">{f.name}</a>
                  )}
                  <p className="font-mono text-xs text-subtle-foreground">
                    {f.uploadedBy === "client" ? "od vás" : "ode mě"}, {formatStamp(f.createdAt)}{f.isUpload ? `, ${formatSize(f.size)}` : ""}
                  </p>
                </div>
              </div>
              {f.uploadedBy === "client" && (
                <button type="button" onClick={() => onDelete(f)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-subtle-foreground hover:text-destructive" aria-label={`Smazat ${f.name}`}>
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[15px] text-subtle-foreground">Zatím tu nic není.</p>
      )}
      <input ref={input} type="file" multiple className="sr-only" id={`up-${project.id}`} onChange={(e) => upload(e.target.files)} />
      <label htmlFor={`up-${project.id}`} className={`${quietButton} mt-4 cursor-pointer ${busy ? "pointer-events-none opacity-50" : ""}`}>
        <Upload className="h-4 w-4" aria-hidden /> {busy ? "Nahrávám" : "Nahrát podklady"}
      </label>
      <p className="mt-2 text-xs text-subtle-foreground">Texty, loga, fotky. Do 10 MB na soubor.</p>
      {error && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
    </>
  );
}

function ProjectCard({ project, reload }: { project: ClientProject; reload: () => void }) {
  const token = localStorage.getItem(CLIENT_TOKEN_KEY) ?? "";
  const done = project.milestones.filter((m) => m.done).length;
  const download = (id: string, name: string) =>
    downloadFile(`/api/klient/files/${id}`, token, name).catch((e) => window.alert(e.message));
  const remove = async (f: SharedFile) => {
    if (!window.confirm(`Smazat ${f.name}?`)) return;
    await fetch(`/api/klient/files/${f.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    reload();
  };

  return (
    <article className="rounded-2xl border border-border bg-card p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-subtle-foreground">{stageLabel(project.stage)}, aktualizováno {formatStamp(project.updatedAt)}</p>
          <h2 className="mt-1 text-2xl font-medium tracking-[-0.01em] sm:text-3xl">{project.title}</h2>
        </div>
        {project.previewUrl && (
          <a href={project.previewUrl} target="_blank" rel="noopener noreferrer" className={quietButton}>
            Náhled webu <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        )}
      </div>

      <div className="mt-8"><StageTrack stage={project.stage} /></div>

      {project.nextStep && (
        <div className={`mt-8 rounded-xl border px-5 py-4 ${project.nextStepOwner === "client" ? "border-accent/60 bg-accent/10" : "border-border bg-background"}`}>
          <p className="text-sm text-muted-foreground">{project.nextStepOwner === "client" ? "Čekám na vás" : "Teď na tom pracuji"}</p>
          <p className="mt-1 text-[17px] font-medium">{project.nextStep}</p>
        </div>
      )}

      {project.summary && <p className="mt-6 max-w-3xl whitespace-pre-line text-[15px] text-muted-foreground">{project.summary}</p>}

      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        <section aria-labelledby={`ms-${project.id}`}>
          <div className="mb-4 flex items-baseline justify-between">
            <h3 id={`ms-${project.id}`} className="text-lg font-medium">Milníky</h3>
            {project.milestones.length > 0 && <span className="font-mono text-xs text-subtle-foreground">{done} z {project.milestones.length}</span>}
          </div>
          {project.milestones.length ? (
            <ol className="space-y-3">
              {project.milestones.map((m) => (
                <li key={m.id} className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${m.done ? "border-foreground bg-foreground text-background" : "border-input-border"}`} aria-hidden>
                    {m.done && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <div>
                    <p className={m.done ? "text-muted-foreground" : ""}>{m.title}<span className="sr-only">{m.done ? " (hotovo)" : ""}</span></p>
                    {m.dueDate && <p className="font-mono text-xs text-subtle-foreground">{formatDay(m.dueDate)}</p>}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[15px] text-subtle-foreground">Plán doplním brzy.</p>
          )}
        </section>
        <section aria-labelledby={`inv-${project.id}`}>
          <h3 id={`inv-${project.id}`} className="mb-4 text-lg font-medium">Faktury</h3>
          <Invoices invoices={project.invoices} onDownload={download} />
        </section>
        <section aria-labelledby={`f-${project.id}`}>
          <h3 id={`f-${project.id}`} className="mb-4 text-lg font-medium">Podklady</h3>
          <Files project={project} onDownload={download} onUploaded={reload} onDelete={remove} />
        </section>
      </div>
    </article>
  );
}

function Dashboard({ me, reload, logout }: { me: Me; reload: () => void; logout: () => void }) {
  const first = me.client.name.split(" ")[0];
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-subtle-foreground">{me.client.company || me.client.email}</p>
          <h1 className="mt-1 text-4xl font-medium leading-[1.1] tracking-[-0.02em] sm:text-5xl">Dobrý den, {first}</h1>
        </div>
        <button type="button" onClick={logout} className={quietButton}>
          <LogOut className="h-4 w-4" aria-hidden /> Odhlásit
        </button>
      </div>
      <div className="mt-12 space-y-8">
        {me.projects.length ? (
          me.projects.map((p) => <ProjectCard key={p.id} project={p} reload={reload} />)
        ) : (
          <div className="rounded-2xl border border-border bg-card p-8">
            <p className="text-lg font-medium">Projekt pro vás právě zakládám</p>
            <p className="mt-2 text-muted-foreground">Jakmile ho připravím, uvidíte tu jeho stav, plán a faktury.</p>
          </div>
        )}
      </div>
      <p className="mt-12 text-sm text-subtle-foreground">
        Dotaz k projektu? Napište na <a href="mailto:denis@reznicek.xyz" className="text-foreground underline underline-offset-4">denis@reznicek.xyz</a> nebo volejte{" "}
        <a href="tel:+420776523655" className="text-foreground underline underline-offset-4">+420 776 523 655</a>.
      </p>
    </>
  );
}

export function ClientZonePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"loading" | "out" | "in">(() => (localStorage.getItem(CLIENT_TOKEN_KEY) ? "loading" : "out"));

  const load = useCallback(async () => {
    const token = localStorage.getItem(CLIENT_TOKEN_KEY);
    if (!token) return setState("out");
    try {
      const res = await fetch("/api/klient/me", { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401) {
        localStorage.removeItem(CLIENT_TOKEN_KEY);
        return setState("out");
      }
      const r = await res.json();
      if (!r.success) throw new Error();
      setMe(r.data);
      setState("in");
    } catch {
      setState((s) => (s === "in" ? s : "out"));
    }
  }, []);

  useEffect(() => void load(), [load]);

  const logout = () => {
    localStorage.removeItem(CLIENT_TOKEN_KEY);
    setMe(null);
    setState("out");
  };

  return (
    <Shell>
      {state === "loading" ? (
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" role="status" aria-label="Načítání" />
      ) : state === "in" && me ? (
        <Dashboard me={me} reload={load} logout={logout} />
      ) : (
        <LoginForm />
      )}
    </Shell>
  );
}

/** /klient/prihlaseni?token=…: trades the emailed link for a session, then opens the zone. */
export function ClientLinkPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = params.get("token") ?? "";
    // keep the one-time token out of history and referrers
    window.history.replaceState(null, "", "/klient/prihlaseni");
    fetch("/api/klient/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((r) => {
        if (!r.success) throw new Error(r.error);
        localStorage.setItem(CLIENT_TOKEN_KEY, r.token);
        navigate("/klient", { replace: true });
      })
      .catch((e) => setError(e instanceof Error && e.message ? e.message : "Přihlášení se nepodařilo."));
  }, [params, navigate]);

  return (
    <Shell>
      {error ? <LoginForm notice={error} /> : (
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-foreground" aria-hidden />
          <p role="status">Přihlašuji</p>
        </div>
      )}
    </Shell>
  );
}
