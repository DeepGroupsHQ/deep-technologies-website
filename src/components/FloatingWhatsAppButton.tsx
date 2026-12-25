import { MessageCircle } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface FloatingWhatsAppButtonProps {
  hidden?: boolean;
}

export function FloatingWhatsAppButton({ hidden = false }: FloatingWhatsAppButtonProps) {
  const { contactInfo } = useSiteContent();
  const href = buildWhatsAppUrl(undefined, contactInfo.whatsappNumber);

  // Do not render a dead or placeholder link when no verified number is configured
  if (!href || hidden) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-fixed-dark="true"
      aria-label="Chat with DEEP TECHNOLOGIES on WhatsApp"
      className="group fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-[#21C5E8]/45 bg-[#06152c]/95 px-3.5 text-sm font-semibold text-white shadow-[0_14px_34px_-10px_rgba(2,8,23,0.9)] backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-[#21C5E8] hover:bg-[#168BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg sm:px-4"
    >
      <MessageCircle className="h-5 w-5 shrink-0 text-[#21C5E8] transition-colors group-hover:text-white" aria-hidden="true" />
      <span className="hidden whitespace-nowrap sm:inline">WhatsApp</span>
    </a>
  );
}
