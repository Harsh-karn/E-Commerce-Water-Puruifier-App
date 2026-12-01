/**
 * Pre-generates/fetches product studio images and uploads them to Cloudinary (free tier)
 * so every product in shared/data/catalog.json has a permanent, fast CDN URL.
 *
 * Usage:
 *   CLOUDINARY_CLOUD_NAME=xxx CLOUDINARY_UPLOAD_PRESET=yyy node scripts/mirror-images-cloudinary.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const jsonPath = path.join(rootDir, 'shared', 'data', 'catalog.json');

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

if (!CLOUD_NAME || !UPLOAD_PRESET) {
  console.error('Missing CLOUDINARY_CLOUD_NAME or CLOUDINARY_UPLOAD_PRESET environment variables.');
  process.exit(1);
}

const products = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

let updated = 0;
for (let i = 0; i < products.length; i++) {
  const product = products[i];
  if (product.imageUrl.includes(`res.cloudinary.com/${CLOUD_NAME}`)) {
    console.log(`[${i + 1}/${products.length}] Already on Cloudinary: ${product.sku}`);
    continue;
  }

  console.log(`[${i + 1}/${products.length}] Uploading ${product.sku} (${product.name})...`);
  try {
    const form = new FormData();
    form.append('file', product.imageUrl);
    form.append('upload_preset', UPLOAD_PRESET);
    form.append('public_id', `califnco/products/${product.id}`);

    const res = await fetch(endpoint, { method: 'POST', body: form });
    if (!res.ok) {
      const text = await res.text();
      console.warn(`  Failed (${res.status}): ${text}`);
      continue;
    }
    const data = await res.json();
    if (data.secure_url) {
      product.imageUrl = data.secure_url;
      updated++;
      fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2), 'utf8');
      console.log(`  Uploaded -> ${data.secure_url}`);
    }
  } catch (err) {
    console.warn(`  Error uploading ${product.sku}:`, err.message);
  }
}

console.log(`Done. Updated ${updated} product URLs to Cloudinary.`);
