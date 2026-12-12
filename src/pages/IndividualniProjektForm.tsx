import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export function IndividualniProjektForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    projectType: "",
    technologies: [] as string[],
    features: [] as string[],
    budget: "",
    deadline: "",
    message: "",
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState('');

  const projectTypes = [
    "Automatizace",
    "Integrace systémů",
    "Datová analýza",
    "Dashboard/Reporting",
    "API vývoj",
    "Interní nástroj",
    "Migrace",
    "Optimalizace",
    "Koncept/Prototyp",
    "Jiné",
  ];

  const technologyOptions = [
    "React/Next.js",
    "Vue/Nuxt",
    "Node.js",
    "Python",
    "Databáze",
    "Cloud",
    "AI/ML",
    "Blockchain",
    "IoT",
    "Nevím/Potřebuji poradit",
  ];

  const featureOptions = [
    "Uživatelská administrace",
    "Reporting/Analytika",
    "Email notifikace",
    "Import/Export dat",
    "Multi-tenant",
    "API integrace",
    "Real-time data",
    "Škálovatelnost",
    "Zálohování",
    "Dokumentace",
  ];

  const budgetOptions = [
    "< 100 000 Kč",
    "100 000 - 300 000 Kč",
    "300 000 - 500 000 Kč",
    "500 000 - 1 000 000 Kč",
    "> 1 000 000 Kč",
    "Nevím",
  ];

  const handleTechnologyToggle = (tech: string) => {
    setFormData(prev => ({
      ...prev,
      technologies: prev.technologies.includes(tech)
        ? prev.technologies.filter(t => t !== tech)
        : [...prev.technologies, tech]
    }));
  };

  const handleFeatureToggle = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('sending');
    setFormError('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          subject: `Poptávka: Individuální Projekt - ${formData.projectType}`,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setFormStatus('success');
        setFormData({
          name: '',
          phone: '',
          email: '',
          company: '',
          projectType: '',
          technologies: [],
          features: [],
          budget: '',
          deadline: '',
          message: '',
        });
      } else {
        setFormStatus('error');
        setFormError(result.error || 'Nepodařilo se odeslat zprávu');
      }
    } catch {
      setFormStatus('error');
      setFormError('Nepodařilo se odeslat zprávu. Zkuste to prosím znovu.');
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-16">
        <div className="mx-auto max-w-3xl px-6 py-16 lg:px-8 lg:py-20">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8"
          >
            <Link
              to="/"
              className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft size={16} strokeWidth={1.5} className="mr-2" aria-hidden="true" />
              Zpět na hlavní stránku
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mb-10"
          >
            <h1 className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
              Individuální projekt
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-[1.6] text-muted-foreground">
              Máte specifické požadavky? Popište mi váš projekt a společně najdeme nejlepší řešení.
            </p>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-border bg-card p-6 sm:p-8"
          >
            {formStatus === 'success' ? (
              <div className="py-12 text-center" role="status">
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                  <Check size={20} strokeWidth={1.5} className="text-positive" aria-hidden="true" />
                </div>
                <h3 className="mb-2 text-xl font-medium text-foreground">Poptávka je odeslaná</h3>
                <p className="text-muted-foreground">Děkuji za váš zájem. Ozvu se vám do 24 hodin s analýzou a cenovou nabídkou.</p>
                <button
                  onClick={() => setFormStatus('idle')}
                  className="mt-6 text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Odeslat další poptávku
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">
                      Jméno a příjmení <span className="text-subtle-foreground" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none"
                      placeholder="Jan Novák"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">
                      Společnost
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) =>
                        setFormData({ ...formData, company: e.target.value })
                      }
                      className="w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none"
                      placeholder="Název firmy"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">
                      Telefon <span className="text-subtle-foreground" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none"
                      placeholder="+420 123 456 789"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-foreground">
                      Email <span className="text-subtle-foreground" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none"
                      placeholder="jan@email.cz"
                      required
                    />
                  </div>
                </div>

                {/* Project Type */}
                <div>
                  <label className="mb-3 block text-sm font-medium text-foreground">
                    Typ projektu <span className="text-subtle-foreground" aria-hidden="true">*</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {projectTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, projectType: type })}
                        className={`min-h-11 px-3 py-2 rounded-lg border text-[13px] font-medium transition-colors ${
                          formData.projectType === type
                            ? 'bg-secondary border-foreground text-foreground'
                            : 'bg-input border-input-border text-muted-foreground hover:border-foreground/60 hover:text-foreground'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Technologies */}
                <div>
                  <label className="mb-3 block text-sm font-medium text-foreground">
                    Technologie
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {technologyOptions.map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => handleTechnologyToggle(tech)}
                        className={`min-h-11 px-3 py-2 rounded-lg border text-[13px] font-medium transition-colors ${
                          formData.technologies.includes(tech)
                            ? 'bg-secondary border-foreground text-foreground'
                            : 'bg-input border-input-border text-muted-foreground hover:border-foreground/60 hover:text-foreground'
                        }`}
                      >
                        {tech}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Features */}
                <div>
                  <label className="mb-3 block text-sm font-medium text-foreground">
                    Požadované funkce
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {featureOptions.map((feature) => (
                      <button
                        key={feature}
                        type="button"
                        onClick={() => handleFeatureToggle(feature)}
                        className={`flex min-h-11 items-center px-4 py-2 rounded-lg border text-sm transition-colors ${
                          formData.features.includes(feature)
                            ? 'bg-secondary border-foreground text-foreground'
                            : 'bg-input border-input-border text-muted-foreground hover:border-foreground/60 hover:text-foreground'
                        }`}
                      >
                        <div className={`mr-3 flex h-4 w-4 items-center justify-center rounded border ${
                          formData.features.includes(feature)
                            ? 'bg-primary border-primary'
                            : 'border-input-border'
                        }`}>
                          {formData.features.includes(feature) && (
                            <Check className="h-3 w-3 text-primary-foreground" strokeWidth={2} />
                          )}
                        </div>
                        {feature}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Budget */}
                <div>
                  <label className="mb-3 block text-sm font-medium text-foreground">
                    Rozpočet
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {budgetOptions.map((budget) => (
                      <button
                        key={budget}
                        type="button"
                        onClick={() => setFormData({ ...formData, budget })}
                        className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                          formData.budget === budget
                            ? 'bg-secondary border-foreground text-foreground'
                            : 'bg-input border-input-border text-muted-foreground hover:border-foreground/60 hover:text-foreground'
                        }`}
                      >
                        {budget}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Deadline */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">
                    Termín dokončení
                  </label>
                  <input
                    type="text"
                    value={formData.deadline}
                    onChange={(e) =>
                      setFormData({ ...formData, deadline: e.target.value })
                    }
                    className="w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none"
                    placeholder="Např. Q2 2025, do konce roku"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">
                    Popis projektu <span className="text-subtle-foreground" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    rows={5}
                    className="w-full h-11 rounded-lg border border-input-border bg-input px-3.5 text-base sm:text-[15px] text-foreground placeholder:text-subtle-foreground transition-colors hover:border-foreground/60 focus:border-foreground focus:outline-none h-auto resize-none py-3 leading-[1.6]"
                    placeholder="Podrobně popište váš projekt, cíle, problémy které řešíte, současný stav"
                    required
                  />
                </div>

                {formStatus === 'error' && (
                  <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{formError}</p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  disabled={formStatus === 'sending'}
                  className="h-11 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 btn-press disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {formStatus === 'sending' ? (
                    <>
                      Odesílám
                    </>
                  ) : (
                    <>
                                            Odeslat poptávku
                    </>
                  )}
                </Button>
              </form>
            )}
          </motion.div>
        </div>
      </main>
      <Footer />
    </>
  );
}
