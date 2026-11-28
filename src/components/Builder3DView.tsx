import React, { useState } from 'react';
import {
  BookmarkCheck,
  Calculator,
  Check,
  FileSpreadsheet,
  Home,
  Paintbrush,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  GLAZING_OPTIONS,
  INSULATION_OPTIONS,
  ROOF_MATERIALS,
  ROOF_TYPES,
  WALL_THICKNESS_OPTIONS,
  WOOD_COLORS,
  WOOD_ESSENCES,
  formatEUR,
} from '../data/chaletData';
import { ChaletConfig, QuoteBreakdown } from '../types/chalet';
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

  const actualSurface = Math.round(config.widthM * config.depthM);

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
                  HT · {actualSurface} m²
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
                <span>Plans 2D</span>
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
                  { id: 'ouvertures', label: 'Baies/Ext.', icon: Sliders },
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
                {/* Surface Presets */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1E21]">
                      Superficie cible
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#9A5B25]">
                      {actualSurface} m² calculés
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

                {/* Custom Dimensions Sliders */}
                <div className="space-y-3 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Dimensions exactes (en mètres)
                  </span>

                  <div>
                    <div className="flex justify-between text-xs text-[#5A5E66]">
                      <span>Largeur façade</span>
                      <span className="font-mono tabular-nums font-medium text-[#1C1E21]">
                        {config.widthM.toFixed(1)} m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4.5}
                      max={15}
                      step={0.5}
                      value={config.widthM}
                      onChange={(e) => {
                        const widthM = parseFloat(e.target.value);
                        update({ widthM, surface: Math.round(widthM * config.depthM) });
                      }}
                      className="mt-1 w-full accent-[#9A5B25]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#5A5E66]">
                      <span>Profondeur</span>
                      <span className="font-mono tabular-nums font-medium text-[#1C1E21]">
                        {config.depthM.toFixed(1)} m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4.0}
                      max={11}
                      step={0.5}
                      value={config.depthM}
                      onChange={(e) => {
                        const depthM = parseFloat(e.target.value);
                        update({ depthM, surface: Math.round(config.widthM * depthM) });
                      }}
                      className="mt-1 w-full accent-[#9A5B25]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#5A5E66]">
                      <span>Hauteur murs</span>
                      <span className="font-mono tabular-nums font-medium text-[#1C1E21]">
                        {config.wallHeightM.toFixed(1)} m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2.4}
                      max={3.5}
                      step={0.1}
                      value={config.wallHeightM}
                      onChange={(e) => update({ wallHeightM: parseFloat(e.target.value) })}
                      className="mt-1 w-full accent-[#9A5B25]"
                    />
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

                {/* Roof Type & Material */}
                <div className="space-y-2 border-t border-[#F0EEE8] pt-4">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Type de toiture
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {ROOF_TYPES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => update({ roofType: r.id })}
                        className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                          config.roofType === r.id
                            ? 'border-[#9A5B25] bg-[#9A5B25]/10 font-medium text-[#9A5B25]'
                            : 'border-[#E4E2DC] text-[#4E525A] hover:bg-[#FAF9F5]'
                        }`}
                      >
                        <div>{r.label}</div>
                        <div className="text-[10px] text-[#646870]">Pente {r.slope}</div>
                      </button>
                    ))}
                  </div>
                </div>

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
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#1C1E21]">
                    Style des fenêtres & baies vitrées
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
                        <span className="font-mono font-semibold text-[#1C1E21]">
                          {config.terraceDepth} m ({Math.round(config.widthM * config.terraceDepth)} m²)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={4}
                        step={0.5}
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
                <div className="space-y-2">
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
                        { id: 'kit', label: 'Chalet en Kit' },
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
