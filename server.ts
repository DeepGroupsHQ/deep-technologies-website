import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import nodemailer from 'nodemailer';
import { z } from 'zod';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = path.resolve(process.cwd());
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '128kb' }));

// Baseline security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Simple sliding-window rate limiter per IP (max 8 submissions per 15 minutes)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateBuckets.get(ip) ?? [];
  const active = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
  if (active.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, active);
    return true;
  }
  active.push(now);
  rateBuckets.set(ip, active);
  return false;
}

// Duplicate submission guard (2-minute window by fingerprint / idempotency key)
const DUPLICATE_WINDOW_MS = 2 * 60 * 1000;
const recentSubmissions = new Map<string, { timestamp: number; referenceId: string }>();

function pruneMaps() {
  const now = Date.now();
  for (const [ip, timestamps] of rateBuckets.entries()) {
    const active = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
    if (active.length === 0) rateBuckets.delete(ip);
    else rateBuckets.set(ip, active);
  }
  for (const [key, entry] of recentSubmissions.entries()) {
    if (now - entry.timestamp >= DUPLICATE_WINDOW_MS) {
      recentSubmissions.delete(key);
    }
  }
}

setInterval(pruneMaps, 5 * 60 * 1000).unref();

const ALLOWED_ENQUIRY_SERVICES = [
  'Landing Page Development',
  'Personal Portfolio Website',
  'Business Website',
  'Resume Website',
  'Website Redesign',
  'Website Maintenance',
] as const;

const safeHttpUrl = z
  .string()
  .trim()
  .max(300, 'URL must be under 300 characters.')
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Please provide a valid http:// or https:// URL.' }
  );

const validOptionalDate = z
  .string()
  .trim()
  .max(20)
  .refine(
    (val) => {
      if (!val) return true;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
      const [y, m, d] = val.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
    },
    { message: 'Please select a valid date (YYYY-MM-DD).' }
  );

const phoneRequiredSchema = z
  .string()
  .trim()
  .min(7, 'Please enter your phone or WhatsApp number.')
  .max(30, 'Phone number is too long.')
  .refine((val) => {
    if (!/^\+?[0-9\s\-()]+$/.test(val)) return false;
    const digits = val.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }, 'Please enter a valid phone or WhatsApp number (7–15 digits).');

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  businessName: z.string().trim().max(160).optional().default(''),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  phone: phoneRequiredSchema,
  service: z.enum(ALLOWED_ENQUIRY_SERVICES, {
    message: 'Please select a valid website service.',
  }),
  budget: z.string().trim().max(100).optional().default(''),
  description: z
    .string()
    .trim()
    .min(10, 'Please share a brief project description (at least 10 characters).')
    .max(4000),
  referenceUrl: safeHttpUrl.optional().default(''),
  expectedDate: validOptionalDate.optional().default(''),
  website: z.string().max(200).optional().default(''), // honeypot field
  idempotencyKey: z.string().trim().max(80).optional().default(''),
});

const careersSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((val) => !val || (/^\+?[0-9\s\-()]+$/.test(val) && val.replace(/\D/g, '').length >= 7), {
      message: 'Please enter a valid phone number.',
    })
    .optional()
    .default(''),
  track: z.enum(['Internship Opportunity', 'Developer Opportunity', 'Designer Opportunity']),
  skills: z.string().trim().min(2, 'Please list your core skills or tools.').max(400),
  portfolioUrl: safeHttpUrl.optional().default(''),
  message: z
    .string()
    .trim()
    .min(15, 'Please share a short introduction (at least 15 characters).')
    .max(3000),
  website: z.string().max(200).optional().default(''), // honeypot field
});

function resolveDataFile(fileName: string): string {
  const resolved = path.resolve(DATA_DIR, fileName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  return resolved;
}

async function appendRecord(fileName: string, record: Record<string, unknown>): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const filePath = resolveDataFile(fileName);
  let records: Record<string, unknown>[] = [];
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      records = parsed as Record<string, unknown>[];
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== 'ENOENT') {
      throw err;
    }
  }
  records.push(record);
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(records, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmailAddress(value: string): boolean {
  return z.string().email().safeParse(value.trim()).success;
}

function isDisallowedWebhookHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower.endsWith('.local') || lower === 'metadata.google.internal') {
    return true;
  }
  if (net.isIP(lower) === 4) {
    const parts = lower.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  if (net.isIP(lower) === 6) {
    if (lower === '::1' || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80')) {
      return true;
    }
  }
  return false;
}

function isValidFromAddress(value: string): boolean {
  const cleaned = sanitizeHeaderValue(value);
  if (!cleaned) return false;
  const angleMatch = cleaned.match(/<([^<>]+)>/);
  const emailPart = angleMatch ? angleMatch[1].trim() : cleaned;
  return isValidEmailAddress(emailPart);
}

interface EnquirySubmission {
  referenceId: string;
  type: 'project_enquiry';
  name: string;
  businessName: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  description: string;
  referenceUrl: string;
  expectedDate: string;
  submittedAt: string;
  submittedAtIST: string;
}

type MailTransportMode = 'smtp' | 'resend' | 'webhook' | 'none';

const OFFICIAL_COMPANY_EMAIL = 'deepgrouphq@gmail.com';

