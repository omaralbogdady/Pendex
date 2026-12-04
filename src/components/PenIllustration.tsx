import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PenEntry } from '../types/pen';

interface PenIllustrationProps {
  pen: PenEntry;
}

function getStrokeWidthFromTip(tipSize: string, inkType: string): number {
  const lower = tipSize.toLowerCase();
  if (lower.includes('0.28') || lower.includes('0.3')) return 1.2;
  if (lower.includes('0.38')) return 1.5;
  if (lower.includes('0.45') || lower.includes('0.4')) return 1.8;
  if (lower.includes('0.5') || lower.includes('extra fine')) return 2.1;
  if (lower.includes('0.7') || lower.includes('fine')) return 2.9;
  if (lower.includes('0.8')) return 3.3;
  if (lower.includes('1.0') || lower.includes('medium')) return 3.8;
  if (lower.includes('broad') || lower.includes('1.2')) return 4.6;
  return inkType === 'Fountain' ? 3.0 : 2.3;
}

export function PenIllustration({ pen }: PenIllustrationProps) {
  const shouldReduceMotion = useReducedMotion();
  const [strokeReplayKey, setStrokeReplayKey] = useState(0);
  const { visual, inkColorHex, tipSize, inkType, inkColorName } = pen;
  const strokeWidth = getStrokeWidthFromTip(tipSize, inkType);
  const isFountain = visual.silhouette === 'fountain-nib';
  const isHex = visual.silhouette === 'hexagonal-classic';
  const isCapped = visual.silhouette === 'capped-minimal';
  const isMetal = visual.silhouette === 'metal-architectural';

  const replayStroke = () => {
    setStrokeReplayKey((k) => k + 1);
  };

  return (
    <div className="flex flex-col justify-between h-full">
      {/* Clean Studio Specimen Stage (no redundant corner text clutter) */}
      <motion.button
        type="button"
        onClick={replayStroke}
        title="Click to test ink stroke"
        aria-label={`${pen.name} illustration. Click to replay ink stroke preview.`}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.015 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className="group relative flex-1 min-h-[240px] lg:min-h-[300px] w-full rounded-2xl bg-[var(--surface-inset)] border border-[var(--border-hairline)] overflow-hidden flex items-center justify-center p-6 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#747883]"
      >
        {/* Architectural alignment crosshairs */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-25 dark:opacity-20 transition-opacity duration-200 group-hover:opacity-40"
        >
          <line
            x1="50%"
            y1="14"
            x2="50%"
            y2="calc(100% - 14px)"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="3 4"
            className="text-[#747883]"
          />
          <line
            x1="16"
            y1="50%"
            x2="calc(100% - 16px)"
            y2="50%"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="3 4"
            className="text-[#747883]"
          />
          <circle
            cx="50%"
            cy="50%"
            r="92"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            className="text-[#918D8B]/40"
          />
        </svg>

        {/* Bespoke Scaled SVG Pen Drawing */}
        <motion.div
          key={pen.id}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, rotate: -1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.04, rotate: -1.2 }}
          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          className="relative z-10 w-full max-w-[380px] flex items-center justify-center py-6"
        >
          <svg
            viewBox="0 0 420 110"
            className="w-full h-auto drop-shadow-[0_12px_18px_rgba(35,41,48,0.16)] dark:drop-shadow-[0_14px_22px_rgba(0,0,0,0.45)]"
            role="img"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`barrel-${pen.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={visual.barrelColor} stopOpacity="0.92" />
                <stop offset="32%" stopColor={visual.barrelColor} stopOpacity="1" />
                <stop offset="68%" stopColor={visual.barrelColor} stopOpacity="0.88" />
                <stop offset="100%" stopColor="#12151A" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id={`sheen-${pen.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
                <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
              </linearGradient>
              <linearGradient id={`metal-${pen.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F0EDE6" />
                <stop offset="40%" stopColor={visual.accentColor} />
                <stop offset="100%" stopColor="#5D626D" />
              </linearGradient>
            </defs>

            {isFountain ? (
              <g>
                <rect
                  x="38"
                  y="42"
                  width="18"
                  height="26"
                  rx="3"
                  fill={visual.gripColor}
                />
                <path
                  d="M54 40 L248 39 L248 71 L54 70 Z"
                  fill={`url(#barrel-${pen.id})`}
                />
                <path
                  d="M54 40 L248 39 L248 48 L54 48 Z"
                  fill={`url(#sheen-${pen.id})`}
                />
                <rect
                  x="212"
                  y="49"
                  width="16"
                  height="12"
                  rx="2"
                  fill={inkColorHex}
                  opacity="0.82"
                />
                <rect
                  x="248"
                  y="38"
                  width="7"
                  height="34"
                  rx="1"
                  fill={`url(#metal-${pen.id})`}
                />
                <path
                  d="M255 41 L312 43 L312 67 L255 69 Z"
                  fill={visual.gripColor}
                />
                <rect
                  x="312"
                  y="44"
                  width="6"
                  height="22"
                  fill={`url(#metal-${pen.id})`}
                />
                <path
                  d="M318 46 L354 51 L374 55 L354 59 L318 64 Z"
                  fill={`url(#metal-${pen.id})`}
                />
                <line
                  x1="340"
                  y1="55"
                  x2="374"
                  y2="55"
                  stroke="#232930"
                  strokeWidth="1.1"
                />
                <circle cx="338" cy="55" r="1.9" fill="#232930" />
                <path
                  d="M58 39 L154 39 L158 34 L148 33 L58 35 Z"
                  fill={`url(#metal-${pen.id})`}
                />
              </g>
            ) : isHex ? (
              <g>
                <path
                  d="M36 45 L48 43 L48 67 L36 65 Z"
                  fill={visual.accentColor}
                />
                <rect
                  x="48"
                  y="43"
                  width="268"
                  height="24"
                  rx="2"
                  fill={visual.barrelColor}
                  fillOpacity={visual.isTranslucent ? 0.55 : 0.95}
                  stroke="#747883"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
                <rect
                  x="62"
                  y="52"
                  width="195"
                  height="6"
                  rx="2"
                  fill={inkColorHex}
                  opacity="0.88"
                />
                <line
                  x1="48"
                  y1="50"
                  x2="316"
                  y2="50"
                  stroke="#FFFFFF"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                <line
                  x1="48"
                  y1="60"
                  x2="316"
                  y2="60"
                  stroke="#000000"
                  strokeOpacity="0.12"
                  strokeWidth="1"
                />
                <path
                  d="M316 43 L358 52 L358 58 L316 67 Z"
                  fill={visual.barrelColor}
                  fillOpacity="0.7"
                />
                <path
                  d="M358 52 L374 54.5 L374 55.5 L358 58 Z"
                  fill="#C8A96A"
                />
                <circle cx="375" cy="55" r="1.4" fill={inkColorHex} />
              </g>
            ) : isCapped ? (
              <g>
                <rect
                  x="46"
                  y="41"
                  width="10"
                  height="28"
                  rx="3"
                  fill={visual.accentColor}
                />
                <rect
                  x="54"
                  y="41"
                  width="246"
                  height="28"
                  rx="2"
                  fill={`url(#barrel-${pen.id})`}
                  fillOpacity={visual.isTranslucent ? 0.72 : 1}
                />
                {visual.isTranslucent && (
                  <rect
                    x="74"
                    y="51"
                    width="180"
                    height="8"
                    rx="3"
                    fill={inkColorHex}
                    opacity="0.75"
                  />
                )}
                <rect
                  x="246"
                  y="40.5"
                  width="64"
                  height="29"
                  rx="2"
                  fill={visual.gripColor}
                  fillOpacity={visual.isTranslucent ? 0.8 : 1}
                />
                <rect
                  x="310"
                  y="42"
                  width="6"
                  height="26"
                  fill={`url(#metal-${pen.id})`}
                />
                <path
                  d="M316 42 L356 51.5 L356 58.5 L316 68 Z"
                  fill={`url(#metal-${pen.id})`}
                />
                <rect x="356" y="53.6" width="16" height="2.8" fill="#8C939E" />
                <circle cx="373" cy="55" r="1.5" fill={inkColorHex} />
              </g>
            ) : (
              <g>
                <rect
                  x="28"
                  y="47"
                  width="20"
                  height="16"
                  rx="3"
                  fill={`url(#metal-${pen.id})`}
                />
                <rect
                  x="46"
                  y="42"
                  width="14"
                  height="26"
                  rx="2"
                  fill={visual.gripColor}
                />
                <rect
                  x="60"
                  y="40"
                  width="174"
                  height="30"
                  rx="2"
                  fill={`url(#barrel-${pen.id})`}
                  fillOpacity={visual.isTranslucent ? 0.78 : 1}
                />
                {visual.isTranslucent && (
                  <rect
                    x="78"
                    y="51"
                    width="142"
                    height="8"
                    rx="3"
                    fill={inkColorHex}
                    opacity="0.78"
                  />
                )}
                <rect
                  x="60"
                  y="40"
                  width="174"
                  height="9"
                  fill={`url(#sheen-${pen.id})`}
                />
                <rect
                  x="234"
                  y="39.5"
                  width={isMetal ? 8 : 5}
                  height="31"
                  fill={`url(#metal-${pen.id})`}
                />
                <rect
                  x={isMetal ? 242 : 239}
                  y="40"
                  width="74"
                  height="30"
                  rx="2"
                  fill={visual.gripColor}
                />
                {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                  <line
                    key={idx}
                    x1={(isMetal ? 250 : 248) + idx * 9}
                    y1="42"
                    x2={(isMetal ? 250 : 248) + idx * 9}
                    y2="68"
                    stroke={isMetal ? '#D5DCE4' : '#000000'}
                    strokeOpacity={isMetal ? 0.25 : 0.28}
                    strokeWidth="1.5"
                  />
                ))}
                <path
                  d="M313 40 L356 51.5 L356 58.5 L313 70 Z"
                  fill={`url(#metal-${pen.id})`}
                />
                <rect x="356" y="53.4" width="15" height="3.2" fill="#9AA1AC" />
                <circle cx="372" cy="55" r="1.7" fill={inkColorHex} />
                <path
                  d="M54 39 L150 39 L155 34 L144 33 L54 35 Z"
                  fill={`url(#metal-${pen.id})`}
                />
              </g>
            )}
          </svg>
        </motion.div>
      </motion.button>

      {/* Ink Swatch & Interactive Live Stroke Preview (no duplicate tip label) */}
      <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <motion.span
            whileHover={shouldReduceMotion ? undefined : { scale: 1.12, rotate: 4 }}
            transition={{ type: 'spring', stiffness: 450, damping: 20 }}
            className="w-9 h-9 rounded-xl border border-[var(--border-hairline)] shrink-0 shadow-xs"
            style={{ backgroundColor: inkColorHex }}
            title={`Ink color: ${inkColorName}`}
          />
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--text-muted)] leading-tight">
              Ink Swatch
            </div>
            <div className="text-sm font-medium text-[var(--text-primary)] truncate">
              {inkColorName}
            </div>
          </div>
        </div>

        {/* Clickable calibrated ink stroke test */}
        <motion.button
          type="button"
          onClick={replayStroke}
          title="Replay ink stroke"
          aria-label="Replay ink stroke line width preview"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 500, damping: 22 }}
          className="w-32 sm:w-40 h-9 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] hover:border-[#747883] px-3 flex items-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#747883]"
        >
          <svg viewBox="0 0 120 24" className="w-full h-5 overflow-visible">
            <motion.path
              key={`${pen.id}-stroke-${strokeReplayKey}`}
              d="M 4 15 Q 24 5, 42 13 T 80 12 T 116 10"
              fill="none"
              stroke={inkColorHex}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
        </motion.button>
      </div>
    </div>
  );
}
