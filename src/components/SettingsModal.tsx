import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Moon,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DARK_THEMES, FONT_PRESETS, LIGHT_THEMES } from '../data/themes';
import {
  downloadExportJson,
  encodeShareCode,
  ImportSummary,
  parseImportData,
  PendexExportPayload,
} from '../services/transfer';
import {
  DarkThemeId,
  FontPresetId,
  LightThemeId,
  PersistedUserState,
  ThemeMode,
} from '../types/pen';

interface SettingsModalProps {
  isOpen: boolean;
  persisted: PersistedUserState;
  onClose: () => void;
  onChangeMode: (mode: ThemeMode) => void;
  onChangeLightTheme: (id: LightThemeId) => void;
  onChangeDarkTheme: (id: DarkThemeId) => void;
  onChangeFont: (font: FontPresetId) => void;
  onChangeAlloRoundness: (value: number) => void;
  onImportPayload: (
    payload: PendexExportPayload,
    mode: 'merge' | 'replace'
  ) => ImportSummary;
}

export function SettingsModal({
  isOpen,
  persisted,
  onClose,
  onChangeMode,
  onChangeLightTheme,
  onChangeDarkTheme,
  onChangeFont,
  onChangeAlloRoundness,
  onImportPayload,
}: SettingsModalProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setImportStatus(null);
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const activeThemeList =
    persisted.theme === 'dark' ? DARK_THEMES : LIGHT_THEMES;
  const activeThemeId =
    persisted.theme === 'dark'
      ? persisted.darkThemeId
      : persisted.lightThemeId;

  const handleCopyShareCode = async () => {
    try {
      const code = encodeShareCode(persisted);
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setImportStatus({
        type: 'error',
        message: 'Clipboard access was blocked. Use Download (.json) instead.',
      });
    }
  };

  const runImport = (rawText: string) => {
    try {
      const payload = parseImportData(rawText);
      const summary = onImportPayload(payload, importMode);
      setImportText('');
      if (importMode === 'replace') {
        setImportStatus({
          type: 'success',
          message: `Replaced library with ${summary.addedFavorites} saved pens, ${summary.addedCustomPens} custom pens, and ${summary.importedNotes} notes.`,
        });
      } else {
        setImportStatus({
          type: 'success',
          message: `Merged ${summary.addedFavorites} new favorites, ${summary.addedCustomPens} custom pens, and ${summary.importedNotes} notes.`,
        });
      }
    } catch (err) {
      setImportStatus({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to import backup.',
      });
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        runImport(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const spring = {
    type: 'spring' as const,
    stiffness: 480,
    damping: 22,
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#181C22]/60 backdrop-blur-[2px]"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto custom-scrollbar rounded-[28px] bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-2xl p-5 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
              <div>
                <h2
                  id="settings-title"
                  className="font-display text-2xl font-semibold text-[var(--text-primary)]"
                >
                  Preferences
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Customize appearance, typography, and cross-device backups
                </p>
              </div>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                transition={spring}
                aria-label="Close settings"
                className="w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>

            <div className="mt-5 space-y-6">
              {/* 1. Light / Dark Mode + Color Themes */}
              <section>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-xs font-medium text-[var(--text-secondary)]">
                    Color Theme
                  </h3>

                  {/* Light / Dark Segmented Toggle */}
                  <div className="flex items-center p-1 rounded-xl bg-[var(--surface-inset)] border border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => onChangeMode('light')}
                      className={`px-3 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        persisted.theme === 'light'
                          ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Light</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeMode('dark')}
                      className={`px-3 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        persisted.theme === 'dark'
                          ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Dark</span>
                    </button>
                  </div>
                </div>

                {/* 4 Theme Presets for Active Mode */}
                <div className="grid grid-cols-2 gap-2.5">
                  {activeThemeList.map((preset) => {
                    const isSelected = preset.id === activeThemeId;
                    return (
                      <motion.button
                        key={preset.id}
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        transition={spring}
                        onClick={() => {
                          if (persisted.theme === 'dark') {
                            onChangeDarkTheme(preset.id as DarkThemeId);
                          } else {
                            onChangeLightTheme(preset.id as LightThemeId);
                          }
                        }}
                        className={`text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-[var(--surface-elevated)] border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]'
                            : 'bg-[var(--surface-elevated)]/60 border-[var(--border-hairline)] hover:border-[var(--text-muted)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {preset.name}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {preset.subtitle}
                          </div>
                        </div>

                        {/* Palette Preview Swatches */}
                        <div className="flex items-center -space-x-1 shrink-0">
                          <span
                            className="w-4 h-4 rounded-full border border-black/15 dark:border-white/15"
                            style={{ backgroundColor: preset.tokens.canvas }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/15 dark:border-white/15"
                            style={{ backgroundColor: preset.tokens.accent }}
                          />
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>

              {/* 2. Typography & Allo Variable Roundness */}
              <section className="pt-5 border-t border-[var(--border-hairline)]">
                <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-3">
                  Typography
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  {FONT_PRESETS.map((font) => {
                    const isSelected = persisted.fontPreset === font.id;
                    return (
                      <motion.button
                        key={font.id}
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        transition={spring}
                        onClick={() => onChangeFont(font.id)}
                        className={`text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--surface-elevated)] border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]'
                            : 'bg-[var(--surface-elevated)]/60 border-[var(--border-hairline)] hover:border-[var(--text-muted)]'
                        }`}
                      >
                        <div
                          className="text-base font-semibold text-[var(--text-primary)] leading-tight mb-1"
                          style={{
                            fontFamily: font.displayFamily,
                            fontVariationSettings:
                              font.id === 'allo'
                                ? `"ROND" ${persisted.alloRoundness}`
                                : undefined,
                          }}
                        >
                          {font.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {font.description}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Allo Variable Roundness Slider */}
                <AnimatePresence initial={false}>
                  {persisted.fontPreset === 'allo' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 p-3.5 rounded-2xl bg-[var(--surface-inset)] border border-[var(--border-hairline)]">
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="font-medium text-[var(--text-primary)]">
                            Allo Corner Roundness
                          </span>
                          <span className="font-mono-num text-[var(--text-muted)]">
                            {persisted.alloRoundness} / 100
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={persisted.alloRoundness}
                          onChange={(e) =>
                            onChangeAlloRoundness(Number(e.target.value))
                          }
                          aria-label="Allo font roundness"
                          className="w-full accent-[var(--accent-primary)] cursor-pointer"
                        />
                        <div className="flex justify-between text-[11px] text-[var(--text-muted)] mt-1">
                          <span>Crisp (0)</span>
                          <span>Soft &amp; Friendly (100)</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* 3. Export & Import Collection */}
              <section className="pt-5 border-t border-[var(--border-hairline)]">
                <div className="mb-3">
                  <h3 className="text-xs font-medium text-[var(--text-secondary)]">
                    Share &amp; Sync Collection
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Export your saved library, custom pens, and personal notes
                    to move across devices or share with a friend—no account
                    needed.
                  </p>
                </div>

                {/* Export Controls */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <motion.button
                    type="button"
                    onClick={() => downloadExportJson(persisted)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    transition={spring}
                    className="h-9 px-3.5 rounded-xl text-xs font-medium bg-[var(--accent-primary)] text-[var(--accent-text)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download Backup (.json)</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={handleCopyShareCode}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    transition={spring}
                    className="h-9 px-3.5 rounded-xl text-xs font-medium bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--text-muted)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Share Code Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Share Code</span>
                      </>
                    )}
                  </motion.button>
                </div>

                {/* Import Controls */}
                <div className="p-3.5 rounded-2xl bg-[var(--surface-inset)] border border-[var(--border-hairline)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      Import from another device
                    </span>

                    <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-hairline)]">
                      <button
                        type="button"
                        onClick={() => setImportMode('merge')}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer ${
                          importMode === 'merge'
                            ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-2xs'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        Merge
                      </button>
                      <button
                        type="button"
                        onClick={() => setImportMode('replace')}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer ${
                          importMode === 'replace'
                            ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-2xs'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        Replace
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={importText}
                    onChange={(e) => {
                      setImportText(e.target.value);
                      if (importStatus) setImportStatus(null);
                    }}
                    placeholder="Paste a PENDEX1:... share code or JSON backup here..."
                    className="w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono-num text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] resize-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <motion.button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.95 }}
                        transition={spring}
                        className="h-8 px-3 rounded-xl text-xs font-medium bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--text-muted)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Upload .json File</span>
                      </motion.button>
                    </div>

                    <motion.button
                      type="button"
                      disabled={!importText.trim()}
                      onClick={() => runImport(importText)}
                      whileHover={
                        importText.trim() ? { scale: 1.03 } : undefined
                      }
                      whileTap={
                        importText.trim() ? { scale: 0.95 } : undefined
                      }
                      transition={spring}
                      className="h-8 px-3.5 rounded-xl text-xs font-medium bg-[var(--accent-primary)] text-[var(--accent-text)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Import Code
                    </motion.button>
                  </div>

                  {importStatus && (
                    <p
                      role="status"
                      className={`text-xs font-medium ${
                        importStatus.type === 'error'
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {importStatus.message}
                    </p>
                  )}
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
