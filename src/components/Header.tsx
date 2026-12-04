import { useState } from 'react';
import { Dices, Plus, Settings } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { CatalogFilter } from '../types/pen';

interface HeaderProps {
  activeFilter: CatalogFilter;
  onFilterChange: (filter: CatalogFilter) => void;
  totalCount: number;
  libraryCount: number;
  onOpenSettings: () => void;
  onOpenAddModal: () => void;
  onRandomize: () => void;
}

export function Header({
  activeFilter,
  onFilterChange,
  totalCount,
  libraryCount,
  onOpenSettings,
  onOpenAddModal,
  onRandomize,
}: HeaderProps) {
  const shouldReduceMotion = useReducedMotion();
  const [diceRollCount, setDiceRollCount] = useState(0);

  const springTransition = {
    type: 'spring' as const,
    stiffness: 500,
    damping: 22,
    mass: 0.6,
  };

  const handleRandomClick = () => {
    setDiceRollCount((c) => c + 1);
    onRandomize();
  };

  return (
    <header className="w-full border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]/90 backdrop-blur-xs sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <motion.a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onFilterChange('all');
          }}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          transition={springTransition}
          className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#747883] rounded-lg"
        >
          PenDex
        </motion.a>

        {/* Zone 2: Animated Squircle Segmented Library Toggle */}
        <nav
          aria-label="Catalog view"
          className="flex items-center p-1 rounded-2xl bg-[var(--surface-inset)] border border-[var(--border-hairline)]"
        >
          {[
            {
              id: 'all' as CatalogFilter,
              label: 'All Pens',
              shortLabel: 'All',
              count: totalCount,
            },
            {
              id: 'library' as CatalogFilter,
              label: 'My Library',
              shortLabel: 'Library',
              count: libraryCount,
            },
          ].map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                onClick={() => onFilterChange(tab.id)}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                transition={springTransition}
                className={`relative px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#747883] ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="catalog-tab-indicator"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[var(--surface-elevated)] shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="font-mono-num text-[11px] opacity-75 ml-1">
                    ({tab.count})
                  </span>
                </span>
              </motion.button>
            );
          })}
        </nav>

        {/* Zone 3: Actions (Randomize + Add Pen + Settings) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            type="button"
            onClick={handleRandomClick}
            title="Jump to a random pen"
            aria-label="Randomize pen"
            whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.91 }}
            transition={springTransition}
            className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-elevated)] text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#747883]"
          >
            <motion.span
              key={diceRollCount}
              initial={
                shouldReduceMotion || diceRollCount === 0
                  ? undefined
                  : { rotate: -180, scale: 0.7 }
              }
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
              className="inline-flex"
            >
              <Dices className="w-4 h-4" aria-hidden="true" />
            </motion.span>
            <span className="hidden md:inline">Randomize</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenAddModal}
            aria-label="Log a new pen"
            whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
            transition={springTransition}
            className="h-9 sm:h-10 px-2.5 sm:px-4 rounded-xl text-xs sm:text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-text)] hover:opacity-95 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#747883]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Add Pen</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenSettings}
            whileHover={
              shouldReduceMotion ? undefined : { scale: 1.08, rotate: 35 }
            }
            whileTap={
              shouldReduceMotion ? undefined : { scale: 0.9, rotate: -20 }
            }
            transition={springTransition}
            aria-label="Open appearance and sync settings"
            title="Settings (Themes, Fonts & Backup)"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-elevated)] text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#747883]"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
