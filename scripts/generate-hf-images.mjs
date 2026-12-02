/**
 * Generates clean, watermark-free studio product photos and uploads them to Cloudinary.
 * Supports multiple zero-cost providers (pick whichever key you have):
 *   1. Together AI Free (`TOGETHER_API_KEY` -> black-forest-labs/FLUX.1-schnell-Free)
 *   2. Cloudflare Workers AI (`CF_ACCOUNT_ID` + `CF_API_TOKEN` -> @cf/black-forest-labs/flux-1-schnell)
 *   3. Google Gemini / Imagen (`GEMINI_API_KEY`)
 *   4. Hugging Face ZeroGPU Spaces fallback (`Z-Image-Turbo`, `SD-3.5-Turbo`, `FLUX.1-schnell`)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const TOGETHER_KEY = process.env.TOGETHER_API_KEY || '';
const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID || '';
const CF_API_TOKEN = process.env.CF_API_TOKEN || '';
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const HF_TOKEN = process.env.HF_API_TOKEN || '';

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'cg9rncqp';
const UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || 'Califnco';

const sharedPath = path.join(rootDir, 'shared', 'data', 'catalog.json');
const mobilePath = path.join(rootDir, 'mobile', 'src', 'data', 'catalog.json');
const adminPath = path.join(rootDir, 'admin', 'src', 'data', 'catalog.json');

const products = JSON.parse(fs.readFileSync(sharedPath, 'utf8'));
const cloudEndpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generateTogether(prompt, seed) {
  if (!TOGETHER_KEY) return null;
  const res = await fetch('https://api.together.xyz/v1/images/generations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOGETHER_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'black-forest-labs/FLUX.1-schnell-Free',
      prompt,
      width: 768,
      height: 768,
      steps: 4,
      n: 1,
      seed,
      response_format: 'b64_json',
    }),
  });
  if (!res.ok) {
    console.warn(`  Together (${res.status}): ${(await res.text()).slice(0, 140)}`);
    return null;
  }
  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) return null;
  return { buf: Buffer.from(b64, 'base64'), mime: 'image/png', ext: 'png' };
}

async function generateCloudflare(prompt) {
  if (!CF_ACCOUNT_ID || !CF_API_TOKEN) return null;
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CF_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, steps: 4 }),
    }
  );
  if (!res.ok) {
    console.warn(`  Cloudflare (${res.status}): ${(await res.text()).slice(0, 140)}`);
    return null;
  }
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    const data = await res.json();
    const b64 = data?.result?.image;
    if (!b64) return null;
    return { buf: Buffer.from(b64, 'base64'), mime: 'image/png', ext: 'png' };
  }
  return { buf: Buffer.from(await res.arrayBuffer()), mime: 'image/png', ext: 'png' };
}

async function generateGemini(prompt) {
  if (!GEMINI_KEY) return null;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent?key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
      }),
    }
  );
  if (!res.ok) {
    console.warn(`  Gemini (${res.status}): ${(await res.text()).slice(0, 140)}`);
    return null;
  }
  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const imgPart = parts.find((pt) => pt.inlineData?.data);
  if (!imgPart) return null;
  const mime = imgPart.inlineData.mimeType || 'image/png';
  const ext = mime.includes('jpeg') ? 'jpg' : 'png';
  return { buf: Buffer.from(imgPart.inlineData.data, 'base64'), mime, ext };
}

const HF_SPACES = [
  {
    name: 'Z-Image-Turbo',
    base: 'https://tongyi-mai-z-image-turbo.hf.space/gradio_api/call/generate',
    buildData: (prompt, seed) => [prompt, '1024x1024 ( 1:1 )', seed, 8, 3.0, false, []],
  },
  {
    name: 'SD-3.5-Turbo',
    base: 'https://stabilityai-stable-diffusion-3-5-large-turbo.hf.space/gradio_api/call/infer',
    buildData: (prompt, seed) => [
      prompt,
      'blurry, watermark, text overlay, logo',
      seed,
      false,
      768,
      768,
      0.0,
      4,
    ],
  },
  {
    name: 'FLUX.1-schnell',
    base: 'https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer',
    buildData: (prompt, seed) => [prompt, seed, false, 768, 768, 4],
  },
];

async function generateHfSpace(prompt, seed) {
  for (const space of HF_SPACES) {
    for (const useToken of HF_TOKEN ? [false, true] : [false]) {
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (useToken) headers.Authorization = `Bearer ${HF_TOKEN}`;
        const callRes = await fetch(space.base, {
          method: 'POST',
          headers,
          body: JSON.stringify({ data: space.buildData(prompt, seed) }),
        });
        if (!callRes.ok) continue;
        const { event_id: eventId } = await callRes.json();
        if (!eventId) continue;
        const sseRes = await fetch(`${space.base}/${eventId}`, {
          headers: useToken ? { Authorization: `Bearer ${HF_TOKEN}` } : {},
        });
        const sseText = await sseRes.text();
        if (sseText.includes('event: error')) continue;
        const match = sseText.match(/https:\/\/[^\s"']+\.(?:webp|png|jpg|jpeg)/);
        if (!match) continue;
        const imgRes = await fetch(match[0], {
          headers: useToken ? { Authorization: `Bearer ${HF_TOKEN}` } : {},
        });
        if (!imgRes.ok) continue;
        const ext = match[0].endsWith('.png') ? 'png' : 'webp';
        return {
          buf: Buffer.from(await imgRes.arrayBuffer()),
          mime: ext === 'png' ? 'image/png' : 'image/webp',
          ext,
        };
      } catch {
        // continue
      }
    }
  }
  return null;
}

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
    const generated =
      (await generateTogether(prompt, 1000 + i)) ||
      (await generateCloudflare(prompt)) ||
      (await generateGemini(prompt)) ||
      (await generateHfSpace(prompt, 1000 + i));

    if (!generated) {
      console.warn(`  No provider succeeded for ${p.sku}`);
      continue;
    }

    const blob = new Blob([generated.buf], { type: generated.mime });
    const form = new FormData();
    form.append('file', blob, `${p.id}.${generated.ext}`);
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
    console.warn(`  Transient error on ${p.sku}: ${err?.message || err}`);
    await sleep(1500);
  }

  await sleep(700);
}

console.log(`Done! Upgraded ${updated} product images to clean studio Cloudinary URLs.`);