function getMailConfig() {
  const recipientEmail = (process.env.CONTACT_RECIPIENT_EMAIL || OFFICIAL_COMPANY_EMAIL).trim();
  const hasValidRecipient = isValidEmailAddress(recipientEmail);

  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpPort = Number(process.env.SMTP_PORT || '587');
  const smtpSecureEnv = (process.env.SMTP_SECURE || '').trim().toLowerCase();
  const smtpSecure = smtpSecureEnv === 'true' || smtpPort === 465;
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = process.env.SMTP_PASS || '';
  const smtpFrom = sanitizeHeaderValue(process.env.SMTP_FROM || smtpUser);

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const resendFrom = sanitizeHeaderValue(process.env.RESEND_FROM || '');

  const webhookUrl = (process.env.FORM_WEBHOOK_URL || '').trim();

  const smtpReady =
    hasValidRecipient && Boolean(smtpHost && smtpUser && smtpPass && isValidFromAddress(smtpFrom));
  const resendReady =
    hasValidRecipient && Boolean(resendApiKey && isValidFromAddress(resendFrom));

  let webhookReady = false;
  if (webhookUrl) {
    try {
      const parsed = new URL(webhookUrl);
      webhookReady = parsed.protocol === 'https:' && !isDisallowedWebhookHost(parsed.hostname);
    } catch {
      webhookReady = false;
    }
  }

  const providers: Array<'smtp' | 'resend' | 'webhook'> = [];
  if (smtpReady) providers.push('smtp');
  if (resendReady) providers.push('resend');
  if (webhookReady) providers.push('webhook');

  const mode: MailTransportMode = providers.length > 0 ? providers[0] : 'none';

  return {
    mode,
    providers,
    smtpReady,
    resendReady,
    webhookReady,
    recipientEmail,
    hasValidRecipient,
    smtp: {
      host: smtpHost,
      port: Number.isFinite(smtpPort) && smtpPort > 0 ? smtpPort : 587,
      secure: smtpSecure,
      user: smtpUser,
      pass: smtpPass,
      from: smtpFrom,
    },
    resend: {
      apiKey: resendApiKey,
      from: resendFrom,
    },
    webhookUrl,
    confirmationAvailable: smtpReady || resendReady,
  };
}

function buildAdminEmailContent(submission: EnquirySubmission) {
  const safeName = sanitizeHeaderValue(submission.name);
  const safeService = sanitizeHeaderValue(submission.service);
  const subject = `[DEEP TECHNOLOGIES] New Project Enquiry: ${safeService} — ${safeName} (${submission.referenceId})`;

  const textLines = [
    `NEW PROJECT ENQUIRY — DEEP TECHNOLOGIES`,
    `Reference ID: ${submission.referenceId}`,
    `Submitted At (IST): ${submission.submittedAtIST}`,
    `Submitted At (UTC): ${submission.submittedAt}`,
    ``,
    `CLIENT DETAILS`,
    `Full Name: ${submission.name}`,
    `Business / Company: ${submission.businessName || 'Not provided'}`,
    `Email Address: ${submission.email}`,
    `Phone / WhatsApp: ${submission.phone}`,
    ``,
    `PROJECT DETAILS`,
    `Required Website Service: ${submission.service}`,
    `Estimated Budget: ${submission.budget || 'Not specified'}`,
    `Expected Completion Date: ${submission.expectedDate || 'Flexible / Not specified'}`,
    `Reference Website URL: ${submission.referenceUrl || 'None provided'}`,
    ``,
    `PROJECT DESCRIPTION`,
    submission.description,
  ];

  const referenceRowHtml = submission.referenceUrl
    ? `<a href="${escapeHtml(submission.referenceUrl)}" style="color:#168BFF;text-decoration:none;">${escapeHtml(submission.referenceUrl)}</a>`
    : 'None provided';

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;background:#020817;padding:24px;color:#E2E8F0;">
    <div style="max-width:620px;margin:0 auto;background:#061024;border:1px solid #1E293B;border-radius:12px;overflow:hidden;">
      <div style="padding:20px 24px;border-bottom:1px solid #1E293B;background:#010611;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;color:#21C5E8;text-transform:uppercase;">DEEP TECHNOLOGIES · New Enquiry</p>
        <h1 style="margin:6px 0 0;font-size:20px;color:#FFFFFF;">${escapeHtml(submission.service)}</h1>
        <p style="margin:4px 0 0;font-size:12px;color:#94A3B8;">Reference ID: <strong>${escapeHtml(submission.referenceId)}</strong></p>
      </div>
      <div style="padding:24px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#94A3B8;width:190px;">Full Name</td><td style="padding:6px 0;color:#FFFFFF;"><strong>${escapeHtml(submission.name)}</strong></td></tr>
          <tr><td style="padding:6px 0;color:#94A3B8;">Business / Company</td><td style="padding:6px 0;color:#E2E8F0;">${escapeHtml(submission.businessName || 'Not provided')}</td></tr>
          <tr><td style="padding:6px 0;color:#94A3B8;">Email Address</td><td style="padding:6px 0;color:#21C5E8;">${escapeHtml(submission.email)}</td></tr>
          <tr><td style="padding:6px 0;color:#94A3B8;">Phone / WhatsApp</td><td style="padding:6px 0;color:#FFFFFF;">${escapeHtml(submission.phone)}</td></tr>
          <tr><td style="padding:6px 0;color:#94A3B8;">Required Service</td><td style="padding:6px 0;color:#FFFFFF;">${escapeHtml(submission.service)}</td></tr>
          <tr><td style="padding:6px 0;color:#94A3B8;">Estimated Budget</td><td style="padding:6px 0;color:#E2E8F0;">${escapeHtml(submission.budget || 'Not specified')}</td></tr>
          <tr><td style="padding:6px 0;color:#94A3B8;">Expected Completion</td><td style="padding:6px 0;color:#E2E8F0;">${escapeHtml(submission.expectedDate || 'Flexible / Not specified')}</td></tr>
          <tr><td style="padding:6px 0;color:#94A3B8;">Reference URL</td><td style="padding:6px 0;">${referenceRowHtml}</td></tr>
          <tr><td style="padding:6px 0;color:#94A3B8;">Submitted (IST)</td><td style="padding:6px 0;color:#CBD5E1;">${escapeHtml(submission.submittedAtIST)}</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#020817;border:1px solid #1E293B;border-radius:8px;">
          <p style="margin:0 0 8px;font-size:12px;color:#21C5E8;text-transform:uppercase;letter-spacing:0.08em;">Project Description</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#E2E8F0;white-space:pre-wrap;">${escapeHtml(submission.description)}</p>
        </div>
      </div>
    </div>
  </div>`;

  return { subject, text: textLines.join('\n'), html };
}

function buildClientConfirmationContent(submission: EnquirySubmission) {
  const safeRef = sanitizeHeaderValue(submission.referenceId);
  const subject = `We received your enquiry — DEEP TECHNOLOGIES (${safeRef})`;

  const text = [
    `Hello ${submission.name},`,
    ``,
    `Thank you for contacting DEEP TECHNOLOGIES. We have received your project request and will review your details shortly.`,
    ``,
    `Reference ID: ${submission.referenceId}`,
    `Service Requested: ${submission.service}`,
    `Estimated Budget: ${submission.budget || 'Not specified'}`,
    `Submitted At (IST): ${submission.submittedAtIST}`,
    ``,
    `Please quote your Reference ID if you reply to this email.`,
    ``,
    `Best regards,`,
    `DEEP TECHNOLOGIES`,
    `INNOVATE • BUILD • TRANSFORM`,
  ].join('\n');

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;background:#020817;padding:24px;color:#E2E8F0;">
    <div style="max-width:600px;margin:0 auto;background:#061024;border:1px solid #1E293B;border-radius:12px;overflow:hidden;">
      <div style="padding:22px 24px;background:#010611;border-bottom:1px solid #1E293B;">
        <p style="margin:0;font-size:11px;letter-spacing:0.16em;color:#21C5E8;text-transform:uppercase;">INNOVATE • BUILD • TRANSFORM</p>
        <h1 style="margin:6px 0 0;font-size:20px;color:#FFFFFF;">DEEP TECHNOLOGIES</h1>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 12px;font-size:15px;color:#FFFFFF;">Hello ${escapeHtml(submission.name)},</p>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;">
          Thank you for reaching out to DEEP TECHNOLOGIES. We have received your website project request and our team will follow up with next steps soon.
        </p>
        <div style="padding:16px;background:#020817;border:1px solid #1E293B;border-radius:8px;font-size:13px;">
          <p style="margin:0 0 6px;"><span style="color:#94A3B8;">Reference ID:</span> <strong style="color:#21C5E8;">${escapeHtml(submission.referenceId)}</strong></p>
          <p style="margin:0 0 6px;"><span style="color:#94A3B8;">Service:</span> <strong style="color:#FFFFFF;">${escapeHtml(submission.service)}</strong></p>
          <p style="margin:0 0 6px;"><span style="color:#94A3B8;">Budget:</span> <span style="color:#E2E8F0;">${escapeHtml(submission.budget || 'Not specified')}</span></p>
          <p style="margin:0;"><span style="color:#94A3B8;">Submitted (IST):</span> <span style="color:#E2E8F0;">${escapeHtml(submission.submittedAtIST)}</span></p>
        </div>
        <p style="margin:18px 0 0;font-size:12px;color:#94A3B8;">
          Please keep your Reference ID handy for future correspondence.
        </p>
      </div>
    </div>
  </div>`;

  return { subject, text, html };
}

