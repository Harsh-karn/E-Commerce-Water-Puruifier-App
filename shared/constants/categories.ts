import { ProductCategory, ServiceType } from '../types';

export const PRODUCT_CATEGORIES: {
  id: ProductCategory | 'all';
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'all',
    label: 'All Products',
    shortLabel: 'All',
    description: 'Complete water purification & service catalog',
  },
  {
    id: 'purifiers',
    label: 'Water Purifiers',
    shortLabel: 'Purifiers',
    description: 'RO + UV + UF + Alkaline smart purifiers',
  },
  {
    id: 'dispensers',
    label: 'Water Dispensers',
    shortLabel: 'Dispensers',
    description: 'Hot, cold & normal commercial dispensers',
  },
  {
    id: 'pumps',
    label: 'Booster Pumps',
    shortLabel: 'Pumps',
    description: 'High-pressure RO booster & diaphragm pumps',
  },
  {
    id: 'filters',
    label: 'Filter Cartridges',
    shortLabel: 'Filters',
    description: 'RO membranes, sediment, carbon & mineral cartridges',
  },
  {
    id: 'spares',
    label: 'Spares & Accessories',
    shortLabel: 'Spares',
    description: 'TDS meters, SMPS adapters, float valves & tubing',
  },
];

export const SERVICE_TYPES: {
  id: ServiceType;
  label: string;
  estimatedFee: number;
  eta: string;
}[] = [
  {
    id: 'installation',
    label: 'New Purifier Installation',
    estimatedFee: 499,
    eta: 'Within 24 hours',
  },
  {
    id: 'ro_service',
    label: 'Full RO Periodic Service & TDS Check',
    estimatedFee: 599,
    eta: 'Same / Next day',
  },
  {
    id: 'filter_change',
    label: 'Filter & Membrane Replacement',
    estimatedFee: 349,
    eta: 'Within 24 hours',
  },
  {
    id: 'repair',
    label: 'Leakage / Pump / Electrical Repair',
    estimatedFee: 299,
    eta: 'Priority 12 hours',
  },
];

export const REFERRAL_BONUS_AMOUNT = 500;
