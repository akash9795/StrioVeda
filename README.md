# STRIOVEDA — Holistic Women's Wellness Platform

STRIOVEDA is a full-stack women's health, fitness, nutrition, and lifestyle platform built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, PostgreSQL, OTP-based mobile authentication, and Razorpay payments.

## Architecture Overview

```text
src/
├── app/               # Public pages, OTP auth flows, Dashboard, Admin, and REST APIs
├── components/        # Modular layout, homepage, booking, auth, dashboard & admin UI
├── lib/               # Auth (JWT cookies), OTP gateway adapters, Razorpay, Storage, Validators
├── services/          # Business logic (catalog, bookings, order fulfillment)
└── middleware.ts      # Edge session protection for /dashboard, /profile, /checkout, /admin
prisma/
├── schema.prisma      # Relational PostgreSQL schema
└── seed.ts            # Seeds 8 programs, 6 fitness classes, nutrition plans, experts, pricing, coupons & CMS
```

## Required Environment Variables

Copy `.env.example` to `.env` and configure:

1. **PostgreSQL & App Secrets**
   - `DATABASE_URL`
   - `AUTH_SESSION_SECRET` (64-char random string in production)
   - `OTP_HMAC_SECRET` (64-char random string in production)
2. **SMS OTP Gateway** (Required in production; no simulated OTP bypass in production)
   - `SMS_PROVIDER` (`msg91` | `twilio` | `custom_webhook`)
   - MSG91: `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, `MSG91_SENDER_ID`
   - Twilio: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`
   - Custom Webhook: `SMS_WEBHOOK_URL`, `SMS_WEBHOOK_API_KEY`
3. **Razorpay Payment Gateway (India)**
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
4. **Asset Storage**
   - `STORAGE_PROVIDER` (`cloudinary` | `local`)
   - Cloudinary: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
5. **Admin Access**
   - `ADMIN_PHONES` (comma-separated E.164 phone numbers granted `ADMIN` role)

## Local Setup

```bash
cp .env.example .env
docker compose up -d
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```