async function sendViaResend(params: {
  apiKey: string;
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sanitizeHeaderValue(params.from),
        to: [sanitizeHeaderValue(params.to)],
        reply_to: params.replyTo ? sanitizeHeaderValue(params.replyTo) : undefined,
        subject: sanitizeHeaderValue(params.subject),
        text: params.text,
        html: params.html,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.error(`Resend API delivery failed with HTTP ${response.status}`);
      return false;
    }
    return true;
  } finally {
    clearTimeout(timer);
  }
}

async function forwardToWebhook(payload: Record<string, unknown>, webhookUrl: string): Promise<boolean> {
  let parsed: URL;
  try {
    parsed = new URL(webhookUrl);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' || isDisallowedWebhookHost(parsed.hostname)) {
    return false;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function deliverEnquiryEmails(submission: EnquirySubmission): Promise<{
  mode: MailTransportMode;
  emailDelivered: boolean;
  confirmationEmailSent: boolean;
}> {
  const config = getMailConfig();
  if (config.providers.length === 0) {
    return { mode: 'none', emailDelivered: false, confirmationEmailSent: false };
  }

  const adminMail = buildAdminEmailContent(submission);
  const clientMail = buildClientConfirmationContent(submission);

  let smtpTransporter: ReturnType<typeof nodemailer.createTransport> | null = null;
  const getSmtpTransporter = () => {
    if (!smtpTransporter) {
      smtpTransporter = nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.secure,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.pass,
        },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });
    }
    return smtpTransporter;
  };

  try {
    let deliveredBy: MailTransportMode | null = null;
    const failedEmailProviders = new Set<'smtp' | 'resend'>();

    // Try configured providers in priority order (SMTP -> Resend -> Webhook) with automatic failover
    for (const provider of config.providers) {
      if (provider === 'smtp') {
        try {
          await getSmtpTransporter().sendMail({
            from: config.smtp.from,
            to: sanitizeHeaderValue(config.recipientEmail),
            replyTo: sanitizeHeaderValue(submission.email),
            subject: sanitizeHeaderValue(adminMail.subject),
            text: adminMail.text,
            html: adminMail.html,
          });
          deliveredBy = 'smtp';
          break;
        } catch (err) {
          failedEmailProviders.add('smtp');
          const msg = err instanceof Error ? err.message : 'SMTP error';
          console.error('SMTP admin delivery failed, checking failover:', msg);
        }
      } else if (provider === 'resend') {
        try {
          const delivered = await sendViaResend({
            apiKey: config.resend.apiKey,
            from: config.resend.from,
            to: config.recipientEmail,
            replyTo: submission.email,
            subject: adminMail.subject,
            text: adminMail.text,
            html: adminMail.html,
          });
          if (delivered) {
            deliveredBy = 'resend';
            break;
          }
          failedEmailProviders.add('resend');
        } catch (err) {
          failedEmailProviders.add('resend');
          const msg = err instanceof Error ? err.message : 'Resend error';
          console.error('Resend admin delivery failed, checking failover:', msg);
        }
      } else if (provider === 'webhook') {
        const forwarded = await forwardToWebhook(
          {
            ...submission,
            subject: adminMail.subject,
          },
          config.webhookUrl
        );
        if (forwarded) {
          deliveredBy = 'webhook';
          break;
        }
        console.error('Webhook admin delivery failed.');
      }
    }

    if (!deliveredBy) {
      return { mode: config.mode, emailDelivered: false, confirmationEmailSent: false };
    }

    if (deliveredBy === 'webhook') {
      return { mode: 'webhook', emailDelivered: true, confirmationEmailSent: false };
    }

    // Build confirmation delivery order: prefer the provider that delivered admin mail,
    // then fail over to the other configured email provider if available.
    const emailProviders: Array<'smtp' | 'resend'> = config.providers.filter(
      (p): p is 'smtp' | 'resend' => p === 'smtp' || p === 'resend'
    );
    const confirmationOrder: Array<'smtp' | 'resend'> = [
      deliveredBy,
      ...emailProviders.filter((p) => p !== deliveredBy && !failedEmailProviders.has(p)),
    ];

    let confirmationEmailSent = false;
    for (const provider of confirmationOrder) {
      if (provider === 'smtp') {
        try {
          await getSmtpTransporter().sendMail({
            from: config.smtp.from,
            to: sanitizeHeaderValue(submission.email),
            replyTo: sanitizeHeaderValue(config.recipientEmail),
            subject: sanitizeHeaderValue(clientMail.subject),
            text: clientMail.text,
            html: clientMail.html,
          });
          confirmationEmailSent = true;
          break;
        } catch (confirmErr) {
          const msg = confirmErr instanceof Error ? confirmErr.message : 'SMTP error';
          console.error('Client confirmation email via SMTP failed:', msg);
        }
      } else if (provider === 'resend') {
        try {
          const sent = await sendViaResend({
            apiKey: config.resend.apiKey,
            from: config.resend.from,
            to: submission.email,
            replyTo: config.recipientEmail,
            subject: clientMail.subject,
            text: clientMail.text,
            html: clientMail.html,
          });
          if (sent) {
            confirmationEmailSent = true;
            break;
          }
        } catch (confirmErr) {
          const msg = confirmErr instanceof Error ? confirmErr.message : 'Resend error';
          console.error('Client confirmation email via Resend failed:', msg);
        }
      }
    }

    return { mode: deliveredBy, emailDelivered: true, confirmationEmailSent };
  } finally {
    if (smtpTransporter) {
      smtpTransporter.close();
    }
  }
}

