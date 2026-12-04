import {
  DARK_THEMES,
  FONT_PRESETS,
  LIGHT_THEMES,
  resolveThemePreset,
} from '../data/themes';
import {
  CatalogFilter,
  DarkThemeId,
  FontPresetId,
  LightThemeId,
  PenEntry,
  PersistedUserState,
  ThemeMode,
} from '../types/pen';

const STORAGE_KEY = 'pendex.catalog.v1';

const DEFAULT_STATE: PersistedUserState = {
  libraryIds: ['uni-jetstream-standard', 'lamy-safari', 'muji-cap-gel'],
  notesByPenId: {},
  customPens: [],
  penOverridesById: {},
  theme: 'light',
  lightThemeId: 'moon-haze-light',
  darkThemeId: 'moon-haze-dark',
  fontPreset: 'editorial',
  alloRoundness: 65,
  activeFilter: 'all',
  lastSelectedPenId: null,
};

function getInitialSystemTheme(): ThemeMode {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return 'light';
}

export interface CatalogStorageAdapter {
  loadState(): PersistedUserState;
  saveState(state: PersistedUserState): void;
  updatePartial(patch: Partial<PersistedUserState>): PersistedUserState;
}

class LocalStorageCatalogAdapter implements CatalogStorageAdapter {
  loadState(): PersistedUserState {
    if (typeof window === 'undefined') {
      return DEFAULT_STATE;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded: PersistedUserState = {
          ...DEFAULT_STATE,
          theme: getInitialSystemTheme(),
        };
        this.saveState(seeded);
        return seeded;
      }

      const parsed = JSON.parse(raw) as Partial<PersistedUserState>;

      const validLight = LIGHT_THEMES.some((t) => t.id === parsed.lightThemeId)
        ? (parsed.lightThemeId as LightThemeId)
        : DEFAULT_STATE.lightThemeId;

      const validDark = DARK_THEMES.some((t) => t.id === parsed.darkThemeId)
        ? (parsed.darkThemeId as DarkThemeId)
        : DEFAULT_STATE.darkThemeId;

      const validFont = FONT_PRESETS.some((f) => f.id === parsed.fontPreset)
        ? (parsed.fontPreset as FontPresetId)
        : DEFAULT_STATE.fontPreset;

      const roundness =
        typeof parsed.alloRoundness === 'number' &&
        parsed.alloRoundness >= 0 &&
        parsed.alloRoundness <= 100
          ? parsed.alloRoundness
          : DEFAULT_STATE.alloRoundness;

      return {
        libraryIds: Array.isArray(parsed.libraryIds)
          ? parsed.libraryIds.filter((id): id is string => typeof id === 'string')
          : DEFAULT_STATE.libraryIds,
        notesByPenId:
          parsed.notesByPenId && typeof parsed.notesByPenId === 'object'
            ? parsed.notesByPenId
            : {},
        customPens: Array.isArray(parsed.customPens)
          ? (parsed.customPens as PenEntry[])
          : [],
        penOverridesById:
          parsed.penOverridesById && typeof parsed.penOverridesById === 'object'
            ? parsed.penOverridesById
            : {},
        theme:
          parsed.theme === 'dark' || parsed.theme === 'light'
            ? parsed.theme
            : getInitialSystemTheme(),
        lightThemeId: validLight,
        darkThemeId: validDark,
        fontPreset: validFont,
        alloRoundness: roundness,
        activeFilter:
          parsed.activeFilter === 'library' || parsed.activeFilter === 'all'
            ? parsed.activeFilter
            : 'all',
        lastSelectedPenId:
          typeof parsed.lastSelectedPenId === 'string'
            ? parsed.lastSelectedPenId
            : null,
      };
    } catch {
      return {
        ...DEFAULT_STATE,
        theme: getInitialSystemTheme(),
      };
    }
  }

  saveState(state: PersistedUserState): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/private-mode storage errors gracefully
    }
  }

  updatePartial(patch: Partial<PersistedUserState>): PersistedUserState {
    const current = this.loadState();
    const next: PersistedUserState = {
      ...current,
      ...patch,
    };
    this.saveState(next);
    return next;
  }
}

export const catalogStorage: CatalogStorageAdapter =
  new LocalStorageCatalogAdapter();

export function formatCatalogNumber(index: number): string {
  return `#${String(index + 1).padStart(3, '0')}`;
}

export function applyVisualAppearance(state: {
  theme: ThemeMode;
  lightThemeId: LightThemeId;
  darkThemeId: DarkThemeId;
  fontPreset: FontPresetId;
  alloRoundness: number;
}): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (state.theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const preset = resolveThemePreset(
    state.theme,
    state.lightThemeId,
    state.darkThemeId
  );
  const { tokens } = preset;

  root.style.setProperty('--surface-canvas', tokens.canvas);
  root.style.setProperty('--surface-card', tokens.card);
  root.style.setProperty('--surface-elevated', tokens.elevated);
  root.style.setProperty('--surface-inset', tokens.inset);
  root.style.setProperty('--text-primary', tokens.textPrimary);
  root.style.setProperty('--text-secondary', tokens.textSecondary);
  root.style.setProperty('--text-muted', tokens.textMuted);
  root.style.setProperty('--accent-primary', tokens.accent);
  root.style.setProperty('--accent-text', tokens.accentText);
  root.style.setProperty('--border-hairline', tokens.border);

  const font =
    FONT_PRESETS.find((f) => f.id === state.fontPreset) ?? FONT_PRESETS[0];
  root.style.setProperty('--font-display', font.displayFamily);
  root.style.setProperty('--font-sans', font.bodyFamily);
  root.style.setProperty('--allo-roundness', String(state.alloRoundness));
  root.setAttribute('data-font-preset', font.id);
}

export type { CatalogFilter, ThemeMode };
