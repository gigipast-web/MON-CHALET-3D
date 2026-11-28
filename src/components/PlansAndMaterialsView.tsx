import React from 'react';
import { Check, Download, Layers, Shield, Thermometer, Trees } from 'lucide-react';
import {
  ARCHITECTURAL_STYLES,
  GLAZING_OPTIONS,
  INSULATION_OPTIONS,
  MATERIAL_CRAFT_IMAGE,
  ROOF_MATERIALS,
  WALL_THICKNESS_OPTIONS,
  WOOD_COLORS,
  WOOD_ESSENCES,
  calculateStructuralBOM,
  formatEUR,
  getEffectiveArchitecturalStyle,
  getEffectiveOpenings,
  getEffectiveRoofOverhangM,
  getEffectiveRoofPitchDeg,
  getEffectiveStiltHeightM,
} from '../data/chaletData';
import { ChaletConfig, FacadeSide, OpeningKind, QuoteBreakdown } from '../types/chalet';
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

const FACADE_NAMES: Record<FacadeSide, string> = {
  front: 'Avant',
  back: 'Arrière',
  left: 'Gauche',
  right: 'Droite',
};

const OPENING_NAMES: Record<OpeningKind, string> = {
  window: 'Fenêtre',
  bay: 'Baie vitrée',
  door: 'Porte',
};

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

  const bomItems = calculateStructuralBOM(config);
  const openings = getEffectiveOpenings(config);
  const archStyle = getEffectiveArchitecturalStyle(config);
  const archLabel =
    ARCHITECTURAL_STYLES.find((s) => s.id === archStyle)?.label ?? 'Ossature Alpine';
  const stiltM = getEffectiveStiltHeightM(config);
  const pitchDeg = getEffectiveRoofPitchDeg(config);
  const overhangM = getEffectiveRoofOverhangM(config);
  const roofColorHex =
    ROOF_MATERIALS.find((r) => r.id === config.roofMaterial)?.colorHex ?? '#2C3036';

  const perimeter = 2 * (config.widthM + config.depthM);
  const openingsArea = openings.reduce((s, o) => s + o.widthM * o.heightM, 0);
  const netWallArea = Math.max(10, perimeter * config.wallHeightM - openingsArea);
  const pitchRad = (pitchDeg * Math.PI) / 180;
  const roofArea =
    ((config.widthM + overhangM * 2) * (config.depthM + overhangM * 2)) /
    Math.max(0.55, Math.cos(pitchRad));

  const ridgeRiseM =
    config.roofType === 'flat'
      ? 0.25
      : config.roofType === 'mono'
      ? config.depthM * Math.tan(pitchRad)
      : (config.widthM / 2) * Math.tan(pitchRad);
  const ridgeTotalM = config.wallHeightM + ridgeRiseM;

  // Dynamic elevation SVG geometry
  const elevWallW = 200;
  const elevScale = elevWallW / Math.max(4, config.widthM);
  const elevWallH = Math.min(70, Math.max(38, config.wallHeightM * elevScale));
  const elevStiltPx = archStyle === 'louisiane' ? Math.min(20, Math.max(12, stiltM * elevScale)) : 6;
  const elevBaseY = 146 - elevStiltPx;
  const elevWallTopY = elevBaseY - elevWallH;
  const elevWallX = 60;
  const elevOverhangPx = Math.min(26, Math.max(6, overhangM * elevScale));
  const elevRidgePx = Math.min(64, Math.max(10, ridgeRiseM * elevScale));
  const frontOpenings = openings.filter((o) => o.facade === 'front');

  const exportBomCsv = () => {
    const header = ['Lot', 'Désignation', 'Section / Dimensions', 'Quantité', 'Unité'];
    const rows = bomItems.map((b) => [
      b.lot,
      b.designation,
      b.dimensions,
      String(b.quantity),
      b.unit,
    ]);
    const csvContent =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(';'))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeSlug = (config.projectName || 'mon_chalet')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');
    link.href = url;
    link.download = `debit_bois_${safeSlug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      {/* Header + Clean Segmented Sub-Navigation */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E4E2DC] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#9A5B25]">
            Ingénierie & Auto-construction · {config.projectName}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1E21] sm:text-4xl">
            {mode === 'plans'
              ? 'Plans intérieurs, cotes & débit bois'
              : 'Matériaux, isolation & performances'}
          </h1>
          <p className="max-w-2xl text-sm text-[#5A5E66]">
            {mode === 'plans'
              ? 'Consultez les plans cotés au centimètre, l’entraxe ossature bois et votre nomenclature complète de matériaux pour auto-construire avec précision.'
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
            Plans 2D & Débit Bois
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
        <div className="space-y-8">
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
                  Pente {pitchDeg}° · Débord {Math.round(overhangM * 100)} cm · Sablière{' '}
                  {config.wallHeightM.toFixed(2)} m
                </p>

                <svg
                  viewBox="0 0 320 175"
                  className="mt-4 w-full rounded-lg border border-[#EFECE4] bg-[#FCFBF8]"
                >
                  {/* Ground line */}
                  <line x1="16" y1="146" x2="304" y2="146" stroke="#8C877C" strokeWidth="1.5" />
                  {/* Stilts or Plinth */}
                  {archStyle === 'louisiane' ? (
                    <g>
                      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
                        <rect
                          key={i}
                          x={elevWallX + t * (elevWallW - 5)}
                          y={elevBaseY}
                          width="5"
                          height={elevStiltPx}
                          fill="#6E5A47"
                        />
                      ))}
                      <rect x={elevWallX - 4} y={elevBaseY - 3} width={elevWallW + 8} height="4" fill="#8D6E4B" />
                    </g>
                  ) : (
                    <rect
                      x={elevWallX - 3}
                      y={elevBaseY}
                      width={elevWallW + 6}
                      height={elevStiltPx}
                      fill={archStyle === 'africain' ? '#9B6446' : '#8D8F92'}
                    />
                  )}
                  {/* Wall elevation */}
                  <rect
                    x={elevWallX}
                    y={elevWallTopY}
                    width={elevWallW}
                    height={elevWallH}
                    fill={WOOD_COLORS.find((c) => c.id === config.woodColor)?.hex || '#B87A44'}
                    stroke="#1C1E21"
                    strokeWidth="1.4"
                  />
                  {/* Horizontal log lines for Rondins */}
                  {archStyle === 'rondins' &&
                    Array.from({ length: 8 }).map((_, idx) => {
                      const ly = elevWallTopY + ((idx + 1) / 9) * elevWallH;
                      return (
                        <line
                          key={idx}
                          x1={elevWallX - 4}
                          y1={ly}
                          x2={elevWallX + elevWallW + 4}
                          y2={ly}
                          stroke="#5A3A1E"
                          strokeOpacity="0.45"
                          strokeWidth="1"
                        />
                      );
                    })}
                  {/* Roof silhouette */}
                  {config.roofType === 'flat' ? (
                    <rect
                      x={elevWallX - elevOverhangPx}
                      y={elevWallTopY - 10}
                      width={elevWallW + elevOverhangPx * 2}
                      height="10"
                      fill={roofColorHex}
                    />
                  ) : config.roofType === 'mono' ? (
                    <polygon
                      points={`${elevWallX - elevOverhangPx},${elevWallTopY} ${
                        elevWallX + elevWallW + elevOverhangPx
                      },${Math.max(16, elevWallTopY - elevRidgePx)} ${
                        elevWallX + elevWallW + elevOverhangPx
                      },${elevWallTopY}`}
                      fill={roofColorHex}
                    />
                  ) : (
                    <polygon
                      points={`${elevWallX - elevOverhangPx},${elevWallTopY} ${
                        elevWallX + elevWallW / 2
                      },${Math.max(14, elevWallTopY - elevRidgePx)} ${
                        elevWallX + elevWallW + elevOverhangPx
                      },${elevWallTopY}`}
                      fill={roofColorHex}
                    />
                  )}
                  {/* Exact Front Openings */}
                  {frontOpenings.map((op) => {
                    const opW = Math.min(elevWallW - 10, op.widthM * elevScale);
                    const opH = Math.min(elevWallH - 4, op.heightM * elevScale);
                    const opSill = Math.min(elevWallH - opH, op.sillM * elevScale);
                    const opX =
                      elevWallX + (op.offsetPct / 100) * (elevWallW - opW - 8) + 4;
                    const opY = elevBaseY - opSill - opH;
                    return (
                      <rect
                        key={op.id}
                        x={opX}
                        y={opY}
                        width={opW}
                        height={opH}
                        fill={op.kind === 'door' ? '#5D3E25' : '#B9D5E8'}
                        stroke="#1C1E21"
                        strokeWidth="1.2"
                      />
                    );
                  })}
                  {/* Dimension callout */}
                  <text
                    x="160"
                    y="165"
                    textAnchor="middle"
                    className="fill-[#4E525A] font-mono text-[9.5px]"
                  >
                    {archLabel} · {config.widthM.toFixed(2)} m · Faîtage {ridgeTotalM.toFixed(2)} m
                  </text>
                </svg>
              </div>

              {/* Technical Spec Summary */}
              <div className="space-y-4 rounded-xl border border-[#E4E2DC] bg-white p-5">
                <h2 className="font-display text-base font-semibold text-[#1C1E21]">
                  Fiche technique d’exécution
                </h2>
                <dl className="space-y-2.5 text-xs">
                  <div className="flex justify-between border-b border-[#F2F0EA] pb-2">
                    <dt className="text-[#646870]">Style constructif</dt>
                    <dd className="font-medium text-[#1C1E21]">{archLabel}</dd>
                  </div>
                  <div className="flex justify-between border-b border-[#F2F0EA] pb-2">
                    <dt className="text-[#646870]">Périmètre murs</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#1C1E21]">
                      {perimeter.toFixed(2)} m
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#F2F0EA] pb-2">
                    <dt className="text-[#646870]">Surface bardage nette</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#1C1E21]">
                      {netWallArea.toFixed(1)} m²
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#F2F0EA] pb-2">
                    <dt className="text-[#646870]">Surface toiture développée</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#1C1E21]">
                      {roofArea.toFixed(1)} m²
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#F2F0EA] pb-2">
                    <dt className="text-[#646870]">Ossature & Entraxe</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#1C1E21]">
                      {config.wallThickness} mm · {config.studSpacingMm ?? 600} mm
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

          {/* Structural BOM & Openings Schedule for Self-Build */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E2DC] px-5 py-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1C1E21]">
                    Nomenclature Technique & Débit Bois (Auto-construction)
                  </h2>
                  <p className="text-xs text-[#646870]">
                    Quantités calculées automatiquement selon vos cotes ({config.widthM.toFixed(2)}×
                    {config.depthM.toFixed(2)} m), entraxe {config.studSpacingMm ?? 600} mm et{' '}
                    {openings.length} ouvertures.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={exportBomCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1C1E21] px-3.5 py-2 text-xs font-semibold text-[#1C1E21] hover:bg-[#1C1E21] hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Exporter Débit Bois (CSV)</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F5] text-[11px] uppercase tracking-wider text-[#646870]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Lot</th>
                      <th className="px-4 py-3 font-semibold">Désignation</th>
                      <th className="px-4 py-3 font-semibold">Section / Format</th>
                      <th className="px-4 py-3 text-right font-semibold">Quantité</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EEE8]">
                    {bomItems.map((item) => (
                      <tr key={item.id} className="hover:bg-[#FAF9F5]">
                        <td className="px-4 py-2.5 font-medium text-[#9A5B25] whitespace-nowrap">
                          {item.lot}
                        </td>
                        <td className="px-4 py-2.5 font-medium text-[#1C1E21]">
                          {item.designation}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-[#5A5E66] whitespace-nowrap">
                          {item.dimensions}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-[#1C1E21] whitespace-nowrap">
                          {item.quantity} {item.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Openings Schedule */}
            <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white lg:col-span-4">
              <div className="border-b border-[#E4E2DC] px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-[#1C1E21]">
                  Tableau des ouvertures ({openings.length})
                </h2>
                <p className="text-xs text-[#646870]">
                  Cotes tableaux (largeur × hauteur / allège)
                </p>
              </div>
              <div className="divide-y divide-[#F0EEE8]">
                {openings.map((op) => (
                  <div
                    key={op.id}
                    className="flex items-center justify-between px-5 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1C1E21]">
                        {OPENING_NAMES[op.kind]} · Façade {FACADE_NAMES[op.facade]}
                      </p>
                      <p className="text-[11px] text-[#646870]">
                        Allège {Math.round(op.sillM * 100)} cm · Position {op.offsetPct}%
                      </p>
                    </div>
                    <span className="font-mono font-semibold tabular-nums text-[#1C1E21]">
                      {Math.round(op.widthM * 100)} × {Math.round(op.heightM * 100)} cm
                    </span>
                  </div>
                ))}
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
