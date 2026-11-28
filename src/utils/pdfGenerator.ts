import { jsPDF } from 'jspdf';
import {
  GLAZING_OPTIONS,
  INSULATION_OPTIONS,
  ROOF_MATERIALS,
  ROOF_TYPES,
  WOOD_COLORS,
  WOOD_ESSENCES,
  formatEUR,
} from '../data/chaletData';
import { ChaletConfig, QuoteBreakdown } from '../types/chalet';

export function generateQuotePdf(
  config: ChaletConfig,
  quote: QuoteBreakdown,
  reference = 'MC3D-DEVIS-2026'
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const surface = Math.round(config.widthM * config.depthM);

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
  doc.text('Architecture Bois Sur-Mesure · Atelier & Construction', 16, 22);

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
  doc.roundedRect(16, 40, 178, 34, 2, 2, 'FD');

  doc.setTextColor(28, 30, 33);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Projet : ${config.projectName || 'Mon Chalet Sur-Mesure'}`, 22, 49);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(75, 80, 86);
  const woodLabel = WOOD_ESSENCES.find((w) => w.id === config.woodType)?.label ?? config.woodType;
  const colorLabel = WOOD_COLORS.find((c) => c.id === config.woodColor)?.label ?? config.woodColor;
  const roofLabel = ROOF_TYPES.find((r) => r.id === config.roofType)?.label ?? config.roofType;
  const roofMatLabel =
    ROOF_MATERIALS.find((r) => r.id === config.roofMaterial)?.label ?? config.roofMaterial;

  doc.text(
    `Surface plancher : ${surface} m² (${config.widthM.toFixed(1)} m × ${config.depthM.toFixed(1)} m) · Hauteur : ${config.wallHeightM.toFixed(1)} m`,
    22,
    56
  );
  doc.text(
    `Distribution : ${config.bedrooms} chambre(s), ${config.bathrooms} salle(s) d’eau · Forme : ${config.shape}`,
    22,
    62
  );
  doc.text(
    `Spécifications : ${woodLabel} (${colorLabel}) · ${roofLabel} / ${roofMatLabel}`,
    22,
    68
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
    doc.text(item.detail.slice(0, 50), 95, y);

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
    `• Délai de fabrication et montage estimé : ${quote.estimatedWeeks} semaines à compter de la validation des plans.`,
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
  const surface = Math.round(config.widthM * config.depthM);

  // Blueprint frame
  doc.setDrawColor(28, 30, 33);
  doc.setLineWidth(0.6);
  doc.rect(10, 10, 277, 190);
  doc.setLineWidth(0.2);
  doc.rect(13, 13, 271, 184);

  // Title block bottom-right
  doc.setFillColor(247, 246, 242);
  doc.rect(194, 157, 90, 40, 'FD');
  doc.setTextColor(28, 30, 33);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('MON CHALET 3D', 199, 166);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Projet : ${config.projectName}`, 199, 173);
  doc.text(
    `Dimensions : ${config.widthM.toFixed(1)} m × ${config.depthM.toFixed(1)} m (${surface} m²)`,
    199,
    179
  );
  doc.text(
    `Murs : ${config.wallThickness} mm · Chambres : ${config.bedrooms} · SDB : ${config.bathrooms}`,
    199,
    185
  );
  doc.text(`Échelle indicative 1:50 · Date : ${new Date().toLocaleDateString('fr-FR')}`, 199, 191);

  // Draw scaled floor plan centered in main canvas area
  const maxDrawW = 165;
  const maxDrawH = 130;
  const totalDepth = config.depthM + (config.hasTerrace ? config.terraceDepth : 0);
  const scale = Math.min(maxDrawW / config.widthM, maxDrawH / totalDepth);

  const wPx = config.widthM * scale;
  const dPx = config.depthM * scale;
  const startX = 28 + (maxDrawW - wPx) / 2;
  const startY = 26;

  // Header label
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PLAN DE DISTRIBUTION INTÉRIEURE & TERRASSE', 20, 22);

  // Chalet outer footprint
  doc.setFillColor(250, 248, 244);
  doc.setDrawColor(28, 30, 33);
  doc.setLineWidth(0.9);
  doc.rect(startX, startY, wPx, dPx, 'FD');

  // Partition rooms logically
  doc.setLineWidth(0.35);
  const hasBedrooms = config.bedrooms > 0;
  if (hasBedrooms) {
    const splitX = startX + wPx * 0.58;
    doc.line(splitX, startY, splitX, startY + dPx);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('SÉJOUR / CUISINE', startX + (wPx * 0.58) / 2, startY + dPx / 2, {
      align: 'center',
    });

    const slotCount = config.bedrooms + config.bathrooms;
    const slotH = dPx / slotCount;
    for (let i = 0; i < slotCount; i++) {
      const ry = startY + i * slotH;
      if (i > 0) doc.line(splitX, ry, startX + wPx, ry);
      const label = i < config.bedrooms ? `CHAMBRE ${i + 1}` : `SALLE D'EAU ${i - config.bedrooms + 1}`;
      doc.setFontSize(8.5);
      doc.text(label, splitX + (wPx * 0.42) / 2, ry + slotH / 2 + 1, { align: 'center' });
    }
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('ESPACE PRINCIPAL / STUDIO', startX + wPx / 2, startY + dPx / 2, {
      align: 'center',
    });
  }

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
      `TERRASSE BOIS (${(config.widthM * config.terraceDepth).toFixed(0)} m²)`,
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

  const safeSlug = (config.projectName || 'mon_chalet').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  doc.save(`plan_${safeSlug}.pdf`);
}
