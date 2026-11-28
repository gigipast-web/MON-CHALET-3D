import React, { useState } from 'react';
import {
  BookmarkCheck,
  Calculator,
  Check,
  FileSpreadsheet,
  Home,
  Paintbrush,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ARCHITECTURAL_STYLES,
  GLAZING_OPTIONS,
  INSULATION_OPTIONS,
  ROOF_MATERIALS,
  ROOF_TYPES,
  WALL_THICKNESS_OPTIONS,
  WOOD_COLORS,
  WOOD_ESSENCES,
  formatEUR,
  getEffectiveArchitecturalStyle,
  getEffectiveOpenings,
  getEffectiveRoofOverhangM,
  getEffectiveRoofPitchDeg,
  getEffectiveStiltHeightM,
} from '../data/chaletData';
import {
  ArchitecturalStyle,
  ChaletConfig,
  ChaletOpening,
  FacadeSide,
  OpeningKind,
  QuoteBreakdown,
} from '../types/chalet';
import { ChaletViewport3D } from './ChaletViewport3D';

interface Builder3DViewProps {
  config: ChaletConfig;
  quote: QuoteBreakdown;
  onChange: (next: ChaletConfig) => void;
  onSaveProject: () => void;
  onGoToQuote: () => void;
  onGoToPlans: () => void;
  saveFeedback: string | null;
}

type BuilderTab = 'volume' | 'enveloppe' | 'ouvertures' | 'interieur';

const SURFACE_PRESETS = [
  { surface: 20, w: 5.0, d: 4.0 },
  { surface: 30, w: 6.0, d: 5.0 },
  { surface: 40, w: 8.0, d: 5.0 },
  { surface: 50, w: 8.5, d: 6.0 },
  { surface: 80, w: 10.0, d: 8.0 },
  { surface: 100, w: 12.5, d: 8.0 },
  { surface: 120, w: 13.5, d: 9.0 },
];

const FACADE_LABELS: { id: FacadeSide; label: string }[] = [
  { id: 'front', label: 'Avant' },
  { id: 'back', label: 'Arrière' },
  { id: 'left', label: 'Gauche' },
  { id: 'right', label: 'Droite' },
];

