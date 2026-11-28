import React, { useState } from 'react';
import { ArrowRight, Box, Clock, Maximize2 } from 'lucide-react';
import { CATALOG_MODELS, formatEUR } from '../data/chaletData';
import { CatalogModel } from '../types/chalet';

interface CatalogViewProps {
  onSelectModel: (model: CatalogModel) => void;
  onViewQuoteForModel: (model: CatalogModel) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  onSelectModel,
  onViewQuoteForModel,
}) => {
  const [filter, setFilter] = useState<'all' | 'studio' | 'famille' | 'lodge'>('all');

  const filteredModels =
    filter === 'all'
      ? CATALOG_MODELS
      : CATALOG_MODELS.filter((m) => m.category === filter);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E4E2DC] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#9A5B25]">Gamme architecturale 2026</p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1E21] sm:text-4xl">
            Catalogue des chalets personnalisables
          </h1>
          <p className="max-w-2xl text-sm text-[#5A5E66]">
            Sélectionnez une base architecturale pour l’adapter librement en 3D : dimensions,
            nombre de chambres, essence de bois, toiture, terrasse et niveau de finition.
          </p>
        </div>

        {/* Interactive segmented filter */}
        <div className="flex items-center gap-1 rounded-lg border border-[#E4E2DC] bg-white p-1">
          {(
            [
              { id: 'all', label: 'Tous les modèles' },
              { id: 'studio', label: 'Studios 20–35 m²' },
              { id: 'famille', label: 'Famille 40–60 m²' },
              { id: 'lodge', label: 'Lodges 80–120 m²' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-[#1C1E21] text-white'
                  : 'text-[#5A5E66] hover:text-[#1C1E21]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {filteredModels.map((model) => (
          <article
            key={model.id}
            className="flex flex-col overflow-hidden rounded-xl border border-[#E4E2DC] bg-white transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#EAE6DC]">
              <img
                src={model.imageUrl}
                alt={model.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between text-xs text-[#646870]">
                  <span>
                    {model.surface} m² · {model.dimensionsLabel}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5" />
                    {model.leadTimeWeeks} sem.
                  </span>
                </div>

                <h2 className="mt-2 font-display text-xl font-semibold text-[#1C1E21]">
                  {model.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5A5E66]">{model.description}</p>

                <div className="mt-4 flex items-center gap-4 text-xs text-[#4E525A]">
                  <span className="flex items-center gap-1">
                    <Maximize2 className="h-3.5 w-3.5 text-[#9A5B25]" />
                    {model.bedrooms} chambre{model.bedrooms > 1 ? 's' : ''}
                  </span>
                  <span>·</span>
                  <span>
                    {model.bathrooms} salle{model.bathrooms > 1 ? 's' : ''} d’eau
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-[#F0EEE8] pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-[#646870]">Prix estimatif clé en main</span>
                  <span className="font-mono text-lg font-semibold tabular-nums text-[#1C1E21]">
                    {formatEUR(model.basePriceHT)} <span className="text-xs font-normal">HT</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onViewQuoteForModel(model)}
                    className="rounded-lg border border-[#D8D4CA] px-3 py-2 text-xs font-semibold text-[#1C1E21] transition-colors hover:bg-[#F3F1EC] whitespace-nowrap shrink-0"
                  >
                    Détail du devis
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectModel(model)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#9A5B25] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#824B1D] whitespace-nowrap shrink-0"
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>Ouvrir en 3D</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
