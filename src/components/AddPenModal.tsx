import { FormEvent, useEffect, useState } from 'react';
import { ChevronDown, RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BodyMaterialCategory,
  InkType,
  NewCustomPenInput,
  PenEntry,
  PenSilhouette,
  PricingTier,
} from '../types/pen';

interface AddPenModalProps {
  isOpen: boolean;
  nextCatalogNumber: string;
  editingPen?: PenEntry | null;
  onClose: () => void;
  onCreatePen: (input: NewCustomPenInput) => void;
  onSaveEdit?: (penId: string, input: NewCustomPenInput) => void;
  onResetStarterPen?: (penId: string) => void;
}

const INK_TYPES: { value: InkType; label: string }[] = [
  { value: 'Gel', label: 'Gel' },
  { value: 'Hybrid Ballpoint', label: 'Hybrid' },
  { value: 'Oil-Based Ballpoint', label: 'Ballpoint' },
  { value: 'Rollerball', label: 'Rollerball' },
  { value: 'Fountain', label: 'Fountain' },
];

const QUICK_TIPS = ['0.38mm', '0.5mm', '0.7mm', '1.0mm', 'Fine Nib'];

const BODY_MATERIALS: { value: BodyMaterialCategory; label: string }[] = [
  { value: 'Plastic', label: 'Plastic' },
  { value: 'Resin', label: 'Resin' },
  { value: 'Aluminum / Metal', label: 'Metal' },
  { value: 'Rubberized', label: 'Rubberized' },
];

const PRICING_TIERS: {
  tier: PricingTier;
  label: string;
  defaultRange: string;
}[] = [
  { tier: '$', label: '$ Budget', defaultRange: '$2 – $4' },
  { tier: '$$', label: '$$ Everyday', defaultRange: '$10 – $25' },
  { tier: '$$$', label: '$$$ Premium', defaultRange: '$65+' },
];

const SILHOUETTES: { value: PenSilhouette; label: string }[] = [
  { value: 'retractable-clip', label: 'Click' },
  { value: 'capped-minimal', label: 'Capped' },
  { value: 'metal-architectural', label: 'Metal' },
  { value: 'hexagonal-classic', label: 'Hex' },
  { value: 'fountain-nib', label: 'Fountain' },
];

const INK_PRESETS = [
  { name: 'Jet Black', hex: '#181B20' },
  { name: 'Blue-Black', hex: '#1F3047' },
  { name: 'Cobalt Blue', hex: '#1E468A' },
  { name: 'Sepia Brown', hex: '#4F3527' },
  { name: 'Forest Ink', hex: '#1F3A2E' },
  { name: 'Burgundy', hex: '#5C1E2B' },
];

const BARREL_PRESETS = [
  { label: 'Deep Navy', hex: '#232930' },
  { label: 'Slate', hex: '#3A404E' },
  { label: 'Warm Sand', hex: '#D8CFC0' },
  { label: 'Brushed Steel', hex: '#8B9099' },
  { label: 'Taupe', hex: '#918D8B' },
];

function inferSilhouette(
  inkType: InkType,
  material: BodyMaterialCategory
): PenSilhouette {
  if (inkType === 'Fountain') return 'fountain-nib';
  if (material === 'Aluminum / Metal') return 'metal-architectural';
  if (inkType === 'Rollerball') return 'capped-minimal';
  return 'retractable-clip';
}

