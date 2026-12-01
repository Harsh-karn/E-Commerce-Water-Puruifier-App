/**
 * Seeds all 55 products from shared/data/catalog.json into Cloud Firestore
 * using Firebase Admin SDK (service account) OR Firestore REST API with an ID token.
 *
 * Usage (recommended with Service Account JSON):
 *   FIREBASE_SERVICE_ACCOUNT=./firebase-service-account.json node scripts/seed-firestore.mjs
 *
 * Or with Admin SDK inside admin/node_modules:
 *   npm --prefix admin install
 *   FIREBASE_SERVICE_ACCOUNT=./firebase-service-account.json node scripts/seed-firestore.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const jsonPath = path.join(rootDir, 'shared', 'data', 'catalog.json');

const products = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

const saPath = process.env.FIREBASE_SERVICE_ACCOUNT || path.join(rootDir, 'firebase-service-account.json');
if (!fs.existsSync(saPath)) {
  console.error(`Service account JSON not found at ${saPath}`);
  console.error('Download it from Firebase Console -> Project Settings -> Service Accounts -> Generate new private key.');
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(saPath, 'utf8'));

// Dynamically import firebase-admin from admin/node_modules if installed
let admin;
try {
  admin = (await import('../admin/node_modules/firebase-admin/lib/index.js')).default;
} catch {
  admin = (await import('firebase-admin')).default;
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();
const batchSize = 400;

for (let i = 0; i < products.length; i += batchSize) {
  const chunk = products.slice(i, i + batchSize);
  const batch = db.batch();
  for (const product of chunk) {
    const { imagePrompt, ...docData } = product;
    const ref = db.collection('products').doc(product.id);
    batch.set(ref, docData, { merge: true });
  }
  await batch.commit();
  console.log(`Committed products ${i + 1}..${i + chunk.length}`);
}

console.log(`Successfully seeded ${products.length} products to Firestore project "${serviceAccount.project_id}".`);
