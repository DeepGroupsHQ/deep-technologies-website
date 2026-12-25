import { SITE_CONFIG } from '../data/siteData';

const DEFAULT_MESSAGE =
  'Hello DEEP TECHNOLOGIES, I would like to discuss a website design & development project.';

/**
 * Strips all non-digit characters and returns a valid international digit string
 * (7 to 15 digits per E.164), or an empty string if missing/invalid.
 */
export function sanitizeWhatsAppNumber(raw: string = SITE_CONFIG.whatsappNumber): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return '';
  return digits;
}

/**
 * Formats a verified WhatsApp digit string for human-readable display.
 */
export function formatWhatsAppDisplay(raw: string = SITE_CONFIG.whatsappNumber): string {
  const digits = sanitizeWhatsAppNumber(raw);
  if (!digits) return '';
  // Format common 12-digit Indian mobile numbers cleanly (+91 XXXXX XXXXX)
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export function isWhatsAppConfigured(raw: string = SITE_CONFIG.whatsappNumber): boolean {
  return sanitizeWhatsAppNumber(raw).length > 0;
}

/**
 * Builds a safe https://wa.me/<digits>?text=<encoded> link.
 * Returns null whenever no verified WhatsApp number is configured.
 */
export function buildWhatsAppUrl(
  message: string = DEFAULT_MESSAGE,
  raw: string = SITE_CONFIG.whatsappNumber
): string | null {
  const digits = sanitizeWhatsAppNumber(raw);
  if (!digits) return null;
  const trimmed = message.trim();
  const query = trimmed ? `?text=${encodeURIComponent(trimmed)}` : '';
  return `https://wa.me/${digits}${query}`;
}