function generateReferenceId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function buildDedupeHash(data: z.infer<typeof contactSchema>): string {
  const basis = data.idempotencyKey
    ? `key:${data.idempotencyKey}`
    : `payload:${data.email.toLowerCase()}|${data.phone.replace(/\D/g, '')}|${data.service}|${data.description.slice(0, 200)}`;
  return crypto.createHash('sha256').update(basis).digest('hex');
}

function formatIST(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'DEEP TECHNOLOGIES API' });
});

// Non-sensitive status check so the UI can transparently reflect whether live email delivery is configured
app.get('/api/contact/status', (_req: Request, res: Response) => {
  const config = getMailConfig();
  res.json({
    emailDeliveryReady: config.providers.length > 0,
    confirmationAvailable: config.confirmationAvailable,
  });
});

app.post('/api/contact', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      ok: false,
      emailDelivered: false,
      error: 'Too many submissions received. Please wait a few minutes and try again.',
    });
    return;
  }

  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    res.status(400).json({
      ok: false,
      emailDelivered: false,
      error: 'Please review the highlighted fields and try again.',
      fieldErrors,
    });
    return;
  }

  // Silently accept honeypot-triggered spam requests without sending email or saving
  if (parsed.data.website.trim().length > 0) {
    res.status(200).json({
      ok: true,
      emailDelivered: true,
      confirmationEmailSent: false,
      referenceId: generateReferenceId('DT'),
      message: 'Your enquiry has been received.',
    });
    return;
  }

  pruneMaps();
  const dedupeKey = buildDedupeHash(parsed.data);
  const existing = recentSubmissions.get(dedupeKey);
  if (existing) {
    res.status(409).json({
      ok: false,
      emailDelivered: false,
      duplicate: true,
      referenceId: existing.referenceId,
      error: `We already received this exact project request a moment ago (Reference ID: ${existing.referenceId}). Please avoid submitting duplicates.`,
    });
    return;
  }

  const now = new Date();
  const referenceId = generateReferenceId('DT');
  const submission: EnquirySubmission = {
    referenceId,
    type: 'project_enquiry',
    name: parsed.data.name,
    businessName: parsed.data.businessName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    service: parsed.data.service,
    budget: parsed.data.budget,
    description: parsed.data.description,
    referenceUrl: parsed.data.referenceUrl,
    expectedDate: parsed.data.expectedDate,
    submittedAt: now.toISOString(),
    submittedAtIST: `${formatIST(now)} IST`,
  };

  // Reserve duplicate slot during delivery attempt to stop rapid double-clicks
  recentSubmissions.set(dedupeKey, { timestamp: Date.now(), referenceId });

  try {
    await appendRecord('contact-submissions.json', { ...submission });
  } catch (err) {
    recentSubmissions.delete(dedupeKey);
    console.error('Failed to persist contact submission:', err);
    res.status(500).json({
      ok: false,
      emailDelivered: false,
      error: 'We could not process your request right now. Please try again shortly.',
    });
    return;
  }

  try {
    const delivery = await deliverEnquiryEmails(submission);

    if (delivery.mode === 'none') {
      res.status(503).json({
        ok: false,
        emailDelivered: false,
        confirmationEmailSent: false,
        notConfigured: true,
        referenceId,
        error:
          'Mail sending credentials are not configured on the server yet, so this enquiry could not be emailed to deepgrouphq@gmail.com. Please add SMTP or Resend credentials in server Secrets, or email deepgrouphq@gmail.com directly.',
      });
      return;
    }

    if (!delivery.emailDelivered) {
      recentSubmissions.delete(dedupeKey);
      res.status(502).json({
        ok: false,
        emailDelivered: false,
        confirmationEmailSent: false,
        referenceId,
        error:
          'We could not deliver your enquiry email right now due to a mail service error. Please try again shortly or reach out via WhatsApp if available.',
      });
      return;
    }

    res.status(201).json({
      ok: true,
      emailDelivered: true,
      confirmationEmailSent: delivery.confirmationEmailSent,
      referenceId,
      message: delivery.confirmationEmailSent
        ? 'Your project enquiry has been delivered to deepgrouphq@gmail.com, and a confirmation email has been sent to your inbox.'
        : 'Your project enquiry has been delivered to deepgrouphq@gmail.com. Our team will follow up via your email or WhatsApp.',
    });
  } catch (err) {
    recentSubmissions.delete(dedupeKey);
    console.error('Email delivery failed:', err);
    res.status(502).json({
      ok: false,
      emailDelivered: false,
      confirmationEmailSent: false,
      referenceId,
      error:
        'We encountered an error while sending your enquiry email. Please try again shortly.',
    });
  }
});

