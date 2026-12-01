/**
 * Service definitions, shoe categories, and pricing.
 * Central configuration — single source of truth for all customer offerings.
 *
 * The Shoe Care Station suspends both shoes on the horizontal mounting bar for
 * soft-brush cleaning, combined Disinfectant & Deodorizer sanitizing mist,
 * and an optional warm-air Dryer cycle.
 */

import { CleaningService, ServiceAddon, ShoeCategory, ShoeCategoryId } from '../types';

/** Uniform starting price shown on every footwear card (one cleaning service). */
export const SHOE_BASE_PRICE = 20;

/** The 3 footwear types shown instantly offline while the backend catalog loads. */
export const DEFAULT_SHOE_CATEGORIES: ShoeCategory[] = [
  {
    id: 'sports',
    name: 'Sports Footwear',
    description: 'Running shoes, basketball shoes, athletic trainers',
    badge: 'Active Mesh Care',
    icon: 'walk',
    imageKey: 'sports',
    materialCareNote: 'Soft-brush cleaning and sanitizing mist keep breathable athletic shoes fresh.',
  },
  {
    id: 'leather',
    name: 'Leather Footwear',
    description: 'Dress shoes, leather sneakers, school shoes',
    badge: 'Gentle Leather Care',
    icon: 'shield-checkmark',
    imageKey: 'leather',
    materialCareNote: 'Gentle soft bristles and low-moisture sanitizing mist clean leather without soaking.',
  },
  {
    id: 'non-leather',
    name: 'Non-Leather Footwear',
    description: 'Canvas, mesh, synthetic, suede, and casual shoes',
    badge: 'Everyday Fabric Care',
    icon: 'footsteps',
    imageKey: 'canvas',
    materialCareNote: 'Balanced soft-brush and sanitizing mist care tailored for fabric and synthetic shoes.',
  },
];

/** @deprecated kept for older imports — use DEFAULT_SHOE_CATEGORIES or fetchShoeTypes() */
export const SHOE_CATEGORIES = DEFAULT_SHOE_CATEGORIES;

export const CLEANING_SERVICES: CleaningService[] = [
  {
    id: 'brush',
    name: 'Brush Cleaning',
    description:
      'Motor-driven soft bristles gently scrub shoe uppers, sides, and laces to lift dust and surface dirt.',
    price: 20,
    durationMinutes: 2,
    features: [
      'Soft vertical rotary bristles',
      'Cleans uppers, sides, and laces',
      'Gentle on sports, leather, and fabric',
    ],
    icon: 'sparkles-outline',
    cycleMeta: 'Soft-bristle rotary brush',
    pump: 'brush',
  },
  {
    id: 'sanitizing',
    name: 'Sanitizing & Deodorizing',
    description:
      'Disinfectant and deodorizer combined in one fine-mist treatment to kill germs and remove odor.',
    price: 20,
    durationMinutes: 2,
    features: [
      'Disinfectant targets germs and bacteria',
      'Deodorizer clears sweat and stale odor',
      'Both treatments combined in one cycle',
    ],
    icon: 'shield-checkmark-outline',
    cycleMeta: 'Disinfectant & Deodorizer mist',
    pump: 'SD',
  },
];

export const DRYER_ADDON_ID = 'dryer';

export const SERVICE_ADDONS: ServiceAddon[] = [
  {
    id: DRYER_ADDON_ID,
    name: 'Dryer',
    description: 'Warm-air drying cycle using the DC fan and heating element, aimed into each shoe opening.',
    price: 20,
    icon: 'thermometer-outline',
    durationMinutes: 2,
  },
];

/** Currency symbol used throughout the app */
export const CURRENCY_SYMBOL = '₱';

/** Total = selected cleaning services (₱20 each) + selected add-ons (Dryer ₱20). */
export function calculateTotal(services: CleaningService[], addons: ServiceAddon[]): number {
  const servicesPrice = services.reduce((sum, service) => sum + service.price, 0);
  const addonsPrice = addons.reduce((sum, addon) => sum + addon.price, 0);
  return servicesPrice + addonsPrice;
}

/** Sum of the cleaning services only (what the backend calls basePrice). */
export function calculateServicesPrice(services: CleaningService[]): number {
  return services.reduce((sum, service) => sum + service.price, 0);
}

/** "Brush Cleaning", "Sanitizing & Deodorizing", or both joined with " + " */
export function describeServices(services: CleaningService[]): string {
  return services.length > 0 ? services.map((s) => s.name).join(' + ') : 'No cleaning selected';
}

/** Selected services in hardware order (Brush Cleaning runs before Sanitizing & Deodorizing). */
export function sortServicesForCycle(services: CleaningService[]): CleaningService[] {
  const order: Record<string, number> = { brush: 0, sanitizing: 1 };
  return [...services].sort((a, b) => (order[a.id] ?? 9) - (order[b.id] ?? 9));
}

/** Total treatment minutes: each selected stage runs in sequence, then the optional dryer. */
export function calculateCycleMinutes(services: CleaningService[], addons: ServiceAddon[]): number {
  const lanes = services.reduce((sum, s) => sum + s.durationMinutes, 0);
  const extras = addons.reduce((sum, a) => sum + (a.durationMinutes ?? 0), 0);
  return lanes + extras;
}

/** Short care note shown for the selected footwear type */
export function getCategoryCareHint(categoryId?: ShoeCategoryId): string {
  const match = DEFAULT_SHOE_CATEGORIES.find((c) => c.id === categoryId);
  return match
    ? `${match.name}: ${match.materialCareNote}`
    : 'Soft brushes and sanitizing mist treat both shoes while suspended inside the chamber.';
}
