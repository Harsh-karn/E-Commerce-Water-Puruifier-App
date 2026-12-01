import { Product, ProductCategory, ServiceType } from '../types/models';
import catalogRaw from '../data/catalog.json';

export const PRODUCT_CATEGORIES: {
  id: ProductCategory | 'all';
  label: string;
  shortLabel: string;
  icon: string;
}[] = [
  { id: 'all', label: 'All Products', shortLabel: 'All', icon: 'apps-outline' },
  { id: 'purifiers', label: 'Water Purifiers', shortLabel: 'Purifiers', icon: 'water-outline' },
  { id: 'dispensers', label: 'Dispensers', shortLabel: 'Dispensers', icon: 'cube-outline' },
  { id: 'pumps', label: 'Booster Pumps', shortLabel: 'Pumps', icon: 'speedometer-outline' },
  { id: 'filters', label: 'Filters & Membranes', shortLabel: 'Filters', icon: 'layers-outline' },
  { id: 'spares', label: 'Spares & Kits', shortLabel: 'Spares', icon: 'construct-outline' },
];

export const SERVICE_TYPES: {
  id: ServiceType;
  label: string;
  estimatedFee: number;
  eta: string;
  icon: string;
}[] = [
  { id: 'installation', label: 'New Purifier Installation', estimatedFee: 499, eta: 'Within 24 hrs', icon: 'build-outline' },
  { id: 'ro_service', label: 'Full RO Service & TDS Check', estimatedFee: 599, eta: 'Same / Next day', icon: 'water-outline' },
  { id: 'filter_change', label: 'Filter & Membrane Replacement', estimatedFee: 349, eta: 'Within 24 hrs', icon: 'refresh-circle-outline' },
  { id: 'repair', label: 'Leakage / Pump Repair', estimatedFee: 299, eta: 'Priority 12 hrs', icon: 'flash-outline' },
];

export const REFERRAL_BONUS_AMOUNT = 500;

export const LOCAL_CATALOG: Product[] = (catalogRaw as Product[]).map((p) => ({
  ...p,
  isActive: p.isActive ?? true,
}));
