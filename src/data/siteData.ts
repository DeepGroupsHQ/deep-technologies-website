export type ServiceCategory = 'all' | 'websites' | 'applications' | 'optimization';

export type ServiceIconName =
  | 'globe'
  | 'building'
  | 'shopping-bag'
  | 'user'
  | 'zap'
  | 'layers'
  | 'code'
  | 'refresh-cw'
  | 'shield';

export type ProjectCategory = 'all' | 'web' | 'application' | 'redesign';

export type MetricCategory = 'all' | 'performance' | 'reliability' | 'security' | 'efficiency';

export type ArchitectureLayerId = 'all' | 'client' | 'api' | 'security' | 'data';

export interface ServiceItem {
  id: string;
  index: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  iconName: ServiceIconName;
  startingPrice: string;
  description: string;
  extendedOverview: string;
  features: string[];
  deliverables: string[];
  benefits: string[];
  examples: string[];
}

export interface PricingTier {
  id: string;
  name: string;
  price: string;
  suffix: string;
  summary: string;
  highlights: string[];
  highlight?: boolean;
  enquiryValue: string;
  serviceSlug: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  summary: string;
  deliverable: string;
  activities: string[];
}

export interface ArchitectureNode {
  id: string;
  label: string;
  subtitle: string;
  layer: Exclude<ArchitectureLayerId, 'all'>;
  x: number;
  y: number;
  tech: string;
  protocol: string;
  responsibility: string;
  resilience: string;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface CaseStudyMetric {
  id: string;
  label: string;
  category: Exclude<MetricCategory, 'all'>;
  baseline: string;
  target: string;
  unit: string;
  baselineScore: number;
  targetScore: number;
  note: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  visualVariant: 'corporate' | 'portal' | 'automation';
  description: string;
  technologies: string[];
  approvalStatus: string;
  note: string;
  liveDemoUrl?: string;
  githubUrl?: string;
  caseStudy: {
    challenge: string;
    approach: string;
    durationEstimate: string;
    deliverables: string[];
    metrics: CaseStudyMetric[];
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
    verificationNote: string;
  };
}

export interface ClientStory {
  id: string;
  index: string;
  category: string;
  verificationStatus: string;
  title: string;
  challenge: string;
  solution: string;
  technologies: string[];
  outcomeLabel: string;
  quote: string;
  attributionName: string;
  attributionRole: string;
  outcomeNote: string;
}

export interface TechGroup {
  id: string;
  category: string;
  description: string;
  items: { name: string; role: string }[];
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  status: 'Launched' | 'In Development' | 'Prototype';
  description: string;
  extendedOverview: string;
  plannedFocusAreas: string[];
  honestNote: string;
}

export interface CareerTrack {
  id: string;
  title: string;
  value: 'Internship Opportunity' | 'Developer Opportunity' | 'Designer Opportunity';
  status: string;
  summary: string;
  focusAreas: string[];
}

export interface FaqItem {
  id: string;
  category:
    | 'Pricing & Payments'
    | 'Process & Timeline'
    | 'Scope & Technical'
    | 'Support & Ownership';
  question: string;
  answer: string;
}

export const BRAND = {
  name: 'DEEP TECHNOLOGIES',
  category: 'Website Design & Development',
  tagline: 'INNOVATE • BUILD • TRANSFORM',
  iconSrc: '/assets/deep-d-icon.png',
  vision:
    'Make modern, reliable website engineering accessible to ambitious businesses, startups, and professionals.',
  mission:
    'Deliver responsive, fast, and clearly scoped websites with transparent pricing and dependable handover.',
  philosophy:
    'DEEP TECHNOLOGIES focuses on practical web craftsmanship—clean structure, honest pricing, transparent communication, and mobile-first experiences built to perform.',
};

export const SITE_CONFIG = {
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || 'deepgrouphq@gmail.com',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.trim() || '',
  instagramUrl: (import.meta.env.VITE_INSTAGRAM_URL as string | undefined)?.trim() || '',
  linkedinUrl: (import.meta.env.VITE_LINKEDIN_URL as string | undefined)?.trim() || '',
  githubUrl: (import.meta.env.VITE_GITHUB_URL as string | undefined)?.trim() || '',
  officeAddress: (import.meta.env.VITE_OFFICE_ADDRESS as string | undefined)?.trim() || '',
  mapsEmbedUrl: (import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL as string | undefined)?.trim() || '',
};

export const ENQUIRY_SERVICE_OPTIONS = [
  'Landing Page Development',
  'Personal Portfolio Website',
  'Business Website',
  'Resume Website',
  'Website Redesign',
  'Website Maintenance',
] as const;

export type EnquiryServiceOption = (typeof ENQUIRY_SERVICE_OPTIONS)[number];

export const BUDGET_OPTIONS: string[] = [
  '₹2,999 – ₹4,999 (Landing Page)',
  '₹4,999 – ₹9,999 (Portfolio / Resume)',
  '₹9,999 (Business Website Package)',
  '₹14,999 – ₹24,999 (Corporate Website)',
  '₹24,999+ (E-commerce Website)',
  'Custom Quotation (Web Application)',
];

export const CORE_VALUES = [
  {
    index: '01',
    title: 'Transparency First',
    description:
      'Fixed starting ranges, itemized separate costs, and written scope confirmation before development starts.',
  },
  {
    index: '02',
    title: 'Responsive Craftsmanship',
    description:
      'Every website is built mobile-first so layouts, typography, and forms work smoothly across phones, tablets, and desktops.',
  },
  {
    index: '03',
    title: 'Clean Maintainable Code',
    description:
      'Structured HTML5, CSS3, TypeScript, and modern frameworks that keep performance sharp and future edits straightforward.',
  },
  {
    index: '04',
    title: 'Honest Representation',
    description:
      'No fabricated awards, invented client logos, or inflated numbers—only real deliverables and clearly labeled concept previews.',
  },
];

export const PROCESS_TARGET_TIMELINE = '7–14 working days (standard business site)';

export const STANDARD_PACKAGE = {
  tier: 'Featured Package · Business Website',
  price: '₹9,999',
  timeline: '7–14 working days target',
  timelineDetail:
    '7–14 working days from project kickoff, subject to scope clarity, timely submission of required content, client approvals, and receipt of the ₹5,000 advance payment.',
  subtitle:
    'Complete responsive website for growing businesses, startups, and service providers—with transparent 50% advance terms and no hidden fees.',
  paymentTerms: [
    {
      label: '50% Advance Payment',
      amount: '₹5,000',
      percent: '50% advance',
      detail: '₹5,000 advance payment is required to start the project and reserve your build slot.',
    },
    {
      label: 'Remaining Payment',
      amount: '₹4,999',
      percent: 'Balance',
      detail:
        '₹4,999 balance payment is due after project completion, client review, and before final website handover.',
    },
  ],
  includedItems: [
    'Up to 5 custom-designed website pages',
    'Responsive desktop, tablet, and mobile layout',
    'Business information, services, and media integration',
    'Validated contact / enquiry form',
    'WhatsApp chat integration (when verified number is supplied)',
    'Google Maps embed integration (when address is supplied)',
    'Basic on-page SEO setup (titles, meta descriptions, semantic HTML)',
    'Social media links integration',
    'Deployment and final handover',
    'Two structured revision rounds',
  ],
  separateCosts: [
    'Domain registration and annual renewals',
    'Web hosting plans and server infrastructure',
    'Professional business email subscriptions',
    'Paid / premium plugins, themes, or third-party licenses',
    'Payment gateway setup and transaction charges',
    'Additional pages or advanced custom functionality beyond scope',
  ],
  scopePolicy:
    'Domain registration, hosting, professional email subscriptions, and additional features are charged separately where applicable. Extra pages beyond the 5-page limit, extra revision rounds beyond two, copywriting, or custom backend integrations are quoted clearly in writing before work begins.',
};

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'landing-page',
    name: 'LANDING PAGE',
    price: '₹2,999',
    suffix: 'onwards',
    summary: 'Focused single-page launch site designed for campaigns, products, or lead capture.',
    highlights: [
      'High-clarity single-page structure',
      'Mobile-responsive layout',
      'Lead / enquiry CTA section',
      'Basic on-page SEO setup',
    ],
    enquiryValue: 'Landing Page Development (₹2,999 onwards)',
    serviceSlug: 'landing-page',
  },
  {
    id: 'portfolio',
    name: 'PORTFOLIO WEBSITE',
    price: '₹4,999',
    suffix: 'onwards',
    summary: 'Clean personal or creative showcase for professionals, designers, and developers.',
    highlights: [
      'Projects / work showcase grid',
      'About, skills, and resume links',
      'Contact form & social links',
      'Fast responsive presentation',
    ],
    enquiryValue: 'Personal Portfolio Website (₹4,999 onwards)',
    serviceSlug: 'portfolio-website',
  },
  {
    id: 'business',
    name: 'BUSINESS WEBSITE',
    price: '₹9,999',
    suffix: 'total cost',
    summary: 'Up to 5 custom pages with ₹5,000 advance and ₹4,999 balance before final handover.',
    highlights: [
      'Up to 5 custom website pages',
      'Contact form, WhatsApp & Maps',
      'Basic SEO & social integration',
      'Two revision rounds included',
    ],
    highlight: true,
    enquiryValue: 'Business Website Package (₹9,999)',
    serviceSlug: 'business-website',
  },
  {
    id: 'corporate',
    name: 'CORPORATE WEBSITE',
    price: '₹14,999',
    suffix: 'onwards',
    summary: 'Multi-page company presence with structured service pages and scalable architecture.',
    highlights: [
      'Expanded multi-page sitemap',
      'Dedicated service & team views',
      'Structured enquiry routing',
      'SEO-friendly page hierarchy',
    ],
    enquiryValue: 'Corporate Website Development (₹14,999 onwards)',
    serviceSlug: 'corporate-website',
  },
  {
    id: 'ecommerce',
    name: 'E-COMMERCE WEBSITE',
    price: '₹24,999',
    suffix: 'onwards',
    summary: 'Online storefront with product catalog, cart flow, and payment gateway readiness.',
    highlights: [
      'Product catalog & categories',
      'Cart and checkout workflow',
      'Order & customer notifications',
      'Payment gateway integration (fees separate)',
    ],
    enquiryValue: 'E-commerce Website Development (₹24,999 onwards)',
    serviceSlug: 'ecommerce-website',
  },
  {
    id: 'webapp',
    name: 'WEB APPLICATION',
    price: 'Custom',
    suffix: 'quotation',
    summary: 'Tailored portals, dashboards, booking systems, and database-backed web apps.',
    highlights: [
      'User authentication & roles',
      'API & database architecture',
      'Admin dashboard workflows',
      'Written milestone quotation',
    ],
    enquiryValue: 'Web Application Development (Custom quotation)',
    serviceSlug: 'web-application',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'svc-business',
    index: '01',
    slug: 'business-website',
    title: 'Business Website Development',
    shortTitle: 'Business Websites',
    category: 'websites',
    categoryLabel: 'Websites',
    iconName: 'globe',
    startingPrice: '₹9,999',
    description:
      'Complete up-to-5-page websites for small and growing businesses with contact forms, WhatsApp, Maps, and mobile responsiveness.',
    extendedOverview:
      'Our flagship ₹9,999 Business Website package gives companies a credible, fast, mobile-ready online presence—covering up to 5 pages, clear enquiry paths, two revision rounds, and transparent ₹5,000 advance / ₹4,999 balance payment terms.',
    features: [
      'Up to 5 custom-designed website pages',
      'Responsive desktop, tablet, and mobile layouts',
      'Contact form with validation',
      'WhatsApp and Google Maps integration',
      'Basic on-page SEO and social media links',
      'Two structured revision rounds',
    ],
    deliverables: [
      'Deployed production website',
      'Responsive navigation & footer',
      'Configured enquiry & chat links',
      'Basic metadata & handover notes',
    ],
    benefits: [
      'Clear ₹9,999 fixed package pricing',
      'Simple 50% advance (₹5,000) / balance (₹4,999) split',
      'Target completion in 7–14 working days',
      'Easy for customers to contact you on mobile',
    ],
    examples: [
      'Local service business & clinic websites',
      'Consulting firm or agency brochure sites',
      'Showroom, studio, and contractor websites',
    ],
  },
  {
    id: 'svc-corporate',
    index: '02',
    slug: 'corporate-website',
    title: 'Corporate Website Development',
    shortTitle: 'Corporate Websites',
    category: 'websites',
    categoryLabel: 'Websites',
    iconName: 'building',
    startingPrice: '₹14,999 onwards',
    description:
      'Structured multi-page websites for established firms needing dedicated service pages, leadership sections, and scalable navigation.',
    extendedOverview:
      'Corporate websites communicate authority across multiple offerings and stakeholder audiences. We craft clean information architecture, consistent branding, accessible navigation, and SEO-friendly page structures ready to grow with your organization.',
    features: [
      'Multi-page sitemap (6+ pages)',
      'Dedicated service, policy & team pages',
      'Structured enquiry forms by department',
      'Performance-optimized asset delivery',
    ],
    deliverables: [
      'Scalable React / modern web frontend',
      'Reusable page section system',
      'On-page SEO & OpenGraph tags',
      'Deployment & documentation',
    ],
    benefits: [
      'Consistent professional brand impression',
      'Simple content expansion for new divisions',
      'Built for speed and mobile usability',
    ],
    examples: [
      'Multi-service B2B company portals',
      'Manufacturing & logistics company websites',
      'Training institutes and advisory firms',
    ],
  },
  {
    id: 'svc-ecommerce',
    index: '03',
    slug: 'ecommerce-website',
    title: 'E-commerce Website Development',
    shortTitle: 'E-commerce Websites',
    category: 'applications',
    categoryLabel: 'Storefronts',
    iconName: 'shopping-bag',
    startingPrice: '₹24,999 onwards',
    description:
      'Modern online stores with organized product catalogs, shopping cart flows, and payment gateway readiness.',
    extendedOverview:
      'Sell products cleanly online with intuitive category browsing, mobile-friendly product views, cart management, and checkout integration. Payment gateway charges, domain, and hosting are billed separately by the respective providers.',
    features: [
      'Product catalog & category filtering',
      'Responsive product detail pages',
      'Shopping cart & checkout flow',
      'Payment gateway integration support',
    ],
    deliverables: [
      'Storefront UI & cart workflow',
      'Product & order management setup',
      'Mobile-first checkout experience',
      'Launch testing & handover',
    ],
    benefits: [
      'Streamlined shopping experience on phones',
      'Clear pricing separated from gateway fees',
      'Built for catalog growth and clarity',
    ],
    examples: [
      'Boutique retail & apparel stores',
      'Specialty food or craft product shops',
      'Direct-to-consumer digital catalogs',
    ],
  },
  {
    id: 'svc-portfolio',
    index: '04',
    slug: 'portfolio-website',
    title: 'Portfolio Website Development',
    shortTitle: 'Portfolio Websites',
    category: 'websites',
    categoryLabel: 'Websites',
    iconName: 'user',
    startingPrice: '₹4,999 onwards',
    description:
      'Tailored personal portfolios and resume websites for developers, designers, freelancers, and creative professionals.',
    extendedOverview:
      'Stand out to recruiters and clients with a clean, fast-loading portfolio or online resume showcasing your projects, skills, case studies, and direct contact options.',
    features: [
      'Selected projects & case study views',
      'Skills, experience & education sections',
      'Downloadable resume link support',
      'Social, GitHub & LinkedIn links',
    ],
    deliverables: [
      'Responsive portfolio website',
      'Project showcase layout',
      'Direct contact or enquiry section',
      'Custom domain deployment support',
    ],
    benefits: [
      'Stronger personal brand presence',
      'Quick updates when new projects launch',
      'Accessible on desktop and mobile screens',
    ],
    examples: [
      'Software engineer & designer portfolios',
      'Photographer or architect showcases',
      'Interactive online resume websites',
    ],
  },
  {
    id: 'svc-landing',
    index: '05',
    slug: 'landing-page',
    title: 'Landing Page Development',
    shortTitle: 'Landing Pages',
    category: 'websites',
    categoryLabel: 'Websites',
    iconName: 'zap',
    startingPrice: '₹2,999 onwards',
    description:
      'Focused single-page websites built for marketing campaigns, product launches, events, and lead generation.',
    extendedOverview:
      'When you need to explain one clear offer and capture enquiries quickly, a dedicated landing page eliminates distractions and keeps visitors moving toward your call to action.',
    features: [
      'Focused headline and value proposition',
      'Benefits, highlights & FAQ sections',
      'Lead capture form or WhatsApp CTA',
      'Fast page load optimization',
    ],
    deliverables: [
      'Single-page responsive build',
      'Conversion-oriented layout',
      'Basic analytics / SEO tag readiness',
      'Production deployment',
    ],
    benefits: [
      'Affordable starting price at ₹2,999',
      'Rapid turnaround for campaigns',
      'Clean mobile layout for ad traffic',
    ],
    examples: [
      'Product launch & waitlist pages',
      'Workshop, event, or webinar registration',
      'Service-specific ad campaign pages',
    ],
  },
  {
    id: 'svc-webapp',
    index: '06',
    slug: 'web-application',
    title: 'Web Application Development',
    shortTitle: 'Web Applications',
    category: 'applications',
    categoryLabel: 'Web Apps',
    iconName: 'layers',
    startingPrice: 'Custom quotation',
    description:
      'Interactive, database-backed web applications including client portals, dashboards, and internal tools.',
    extendedOverview:
      'For workflows that go beyond informational websites, we architect custom React and Node.js/backend web applications with authentication, API integration, and secure databases such as Firebase, Supabase, or MySQL.',
    features: [
      'Role-aware authentication & dashboards',
      'REST API & database integration',
      'Forms, validation & reporting views',
      'Modular, extensible TypeScript codebase',
    ],
    deliverables: [
      'Architecture & scope specification',
      'Frontend + backend implementation',
      'Database rules & security testing',
      'Deployment & handover guide',
    ],
    benefits: [
      'Tailored strictly to real workflows',
      'Clear milestone-based quotations',
      'Secure handling of user data',
    ],
    examples: [
      'Booking & scheduling portals',
      'Client request tracking dashboards',
      'Custom inventory or lead management apps',
    ],
  },
  {
    id: 'svc-custom',
    index: '07',
    slug: 'custom-website',
    title: 'Custom Website Development',
    shortTitle: 'Custom Websites',
    category: 'applications',
    categoryLabel: 'Custom Builds',
    iconName: 'code',
    startingPrice: 'Custom quotation',
    description:
      'Bespoke website layouts, interactive calculators, specialized integrations, and unique frontend experiences.',
    extendedOverview:
      'Have a specific visual concept or interactive requirement? We design and code custom websites from scratch without forcing your idea into rigid templates.',
    features: [
      'Tailored UI/UX layout architecture',
      'Interactive widgets & cost estimators',
      'Third-party API & webhook integration',
      'Fine-tuned animations & accessibility',
    ],
    deliverables: [
      'Custom frontend & responsive breakpoints',
      'Interactive components & state logic',
      'Cross-browser QA verification',
      'Full source handover',
    ],
    benefits: [
      'Built to match your exact brief',
      'No bloated template overhead',
      'Clean room for future feature phases',
    ],
    examples: [
      'Interactive quote calculators & configurators',
      'Multi-language corporate websites',
      'Bespoke showcase sites with custom motion',
    ],
  },
  {
    id: 'svc-redesign',
    index: '08',
    slug: 'website-redesign',
    title: 'Website Redesign',
    shortTitle: 'Website Redesign',
    category: 'optimization',
    categoryLabel: 'Optimization',
    iconName: 'refresh-cw',
    startingPrice: '₹4,999 onwards',
    description:
      'Modernize outdated websites with updated visual design, improved mobile usability, clearer navigation, and faster load times.',
    extendedOverview:
      'If your existing site feels dated, hard to navigate on phones, or visually inconsistent, we rebuild the layout and structure while preserving your core business content and search-friendly URLs.',
    features: [
      'Visual & typography refresh',
      'Mobile responsiveness overhaul',
      'Navigation & CTA simplification',
      'On-page SEO & metadata cleanup',
    ],
    deliverables: [
      'Updated responsive interface',
      'Refined content hierarchy',
      'Broken-link & mobile QA checks',
      'Smooth launch cutover',
    ],
    benefits: [
      'Instant credibility boost for visitors',
      'Better reading comfort on mobile devices',
      'Clearer paths to enquire or buy',
    ],
    examples: [
      'Refreshing legacy HTML or template sites',
      'Mobile-friendly upgrades for local businesses',
      'Rebranding existing company websites',
    ],
  },
  {
    id: 'svc-maintenance',
    index: '09',
    slug: 'website-maintenance',
    title: 'Website Maintenance & Support',
    shortTitle: 'Maintenance & Support',
    category: 'optimization',
    categoryLabel: 'Support',
    iconName: 'shield',
    startingPrice: 'Custom quotation',
    description:
      'Ongoing updates, content edits, bug fixes, dependency upkeep, and technical support to keep your website dependable.',
    extendedOverview:
      'Keep your site accurate, secure, and running smoothly after launch. We handle routine text and image updates, minor layout refinements, broken-link fixes, and technical troubleshooting on agreed support terms.',
    features: [
      'Content, image & page updates',
      'Bug fixes & broken-link checks',
      'Dependency & security upkeep',
      'Backup & deployment assistance',
    ],
    deliverables: [
      'Agreed support scope & response window',
      'Verified production updates',
      'Summary notes after each change',
    ],
    benefits: [
      'Saves your team time on technical edits',
      'Prevents outdated details from lingering',
      'Predictable, transparent support agreements',
    ],
    examples: [
      'Monthly website care retainers',
      'Seasonal banner & pricing updates',
      'Form, email, and hosting troubleshooting',
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Client Enquiry',
    summary: 'Share your website goals, service type, and preferred timeline via our enquiry form or email.',
    deliverable: 'Enquiry reference ID',
    activities: [
      'Review project type and budget range',
      'Acknowledge receipt and next steps',
      'Identify any reference websites',
    ],
  },
  {
    number: '02',
    title: 'Requirements Discussion',
    summary: 'Clarify target audience, pages needed, integrations, and what content is ready.',
    deliverable: 'Confirmed requirements list',
    activities: [
      'Finalize page count and core features',
      'Confirm separate costs (domain, hosting, email)',
      'Align on delivery expectations',
    ],
  },
  {
    number: '03',
    title: 'Project Planning',
    summary: 'Define sitemap, milestones, revision rounds, and confirm advance payment to start.',
    deliverable: 'Project plan & kickoff confirmation',
    activities: [
      'Outline navigation structure & sections',
      'Schedule design and development milestones',
      'Receive ₹5,000 advance for ₹9,999 package',
    ],
  },
  {
    number: '04',
    title: 'UI/UX Design',
    summary: 'Establish visual direction, color palette, typography, and responsive page layouts.',
    deliverable: 'Visual layout direction',
    activities: [
      'Design hero, content blocks, and CTAs',
      'Plan desktop and mobile breakpoints',
      'Ensure readable contrast and hierarchy',
    ],
  },
  {
    number: '05',
    title: 'Website Development',
    summary: 'Build clean, responsive frontend pages and wire up forms, maps, chat links, and SEO.',
    deliverable: 'Working staging preview',
    activities: [
      'Implement responsive pages and components',
      'Connect contact forms and validation',
      'Add metadata, OpenGraph, and social links',
    ],
  },
  {
    number: '06',
    title: 'Testing & Quality Check',
    summary: 'Verify layout behavior across mobile/desktop sizes, links, forms, and page speed.',
    deliverable: 'QA verification checklist',
    activities: [
      'Test navigation and internal routes',
      'Validate form submission and error states',
      'Check contrast, accessibility, and responsiveness',
    ],
  },
  {
    number: '07',
    title: 'Client Review',
    summary: 'Walk through the live preview together and apply up to two included revision rounds.',
    deliverable: 'Approved final build',
    activities: [
      'Collect consolidated feedback',
      'Complete text, image, and polish adjustments',
      'Confirm readiness for launch',
    ],
  },
  {
    number: '08',
    title: 'Deployment',
    summary: 'Publish the approved site to your chosen hosting platform with SSL and DNS setup.',
    deliverable: 'Live production website',
    activities: [
      'Configure hosting and domain routing',
      'Confirm HTTPS certificate and live forms',
      'Verify mobile rendering on the live URL',
    ],
  },
  {
    number: '09',
    title: 'Final Handover',
    summary: 'Complete the remaining balance (₹4,999 for the ₹9,999 package) and receive final handover.',
    deliverable: 'Live site ownership & handover notes',
    activities: [
      'Verify final balance settlement',
      'Deliver access details and documentation',
      'Outline optional ongoing maintenance',
    ],
  },
];

