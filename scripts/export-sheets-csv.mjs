/**
 * Exports shared/data/catalog.json to automation/sheets-template.csv
 * for the n8n Google Sheets daily Instagram + WhatsApp automation queue.
 *
 * Run: node scripts/export-sheets-csv.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const jsonPath = path.join(rootDir, 'shared', 'data', 'catalog.json');
const csvPath = path.join(rootDir, 'automation', 'sheets-template.csv');

const products = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

const escapeCsv = (val) => {
  const str = String(val ?? '');
  return `"${str.replace(/"/g, '""')}"`;
};

const headers = [
  'sku',
  'name',
  'category',
  'retail_price',
  'dealer_price',
  'highlights',
  'image_prompt',
  'image_url',
  'posted',
  'posted_at',
  'ig_post_id',
];

const rows = [headers.join(',')];
for (const p of products) {
  rows.push(
    [
      p.sku,
      p.name,
      p.category,
      p.retailPrice,
      p.dealerPrice,
      (p.highlights || []).join(' | '),
      p.imagePrompt,
      p.imageUrl,
      'FALSE',
      '',
      '',
    ]
      .map(escapeCsv)
      .join(',')
  );
}

fs.mkdirSync(path.dirname(csvPath), { recursive: true });
fs.writeFileSync(csvPath, rows.join('\n'), 'utf8');
console.log(`Exported ${products.length} products to ${csvPath}`);
