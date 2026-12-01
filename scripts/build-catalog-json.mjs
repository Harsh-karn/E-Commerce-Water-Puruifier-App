/**
 * Builds shared/data/catalog.json from shared/data/catalog.ts
 * Run: node scripts/build-catalog-json.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const tsPath = path.join(rootDir, 'shared', 'data', 'catalog.ts');
const jsonPath = path.join(rootDir, 'shared', 'data', 'catalog.json');

const tsSource = fs.readFileSync(tsPath, 'utf8');

// Extract RAW_PRODUCTS array cleanly via a lightweight eval in isolated Function scope
const match = tsSource.match(/const RAW_PRODUCTS:\s*RawProductSeed\[\]\s*=\s*(\[[\s\S]*?\n\]);/);
if (!match) {
  throw new Error('Could not locate RAW_PRODUCTS in shared/data/catalog.ts');
}

const rawProducts = new Function(`return ${match[1]}`)();

const products = rawProducts.map((item, idx) => {
  const slug = item.sku.toLowerCase();
  const encodedPrompt = encodeURIComponent(item.imagePrompt);
  return {
    id: slug,
    sku: item.sku,
    name: item.name,
    category: item.category,
    retailPrice: item.retailPrice,
    dealerPrice: item.dealerPrice,
    minDealerQty: item.minDealerQty,
    stock: item.stock,
    rating: item.rating,
    reviewCount: item.reviewCount,
    description: item.description,
    highlights: item.highlights,
    specs: item.specs,
    imagePrompt: item.imagePrompt,
    imageUrl: `https://image.pollinations.ai/prompt/${encodedPrompt}?width=768&height=768&nologo=true&seed=${1000 + idx}`,
    isFeatured: Boolean(item.isFeatured),
    isActive: true,
    createdAt: '2026-12-01T05:30:00.000Z',
  };
});

fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2), 'utf8');
console.log(`Generated ${products.length} products in ${jsonPath}`);
