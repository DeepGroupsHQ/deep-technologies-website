import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { BRAND, SERVICES, SITE_CONFIG } from '../data/siteData';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { BrandLogo } from './BrandLogo';
import { FloatingWhatsAppButton } from './FloatingWhatsAppButton';

interface LayoutProps {
  children: ReactNode;
  onReplayIntro?: () => void;
  introVisible?: boolean;
}

type DropdownId = 'services' | 'company' | null;

const COMPANY_LINKS = [
  { label: 'About Us', to: '/about', description: 'Vision, mission, and core values' },
  {
    label: 'Technologies We Use',
    to: '/technologies',
    description: 'Frontend, backend, database & hosting',
  },
  { label: 'Our Products', to: '/products', description: 'Product roadmap and updates' },
  { label: 'Careers', to: '/careers', description: 'General interest opportunities' },
  { label: 'Frequently Asked Questions', to: '/faq', description: 'Pricing, scope, and support' },
  { label: 'Gmail & Drive', to: '/workspace', description: 'Connect Google Workspace' },
  { label: 'Contact Us', to: '/contact', description: 'Start your website project' },
];

export function Layout({ children, onReplayIntro, introVisible = false }: LayoutProps) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const footerWhatsAppHref = buildWhatsAppUrl();
  const [openMenu, setOpenMenu] = useState<DropdownId>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const isServicesActive = pathname === '/services' || pathname.startsWith('/services/');
  const isCompanyActive = COMPANY_LINKS.some((item) => item.to === pathname);

  const toggleMenu = (id: Exclude<DropdownId, null>) => {
    setOpenMenu((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#010611] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#168BFF] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
          scrolled
            ? 'border-[#C8D2DF]/15 bg-[#010611]/92 backdrop-blur-md'
            : 'border-[#C8D2DF]/10 bg-[#010611]/82 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            to="/"
            className="flex shrink-0 items-center whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#010611]"
            aria-label="DEEP TECHNOLOGIES Home"
          >
            <BrandLogo variant="navbar" />
          </Link>

          <nav
            ref={navRef}
            aria-label="Primary navigation"
            className="hidden items-center gap-5 text-sm font-medium text-[#C8D2DF] lg:flex xl:gap-6"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white ${
                  isActive ? 'text-white' : 'text-[#C8D2DF]/85'
                }`
              }
            >
              Home
            </NavLink>

            {/* Services Dropdown (Overview + all 9 web development services) */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'services'}
                aria-haspopup="menu"
                onClick={() => toggleMenu('services')}
                className={`flex shrink-0 items-center gap-1 whitespace-nowrap py-1 transition-colors hover:text-white ${
                  isServicesActive ? 'text-white' : 'text-[#C8D2DF]/85'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openMenu === 'services' ? 'rotate-180 text-[#21C5E8]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {openMenu === 'services' && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 top-full mt-4 w-[520px] rounded-xl border border-[#C8D2DF]/18 bg-[#061024] p-3 shadow-[0_24px_55px_-15px_rgba(0,0,0,0.82)]"
                  >
                    <Link
                      to="/services"
                      role="menuitem"
                      className="mb-2 block rounded-lg border border-[#168BFF]/30 bg-[#168BFF]/12 px-3.5 py-2.5 transition-colors hover:bg-[#168BFF]/20"
                    >
                      <div className="text-sm font-semibold text-white">Our Services Overview</div>
                      <div className="text-xs text-[#C8D2DF]/78">
                        Explore all 9 website design and development services
                      </div>
                    </Link>
                    <div className="grid grid-cols-2 gap-1">
                      {SERVICES.map((svc) => (
                        <Link
                          key={svc.slug}
                          to={`/services/${svc.slug}`}
                          role="menuitem"
                          className="rounded-lg px-3 py-2 text-xs font-medium text-[#C8D2DF]/90 transition-colors hover:bg-white/[0.06] hover:text-white"
                        >
                          <div>{svc.shortTitle}</div>
                          <div className="text-[10px] text-[#21C5E8]/85">{svc.startingPrice}</div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink
              to="/pricing"
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white ${
                  isActive ? 'text-white' : 'text-[#C8D2DF]/85'
                }`
              }
            >
              Pricing
            </NavLink>

            <NavLink
              to="/process"
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white ${
                  isActive ? 'text-white' : 'text-[#C8D2DF]/85'
                }`
              }
            >
              Process
            </NavLink>

            <NavLink
              to="/projects"
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white ${
                  isActive ? 'text-white' : 'text-[#C8D2DF]/85'
                }`
              }
            >
              Projects
            </NavLink>

            {/* Company Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'company'}
                aria-haspopup="menu"
                onClick={() => toggleMenu('company')}
                className={`flex shrink-0 items-center gap-1 whitespace-nowrap py-1 transition-colors hover:text-white ${
                  isCompanyActive ? 'text-white' : 'text-[#C8D2DF]/85'
                }`}
              >
                <span>Company</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openMenu === 'company' ? 'rotate-180 text-[#21C5E8]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {openMenu === 'company' && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 top-full mt-4 w-72 rounded-xl border border-[#C8D2DF]/18 bg-[#061024] p-2 shadow-[0_24px_55px_-15px_rgba(0,0,0,0.82)]"
                  >
                    {COMPANY_LINKS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        className="block rounded-lg px-3.5 py-2.5 transition-colors hover:bg-white/[0.06]"
                      >
                        <div className="text-sm font-semibold text-white">{item.label}</div>
                        <div className="mt-0.5 text-xs text-[#C8D2DF]/72">{item.description}</div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/55 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <Link
              to="/contact"
              className="hidden shrink-0 items-center justify-center rounded-lg bg-[#168BFF] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#21C5E8] hover:text-[#010611] sm:inline-flex"
            >
              Start Your Project
            </Link>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/50 hover:text-white lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer covering all exact 20 pages */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-[82vh] overflow-y-auto border-t border-[#C8D2DF]/12 bg-[#020817] px-5 pt-4 pb-6 lg:hidden"
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#21C5E8]">
                    Main
                  </p>
                  {[
                    { label: 'Home', to: '/' },
                    { label: 'Pricing & Packages', to: '/pricing' },
                    { label: 'Our Development Process', to: '/process' },
                    { label: 'Our Projects / Portfolio', to: '/projects' },
                  ].map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `block rounded-lg px-3 py-2 text-sm font-medium ${
                          isActive ? 'bg-[#168BFF]/15 text-white' : 'text-[#C8D2DF]/85'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>

                <div className="space-y-1 border-t border-[#C8D2DF]/10 pt-3">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#21C5E8]">
                    Services
                  </p>
                  <NavLink
                    to="/services"
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-white"
                  >
                    Our Services Overview
                  </NavLink>
                  {SERVICES.map((svc) => (
                    <NavLink
                      key={svc.slug}
                      to={`/services/${svc.slug}`}
                      className="block rounded-lg px-3 py-1.5 text-sm text-[#C8D2DF]/82"
                    >
                      {svc.title}
                    </NavLink>
                  ))}
                </div>

                <div className="space-y-1 border-t border-[#C8D2DF]/10 pt-3">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#21C5E8]">
                    Company
                  </p>
                  {COMPANY_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className="block rounded-lg px-3 py-2 text-sm text-[#C8D2DF]/85"
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Footer linking all exact 20 pages */}
      <footer className="border-t border-[#C8D2DF]/12 bg-[#010611]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-4">
              <Link to="/" aria-label="DEEP TECHNOLOGIES Home" className="inline-block">
                <BrandLogo variant="footer" />
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-[#C8D2DF]/75">
                Website Design &amp; Development for businesses, startups, and professionals—clean
                code, modern responsive design, and transparent pricing.
              </p>
              {onReplayIntro && (
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="text-xs font-medium text-[#21C5E8] transition-colors hover:text-white"
                >
                  Replay Intro
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
              <div>
                <h3 className="text-sm font-semibold text-white">Company</h3>
                <ul className="mt-4 space-y-2 text-xs text-[#C8D2DF]/75 sm:text-sm">
                  <li>
                    <Link to="/" className="hover:text-white">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-white">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link to="/process" className="hover:text-white">
                      Our Process
                    </Link>
                  </li>
                  <li>
                    <Link to="/projects" className="hover:text-white">
                      Projects / Portfolio
                    </Link>
                  </li>
                  <li>
                    <Link to="/technologies" className="hover:text-white">
                      Technologies We Use
                    </Link>
                  </li>
                  <li>
                    <Link to="/careers" className="hover:text-white">
                      Careers
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">Services</h3>
                <ul className="mt-4 space-y-2 text-xs text-[#C8D2DF]/75 sm:text-sm">
                  <li>
                    <Link to="/services" className="text-[#21C5E8] hover:text-white">
                      Services Overview
                    </Link>
                  </li>
                  {SERVICES.map((svc) => (
                    <li key={svc.slug}>
                      <Link to={`/services/${svc.slug}`} className="hover:text-white">
                        {svc.shortTitle}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">Resources</h3>
                <ul className="mt-4 space-y-2 text-xs text-[#C8D2DF]/75 sm:text-sm">
                  <li>
                    <Link to="/pricing" className="hover:text-white">
                      Pricing &amp; Packages
                    </Link>
                  </li>
                  <li>
                    <Link to="/products" className="hover:text-white">
                      Our Products
                    </Link>
                  </li>
                  <li>
                    <Link to="/faq" className="hover:text-white">
                      FAQ
                    </Link>
                  </li>
                  <li>
                    <Link to="/workspace" className="text-[#21C5E8] hover:text-white">
                      Gmail &amp; Drive
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <h3 className="text-sm font-semibold text-white">Enquiry</h3>
                <ul className="mt-4 space-y-2 text-xs text-[#C8D2DF]/75 sm:text-sm">
                  <li>
                    <Link to="/contact" className="hover:text-white">
                      Contact / Start a Project
                    </Link>
                  </li>
                  {SITE_CONFIG.contactEmail && (
                    <li>
                      <a
                        href={`mailto:${SITE_CONFIG.contactEmail}`}
                        className="break-all hover:text-white"
                      >
                        {SITE_CONFIG.contactEmail}
                      </a>
                    </li>
                  )}
                  {footerWhatsAppHref && (
                    <li>
                      <a
                        href={footerWhatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#21C5E8]"
                      >
                        WhatsApp Support
                      </a>
                    </li>
                  )}
                  {SITE_CONFIG.instagramUrl && (
                    <li>
                      <a
                        href={SITE_CONFIG.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white"
                      >
                        Instagram
                      </a>
                    </li>
                  )}
                  {SITE_CONFIG.linkedinUrl && (
                    <li>
                      <a
                        href={SITE_CONFIG.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white"
                      >
                        LinkedIn
                      </a>
                    </li>
                  )}
                  {SITE_CONFIG.githubUrl && (
                    <li>
                      <a
                        href={SITE_CONFIG.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white"
                      >
                        GitHub
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-[#C8D2DF]/10 pt-8 text-xs text-[#C8D2DF]/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.
            </p>
            <p>
              Domain registration, hosting, professional email, premium plugins, payment gateway
              charges, and advanced functionality are charged separately where applicable.
            </p>
          </div>
        </div>
      </footer>

      <FloatingWhatsAppButton hidden={introVisible || mobileOpen} />
    </div>
  );
}
