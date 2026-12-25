import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  FAQ_ITEMS,
  PRICING_TIERS,
  PROJECTS,
  SITE_CONFIG,
} from '../data/siteData';
import {
  fetchPublicSiteContent,
  type ManagedContactInfo,
  type ManagedFaqItem,
  type ManagedProjectItem,
  type ManagedServiceItem,
  type ManagedSiteContent,
} from '../lib/adminApi';

interface SiteContentContextValue {
  pricingTiers: ManagedServiceItem[];
  portfolioProjects: ManagedProjectItem[];
  faqs: ManagedFaqItem[];
  contactInfo: ManagedContactInfo;
  refreshContent: () => Promise<void>;
}

const DEFAULT_PRICING: ManagedServiceItem[] = PRICING_TIERS.map((tier) => ({
  id: tier.id,
  name: tier.name,
  price: tier.price,
  suffix: tier.suffix,
  summary: tier.summary,
  highlights: tier.highlights,
  featured: tier.highlight,
}));

const DEFAULT_PROJECTS: ManagedProjectItem[] = PROJECTS.map((p) => ({
  id: p.id,
  title: p.title,
  category: p.category,
  categoryLabel: p.categoryLabel,
  description: p.description,
  technologies: p.technologies,
  liveDemoUrl: p.liveDemoUrl,
}));

const DEFAULT_FAQS: ManagedFaqItem[] = FAQ_ITEMS.map((item, idx) => ({
  id: `faq-${idx + 1}`,
  question: item.question,
  answer: item.answer,
}));

const DEFAULT_CONTACT: ManagedContactInfo = {
  contactEmail: SITE_CONFIG.contactEmail || 'deepgrouphq@gmail.com',
  whatsappNumber: SITE_CONFIG.whatsappNumber || '',
  officeAddress: SITE_CONFIG.officeAddress || '',
  instagramUrl: SITE_CONFIG.instagramUrl || '',
  linkedinUrl: SITE_CONFIG.linkedinUrl || '',
  githubUrl: SITE_CONFIG.githubUrl || '',
};

const SiteContentContext = createContext<SiteContentContextValue>({
  pricingTiers: DEFAULT_PRICING,
  portfolioProjects: DEFAULT_PROJECTS,
  faqs: DEFAULT_FAQS,
  contactInfo: DEFAULT_CONTACT,
  refreshContent: async () => {},
});

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [override, setOverride] = useState<Partial<ManagedSiteContent> | null>(null);

  const refreshContent = useCallback(async () => {
    const next = await fetchPublicSiteContent();
    if (next) setOverride(next);
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  const value = useMemo<SiteContentContextValue>(
    () => ({
      pricingTiers:
        override?.pricingTiers && override.pricingTiers.length > 0
          ? override.pricingTiers
          : DEFAULT_PRICING,
      portfolioProjects:
        override?.portfolioProjects && override.portfolioProjects.length > 0
          ? override.portfolioProjects
          : DEFAULT_PROJECTS,
      faqs: override?.faqs && override.faqs.length > 0 ? override.faqs : DEFAULT_FAQS,
      contactInfo: override?.contactInfo
        ? {
            contactEmail: override.contactInfo.contactEmail || DEFAULT_CONTACT.contactEmail,
            whatsappNumber: override.contactInfo.whatsappNumber ?? DEFAULT_CONTACT.whatsappNumber,
            officeAddress: override.contactInfo.officeAddress ?? DEFAULT_CONTACT.officeAddress,
            instagramUrl: override.contactInfo.instagramUrl ?? DEFAULT_CONTACT.instagramUrl,
            linkedinUrl: override.contactInfo.linkedinUrl ?? DEFAULT_CONTACT.linkedinUrl,
            githubUrl: override.contactInfo.githubUrl ?? DEFAULT_CONTACT.githubUrl,
          }
        : DEFAULT_CONTACT,
      refreshContent,
    }),
    [override, refreshContent]
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