app.post('/api/careers', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      error: 'Too many submissions received. Please wait a few minutes and try again.',
    });
    return;
  }

  const parsed = careersSchema.safeParse(req.body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    res.status(400).json({
      error: 'Please review the highlighted fields and try again.',
      fieldErrors,
    });
    return;
  }

  if (parsed.data.website.trim().length > 0) {
    res.status(200).json({
      ok: true,
      referenceId: generateReferenceId('DTC'),
      forwarded: false,
    });
    return;
  }

  const referenceId = generateReferenceId('DTC');
  const submission = {
    referenceId,
    type: 'career_enquiry',
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    track: parsed.data.track,
    skills: parsed.data.skills,
    portfolioUrl: parsed.data.portfolioUrl,
    message: parsed.data.message,
    submittedAt: new Date().toISOString(),
  };

  try {
    await appendRecord('career-submissions.json', submission);
    const config = getMailConfig();
    const forwarded = config.webhookUrl
      ? await forwardToWebhook(submission, config.webhookUrl)
      : false;
    res.status(201).json({
      ok: true,
      referenceId,
      forwarded,
      message: 'Your career enquiry has been recorded. We will contact you if a matching opportunity opens.',
    });
  } catch (err) {
    console.error('Failed to persist career enquiry:', err);
    res.status(500).json({
      error: 'We could not save your enquiry right now. Please try again shortly.',
    });
  }
});

// ---------------------------------------------------------------------------
// Platform Storage, Public Enquiries, Site Content & Protected Admin API
// ---------------------------------------------------------------------------

type EnquiryStatus =
  | 'NEW'
  | 'REVIEWED'
  | 'CONTACTED'
  | 'IN PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

const VALID_ENQUIRY_STATUSES: readonly EnquiryStatus[] = [
  'NEW',
  'REVIEWED',
  'CONTACTED',
  'IN PROGRESS',
  'COMPLETED',
  'CANCELLED',
];

const STATUS_SORT_ORDER: Record<EnquiryStatus, number> = {
  NEW: 0,
  REVIEWED: 1,
  CONTACTED: 2,
  'IN PROGRESS': 3,
  COMPLETED: 4,
  CANCELLED: 5,
};

interface StoredEnquiry {
  referenceId: string;
  type: 'project_enquiry';
  name: string;
  businessName: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  description: string;
  referenceUrl: string;
  expectedDate: string;
  submittedAt: string;
  submittedAtIST: string;
  status: EnquiryStatus;
  adminNotes: string;
  updatedAt: string;
}

interface AdminAuthRecord {
  email: string;
  passwordHash: string; // format: saltHex:hashHex via scryptSync
  claimedAt: string;
}

interface ActivityEntry {
  id: string;
  message: string;
  timestamp: string;
}

// In-memory signing key fallback when SESSION_SECRET is unset (never written to disk)
const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const revokedAdminTokenHashes = new Map<string, number>();

// Auth rate limiter (max 10 attempts per 15 min per IP)
const authRateBuckets = new Map<string, number[]>();
const AUTH_RATE_MAX = 10;

function isAuthRateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (authRateBuckets.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= AUTH_RATE_MAX) {
    authRateBuckets.set(ip, list);
    return true;
  }
  list.push(now);
  authRateBuckets.set(ip, list);
  return false;
}

async function readJsonFile<T>(fileName: string, fallback: T): Promise<T> {
  try {
    const filePath = resolveDataFile(fileName);
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return fallback;
    throw err;
  }
}

async function writeJsonFileAtomic(fileName: string, data: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const filePath = resolveDataFile(fileName);
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signAdminToken(email: string): string {
  const payload = {
    sub: email,
    role: 'admin',
    exp: Date.now() + ADMIN_SESSION_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAdminToken(token: string): { email: string } | null {
  if (!token || typeof token !== 'string') return null;
  const now = Date.now();
  for (const [k, exp] of revokedAdminTokenHashes.entries()) {
    if (exp <= now) revokedAdminTokenHashes.delete(k);
  }
  if (revokedAdminTokenHashes.has(hashToken(token))) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  if (!timingSafeStringEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin' || !parsed.sub || !parsed.exp || parsed.exp <= now) {
      return null;
    }
    return { email: parsed.sub };
  } catch {
    return null;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Your session has expired or is invalid. Please sign in again.' });
    return;
  }
  (req as Request & { adminEmail?: string }).adminEmail = verified.email;
  next();
}

function normalizeEnquiry(raw: Record<string, unknown>): StoredEnquiry {
  const rawStatus = typeof raw.status === 'string' ? raw.status.toUpperCase() : 'NEW';
  const status: EnquiryStatus = (VALID_ENQUIRY_STATUSES as readonly string[]).includes(rawStatus)
    ? (rawStatus as EnquiryStatus)
    : 'NEW';
  const submittedAt = typeof raw.submittedAt === 'string' ? raw.submittedAt : new Date().toISOString();
  return {
    referenceId: typeof raw.referenceId === 'string' ? raw.referenceId : generateReferenceId('DT'),
    type: 'project_enquiry',
    name: typeof raw.name === 'string' ? raw.name : '',
    businessName: typeof raw.businessName === 'string' ? raw.businessName : '',
    email: typeof raw.email === 'string' ? raw.email : '',
    phone: typeof raw.phone === 'string' ? raw.phone : '',
    service: typeof raw.service === 'string' ? raw.service : 'Business Website',
    budget: typeof raw.budget === 'string' ? raw.budget : '',
    description: typeof raw.description === 'string' ? raw.description : '',
    referenceUrl: typeof raw.referenceUrl === 'string' ? raw.referenceUrl : '',
    expectedDate: typeof raw.expectedDate === 'string' ? raw.expectedDate : '',
    submittedAt,
    submittedAtIST:
      typeof raw.submittedAtIST === 'string'
        ? raw.submittedAtIST
        : `${formatIST(new Date(submittedAt))} IST`,
    status,
    adminNotes: typeof raw.adminNotes === 'string' ? raw.adminNotes : '',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : submittedAt,
  };
}

async function loadAllEnquiries(): Promise<StoredEnquiry[]> {
  const raw = await readJsonFile<Record<string, unknown>[]>('contact-submissions.json', []);
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalizeEnquiry(item));
}

async function logAdminActivity(message: string): Promise<void> {
  const list = await readJsonFile<ActivityEntry[]>('admin-activity.json', []);
  const next: ActivityEntry[] = [
    { id: generateReferenceId('ACT'), message: message.slice(0, 220), timestamp: new Date().toISOString() },
    ...(Array.isArray(list) ? list : []),
  ].slice(0, 40);
  await writeJsonFileAtomic('admin-activity.json', next);
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  // Guard against CSV formula injection in Excel / Google Sheets
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

const publicEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  businessName: z.string().trim().max(160).optional().default(''),
  email: z
    .string()
    .trim()
    .max(180)
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: 'Please enter a valid email address.',
    })
    .optional()
    .default(''),
  phone: phoneRequiredSchema,
  service: z.string().trim().min(2, 'Please select a website type.').max(120),
  description: z
    .string()
    .trim()
    .min(10, 'Please tell us a little about your project (at least 10 characters).')
    .max(4000),
  website: z.string().max(200).optional().default(''), // honeypot
});

const adminCredentialsSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  password: z.string().min(10, 'Password must be at least 10 characters long.').max(200),
});

const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  password: z.string().min(1, 'Please enter your password.').max(200),
});

const adminEnquiryUpdateSchema = z.object({
  status: z
    .enum(['NEW', 'REVIEWED', 'CONTACTED', 'IN PROGRESS', 'COMPLETED', 'CANCELLED'])
    .optional(),
  adminNotes: z.string().max(2000).optional(),
});

const safeOptionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'URL must start with http:// or https://' }
  );

const managedSiteContentSchema = z.object({
  pricingTiers: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        name: z.string().trim().min(1).max(120),
        price: z.string().trim().min(1).max(60),
        suffix: z.string().trim().max(60).default(''),
        summary: z.string().trim().min(1).max(400),
        highlights: z.array(z.string().trim().min(1).max(160)).max(12),
        featured: z.boolean().optional(),
      })
    )
    .max(20)
    .optional(),
  portfolioProjects: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        title: z.string().trim().min(1).max(160),
        category: z.enum(['web', 'application', 'redesign']),
        categoryLabel: z.string().trim().min(1).max(80),
        description: z.string().trim().min(1).max(600),
        technologies: z.array(z.string().trim().min(1).max(60)).max(12),
        liveDemoUrl: safeOptionalUrl.optional(),
      })
    )
    .max(30)
    .optional(),
  faqs: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        question: z.string().trim().min(3).max(300),
        answer: z.string().trim().min(3).max(2000),
      })
    )
    .max(50)
    .optional(),
  contactInfo: z
    .object({
      contactEmail: z
        .string()
        .trim()
        .max(180)
        .refine((v) => !v || z.string().email().safeParse(v).success, {
          message: 'Please provide a valid contact email.',
        }),
      whatsappNumber: z.string().trim().max(30),
      officeAddress: z.string().trim().max(300),
      instagramUrl: safeOptionalUrl,
      linkedinUrl: safeOptionalUrl,
      githubUrl: safeOptionalUrl,
    })
    .optional(),
});

// Public client enquiry submission (persists directly to server store; no email credentials required)
app.post('/api/enquiries', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      ok: false,
      error: 'Too many submissions received. Please wait a few minutes and try again.',
    });
    return;
  }

  const parsed = publicEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    res.status(400).json({
      ok: false,
      error: 'Please review the highlighted fields and try again.',
      fieldErrors,
    });
    return;
  }

  if (parsed.data.website.trim().length > 0) {
    res.status(200).json({
      ok: true,
      referenceId: generateReferenceId('DT'),
      submittedAtIST: `${formatIST(new Date())} IST`,
      message: 'Your enquiry has been recorded.',
    });
    return;
  }

  pruneMaps();
  const dedupeBasis = `enq:${parsed.data.phone.replace(/\D/g, '')}|${parsed.data.service}|${parsed.data.description.slice(0, 200)}`;
  const dedupeKey = crypto.createHash('sha256').update(dedupeBasis).digest('hex');
  const existing = recentSubmissions.get(dedupeKey);
  if (existing) {
    res.status(409).json({
      ok: false,
      referenceId: existing.referenceId,
      error: `We already saved this exact enquiry a moment ago (ID: ${existing.referenceId}). Please avoid submitting duplicates.`,
    });
    return;
  }

  const now = new Date();
  const referenceId = generateReferenceId('DT');
  const record: StoredEnquiry = {
    referenceId,
    type: 'project_enquiry',
    name: parsed.data.name,
    businessName: parsed.data.businessName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    service: parsed.data.service,
    budget: '',
    description: parsed.data.description,
    referenceUrl: '',
    expectedDate: '',
    submittedAt: now.toISOString(),
    submittedAtIST: `${formatIST(now)} IST`,
    status: 'NEW',
    adminNotes: '',
    updatedAt: now.toISOString(),
  };

  recentSubmissions.set(dedupeKey, { timestamp: Date.now(), referenceId });

  try {
    await appendRecord('contact-submissions.json', { ...record });
    await logAdminActivity(`New enquiry ${referenceId} submitted for ${record.service}`);
    res.status(201).json({
      ok: true,
      referenceId,
      submittedAtIST: record.submittedAtIST,
      message:
        'Your enquiry has been saved for our team to review. No email has been sent automatically—you can also open your email app below to send a direct copy to deepgrouphq@gmail.com.',
    });
  } catch (err) {
    recentSubmissions.delete(dedupeKey);
    console.error('Failed to persist client enquiry:', err);
    res.status(500).json({
      ok: false,
      error: 'We could not save your enquiry right now. Please try the Send via email button instead.',
    });
  }
});