export const CLIENT_REQUIREMENTS = [
  {
    index: '01',
    title: 'Business Overview',
    description: 'Company name, short bio, target customers, and key services or products.',
  },
  {
    index: '02',
    title: 'Logo & Brand Colors',
    description: 'Official logo files (PNG/SVG) and any preferred color or font guidelines.',
  },
  {
    index: '03',
    title: 'Text & Images',
    description: 'Page copy, photos, product details, and any approved case study materials.',
  },
  {
    index: '04',
    title: 'Contact & Social Links',
    description: 'Official email, phone/WhatsApp number, office address, and social profile URLs.',
  },
  {
    index: '05',
    title: 'Domain & Hosting Info',
    description: 'Existing registrar details if purchased, or confirmation if guidance is needed.',
  },
  {
    index: '06',
    title: 'Reference Websites',
    description: '1–3 example websites showing the tone, structure, or feel you prefer.',
  },
  {
    index: '07',
    title: 'Single Point of Contact',
    description: 'One decision-maker to share consolidated feedback during revision rounds.',
  },
];

export const DOMAIN_INFRA_ITEMS = [
  {
    id: 'domain',
    title: 'Domain Registration',
    costNote: 'Charged separately',
    description:
      'Custom .com, .in, or other domain names are purchased directly in your name through your preferred registrar so you retain full ownership.',
  },
  {
    id: 'hosting',
    title: 'Website Hosting',
    costNote: 'Charged separately',
    description:
      'Static or full-stack hosting tiers (Cloudflare Pages, Vercel, Netlify, or cloud servers) depend on traffic and backend requirements.',
  },
  {
    id: 'email',
    title: 'Professional Business Email',
    costNote: 'Charged separately',
    description:
      'Branded email accounts (such as you@yourbusiness.com) via Google Workspace or Zoho Mail are billed directly by the provider.',
  },
];

