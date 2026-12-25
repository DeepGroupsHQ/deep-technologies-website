import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ClipboardCheck,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface EstimatorBasePackage {
  id: 'landing' | 'portfolio' | 'business' | 'corporate' | 'ecommerce' | 'webapp';
  label: string;
  price: number | null; // null = Custom quotation
  includedPages: number;
  minPages: number;
  extraPageRate: number;
  enquiryService: string;
  timeline: string;
  note: string;
  popular?: boolean;
  includesStandardEssentials: boolean;
}

interface EstimatorAddon {
  id: string;
  label: string;
  description: string;
  price: number;
  daysAdded: number;
  includedIn?: EstimatorBasePackage['id'][];
  externalNote?: string;
}

const BASE_PACKAGES: EstimatorBasePackage[] = [
  {
    id: 'landing',
    label: 'Landing Page',
    price: 2999,
    includedPages: 1,
    minPages: 1,
    extraPageRate: 1500,
    enquiryService: 'Landing Page Development (₹2,999 onwards)',
    timeline: '5–7 working days',
    note: 'Single focused campaign or launch page.',
    includesStandardEssentials: false,
  },
  {
    id: 'portfolio',
    label: 'Portfolio Website',
    price: 4999,
    includedPages: 3,
    minPages: 1,
    extraPageRate: 1500,
    enquiryService: 'Portfolio Website Development (₹4,999 onwards)',
    timeline: '7–10 working days',
    note: 'Personal or creative showcase with project view.',
    includesStandardEssentials: false,
  },
  {
    id: 'business',
    label: 'Business Website',
    price: 9999,
    includedPages: 5,
    minPages: 1,
    extraPageRate: 1500,
    enquiryService: 'Business Website Package (₹9,999)',
    timeline: '7–14 working days',
    note: 'Standard 5-page package (₹5,000 advance / ₹4,999 balance).',
    popular: true,
    includesStandardEssentials: true,
  },
  {
    id: 'corporate',
    label: 'Corporate Website',
    price: 14999,
    includedPages: 8,
    minPages: 5,
    extraPageRate: 1500,
    enquiryService: 'Corporate Website Development (₹14,999 onwards)',
    timeline: '10–18 working days',
    note: 'Structured multi-page website with deeper navigation.',
    includesStandardEssentials: true,
  },
  {
    id: 'ecommerce',
    label: 'E-commerce Website',
    price: 24999,
    includedPages: 10,
    minPages: 5,
    extraPageRate: 1800,
    enquiryService: 'E-commerce Website Development (₹24,999 onwards)',
    timeline: '14–25 working days',
    note: 'Online store layout with categories & product pages.',
    includesStandardEssentials: true,
  },
  {
    id: 'webapp',
    label: 'Web Application',
    price: null,
    includedPages: 6,
    minPages: 1,
    extraPageRate: 0,
    enquiryService: 'Web Application Development (Custom quotation)',
    timeline: 'Custom schedule',
    note: 'Portals, booking tools, or custom dashboards.',
    includesStandardEssentials: false,
  },
];

const ADDONS: EstimatorAddon[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp Integration',
    description: 'Click-to-chat button connected to your verified business number.',
    price: 750,
    daysAdded: 0,
    includedIn: ['business', 'corporate', 'ecommerce'],
  },
  {
    id: 'google-maps',
    label: 'Google Maps Embed',
    description: 'Interactive map embed for your verified office or store location.',
    price: 750,
    daysAdded: 0,
    includedIn: ['business', 'corporate', 'ecommerce'],
  },
  {
    id: 'galleries',
    label: 'Expanded Image Galleries',
    description: 'Filterable showcase galleries beyond standard page sections.',
    price: 1500,
    daysAdded: 2,
  },
  {
    id: 'catalogue',
    label: 'Product Catalogue (Search & Filter)',
    description: 'Multi-category product listing with detail views and enquiry links.',
    price: 4500,
    daysAdded: 4,
    includedIn: ['ecommerce'],
  },
  {
    id: 'appointments',
    label: 'Appointment / Booking Form',
    description: 'Structured booking requests or calendar scheduling embed.',
    price: 3000,
    daysAdded: 3,
  },
  {
    id: 'payments',
    label: 'Online Payment Gateway Setup',
    description: 'Checkout gateway integration for direct online payments.',
    price: 4000,
    daysAdded: 4,
    externalNote: 'Gateway setup & transaction fees billed separately',
  },
  {
    id: 'multilingual',
    label: 'Multilingual Support (1 Extra Language)',
    description: 'Language switcher using your approved translated text.',
    price: 3500,
    daysAdded: 4,
  },
  {
    id: 'seo-boost',
    label: 'Extended On-Page SEO Pack',
    description: 'Structured headings, sitemap, OpenGraph cards & meta review across all pages.',
    price: 2000,
    daysAdded: 2,
  },
  {
    id: 'content-assist',
    label: 'Content Structuring & Copy Polish',
    description: 'Editing and organizing your raw business notes into clear page copy.',
    price: 2500,
    daysAdded: 3,
  },
];

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function inferBudgetOption(total: number | null, pkgId: EstimatorBasePackage['id']): string {
  if (total === null || pkgId === 'webapp') return '₹50,000+ (Web Application)';
  if (total <= 4999) return '₹2,999 – ₹4,999 (Landing / Portfolio)';
  if (total === 9999) return '₹9,999 (Business Website Package)';
  if (total <= 24999) return '₹14,999 – ₹24,999 (Corporate / Advanced)';
  if (total <= 50000) return '₹24,999 – ₹50,000 (E-commerce / Custom)';
  return '₹50,000+ (Web Application)';
}

