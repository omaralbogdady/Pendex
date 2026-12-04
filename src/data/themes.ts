import {
  DarkThemeId,
  FontPresetId,
  LightThemeId,
  ThemeMode,
} from '../types/pen';

export interface ThemeTokens {
  canvas: string;
  card: string;
  elevated: string;
  inset: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentText: string;
  border: string;
}

export interface ColorThemePreset<T extends string = string> {
  id: T;
  name: string;
  subtitle: string;
  mode: ThemeMode;
  tokens: ThemeTokens;
}

export const LIGHT_THEMES: ColorThemePreset<LightThemeId>[] = [
  {
    id: 'moon-haze-light',
    name: 'Moon Haze',
    subtitle: 'Soft sand & slate',
    mode: 'light',
    tokens: {
      canvas: '#E2D8C7',
      card: '#ECE4D6',
      elevated: '#F4EFE5',
      inset: '#D9CEBC',
      textPrimary: '#232930',
      textSecondary: '#3A404E',
      textMuted: '#5F5C5A',
      accent: '#3A404E',
      accentText: '#E2D8C7',
      border: 'rgba(58, 64, 78, 0.16)',
    },
  },
  {
    id: 'washi-ivory',
    name: 'Washi Ivory',
    subtitle: 'Crisp studio paper',
    mode: 'light',
    tokens: {
      canvas: '#F3EFE7',
      card: '#FAF8F3',
      elevated: '#FFFFFF',
      inset: '#EAE3D6',
      textPrimary: '#1E232A',
      textSecondary: '#3C434F',
      textMuted: '#68645E',
      accent: '#232930',
      accentText: '#FAF8F3',
      border: 'rgba(35, 41, 48, 0.13)',
    },
  },
  {
    id: 'sage-linen',
    name: 'Sage Linen',
    subtitle: 'Muted botanical',
    mode: 'light',
    tokens: {
      canvas: '#DCE2DC',
      card: '#E7ECE7',
      elevated: '#F2F5F2',
      inset: '#CFD7CF',
      textPrimary: '#1D2822',
      textSecondary: '#33443A',
      textMuted: '#58675E',
      accent: '#2D4136',
      accentText: '#ECF2EE',
      border: 'rgba(29, 40, 34, 0.15)',
    },
  },
  {
    id: 'mist-slate',
    name: 'Mist Slate',
    subtitle: 'Cool drafting blue',
    mode: 'light',
    tokens: {
      canvas: '#DCE1E8',
      card: '#E7EBF0',
      elevated: '#F3F5F8',
      inset: '#CFD6E0',
      textPrimary: '#1D232E',
      textSecondary: '#353E4D',
      textMuted: '#596170',
      accent: '#333C4D',
      accentText: '#EFF2F6',
      border: 'rgba(29, 35, 46, 0.15)',
    },
  },
];

export const DARK_THEMES: ColorThemePreset<DarkThemeId>[] = [
  {
    id: 'moon-haze-dark',
    name: 'Moon Haze',
    subtitle: 'Navy charcoal & sand',
    mode: 'dark',
    tokens: {
      canvas: '#232930',
      card: '#2B313A',
      elevated: '#3A404E',
      inset: '#1D2228',
      textPrimary: '#E2D8C7',
      textSecondary: '#C8BFAE',
      textMuted: '#918D8B',
      accent: '#E2D8C7',
      accentText: '#232930',
      border: 'rgba(226, 216, 199, 0.13)',
    },
  },
  {
    id: 'obsidian-ink',
    name: 'Obsidian Ink',
    subtitle: 'Deep carbon studio',
    mode: 'dark',
    tokens: {
      canvas: '#15171B',
      card: '#1D2026',
      elevated: '#272B33',
      inset: '#101216',
      textPrimary: '#ECE8E0',
      textSecondary: '#C2BDB4',
      textMuted: '#88847D',
      accent: '#ECE8E0',
      accentText: '#15171B',
      border: 'rgba(236, 232, 224, 0.12)',
    },
  },
  {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    subtitle: 'Fountain blue-black',
    mode: 'dark',
    tokens: {
      canvas: '#182030',
      card: '#202A3D',
      elevated: '#2B374F',
      inset: '#121825',
      textPrimary: '#E5E1D8',
      textSecondary: '#BCC4D4',
      textMuted: '#8691A6',
      accent: '#DDE4F0',
      accentText: '#182030',
      border: 'rgba(221, 228, 240, 0.14)',
    },
  },
  {
    id: 'espresso-desk',
    name: 'Espresso Desk',
    subtitle: 'Warm dark walnut',
    mode: 'dark',
    tokens: {
      canvas: '#231D1A',
      card: '#2D2521',
      elevated: '#3B312C',
      inset: '#1A1513',
      textPrimary: '#EBE1D4',
      textSecondary: '#C9BDB0',
      textMuted: '#998C80',
      accent: '#EBE1D4',
      accentText: '#231D1A',
      border: 'rgba(235, 225, 212, 0.13)',
    },
  },
];

export interface FontPreset {
  id: FontPresetId;
  name: string;
  description: string;
  displayFamily: string;
  bodyFamily: string;
  sampleText: string;
}

export const FONT_PRESETS: FontPreset[] = [
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Fraunces serif & Jakarta Sans',
    displayFamily: "'Fraunces', Georgia, serif",
    bodyFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    sampleText: 'PenDex #001',
  },
  {
    id: 'allo',
    name: 'Allo',
    description: 'Variable rounded UI sans',
    displayFamily: "'Allo', 'Plus Jakarta Sans', sans-serif",
    bodyFamily: "'Allo', 'Plus Jakarta Sans', sans-serif",
    sampleText: 'PenDex #001',
  },
  {
    id: 'geometric',
    name: 'Modern Sans',
    description: 'Clean geometric Jakarta Sans',
    displayFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    bodyFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    sampleText: 'PenDex #001',
  },
  {
    id: 'notebook',
    name: 'Notebook',
    description: 'Classic Lora book serif',
    displayFamily: "'Lora', Georgia, serif",
    bodyFamily: "'Lora', Georgia, serif",
    sampleText: 'PenDex #001',
  },
];

export function resolveThemePreset(
  mode: ThemeMode,
  lightThemeId: LightThemeId,
  darkThemeId: DarkThemeId
): ColorThemePreset {
  if (mode === 'dark') {
    return (
      DARK_THEMES.find((t) => t.id === darkThemeId) ?? DARK_THEMES[0]
    );
  }
  return (
    LIGHT_THEMES.find((t) => t.id === lightThemeId) ?? LIGHT_THEMES[0]
  );
}