// Public managed site content (never contains enquiries or admin notes)
app.get('/api/site-content', async (_req: Request, res: Response) => {
  try {
    const content = await readJsonFile<Record<string, unknown> | null>('site-content.json', null);
    res.json({ content });
  } catch (err) {
    console.error('Failed to read site content:', err);
    res.json({ content: null });
  }
});

// Admin auth status
app.get('/api/admin/auth/status', async (_req: Request, res: Response) => {
  const envPasscode = process.env.ADMIN_PASSCODE || '';
  const envEmail = (process.env.ADMIN_EMAIL || OFFICIAL_COMPANY_EMAIL).trim();
  if (envPasscode.length > 0) {
    res.json({ setupRequired: false, configuredViaEnv: true, adminEmailHint: envEmail });
    return;
  }
  const stored = await readJsonFile<AdminAuthRecord | null>('admin-auth.json', null);
  if (stored && stored.passwordHash) {
    res.json({ setupRequired: false, configuredViaEnv: false, adminEmailHint: stored.email });
    return;
  }
  res.json({ setupRequired: true, configuredViaEnv: false, adminEmailHint: envEmail });
});

// One-time first-run admin claim (locks permanently once claimed or when ADMIN_PASSCODE is set)
app.post('/api/admin/auth/setup', async (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (isAuthRateLimited(ip)) {
    res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
    return;
  }

  if ((process.env.ADMIN_PASSCODE || '').length > 0) {
    res.status(409).json({ error: 'Admin access is already configured via server environment variables.' });
    return;
  }

  const existing = await readJsonFile<AdminAuthRecord | null>('admin-auth.json', null);
  if (existing && existing.passwordHash) {
    res.status(409).json({ error: 'An admin account has already been claimed. Please sign in.' });
    return;
  }

  const parsed = adminCredentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid admin setup input.' });
    return;
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const authRecord: AdminAuthRecord = {
    email: normalizedEmail,
    passwordHash: hashPassword(parsed.data.password),
    claimedAt: new Date().toISOString(),
  };

  await writeJsonFileAtomic('admin-auth.json', authRecord);
  await logAdminActivity(`Admin account configured (${normalizedEmail})`);
  const token = signAdminToken(normalizedEmail);
  res.status(201).json({ ok: true, token, email: normalizedEmail });
});

app.post('/api/admin/auth/login', async (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (isAuthRateLimited(ip)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes and try again.' });
    return;
  }

  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email and password.' });
    return;
  }

  const submittedEmail = parsed.data.email.toLowerCase();
  const envPasscode = process.env.ADMIN_PASSCODE || '';
  const envEmail = (process.env.ADMIN_EMAIL || OFFICIAL_COMPANY_EMAIL).trim().toLowerCase();

  let authenticated = false;
  if (envPasscode.length > 0) {
    // Environment passcode always overrides any claimed fallback hash
    const emailMatches = timingSafeStringEqual(submittedEmail, envEmail);
    const passMatches = timingSafeStringEqual(parsed.data.password, envPasscode);
    authenticated = emailMatches && passMatches;
  } else {
    const stored = await readJsonFile<AdminAuthRecord | null>('admin-auth.json', null);
    if (!stored || !stored.passwordHash) {
      res.status(409).json({ error: 'Admin account has not been set up yet.' });
      return;
    }
    const emailMatches = timingSafeStringEqual(submittedEmail, stored.email.toLowerCase());
    const passMatches = verifyPasswordHash(parsed.data.password, stored.passwordHash);
    authenticated = emailMatches && passMatches;
  }

  if (!authenticated) {
    res.status(401).json({ error: 'Invalid admin email or password.' });
    return;
  }

  const token = signAdminToken(submittedEmail);
  res.json({ ok: true, token, email: submittedEmail });
});

app.post('/api/admin/auth/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      revokedAdminTokenHashes.set(hashToken(token), Date.now() + ADMIN_SESSION_TTL_MS);
    }
  }
  res.json({ ok: true });
});

// Protected: Dashboard Overview & Real Enquiry Analytics
app.get('/api/admin/overview', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const enquiries = await loadAllEnquiries();
    const activity = await readJsonFile<ActivityEntry[]>('admin-activity.json', []);

    const counts = {
      total: enquiries.length,
      new: 0,
      pending: 0,
      reviewed: 0,
      contacted: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
    };

    const serviceMap = new Map<string, number>();
    const dayMap = new Map<string, number>();

    const today = new Date();
    const dailyKeys: { date: string; label: string }[] = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      dailyKeys.push({ date: iso, label });
      dayMap.set(iso, 0);
    }

    for (const enq of enquiries) {
      if (enq.status === 'NEW') counts.new += 1;
      else if (enq.status === 'REVIEWED') {
        counts.reviewed += 1;
        counts.pending += 1;
      } else if (enq.status === 'CONTACTED') {
        counts.contacted += 1;
        counts.pending += 1;
      } else if (enq.status === 'IN PROGRESS') counts.inProgress += 1;
      else if (enq.status === 'COMPLETED') counts.completed += 1;
      else if (enq.status === 'CANCELLED') counts.cancelled += 1;

      serviceMap.set(enq.service, (serviceMap.get(enq.service) ?? 0) + 1);
      const dayKey = enq.submittedAt.slice(0, 10);
      if (dayMap.has(dayKey)) {
        dayMap.set(dayKey, (dayMap.get(dayKey) ?? 0) + 1);
      }
    }

    const recentEnquiries = [...enquiries]
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .slice(0, 8);

    const byService = [...serviceMap.entries()]
      .map(([service, count]) => ({ service, count }))
      .sort((a, b) => b.count - a.count);

    const dailyVolume = dailyKeys.map(({ date, label }) => ({
      date,
      label,
      count: dayMap.get(date) ?? 0,
    }));

    res.json({
      counts,
      recentEnquiries,
      byService,
      dailyVolume,
      recentActivity: Array.isArray(activity) ? activity.slice(0, 12) : [],
    });
  } catch (err) {
    console.error('Failed to load admin overview:', err);
    res.status(500).json({ error: 'Could not load dashboard overview.' });
  }
});

