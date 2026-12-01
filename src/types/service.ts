/**
 * Cleaning service and shoe category type definitions.
 * Central source of truth for all service-related data structures.
 */

/**
 * Shoe type id. The 3 default categories are 'sports' | 'leather' | 'non-leather',
 * and the Web Admin can add more, so any string is allowed.
 */
export type ShoeCategoryId = string;

/** A shoe category definition */
export interface ShoeCategory {
  id: ShoeCategoryId;
  name: string;
  description: string;
  badge: string;
  icon: string;
  materialCareNote: string;
  /** Remote URL, /shoes/... path on the web server, or data URI set in the Web Admin */
  imageUrl?: string;
  /** Bundled image key (sports | leather | canvas | mesh | synthetic) */
  imageKey?: string;
}

/** The two main cleaning programs: soft-brush cleaning and combined sanitizing (disinfectant + deodorizer) */
export type ServiceTier = 'brush' | 'sanitizing';

/** A cleaning service option */
export interface CleaningService {
  id: ServiceTier;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  features: string[];
  icon: string;
  /** Short hardware/treatment subtitle shown on the order summary */
  cycleMeta: string;
  /** Hardware lane indicator */
  pump: 'S' | 'D' | 'SD' | 'brush';
  suitableCategories?: ShoeCategoryId[];
  careNote?: string;
}

/** An optional add-on to a cleaning service */
export interface ServiceAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
  durationMinutes?: number;
}
