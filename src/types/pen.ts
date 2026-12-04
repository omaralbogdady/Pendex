export type InkType =
  | 'Hybrid Ballpoint'
  | 'Gel'
  | 'Oil-Based Ballpoint'
  | 'Rollerball'
  | 'Fountain';

export type BodyMaterialCategory =
  | 'Plastic'
  | 'Resin'
  | 'Aluminum / Metal'
  | 'Rubberized';

export type PricingTier = '$' | '$$' | '$$$';

export type PenSilhouette =
  | 'retractable-clip'
  | 'capped-minimal'
  | 'hexagonal-classic'
  | 'metal-architectural'
  | 'fountain-nib';

export type ThemeMode = 'light' | 'dark';

export type LightThemeId =
  | 'moon-haze-light'
  | 'washi-ivory'
  | 'sage-linen'
  | 'mist-slate';

export type DarkThemeId =
  | 'moon-haze-dark'
  | 'obsidian-ink'
  | 'midnight-indigo'
  | 'espresso-desk';

export type FontPresetId = 'editorial' | 'allo' | 'geometric' | 'notebook';

export type CatalogFilter = 'all' | 'library';

export interface PenVisualConfig {
  silhouette: PenSilhouette;
  barrelColor: string;
  gripColor: string;
  accentColor: string;
  isTranslucent?: boolean;
}

export interface PenRatings {
  dryTime: number; // 1 (Slow / Smear-Prone) to 5 (Fast / Quick-Dry)
  smoothness: number; // 1 (Feedback / Tooth) to 5 (Ultra-Smooth Glide)
  gripComfort: number; // 1 (Bare / Firm) to 5 (Cushioned / Ergonomic)
}

export interface PenEntry {
  id: string;
  catalogNumber: string; // e.g. "#001"
  name: string;
  brand: string;
  inkType: InkType;
  tipSize: string; // e.g. "0.5mm", "Fine Nib"
  inkColorName: string;
  inkColorHex: string;
  summary: string;
  ratings: PenRatings;
  bodyMaterial: BodyMaterialCategory;
  bodyMaterialDetail: string;
  pricingTier: PricingTier;
  priceRange: string;
  visual: PenVisualConfig;
  isCustom?: boolean;
  isEdited?: boolean;
}

export interface PenOverride {
  name?: string;
  brand?: string;
  inkType?: InkType;
  tipSize?: string;
  inkColorName?: string;
  inkColorHex?: string;
  summary?: string;
  ratings?: PenRatings;
  bodyMaterial?: BodyMaterialCategory;
  bodyMaterialDetail?: string;
  pricingTier?: PricingTier;
  priceRange?: string;
  visual?: PenVisualConfig;
}

export interface PersistedUserState {
  libraryIds: string[];
  notesByPenId: Record<string, string>;
  customPens: PenEntry[];
  penOverridesById: Record<string, PenOverride>;
  theme: ThemeMode;
  lightThemeId: LightThemeId;
  darkThemeId: DarkThemeId;
  fontPreset: FontPresetId;
  alloRoundness: number; // 0 to 100 for Allo ROND variable axis
  activeFilter: CatalogFilter;
  lastSelectedPenId: string | null;
}

export interface NewCustomPenInput {
  name: string;
  brand: string;
  inkType: InkType;
  tipSize: string;
  inkColorName: string;
  inkColorHex: string;
  summary: string;
  ratings: PenRatings;
  bodyMaterial: BodyMaterialCategory;
  bodyMaterialDetail: string;
  pricingTier: PricingTier;
  priceRange: string;
  silhouette: PenSilhouette;
  barrelColor: string;
  addToLibrary: boolean;
}