export const OPTIONAL_FEATURES = [
  {
    id: 'opt-seo',
    title: 'Basic On-Page SEO',
    tier: 'Included in ₹9,999',
    description: 'Clean headings, page titles, meta descriptions, and semantic HTML markup.',
  },
  {
    id: 'opt-wa',
    title: 'WhatsApp & Maps Links',
    tier: 'Included in ₹9,999',
    description: 'Verified click-to-chat WhatsApp link and embedded Google Maps location.',
  },
  {
    id: 'opt-extra-pages',
    title: 'Additional Website Pages',
    tier: 'Additional Cost',
    description: 'Pages beyond the base package scope quoted clearly per page.',
  },
  {
    id: 'opt-gateway',
    title: 'Payment Gateway Setup',
    tier: 'Additional Cost',
    description: 'Razorpay / Stripe integration plus provider transaction fees.',
  },
  {
    id: 'opt-cms',
    title: 'Blog / CMS Editing',
    tier: 'Additional Cost',
    description: 'Editable articles, news posts, or portfolio item management.',
  },
  {
    id: 'opt-multi',
    title: 'Multi-Language Support',
    tier: 'Additional Cost',
    description: 'Localized navigation and translated page content workflows.',
  },
  {
    id: 'opt-booking',
    title: 'Booking & Scheduling',
    tier: 'Additional Cost',
    description: 'Appointment calendar or custom reservation flow integration.',
  },
  {
    id: 'opt-auth',
    title: 'User Accounts & Portals',
    tier: 'Additional Cost',
    description: 'Sign-in, protected dashboards, and database-backed workflows.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'blueprint-business-site',
    index: '01',
    title: 'Modern Business Website Blueprint',
    category: 'web',
    categoryLabel: 'Concept Blueprint',
    visualVariant: 'corporate',
    description:
      'Reference 5-page architecture for service businesses featuring mobile-first layout, validated enquiry routing, and SEO fundamentals.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
    approvalStatus: 'Conceptual blueprint (not a live client claim)',
    note: 'Demonstrates the layout structure and engineering standards used in our ₹9,999 Business Website package.',
    caseStudy: {
      challenge:
        'Service businesses often lose mobile visitors due to slow template sites, cluttered navigation, and broken contact forms.',
      approach:
        'Structured around a fast 5-page responsive sitemap, direct enquiry CTAs, verified WhatsApp/Maps slots, and semantic SEO markup.',
      durationEstimate: '7–14 working days target',
      deliverables: [
        'Home, About, Services, Portfolio & Contact pages',
        'Mobile-first responsive header & drawer navigation',
        'Validated server-side enquiry form',
        'Basic on-page SEO & OpenGraph tags',
      ],
      metrics: [
        {
          id: 'bp1-perf',
          label: 'Mobile Load Target',
          category: 'performance',
          baseline: '4.5s',
          target: '< 1.8s',
          unit: 'LCP target',
          baselineScore: 42,
          targetScore: 92,
          note: 'Design target on optimized hosting with compressed assets.',
        },
        {
          id: 'bp1-rel',
          label: 'Form Validation Coverage',
          category: 'reliability',
          baseline: 'Manual',
          target: 'Client + Server',
          unit: 'Validation',
          baselineScore: 35,
          targetScore: 95,
          note: 'Dual-layer checks prevent incomplete or malformed submissions.',
        },
        {
          id: 'bp1-sec',
          label: 'Spam & Header Safety',
          category: 'security',
          baseline: 'Unfiltered',
          target: 'Hardened',
          unit: 'Posture',
          baselineScore: 30,
          targetScore: 90,
          note: 'Honeypot, rate limiting, and HTML escaping on mail templates.',
        },
        {
          id: 'bp1-eff',
          label: 'Enquiry Completion Flow',
          category: 'efficiency',
          baseline: '5 steps',
          target: '1 clear form',
          unit: 'Steps',
          baselineScore: 50,
          targetScore: 91,
          note: 'Streamlined fields with clear inline errors and Reference IDs.',
        },
      ],
      nodes: [
        {
          id: 'edge',
          label: 'CDN / Edge Host',
          subtitle: 'HTTPS Static Assets',
          layer: 'client',
          x: 110,
          y: 120,
          tech: 'Cloudflare Pages / Vercel',
          protocol: 'HTTPS / HTTP3',
          responsibility: 'Serves responsive React bundle with low latency.',
          resilience: 'Global edge caching and automatic TLS.',
        },
        {
          id: 'ui',
          label: 'Responsive UI',
          subtitle: '5-Page React App',
          layer: 'client',
          x: 310,
          y: 120,
          tech: 'React + Tailwind CSS',
          protocol: 'Browser DOM',
          responsibility: 'Accessible navigation, service views, and enquiry UI.',
          resilience: 'Strict TypeScript types and error boundaries.',
        },
        {
          id: 'api',
          label: 'Enquiry API',
          subtitle: 'Validation & Rate Limit',
          layer: 'api',
          x: 510,
          y: 120,
          tech: 'Express / Node.js',
          protocol: 'JSON REST',
          responsibility: 'Validates form inputs, blocks spam, issues Reference ID.',
          resilience: 'Duplicate submission guard and safe error codes.',
        },
        {
          id: 'mail',
          label: 'Mail Transport',
          subtitle: 'SMTP / Resend',
          layer: 'data',
          x: 700,
          y: 120,
          tech: 'Nodemailer / Resend API',
          protocol: 'TLS SMTP / HTTPS',
          responsibility: 'Delivers admin alerts and optional client confirmation.',
          resilience: 'Never falsely reports success when unconfigured.',
        },
      ],
      edges: [
        { from: 'edge', to: 'ui', label: 'Bundle' },
        { from: 'ui', to: 'api', label: 'POST /api/contact' },
        { from: 'api', to: 'mail', label: 'TLS Dispatch' },
      ],
      verificationNote:
        'Targets shown represent engineering design goals for reference blueprints, not audited third-party client statistics.',
    },
  },
  {
    id: 'blueprint-webapp-portal',
    index: '02',
    title: 'Client Portal & Web App Blueprint',
    category: 'application',
    categoryLabel: 'Concept Blueprint',
    visualVariant: 'portal',
    description:
      'Reference dashboard architecture demonstrating authenticated user views, structured records, and API-driven state.',
    technologies: ['React', 'TypeScript', 'Firebase / Supabase', 'Express'],
    approvalStatus: 'Conceptual blueprint (not a live client claim)',
    note: 'Demonstrates how custom web applications organize secure user data and clean UI workflows.',
    caseStudy: {
      challenge:
        'Teams juggling enquiries, files, and project updates across disconnected spreadsheets need a unified, access-controlled web interface.',
      approach:
        'Separates client auth state, owner-scoped security rules, and modular dashboard tabs with real empty and error states.',
      durationEstimate: 'Scoped via custom quotation',
      deliverables: [
        'Authenticated user dashboard',
        'Role/owner-scoped data rules',
        'Responsive table and detail drawers',
        'API error handling and retry flows',
      ],
      metrics: [
        {
          id: 'bp2-sec',
          label: 'Access Isolation',
          category: 'security',
          baseline: 'Shared sheet',
          target: 'Owner-scoped',
          unit: 'Rules',
          baselineScore: 25,
          targetScore: 95,
          note: 'Strict document rules isolate user records.',
        },
        {
          id: 'bp2-perf',
          label: 'Query Bounding',
          category: 'performance',
          baseline: 'Unbounded',
          target: 'Paginated limit',
          unit: 'Reads',
          baselineScore: 40,
          targetScore: 89,
          note: 'Bounded list queries keep load times predictable.',
        },
        {
          id: 'bp2-rel',
          label: 'State Resilience',
          category: 'reliability',
          baseline: 'Silent fails',
          target: 'Explicit UI states',
          unit: 'UX',
          baselineScore: 30,
          targetScore: 93,
          note: 'Clear loading, empty, and retry prompts.',
        },
        {
          id: 'bp2-eff',
          label: 'Workflow Clarity',
          category: 'efficiency',
          baseline: 'Multi-tool',
          target: 'Single portal',
          unit: 'Workspace',
          baselineScore: 45,
          targetScore: 90,
          note: 'Unified search, filters, and confirmation dialogs.',
        },
      ],
      nodes: [
        {
          id: 'auth',
          label: 'Auth Provider',
          subtitle: 'Google Sign-In',
          layer: 'security',
          x: 130,
          y: 120,
          tech: 'Firebase Auth',
          protocol: 'OAuth 2.0 Popup',
          responsibility: 'Authenticates users without hardcoded secrets.',
          resilience: 'In-memory access token handling.',
        },
        {
          id: 'portal-ui',
          label: 'Dashboard UI',
          subtitle: 'Modular Views',
          layer: 'client',
          x: 360,
          y: 120,
          tech: 'React + TypeScript',
          protocol: 'State Hooks',
          responsibility: 'Search, filtering, modals, and confirmations.',
          resilience: 'Safe text rendering and error boundaries.',
        },
        {
          id: 'rules',
          label: 'Security Rules',
          subtitle: 'Schema Validation',
          layer: 'security',
          x: 590,
          y: 120,
          tech: 'Firestore Rules / API',
          protocol: 'Bearer / Token Check',
          responsibility: 'Blocks unauthorized reads and invalid writes.',
          resilience: 'Default-deny policy across all paths.',
        },
        {
          id: 'db',
          label: 'Cloud Database',
          subtitle: 'Structured Records',
          layer: 'data',
          x: 780,
          y: 120,
          tech: 'Firestore / Supabase',
          protocol: 'TLS SDK',
          responsibility: 'Stores validated app records cleanly.',
          resilience: 'Bounded queries and indexed lookups.',
        },
      ],
      edges: [
        { from: 'auth', to: 'portal-ui', label: 'Session' },
        { from: 'portal-ui', to: 'rules', label: 'Signed Request' },
        { from: 'rules', to: 'db', label: 'Validated Write' },
      ],
      verificationNote:
        'Targets shown represent architectural design benchmarks rather than live client production metrics.',
    },
  },
  {
    id: 'blueprint-redesign',
    index: '03',
    title: 'Legacy Website Redesign Blueprint',
    category: 'redesign',
    categoryLabel: 'Concept Blueprint',
    visualVariant: 'automation',
    description:
      'Structured modernization blueprint transforming outdated websites into crisp, accessible, mobile-friendly digital experiences.',
    technologies: ['HTML5', 'CSS3', 'React', 'Tailwind CSS'],
    approvalStatus: 'Conceptual blueprint (not a live client claim)',
    note: 'Illustrates our upgrade path for existing sites needing modern polish and mobile speed.',
    caseStudy: {
      challenge:
        'Older template websites frequently suffer from tiny mobile text, broken alignment, slow scripts, and weak conversion clarity.',
      approach:
        'Audits key pages, preserves SEO structure, streamlines copy hierarchy, and rebuilds views with modern utility-first CSS.',
      durationEstimate: '5–12 working days depending on page count',
      deliverables: [
        'Content & navigation audit',
        'Modernized visual design system',
        'Responsive desktop/mobile rebuild',
        'SEO metadata & redirect checks',
      ],
      metrics: [
        {
          id: 'bp3-perf',
          label: 'Asset Footprint',
          category: 'performance',
          baseline: 'Bloated bundle',
          target: 'Lean build',
          unit: 'Weight',
          baselineScore: 38,
          targetScore: 91,
          note: 'Removes unused plugins and redundant stylesheets.',
        },
        {
          id: 'bp3-rel',
          label: 'Mobile Usability',
          category: 'reliability',
          baseline: 'Pinch-to-zoom',
          target: 'Fluid layout',
          unit: 'Viewport',
          baselineScore: 30,
          targetScore: 94,
          note: 'Tested across compact phones through wide desktops.',
        },
        {
          id: 'bp3-sec',
          label: 'Legacy Plugin Risk',
          category: 'security',
          baseline: 'Outdated add-ons',
          target: 'Minimal deps',
          unit: 'Surface',
          baselineScore: 36,
          targetScore: 90,
          note: 'Fewer third-party scripts reduce maintenance exposure.',
        },
        {
          id: 'bp3-eff',
          label: 'Navigation Depth',
          category: 'efficiency',
          baseline: 'Cluttered menus',
          target: 'Clear CTAs',
          unit: 'Usability',
          baselineScore: 44,
          targetScore: 92,
          note: 'Visitors reach pricing and contact in one click.',
        },
      ],
      nodes: [
        {
          id: 'audit',
          label: 'Content Audit',
          subtitle: 'Existing URLs & SEO',
          layer: 'client',
          x: 120,
          y: 120,
          tech: 'Sitemap Review',
          protocol: 'URL Inventory',
          responsibility: 'Preserves working pages and fixes broken links.',
          resilience: 'Maintains search visibility during migration.',
        },
        {
          id: 'design',
          label: 'Design Refresh',
          subtitle: 'Tokens & Hierarchy',
          layer: 'client',
          x: 350,
          y: 120,
          tech: 'Tailwind CSS',
          protocol: 'Design System',
          responsibility: 'Consistent spacing, contrast, and typography.',
          resilience: 'Scales cleanly to new sections.',
        },
        {
          id: 'qa',
          label: 'Cross-Device QA',
          subtitle: 'Forms & Speed',
          layer: 'api',
          x: 580,
          y: 120,
          tech: 'Lighthouse / Manual QA',
          protocol: 'Viewport Suite',
          responsibility: 'Verifies forms, menus, and image sharpness.',
          resilience: 'Zero horizontal overflow on mobile.',
        },
        {
          id: 'launch',
          label: 'Clean Cutover',
          subtitle: 'Live Hosting',
          layer: 'data',
          x: 770,
          y: 120,
          tech: 'Cloudflare / Vercel',
          protocol: 'HTTPS DNS',
          responsibility: 'Deploys updated site with minimal downtime.',
          resilience: 'Instant rollback capability via Git.',
        },
      ],
      edges: [
        { from: 'audit', to: 'design', label: 'Refined IA' },
        { from: 'design', to: 'qa', label: 'Build' },
        { from: 'qa', to: 'launch', label: 'Approved' },
      ],
      verificationNote:
        'Targets represent redesign quality goals rather than historical client statistics.',
    },
  },
];

