import { useCallback, useEffect, useMemo, useState } from 'react';
import { AddPenModal } from './components/AddPenModal';
import { CatalogControls } from './components/CatalogControls';
import { Header } from './components/Header';
import { PenDetailCard } from './components/PenDetailCard';
import { SettingsModal } from './components/SettingsModal';
import { STARTER_PENS } from './data/starterPens';
import { resolveThemePreset } from './data/themes';
import {
  applyVisualAppearance,
  catalogStorage,
  formatCatalogNumber,
} from './services/storage';
import {
  ImportSummary,
  mergeImportedData,
  PendexExportPayload,
} from './services/transfer';
import {
  CatalogFilter,
  DarkThemeId,
  FontPresetId,
  LightThemeId,
  NewCustomPenInput,
  PenEntry,
  PersistedUserState,
  ThemeMode,
} from './types/pen';

export default function App() {
  const [persisted, setPersisted] = useState<PersistedUserState>(() => {
    const loaded = catalogStorage.loadState();
    applyVisualAppearance(loaded);
    return loaded;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPenId, setSelectedPenId] = useState<string | null>(
    () => persisted.lastSelectedPenId ?? STARTER_PENS[0]?.id ?? null
  );
  const [direction, setDirection] = useState<number>(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingPen, setEditingPen] = useState<PenEntry | null>(null);

  const activeThemePreset = useMemo(
    () =>
      resolveThemePreset(
        persisted.theme,
        persisted.lightThemeId,
        persisted.darkThemeId
      ),
    [persisted.theme, persisted.lightThemeId, persisted.darkThemeId]
  );

  // Combine starter catalog (with user overrides) and user custom pens
  const allPens = useMemo<PenEntry[]>(() => {
    const mergedStarters = STARTER_PENS.map((pen) => {
      const override = persisted.penOverridesById[pen.id];
      if (!override) return pen;
      return {
        ...pen,
        ...override,
        ratings: override.ratings ?? pen.ratings,
        visual: override.visual ?? pen.visual,
        isEdited: true,
      };
    });

    const normalizedCustom = persisted.customPens.map((pen, idx) => ({
      ...pen,
      catalogNumber: formatCatalogNumber(STARTER_PENS.length + idx),
    }));
    return [...mergedStarters, ...normalizedCustom];
  }, [persisted.customPens, persisted.penOverridesById]);

  const librarySet = useMemo(
    () => new Set(persisted.libraryIds),
    [persisted.libraryIds]
  );

  // Filter by All Pens vs My Library, then by search query
  const visiblePens = useMemo(() => {
    const base =
      persisted.activeFilter === 'library'
        ? allPens.filter((pen) => librarySet.has(pen.id))
        : allPens;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;

    return base.filter(
      (pen) =>
        pen.name.toLowerCase().includes(q) ||
        pen.brand.toLowerCase().includes(q) ||
        pen.inkType.toLowerCase().includes(q) ||
        pen.catalogNumber.toLowerCase().includes(q) ||
        pen.tipSize.toLowerCase().includes(q) ||
        pen.inkColorName.toLowerCase().includes(q)
    );
  }, [allPens, librarySet, persisted.activeFilter, searchQuery]);

  // Resolve current pen within visible list
  const currentIndex = useMemo(() => {
    if (visiblePens.length === 0) return -1;
    const idx = visiblePens.findIndex((p) => p.id === selectedPenId);
    return idx >= 0 ? idx : 0;
  }, [visiblePens, selectedPenId]);

  const currentPen =
    currentIndex >= 0 ? visiblePens[currentIndex] : null;

  // Keep selectedPenId synced cleanly with persisted lastSelectedPenId
  useEffect(() => {
    if (currentPen && currentPen.id !== persisted.lastSelectedPenId) {
      catalogStorage.updatePartial({ lastSelectedPenId: currentPen.id });
    }
  }, [currentPen, persisted.lastSelectedPenId]);

  // Apply theme, palette, font preset, and Allo roundness to document element
  useEffect(() => {
    applyVisualAppearance(persisted);
  }, [
    persisted.theme,
    persisted.lightThemeId,
    persisted.darkThemeId,
    persisted.fontPreset,
    persisted.alloRoundness,
  ]);

  const handleChangeMode = useCallback((mode: ThemeMode) => {
    setPersisted(() => catalogStorage.updatePartial({ theme: mode }));
  }, []);

  const handleChangeLightTheme = useCallback((lightThemeId: LightThemeId) => {
    setPersisted(() =>
      catalogStorage.updatePartial({ lightThemeId, theme: 'light' })
    );
  }, []);

  const handleChangeDarkTheme = useCallback((darkThemeId: DarkThemeId) => {
    setPersisted(() =>
      catalogStorage.updatePartial({ darkThemeId, theme: 'dark' })
    );
  }, []);

  const handleChangeFont = useCallback((fontPreset: FontPresetId) => {
    setPersisted(() => catalogStorage.updatePartial({ fontPreset }));
  }, []);

  const handleChangeAlloRoundness = useCallback((alloRoundness: number) => {
    setPersisted(() => catalogStorage.updatePartial({ alloRoundness }));
  }, []);

  const handleFilterChange = useCallback((filter: CatalogFilter) => {
    setSearchQuery('');
    setDirection(1);
    setPersisted(() => catalogStorage.updatePartial({ activeFilter: filter }));
  }, []);

  const handleSelectPen = useCallback(
    (penId: string) => {
      const targetIdx = visiblePens.findIndex((p) => p.id === penId);
      if (targetIdx >= 0 && currentIndex >= 0) {
        setDirection(targetIdx >= currentIndex ? 1 : -1);
      } else {
        setDirection(1);
      }
      setSelectedPenId(penId);
    },
    [visiblePens, currentIndex]
  );

  const handlePrevious = useCallback(() => {
    if (visiblePens.length <= 1 || currentIndex < 0) return;
    setDirection(-1);
    const prevIdx =
      (currentIndex - 1 + visiblePens.length) % visiblePens.length;
    setSelectedPenId(visiblePens[prevIdx].id);
  }, [visiblePens, currentIndex]);

  const handleNext = useCallback(() => {
    if (visiblePens.length <= 1 || currentIndex < 0) return;
    setDirection(1);
    const nextIdx = (currentIndex + 1) % visiblePens.length;
    setSelectedPenId(visiblePens[nextIdx].id);
  }, [visiblePens, currentIndex]);

  const handleRandomize = useCallback(() => {
    const pool = visiblePens.length > 1 ? visiblePens : allPens;
    if (pool.length === 0) return;

    if (visiblePens.length <= 1 && allPens.length > 1) {
      setSearchQuery('');
      setPersisted(() => catalogStorage.updatePartial({ activeFilter: 'all' }));
    }

    const candidates =
      pool.length > 1 && currentPen
        ? pool.filter((p) => p.id !== currentPen.id)
        : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (!chosen) return;

    const chosenIdx = pool.findIndex((p) => p.id === chosen.id);
    setDirection(chosenIdx >= currentIndex ? 1 : -1);
    setSelectedPenId(chosen.id);
  }, [visiblePens, allPens, currentPen, currentIndex]);

  // Global keyboard arrow navigation (disabled when typing in fields or when modal is open)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAddModalOpen || isSettingsOpen || editingPen) return;
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      if (
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevious();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAddModalOpen, isSettingsOpen, editingPen, handlePrevious, handleNext]);

  const handleToggleLibrary = useCallback((penId: string) => {
    setPersisted((prev) => {
      const exists = prev.libraryIds.includes(penId);
      const nextIds = exists
        ? prev.libraryIds.filter((id) => id !== penId)
        : [...prev.libraryIds, penId];
      return catalogStorage.updatePartial({ libraryIds: nextIds });
    });
  }, []);

  const handleNoteChange = useCallback((penId: string, noteText: string) => {
    setPersisted((prev) => {
      const nextNotes = { ...prev.notesByPenId };
      if (noteText === '') {
        delete nextNotes[penId];
      } else {
        nextNotes[penId] = noteText;
      }
      return catalogStorage.updatePartial({ notesByPenId: nextNotes });
    });
  }, []);

  const handleCreateCustomPen = useCallback(
    (input: NewCustomPenInput) => {
      const nextIndex = allPens.length;
      const id = `custom-${Date.now()}`;
      const newEntry: PenEntry = {
        id,
        catalogNumber: formatCatalogNumber(nextIndex),
        name: input.name,
        brand: input.brand,
        inkType: input.inkType,
        tipSize: input.tipSize,
        inkColorName: input.inkColorName,
        inkColorHex: input.inkColorHex,
        summary: input.summary,
        ratings: input.ratings,
        bodyMaterial: input.bodyMaterial,
        bodyMaterialDetail: input.bodyMaterialDetail,
        pricingTier: input.pricingTier,
        priceRange: input.priceRange,
        visual: {
          silhouette: input.silhouette,
          barrelColor: input.barrelColor,
          gripColor: '#232930',
          accentColor: '#C5CBD3',
        },
        isCustom: true,
      };

      setPersisted((prev) => {
        const nextCustom = [...prev.customPens, newEntry];
        const nextLibrary =
          input.addToLibrary && !prev.libraryIds.includes(id)
            ? [...prev.libraryIds, id]
            : prev.libraryIds;

        return catalogStorage.updatePartial({
          customPens: nextCustom,
          libraryIds: nextLibrary,
          activeFilter:
            prev.activeFilter === 'library' && !input.addToLibrary
              ? 'all'
              : prev.activeFilter,
          lastSelectedPenId: id,
        });
      });

      setSearchQuery('');
      setDirection(1);
      setSelectedPenId(id);
    },
    [allPens.length]
  );

  const handleSavePenEdit = useCallback(
    (penId: string, input: NewCustomPenInput) => {
      setPersisted((prev) => {
        const isCustom = prev.customPens.some((p) => p.id === penId);
        if (isCustom) {
          const nextCustom = prev.customPens.map((p) => {
            if (p.id !== penId) return p;
            return {
              ...p,
              name: input.name,
              brand: input.brand,
              inkType: input.inkType,
              tipSize: input.tipSize,
              inkColorName: input.inkColorName,
              inkColorHex: input.inkColorHex,
              summary: input.summary,
              ratings: input.ratings,
              bodyMaterial: input.bodyMaterial,
              bodyMaterialDetail: input.bodyMaterialDetail,
              pricingTier: input.pricingTier,
              priceRange: input.priceRange,
              visual: {
                ...p.visual,
                silhouette: input.silhouette,
                barrelColor: input.barrelColor,
              },
            };
          });
          return catalogStorage.updatePartial({ customPens: nextCustom });
        }

        const starter = STARTER_PENS.find((p) => p.id === penId);
        const nextOverrides = {
          ...prev.penOverridesById,
          [penId]: {
            name: input.name,
            brand: input.brand,
            inkType: input.inkType,
            tipSize: input.tipSize,
            inkColorName: input.inkColorName,
            inkColorHex: input.inkColorHex,
            summary: input.summary,
            ratings: input.ratings,
            bodyMaterial: input.bodyMaterial,
            bodyMaterialDetail: input.bodyMaterialDetail,
            pricingTier: input.pricingTier,
            priceRange: input.priceRange,
            visual: {
              ...(starter?.visual ?? {
                gripColor: '#232930',
                accentColor: '#C5CBD3',
              }),
              silhouette: input.silhouette,
              barrelColor: input.barrelColor,
            },
          },
        };
        return catalogStorage.updatePartial({
          penOverridesById: nextOverrides,
        });
      });
    },
    []
  );

  const handleResetStarterPen = useCallback((penId: string) => {
    setPersisted((prev) => {
      if (!prev.penOverridesById[penId]) return prev;
      const nextOverrides = { ...prev.penOverridesById };
      delete nextOverrides[penId];
      return catalogStorage.updatePartial({ penOverridesById: nextOverrides });
    });
  }, []);

  const handleDeleteCustomPen = useCallback((penId: string) => {
    setPersisted((prev) => {
      const filteredCustom = prev.customPens.filter((p) => p.id !== penId);
      const reindexedCustom = filteredCustom.map((pen, idx) => ({
        ...pen,
        catalogNumber: formatCatalogNumber(STARTER_PENS.length + idx),
      }));
      const nextLibrary = prev.libraryIds.filter((id) => id !== penId);
      const nextNotes = { ...prev.notesByPenId };
      delete nextNotes[penId];

      return catalogStorage.updatePartial({
        customPens: reindexedCustom,
        libraryIds: nextLibrary,
        notesByPenId: nextNotes,
        lastSelectedPenId: STARTER_PENS[0]?.id ?? null,
      });
    });
    setDirection(-1);
    setSelectedPenId(STARTER_PENS[0]?.id ?? null);
  }, []);

  const handleImportPayload = useCallback(
    (
      payload: PendexExportPayload,
      mode: 'merge' | 'replace'
    ): ImportSummary => {
      const { nextState, summary } = mergeImportedData(
        persisted,
        payload,
        mode
      );
      catalogStorage.saveState(nextState);
      setPersisted(nextState);
      if (summary.addedCustomPens > 0 && payload.customPens[0]) {
        setSelectedPenId(payload.customPens[0].id);
      }
      return summary;
    },
    [persisted]
  );

  const nextCatalogNumber = formatCatalogNumber(allPens.length);
  const libraryCountInCatalog = useMemo(
    () => allPens.filter((p) => librarySet.has(p.id)).length,
    [allPens, librarySet]
  );

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--text-primary)] relative selection:bg-[#747883]/30"
    >
      {/* Subtle film-grain overlay */}
      <div className="film-grain-overlay" aria-hidden="true" />

      <Header
        activeFilter={persisted.activeFilter}
        onFilterChange={handleFilterChange}
        totalCount={allPens.length}
        libraryCount={libraryCountInCatalog}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onRandomize={handleRandomize}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <CatalogControls
          pens={visiblePens}
          currentPen={currentPen}
          currentIndex={currentIndex}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectPen={handleSelectPen}
          onPrevious={handlePrevious}
          onNext={handleNext}
          libraryIds={librarySet}
        />

        {currentPen ? (
          <PenDetailCard
            pen={currentPen}
            direction={direction}
            inLibrary={librarySet.has(currentPen.id)}
            note={persisted.notesByPenId[currentPen.id] ?? ''}
            themeTokens={activeThemePreset.tokens}
            fontPreset={persisted.fontPreset}
            onToggleLibrary={handleToggleLibrary}
            onNoteChange={handleNoteChange}
            onEditPen={(pen) => setEditingPen(pen)}
            onDeleteCustomPen={handleDeleteCustomPen}
          />
        ) : (
          <div className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--border-hairline)] p-10 sm:p-14 text-center">
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] mb-2">
              {persisted.activeFilter === 'library' && !searchQuery
                ? 'Your library is empty'
                : 'No matching pens found'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6">
              {persisted.activeFilter === 'library' && !searchQuery
                ? 'Browse the full catalog and save pens you own or want to keep notes on.'
                : 'Try adjusting your search filter or switch back to the full catalog.'}
            </p>
            <div className="flex items-center justify-center gap-3">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="h-10 px-4 rounded-xl text-sm font-medium bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[#747883] cursor-pointer"
                >
                  Clear filter
                </button>
              )}
              {persisted.activeFilter === 'library' && (
                <button
                  type="button"
                  onClick={() => handleFilterChange('all')}
                  className="h-10 px-4 rounded-xl text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-text)] cursor-pointer"
                >
                  Browse All Pens
                </button>
              )}
            </div>
          </div>
        )}

        {/* Quiet keyboard hint on desktop */}
        <div className="hidden sm:flex items-center justify-between mt-4 px-1 text-xs text-[var(--text-muted)]">
          <span>
            Use Left / Right arrow keys to step through entries
          </span>
          <span>Notes &amp; library sync automatically in browser storage</span>
        </div>
      </main>

      <AddPenModal
        isOpen={isAddModalOpen || Boolean(editingPen)}
        nextCatalogNumber={nextCatalogNumber}
        editingPen={editingPen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingPen(null);
        }}
        onCreatePen={handleCreateCustomPen}
        onSaveEdit={handleSavePenEdit}
        onResetStarterPen={handleResetStarterPen}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        persisted={persisted}
        onClose={() => setIsSettingsOpen(false)}
        onChangeMode={handleChangeMode}
        onChangeLightTheme={handleChangeLightTheme}
        onChangeDarkTheme={handleChangeDarkTheme}
        onChangeFont={handleChangeFont}
        onChangeAlloRoundness={handleChangeAlloRoundness}
        onImportPayload={handleImportPayload}
      />
    </div>
  );
}
