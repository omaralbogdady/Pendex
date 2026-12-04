import { motion, useReducedMotion } from 'motion/react';

interface PrecisionMeterProps {
  label: string;
  value: number; // 1 to 5
  lowLabel: string;
  highLabel: string;
  descriptor: string;
}

export function PrecisionMeter({
  label,
  value,
  lowLabel,
  highLabel,
  descriptor,
}: PrecisionMeterProps) {
  const shouldReduceMotion = useReducedMotion();
  const clamped = Math.max(1, Math.min(5, Math.round(value)));

  return (
    <div className="group py-2.5">
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <span className="text-sm font-medium text-[var(--text-primary)]">
          {label}
        </span>
        <div className="flex items-baseline gap-2 text-xs">
          <span className="text-[var(--text-secondary)] font-medium">
            {descriptor}
          </span>
          <span className="font-mono-num text-[var(--text-muted)]">
            {clamped}/5
          </span>
        </div>
      </div>

      {/* 5-segment pill precision gauge */}
      <div
        className="grid grid-cols-5 gap-2"
        role="meter"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={clamped}
        aria-valuetext={`${clamped} out of 5, ${descriptor}`}
      >
        {[1, 2, 3, 4, 5].map((segment) => {
          const isFilled = segment <= clamped;
          return (
            <motion.div
              key={segment}
              whileHover={
                shouldReduceMotion || !isFilled
                  ? undefined
                  : { scale: 1.08 }
              }
              transition={{ type: 'spring', stiffness: 500, damping: 22 }}
              className="relative h-3 rounded-full overflow-hidden bg-[var(--surface-inset)] border border-[var(--border-hairline)]"
            >
              {isFilled && (
                <motion.div
                  initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.28,
                    delay: (segment - 1) * 0.045,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ transformOrigin: 'left center' }}
                  className="absolute inset-0 rounded-full bg-[var(--accent-primary)]"
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Scale pole labels */}
      <div className="flex items-center justify-between mt-1.5 text-[11px] text-[var(--text-muted)]">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}