export const CLIENT_STORIES: ClientStory[] = [
  {
    id: 'story-slot-01',
    index: '01',
    category: 'Business Website',
    verificationStatus: 'Pending written client sign-off',
    title: 'Client story slot reserved for verified Business Website launch.',
    challenge:
      'DEEP TECHNOLOGIES publishes real client stories and endorsements only after written client approval is received.',
    solution:
      'Once a completed engagement signs off on publication, the verified problem statement, architecture summary, and live link will appear here.',
    technologies: ['React', 'Tailwind CSS', 'Node.js'],
    outcomeLabel: 'Launch outcome',
    quote:
      'Verified client testimonials are never fabricated or paraphrased. This slot awaits an approved partner quote.',
    attributionName: 'Reserved for Verified Client',
    attributionRole: 'Business Website Engagement',
    outcomeNote:
      'We strictly avoid fake reviews, placeholder headshots, or invented ROI numbers.',
  },
  {
    id: 'story-slot-02',
    index: '02',
    category: 'Web Application',
    verificationStatus: 'Pending written client sign-off',
    title: 'Case study slot reserved for verified custom Web Application.',
    challenge:
      'Real operational metrics and workflow screenshots are added strictly with client consent and attributable ownership.',
    solution:
      'Structured slot supporting architecture diagrams, stack notes, and verified deployment outcomes.',
    technologies: ['TypeScript', 'React', 'Firebase', 'REST API'],
    outcomeLabel: 'Delivery outcome',
    quote:
      'Every future testimonial published on this website will link back to real, approved client work.',
    attributionName: 'Reserved for Verified Client',
    attributionRole: 'Web Application Engagement',
    outcomeNote:
      'Contact deepgrouphq@gmail.com to request private walkthrough demos when available.',
  },
  {
    id: 'story-slot-03',
    index: '03',
    category: 'Website Redesign',
    verificationStatus: 'Pending written client sign-off',
    title: 'Slot reserved for verified Website Redesign transformation.',
    challenge:
      'Before-and-after redesign comparisons are shared only when authorized by the website owner.',
    solution:
      'Designed to highlight genuine usability, responsiveness, and page-speed improvements after launch.',
    technologies: ['HTML5', 'CSS3', 'React', 'Tailwind CSS'],
    outcomeLabel: 'Usability outcome',
    quote:
      'Honest transparency builds stronger trust than invented praise. Real client stories will populate this carousel as launches sign off.',
    attributionName: 'Reserved for Verified Client',
    attributionRole: 'Website Redesign Engagement',
    outcomeNote:
      'Zero fabricated quotes or stock-photo testimonials are used anywhere on this site.',
  },
];