const OPENING_KIND_LABELS: Record<OpeningKind, string> = {
  window: 'Fenêtre',
  bay: 'Baie vitrée',
  door: 'Porte',
};

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export const Builder3DView: React.FC<Builder3DViewProps> = ({
  config,
  quote,
  onChange,
  onSaveProject,
  onGoToQuote,
  onGoToPlans,
  saveFeedback,
}) => {
  const [activeTab, setActiveTab] = useState<BuilderTab>('volume');
  const [facadeFilter, setFacadeFilter] = useState<'all' | FacadeSide>('all');

  const update = (patch: Partial<ChaletConfig>) => {
    onChange({ ...config, ...patch });
  };

  const applySurfacePreset = (preset: { surface: number; w: number; d: number }) => {
    update({
      surface: preset.surface,
      widthM: preset.w,
      depthM: preset.d,
      bedrooms:
        preset.surface <= 25 ? 1 : preset.surface <= 50 ? 2 : preset.surface <= 85 ? 3 : 4,
      bathrooms: preset.surface >= 80 ? 2 : 1,
    });
  };

  const applyArchitecturalStyle = (styleId: ArchitecturalStyle) => {
    const def = ARCHITECTURAL_STYLES.find((s) => s.id === styleId);
    if (!def) return;
    update({
      architecturalStyle: styleId,
      roofType: def.defaultRoofType,
      roofMaterial: def.defaultRoofMaterial,
      woodColor: def.defaultWoodColor,
      roofPitchDeg: def.defaultPitchDeg,
      roofOverhangM: def.defaultOverhangM,
      stiltHeightM: def.defaultStiltM,
      hasTerrace: def.defaultTerrace,
      terraceDepth: def.defaultTerraceDepth,
    });
  };

  const activeStyle = getEffectiveArchitecturalStyle(config);
  const stiltCm = Math.round(getEffectiveStiltHeightM(config) * 100);
  const exactSurface = config.widthM * config.depthM;
  const actualSurface = Math.round(exactSurface);
  const perimeter = 2 * (config.widthM + config.depthM);
  const volumeM3 = exactSurface * config.wallHeightM;
  const studSpacingMm = config.studSpacingMm ?? 600;
  const pitchDeg = getEffectiveRoofPitchDeg(config);
  const overhangCm = Math.round(getEffectiveRoofOverhangM(config) * 100);
  const livingRatioPct = config.livingRatioPct ?? 58;
  const kitchenLayout = config.kitchenLayout ?? 'L';
  const stovePosition = config.stovePosition ?? 'left';

  const openings = getEffectiveOpenings(config);
  const visibleOpenings =
    facadeFilter === 'all'
      ? openings
      : openings.filter((op) => op.facade === facadeFilter);

  const handleAddOpening = (kind: OpeningKind) => {
    const targetFacade: FacadeSide = facadeFilter === 'all' ? 'front' : facadeFilter;
    const defaults: Record<OpeningKind, { w: number; h: number; sill: number }> = {
      window: { w: 1.2, h: 1.25, sill: 0.9 },
      bay: { w: 2.4, h: 2.15, sill: 0 },
      door: { w: 1.0, h: 2.15, sill: 0 },
    };
    const spec = defaults[kind];
    const newOpening: ChaletOpening = {
      id: `op-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      facade: targetFacade,
      kind,
      widthM: spec.w,
      heightM: spec.h,
      sillM: spec.sill,
      offsetPct: 50,
    };
    update({ openings: [...openings, newOpening] });
  };

  const handleUpdateOpening = (id: string, patch: Partial<ChaletOpening>) => {
    const next = openings.map((op) => (op.id === id ? { ...op, ...patch } : op));
    update({ openings: next });
  };

  const handleDeleteOpening = (id: string) => {
    if (openings.length <= 1) return;
    update({ openings: openings.filter((op) => op.id !== id) });
  };

  const handleRoofTypeChange = (roofType: ChaletConfig['roofType']) => {
    const defaultPitch =
      roofType === 'flat'
        ? 3
        : roofType === 'mono'
        ? 16
        : roofType === 'alpine-steep'
        ? 45
        : 32;
    update({ roofType, roofPitchDeg: defaultPitch });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 lg:px-6">
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left/Center Unobstructed 3D Viewport */}
        <div className="flex flex-col gap-3 lg:col-span-8">
          <ChaletViewport3D
            config={config}
            className="h-[460px] w-full sm:h-[540px] lg:h-[640px]"
          />

          {/* Compact bottom quote strip below the 3D viewport */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E2DC] bg-white px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-[11px] text-[#646870]">Estimation totale TTC</p>
                <p className="font-mono text-2xl font-semibold tabular-nums text-[#1C1E21]">
                  {formatEUR(quote.totalTTC)}
                </p>
              </div>
              <div className="hidden h-8 w-px bg-[#E4E2DC] sm:block" />
              <div className="text-xs text-[#4E525A]">
                <p>
                  <span className="font-mono font-semibold tabular-nums text-[#1C1E21]">
                    {formatEUR(quote.totalHT)}
                  </span>{' '}
                  HT · {exactSurface.toFixed(1)} m² · Périmètre {perimeter.toFixed(1)} m
                </p>
                <p className="mt-0.5 text-[#646870]">
                  Délai estimé : {quote.estimatedWeeks} semaines · {quote.thermalRating}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onGoToPlans}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D4CA] px-3.5 py-2 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC] whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>Plans & Débit</span>
              </button>
              <button
                type="button"
                onClick={onSaveProject}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1C1E21] px-3.5 py-2 text-xs font-semibold text-[#1C1E21] hover:bg-[#1C1E21] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {saveFeedback ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{saveFeedback}</span>
                  </>
                ) : (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    <span>Enregistrer le projet</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onGoToQuote}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9A5B25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#824B1D] transition-colors whitespace-nowrap shrink-0"
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>Devis détaillé & PDF</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Architectural Configurator Inspector */}
        <aside className="flex flex-col overflow-hidden rounded-xl border border-[#E4E2DC] bg-white lg:col-span-4 lg:h-[722px]">
          {/* Project Name & Tabs */}
          <div className="border-b border-[#E4E2DC] p-4">
            <label className="block text-[11px] font-medium text-[#646870]">
              Nom de votre projet
            </label>
            <input
              type="text"
              value={config.projectName}
              onChange={(e) => update({ projectName: e.target.value })}
              placeholder="Ex : Chalet du Belvédère"
              className="mt-1 w-full rounded-lg border border-[#D8D4CA] bg-[#FAF9F5] px-3 py-2 text-sm font-semibold text-[#1C1E21] focus:border-[#9A5B25] focus:outline-none"
            />

            <div className="mt-3 grid grid-cols-4 gap-1 rounded-lg bg-[#F3F1EC] p-1">
              {(
                [
                  { id: 'volume', label: 'Volume', icon: Home },
                  { id: 'enveloppe', label: 'Bois/Toit', icon: Paintbrush },
                  { id: 'ouvertures', label: 'Ouvertures', icon: Sliders },
                  { id: 'interieur', label: 'Intérieur', icon: Sparkles },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-md py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === t.id
                        ? 'bg-white text-[#1C1E21] shadow-sm'
                        : 'text-[#646870] hover:text-[#1C1E21]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Configuration Controls */}
          <div className="flex-1 space-y-6 overflow-y-auto p-4 text-sm">
            {activeTab === 'volume' && (
              <>
                {/* Architectural Style Selector (Rondins, Louisiane, Africain, etc.) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1E21]">
                      Style architectural & Constructif
                    </span>
                    <span className="text-[11px] font-medium text-[#9A5B25]">
                      {ARCHITECTURAL_STYLES.find((s) => s.id === activeStyle)?.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ARCHITECTURAL_STYLES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => applyArchitecturalStyle(st.id)}
                        className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                          activeStyle === st.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#1C1E21]'
                            : 'border-[#E4E2DC] bg-[#FAF9F5] text-[#4E525A] hover:border-[#C5C0B4]'
                        }`}
                      >
                        <div className="text-xs font-semibold">{st.label}</div>
                        <div className="truncate text-[10px] text-[#646870]">{st.subtitle}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Surface Presets */}
                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1E21]">
                      Superficie cible
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#9A5B25]">
                      {exactSurface.toFixed(2)} m²
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SURFACE_PRESETS.map((p) => (
                      <button
                        key={p.surface}
                        type="button"
                        onClick={() => applySurfacePreset(p)}
                        className={`rounded-lg border px-2 py-2 font-mono text-xs font-medium transition-colors ${
                          Math.abs(actualSurface - p.surface) <= 3
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                            : 'border-[#E4E2DC] bg-[#FAF9F5] text-[#4E525A] hover:border-[#C5C0B4]'
                        }`}
                      >
                        {p.surface} m²
                      </button>
                    ))}
                  </div>
                </div>

                {/* Precision Dimensions (0.05 m = 5 cm step) */}
                <div className="space-y-3 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Cotes exactes (précision 5 cm)
                  </span>

                  <div>
                    <div className="flex items-center justify-between text-xs text-[#5A5E66]">
                      <span>Largeur façade (m)</span>
                      <input
                        type="number"
                        min={4.0}
                        max={16.0}
                        step={0.05}
                        value={config.widthM}
                        onChange={(e) => {
                          const raw = parseFloat(e.target.value);
                          if (Number.isNaN(raw)) return;
                          const widthM = clamp(Math.round(raw * 20) / 20, 4.0, 16.0);
                          update({ widthM, surface: Math.round(widthM * config.depthM) });
                        }}
                        className="w-20 rounded border border-[#D8D4CA] bg-[#FAF9F5] px-2 py-0.5 text-right font-mono text-xs font-semibold tabular-nums text-[#1C1E21] focus:border-[#9A5B25] focus:outline-none"
                      />
                    </div>
                    <input
                      type="range"
                      min={4.0}
                      max={16.0}
                      step={0.05}
                      value={config.widthM}
                      onChange={(e) => {
                        const widthM = parseFloat(e.target.value);
                        update({ widthM, surface: Math.round(widthM * config.depthM) });
                      }}
                      className="mt-1.5 w-full accent-[#9A5B25]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-[#5A5E66]">
                      <span>Profondeur (m)</span>
                      <input
                        type="number"
                        min={3.5}
                        max={12.0}
                        step={0.05}
                        value={config.depthM}
                        onChange={(e) => {
                          const raw = parseFloat(e.target.value);
                          if (Number.isNaN(raw)) return;
                          const depthM = clamp(Math.round(raw * 20) / 20, 3.5, 12.0);
                          update({ depthM, surface: Math.round(config.widthM * depthM) });
                        }}
                        className="w-20 rounded border border-[#D8D4CA] bg-[#FAF9F5] px-2 py-0.5 text-right font-mono text-xs font-semibold tabular-nums text-[#1C1E21] focus:border-[#9A5B25] focus:outline-none"
                      />
                    </div>
                    <input
                      type="range"
                      min={3.5}
                      max={12.0}
                      step={0.05}
                      value={config.depthM}
                      onChange={(e) => {
                        const depthM = parseFloat(e.target.value);
                        update({ depthM, surface: Math.round(config.widthM * depthM) });
                      }}
                      className="mt-1.5 w-full accent-[#9A5B25]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-[#5A5E66]">
                      <span>Hauteur sous sablière (m)</span>
                      <input
                        type="number"
                        min={2.3}
                        max={3.8}
                        step={0.05}
                        value={config.wallHeightM}
                        onChange={(e) => {
                          const raw = parseFloat(e.target.value);
                          if (Number.isNaN(raw)) return;
                          const wallHeightM = clamp(Math.round(raw * 20) / 20, 2.3, 3.8);
                          update({ wallHeightM });
                        }}
                        className="w-20 rounded border border-[#D8D4CA] bg-[#FAF9F5] px-2 py-0.5 text-right font-mono text-xs font-semibold tabular-nums text-[#1C1E21] focus:border-[#9A5B25] focus:outline-none"
                      />
                    </div>
                    <input
                      type="range"
                      min={2.3}
                      max={3.8}
                      step={0.05}
                      value={config.wallHeightM}
                      onChange={(e) => update({ wallHeightM: parseFloat(e.target.value) })}
                      className="mt-1.5 w-full accent-[#9A5B25]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-[#5A5E66]">
                      <span>
                        {activeStyle === 'louisiane'
                          ? 'Hauteur sur pilotis (cm)'
                          : 'Hauteur soubassement (cm)'}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#1C1E21]">
                        {stiltCm} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={25}
                      max={150}
                      step={5}
                      value={stiltCm}
                      onChange={(e) =>
                        update({ stiltHeightM: parseInt(e.target.value, 10) / 100 })
                      }
                      className="mt-1.5 w-full accent-[#9A5B25]"
                    />
                  </div>

                  {/* Live Exact Metric Readout */}
                  <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#EFECE4] bg-[#FAF9F5] p-2.5 text-center">
                    <div>
                      <p className="text-[10px] text-[#646870]">Surface</p>
                      <p className="font-mono text-xs font-semibold tabular-nums text-[#1C1E21]">
                        {exactSurface.toFixed(2)} m²
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#646870]">Périmètre</p>
                      <p className="font-mono text-xs font-semibold tabular-nums text-[#1C1E21]">
                        {perimeter.toFixed(2)} m
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#646870]">Volume</p>
                      <p className="font-mono text-xs font-semibold tabular-nums text-[#1C1E21]">
                        {volumeM3.toFixed(1)} m³
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stud Spacing for Self-Build */}
                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1E21]">
                      Entraxe ossature bois
                    </span>
                    <span className="font-mono text-[11px] text-[#646870]">
                      Visible en mode Ossature 3D
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {([400, 600] as const).map((spacing) => (
                      <button
                        key={spacing}
                        type="button"
                        onClick={() => update({ studSpacingMm: spacing })}
                        className={`rounded-lg border px-3 py-2 font-mono text-xs font-medium transition-colors ${
                          studSpacingMm === spacing
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                            : 'border-[#E4E2DC] text-[#4E525A] hover:bg-[#FAF9F5]'
                        }`}
                      >
                        Entraxe {spacing} mm
                      </button>
                    ))}
                  </div>
                </div>

                {/* Shape of Chalet */}
                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Forme architecturale
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'rectangle', label: 'Classique Rectangle' },
                        { id: 'L-shape', label: 'Chalet en L' },
                        { id: 'mezzanine', label: 'Avec Mezzanine' },
                        { id: 'A-frame', label: 'A-Frame Alpin' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => update({ shape: s.id })}
                        className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          config.shape === s.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                            : 'border-[#E4E2DC] text-[#4E525A] hover:bg-[#FAF9F5]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bedrooms & Bathrooms */}
                <div className="grid grid-cols-2 gap-3 border-t border-[#F0EEE8] pt-4">
                  <div>
                    <span className="block text-xs font-semibold text-[#1C1E21]">Chambres</span>
                    <div className="mt-1.5 flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#FAF9F5] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => update({ bedrooms: Math.max(0, config.bedrooms - 1) })}
                        className="h-7 w-7 rounded text-sm font-bold text-[#4E525A] hover:bg-white"
                      >
                        -
                      </button>
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {config.bedrooms}
                      </span>
                      <button
                        type="button"
                        onClick={() => update({ bedrooms: Math.min(5, config.bedrooms + 1) })}
                        className="h-7 w-7 rounded text-sm font-bold text-[#4E525A] hover:bg-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-[#1C1E21]">
                      Salles de bains
                    </span>
                    <div className="mt-1.5 flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#FAF9F5] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => update({ bathrooms: Math.max(1, config.bathrooms - 1) })}
                        className="h-7 w-7 rounded text-sm font-bold text-[#4E525A] hover:bg-white"
                      >
                        -
                      </button>
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {config.bathrooms}
                      </span>
                      <button
                        type="button"
                        onClick={() => update({ bathrooms: Math.min(3, config.bathrooms + 1) })}
                        className="h-7 w-7 rounded text-sm font-bold text-[#4E525A] hover:bg-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'enveloppe' && (
              <>
                {/* Wood Color Swatches */}
                <div className="space-y-2.5">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Teinte du bardage bois (rendu 3D instantané)
                  </span>
                  <div className="grid grid-cols-5 gap-2">
                    {WOOD_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => update({ woodColor: c.id })}
                        className={`group flex flex-col items-center gap-1 rounded-lg border p-1.5 transition-colors ${
                          config.woodColor === c.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10'
                            : 'border-[#E4E2DC] hover:border-[#C5C0B4]'
                        }`}
                        title={c.label}
                      >
                        <span
                          className="h-7 w-full rounded border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span className="w-full truncate text-center text-[10px] font-medium text-[#4E525A]">
                          {c.label.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Wood Essence */}
                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Essence de bois
                  </span>
                  <div className="space-y-1.5">
                    {WOOD_ESSENCES.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => update({ woodType: w.id })}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          config.woodType === w.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/8 text-[#1C1E21]'
                            : 'border-[#E4E2DC] text-[#4E525A] hover:bg-[#FAF9F5]'
                        }`}
                      >
                        <span className="font-medium">{w.label}</span>
                        <span className="font-mono text-[11px] text-[#646870]">
                          {w.pricePerSqmHT === 0 ? 'Inclus' : `+${w.pricePerSqmHT} €/m²`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Roof Type, Exact Pitch & Overhang */}
                <div className="space-y-3 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Type, pente et débord de toiture
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {ROOF_TYPES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleRoofTypeChange(r.id)}
                        className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                          config.roofType === r.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 font-medium text-[#9A5B25]'
                            : 'border-[#E4E2DC] text-[#4E525A] hover:bg-[#FAF9F5]'
                        }`}
                      >
                        <div>{r.label}</div>
                        <div className="text-[10px] text-[#646870]">Pente std {r.slope}</div>
                      </button>
                    ))}
                  </div>

                  {/* Exact Roof Pitch */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#5A5E66]">
                      <span>Pente exacte (°)</span>
                      <input
                        type="number"
                        min={3}
                        max={50}
                        step={1}
                        disabled={config.roofType === 'flat'}
                        value={config.roofType === 'flat' ? 3 : pitchDeg}
                        onChange={(e) => {
                          const raw = parseInt(e.target.value, 10);
                          if (Number.isNaN(raw)) return;
                          update({ roofPitchDeg: clamp(raw, 3, 50) });
                        }}
                        className="w-16 rounded border border-[#D8D4CA] bg-[#FAF9F5] px-2 py-0.5 text-right font-mono text-xs font-semibold tabular-nums text-[#1C1E21] disabled:opacity-50"
                      />
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={50}
                      step={1}
                      disabled={config.roofType === 'flat'}
                      value={config.roofType === 'flat' ? 3 : pitchDeg}
                      onChange={(e) => update({ roofPitchDeg: parseInt(e.target.value, 10) })}
                      className="mt-1 w-full accent-[#9A5B25] disabled:opacity-40"
                    />
                  </div>

                  {/* Exact Roof Overhang */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#5A5E66]">
                      <span>Débord de toiture (cm)</span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#1C1E21]">
                        {overhangCm} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      step={5}
                      value={overhangCm}
                      onChange={(e) =>
                        update({ roofOverhangM: parseInt(e.target.value, 10) / 100 })
                      }
                      className="mt-1 w-full accent-[#9A5B25]"
                    />
                  </div>
                </div>

                {/* Roof Material */}
                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Matériau de couverture
                  </span>
                  <div className="space-y-1.5">
                    {ROOF_MATERIALS.map((rm) => (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => update({ roofMaterial: rm.id })}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          config.roofMaterial === rm.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#1C1E21]'
                            : 'border-[#E4E2DC] text-[#4E525A] hover:bg-[#FAF9F5]'
                        }`}
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <span
                            className="h-3.5 w-3.5 rounded-sm border border-black/15"
                            style={{ backgroundColor: rm.colorHex }}
                          />
                          {rm.label}
                        </span>
                        <span className="font-mono text-[11px] text-[#646870]">
                          {rm.pricePerSqmHT} €/m²
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Wall thickness & Insulation */}
                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Épaisseur des murs & Isolation
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {WALL_THICKNESS_OPTIONS.map((wt) => (
                      <button
                        key={wt.value}
                        type="button"
                        onClick={() => update({ wallThickness: wt.value })}
                        className={`rounded-lg border px-2 py-2 text-center font-mono text-xs font-medium ${
                          config.wallThickness === wt.value
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                            : 'border-[#E4E2DC] text-[#4E525A]'
                        }`}
                      >
                        {wt.value} mm
                      </button>
                    ))}
                  </div>
                  <select
                    value={config.insulation}
                    onChange={(e) =>
                      update({ insulation: e.target.value as ChaletConfig['insulation'] })
                    }
                    className="mt-2 w-full rounded-lg border border-[#D8D4CA] bg-[#FAF9F5] px-3 py-2 text-xs font-medium text-[#1C1E21]"
                  >
                    {INSULATION_OPTIONS.map((ins) => (
                      <option key={ins.id} value={ins.id}>
                        {ins.label} ({ins.rValue})
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {activeTab === 'ouvertures' && (
              <>
                {/* Custom Per-Facade Opening Builder */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1E21]">
                      Ouvertures par façade ({openings.length})
                    </span>
                    <span className="font-mono text-[11px] text-[#646870]">
                      Dimensions en cm
                    </span>
                  </div>

                  {/* Facade filter */}
                  <div className="grid grid-cols-5 gap-1 rounded-lg bg-[#F3F1EC] p-1">
                    <button
                      type="button"
                      onClick={() => setFacadeFilter('all')}
                      className={`rounded py-1 text-[11px] font-medium ${
                        facadeFilter === 'all'
                          ? 'bg-white text-[#1C1E21] shadow-sm'
                          : 'text-[#646870]'
                      }`}
                    >
                      Toutes
                    </button>
                    {FACADE_LABELS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFacadeFilter(f.id)}
                        className={`rounded py-1 text-[11px] font-medium ${
                          facadeFilter === f.id
                            ? 'bg-white text-[#1C1E21] shadow-sm'
                            : 'text-[#646870]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Quick Add Buttons */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { kind: 'window', label: '+ Fenêtre' },
                        { kind: 'bay', label: '+ Baie vitrée' },
                        { kind: 'door', label: '+ Porte' },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.kind}
                        type="button"
                        onClick={() => handleAddOpening(btn.kind)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-dashed border-[#9A5B25]/50 bg-[#9A5B25]/5 px-2 py-1.5 text-[11px] font-semibold text-[#9A5B25] hover:bg-[#9A5B25]/15"
                      >
                        <Plus className="h-3 w-3" />
                        <span>{btn.label.replace('+ ', '')}</span>
                      </button>
                    ))}
                  </div>

                  {/* Openings List */}
                  <div className="space-y-2.5">
                    {visibleOpenings.map((op) => {
                      const widthCm = Math.round(op.widthM * 100);
                      const heightCm = Math.round(op.heightM * 100);
                      const sillCm = Math.round(op.sillM * 100);
                      return (
                        <div
                          key={op.id}
                          className="space-y-2 rounded-lg border border-[#E4E2DC] bg-[#FAF9F5] p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#1C1E21]">
                              {OPENING_KIND_LABELS[op.kind]}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <select
                                value={op.facade}
                                onChange={(e) =>
                                  handleUpdateOpening(op.id, {
                                    facade: e.target.value as FacadeSide,
                                  })
                                }
                                className="rounded border border-[#D8D4CA] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1C1E21]"
                              >
                                {FACADE_LABELS.map((f) => (
                                  <option key={f.id} value={f.id}>
                                    Façade {f.label}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                disabled={openings.length <= 1}
                                onClick={() => handleDeleteOpening(op.id)}
                                title="Supprimer cette ouverture"
                                className="rounded p-1 text-[#646870] hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <label className="block">
                              <span className="text-[10px] text-[#646870]">Larg. (cm)</span>
                              <input
                                type="number"
                                min={50}
                                max={500}
                                step={5}
                                value={widthCm}
                                onChange={(e) => {
                                  const v = parseInt(e.target.value, 10);
                                  if (!Number.isNaN(v)) {
                                    handleUpdateOpening(op.id, {
                                      widthM: clamp(v, 50, 500) / 100,
                                    });
                                  }
                                }}
                                className="mt-0.5 w-full rounded border border-[#D8D4CA] bg-white px-2 py-1 font-mono text-[11px] tabular-nums text-[#1C1E21]"
                              />
                            </label>
                            <label className="block">
                              <span className="text-[10px] text-[#646870]">Haut. (cm)</span>
                              <input
                                type="number"
                                min={50}
                                max={250}
                                step={5}
                                value={heightCm}
                                onChange={(e) => {
                                  const v = parseInt(e.target.value, 10);
                                  if (!Number.isNaN(v)) {
                                    handleUpdateOpening(op.id, {
                                      heightM: clamp(v, 50, 250) / 100,
                                    });
                                  }
                                }}
                                className="mt-0.5 w-full rounded border border-[#D8D4CA] bg-white px-2 py-1 font-mono text-[11px] tabular-nums text-[#1C1E21]"
                              />
                            </label>
                            <label className="block">
                              <span className="text-[10px] text-[#646870]">Allège (cm)</span>
                              <input
                                type="number"
                                min={0}
                                max={140}
                                step={5}
                                value={sillCm}
                                onChange={(e) => {
                                  const v = parseInt(e.target.value, 10);
                                  if (!Number.isNaN(v)) {
                                    handleUpdateOpening(op.id, {
                                      sillM: clamp(v, 0, 140) / 100,
                                    });
                                  }
                                }}
                                className="mt-0.5 w-full rounded border border-[#D8D4CA] bg-white px-2 py-1 font-mono text-[11px] tabular-nums text-[#1C1E21]"
                              />
                            </label>
                          </div>

                          <div>
                            <div className="flex justify-between text-[10px] text-[#646870]">
                              <span>Position sur la façade</span>
                              <span className="font-mono font-medium text-[#1C1E21]">
                                {op.offsetPct}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={12}
                              max={88}
                              step={1}
                              value={op.offsetPct}
                              onChange={(e) =>
                                handleUpdateOpening(op.id, {
                                  offsetPct: parseInt(e.target.value, 10),
                                })
                              }
                              className="w-full accent-[#9A5B25]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Style des menuiseries
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'classic', label: 'Classique' },
                        { id: 'panoramic', label: 'Panoramique' },
                        { id: 'atelier', label: 'Atelier' },
                      ] as const
                    ).map((ws) => (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => update({ windowStyle: ws.id })}
                        className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                          config.windowStyle === ws.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                            : 'border-[#E4E2DC] text-[#4E525A]'
                        }`}
                      >
                        {ws.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Performance du vitrage
                  </span>
                  <div className="space-y-1.5">
                    {GLAZING_OPTIONS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => update({ glazing: g.id })}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                          config.glazing === g.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#1C1E21]'
                            : 'border-[#E4E2DC] text-[#4E525A]'
                        }`}
                      >
                        <span className="font-medium">{g.label}</span>
                        <span className="font-mono text-[11px] text-[#646870]">{g.uw}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Porte d’entrée
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'oak-solid', label: 'Chêne plein' },
                        { id: 'glazed-modern', label: 'Vitrée alu' },
                        { id: 'double-alpine', label: 'Double porte' },
                      ] as const
                    ).map((ds) => (
                      <button
                        key={ds.id}
                        type="button"
                        onClick={() => update({ doorStyle: ds.id })}
                        className={`rounded-lg border px-2 py-2 text-xs font-medium ${
                          config.doorStyle === ds.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                            : 'border-[#E4E2DC] text-[#4E525A]'
                        }`}
                      >
                        {ds.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Terrace & Balcony Toggles */}
                <div className="space-y-3 border-t border-[#F0EEE8] pt-4">
                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E4E2DC] p-3">
                    <div>
                      <span className="block text-xs font-semibold text-[#1C1E21]">
                        Ajouter une terrasse bois
                      </span>
                      <span className="text-[11px] text-[#646870]">
                        Lames mélèze + garde-corps verre
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.hasTerrace}
                      onChange={(e) => update({ hasTerrace: e.target.checked })}
                      className="h-4 w-4 accent-[#9A5B25]"
                    />
                  </label>

                  {config.hasTerrace && (
                    <div>
                      <div className="flex justify-between text-xs text-[#5A5E66]">
                        <span>Profondeur terrasse</span>
                        <span className="font-mono font-semibold tabular-nums text-[#1C1E21]">
                          {config.terraceDepth.toFixed(1)} m ({(config.widthM * config.terraceDepth).toFixed(1)} m²)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1.5}
                        max={5.0}
                        step={0.1}
                        value={config.terraceDepth}
                        onChange={(e) => update({ terraceDepth: parseFloat(e.target.value) })}
                        className="mt-1 w-full accent-[#9A5B25]"
                      />
                    </div>
                  )}

                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E4E2DC] p-3">
                    <div>
                      <span className="block text-xs font-semibold text-[#1C1E21]">
                        Ajouter un balcon en façade
                      </span>
                      <span className="text-[11px] text-[#646870]">
                        Balcon filant panoramique
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.hasBalcony}
                      onChange={(e) => update({ hasBalcony: e.target.checked })}
                      className="h-4 w-4 accent-[#9A5B25]"
                    />
                  </label>
                </div>
              </>
            )}

            {activeTab === 'interieur' && (
              <>
                {/* Interior Layout & Partitioning */}
                <div className="space-y-3">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Agencement intérieur sur-mesure
                  </span>

                  <div>
                    <div className="flex justify-between text-xs text-[#5A5E66]">
                      <span>Répartition Séjour / Nuit</span>
                      <span className="font-mono font-semibold tabular-nums text-[#1C1E21]">
                        {livingRatioPct}% / {100 - livingRatioPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={75}
                      step={1}
                      value={livingRatioPct}
                      onChange={(e) =>
                        update({ livingRatioPct: parseInt(e.target.value, 10) })
                      }
                      className="mt-1 w-full accent-[#9A5B25]"
                    />
                    <p className="mt-0.5 text-[11px] text-[#646870]">
                      Séjour {(exactSurface * (livingRatioPct / 100)).toFixed(1)} m² · Espace nuit{' '}
                      {(exactSurface * (1 - livingRatioPct / 100)).toFixed(1)} m²
                    </p>
                  </div>

                  <div>
                    <span className="block text-[11px] font-medium text-[#5A5E66]">
                      Configuration cuisine
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'lineaire', label: 'Linéaire' },
                          { id: 'L', label: 'En L' },
                          { id: 'ilot', label: 'Avec îlot' },
                        ] as const
                      ).map((kl) => (
                        <button
                          key={kl.id}
                          type="button"
                          onClick={() => update({ kitchenLayout: kl.id })}
                          className={`rounded-lg border px-2 py-1.5 text-xs font-medium ${
                            kitchenLayout === kl.id
                              ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                              : 'border-[#E4E2DC] text-[#4E525A]'
                          }`}
                        >
                          {kl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-medium text-[#5A5E66]">
                      Position du poêle à bois
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'left', label: 'Gauche' },
                          { id: 'center', label: 'Centre' },
                          { id: 'right', label: 'Droite' },
                        ] as const
                      ).map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => update({ stovePosition: sp.id })}
                          className={`rounded-lg border px-2 py-1.5 text-xs font-medium ${
                            stovePosition === sp.id
                              ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                              : 'border-[#E4E2DC] text-[#4E525A]'
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Ambiance intérieure (visible en mode Coupe)
                  </span>
                  <div className="space-y-1.5">
                    {(
                      [
                        {
                          id: 'nordic-light',
                          label: 'Nordique Clair',
                          desc: 'Lambris épicéa blanchi et parquet chêne clair',
                        },
                        {
                          id: 'alpine-warm',
                          label: 'Alpin Chaleureux',
                          desc: 'Bois miel naturel, poutres apparentes et textile lin',
                        },
                        {
                          id: 'contemporary-dark',
                          label: 'Contemporain Ardoise',
                          desc: 'Parois gris anthracite, chêne fumé et acier noir',
                        },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => update({ interiorStyle: st.id })}
                        className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                          config.interiorStyle === st.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10'
                            : 'border-[#E4E2DC] hover:bg-[#FAF9F5]'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#1C1E21]">{st.label}</div>
                        <div className="text-[11px] text-[#646870]">{st.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Équipements & Confort
                  </span>
                  {(
                    [
                      { key: 'woodStove', label: 'Poêle à bois & conduit', price: '4 600 €' },
                      { key: 'heatPump', label: 'Pompe à chaleur réversible', price: '7 400 €' },
                      { key: 'solarPanels', label: 'Panneaux solaires 3 kWc', price: '6 800 €' },
                      { key: 'sauna', label: 'Sauna cèdre intégré', price: '5 900 €' },
                      { key: 'domotique', label: 'Domotique pilotage à distance', price: '2 400 €' },
                    ] as const
                  ).map((eq) => (
                    <label
                      key={eq.key}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E4E2DC] px-3 py-2.5 hover:bg-[#FAF9F5]"
                    >
                      <span className="text-xs font-medium text-[#1C1E21]">{eq.label}</span>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] text-[#646870]">+{eq.price}</span>
                        <input
                          type="checkbox"
                          checked={config.equipment[eq.key]}
                          onChange={(e) =>
                            update({
                              equipment: {
                                ...config.equipment,
                                [eq.key]: e.target.checked,
                              },
                            })
                          }
                          className="h-4 w-4 accent-[#9A5B25]"
                        />
                      </div>
                    </label>
                  ))}
                </div>

                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Formule de réalisation
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'kit', label: 'Kit Auto-constr.' },
                        { id: 'montage', label: 'Hors d’eau' },
                        { id: 'cle-en-main', label: 'Clés en main' },
                      ] as const
                    ).map((dm) => (
                      <button
                        key={dm.id}
                        type="button"
                        onClick={() => update({ deliveryMode: dm.id })}
                        className={`rounded-lg border px-2 py-2 text-center text-xs font-medium ${
                          config.deliveryMode === dm.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 text-[#9A5B25]'
                            : 'border-[#E4E2DC] text-[#4E525A]'
                        }`}
                      >
                        {dm.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
