import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PenEntry } from '../types/pen';

interface CatalogControlsProps {
  pens: PenEntry[];
  currentPen: PenEntry | null;
  currentIndex: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectPen: (penId: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  libraryIds: Set<string>;
}

export function CatalogControls({
  pens,
  currentPen,
  currentIndex,
  searchQuery,
  onSearchChange,
  onSelectPen,
  onPrevious,
  onNext,
  libraryIds,
}: CatalogControlsProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isJumpOpen, setIsJumpOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsJumpOpen(false);
      }
    }
    if (isJumpOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isJumpOpen]);

  const hasMultiple = pens.length > 1;
  const formattedPosition =
    pens.length > 0
      ? `${String(currentIndex + 1).padStart(2, '0')} / ${String(pens.length).padStart(2, '0')}`
      : '00 / 00';

  const springTransition = {
    type: 'spring' as const,
    stiffness: 500,
    damping: 22,
    mass: 0.6,
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
      {/* Left: Search + Quick-Jump Dropdown */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0" ref={dropdownRef}>
        {/* Search Filter Input */}
        <div className="relative flex-1 sm:max-w-[260px]">
          <Search
            className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by name, brand, #..."
            aria-label="Filter pens by name, brand, ink type, or catalog number"
            className="w-full h-10 pl-9 pr-8 rounded-xl text-sm bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#747883] transition-colors"
          />
          {searchQuery && (
            <motion.button
              type="button"
              onClick={() => onSearchChange('')}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.15 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
              aria-label="Clear search filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.button>
          )}
        </div>

        {/* Quick-Jump Index Selector */}
        <div className="relative">
          <motion.button
            type="button"
            onClick={() => setIsJumpOpen((prev) => !prev)}
            disabled={pens.length === 0}
            aria-expanded={isJumpOpen}
            aria-haspopup="listbox"
            whileHover={
              shouldReduceMotion || pens.length === 0
                ? undefined
                : { scale: 1.04 }
            }
            whileTap={
              shouldReduceMotion || pens.length === 0
                ? undefined
                : { scale: 0.94 }
            }
            transition={springTransition}
            className="h-10 px-3 sm:px-3.5 rounded-xl text-xs sm:text-sm font-medium bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] disabled:opacity-50 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#747883]"
          >
            <span className="font-mono-num text-[var(--text-muted)]">
              {currentPen ? currentPen.catalogNumber : '#---'}
            </span>
            <span className="hidden md:inline max-w-[140px] truncate">
              {currentPen ? currentPen.name : 'Index'}
            </span>
            <span className="md:hidden">Index</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-150 ${
                isJumpOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </motion.button>

          <AnimatePresence>
            {isJumpOpen && pens.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                role="listbox"
                aria-label="Quick-jump pen index"
                className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 sm:w-80 max-h-80 overflow-y-auto custom-scrollbar rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] shadow-lg z-40 p-1.5"
              >
                {pens.map((pen) => {
                  const isActive = currentPen?.id === pen.id;
                  const inLib = libraryIds.has(pen.id);
                  return (
                    <motion.button
                      key={pen.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      whileHover={shouldReduceMotion ? undefined : { x: 3 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                      transition={{ duration: 0.12 }}
                      onClick={() => {
                        onSelectPen(pen.id);
                        setIsJumpOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--surface-inset)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-card)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-[var(--border-hairline)]"
                          style={{ backgroundColor: pen.inkColorHex }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                            <span className="font-mono-num text-[var(--text-muted)] mr-1.5">
                              {pen.catalogNumber}
                            </span>
                            {pen.name}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {pen.brand} · {pen.tipSize}
                          </div>
                        </div>
                      </div>
                      {inLib && (
                        <span className="text-[10px] font-mono-num text-[var(--text-muted)] shrink-0">
                          Saved
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Previous / Next Stepper & Counter */}
      <div className="flex items-center justify-between sm:justify-end gap-2">
        <span className="font-mono-num text-xs text-[var(--text-muted)] mr-1 whitespace-nowrap">
          {formattedPosition}
        </span>

        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            onClick={onPrevious}
            disabled={!hasMultiple}
            aria-label="Previous pen"
            whileHover={
              shouldReduceMotion || !hasMultiple ? undefined : { scale: 1.06 }
            }
            whileTap={
              shouldReduceMotion || !hasMultiple ? undefined : { scale: 0.91 }
            }
            transition={springTransition}
            className="h-10 px-3.5 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 text-xs sm:text-sm font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-[#747883]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Prev</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onNext}
            disabled={!hasMultiple}
            aria-label="Next pen"
            whileHover={
              shouldReduceMotion || !hasMultiple ? undefined : { scale: 1.06 }
            }
            whileTap={
              shouldReduceMotion || !hasMultiple ? undefined : { scale: 0.91 }
            }
            transition={springTransition}
            className="h-10 px-3.5 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 text-xs sm:text-sm font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-[#747883]"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
