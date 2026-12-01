# Califnco Setup, Deployment & Mandatory Recording Guide

## 1. Zero-Cost Services Checklist
1. **Firebase (Spark Plan — ₹0)**
   - Create a project in [Firebase Console](https://console.firebase.google.com).
   - Enable **Authentication → Email/Password**.
   - Create **Cloud Firestore** database (Production or Test mode, then deploy `firebase/firestore.rules` & `firebase/firestore.indexes.json`).
   - Add a **Web App** to get `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` and fill `mobile/.env` and `admin/.env.local`.
   - Add an **Android App** (`com.califnco.aqua`) if building a standalone APK with native FCM push alerts.
2. **Cloudinary (Free 25GB Tier)**
   - Create an unsigned Upload Preset in Cloudinary Settings → Upload.
   - Run `CLOUDINARY_CLOUD_NAME=... CLOUDINARY_UPLOAD_PRESET=... node scripts/mirror-images-cloudinary.mjs` to mirror all 55 product images onto Cloudinary CDN.
3. **Seed 55 Products into Firestore**
   - Download Firebase Service Account JSON (`firebase-service-account.json` in project root — gitignored).
   - Run `npm run seed:catalog`.
4. **Razorpay Test Mode**
   - Copy your `rzp_test_...` Key ID from Razorpay Dashboard → Settings → API Keys into `mobile/.env`.
5. **Geoapify (Free 3,000 req/day)**
   - Copy your Geoapify API Key into `mobile/.env` (`EXPO_PUBLIC_GEOAPIFY_API_KEY`). OpenStreetMap Nominatim + Leaflet works automatically as fallback.
6. **EmailJS + TextBee**
   - Fill EmailJS IDs (`service_id`, `template_id`, `public_key`) and TextBee (`api_key`, `device_id`) in `mobile/.env` and Vercel Environment Variables (`admin`).

---

## 2. Live Vercel Deployment (Admin Panel)
```bash
cd admin
vercel --prod
```
Add all `NEXT_PUBLIC_FIREBASE_*` and notification env vars in Vercel Project Settings → Environment Variables, then redeploy.

---

## 3. Building the Android App (APK / Emulator)
- **Fast Live Preview (Expo Go):**
  ```bash
  npm run mobile:start
  ```
- **Standalone Android APK (EAS Cloud Build — Free Tier):**
  ```bash
  cd mobile
  npx eas-cli@latest login
  npx eas-cli@latest build -p android --profile preview
  ```

---

## 4. Running AI Automation (n8n + WAHA)
```bash
cp automation/.env.example automation/.env
# Fill GROQ_API_KEY, HF_API_TOKEN, CLOUDINARY_*, IG_USER_ID, META_ACCESS_TOKEN, GOOGLE_SHEET_ID
npm run automation:up
```
- `n8n` UI: `http://localhost:5678`
- `WAHA` Dashboard: `http://localhost:3000/dashboard` (scan QR with secondary WhatsApp number)

---

## 5. Mandatory Screen Recording Script (2 Minutes)
Demonstrate all 3 windows side-by-side or cleanly switched:
1. **Mobile App (Android):** Sign in as Customer → Browse 55+ products → Open a purifier → Tap image to show Zoom Lightbox → Add to Cart → Pick address on OSM/Geoapify Map → Complete Razorpay Test Checkout (`rzp_test_`).
2. **Admin Panel (Vercel Live URL):** Watch the new order appear **automatically** in the Live Orders tab without refreshing → Change status from `PLACED` → `CONFIRMED`.
3. **Firebase Console (Firestore):** Open `orders` collection → Show the newly created order document with `orderStatus: "confirmed"` and `paymentStatus: "test_paid"` synced live.
4. **Mobile App (Order History & Dealer):** Open Order History to show `CONFIRMED` status synced back in real time → Optionally switch to Dealer account & demonstrate Admin Approve unlocking wholesale rates.
5. **AI Automation (n8n + IG + WAHA):** Show `n8n` daily workflow executing end-to-end (Groq caption + Hugging Face image + Cloudinary + Instagram + WAHA WhatsApp Status).
