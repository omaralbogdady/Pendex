import { useEffect, useState } from 'react';
import { Bookmark, Check, ImageDown, Pencil, Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FONT_PRESETS, ThemeTokens } from '../data/themes';
import { FontPresetId, PenEntry, PricingTier } from '../types/pen';
import { exportPenStatsPng } from '../utils/exportPenStatsCard';
import { PenIllustration } from './PenIllustration';
import { PrecisionMeter } from './PrecisionMeter';

interface PenDetailCardProps {
  pen: PenEntry;
  direction: number;
  inLibrary: boolean;
  note: string;
  themeTokens: ThemeTokens;
  fontPreset: FontPresetId;
  onToggleLibrary: (penId: string) => void;
  onNoteChange: (penId: string, note: string) => void;
  onEditPen: (pen: PenEntry) => void;
  onDeleteCustomPen?: (penId: string) => void;
}

const DRY_TIME_LABELS: Record<number, string> = {
  1: 'Slow / Wet',
  2: 'Moderate-Slow',
  3: 'Balanced',
  4: 'Quick-Dry',
  5: 'Instant Dry',
};

const SMOOTHNESS_LABELS: Record<number, string> = {
  1: 'Distinct Tooth',
  2: 'Firm Feedback',
  3: 'Controlled',
  4: 'Fluid Glide',
  5: 'Ultra-Smooth Glide',
};

const GRIP_LABELS: Record<number, string> = {
  1: 'Minimal Bare',
  2: 'Bare / Firm',
  3: 'Balanced Contoured',
  4: 'Cushioned',
  5: 'Ergonomic Plush',
};

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

function getPricingLabel(tier: PricingTier): string {
  switch (tier) {
    case '$':
      return 'Budget';
    case '$$':
      return 'Everyday';
    case '$$$':
      return 'Premium';
  }
}

