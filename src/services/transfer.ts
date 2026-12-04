import {
  PenEntry,
  PenOverride,
  PersistedUserState,
} from '../types/pen';

export interface PendexExportPayload {
  format: 'pendex-backup-v1';
  exportedAt: string;
  libraryIds: string[];
  customPens: PenEntry[];
  notesByPenId: Record<string, string>;
  penOverridesById: Record<string, PenOverride>;
}

const SHARE_PREFIX = 'PENDEX1:';

export function buildExportPayload(
  state: PersistedUserState
): PendexExportPayload {
  return {
    format: 'pendex-backup-v1',
    exportedAt: new Date().toISOString(),
    libraryIds: [...state.libraryIds],
    customPens: state.customPens.map((pen) => ({ ...pen })),
    notesByPenId: { ...state.notesByPenId },
    penOverridesById: { ...state.penOverridesById },
  };
}

export function downloadExportJson(state: PersistedUserState): void {
  const payload = buildExportPayload(state);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateSlug = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pendex-library-${dateSlug}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function encodeShareCode(state: PersistedUserState): string {
  const payload = buildExportPayload(state);
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `${SHARE_PREFIX}${btoa(binary)}`;
}

function decodeShareCode(code: string): string {
  const trimmed = code.trim();
  if (!trimmed.startsWith(SHARE_PREFIX)) {
    return trimmed;
  }
  const base64 = trimmed.slice(SHARE_PREFIX.length).trim();
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function parseImportData(rawInput: string): PendexExportPayload {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Paste a PenDex share code or upload a .json backup file.');
  }

  let parsed: unknown;
  try {
    const jsonString = trimmed.startsWith(SHARE_PREFIX)
      ? decodeShareCode(trimmed)
      : trimmed;
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error(
      'Could not read that backup. Make sure it is a valid PenDex JSON file or share code.'
    );
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid PenDex backup format.');
  }

  const obj = parsed as Partial<PendexExportPayload>;
  if (
    obj.format !== 'pendex-backup-v1' &&
    !Array.isArray(obj.libraryIds) &&
    !Array.isArray(obj.customPens)
  ) {
    throw new Error('This file does not look like a PenDex export.');
  }

  const libraryIds = Array.isArray(obj.libraryIds)
    ? obj.libraryIds.filter((id): id is string => typeof id === 'string')
    : [];

  const customPens = Array.isArray(obj.customPens)
    ? obj.customPens.filter(
        (p): p is PenEntry =>
          Boolean(p) &&
          typeof p === 'object' &&
          typeof p.id === 'string' &&
          typeof p.name === 'string' &&
          typeof p.brand === 'string' &&
          Boolean(p.ratings)
      )
    : [];

  const notesByPenId: Record<string, string> = {};
  if (obj.notesByPenId && typeof obj.notesByPenId === 'object') {
    for (const [k, v] of Object.entries(obj.notesByPenId)) {
      if (typeof v === 'string' && v.trim() !== '') {
        notesByPenId[k] = v;
      }
    }
  }

  const penOverridesById: Record<string, PenOverride> =
    obj.penOverridesById && typeof obj.penOverridesById === 'object'
      ? (obj.penOverridesById as Record<string, PenOverride>)
      : {};

  return {
    format: 'pendex-backup-v1',
    exportedAt:
      typeof obj.exportedAt === 'string'
        ? obj.exportedAt
        : new Date().toISOString(),
    libraryIds,
    customPens: customPens.map((p) => ({ ...p, isCustom: true })),
    notesByPenId,
    penOverridesById,
  };
}

export interface ImportSummary {
  addedFavorites: number;
  addedCustomPens: number;
  importedNotes: number;
}

export function mergeImportedData(
  current: PersistedUserState,
  imported: PendexExportPayload,
  mode: 'merge' | 'replace'
): { nextState: PersistedUserState; summary: ImportSummary } {
  if (mode === 'replace') {
    const nextState: PersistedUserState = {
      ...current,
      libraryIds: Array.from(new Set(imported.libraryIds)),
      customPens: imported.customPens,
      notesByPenId: { ...imported.notesByPenId },
      penOverridesById: { ...imported.penOverridesById },
    };
    return {
      nextState,
      summary: {
        addedFavorites: nextState.libraryIds.length,
        addedCustomPens: nextState.customPens.length,
        importedNotes: Object.keys(nextState.notesByPenId).length,
      },
    };
  }

  // Merge mode: add missing favorites, custom pens, notes, and overrides without losing local data
  const existingLibSet = new Set(current.libraryIds);
  const newFavs = imported.libraryIds.filter((id) => !existingLibSet.has(id));
  const mergedLibraryIds = [...current.libraryIds, ...newFavs];

  const existingCustomIds = new Set(current.customPens.map((p) => p.id));
  const newCustomPens = imported.customPens.filter(
    (p) => !existingCustomIds.has(p.id)
  );
  const mergedCustomPens = [...current.customPens, ...newCustomPens];

  const mergedNotes = { ...current.notesByPenId };
  let importedNotesCount = 0;
  for (const [penId, note] of Object.entries(imported.notesByPenId)) {
    if (!mergedNotes[penId] || mergedNotes[penId].trim() === '') {
      mergedNotes[penId] = note;
      importedNotesCount += 1;
    }
  }

  const mergedOverrides = {
    ...imported.penOverridesById,
    ...current.penOverridesById,
  };

  return {
    nextState: {
      ...current,
      libraryIds: mergedLibraryIds,
      customPens: mergedCustomPens,
      notesByPenId: mergedNotes,
      penOverridesById: mergedOverrides,
    },
    summary: {
      addedFavorites: newFavs.length,
      addedCustomPens: newCustomPens.length,
      importedNotes: importedNotesCount,
    },
  };
}
