import React from 'react';
import {
  BookmarkCheck,
  Check,
  Download,
  FileText,
  HardHat,
  Package,
  Truck,
} from 'lucide-react';
import { formatEUR } from '../data/chaletData';
import { ChaletConfig, DeliveryMode, QuoteBreakdown } from '../types/chalet';
import { generateQuotePdf } from '../utils/pdfGenerator';

interface QuoteViewProps {
  config: ChaletConfig;
  quote: QuoteBreakdown;
  onChange: (next: ChaletConfig) => void;
  onSaveProject: () => void;
  onGoToConstruction: () => void;
  saveFeedback: string | null;
}

export const QuoteView: React.FC<QuoteViewProps> = ({
  config,
  quote,
  onChange,
  onSaveProject,
  onGoToConstruction,
  saveFeedback,
}) => {
  const surface = Math.round(config.widthM * config.depthM);

  const setDeliveryMode = (mode: DeliveryMode) => {
    onChange({ ...config, deliveryMode: mode });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E4E2DC] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#9A5B25]">
            Moteur de chiffrage temps réel · {config.projectName}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1E21] sm:text-4xl">
            Devis détaillé & Simulation budgétaire
          </h1>
          <p className="max-w-2xl text-sm text-[#5A5E66]">
            Estimation calculée automatiquement selon votre surface ({surface} m²), essence de
            bois, épaisseur de mur ({config.wallThickness} mm), toiture, menuiseries et mode de
            livraison.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onSaveProject}
            className="inline-flex items-center gap-2 rounded-lg border border-[#1C1E21] bg-white px-4 py-2.5 text-xs font-semibold text-[#1C1E21] hover:bg-[#1C1E21] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {saveFeedback ? <Check className="h-4 w-4 text-emerald-600" /> : <BookmarkCheck className="h-4 w-4" />}
            <span>{saveFeedback ?? 'Enregistrer dans Mon Compte'}</span>
          </button>

          <button
            type="button"
            onClick={() => generateQuotePdf(config, quote)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#9A5B25] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#824B1D] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>Télécharger le Devis PDF</span>
          </button>
        </div>
      </div>

      {/* Formula Selector (Kit / Montage / Clés en main) */}
      <div className="grid gap-4 md:grid-cols-3">
        {(
          [
            {
              id: 'kit',
              title: 'Chalet en Kit Atelier',
              desc: 'Panneaux ossature préfabriqués, charpente taillée, menuiseries et notice complète de montage.',
              icon: Package,
            },
            {
              id: 'montage',
              title: 'Livré & Monté (Hors d’eau / Hors d’air)',
              desc: 'Transport, grutage et assemblage de la structure bois, toiture et fenêtres par nos charpentiers.',
              icon: Truck,
            },
            {
              id: 'cle-en-main',
              title: 'Construction Clés en main',
              desc: 'Prise en charge intégrale incluant isolation, électricité, plomberie, aménagements et garanties.',
              icon: HardHat,
            },
          ] as const
        ).map((opt) => {
          const Icon = opt.icon;
          const active = config.deliveryMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDeliveryMode(opt.id)}
              className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                active
                  ? 'border-[#9A5B25] bg-[#9A5B25]/8'
                  : 'border-[#E4E2DC] bg-white hover:border-[#C5C0B4]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <Icon className={`h-5 w-5 ${active ? 'text-[#9A5B25]' : 'text-[#5A5E66]'}`} />
                  {active && (
                    <span className="text-xs font-semibold text-[#9A5B25]">Formule active</span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-base font-semibold text-[#1C1E21]">
                  {opt.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5A5E66]">{opt.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Itemized Table + Financial Summary */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white lg:col-span-8">
          <div className="border-b border-[#E4E2DC] bg-[#FAF9F5] px-5 py-3.5">
            <h2 className="font-display text-base font-semibold text-[#1C1E21]">
              Décomposition analytique par poste
            </h2>
          </div>

          <div className="divide-y divide-[#F0EEE8]">
            {quote.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="space-y-0.5">
                  <p className="text-[11px] font-medium text-[#9A5B25]">{item.category}</p>
                  <p className="text-sm font-semibold text-[#1C1E21]">{item.label}</p>
                  <p className="text-xs text-[#646870]">{item.detail}</p>
                </div>
                <div className="text-right font-mono">
                  <p className="text-sm font-semibold tabular-nums text-[#1C1E21]">
                    {formatEUR(item.amountHT)}
                  </p>
                  <p className="text-[11px] text-[#646870]">HT</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky Financial Summary Card */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-[#E4E2DC] bg-white p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-[#F0EEE8] pb-4">
              <FileText className="h-5 w-5 text-[#9A5B25]" />
              <h2 className="font-display text-lg font-semibold text-[#1C1E21]">
                Récapitulatif financier
              </h2>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between text-[#5A5E66]">
                <dt>Total Hors Taxes (HT)</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#1C1E21]">
                  {formatEUR(quote.totalHT)}
                </dd>
              </div>
              <div className="flex justify-between text-[#5A5E66]">
                <dt>TVA applicable (20%)</dt>
                <dd className="font-mono tabular-nums text-[#1C1E21]">
                  {formatEUR(quote.tvaAmount)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E4E2DC] pt-3">
                <dt className="font-display text-base font-semibold text-[#1C1E21]">Total TTC</dt>
                <dd className="font-mono text-2xl font-semibold tabular-nums text-[#9A5B25]">
                  {formatEUR(quote.totalTTC)}
                </dd>
              </div>
            </dl>

            <div className="rounded-lg bg-[#FAF9F5] p-3.5 text-xs text-[#4E525A] space-y-1.5">
              <div className="flex justify-between">
                <span>Coût au m² habitable (HT)</span>
                <span className="font-mono font-semibold tabular-nums">
                  {formatEUR(quote.pricePerSqmHT)} / m²
                </span>
              </div>
              <div className="flex justify-between">
                <span>Délai prévisionnel</span>
                <span className="font-mono font-semibold tabular-nums">
                  {quote.estimatedWeeks} semaines
                </span>
              </div>
              <div className="flex justify-between">
                <span>Classe thermique</span>
                <span className="font-semibold text-[#1C1E21]">{quote.thermalRating}</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => generateQuotePdf(config, quote)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#9A5B25] px-4 py-3 text-xs font-semibold text-white hover:bg-[#824B1D]"
              >
                <Download className="h-4 w-4" />
                <span>Télécharger mon devis PDF</span>
              </button>
              <button
                type="button"
                onClick={onGoToConstruction}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#D8D4CA] px-4 py-2.5 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC]"
              >
                <span>Suivre les 13 étapes du chantier</span>
              </button>
            </div>
          </div>

          {/* Payment Milestones */}
          <div className="rounded-xl border border-[#E4E2DC] bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-[#1C1E21]">
              Échéancier d’appels de fonds
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#5A5E66]">
              {[
                { label: '15% · Étude & Permis de construire', pct: 0.15 },
                { label: '30% · Fondations & Commande bois', pct: 0.3 },
                { label: '25% · Levage structure & charpente', pct: 0.25 },
                { label: '20% · Hors d’eau / Hors d’air', pct: 0.2 },
                { label: '10% · Livraison & Remise des clés', pct: 0.1 },
              ].map((m, i) => (
                <li key={i} className="flex justify-between border-b border-[#F4F2EC] pb-1.5 last:border-none">
                  <span>{m.label}</span>
                  <span className="font-mono font-medium tabular-nums text-[#1C1E21]">
                    {formatEUR(Math.round(quote.totalTTC * m.pct))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
