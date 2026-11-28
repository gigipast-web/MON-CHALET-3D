import { jsPDF } from 'jspdf';
import {
  ARCHITECTURAL_STYLES,
  GLAZING_OPTIONS,
  INSULATION_OPTIONS,
  ROOF_MATERIALS,
  ROOF_TYPES,
  WOOD_COLORS,
  WOOD_ESSENCES,
  calculateStructuralBOM,
  formatEUR,
  getEffectiveArchitecturalStyle,
  getEffectiveOpenings,
  getEffectiveRoofOverhangM,
  getEffectiveRoofPitchDeg,
} from '../data/chaletData';
import { ChaletConfig, FacadeSide, OpeningKind, QuoteBreakdown } from '../types/chalet';

const FACADE_FR: Record<FacadeSide, string> = {
  front: 'Avant',
  back: 'Arrière',
  left: 'Gauche',
  right: 'Droite',
};

const KIND_FR: Record<OpeningKind, string> = {
  window: 'Fenêtre',
  bay: 'Baie vitrée',
  door: 'Porte',
};

export function generateQuotePdf(
  config: ChaletConfig,
  quote: QuoteBreakdown,
  reference = 'MC3D-DEVIS-2026'
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const surface = (config.widthM * config.depthM).toFixed(2);
  const pitchDeg = getEffectiveRoofPitchDeg(config);
  const overhangCm = Math.round(getEffectiveRoofOverhangM(config) * 100);
  const openings = getEffectiveOpenings(config);

  // Header band
  doc.setFillColor(28, 30, 33);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('MON CHALET 3D', 16, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(214, 211, 203);
  doc.text('Architecture Bois Sur-Mesure · Conception & Auto-construction', 16, 22);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(`DEVIS N° ${reference}`, 194, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Date : ${new Date().toLocaleDateString('fr-FR')}`, 194, 22, {
    align: 'right',
  });

  // Project summary box
  doc.setFillColor(247, 246, 242);
  doc.setDrawColor(228, 226, 220);
  doc.roundedRect(16, 40, 178, 36, 2, 2, 'FD');

  doc.setTextColor(28, 30, 33);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  const archLabel =
    ARCHITECTURAL_STYLES.find((s) => s.id === getEffectiveArchitecturalStyle(config))?.label ??
    'Ossature Alpine';
  doc.text(`Projet : ${config.projectName || 'Mon Chalet Sur-Mesure'} · ${archLabel}`, 22, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(75, 80, 86);
  const woodLabel = WOOD_ESSENCES.find((w) => w.id === config.woodType)?.label ?? config.woodType;
  const colorLabel = WOOD_COLORS.find((c) => c.id === config.woodColor)?.label ?? config.woodColor;
  const roofLabel = ROOF_TYPES.find((r) => r.id === config.roofType)?.label ?? config.roofType;
  const roofMatLabel =
    ROOF_MATERIALS.find((r) => r.id === config.roofMaterial)?.label ?? config.roofMaterial;

  doc.text(
    `Surface : ${surface} m² (${config.widthM.toFixed(2)} m × ${config.depthM.toFixed(2)} m) · Sablière : ${config.wallHeightM.toFixed(2)} m · Entraxe : ${config.studSpacingMm ?? 600} mm`,
    22,
    55
  );
  doc.text(
    `Distribution : ${config.bedrooms} chambre(s), ${config.bathrooms} salle(s) d’eau · ${openings.length} ouvertures · Forme : ${config.shape}`,
    22,
    61
  );
  doc.text(
    `Enveloppe : ${woodLabel} (${colorLabel}) · ${roofLabel} (${pitchDeg}°, débord ${overhangCm} cm) / ${roofMatLabel}`,
    22,
    67
  );

  // Table header
  let y = 84;
  doc.setFillColor(28, 30, 33);
  doc.rect(16, y, 178, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('POSTE ARCHITECTURAL', 20, y + 5.5);
  doc.text('DÉTAIL TECHNIQUE', 95, y + 5.5);
  doc.text('MONTANT HT', 190, y + 5.5, { align: 'right' });

  y += 12;
  doc.setFont('helvetica', 'normal');

  quote.items.forEach((item, index) => {
    if (y > 240) {
      doc.addPage();
      y = 20;
    }
    if (index % 2 === 1) {
      doc.setFillColor(250, 249, 246);
      doc.rect(16, y - 4, 178, 11, 'F');
    }

    doc.setTextColor(28, 30, 33);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(item.label.slice(0, 42), 20, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(105, 110, 118);
    doc.text(item.detail.slice(0, 52), 95, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(28, 30, 33);
    doc.text(formatEUR(item.amountHT), 190, y, { align: 'right' });

    y += 11;
  });

  // Totals block
  y += 6;
  doc.setDrawColor(214, 211, 203);
  doc.line(16, y, 194, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(75, 80, 86);
  doc.text('Total Hors Taxes (HT)', 125, y);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(28, 30, 33);
  doc.text(formatEUR(quote.totalHT), 190, y, { align: 'right' });

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(75, 80, 86);
  doc.text(`TVA (${Math.round(quote.tvaRate * 100)}%)`, 125, y);
  doc.text(formatEUR(quote.tvaAmount), 190, y, { align: 'right' });

  y += 9;
  doc.setFillColor(154, 91, 37);
  doc.roundedRect(120, y - 5.5, 74, 11, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TOTAL TTC', 125, y + 1.5);
  doc.text(formatEUR(quote.totalTTC), 190, y + 1.5, { align: 'right' });

  // Conditions & timeline
  y += 18;
  doc.setTextColor(28, 30, 33);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Délais & Conditions de réalisation', 16, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 85, 92);
  const insulLabel =
    INSULATION_OPTIONS.find((i) => i.id === config.insulation)?.label ?? config.insulation;
  const glazLabel =
    GLAZING_OPTIONS.find((g) => g.id === config.glazing)?.label ?? config.glazing;
  doc.text(
    `• Performance énergétique estimée : ${quote.thermalRating} (${insulLabel}, ${glazLabel})`,
    16,
    y
  );
  doc.text(
    `• Délai de fabrication et livraison estimé : ${quote.estimatedWeeks} semaines à compter de la validation des plans.`,
    16,
    y + 5.5
  );
  doc.text(
    '• Échéancier : 15% à la commande · 30% fondations · 25% structure bois · 20% hors d’eau · 10% livraison.',
    16,
    y + 11
  );

  doc.setFontSize(8);
  doc.setTextColor(140, 140, 140);
  doc.text(
    'Devis indicatif généré par MON CHALET 3D — Validité 60 jours sous réserve d’étude géotechnique.',
    16,
    284
  );

  const safeSlug = (config.projectName || 'mon_chalet').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  doc.save(`devis_${safeSlug}.pdf`);
}

export function generatePlanPdf(config: ChaletConfig): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const surface = (config.widthM * config.depthM).toFixed(2);
  const openings = getEffectiveOpenings(config);
  const bomItems = calculateStructuralBOM(config);
  const pitchDeg = getEffectiveRoofPitchDeg(config);
  const overhangCm = Math.round(getEffectiveRoofOverhangM(config) * 100);
  const livingRatio = (config.livingRatioPct ?? 58) / 100;

  // PAGE 1: Blueprint frame
  doc.setDrawColor(28, 30, 33);
  doc.setLineWidth(0.6);
  doc.rect(10, 10, 277, 190);
  doc.setLineWidth(0.2);
  doc.rect(13, 13, 271, 184);

  // Title block bottom-right
  doc.setFillColor(247, 246, 242);
  doc.rect(188, 152, 96, 45, 'FD');
  doc.setTextColor(28, 30, 33);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('MON CHALET 3D', 193, 160);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const archLabel =
    ARCHITECTURAL_STYLES.find((s) => s.id === getEffectiveArchitecturalStyle(config))?.label ??
    'Ossature Alpine';
  doc.text(`Projet : ${config.projectName} · ${archLabel}`, 193, 167);
  doc.text(
    `Cotes : ${config.widthM.toFixed(2)} m × ${config.depthM.toFixed(2)} m (${surface} m²)`,
    193,
    173
  );
  doc.text(
    `Murs : ${config.wallThickness} mm · Entraxe : ${config.studSpacingMm ?? 600} mm`,
    193,
    179
  );
  doc.text(
    `Toiture : Pente ${pitchDeg}° · Débord ${overhangCm} cm`,
    193,
    185
  );
  doc.text(
    `Échelle 1:50 · Date : ${new Date().toLocaleDateString('fr-FR')}`,
    193,
    191
  );

  // Draw scaled floor plan centered in main canvas area
  const maxDrawW = 160;
  const maxDrawH = 128;
  const totalDepth = config.depthM + (config.hasTerrace ? config.terraceDepth : 0);
  const scale = Math.min(maxDrawW / config.widthM, maxDrawH / totalDepth);

  const wPx = config.widthM * scale;
  const dPx = config.depthM * scale;
  const startX = 28 + (maxDrawW - wPx) / 2;
  const startY = 28;

  // Header label
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PLAN D’EXÉCUTION — DISTRIBUTION INTÉRIEURE & OUVERTURES', 20, 22);

  // Chalet outer footprint
  doc.setFillColor(250, 248, 244);
  doc.setDrawColor(28, 30, 33);
  doc.setLineWidth(0.9);
  doc.rect(startX, startY, wPx, dPx, 'FD');

  // Partition rooms logically
  doc.setLineWidth(0.35);
  const hasBedrooms = config.bedrooms > 0;
  if (hasBedrooms) {
    const splitX = startX + wPx * livingRatio;
    doc.line(splitX, startY, splitX, startY + dPx);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('SÉJOUR / CUISINE', startX + (wPx * livingRatio) / 2, startY + dPx / 2, {
      align: 'center',
    });

    const slotCount = config.bedrooms + config.bathrooms;
    const slotH = dPx / slotCount;
    for (let i = 0; i < slotCount; i++) {
      const ry = startY + i * slotH;
      if (i > 0) doc.line(splitX, ry, startX + wPx, ry);
      const label = i < config.bedrooms ? `CHAMBRE ${i + 1}` : `SALLE D'EAU ${i - config.bedrooms + 1}`;
      doc.setFontSize(8.5);
      doc.text(label, splitX + (wPx * (1 - livingRatio)) / 2, ry + slotH / 2 + 1, {
        align: 'center',
      });
    }
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('ESPACE PRINCIPAL / STUDIO', startX + wPx / 2, startY + dPx / 2, {
      align: 'center',
    });
  }

  // Exact openings on all 4 facades
  openings.forEach((op) => {
    const isHoriz = op.facade === 'front' || op.facade === 'back';
    const facadePx = isHoriz ? wPx : dPx;
    const opPx = Math.min(facadePx - 4, op.widthM * scale);
    const posAlong = (op.offsetPct / 100) * (facadePx - opPx - 2) + 1;
    if (op.kind === 'door') {
      doc.setFillColor(154, 91, 37);
    } else {
      doc.setFillColor(110, 164, 200);
    }

    if (op.facade === 'front') {
      doc.rect(startX + posAlong, startY + dPx - 1.2, opPx, 2.4, 'F');
    } else if (op.facade === 'back') {
      doc.rect(startX + posAlong, startY - 1.2, opPx, 2.4, 'F');
    } else if (op.facade === 'left') {
      doc.rect(startX - 1.2, startY + posAlong, 2.4, opPx, 'F');
    } else {
      doc.rect(startX + wPx - 1.2, startY + posAlong, 2.4, opPx, 'F');
    }
  });

  // Terrace
  if (config.hasTerrace) {
    const tPx = config.terraceDepth * scale;
    doc.setDrawColor(154, 91, 37);
    doc.setLineWidth(0.45);
    doc.rect(startX, startY + dPx, wPx, tPx);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(154, 91, 37);
    doc.text(
      `TERRASSE BOIS (${(config.widthM * config.terraceDepth).toFixed(1)} m²)`,
      startX + wPx / 2,
      startY + dPx + tPx / 2 + 1,
      { align: 'center' }
    );
  }

  // Dimension cotations
  doc.setTextColor(60, 65, 70);
  doc.setDrawColor(120, 125, 130);
  doc.setLineWidth(0.2);
  doc.line(startX, startY - 6, startX + wPx, startY - 6);
  doc.setFontSize(8.5);
  doc.text(`${config.widthM.toFixed(2)} m`, startX + wPx / 2, startY - 8, { align: 'center' });

  doc.line(startX - 7, startY, startX - 7, startY + dPx);
  doc.text(`${config.depthM.toFixed(2)} m`, startX - 10, startY + dPx / 2, {
    align: 'right',
  });

  // PAGE 2: Structural BOM & Openings Schedule
  doc.addPage('a4', 'landscape');
  doc.setDrawColor(28, 30, 33);
  doc.setLineWidth(0.6);
  doc.rect(10, 10, 277, 190);

  doc.setTextColor(28, 30, 33);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(
    `NOMENCLATURE TECHNIQUE & DÉBIT BOIS (AUTO-CONSTRUCTION) — ${config.projectName}`,
    16,
    20
  );

  // Left table: BOM
  let by = 28;
  doc.setFillColor(28, 30, 33);
  doc.rect(16, by, 174, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text('LOT', 19, by + 4.8);
  doc.text('DÉSIGNATION', 48, by + 4.8);
  doc.text('SECTION / FORMAT', 124, by + 4.8);
  doc.text('QUANTITÉ', 187, by + 4.8, { align: 'right' });

  by += 10;
  bomItems.forEach((item, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 247, 243);
      doc.rect(16, by - 4, 174, 8, 'F');
    }
    doc.setTextColor(154, 91, 37);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(item.lot, 19, by);

    doc.setTextColor(28, 30, 33);
    doc.setFont('helvetica', 'normal');
    doc.text(item.designation.slice(0, 44), 48, by);

    doc.setTextColor(90, 94, 102);
    doc.text(item.dimensions.slice(0, 28), 124, by);

    doc.setTextColor(28, 30, 33);
    doc.setFont('helvetica', 'bold');
    doc.text(`${item.quantity} ${item.unit}`, 187, by, { align: 'right' });
    by += 8.5;
  });

  // Right table: Exact Openings
  let oy = 28;
  doc.setFillColor(28, 30, 33);
  doc.rect(196, oy, 85, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('OUVERTURES', 199, oy + 4.8);
  doc.text('COTES (CM)', 278, oy + 4.8, { align: 'right' });

  oy += 10;
  openings.slice(0, 16).forEach((op, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 247, 243);
      doc.rect(196, oy - 4, 85, 8, 'F');
    }
    doc.setTextColor(28, 30, 33);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(`${KIND_FR[op.kind]} · ${FACADE_FR[op.facade]} (${op.offsetPct}%)`, 199, oy);
    doc.setFont('helvetica', 'bold');
    doc.text(
      `${Math.round(op.widthM * 100)}×${Math.round(op.heightM * 100)} (all. ${Math.round(op.sillM * 100)})`,
      278,
      oy,
      { align: 'right' }
    );
    oy += 8.5;
  });

  const safeSlug = (config.projectName || 'mon_chalet').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  doc.save(`plan_${safeSlug}.pdf`);
}