export function WebsiteCostEstimator() {
  const prefersReduced = useReducedMotion();
  const [selectedPackageId, setSelectedPackageId] = useState<EstimatorBasePackage['id']>('business');
  const [pageCount, setPageCount] = useState<number>(5);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const activePackage = useMemo(
    () => BASE_PACKAGES.find((p) => p.id === selectedPackageId) ?? BASE_PACKAGES[2],
    [selectedPackageId]
  );

  const handleSelectPackage = (pkg: EstimatorBasePackage) => {
    setSelectedPackageId(pkg.id);
    setPageCount(pkg.includedPages);
    setSelectedAddonIds((prev) =>
      prev.filter((id) => {
        const addon = ADDONS.find((a) => a.id === id);
        return !addon?.includedIn?.includes(pkg.id);
      })
    );
  };

  const toggleAddon = (addon: EstimatorAddon) => {
    if (addon.includedIn?.includes(activePackage.id)) return;
    setSelectedAddonIds((prev) =>
      prev.includes(addon.id) ? prev.filter((id) => id !== addon.id) : [...prev, addon.id]
    );
  };

  const handleReset = () => {
    setSelectedPackageId('business');
    setPageCount(5);
    setSelectedAddonIds([]);
    setCopied(false);
  };

  const clampedPageCount = Math.max(activePackage.minPages, Math.min(20, pageCount));
  const extraPages = Math.max(0, clampedPageCount - activePackage.includedPages);
  const extraPagesCost =
    activePackage.price === null ? 0 : extraPages * activePackage.extraPageRate;

  const activeAddons = useMemo(
    () =>
      ADDONS.filter(
        (addon) =>
          selectedAddonIds.includes(addon.id) && !addon.includedIn?.includes(activePackage.id)
      ),
    [selectedAddonIds, activePackage.id]
  );

  const addonsCost = activeAddons.reduce((sum, addon) => sum + addon.price, 0);
  const addonDays = activeAddons.reduce((sum, addon) => sum + addon.daysAdded, 0);

  const totalCost =
    activePackage.price === null ? null : activePackage.price + extraPagesCost + addonsCost;

  // Preserve exact ₹5,000 advance / ₹4,999 remaining split for the flagship ₹9,999 Business Website
  const isExactStandardBusiness =
    activePackage.id === 'business' && extraPages === 0 && activeAddons.length === 0;

  const advanceAmount =
    totalCost === null ? null : isExactStandardBusiness ? 5000 : Math.ceil(totalCost / 2);
  const remainingAmount = totalCost === null || advanceAmount === null ? null : totalCost - advanceAmount;

  const estimatedTimeline = useMemo(() => {
    if (activePackage.id === 'webapp') return 'Custom schedule (quoted after discussion)';
    if (isExactStandardBusiness) return '7–14 working days';
    const extraPageDays = Math.ceil(extraPages / 2);
    const totalExtra = extraPageDays + addonDays;
    if (totalExtra === 0) return activePackage.timeline;
    const match = activePackage.timeline.match(/(\d+)–(\d+)/);
    if (!match) return activePackage.timeline;
    const min = Number(match[1]) + Math.floor(totalExtra * 0.6);
    const max = Number(match[2]) + totalExtra;
    return `${min}–${max} working days`;
  }, [activePackage, isExactStandardBusiness, extraPages, addonDays]);

  const quoteSummaryText = useMemo(() => {
    const lines = [
      `Estimated Website Quote — DEEP TECHNOLOGIES`,
      `Package: ${activePackage.label}${
        activePackage.price !== null ? ` (${formatINR(activePackage.price)})` : ' (Custom quotation)'
      }`,
      `Pages: ${clampedPageCount}${
        extraPages > 0 && activePackage.price !== null
          ? ` (${extraPages} extra × ${formatINR(activePackage.extraPageRate)} = ${formatINR(extraPagesCost)})`
          : ' (within base scope)'
      }`,
    ];
    if (activeAddons.length > 0) {
      lines.push(
        `Add-ons: ${activeAddons
          .map((a) => `${a.label}${activePackage.price !== null ? ` (${formatINR(a.price)})` : ''}`)
          .join(', ')}`
      );
    } else {
      lines.push('Add-ons: None selected');
    }
    if (totalCost !== null && advanceAmount !== null && remainingAmount !== null) {
      lines.push(`Indicative Total: ${formatINR(totalCost)}`);
      lines.push(`Payment Split: ${formatINR(advanceAmount)} advance / ${formatINR(remainingAmount)} remaining`);
    } else {
      lines.push('Indicative Total: Custom quotation required');
    }
    lines.push(`Estimated Timeline: ${estimatedTimeline}`);
    lines.push('Note: Domain, hosting, business email, premium plugins & payment gateway fees are separate.');
    return lines.join('\n');
  }, [
    activePackage,
    clampedPageCount,
    extraPages,
    extraPagesCost,
    activeAddons,
    totalCost,
    advanceAmount,
    remainingAmount,
    estimatedTimeline,
  ]);

  const contactHref = useMemo(() => {
    const params = new URLSearchParams();
    params.set('service', activePackage.enquiryService);
    params.set('budget', inferBudgetOption(totalCost, activePackage.id));
    params.set('estimate', quoteSummaryText);
    return `/contact?${params.toString()}`;
  }, [activePackage, totalCost, quoteSummaryText]);

  const whatsappQuoteHref = useMemo(
    () => buildWhatsAppUrl(quoteSummaryText),
    [quoteSummaryText]
  );

  const handleCopyQuote = async () => {
    try {
      await navigator.clipboard.writeText(quoteSummaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = quoteSummaryText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2600);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <section
      id="cost-estimator"
      aria-labelledby="cost-estimator-heading"
      className="border-t border-[#C8D2DF]/10 bg-[#020817] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">
              Interactive Cost Estimator
            </p>
            <h2
              id="cost-estimator-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              Calculate an instant website quote.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/80 sm:text-base">
              Pick your starting website type, adjust the number of pages, and toggle optional
              add-ons to see an estimated cost, payment split, and delivery target immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/60 hover:text-white sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Estimator</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Controls */}
          <div className="space-y-8 lg:col-span-7">
            {/* Step 1: Website Type */}
            <div className="surface-card rounded-2xl p-6 sm:p-7">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-white">
                  1. Choose Website Type
                </h3>
                <span className="font-mono text-xs text-[#21C5E8]">Base package</span>
              </div>

              <div
                role="radiogroup"
                aria-label="Website type"
                className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {BASE_PACKAGES.map((pkg) => {
                  const selected = pkg.id === activePackage.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectPackage(pkg)}
                      className={`flex flex-col rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                        selected
                          ? 'border-[#168BFF] bg-[#168BFF]/15'
                          : 'border-[#C8D2DF]/14 bg-[#030b1c]/80 hover:border-[#21C5E8]/45'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-white">
                          {pkg.label}
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#21C5E8]">
                          {pkg.price !== null ? formatINR(pkg.price) : 'Custom'}
                        </span>
                      </div>
                      <span className="mt-1.5 text-xs leading-relaxed text-[#C8D2DF]/72">
                        {pkg.note}
                      </span>
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#C8D2DF]/60">
                        <span>
                          {pkg.price !== null
                            ? `Up to ${pkg.includedPages} ${pkg.includedPages === 1 ? 'page' : 'pages'}`
                            : 'Tailored scope'}
                        </span>
                        {pkg.popular && (
                          <span className="font-semibold uppercase tracking-wider text-[#21C5E8]">
                            Popular
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Page Count */}
            <div className="surface-card rounded-2xl p-6 sm:p-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    2. Number of Pages
                  </h3>
                  <p className="mt-1 text-xs text-[#C8D2DF]/72">
                    {activePackage.price !== null
                      ? `${activePackage.label} includes up to ${activePackage.includedPages} ${
                          activePackage.includedPages === 1 ? 'page' : 'pages'
                        }. Extra pages estimated at ${formatINR(activePackage.extraPageRate)} each.`
                      : 'Specify your estimated screen/view count for the custom quotation.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    aria-label="Decrease page count"
                    disabled={clampedPageCount <= activePackage.minPages}
                    onClick={() => setPageCount((c) => Math.max(activePackage.minPages, c - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C8D2DF]/22 bg-[#030b1c] text-white transition-colors hover:border-[#21C5E8]/60 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-[3.5rem] text-center font-display text-2xl font-bold tabular-nums text-white"
                  >
                    {clampedPageCount}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase page count"
                    disabled={clampedPageCount >= 20}
                    onClick={() => setPageCount((c) => Math.min(20, c + 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C8D2DF]/22 bg-[#030b1c] text-white transition-colors hover:border-[#21C5E8]/60 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="estimator-pages-range" className="sr-only">
                  Select number of website pages
                </label>
                <input
                  id="estimator-pages-range"
                  type="range"
                  min={activePackage.minPages}
                  max={20}
                  step={1}
                  value={clampedPageCount}
                  onChange={(e) => setPageCount(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#C8D2DF]/20 accent-[#168BFF]"
                />
                <div className="mt-2 flex justify-between font-mono text-[11px] tabular-nums text-[#C8D2DF]/58">
                  <span>
                    {activePackage.minPages} {activePackage.minPages === 1 ? 'page' : 'pages'}
                  </span>
                  <span>
                    {extraPages > 0 && activePackage.price !== null
                      ? `+${extraPages} extra (+${formatINR(extraPagesCost)})`
                      : 'Within base allowance'}
                  </span>
                  <span>20 pages</span>
                </div>
              </div>
            </div>

            {/* Step 3: Optional Add-ons */}
            <div className="surface-card rounded-2xl p-6 sm:p-7">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-white">
                  3. Select Features &amp; Add-ons
                </h3>
                <span className="font-mono text-xs text-[#21C5E8]">
                  {activeAddons.length} selected
                </span>
              </div>
              <p className="mt-1 text-xs text-[#C8D2DF]/72">
                Features already part of your selected package are marked as Included.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ADDONS.map((addon) => {
                  const isIncluded = Boolean(addon.includedIn?.includes(activePackage.id));
                  const isSelected = !isIncluded && selectedAddonIds.includes(addon.id);

                  return (
                    <button
                      key={addon.id}
                      type="button"
                      role="checkbox"
                      aria-checked={isIncluded || isSelected}
                      disabled={isIncluded}
                      onClick={() => toggleAddon(addon)}
                      className={`flex flex-col rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                        isIncluded
                          ? 'cursor-default border-[#21C5E8]/35 bg-[#061830]/70'
                          : isSelected
                            ? 'border-[#168BFF] bg-[#168BFF]/14'
                            : 'border-[#C8D2DF]/14 bg-[#030b1c]/80 hover:border-[#21C5E8]/45'
                      }`}
                    >
                      <div className="flex w-full items-start justify-between gap-3">
                        <span className="font-display text-sm font-semibold leading-snug text-white">
                          {addon.label}
                        </span>
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                            isIncluded || isSelected
                              ? 'border-[#21C5E8] bg-[#21C5E8] text-[#010611]'
                              : 'border-[#C8D2DF]/30 bg-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          {(isIncluded || isSelected) && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                      </div>

                      <span className="mt-1.5 text-xs leading-relaxed text-[#C8D2DF]/72">
                        {addon.description}
                      </span>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        {isIncluded ? (
                          <span className="font-semibold text-[#21C5E8]">Included in package</span>
                        ) : activePackage.price === null ? (
                          <span className="font-medium text-[#C8D2DF]/78">Quoted in scope</span>
                        ) : (
                          <span className="font-mono font-semibold tabular-nums text-[#21C5E8]">
                            +{formatINR(addon.price)} est.
                          </span>
                        )}
                        {addon.externalNote && (
                          <span className="text-[10px] text-[#C8D2DF]/58">Fees separate</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Quote Summary */}
          <motion.aside
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            aria-label="Instant quote summary"
            className="lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-3xl border border-[#168BFF]/55 bg-[#06142b] p-7 shadow-[0_24px_70px_-24px_rgba(22,139,255,0.45)] sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#21C5E8] to-transparent"
              />

              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#21C5E8]">
                Instant Estimate
              </p>

              <div className="mt-3 border-b border-[#C8D2DF]/12 pb-6">
                <p
                  aria-live="polite"
                  className="font-display text-4xl font-bold tracking-tight text-white tabular-nums sm:text-5xl"
                >
                  {totalCost !== null ? formatINR(totalCost) : 'Custom Quote'}
                </p>
                <p className="mt-2 text-xs text-[#C8D2DF]/74">
                  Estimated timeline:{' '}
                  <span className="font-semibold text-white">{estimatedTimeline}</span>
                </p>
              </div>

              {/* Payment Split */}
              {totalCost !== null && advanceAmount !== null && remainingAmount !== null ? (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#168BFF]/30 bg-[#040d1e] p-4">
                    <p className="text-[11px] text-[#C8D2DF]/68">Advance to start</p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums text-white">
                      {formatINR(advanceAmount)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#168BFF]/30 bg-[#040d1e] p-4">
                    <p className="text-[11px] text-[#C8D2DF]/68">Before handover</p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums text-white">
                      {formatINR(remainingAmount)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-[#21C5E8]/30 bg-[#040d1e] p-4 text-xs leading-relaxed text-[#C8D2DF]/82">
                  Custom web applications are quoted after a requirements discussion outlining your
                  user workflows, APIs, and database needs.
                </div>
              )}

              {/* Itemized Breakdown */}
              <div className="mt-6 space-y-2.5 border-t border-[#C8D2DF]/12 pt-5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#C8D2DF]/84">{activePackage.label}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-white">
                    {activePackage.price !== null ? formatINR(activePackage.price) : 'Custom'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#C8D2DF]/84">
                    {clampedPageCount} {clampedPageCount === 1 ? 'page' : 'pages'}
                    {extraPages > 0 && activePackage.price !== null ? ` (${extraPages} extra)` : ''}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#C8D2DF]/80">
                    {activePackage.price === null
                      ? 'In scope'
                      : extraPages > 0
                        ? `+${formatINR(extraPagesCost)}`
                        : 'Included'}
                  </span>
                </div>

                {activePackage.includesStandardEssentials && (
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <span className="text-[#C8D2DF]/68">
                      Responsive, contact form, WhatsApp, Maps, SEO &amp; 2 revisions
                    </span>
                    <span className="shrink-0 font-semibold text-[#21C5E8]">Included</span>
                  </div>
                )}

                {activeAddons.map((addon) => (
                  <div key={addon.id} className="flex items-center justify-between gap-4">
                    <span className="text-[#C8D2DF]/84">{addon.label}</span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-white">
                      {activePackage.price !== null ? `+${formatINR(addon.price)}` : 'In scope'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="mt-7 space-y-3">
                <Link
                  to={contactHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                >
                  <span>Request This Quote</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#C8D2DF]/25 px-5 py-2.5 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-[#21C5E8]/60 hover:text-white"
                >
                  {copied ? (
                    <>
                      <ClipboardCheck className="h-4 w-4 text-[#21C5E8]" aria-hidden="true" />
                      <span>Quote Summary Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Quote Summary</span>
                    </>
                  )}
                </button>
                {whatsappQuoteHref && (
                  <a
                    href={whatsappQuoteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#21C5E8]/35 bg-[#21C5E8]/8 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#21C5E8] hover:bg-[#21C5E8]/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#21C5E8]" aria-hidden="true" />
                    <span>Send Quote via WhatsApp</span>
                  </a>
                )}
              </div>

              <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#C8D2DF]/12 bg-[#030b1c]/80 p-3.5 text-[11px] leading-relaxed text-[#C8D2DF]/72">
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#21C5E8]"
                  aria-hidden="true"
                />
                <span>
                  This calculator gives an indicative estimate only. Final pricing is confirmed in
                  writing after reviewing requirements. Domain, hosting, business email, premium
                  plugins, and payment gateway fees are billed separately.
                </span>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
