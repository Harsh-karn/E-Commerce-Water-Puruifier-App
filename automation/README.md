# Califnco Daily AI Marketing Automation (Instagram + WhatsApp Status)

Automates posting **1 new water purifier product daily** to **Instagram** (mandatory 25 pts) and **WhatsApp Status** (+10 bonus pts) at zero cost.

## Pipeline Flow
1. **Schedule Trigger** (`0 9 * * *` IST) wakes `n8n` every morning.
2. **Google Sheets** reads the next row from `sheets-template.csv` where `posted = FALSE`.
3. **Groq API (`llama-3.3-70b-versatile`)** (or Gemini free tier) writes a product-specific caption + 12 hashtags.
4. **Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell` — 10,000 free Neurons/day)** generates a studio-quality promo image. *(Zero-cost alternative documented because Hugging Face `hf-inference` deprecated free `FLUX.1-schnell` (`410`) and `fal-ai` now requires prepaid credits (`402`)).*
5. **Cloudinary** hosts the generated image at a public `https://` URL.
6. **Meta Graph API** creates & publishes the Instagram post.
7. **WAHA (Docker)** posts the same image + caption to WhatsApp Status (secondary number).
8. **Google Sheets** marks the row `posted = TRUE` with `posted_at` & `ig_post_id`.

## Quick Start

1. Copy env template & fill keys:
   ```bash
   cp automation/.env.example automation/.env
   ```
2. Import `automation/sheets-template.csv` into a Google Sheet and note its Sheet ID.
3. Launch Docker stack:
   ```bash
   docker compose -f automation/docker-compose.yml up -d
   ```
4. Pair your secondary WhatsApp number in WAHA Dashboard (`http://localhost:3000/dashboard`).
5. Open n8n (`http://localhost:5678`), import `automation/workflows/daily-instagram-whatsapp.json`, connect your Google Sheets OAuth credential, and activate the workflow!
