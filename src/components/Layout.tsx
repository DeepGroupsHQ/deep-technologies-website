import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSiteContent } from '../contexts/SiteContentContext';
import { useTheme } from '../contexts/ThemeContext';
import { BRAND } from '../data/siteData';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { BrandLogo } from './BrandLogo';
import { FloatingWhatsAppButton } from './FloatingWhatsAppButton';

interface LayoutProps {
  children: ReactNode;
  onReplayIntro?: () => void;
  introVisible?: boolean;
}

const PRIMARY_NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about', end: false },
  { label: 'Services', to: '/services', end: false },
  { label: 'Portfolio', to: '/projects', end: false },
  { label: 'Pricing', to: '/pricing', end: false },
  { label: 'FAQ', to: '/faq', end: false },
  { label: 'Contact', to: '/contact', end: false },
];

export function Layout({ children, introVisible = false }: LayoutProps) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { contactInfo } = useSiteContent();
  const footerWhatsAppHref = buildWhatsAppUrl(undefined, contactInfo.whatsappNumber);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const nextThemeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <div className="flex min-h-screen flex-col bg-theme-bg text-theme-primary transition-colors duration-200">
      <a
        href="#main-content"
        className="theme-btn-primary sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-200 ${
          scrolled ? 'site-header-scrolled' : 'site-header'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            to="/"
            className="flex shrink-0 items-center whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg"
            aria-label="DEEP TECHNOLOGIES Home"
          >
            <BrandLogo variant="navbar" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium lg:flex xl:gap-7"
          >
            {PRIMARY_NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `shrink-0 whitespace-nowrap py-1 transition-colors hover:text-theme-heading ${
                    isActive
                      ? 'font-semibold text-theme-accent-text'
                      : 'text-theme-secondary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={nextThemeLabel}
              aria-pressed={theme === 'light'}
              title={nextThemeLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-theme-border bg-theme-card text-theme-primary transition-colors hover:border-theme-accent hover:text-theme-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-theme-border bg-theme-card text-theme-primary transition-colors hover:border-theme-accent hover:text-theme-accent-text lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-[82vh] overflow-y-auto border-t border-theme-border bg-theme-bg px-5 pt-4 pb-6 lg:hidden"
            >
              <div className="space-y-1">
                {PRIMARY_NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-theme-accent-soft font-semibold text-theme-accent-text'
                          : 'text-theme-secondary hover:bg-theme-hover hover:text-theme-heading'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-theme-border bg-theme-card px-3.5 py-2.5">
                <span className="text-xs font-semibold text-theme-primary">
                  Theme: {theme === 'dark' ? 'Dark' : 'Light'}
                </span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-theme-border bg-theme-bg px-3 py-1.5 text-xs font-semibold text-theme-heading transition-colors hover:border-theme-accent"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main-content" className="flex-1 bg-theme-bg text-theme-primary">
        {children}
      </main>

      {/* Clean Minimal Footer (no public admin link) */}
      <footer className="border-t border-theme-border bg-theme-alt transition-colors duration-200">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <Link to="/" aria-label="DEEP TECHNOLOGIES Home" className="inline-block">
                <BrandLogo variant="footer" />
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-theme-secondary">
                Modern website design and development for businesses, startups, and professionals—clean
                code, responsive layouts, and transparent pricing.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
              <div>
                <h3 className="text-sm font-semibold text-theme-heading">Company</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-theme-secondary">
                  <li>
                    <Link to="/about" className="transition-colors hover:text-theme-heading">
                      About
                    </Link>
                  </li>
                  <li>
                    <Link to="/services" className="transition-colors hover:text-theme-heading">
                      Services
                    </Link>
                  </li>
                  <li>
                    <Link to="/projects" className="transition-colors hover:text-theme-heading">
                      Portfolio
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="transition-colors hover:text-theme-heading">
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-theme-heading">Legal</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-theme-secondary">
                  <li>
                    <Link to="/privacy" className="transition-colors hover:text-theme-heading">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="transition-colors hover:text-theme-heading">
                      Terms &amp; Conditions
                    </Link>
                  </li>
                  <li>
                    <Link to="/copyright" className="transition-colors hover:text-theme-heading">
                      Copyright
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <h3 className="text-sm font-semibold text-theme-heading">Contact</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-theme-secondary">
                  {contactInfo.contactEmail && (
                    <li>
                      <a
                        href={`mailto:${contactInfo.contactEmail}`}
                        className="break-all transition-colors hover:text-theme-heading"
                      >
                        {contactInfo.contactEmail}
                      </a>
                    </li>
                  )}
                  {footerWhatsAppHref && (
                    <li>
                      <a
                        href={footerWhatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-theme-accent-text"
                      >
                        WhatsApp
                      </a>
                    </li>
                  )}
                  {contactInfo.instagramUrl && (
                    <li>
                      <a
                        href={contactInfo.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-theme-heading"
                      >
                        Instagram
                      </a>
                    </li>
                  )}
                  {contactInfo.linkedinUrl && (
                    <li>
                      <a
                        href={contactInfo.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-theme-heading"
                      >
                        LinkedIn
                      </a>
                    </li>
                  )}
                  {contactInfo.githubUrl && (
                    <li>
                      <a
                        href={contactInfo.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-theme-heading"
                      >
                        GitHub
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-theme-border pt-7 text-xs text-theme-secondary sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; 2026 {BRAND.name}. All Rights Reserved.</p>
            <p className="max-w-xl sm:text-right">
              Original website content, branding, graphics, and design are protected by applicable
              intellectual property laws. Third-party libraries, fonts, and open-source materials
              remain the property of their respective owners.
            </p>
          </div>
        </div>
      </footer>

      <FloatingWhatsAppButton hidden={introVisible || mobileOpen} />
    </div>
  );
}
