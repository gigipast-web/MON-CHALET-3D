import React from 'react';
import { Check, Layers, Shield, Thermometer, Trees } from 'lucide-react';
import {
  GLAZING_OPTIONS,
  INSULATION_OPTIONS,
  MATERIAL_CRAFT_IMAGE,
  ROOF_MATERIALS,
  WALL_THICKNESS_OPTIONS,
  WOOD_COLORS,
  WOOD_ESSENCES,
  formatEUR,
} from '../data/chaletData';
import { ChaletConfig, QuoteBreakdown } from '../types/chalet';
import { FloorPlan2D } from './FloorPlan2D';

interface PlansAndMaterialsViewProps {
  mode: 'plans' | 'materiaux';
  onModeChange: (m: 'plans' | 'materiaux') => void;
  config: ChaletConfig;
  quote: QuoteBreakdown;
  onChange: (next: ChaletConfig) => void;
  onGoToBuilder: () => void;
  onGoToQuote: () => void;
}

export const PlansAndMaterialsView: React.FC<PlansAndMaterialsViewProps> = ({
  mode,
  onModeChange,
  config,
  quote,
  onChange,
  onGoToBuilder,
  onGoToQuote,
}) => {
  const update = (patch: Partial<ChaletConfig>) => onChange({ ...config, ...patch });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      {/* Header + Clean Segmented Sub-Navigation */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E4E2DC] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#9A5B25]">
            Ingénierie & Spécifications · {config.projectName}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1E21] sm:text-4xl">
            {mode === 'plans'
              ? 'Plans intérieurs, coupes & dimensions'
              : 'Matériaux, isolation & performances'}
          </h1>
          <p className="max-w-2xl text-sm text-[#5A5E66]">
            {mode === 'plans'
              ? 'Visualisez la distribution exacte des pièces, les cotations et les réseaux techniques générés depuis votre modèle 3D.'
              : 'Sélectionnez vos essences de bois, votre épaisseur de mur et votre isolation : chaque choix met à jour la 3D et le devis en direct.'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#E4E2DC] bg-white p-1">
          <button
            type="button"
            onClick={() => onModeChange('plans')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'plans'
                ? 'bg-[#1C1E21] text-white'
                : 'text-[#5A5E66] hover:text-[#1C1E21]'
            }`}
          >
            Plans 2D & Cotations
          </button>
          <button
            type="button"
            onClick={() => onModeChange('materiaux')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'materiaux'
                ? 'bg-[#1C1E21] text-white'
                : 'text-[#5A5E66] hover:text-[#1C1E21]'
            }`}
          >
            Matériaux & Isolation
          </button>
        </div>
      </div>

      {mode === 'plans' ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <FloorPlan2D config={config} />
          </div>

          <div className="space-y-5 lg:col-span-4">
            {/* Facade Elevation Preview SVG */}
            <div className="rounded-xl border border-[#E4E2DC] bg-white p-5">
              <h2 className="font-display text-base font-semibold text-[#1C1E21]">
                Élévation façade principale
              </h2>
              <p className="mt-1 text-xs text-[#646870]">
                Profil {config.roofType} · Hauteur murs {config.wallHeightM.toFixed(1)} m
              </p>

              <svg viewBox="0 0 320 175" className="mt-4 w-full rounded-lg border border-[#EFECE4] bg-[#FCFBF8]">
                {/* Ground line */}
                <line x1="16" y1="145" x2="304" y2="145" stroke="#8C877C" strokeWidth="1.5" />
                {/* Plinth */}
                <rect x="48" y="137" width="224" height="8" fill="#8D8F92" />
                {/* Wall elevation */}
                <rect
                  x="52"
                  y="75"
                  width="216"
                  height="62"
                  fill={WOOD_COLORS.find((c) => c.id === config.woodColor)?.hex || '#B87A44'}
                  stroke="#1C1E21"
                  strokeWidth="1.5"
                />
                {/* Roof silhouette */}
                {config.roofType === 'flat' ? (
                  <rect x="44" y="63" width="232" height="12" fill="#2C3036" />
                ) : config.roofType === 'mono' ? (
                  <polygon points="44,75 276,55 276,75" fill="#2C3036" />
                ) : (
                  <polygon
                    points={`42,75 160,${config.roofType === 'alpine-steep' ? 22 : 38} 278,75`}
                    fill="#2C3036"
                  />
                )}
                {/* Panoramic glass & entrance door */}
                <rect x="74" y="88" width="110" height="49" fill="#B9D5E8" stroke="#1C1E21" strokeWidth="1.5" />
                <rect x="206" y="92" width="26" height="45" fill="#5D3E25" stroke="#1C1E21" strokeWidth="1.5" />
                {/* Dimension callout */}
                <text x="160" y="164" textAnchor="middle" className="fill-[#4E525A] font-mono text-[10px]">
                  Façade {config.widthM.toFixed(1)} m × H. faîtage {(config.wallHeightM + 1.8).toFixed(1)} m
                </text>
              </svg>
            </div>

            {/* Technical Spec Summary */}
            <div className="rounded-xl border border-[#E4E2DC] bg-white p-5 space-y-4">
              <h2 className="font-display text-base font-semibold text-[#1C1E21]">
                Fiche technique du dossier
              </h2>
              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between border-b border-[#F2F0EA] pb-2">
                  <dt className="text-[#646870]">Volume architectural</dt>
                  <dd className="font-medium text-[#1C1E21]">{config.shape}</dd>
                </div>
                <div className="flex justify-between border-b border-[#F2F0EA] pb-2">
                  <dt className="text-[#646870]">Distribution</dt>
                  <dd className="font-medium text-[#1C1E21]">
                    {config.bedrooms} ch. · {config.bathrooms} sdb
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#F2F0EA] pb-2">
                  <dt className="text-[#646870]">Ossature & Isolation</dt>
                  <dd className="font-medium text-[#1C1E21]">
                    {config.wallThickness} mm · {quote.thermalRating}
                  </dd>
                </div>
                <div className="flex justify-between pb-1">
                  <dt className="text-[#646870]">Estimation TTC</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#9A5B25]">
                    {formatEUR(quote.totalTTC)}
                  </dd>
                </div>
              </dl>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onGoToBuilder}
                  className="rounded-lg border border-[#D8D4CA] px-3 py-2 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC]"
                >
                  Modifier en 3D
                </button>
                <button
                  type="button"
                  onClick={onGoToQuote}
                  className="rounded-lg bg-[#1C1E21] px-3 py-2 text-xs font-semibold text-white hover:bg-[#34383E]"
                >
                  Voir le devis
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Editorial Craft Banner */}
          <div className="grid items-stretch gap-6 rounded-2xl border border-[#E4E2DC] bg-white p-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between space-y-4 lg:col-span-6">
              <div>
                <p className="text-xs font-medium text-[#9A5B25]">Sélection active</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1E21]">
                  Composez votre enveloppe thermique et esthétique
                </h2>
                <p className="mt-2 text-sm text-[#5A5E66]">
                  Cliquez sur n’importe quel matériau ci-dessous pour l’appliquer immédiatement à
                  votre chalet. Tous nos bois sont séchés en séchoir (14% d’humidité) et certifiés
                  PEFC.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F0EEE8] pt-4">
                <div>
                  <p className="text-xs text-[#646870]">Impact sur votre estimation TTC</p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#1C1E21]">
                    {formatEUR(quote.totalTTC)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onGoToBuilder}
                  className="rounded-lg bg-[#9A5B25] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#824B1D] whitespace-nowrap shrink-0"
                >
                  Voir le rendu en 3D
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#EAE6DC] lg:col-span-6">
              <img
                src={MATERIAL_CRAFT_IMAGE}
                alt="Échantillons bois, zinc et triple vitrage"
                referrerPolicy="no-referrer"
                className="h-64 w-full object-cover lg:h-full"
              />
            </div>
          </div>

          {/* 1. Wood Essences */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Trees className="h-5 w-5 text-[#9A5B25]" />
              <h3 className="font-display text-xl font-semibold text-[#1C1E21]">
                01. Essences de bardage extérieur
              </h3>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {WOOD_ESSENCES.map((wood) => {
                const selected = config.woodType === wood.id;
                return (
                  <button
                    key={wood.id}
                    type="button"
                    onClick={() => update({ woodType: wood.id })}
                    className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                      selected
                        ? 'border-[#9A5B25] bg-[#9A5B25]/6'
                        : 'border-[#E4E2DC] bg-white hover:border-[#C5C0B4]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-[#1C1E21]">
                          {wood.label}
                        </span>
                        {selected && <Check className="h-4 w-4 shrink-0 text-[#9A5B25]" />}
                      </div>
                      <p className="mt-1 text-[11px] text-[#646870]">{wood.origin}</p>
                      <p className="mt-3 text-xs leading-relaxed text-[#52565E]">
                        {wood.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#F0EEE8] pt-3 text-xs">
                      <span className="font-mono text-[#646870]">
                        {wood.density} · {wood.lifespan}
                      </span>
                      <span className="font-mono font-semibold text-[#1C1E21]">
                        {wood.pricePerSqmHT === 0 ? 'Base' : `+${wood.pricePerSqmHT} €/m²`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Wall Thickness & Insulation */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-[#9A5B25]" />
                <h3 className="font-display text-xl font-semibold text-[#1C1E21]">
                  02. Section d’ossature & épaisseur des murs
                </h3>
              </div>
              <div className="space-y-3">
                {WALL_THICKNESS_OPTIONS.map((wt) => {
                  const selected = config.wallThickness === wt.value;
                  return (
                    <button
                      key={wt.value}
                      type="button"
                      onClick={() => update({ wallThickness: wt.value })}
                      className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                        selected
                          ? 'border-[#9A5B25] bg-[#9A5B25]/6'
                          : 'border-[#E4E2DC] bg-white hover:border-[#C5C0B4]'
                      }`}
                    >
                      <div>
                        <p className="font-display text-sm font-semibold text-[#1C1E21]">
                          {wt.label}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A5E66]">{wt.usage}</p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#9A5B25]">
                        {wt.uValue}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Thermometer className="h-5 w-5 text-[#9A5B25]" />
                <h3 className="font-display text-xl font-semibold text-[#1C1E21]">
                  03. Isolation thermique & acoustique
                </h3>
              </div>
              <div className="space-y-3">
                {INSULATION_OPTIONS.map((ins) => {
                  const selected = config.insulation === ins.id;
                  return (
                    <button
                      key={ins.id}
                      type="button"
                      onClick={() => update({ insulation: ins.id })}
                      className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                        selected
                          ? 'border-[#9A5B25] bg-[#9A5B25]/6'
                          : 'border-[#E4E2DC] bg-white hover:border-[#C5C0B4]'
                      }`}
                    >
                      <div>
                        <p className="font-display text-sm font-semibold text-[#1C1E21]">
                          {ins.label}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A5E66]">{ins.description}</p>
                      </div>
                      <div className="shrink-0 text-right font-mono text-xs">
                        <p className="font-semibold text-[#1C1E21]">{ins.rValue}</p>
                        <p className="text-[#646870]">{ins.acoustic}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Roofing & Glazing */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-[#9A5B25]" />
                <h3 className="font-display text-xl font-semibold text-[#1C1E21]">
                  04. Couverture de toiture
                </h3>
              </div>
              <div className="space-y-3">
                {ROOF_MATERIALS.map((rm) => {
                  const selected = config.roofMaterial === rm.id;
                  return (
                    <button
                      key={rm.id}
                      type="button"
                      onClick={() => update({ roofMaterial: rm.id })}
                      className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                        selected
                          ? 'border-[#9A5B25] bg-[#9A5B25]/6'
                          : 'border-[#E4E2DC] bg-white hover:border-[#C5C0B4]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-8 w-8 shrink-0 rounded-md border border-black/15"
                          style={{ backgroundColor: rm.colorHex }}
                        />
                        <div>
                          <p className="font-display text-sm font-semibold text-[#1C1E21]">
                            {rm.label}
                          </p>
                          <p className="text-xs text-[#5A5E66]">{rm.description}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#1C1E21] whitespace-nowrap">
                        {rm.pricePerSqmHT} €/m²
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#1C1E21]">
                05. Menuiseries & Vitrages
              </h3>
              <div className="space-y-3">
                {GLAZING_OPTIONS.map((gl) => {
                  const selected = config.glazing === gl.id;
                  return (
                    <button
                      key={gl.id}
                      type="button"
                      onClick={() => update({ glazing: gl.id })}
                      className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                        selected
                          ? 'border-[#9A5B25] bg-[#9A5B25]/6'
                          : 'border-[#E4E2DC] bg-white hover:border-[#C5C0B4]'
                      }`}
                    >
                      <div>
                        <p className="font-display text-sm font-semibold text-[#1C1E21]">
                          {gl.label}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A5E66]">{gl.description}</p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#9A5B25] whitespace-nowrap">
                        {gl.uw}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
