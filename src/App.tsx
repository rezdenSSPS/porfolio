import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { About } from "@/components/About";
import { Process } from "@/components/Process";
import { Services } from "@/components/Services";
import { Testimonials } from "@/components/Testimonials";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { JsonLd } from "@/components/JsonLd";
import { Analytics } from "@/components/Analytics";
import { prefetch } from "@/lib/api";

const ProjectDetail = lazy(() => import("@/components/ProjectDetail").then(m => ({ default: m.ProjectDetail })));
const AdminLogin = lazy(() => import("@/components/AdminLogin").then(m => ({ default: m.default })));
const AdminDashboard = lazy(() => import("@/components/AdminDashboard").then(m => ({ default: m.default })));
const AboutPage = lazy(() => import("@/pages/AboutPage").then(m => ({ default: m.AboutPage })));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage").then(m => ({ default: m.ProjectsPage })));
const ServicesPage = lazy(() => import("@/pages/ServicesPage").then(m => ({ default: m.ServicesPage })));
const CarePlanPage = lazy(() => import("@/pages/CarePlanPage").then(m => ({ default: m.CarePlanPage })));
const ServiceDetailPage = lazy(() => import("@/pages/ServiceDetailPage").then(m => ({ default: m.ServiceDetailPage })));
const IndustryPage = lazy(() => import("@/pages/IndustryPage").then(m => ({ default: m.IndustryPage })));
const IndustriesPage = lazy(() => import("@/pages/IndustriesPage").then(m => ({ default: m.IndustriesPage })));
const ContactPage = lazy(() => import("@/pages/ContactPage").then(m => ({ default: m.ContactPage })));
const InquiryPage = lazy(() => import("@/pages/InquiryPage").then(m => ({ default: m.InquiryPage })));
const LostLeadsPage = lazy(() => import("@/pages/LostLeadsPage").then(m => ({ default: m.LostLeadsPage })));
const AuditPage = lazy(() => import("@/pages/AuditPage").then(m => ({ default: m.AuditPage })));
const DemosPage = lazy(() => import("@/pages/DemosPage").then(m => ({ default: m.DemosPage })));
const DemoPage = lazy(() => import("@/pages/DemoPage").then(m => ({ default: m.DemoPage })));
const ClientZonePage = lazy(() => import("@/pages/ClientZonePage").then(m => ({ default: m.ClientZonePage })));
const ClientLinkPage = lazy(() => import("@/pages/ClientZonePage").then(m => ({ default: m.ClientLinkPage })));
const BookingPage = lazy(() => import("@/pages/BookingPage").then(m => ({ default: m.BookingPage })));

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" role="status" aria-label="Načítání" />
    </div>
  );
}

function HomePage() {
  useEffect(() => {
    // Prefetch projects as soon as the app loads
    prefetch('/api/projects');
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Projects />
        <About />
        <Process />
        <Services />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground overflow-x-clip">
        <JsonLd />
        <Analytics />
        <Router>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/sluzby/pece-o-web" element={<CarePlanPage />} />
            <Route path="/sluzby/:slug" element={<ServiceDetailPage />} />
            <Route path="/obory" element={<IndustriesPage />} />
            <Route path="/obory/:slug" element={<IndustryPage />} />
            <Route path="/ukazky" element={<DemosPage />} />
            <Route path="/ukazky/:slug" element={<DemoPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/poptavka" element={<InquiryPage />} />
            <Route path="/rezervace" element={<BookingPage />} />
            <Route path="/kalkulacka" element={<LostLeadsPage />} />
            <Route path="/audit-webu" element={<AuditPage />} />
            <Route path="/klient" element={<ClientZonePage />} />
            <Route path="/klient/prihlaseni" element={<ClientLinkPage />} />
            {/* the three old quote forms now open the wizard at the right type */}
            <Route path="/poptavka/web" element={<Navigate to="/poptavka?typ=web" replace />} />
            <Route path="/poptavka/app" element={<Navigate to="/poptavka?typ=app" replace />} />
            <Route path="/poptavka/custom" element={<Navigate to="/poptavka?typ=system" replace />} />
            </Routes>
          </Suspense>
        </Router>
      </div>
    </ThemeProvider>
  );
}

export default App;