export function PenDetailCard({
  pen,
  direction,
  inLibrary,
  note,
  themeTokens,
  fontPreset,
  onToggleLibrary,
  onNoteChange,
  onEditPen,
  onDeleteCustomPen,
}: PenDetailCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [localNote, setLocalNote] = useState(note);
  const [saveFeedback, setSaveFeedback] = useState<'idle' | 'saving' | 'saved'>(
    'idle'
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [exportState, setExportState] = useState<
    'idle' | 'exporting' | 'exported'
  >('idle');
  const [burstKey, setBurstKey] = useState(0);

  // Sync local note buffer when switching pens
  useEffect(() => {
    setLocalNote(note);
    setSaveFeedback('idle');
    setConfirmDelete(false);
    setExportState('idle');
  }, [pen.id, note]);

  const handleLibraryClick = () => {
    if (!inLibrary) {
      setBurstKey((prev) => prev + 1);
    }
    onToggleLibrary(pen.id);
  };

  const handleExportStats = async () => {
    if (exportState === 'exporting') return;
    setExportState('exporting');
    try {
      const font =
        FONT_PRESETS.find((f) => f.id === fontPreset) ?? FONT_PRESETS[0];
      await exportPenStatsPng(pen, themeTokens, font.displayFamily);
      setExportState('exported');
      window.setTimeout(() => {
        setExportState((prev) => (prev === 'exported' ? 'idle' : prev));
      }, 2000);
    } catch {
      setExportState('idle');
    }
  };

  const handleNoteInput = (value: string) => {
    setLocalNote(value);
    setSaveFeedback('saving');
    onNoteChange(pen.id, value);
  };

  useEffect(() => {
    if (saveFeedback !== 'saving') return;
    const timer = window.setTimeout(() => {
      setSaveFeedback('saved');
    }, 220);
    return () => window.clearTimeout(timer);
  }, [saveFeedback, localNote]);

  useEffect(() => {
    if (saveFeedback !== 'saved') return;
    const timer = window.setTimeout(() => {
      setSaveFeedback('idle');
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [saveFeedback]);

  const springTransition = {
    type: 'spring' as const,
    stiffness: 500,
    damping: 22,
    mass: 0.6,
  };

  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.article
        key={pen.id}
        custom={direction}
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, x: direction >= 0 ? 18 : -18 }
        }
        animate={{ opacity: 1, x: 0 }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, x: direction >= 0 ? -18 : 18 }
        }
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--border-hairline)] p-5 sm:p-7 lg:p-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch">
          {/* Left Column: Specimen Stage, Ink Swatch & Compact Utility Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <PenIllustration pen={pen} />

            {/* Quiet Utility Bar below Specimen */}
            <div className="mt-4 pt-3.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  onClick={() => onEditPen(pen)}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                  transition={springTransition}
                  title="Edit pen stats and details"
                  className="h-8 px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[#747883] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#747883]"
                >
                  <Pencil className="w-3 h-3" aria-hidden="true" />
                  <span>Edit</span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={handleExportStats}
                  disabled={exportState === 'exporting'}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                  transition={springTransition}
                  title="Download a Pen Stats PNG summary card"
                  className="h-8 px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[#747883] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#747883]"
                >
                  {exportState === 'exported' ? (
                    <>
                      <Check className="w-3 h-3" aria-hidden="true" />
                      <span>Saved PNG</span>
                    </>
                  ) : (
                    <>
                      <ImageDown className="w-3 h-3" aria-hidden="true" />
                      <span>
                        {exportState === 'exporting'
                          ? 'Rendering...'
                          : 'Save PNG'}
                      </span>
                    </>
                  )}
                </motion.button>
              </div>

              {pen.isCustom && onDeleteCustomPen && (
                <div className="flex items-center gap-2">
                  {confirmDelete ? (
                    <div className="flex items-center gap-2 text-xs">
                      <motion.button
                        type="button"
                        onClick={() => onDeleteCustomPen(pen.id)}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                        className="text-red-700 dark:text-red-400 font-medium hover:underline cursor-pointer"
                      >
                        Confirm
                      </motion.button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <motion.button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                      transition={springTransition}
                      aria-label={`Delete custom pen ${pen.name}`}
                      className="h-8 px-2.5 rounded-xl text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Remove</span>
                    </motion.button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Editorial Header, Meters, Specs & Notes */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              {/* Single Unboxed Metadata Line */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)] mb-2">
                <span className="font-mono-num font-medium text-[var(--text-secondary)]">
                  {pen.catalogNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span>{pen.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{pen.inkType}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{pen.tipSize}</span>
                {pen.isCustom && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Custom</span>
                  </>
                )}
                {!pen.isCustom && pen.isEdited && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Edited</span>
                  </>
                )}
              </div>

              {/* Clean Title + Single Library Toggle Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] text-balance leading-tight">
                  {pen.name}
                </h1>

                <div className="relative shrink-0 self-start sm:self-auto">
                  {/* Celebratory radial spark burst on Add to Library */}
                  {!shouldReduceMotion && burstKey > 0 && (
                    <span
                      key={burstKey}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    >
                      {SPARK_ANGLES.map((angle) => {
                        const rad = (angle * Math.PI) / 180;
                        const dx = Math.cos(rad) * 26;
                        const dy = Math.sin(rad) * 20;
                        return (
                          <motion.span
                            key={angle}
                            initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.9 }}
                            animate={{ x: dx, y: dy, scale: 1, opacity: 0 }}
                            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute w-1.5 h-1.5 rounded-full bg-[#747883] dark:bg-[#E2D8C7]"
                          />
                        );
                      })}
                    </span>
                  )}

                  <motion.button
                    type="button"
                    onClick={handleLibraryClick}
                    aria-pressed={inLibrary}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                    transition={springTransition}
                    className={`h-9 px-4 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#747883] ${
                      inLibrary
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border border-transparent'
                        : 'bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[#747883]'
                    }`}
                  >
                    <motion.span
                      key={inLibrary ? 'saved' : 'unsaved'}
                      initial={
                        shouldReduceMotion ? undefined : { scale: 0.7, rotate: -12 }
                      }
                      animate={{ scale: 1, rotate: 0 }}
                      transition={springTransition}
                      className="inline-flex"
                    >
                      {inLibrary ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </motion.span>
                    <span>{inLibrary ? 'In Library' : 'Add to Library'}</span>
                  </motion.button>
                </div>
              </div>

              {/* Editorial Summary */}
              <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-2xl mb-5">
                {pen.summary}
              </p>

              {/* Pen-Tailored Precision Meters */}
              <div className="border-t border-[var(--border-hairline)] pt-4 space-y-1">
                <PrecisionMeter
                  label="Dry Time"
                  value={pen.ratings.dryTime}
                  lowLabel="Slow / Smear-Prone"
                  highLabel="Fast / Quick-Dry"
                  descriptor={DRY_TIME_LABELS[pen.ratings.dryTime] ?? 'Balanced'}
                />
                <PrecisionMeter
                  label="Smoothness"
                  value={pen.ratings.smoothness}
                  lowLabel="Feedback / Tooth"
                  highLabel="Ultra-Smooth Glide"
                  descriptor={
                    SMOOTHNESS_LABELS[pen.ratings.smoothness] ?? 'Controlled'
                  }
                />
                <PrecisionMeter
                  label="Grip Comfort"
                  value={pen.ratings.gripComfort}
                  lowLabel="Bare / Firm"
                  highLabel="Cushioned / Ergonomic"
                  descriptor={
                    GRIP_LABELS[pen.ratings.gripComfort] ?? 'Balanced'
                  }
                />
              </div>

              {/* Material & Pricing Specification Grid */}
              <dl className="mt-4 pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs text-[var(--text-muted)] mb-0.5">
                    Body Material
                  </dt>
                  <dd className="text-sm font-medium text-[var(--text-primary)]">
                    {pen.bodyMaterial}
                  </dd>
                  <dd className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {pen.bodyMaterialDetail}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[var(--text-muted)] mb-0.5">
                    Pricing Tier
                  </dt>
                  <dd className="text-sm font-medium text-[var(--text-primary)] flex items-baseline gap-2">
                    <span>{getPricingLabel(pen.pricingTier)}</span>
                    <span className="font-mono-num text-xs text-[var(--text-muted)]">
                      {pen.pricingTier}
                    </span>
                  </dd>
                  <dd className="font-mono-num text-xs text-[var(--text-secondary)] mt-0.5">
                    Approx. {pen.priceRange}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Personal Notes Section */}
            <div className="mt-5 pt-4 border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor={`notes-${pen.id}`}
                  className="text-xs font-medium text-[var(--text-secondary)]"
                >
                  Personal Notes
                </label>
                <span
                  aria-live="polite"
                  className="text-[11px] text-[var(--text-muted)] transition-opacity duration-200"
                >
                  {saveFeedback === 'saving'
                    ? 'Saving...'
                    : saveFeedback === 'saved'
                      ? 'Saved locally'
                      : localNote.trim().length > 0
                        ? 'Saved locally'
                        : ''}
                </span>
              </div>

              <textarea
                id={`notes-${pen.id}`}
                rows={2}
                value={localNote}
                onChange={(e) => handleNoteInput(e.target.value)}
                placeholder={`Write your impressions of the ${pen.name}—paper pairing, refill feel, or daily carry notes...`}
                className="w-full rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#747883] resize-y transition-colors"
              />
            </div>
          </div>
        </div>
      </motion.article>
    </AnimatePresence>
  );
}
