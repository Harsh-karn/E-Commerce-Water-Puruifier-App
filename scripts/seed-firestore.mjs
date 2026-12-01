/**
 * Seeds all 55 products from shared/data/catalog.json into Cloud Firestore
 * using Firebase Admin SDK v13 modular imports.
 *
 * Usage:
 *   npm install --no-save firebase-admin
 *   npm run seed:catalog
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const jsonPath = path.join(rootDir, 'shared', 'data', 'catalog.json');

const products = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

const saPath =
  process.env.FIREBASE_SERVICE_ACCOUNT ||
  path.join(rootDir, 'firebase-service-account.json');

if (!fs.existsSync(saPath)) {
  console.error(`Service account JSON not found at ${saPath}`);
  console.error(
    'Download it from Firebase Console -> Project Settings -> Service Accounts -> Generate new private key.'
  );
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(saPath, 'utf8'));

if (getApps().length === 0) {
  initializeApp({
    credential: cert(serviceAccount),
  });
}

const db = getFirestore();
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

console.log(
  `Successfully seeded ${products.length} products to Firestore project "${serviceAccount.project_id}".`
);