export function AddPenModal({
  isOpen,
  nextCatalogNumber,
  editingPen = null,
  onClose,
  onCreatePen,
  onSaveEdit,
  onResetStarterPen,
}: AddPenModalProps) {
  const isEditing = Boolean(editingPen);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [inkType, setInkType] = useState<InkType>('Gel');
  const [tipSize, setTipSize] = useState('0.5mm');
  const [isCustomTip, setIsCustomTip] = useState(false);

  const [inkColorName, setInkColorName] = useState('Jet Black');
  const [inkColorHex, setInkColorHex] = useState('#181B20');

  const [dryTime, setDryTime] = useState(4);
  const [smoothness, setSmoothness] = useState(4);
  const [gripComfort, setGripComfort] = useState(4);

  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [bodyMaterial, setBodyMaterial] =
    useState<BodyMaterialCategory>('Plastic');
  const [bodyMaterialDetail, setBodyMaterialDetail] = useState('');
  const [pricingTier, setPricingTier] = useState<PricingTier>('$');
  const [priceRange, setPriceRange] = useState('$2 – $4');
  const [silhouette, setSilhouette] =
    useState<PenSilhouette>('retractable-clip');
  const [hasManualSilhouette, setHasManualSilhouette] = useState(false);
  const [barrelColor, setBarrelColor] = useState('#3A404E');
  const [summary, setSummary] = useState('');
  const [addToLibrary, setAddToLibrary] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Sync form fields whenever modal opens or target pen changes
  useEffect(() => {
    if (!isOpen) return;

    if (editingPen) {
      setName(editingPen.name);
      setBrand(editingPen.brand);
      setInkType(editingPen.inkType);
      setTipSize(editingPen.tipSize);
      setIsCustomTip(!QUICK_TIPS.includes(editingPen.tipSize));
      setInkColorName(editingPen.inkColorName);
      setInkColorHex(editingPen.inkColorHex);
      setDryTime(editingPen.ratings.dryTime);
      setSmoothness(editingPen.ratings.smoothness);
      setGripComfort(editingPen.ratings.gripComfort);
      setBodyMaterial(editingPen.bodyMaterial);
      setBodyMaterialDetail(editingPen.bodyMaterialDetail);
      setPricingTier(editingPen.pricingTier);
      setPriceRange(editingPen.priceRange);
      setSilhouette(editingPen.visual.silhouette);
      setHasManualSilhouette(true);
      setBarrelColor(editingPen.visual.barrelColor);
      setSummary(editingPen.summary);
      setShowMoreDetails(false);
      setErrorMsg('');
    } else {
      setName('');
      setBrand('');
      setInkType('Gel');
      setTipSize('0.5mm');
      setIsCustomTip(false);
      setInkColorName('Jet Black');
      setInkColorHex('#181B20');
      setDryTime(4);
      setSmoothness(4);
      setGripComfort(4);
      setShowMoreDetails(false);
      setBodyMaterial('Plastic');
      setBodyMaterialDetail('');
      setPricingTier('$');
      setPriceRange('$2 – $4');
      setSilhouette('retractable-clip');
      setHasManualSilhouette(false);
      setBarrelColor('#3A404E');
      setSummary('');
      setAddToLibrary(true);
      setErrorMsg('');
    }
  }, [isOpen, editingPen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleSelectInkType = (nextType: InkType) => {
    setInkType(nextType);
    if (!isEditing && !isCustomTip) {
      if (nextType === 'Fountain') setTipSize('Fine Nib');
      else if (nextType === 'Oil-Based Ballpoint') setTipSize('1.0mm');
      else setTipSize('0.5mm');
    }
    if (!hasManualSilhouette) {
      setSilhouette(inferSilhouette(nextType, bodyMaterial));
    }
  };

  const handleSelectMaterial = (nextMaterial: BodyMaterialCategory) => {
    setBodyMaterial(nextMaterial);
    if (!hasManualSilhouette) {
      setSilhouette(inferSilhouette(inkType, nextMaterial));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedBrand = brand.trim();

    if (!trimmedName || !trimmedBrand) {
      setErrorMsg('Please enter both a pen name and brand.');
      return;
    }

    const payload: NewCustomPenInput = {
      name: trimmedName,
      brand: trimmedBrand,
      inkType,
      tipSize: tipSize.trim() || '0.5mm',
      inkColorName: inkColorName.trim() || 'Custom Ink',
      inkColorHex,
      summary:
        summary.trim() ||
        `${trimmedBrand} ${inkType.toLowerCase()} pen logged to your personal catalog.`,
      ratings: {
        dryTime,
        smoothness,
        gripComfort,
      },
      bodyMaterial,
      bodyMaterialDetail:
        bodyMaterialDetail.trim() || `${bodyMaterial} construction`,
      pricingTier,
      priceRange: priceRange.trim() || '$2 – $4',
      silhouette,
      barrelColor,
      addToLibrary,
    };

    if (isEditing && editingPen && onSaveEdit) {
      onSaveEdit(editingPen.id, payload);
    } else {
      onCreatePen(payload);
    }

    onClose();
  };

  const isPresetColor = INK_PRESETS.some(
    (p) => p.hex.toLowerCase() === inkColorHex.toLowerCase()
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-pen-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#232930]/60 backdrop-blur-[2px]"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto custom-scrollbar rounded-[28px] bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-2xl p-5 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
              <div>
                <div className="font-mono-num text-xs text-[var(--text-muted)] mb-1">
                  {editingPen ? `${editingPen.catalogNumber} · Editing` : `${nextCatalogNumber} · Quick Log`}
                </div>
                <h2
                  id="add-pen-title"
                  className="font-display text-2xl font-semibold text-[var(--text-primary)]"
                >
                  {isEditing ? 'Edit Pen Stats' : 'Log a New Pen'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] inline-flex items-center justify-center hover:opacity-80 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-700 dark:text-red-400"
                >
                  {errorMsg}
                </p>
              )}

              {/* 1. Identity: Name & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="custom-pen-name"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Pen Name *
                  </label>
                  <input
                    id="custom-pen-name"
                    type="text"
                    required
                    autoFocus={!isEditing}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="e.g. Uni-ball Signo 307"
                    className="w-full h-10 px-3.5 rounded-xl text-sm bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#747883]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-pen-brand"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Brand *
                  </label>
                  <input
                    id="custom-pen-brand"
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => {
                      setBrand(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="e.g. Uni-ball"
                    className="w-full h-10 px-3.5 rounded-xl text-sm bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#747883]"
                  />
                </div>
              </div>

              {/* 2. One-Tap Ink Type */}
              <div>
                <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Ink Type
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {INK_TYPES.map((type) => {
                    const active = inkType === type.value;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => handleSelectInkType(type.value)}
                        className={`h-9 px-2 rounded-xl text-xs font-medium border transition-all cursor-pointer whitespace-nowrap truncate ${
                          active
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent'
                            : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[#747883]'
                        }`}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. One-Tap Tip Size + Ink Color */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Tip Size
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsCustomTip((prev) => !prev)}
                      className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
                    >
                      {isCustomTip ? 'Use presets' : 'Custom size'}
                    </button>
                  </div>

                  {isCustomTip ? (
                    <input
                      type="text"
                      aria-label="Custom tip size"
                      value={tipSize}
                      onChange={(e) => setTipSize(e.target.value)}
                      placeholder="e.g. 0.28mm or Broad Nib"
                      className="w-full h-9 px-3 rounded-xl text-xs font-mono-num bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)] focus:outline-none focus:border-[#747883]"
                    />
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_TIPS.map((tip) => {
                        const active = tipSize === tip;
                        return (
                          <button
                            key={tip}
                            type="button"
                            onClick={() => setTipSize(tip)}
                            className={`h-9 px-2.5 rounded-xl text-xs font-mono-num border transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent font-medium'
                                : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[#747883]'
                            }`}
                          >
                            {tip}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Ink Color
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] truncate max-w-[120px]">
                      {inkColorName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {INK_PRESETS.map((preset) => {
                      const active =
                        inkColorHex.toLowerCase() === preset.hex.toLowerCase();
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => {
                            setInkColorHex(preset.hex);
                            setInkColorName(preset.name);
                          }}
                          title={preset.name}
                          aria-label={preset.name}
                          className={`w-8 h-8 rounded-lg border transition-transform cursor-pointer shrink-0 ${
                            active
                              ? 'ring-2 ring-[#747883] ring-offset-2 ring-offset-[var(--surface-card)] scale-105 border-transparent'
                              : 'border-[var(--border-hairline)] hover:scale-105'
                          }`}
                          style={{ backgroundColor: preset.hex }}
                        />
                      );
                    })}
                    <label
                      title="Pick custom ink color"
                      className={`relative w-8 h-8 rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] flex items-center justify-center cursor-pointer text-xs text-[var(--text-muted)] shrink-0 overflow-hidden ${
                        !isPresetColor ? 'ring-2 ring-[#747883]' : ''
                      }`}
                    >
                      <input
                        type="color"
                        aria-label="Custom ink color"
                        value={inkColorHex}
                        onChange={(e) => {
                          setInkColorHex(e.target.value);
                          setInkColorName('Custom Ink');
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-[var(--border-hairline)]"
                        style={{
                          background: isPresetColor
                            ? 'conic-gradient(#232930, #1E468A, #4F3527, #1F3A2E, #232930)'
                            : inkColorHex,
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* 4. Quick Feel Ratings (1-5 Tap Bars) */}
              <div className="pt-3 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[
                  {
                    label: 'Dry Time',
                    value: dryTime,
                    setter: setDryTime,
                    hint: '1 Slow · 5 Instant',
                  },
                  {
                    label: 'Smoothness',
                    value: smoothness,
                    setter: setSmoothness,
                    hint: '1 Tooth · 5 Glide',
                  },
                  {
                    label: 'Grip Comfort',
                    value: gripComfort,
                    setter: setGripComfort,
                    hint: '1 Bare · 5 Plush',
                  },
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        {metric.label}
                      </span>
                      <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                        {metric.value}/5
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => metric.setter(num)}
                          className={`h-8 rounded-full font-mono-num text-xs border transition-colors cursor-pointer ${
                            metric.value === num
                              ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent font-semibold'
                              : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[#747883]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-1">
                      {metric.hint}
                    </div>
                  </div>
                ))}
              </div>

              {/* 5. Optional Details Accordion (Material, Price, Profile & Notes) */}
              <div className="border-t border-[var(--border-hairline)] pt-3">
                <button
                  type="button"
                  onClick={() => setShowMoreDetails((prev) => !prev)}
                  aria-expanded={showMoreDetails}
                  className="w-full flex items-center justify-between py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <span>
                    Optional details{' '}
                    <span className="text-[var(--text-muted)] font-normal">
                      ({bodyMaterial} · {pricingTier} · notes)
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-150 ${
                      showMoreDetails ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {showMoreDetails && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4 space-y-4">
                        {/* Material & Pricing Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                              Body Material
                            </span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {BODY_MATERIALS.map((mat) => (
                                <button
                                  key={mat.value}
                                  type="button"
                                  onClick={() => handleSelectMaterial(mat.value)}
                                  className={`h-8 px-2.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                                    bodyMaterial === mat.value
                                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent font-medium'
                                      : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[#747883]'
                                  }`}
                                >
                                  {mat.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                              Pricing Tier
                            </span>
                            <div className="grid grid-cols-3 gap-1.5 mb-2">
                              {PRICING_TIERS.map((item) => (
                                <button
                                  key={item.tier}
                                  type="button"
                                  onClick={() => {
                                    setPricingTier(item.tier);
                                    setPriceRange(item.defaultRange);
                                  }}
                                  className={`h-8 px-2 rounded-lg text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                                    pricingTier === item.tier
                                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent font-medium'
                                      : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[#747883]'
                                  }`}
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>
                            <input
                              type="text"
                              aria-label="Approximate price range"
                              value={priceRange}
                              onChange={(e) => setPriceRange(e.target.value)}
                              placeholder="$2 – $4"
                              className="w-full h-8 px-2.5 rounded-lg text-xs font-mono-num bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)] focus:outline-none focus:border-[#747883]"
                            />
                          </div>
                        </div>

                        {/* Visual Style & Barrel Color */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                              Pen Silhouette
                            </span>
                            <div className="grid grid-cols-5 gap-1">
                              {SILHOUETTES.map((item) => (
                                <button
                                  key={item.value}
                                  type="button"
                                  onClick={() => {
                                    setSilhouette(item.value);
                                    setHasManualSilhouette(true);
                                  }}
                                  className={`h-8 px-1 rounded-md text-[11px] border transition-colors cursor-pointer truncate ${
                                    silhouette === item.value
                                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent font-medium'
                                      : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[#747883]'
                                  }`}
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                              Barrel Finish
                            </span>
                            <div className="flex items-center gap-2">
                              {BARREL_PRESETS.map((preset) => (
                                <button
                                  key={preset.label}
                                  type="button"
                                  onClick={() => setBarrelColor(preset.hex)}
                                  title={preset.label}
                                  className={`w-7 h-7 rounded-md border transition-transform cursor-pointer ${
                                    barrelColor === preset.hex
                                      ? 'ring-2 ring-[#747883] ring-offset-1 ring-offset-[var(--surface-card)] border-transparent'
                                      : 'border-[var(--border-hairline)]'
                                  }`}
                                  style={{ backgroundColor: preset.hex }}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Optional Description */}
                        <div>
                          <label
                            htmlFor="custom-summary"
                            className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                          >
                            Quick Impression
                          </label>
                          <textarea
                            id="custom-summary"
                            rows={2}
                            value={summary}
                            onChange={(e) => setSummary(e.target.value)}
                            placeholder="Optional short note on ink flow, grip feel, or body balance..."
                            className="w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] px-3 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#747883] resize-none"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {isEditing ? (
                  editingPen && !editingPen.isCustom && editingPen.isEdited && onResetStarterPen ? (
                    <button
                      type="button"
                      onClick={() => {
                        onResetStarterPen(editingPen.id);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer self-start sm:self-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset to defaults</span>
                    </button>
                  ) : (
                    <span className="text-xs text-[var(--text-muted)]">
                      Changes save locally
                    </span>
                  )
                ) : (
                  <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={addToLibrary}
                      onChange={(e) => setAddToLibrary(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#3A404E] dark:accent-[#E2D8C7]"
                    />
                    <span>Save to My Library</span>
                  </label>
                )}

                <div className="flex items-center justify-end gap-2.5">
                  <motion.button
                    type="button"
                    onClick={onClose}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.93 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="h-10 px-4 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] bg-[var(--surface-elevated)] cursor-pointer"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.93 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="h-10 px-5 rounded-xl text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-text)] hover:opacity-95 cursor-pointer"
                  >
                    {isEditing ? 'Save Changes' : 'Add Pen'}
                  </motion.button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
