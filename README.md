# Perfect Smile dental clinic — Website

A premium dental clinic website (Next.js + Vercel + Neon Postgres) with online booking and a private doctor panel.

## Official clinic info (configured)
- Name: **Perfect Smile dental clinic**
- Location: **Zéralda – Algeria**
- Google Maps: https://maps.app.goo.gl/KLFkwbA4af4ckzAk9
- WhatsApp (notifications): **+213550252326**

## Features
- Premium responsive UI (mobile-first) with official brand colors.
- Online booking with date/time slots and conflict prevention.
- Appointment tracking by reference + phone.
- Private doctor panel (custom secret path, not `/admin`) with password login.
- New booking alerts in doctor panel (polling, unread counter, optional sound).
- Automatic WhatsApp notification to clinic number on new booking via **WhatsApp Business Cloud API** (official). Booking is always saved even if WhatsApp fails; notification status is recorded with retry.
- Doctor-only medical image management (upload/list/delete) protected by server-side auth. No patient upload.
- Appointments ordered by day/time in the dashboard.

## Security notes
- Admin path is configurable via `ADMIN_PATH` (do not use common names).
- Admin APIs require a signed HTTP-only session cookie.
- Login has basic rate limiting and supports strong password via env.
- Patient image upload is not exposed; doctor image upload endpoints require admin session and validate file type/size.
- Keep API keys in environment variables only.

## Setup
1. Install deps:
   ```bash
   npm install
   ```
2. Copy env:
   ```bash
   cp .env.example .env.local
   ```
3. Set `DATABASE_URL`, `DOCTOR_PASSWORD`, `SESSION_SECRET`, `ADMIN_PATH`.
4. (Optional) Configure WhatsApp Cloud API env vars for automatic notifications.
5. Run:
   ```bash
   npm run dev
   ```

## WhatsApp automatic notifications
The app calls the official WhatsApp Cloud API (`graph.facebook.com`) when a new booking is created.
Required env vars:
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_NOTIFY_TO` (default 213550252326)

If these are missing, the booking is still saved and the notification is marked as `skipped` (visible in panel).

## Doctor panel
Open the path you set in `ADMIN_PATH` (example: `/ps-7k9v2q-access`).
Do not share this link publicly. Change it anytime in env.

## Notes
- This project stores medical images as private DB blobs served only through an authenticated doctor endpoint (no public URLs). For production at scale, move to private object storage with signed URLs.
