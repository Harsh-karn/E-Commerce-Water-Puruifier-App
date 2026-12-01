# Califnco — E-Commerce Water Purifier App & AI Automation

A full-stack, zero-cost (₹0) Water Purifier E-Commerce & Service Platform built with **Expo (React Native)** for Android, **Next.js (Vercel)** for the Admin Panel, **Firebase Auth + Cloud Firestore + FCM** for real-time sync, and **n8n + WAHA (Docker)** for daily AI-powered Instagram & WhatsApp Status marketing automation.

---

## Architecture Overview

```text
┌───────────────────────────┐      Real-time Sync      ┌───────────────────────────┐
│   Android App (Expo)      │ ◄──────────────────────► │   Firebase (Spark ₹0)     │
│  • Customer (55+ items)   │   onSnapshot / Auth      │  • Auth (Email/Password)  │
│  • Dealer (Wholesale/Bulk)│                          │  • Cloud Firestore        │
│  • Razorpay Test Checkout │                          │  • Cloud Messaging (FCM)  │
│  • Geoapify / OSM Maps    │                          └─────────────▲─────────────┘
│  • EmailJS & TextBee      │                                        │
└───────────────────────────┘                                        │ Real-time Sync
                                                       ┌─────────────▼─────────────┐
                                                       │   Admin Panel (Vercel)    │
                                                       │  • Next.js + Tailwind     │
                                                       │  • Live Order Management  │
                                                       │  • Dealer Approve/Reject  │
                                                       │  • Service Desk & Catalog │
                                                       └───────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────────┐
│                 AI Daily Automation (Docker: n8n + WAHA)                         │
│  Daily Cron ─► Google Sheets ─► Gemini/Groq (Caption) ─► HuggingFace (Image)     │
│       ─► Cloudinary (Public URL) ─► Meta Graph API (IG) ─► WAHA (WA Status)      │
└──────────────────────────────────────────────────────────────────────────────────┘
```

## Repository Structure

- `mobile/` — Expo React Native Android application (Customer + Dealer modes, Dark/Light theme, Zoom Lightbox, Referral system, Razorpay Test Mode, Geoapify/OSM Map Picker).
- `admin/` — Next.js Admin Panel deployed on Vercel (live Orders, Dealer Approval, Service Desk, Catalog management).
- `shared/` — Shared TypeScript interfaces and domain constants.
- `firebase/` — Firestore security rules and composite indexes.
- `scripts/` — 55+ Water Purifier catalog dataset, Firestore seeder, and Google Sheets CSV generator.
- `automation/` — Docker Compose (`n8n` + `WAHA`), exported workflow JSON, and setup instructions.

## Zero-Cost Tooling & Alternatives

| Function | Tool | Free Tier / Alternative Note |
| :--- | :--- | :--- |
| Auth & Real-Time DB | Firebase Auth + Firestore | Spark Plan (₹0) |
| Push Notifications | Firebase FCM + Expo Push | Free |
| Product Images | Cloudinary | Free 25GB tier (replaces paid Firebase Storage) |
| Payments | Razorpay Test Mode | `rzp_test_` keys — zero KYC required |
| Maps & Address | Geoapify + OpenStreetMap (Leaflet) | 3,000 req/day free (no credit card) |
| Email Alerts | EmailJS | 200 emails/month free |
| SMS Alerts | TextBee | Android SMS gateway (₹0) |
| AI Captions | Groq (`llama-3.3-70b-versatile`) / Gemini API | Free tier |
| AI Image Gen | Hugging Face Inference (`FLUX.1-schnell`) / Pollinations.ai fallback | Zero-cost public image generation |
| Daily Scheduler | n8n (Docker) | Self-hosted ₹0 |
| WhatsApp Status (Bonus) | WAHA (`devlikeapro/waha`, Docker) | Open-source self-hosted ₹0 |