function filterAndSortEnquiries(
  enquiries: StoredEnquiry[],
  search: string,
  status: string,
  sort: string
): StoredEnquiry[] {
  let result = [...enquiries];
  const upperStatus = status.trim().toUpperCase();
  if (upperStatus === 'PENDING') {
    result = result.filter((e) => e.status === 'REVIEWED' || e.status === 'CONTACTED');
  } else if (upperStatus && upperStatus !== 'ALL') {
    result = result.filter((e) => e.status === upperStatus);
  }
  const q = search.trim().toLowerCase();
  if (q) {
    result = result.filter(
      (e) =>
        e.referenceId.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.businessName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q) ||
        e.service.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
    );
  }
  if (sort === 'oldest') {
    result.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  } else if (sort === 'status') {
    result.sort((a, b) => {
      const diff = STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
      return diff !== 0 ? diff : b.submittedAt.localeCompare(a.submittedAt);
    });
  } else {
    result.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }
  return result;
}

// Protected: List Enquiries (with search, status filter, sort)
app.get('/api/admin/enquiries', requireAdmin, async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const status = typeof req.query.status === 'string' ? req.query.status : 'ALL';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
    const all = await loadAllEnquiries();
    const enquiries = filterAndSortEnquiries(all, search, status, sort);
    res.json({ enquiries });
  } catch (err) {
    console.error('Failed to list enquiries:', err);
    res.status(500).json({ error: 'Could not load enquiries.' });
  }
});

// Protected: Export Enquiries CSV (must be registered before /:referenceId)
app.get('/api/admin/enquiries/export', requireAdmin, async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const status = typeof req.query.status === 'string' ? req.query.status : 'ALL';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
    const all = await loadAllEnquiries();
    const rows = filterAndSortEnquiries(all, search, status, sort);

    const headers = [
      'Enquiry ID',
      'Status',
      'Client Name',
      'Business Name',
      'Email',
      'Phone / WhatsApp',
      'Website Type',
      'Project Description',
      'Submitted (IST)',
      'Admin Notes',
      'Updated At',
    ];

    const csvLines = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((e) =>
        [
          e.referenceId,
          e.status,
          e.name,
          e.businessName,
          e.email,
          e.phone,
          e.service,
          e.description,
          e.submittedAtIST,
          e.adminNotes,
          e.updatedAt,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="deep-technologies-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`
    );
    res.send(csvLines.join('\r\n'));
  } catch (err) {
    console.error('CSV export failed:', err);
    res.status(500).json({ error: 'Could not export enquiries.' });
  }
});

// Protected: Update Enquiry Status / Internal Admin Notes
app.patch('/api/admin/enquiries/:referenceId', requireAdmin, async (req: Request, res: Response) => {
  const refId = String(req.params.referenceId || '').trim();
  if (!/^[a-zA-Z0-9_\-]{3,64}$/.test(refId)) {
    res.status(400).json({ error: 'Invalid enquiry ID.' });
    return;
  }

  const parsed = adminEnquiryUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid update payload.' });
    return;
  }

  try {
    const all = await loadAllEnquiries();
    const idx = all.findIndex((e) => e.referenceId === refId);
    if (idx === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    const current = all[idx];
    const nextStatus = parsed.data.status ?? current.status;
    const nextNotes =
      parsed.data.adminNotes !== undefined ? parsed.data.adminNotes.trim() : current.adminNotes;

    const updated: StoredEnquiry = {
      ...current,
      status: nextStatus,
      adminNotes: nextNotes,
      updatedAt: new Date().toISOString(),
    };
    all[idx] = updated;
    await writeJsonFileAtomic('contact-submissions.json', all);

    if (nextStatus !== current.status) {
      await logAdminActivity(`${refId} moved from ${current.status} to ${nextStatus}`);
    } else if (nextNotes !== current.adminNotes) {
      await logAdminActivity(`Internal notes updated on ${refId}`);
    }

    res.json({ ok: true, enquiry: updated });
  } catch (err) {
    console.error('Failed to update enquiry:', err);
    res.status(500).json({ error: 'Could not update enquiry.' });
  }
});

// Protected: Delete Enquiry
app.delete('/api/admin/enquiries/:referenceId', requireAdmin, async (req: Request, res: Response) => {
  const refId = String(req.params.referenceId || '').trim();
  if (!/^[a-zA-Z0-9_\-]{3,64}$/.test(refId)) {
    res.status(400).json({ error: 'Invalid enquiry ID.' });
    return;
  }

  try {
    const all = await loadAllEnquiries();
    const next = all.filter((e) => e.referenceId !== refId);
    if (next.length === all.length) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    await writeJsonFileAtomic('contact-submissions.json', next);
    await logAdminActivity(`Deleted enquiry ${refId}`);
    res.json({ ok: true });
  } catch (err) {
    console.error('Failed to delete enquiry:', err);
    res.status(500).json({ error: 'Could not delete enquiry.' });
  }
});

// Protected: Managed Website Content
app.get('/api/admin/content', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const content = await readJsonFile<Record<string, unknown> | null>('site-content.json', null);
    res.json({ content });
  } catch (err) {
    console.error('Failed to load managed content:', err);
    res.status(500).json({ error: 'Could not load website content.' });
  }
});

app.put('/api/admin/content', requireAdmin, async (req: Request, res: Response) => {
  const parsed = managedSiteContentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please review your content fields and try again.',
    });
    return;
  }

  try {
    const existing = await readJsonFile<Record<string, unknown>>('site-content.json', {});
    const merged = {
      ...existing,
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    await writeJsonFileAtomic('site-content.json', merged);
    await logAdminActivity('Website content updated from Admin Dashboard');
    res.json({ ok: true, content: merged });
  } catch (err) {
    console.error('Failed to save managed content:', err);
    res.status(500).json({ error: 'Could not save website content.' });
  }
});

// Reject unknown API routes with clean JSON 404
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve frontend (Vite dev middleware in dev, static dist in production)
async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DEEP TECHNOLOGIES server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