export const TECH_STACK: TechGroup[] = [
  {
    id: 'frontend',
    category: 'Frontend',
    description: 'Core browser languages and component frameworks for fast, interactive websites.',
    items: [
      { name: 'HTML5', role: 'Semantic document structure and SEO accessibility' },
      { name: 'CSS3', role: 'Responsive layouts, grid, and visual polish' },
      { name: 'JavaScript', role: 'Interactive client-side logic and API integrations' },
      { name: 'React', role: 'Reusable UI components for modern web apps' },
    ],
  },
  {
    id: 'styling',
    category: 'Styling',
    description: 'Predictable design systems that stay crisp from compact phones to widescreens.',
    items: [
      { name: 'Tailwind CSS', role: 'Utility-first styling with consistent design tokens' },
      { name: 'Bootstrap', role: 'Rapid responsive grid and UI components when preferred' },
    ],
  },
  {
    id: 'backend',
    category: 'Backend',
    description: 'Server-side runtimes for forms, business logic, APIs, and authentication.',
    items: [
      { name: 'Node.js', role: 'REST APIs, mail dispatch, and full-stack JS services' },
      { name: 'PHP', role: 'Traditional web backends and CMS hosting compatibility' },
      { name: 'Python Flask', role: 'Lightweight custom APIs and automation endpoints' },
    ],
  },
  {
    id: 'database',
    category: 'Database',
    description: 'Reliable cloud and relational storage matched to your project scale.',
    items: [
      { name: 'Supabase', role: 'Managed PostgreSQL, auth, and structured APIs' },
      { name: 'Firebase', role: 'Firestore realtime data and Google sign-in auth' },
      { name: 'MySQL', role: 'Classic relational storage for PHP and web apps' },
    ],
  },
  {
    id: 'tools',
    category: 'Tools',
    description: 'Version control and development workflows keeping changes safe and trackable.',
    items: [
      { name: 'Git', role: 'Clean change history and safe branch workflows' },
      { name: 'GitHub', role: 'Source control hosting and collaborative reviews' },
      { name: 'VS Code', role: 'TypeScript-aware editing, linting, and debugging' },
    ],
  },
  {
    id: 'deployment',
    category: 'Deployment',
    description: 'Fast, secure global hosting platforms with automatic HTTPS certificates.',
    items: [
      { name: 'Cloudflare Pages', role: 'Global edge delivery for static & Jamstack sites' },
      { name: 'Vercel', role: 'Streamlined React and frontend preview deployments' },
      { name: 'Netlify', role: 'Simple CI/CD hosting and custom domain routing' },
    ],
  },
];

