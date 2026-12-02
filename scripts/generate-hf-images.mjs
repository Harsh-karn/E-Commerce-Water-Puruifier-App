/**
 * Generates clean, watermark-free studio product photos via Hugging Face Inference API
 * (FLUX.1-schnell) and uploads them directly to Cloudinary.
 *
 * Usage:
 *   $env:HF_API_TOKEN="hf_..."
 *   $env:CLOUDINARY_CLOUD_NAME="cg9rncqp"
 *   $env:CLOUDINARY_UPLOAD_PRESET="Califnco"
 *   node scripts/generate-hf-images.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const HF_TOKEN = process.env.HF_API_TOKEN;
const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'cg9rncqp';
const UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || 'Califnco';

if (!HF_TOKEN) {
  console.error('Missing HF_API_TOKEN environment variable.');
  process.exit(1);
}

const sharedPath = path.join(rootDir, 'shared', 'data', 'catalog.json');
const mobilePath = path.join(rootDir, 'mobile', 'src', 'data', 'catalog.json');
const adminPath = path.join(rootDir, 'admin', 'src', 'data', 'catalog.json');

const products = JSON.parse(fs.readFileSync(sharedPath, 'utf8'));
const hfEndpoint =
  'https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell';
const cloudEndpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let updated = 0;
for (let i = 0; i < products.length; i++) {
  const p = products[i];
  if (p.imageUrl.includes('_studio.')) {
    console.log(`[${i + 1}/${products.length}] Already upgraded: ${p.sku}`);
    continue;
  }

  const prompt = `Crisp commercial e-commerce studio product photograph of ${p.name}, ${p.imagePrompt}, centered on pure clean white studio background, sharp focus, zero text overlays, zero watermarks`;
  console.log(`[${i + 1}/${products.length}] Generating ${p.sku} (${p.name})...`);

  try {
    const hfRes = await fetch(hfEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${HF_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: prompt }),
    });

    if (!hfRes.ok) {
      const errText = await hfRes.text();
      console.warn(`  HF failed (${hfRes.status}): ${errText.slice(0, 160)}`);
      await sleep(2500);
      continue;
    }

    const buf = Buffer.from(await hfRes.arrayBuffer());
    const blob = new Blob([buf], { type: 'image/jpeg' });
    const form = new FormData();
    form.append('file', blob, `${p.id}.jpg`);
    form.append('upload_preset', UPLOAD_PRESET);
    form.append('public_id', `califnco/products/${p.id}_studio`);

    const upRes = await fetch(cloudEndpoint, { method: 'POST', body: form });
    if (!upRes.ok) {
      console.warn(`  Cloudinary failed (${upRes.status}): ${await upRes.text()}`);
      continue;
    }
    const upData = await upRes.json();
    if (upData.secure_url) {
      p.imageUrl = upData.secure_url;
      updated++;
      fs.writeFileSync(sharedPath, JSON.stringify(products, null, 2), 'utf8');
      fs.writeFileSync(mobilePath, JSON.stringify(products, null, 2), 'utf8');
      fs.writeFileSync(adminPath, JSON.stringify(products, null, 2), 'utf8');
      console.log(`  Uploaded -> ${upData.secure_url}`);
    }
  } catch (err) {
    console.warn(`  Error on ${p.sku}:`, err.message);
  }

  await sleep(1000);
}

console.log(`Done! Upgraded ${updated} product images to clean studio Cloudinary URLs.`);
