import React, { useState } from 'react';
import { Compass, Download, Layers, Maximize2 } from 'lucide-react';
import { ChaletConfig } from '../types/chalet';
import { generatePlanPdf } from '../utils/pdfGenerator';

interface FloorPlan2DProps {
  config: ChaletConfig;
}

export const FloorPlan2D: React.FC<FloorPlan2DProps> = ({ config }) => {
  const [showDimensions, setShowDimensions] = useState(true);
  const [showFurniture, setShowFurniture] = useState(true);
  const [showNetworks, setShowNetworks] = useState(false);

  const W = config.widthM;
  const D = config.depthM;
  const terraceD = config.hasTerrace ? config.terraceDepth : 0;
  const totalSurface = Math.round(W * D);
  const terraceSurface = Math.round(W * terraceD);

  // SVG scaling into 720x480 architectural sheet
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

  const wallPx = Math.max(5, (config.wallThickness / 1000) * scale);
  const hasBedrooms = config.bedrooms > 0;
  const livingRatio = hasBedrooms ? 0.58 : 1.0;
  const livingW = wPx * livingRatio;
  const nightW = wPx - livingW;

  const nightSlots = Math.max(1, config.bedrooms + config.bathrooms);
  const slotH = dPx / nightSlots;

  const livingSqm = Math.round(totalSurface * livingRatio);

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
            Cotations ({W.toFixed(1)}×{D.toFixed(1)} m)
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
              <path
                d="M 16 0 L 0 0 0 16"
                fill="none"
                stroke="#EFECE4"
                strokeWidth="0.7"
              />
            </pattern>
            <pattern id="terrace-slats" width="12" height="8" patternUnits="userSpaceOnUse">
              <line x1="0" y1="8" x2="12" y2="8" stroke="#D8C7B2" strokeWidth="0.9" />
            </pattern>
          </defs>

          {/* Architectural grid sheet */}
          <rect x="0" y="0" width="720" height="470" fill="#FCFBF8" />
          <rect x="16" y="16" width="688" height="438" fill="url(#grid-small)" stroke="#E4E2DC" />

          {/* Terrace area */}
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
                TERRASSE BOIS · {terraceSurface} m²
              </text>
            </g>
          )}

          {/* Balcony overhang indicator */}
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

          {/* Chalet Interior Floor */}
          <rect
            x={originX}
            y={originY}
            width={wPx}
            height={dPx}
            fill="#F6F2EA"
            stroke="#1C1E21"
            strokeWidth={wallPx}
          />

          {/* L-Shape extension footprint */}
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

          {/* Mezzanine dashed boundary */}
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

          {/* Interior partitions & room labels */}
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
                ~{livingSqm} m²
              </text>

              {Array.from({ length: nightSlots }).map((_, idx) => {
                const ry = originY + idx * slotH;
                const isBedroom = idx < config.bedrooms;
                const title = isBedroom
                  ? `CHAMBRE ${idx + 1}`
                  : `SALLE D'EAU ${idx - config.bedrooms + 1}`;
                const roomSqm = Math.max(
                  4,
                  Math.round((totalSurface - livingSqm) / nightSlots)
                );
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
                    {/* Door swing */}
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
                      ~{roomSqm} m²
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
                {totalSurface} m²
              </text>
            </g>
          )}

          {/* Furniture layer */}
          {showFurniture && (
            <g opacity="0.72">
              {/* Kitchen counter top-left */}
              <rect
                x={originX + 10}
                y={originY + 10}
                width={Math.min(110, livingW * 0.45)}
                height={24}
                fill="#E2DDD2"
                stroke="#857E70"
                strokeWidth="1"
              />
              {/* Sofa bottom-left */}
              <rect
                x={originX + 16}
                y={originY + dPx * 0.52}
                width={64}
                height={30}
                rx="2"
                fill="#DDD6C7"
                stroke="#857E70"
                strokeWidth="1"
              />
              {/* Dining table */}
              <rect
                x={originX + livingW * 0.55}
                y={originY + 26}
                width={44}
                height={28}
                rx="2"
                fill="#DDD6C7"
                stroke="#857E70"
                strokeWidth="1"
              />
              {/* Wood stove */}
              {config.equipment.woodStove && (
                <circle
                  cx={originX + 26}
                  cy={originY + dPx - 24}
                  r="10"
                  fill="#9A5B25"
                  fillOpacity="0.25"
                  stroke="#9A5B25"
                  strokeWidth="1.4"
                />
              )}
              {/* Sauna cabin */}
              {config.equipment.sauna && (
                <rect
                  x={originX + livingW - 58}
                  y={originY + dPx - 52}
                  width={48}
                  height={42}
                  fill="#C49A6C"
                  fillOpacity="0.3"
                  stroke="#9A5B25"
                  strokeWidth="1.2"
                />
              )}
            </g>
          )}

          {/* Electrical & Plumbing schematic layer */}
          {showNetworks && (
            <g>
              {/* Electrical circuit */}
              <polyline
                points={`${originX + 14},${originY + 14} ${originX + wPx - 14},${originY + 14} ${
                  originX + wPx - 14
                },${originY + dPx - 14}`}
                fill="none"
                stroke="#D97706"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              {/* Plumbing lines */}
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

          {/* Front Panoramic Windows & Entrance Door Markers */}
          <rect
            x={originX + wPx * 0.16}
            y={originY + dPx - wallPx / 2}
            width={wPx * 0.42}
            height={wallPx}
            fill="#88B4D4"
          />
          <rect
            x={originX + wPx * 0.68}
            y={originY + dPx - wallPx / 2}
            width={28}
            height={wallPx}
            fill="#9A5B25"
          />

          {/* Dimension Cotations */}
          {showDimensions && (
            <g className="font-mono text-[11px]">
              {/* Top width dimension */}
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
                {W.toFixed(2)} m
              </text>

              {/* Left depth dimension */}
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

          {/* Legend & North Compass */}
          <g transform="translate(650, 56)">
            <circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke="#D8D4CA" />
            <polygon points="0,-12 4,3 0,0 -4,3" fill="#9A5B25" />
            <text x="0" y="13" textAnchor="middle" className="fill-[#1C1E21] text-[9px] font-bold">
              N
            </text>
          </g>

          <g transform="translate(32, 434)" className="text-[10px]">
            <text x="0" y="0" className="fill-[#5A5E66] font-mono">
              Échelle indicative 1:50 · Épaisseur murs {config.wallThickness} mm · Surface habitable {totalSurface} m²
            </text>
          </g>
        </svg>

        {showNetworks && (
          <div className="mt-3 flex flex-wrap items-center gap-6 border-t border-[#ECEAE4] pt-3 text-xs text-[#4E525A]">
            <span className="flex items-center gap-2">
              <span className="inline-block h-2 w-5 bg-[#D97706]" />
              Réseau électrique NF C 15-100 & tableau principal
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block h-2 w-5 bg-[#0284C7]" />
              Nourrices plomberie multicouche & évacuations
            </span>
          </div>
        )}
      </div>

      {/* Quick spatial KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#646870]">
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Surface habitable</span>
          </div>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1C1E21]">
            {totalSurface} m²
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#646870]">
            <Compass className="h-3.5 w-3.5" />
            <span>Emprise extérieure</span>
          </div>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1C1E21]">
            {totalSurface + terraceSurface} m²
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
          <p className="text-xs text-[#646870]">Hauteur sous plafond</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1C1E21]">
            {config.wallHeightM.toFixed(2)} m
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E2DC] bg-white p-4">
          <p className="text-xs text-[#646870]">Section des murs</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1C1E21]">
            {config.wallThickness} mm
          </p>
        </div>
      </div>
    </div>
  );
};