export const PRODUCTS: ProductItem[] = [];

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'track-internship',
    title: 'Internship Opportunity',
    value: 'Internship Opportunity',
    status: 'General interest only',
    summary: 'For students and learners building practical web design and frontend fundamentals.',
    focusAreas: ['HTML5, CSS3 & responsive layouts', 'React & TypeScript basics', 'UI testing & QA'],
  },
  {
    id: 'track-developer',
    title: 'Developer Opportunity',
    value: 'Developer Opportunity',
    status: 'General interest only',
    summary: 'For web developers experienced with modern frontend or backend website delivery.',
    focusAreas: ['React, Tailwind CSS & Vite', 'Node.js / Express APIs', 'Firebase, Supabase or MySQL'],
  },
  {
    id: 'track-designer',
    title: 'Designer Opportunity',
    value: 'Designer Opportunity',
    status: 'General interest only',
    summary: 'For UI/UX designers focused on clean visual systems and mobile-first layouts.',
    focusAreas: ['Website wireframing & layout', 'Typography & color hierarchy', 'Design-to-dev handoff'],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-price-9999',
    category: 'Pricing & Payments',
    question: 'What is included in the ₹9,999 Business Website package?',
    answer:
      'It includes up to 5 custom-designed responsive pages, business information integration, a validated contact form, WhatsApp and Google Maps links, basic on-page SEO setup, social media integration, deployment, handover, and two revision rounds.',
  },
  {
    id: 'faq-payment-terms',
    category: 'Pricing & Payments',
    question: 'How do the ₹5,000 advance and ₹4,999 balance payments work?',
    answer:
      'A 50% advance payment of ₹5,000 is required to start the project. The remaining ₹4,999 balance payment is due after project completion, client review, and before final website handover.',
  },
  {
    id: 'faq-separate-costs',
    category: 'Pricing & Payments',
    question: 'Are domain registration, hosting, and business email included in ₹9,999?',
    answer:
      'No. Domain registration, web hosting, professional email subscriptions, paid plugins, payment gateway fees, and additional features beyond scope are charged separately where applicable so you retain direct ownership and transparency.',
  },
  {
    id: 'faq-timeline',
    category: 'Process & Timeline',
    question: 'How long does it take to build a Business Website?',
    answer:
      'Our target delivery timeline for a standard Business Website is 7–14 working days, subject to project scope, timely submission of required content, approvals, and receipt of the advance payment.',
  },
  {
    id: 'faq-revisions',
    category: 'Process & Timeline',
    question: 'How many revision rounds are included?',
    answer:
      'Two structured revision rounds are included in the ₹9,999 Business Website package. Additional rounds or major mid-project scope changes are quoted separately in writing before work proceeds.',
  },
  {
    id: 'faq-mobile',
    category: 'Scope & Technical',
    question: 'Will my website work on mobile phones and tablets?',
    answer:
      'Yes. Every website we build is responsive across mobile phones, tablets, laptops, and desktop screens, with accessible navigation and readable typography.',
  },
  {
    id: 'faq-extra-pages',
    category: 'Scope & Technical',
    question: 'Can I add extra pages or custom features later?',
    answer:
      'Yes. You can start with a Landing Page or ₹9,999 Business Website and expand later with extra pages, e-commerce, payment gateways, booking tools, or custom web application features.',
  },
  {
    id: 'faq-ownership',
    category: 'Support & Ownership',
    question: 'Who owns the website domain and final site?',
    answer:
      'You retain full ownership of your domain, hosting account, and final handed-over website once the remaining project balance is settled.',
  },
  {
    id: 'faq-support',
    category: 'Support & Ownership',
    question: 'Do you offer ongoing maintenance after launch?',
    answer:
      'Yes. Optional Website Maintenance & Support is available under a custom quotation covering content updates, bug fixes, dependency upkeep, and technical assistance.',
  },
];
