import React from 'react';
import { ArrowRight, Box, Check, Compass, FileText, HardHat, ShieldCheck } from 'lucide-react';
import {
  CATALOG_MODELS,
  HERO_CHALET_IMAGE,
  MATERIAL_CRAFT_IMAGE,
  formatEUR,
} from '../data/chaletData';
import { AppSection, CatalogModel } from '../types/chalet';

interface HomeViewProps {
  onNavigate: (section: AppSection) => void;
  onSelectModel: (model: CatalogModel) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, onSelectModel }) => {
  const featured = CATALOG_MODELS.slice(0, 3);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Architectural Hero Split */}
      <section className="mx-auto max-w-7xl px-6 pt-8 lg:pt-12">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between space-y-8 py-2 lg:col-span-5">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#9A5B25]">
                Architecture bois sur mesure · Livraison internationale
              </p>
              <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-[#1C1E21] [text-wrap:balance] sm:text-5xl">
                Imaginez votre chalet en 3D, suivez sa construction jusqu’aux clés.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#52565E]">
                De 20 à 120 m², configurez votre volume, choisissez votre essence de bois et vos
                menuiseries en temps réel, obtenez votre devis chiffré et pilotez les 13 étapes du
                chantier depuis votre espace client.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('constructeur')}
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#9A5B25] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#824B1D] whitespace-nowrap shrink-0"
              >
                <Box className="h-4 w-4" />
                <span>Lancer le Constructeur 3D</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('catalogue')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D8D4CA] bg-white px-5 py-3.5 text-sm font-medium text-[#1C1E21] transition-colors hover:bg-[#EFECE4] whitespace-nowrap shrink-0"
              >
                <span>Explorer le catalogue</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[340px] overflow-hidden rounded-2xl border border-[#E4E2DC] bg-[#EAE6DC]">
              <img
                src={HERO_CHALET_IMAGE}
                alt="Chalet contemporain en mélèze des Alpes au crépuscule"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6 text-white">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-white/75">Modèle phare · Belvédère 50</p>
                    <p className="font-display text-lg font-semibold">
                      Mélèze des Alpes & Zinc Anthracite
                    </p>
                  </div>
                  <p className="font-mono text-sm tabular-nums text-[#E5C8A8]">
                    À partir de 91 200 € HT
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-column Architectural Capabilities Strip */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E4E2DC] pt-8 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#1C1E21]">
              20 à 120+ m²
            </p>
            <p className="text-sm text-[#5A5E66]">
              Ossature bois, rondins, style Louisiane, lodge africain, nordique ou japonais
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#1C1E21]">
              Temps réel
            </p>
            <p className="text-sm text-[#5A5E66]">
              Visualisation 3D interactive et calcul automatique du devis
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#1C1E21]">
              13 étapes
            </p>
            <p className="text-sm text-[#5A5E66]">
              Accompagnement complet de l’étude PLU à la remise des clés
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#1C1E21]">
              Kit ou Clés en main
            </p>
            <p className="text-sm text-[#5A5E66]">
              Préfabrication atelier, garantie structurelle et livraison internationale
            </p>
          </div>
        </div>
      </section>

      {/* 2. Featured Chalet Collection */}
      <section className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E2DC] pb-5">
          <div>
            <p className="text-xs font-medium text-[#9A5B25]">Collection architecturale</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1E21] sm:text-3xl">
              Trois silhouettes prêtes à personnaliser
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalogue')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1E21] hover:text-[#9A5B25] whitespace-nowrap shrink-0"
          >
            <span>Voir tous les modèles ({CATALOG_MODELS.length})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-7 md:grid-cols-3">
          {featured.map((model) => (
            <article
              key={model.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E4E2DC] bg-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EAE6DC]">
                <img
                  src={model.imageUrl}
                  alt={model.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs text-[#646870]">
                    <span>{model.surface} m²</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{model.bedrooms} ch.</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{model.dimensionsLabel}</span>
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1C1E21]">
                    {model.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[#5A5E66]">{model.tagline}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#F0EEE8] pt-4">
                  <div>
                    <p className="text-[11px] text-[#646870]">À partir de</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-[#1C1E21]">
                      {formatEUR(model.basePriceHT)} <span className="text-xs font-normal">HT</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectModel(model)}
                    className="rounded-lg bg-[#1C1E21] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#9A5B25] whitespace-nowrap shrink-0"
                  >
                    Personnaliser 3D
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Materials Craft & A-to-Z Construction Workflow */}
      <section className="mx-auto max-w-7xl px-6">
        <div className="grid items-stretch gap-8 rounded-2xl border border-[#E4E2DC] bg-white p-6 lg:grid-cols-12 lg:p-10">
          <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#9A5B25]">Savoir-faire & Traçabilité</p>
              <h2 className="font-display text-2xl font-semibold text-[#1C1E21] [text-wrap:balance] sm:text-3xl">
                Des matériaux nobles et un chantier transparent de l’étude à la livraison
              </h2>
              <p className="text-sm leading-relaxed text-[#52565E]">
                Chaque chalet est modélisé puis préfabriqué en atelier au millimètre. Vous comparez
                les essences (Épicéa, Douglas, Mélèze, Bois Brûlé), téléchargez vos plans 2D et
                suivez chaque étape réglementaire et technique en direct.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#9A5B25]" />
                <div>
                  <p className="text-sm font-semibold text-[#1C1E21]">Plans 2D & Coupes</p>
                  <p className="text-xs text-[#5A5E66]">
                    Distribution intérieure cotée et schémas réseaux téléchargeables
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#9A5B25]" />
                <div>
                  <p className="text-sm font-semibold text-[#1C1E21]">Devis PDF instantané</p>
                  <p className="text-xs text-[#5A5E66]">
                    Chiffrage transparent HT/TTC : bois, isolation, pose et grutage
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <HardHat className="mt-0.5 h-5 w-5 shrink-0 text-[#9A5B25]" />
                <div>
                  <p className="text-sm font-semibold text-[#1C1E21]">13 jalons chantier</p>
                  <p className="text-xs text-[#5A5E66]">
                    Suivi terrain, fondations, levage bois, hors d’eau et réception
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#9A5B25]" />
                <div>
                  <p className="text-sm font-semibold text-[#1C1E21]">Garantie décennale</p>
                  <p className="text-xs text-[#5A5E66]">
                    Haute performance thermique et normes Eurocode 5 neige & vent
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('materiaux')}
                className="rounded-lg border border-[#D8D4CA] px-4 py-2.5 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC] whitespace-nowrap shrink-0"
              >
                Comparer les matériaux
              </button>
              <button
                type="button"
                onClick={() => onNavigate('construction')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C1E21] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#32363B] whitespace-nowrap shrink-0"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Voir les 13 étapes de construction</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#EAE6DC]">
              <img
                src={MATERIAL_CRAFT_IMAGE}
                alt="Échantillons de mélèze des Alpes, zinc joint debout et triple vitrage bois-alu"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
