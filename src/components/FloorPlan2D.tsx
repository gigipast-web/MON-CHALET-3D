import React, { useState } from 'react';
import { Compass, Download, Grid, Layers, Maximize2 } from 'lucide-react';
import { getEffectiveOpenings } from '../data/chaletData';
import { ChaletConfig } from '../types/chalet';
import { generatePlanPdf } from '../utils/pdfGenerator';

interface FloorPlan2DProps {
  config: ChaletConfig;
}

export const FloorPlan2D: React.FC<FloorPlan2DProps> = ({ config }) => {
  const [showDimensions, setShowDimensions] = useState(true);
  const [showFurniture, setShowFurniture] = useState(true);
  const [showStudGrid, setShowStudGrid] = useState(false);
  const [showNetworks, setShowNetworks] = useState(false);

  const W = config.widthM;
  const D = config.depthM;
  const terraceD = config.hasTerrace ? config.terraceDepth : 0;
  const totalSurface = W * D;
  const terraceSurface = W * terraceD;
  const volumeM3 = totalSurface * config.wallHeightM;
  const perimeter = 2 * (W + D);

  const openings = getEffectiveOpenings(config);
  const studSpacingM = (config.studSpacingMm ?? 600) / 1000;

  const padX = 95;
  const padY = 65;
  const maxW = 530;
  const maxH = 340;
  const scale = Math.min(maxW / W, maxH / (D + terraceD));

  const wPx = W * scale;
  const dPx = D * scale;
  const tPx = terraceD * scale;
  const originX = padX + (maxW - wPx) / 2;
  const originY = padY;

  const wallPx = Math.max(6, (config.wallThickness / 1000) * scale);
  const hasBedrooms = config.bedrooms > 0;
  const livingRatio = (config.livingRatioPct ?? 58) / 100;
  const effectiveLivingRatio = hasBedrooms ? livingRatio : 1.0;
  const livingW = wPx * effectiveLivingRatio;
  const nightW = wPx - livingW;

  const nightSlots = Math.max(1, config.bedrooms + config.bathrooms);
  const slotH = dPx / nightSlots;
  const livingSqm = (totalSurface * effectiveLivingRatio).toFixed(1);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E2DC] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDimensions((v) => !v)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showDimensions
                ? 'bg-[#1C1E21] text-white'
                : 'bg-[#F3F1EC] text-[#4E525A] hover:text-[#1C1E21]'
            }`}
          >
            Cotations ({W.toFixed(2)}×{D.toFixed(2)} m)
          </button>
          <button
            type="button"
            onClick={() => setShowFurniture((v) => !v)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showFurniture
                ? 'bg-[#1C1E21] text-white'
                : 'bg-[#F3F1EC] text-[#4E525A] hover:text-[#1C1E21]'
            }`}
          >
            Mobilier
          </button>
          <button
            type="button"
            onClick={() => setShowStudGrid((v) => !v)}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showStudGrid
                ? 'bg-[#9A5B25] text-white'
                : 'bg-[#F3F1EC] text-[#4E525A] hover:text-[#1C1E21]'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            <span>Montants ({config.studSpacingMm ?? 600} mm)</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNetworks((v) => !v)}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showNetworks
                ? 'bg-[#9A5B25] text-white'
                : 'bg-[#F3F1EC] text-[#4E525A] hover:text-[#1C1E21]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Réseaux Élec / Eau</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => generatePlanPdf(config)}
          className="flex items-center gap-2 rounded-lg bg-[#9A5B25] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#824B1D] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Télécharger Plan PDF</span>
        </button>
      </div>

      {/* Architectural SVG Blueprint */}
      <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white p-4">
        <svg
          viewBox="0 0 720 470"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Plan architectural 2D du chalet ${config.projectName}`}
        >
          <defs>
            <pattern id="grid-small" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#EFECE4" strokeWidth="0.7" />
            </pattern>
            <pattern id="terrace-slats" width="12" height="8" patternUnits="userSpaceOnUse">
              <line x1="0" y1="8" x2="12" y2="8" stroke="#D8C7B2" strokeWidth="0.9" />
            </pattern>
          </defs>

          <rect x="0" y="0" width="720" height="470" fill="#FCFBF8" />
          <rect x="16" y="16" width="688" height="438" fill="url(#grid-small)" stroke="#E4E2DC" />

          {/* Terrace */}
          {config.hasTerrace && (
            <g>
              <rect
                x={originX}
                y={originY + dPx}
                width={wPx}
                height={tPx}
                fill="url(#terrace-slats)"
                stroke="#9A5B25"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <text
                x={originX + wPx / 2}
                y={originY + dPx + tPx / 2 + 4}
                textAnchor="middle"
                className="fill-[#9A5B25] text-[11px] font-semibold"
              >
                TERRASSE BOIS · {terraceSurface.toFixed(1)} m²
              </text>
            </g>
          )}

          {config.hasBalcony && (
            <rect
              x={originX + wPx * 0.14}
              y={originY + dPx - 6}
              width={wPx * 0.72}
              height={22}
              fill="none"
              stroke="#4A6B82"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
          )}

          {/* Chalet Perimeter Wall */}
          <rect
            x={originX}
            y={originY}
            width={wPx}
            height={dPx}
            fill="#F6F2EA"
            stroke="#1C1E21"
            strokeWidth={wallPx}
          />

          {/* Stud spacing markers for self-build */}
          {showStudGrid && (
            <g>
              {Array.from({ length: Math.floor(W / studSpacingM) + 1 }).map((_, idx) => {
                const sx = originX + idx * studSpacingM * scale;
                if (sx > originX + wPx) return null;
                return (
                  <g key={`sx-${idx}`}>
                    <rect x={sx - 2} y={originY - wallPx / 2} width={4} height={wallPx} fill="#9A5B25" />
                    <rect x={sx - 2} y={originY + dPx - wallPx / 2} width={4} height={wallPx} fill="#9A5B25" />
                  </g>
                );
              })}
              {Array.from({ length: Math.floor(D / studSpacingM) + 1 }).map((_, idx) => {
                const sy = originY + idx * studSpacingM * scale;
                if (sy > originY + dPx) return null;
                return (
                  <g key={`sy-${idx}`}>
                    <rect x={originX - wallPx / 2} y={sy - 2} width={wallPx} height={4} fill="#9A5B25" />
                    <rect x={originX + wPx - wallPx / 2} y={sy - 2} width={wallPx} height={4} fill="#9A5B25" />
                  </g>
                );
              })}
            </g>
          )}

          {config.shape === 'L-shape' && (
            <g>
              <rect
                x={originX + wPx * 0.58}
                y={originY + dPx}
                width={wPx * 0.42}
                height={Math.min(72, dPx * 0.45)}
                fill="#F6F2EA"
                stroke="#1C1E21"
                strokeWidth={wallPx}
              />
              <text
                x={originX + wPx * 0.79}
                y={originY + dPx + Math.min(72, dPx * 0.45) / 2 + 4}
                textAnchor="middle"
                className="fill-[#1C1E21] text-[10px] font-medium"
              >
                AILE SUITE / SALON
              </text>
            </g>
          )}

          {config.shape === 'mezzanine' && (
            <g>
              <rect
                x={originX + livingW * 0.15}
                y={originY + 8}
                width={livingW * 0.8}
                height={dPx * 0.42}
                fill="none"
                stroke="#9A5B25"
                strokeWidth="1.2"
                strokeDasharray="6 4"
              />
              <text
                x={originX + livingW * 0.55}
                y={originY + 26}
                textAnchor="middle"
                className="fill-[#9A5B25] text-[9.5px] font-medium"
              >
                MEZZANINE HAUTE
              </text>
            </g>
          )}

          {/* Interior Partitions */}
          {hasBedrooms ? (
            <g>
              <line
                x1={originX + livingW}
                y1={originY}
                x2={originX + livingW}
                y2={originY + dPx}
                stroke="#1C1E21"
                strokeWidth="3"
              />
              <text
                x={originX + livingW / 2}
                y={originY + dPx / 2 - 4}
                textAnchor="middle"
                className="fill-[#1C1E21] text-[12px] font-semibold"
              >
                SÉJOUR & CUISINE
              </text>
              <text
                x={originX + livingW / 2}
                y={originY + dPx / 2 + 12}
                textAnchor="middle"
                className="fill-[#646870] text-[10px] font-mono"
              >
                {livingSqm} m²
              </text>

              {Array.from({ length: nightSlots }).map((_, idx) => {
                const ry = originY + idx * slotH;
                const isBedroom = idx < config.bedrooms;
                const title = isBedroom
                  ? `CHAMBRE ${idx + 1}`
                  : `SALLE D'EAU ${idx - config.bedrooms + 1}`;
                const roomSqm = (
                  (totalSurface - parseFloat(livingSqm)) /
                  nightSlots
                ).toFixed(1);
                return (
                  <g key={idx}>
                    {idx > 0 && (
                      <line
                        x1={originX + livingW}
                        y1={ry}
                        x2={originX + wPx}
                        y2={ry}
                        stroke="#1C1E21"
                        strokeWidth="2.5"
                      />
                    )}
                    <path
                      d={`M ${originX + livingW} ${ry + slotH * 0.35} A 18 18 0 0 1 ${
                        originX + livingW + 18
                      } ${ry + slotH * 0.35 + 18}`}
                      fill="none"
                      stroke="#9A5B25"
                      strokeWidth="1"
                    />
                    <text
                      x={originX + livingW + nightW / 2}
                      y={ry + slotH / 2 - 2}
                      textAnchor="middle"
                      className="fill-[#1C1E21] text-[10px] font-semibold"
                    >
                      {title}
                    </text>
                    <text
                      x={originX + livingW + nightW / 2}
                      y={ry + slotH / 2 + 11}
                      textAnchor="middle"
                      className="fill-[#646870] text-[9.5px] font-mono"
                    >
                      {roomSqm} m²
                    </text>
                  </g>
                );
              })}
            </g>
          ) : (
            <g>
              <text
                x={originX + wPx / 2}
                y={originY + dPx / 2 - 4}
                textAnchor="middle"
                className="fill-[#1C1E21] text-[13px] font-semibold"
              >
                ESPACE STUDIO OUVERT
              </text>
              <text
                x={originX + wPx / 2}
                y={originY + dPx / 2 + 12}
                textAnchor="middle"
                className="fill-[#646870] text-[10.5px] font-mono"
              >
                {totalSurface.toFixed(1)} m²
              </text>
            </g>
          )}

          {/* Furniture layer */}
          {showFurniture && (
            <g opacity="0.75">
              {/* Kitchen according to layout */}
              <rect
                x={originX + 10}
                y={originY + 10}
                width={Math.min(110, livingW * 0.5)}
                height={22}
                fill="#E2DDD2"
                stroke="#857E70"
                strokeWidth="1"
              />
              {config.kitchenLayout === 'L' && (
                <rect
                  x={originX + 10}
                  y={originY + 32}
                  width={22}
                  height={44}
                  fill="#E2DDD2"
                  stroke="#857E70"
                  strokeWidth="1"
                />
              )}
              {config.kitchenLayout === 'ilot' && (
                <rect
                  x={originX + 24}
                  y={originY + 46}
                  width={68}
                  height={24}
                  fill="#DDD6C7"
                  stroke="#857E70"
                  strokeWidth="1"
                />
              )}

              {/* Sofa */}
              <rect
                x={originX + 18}
                y={originY + dPx * 0.54}
                width={66}
                height={28}
                rx="2"
                fill="#DDD6C7"
                stroke="#857E70"
                strokeWidth="1"
              />

              {/* Wood stove */}
              {config.equipment.woodStove && (
                <circle
                  cx={
                    config.stovePosition === 'center'
                      ? originX + wPx * 0.5
                      : config.stovePosition === 'right'
                      ? originX + livingW - 18
                      : originX + 24
                  }
                  cy={originY + dPx * 0.35}
                  r="9"
                  fill="#9A5B25"
                  fillOpacity="0.3"
                  stroke="#9A5B25"
                  strokeWidth="1.4"
                />
              )}
            </g>
          )}

          {/* Electrical & Plumbing schematic */}
          {showNetworks && (
            <g>
              <polyline
                points={`${originX + 14},${originY + 14} ${originX + wPx - 14},${originY + 14} ${
                  originX + wPx - 14
                },${originY + dPx - 14}`}
                fill="none"
                stroke="#D97706"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              <polyline
                points={`${originX + 45},${originY + 20} ${originX + wPx - 30},${originY + 20} ${
                  originX + wPx - 30
                },${originY + dPx - 24}`}
                fill="none"
                stroke="#0284C7"
                strokeWidth="1.8"
              />
              <circle cx={originX + 14} cy={originY + 14} r="5" fill="#D97706" />
              <circle cx={originX + wPx - 30} cy={originY + dPx - 24} r="5" fill="#0284C7" />
            </g>
          )}

          {/* Exact user-defined openings on all 4 facades */}
          {openings.map((op) => {
            const isHoriz = op.facade === 'front' || op.facade === 'back';
            const facadePx = isHoriz ? wPx : dPx;
            const opPx = Math.min(facadePx - 18, op.widthM * scale);
            const posAlong = (op.offsetPct / 100) * (facadePx - opPx - 12) + 6;
            const fill = op.kind === 'door' ? '#9A5B25' : '#6EA4C8';
            const label = `${Math.round(op.widthM * 100)}×${Math.round(op.heightM * 100)}`;

            if (op.facade === 'front') {
              return (
                <g key={op.id}>
                  <rect
                    x={originX + posAlong}
                    y={originY + dPx - wallPx / 2}
                    width={opPx}
                    height={wallPx}
                    fill={fill}
                  />
                  {showDimensions && (
                    <text
                      x={originX + posAlong + opPx / 2}
                      y={originY + dPx - 10}
                      textAnchor="middle"
                      className="fill-[#1C1E21] font-mono text-[8.5px]"
                    >
                      {label}
                    </text>
                  )}
                </g>
              );
            }
            if (op.facade === 'back') {
              return (
                <g key={op.id}>
                  <rect
                    x={originX + posAlong}
                    y={originY - wallPx / 2}
                    width={opPx}
                    height={wallPx}
                    fill={fill}
                  />
                  {showDimensions && (
                    <text
                      x={originX + posAlong + opPx / 2}
                      y={originY + 14}
                      textAnchor="middle"
                      className="fill-[#1C1E21] font-mono text-[8.5px]"
                    >
                      {label}
                    </text>
                  )}
                </g>
              );
            }
            if (op.facade === 'left') {
              return (
                <g key={op.id}>
                  <rect
                    x={originX - wallPx / 2}
                    y={originY + posAlong}
                    width={wallPx}
                    height={opPx}
                    fill={fill}
                  />
                </g>
              );
            }
            return (
              <g key={op.id}>
                <rect
                  x={originX + wPx - wallPx / 2}
                  y={originY + posAlong}
                  width={wallPx}
                  height={opPx}
                  fill={fill}
                />
              </g>
            );
          })}

          {/* Dimension Cotations */}
          {showDimensions && (
            <g className="font-mono text-[11px]">
              <line
                x1={originX}
                y1={originY - 22}
                x2={originX + wPx}
                y2={originY - 22}
                stroke="#4E525A"
                strokeWidth="1"
              />
              <line
                x1={originX}
                y1={originY - 28}
                x2={originX}
                y2={originY - 16}
                stroke="#4E525A"
                strokeWidth="1"
              />
              <line
                x1={originX + wPx}
                y1={originY - 28}
                x2={originX + wPx}
                y2={originY - 16}
                stroke="#4E525A"
                strokeWidth="1"
              />
              <text
                x={originX + wPx / 2}
                y={originY - 28}
                textAnchor="middle"
                className="fill-[#1C1E21] font-medium"
              >
                {W.toFixed(2)} m ({Math.round(W * 100)} cm)
              </text>

              <line
                x1={originX - 24}
                y1={originY}
                x2={originX - 24}
                y2={originY + dPx}
                stroke="#4E525A"
                strokeWidth="1"
              />
              <line
                x1={originX - 30}
                y1={originY}
                x2={originX - 18}
                y2={originY}
                stroke="#4E525A"
                strokeWidth="1"
              />
              <line
                x1={originX - 30}
                y1={originY + dPx}
                x2={originX - 18}
                y2={originY + dPx}
                stroke="#4E525A"
                strokeWidth="1"
              />
              <text
                x={originX - 34}
                y={originY + dPx / 2 + 4}
                textAnchor="end"
                className="fill-[#1C1E21] font-medium"
              >
                {D.toFixed(2)} m
              </text>
            </g>
          )}

          {/* North Compass */}
          <g transform="translate(650, 56)">
            <circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke="#D8D4CA" />
            <polygon points="0,-12 4,3 0,0 -4,3" fill="#9A5B25" />
            <text x="0" y="13" textAnchor="middle" className="fill-[#1C1E21] text-[9px] font-bold">
              N
            </text>
          </g>

          <g transform="translate(32, 436)" className="text-[10px]">
            <text x="0" y="0" className="fill-[#5A5E66] font-mono">
              Échelle 1:50 · Murs {config.wallThickness} mm · Entraxe {config.studSpacingMm ?? 600} mm · {openings.length} ouvertures
            </text>
          </g>
        </svg>
      </div>

      {/* Exact Engineering KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#646870]">
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Surface habitable</span>
          </div>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1C1E21]">
            {totalSurface.toFixed(2)} m²
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#646870]">
            <Compass className="h-3.5 w-3.5" />
            <span>Périmètre murs</span>
          </div>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1C1E21]">
            {perimeter.toFixed(2)} m
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
          <p className="text-xs text-[#646870]">Volume intérieur</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1C1E21]">
            {volumeM3.toFixed(1)} m³
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
          <p className="text-xs text-[#646870]">Entraxe ossature</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1C1E21]">
            {config.studSpacingMm ?? 600} mm
          </p>
        </div>
      </div>
    </div>
  );
};
