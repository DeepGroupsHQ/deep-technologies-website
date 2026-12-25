import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useCallback, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IntroOverlay } from './components/IntroOverlay';
import { Layout } from './components/Layout';
import { SoundProvider } from './contexts/SoundContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { CareersPage } from './pages/CareersPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { HomePage } from './pages/HomePage';
import { PricingPage } from './pages/PricingPage';
import { ProcessPage } from './pages/ProcessPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { TechnologiesPage } from './pages/TechnologiesPage';
import { WorkspacePage } from './pages/WorkspacePage';

function NotFoundPage() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-5 py-24 text-center">
      <p className="font-mono text-xs tracking-widest text-[#21C5E8]">404</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-sm text-[#C8D2DF]/78 sm:text-base">
        The page you requested does not exist or may have moved.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Return Home</span>
      </Link>
    </section>
  );
}

function AppRoutes({
  onReplayIntro,
  introVisible,
}: {
  onReplayIntro: () => void;
  introVisible: boolean;
}) {
  const location = useLocation();

  return (
    <Layout onReplayIntro={onReplayIntro} introVisible={introVisible}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Exact 20 Individual Website Design & Development Pages */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route
            path="/services/business-website"
            element={<ServiceDetailPage slug="business-website" />}
          />
          <Route
            path="/services/corporate-website"
            element={<ServiceDetailPage slug="corporate-website" />}
          />
          <Route
            path="/services/ecommerce-website"
            element={<ServiceDetailPage slug="ecommerce-website" />}
          />
          <Route
            path="/services/portfolio-website"
            element={<ServiceDetailPage slug="portfolio-website" />}
          />
          <Route
            path="/services/landing-page"
            element={<ServiceDetailPage slug="landing-page" />}
          />
          <Route
            path="/services/web-application"
            element={<ServiceDetailPage slug="web-application" />}
          />
          <Route
            path="/services/custom-website"
            element={<ServiceDetailPage slug="custom-website" />}
          />
          <Route
            path="/services/website-redesign"
            element={<ServiceDetailPage slug="website-redesign" />}
          />
          <Route
            path="/services/website-maintenance"
            element={<ServiceDetailPage slug="website-maintenance" />}
          />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/process" element={<ProcessPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/technologies" element={<TechnologiesPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setShowIntro(true);
  }, []);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <SoundProvider>
            <IntroOverlay visible={showIntro} onComplete={handleIntroComplete} />
            <BrowserRouter>
              <AppRoutes onReplayIntro={handleReplayIntro} introVisible={showIntro} />
            </BrowserRouter>
          </SoundProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
