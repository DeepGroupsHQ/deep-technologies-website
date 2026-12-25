# DEEP TECHNOLOGIES — Deployment & Setup Guide

This repository contains the complete corporate website and backend enquiry API for **DEEP TECHNOLOGIES**.

## 1. Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

The development server runs at `http://localhost:3000` (Express backend + Vite frontend middleware).

## 2. Environment Variables

Configure these variables in `.env` (or in your hosting platform's environment settings):

- `PORT` — Server port (defaults to `3000`).
- `FORM_WEBHOOK_URL` — Optional HTTPS webhook URL (e.g., Formspree, Make, Zapier, or internal CRM webhook) to automatically forward validated contact and career enquiries.
- `VITE_CONTACT_EMAIL` — Official public email address displayed on the Contact page and footer.
- `VITE_WHATSAPP_NUMBER` — Official WhatsApp number in international digits only (e.g. `919876543210`) to enable direct WhatsApp chat links.
- `VITE_OFFICE_ADDRESS` — Verified business address to display on the Contact page.
- `VITE_VERIFIED_MAPS_EMBED_URL` — Verified Google Maps Embed URL (`https://www.google.com/maps/embed?...`). The map section activates automatically once this variable is configured.

## 3. Production Build & Start

```bash
npm run build
NODE_ENV=production npm start
```

- `npm run build` compiles the React + Vite frontend into `dist/` and copies assets cleanly.
- `npm start` runs the Express server (`server.ts` on Node 22+) serving both the API (`/api/contact`, `/api/careers`, `/api/health`) and the compiled frontend.

## 4. Form Submission Storage & Optional Cloud Database

By default, validated enquiries are stored server-side in `data/contact-submissions.json` and `data/career-submissions.json` (excluded from Git via `.gitignore`) and receive unique reference IDs (`DT-...` / `DTC-...`).

For multi-instance production hosting (such as serverless platforms), configure either:
1. `FORM_WEBHOOK_URL` pointing to an HTTPS notification/form service, or
2. A persistent hosted database (e.g., Supabase / PostgreSQL) replacing the `appendRecord()` helper in `server.ts`.

## 5. GitHub & Deployment Workflow

1. Push the repository to GitHub (confirm `.env` and `data/` are ignored).
2. Connect the repository to your hosting provider (Cloud Run, Railway, Render, Fly.io, or a Node 22+ VPS).
3. Set build command to `npm run build` and start command to `npm start`.
4. Add your verified environment variables and deploy.
