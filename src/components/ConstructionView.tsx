import React, { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, UserCheck } from 'lucide-react';
import { ConstructionStep, ConstructionStepStatus, SavedProject } from '../types/chalet';

interface ConstructionViewProps {
  projects: SavedProject[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  onToggleChecklist: (projectId: string, stepNumber: number, itemId: string) => void;
  onUpdateStepStatus: (
    projectId: string,
    stepNumber: number,
    status: ConstructionStepStatus
  ) => void;
}

export const ConstructionView: React.FC<ConstructionViewProps> = ({
  projects,
  activeProjectId,
  onSelectProject,
  onToggleChecklist,
  onUpdateStepStatus,
}) => {
  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0];
  const [selectedStepNum, setSelectedStepNum] = useState<number>(
    activeProject?.currentStep || 5
  );

  if (!activeProject) {
    return null;
  }

  const steps: ConstructionStep[] = activeProject.steps;
  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const progressPct = Math.round((completedCount / steps.length) * 100);
  const currentStepObj =
    steps.find((s) => s.number === selectedStepNum) || steps[0];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      {/* Header & Project Selector */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E4E2DC] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#9A5B25]">
            Suivi de chantier de A à Z · Réf. {activeProject.reference}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1E21] sm:text-4xl">
            Les 13 étapes de construction
          </h1>
          <p className="max-w-2xl text-sm text-[#5A5E66]">
            Suivez chaque phase réglementaire, structurelle et technique, validez les points de
            contrôle avec votre conducteur de travaux jusqu’à la remise des clés.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-[#646870]">Chantier suivi :</label>
          <select
            value={activeProject.id}
            onChange={(e) => {
              onSelectProject(e.target.value);
              const nextProj = projects.find((p) => p.id === e.target.value);
              if (nextProj) setSelectedStepNum(nextProj.currentStep);
            }}
            className="rounded-lg border border-[#D8D4CA] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1E21] focus:border-[#9A5B25] focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.reference})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="rounded-xl border border-[#E4E2DC] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#646870]">Avancement global du projet</p>
            <p className="mt-1 font-display text-xl font-semibold text-[#1C1E21]">
              {activeProject.name} — {completedCount} sur {steps.length} étapes validées
            </p>
          </div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#9A5B25]">
            {progressPct}%
          </p>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
          <div
            className="h-full bg-[#9A5B25] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Two-Column Interactive 13-Step Timeline + Active Step Detail */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: 13 Steps List */}
        <div className="space-y-2 lg:col-span-5">
          {steps.map((step) => {
            const isSelected = step.number === currentStepObj.number;
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setSelectedStepNum(step.number)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[#9A5B25] bg-[#9A5B25]/8'
                    : 'border-[#E4E2DC] bg-white hover:border-[#C5C0B4]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {step.status === 'completed' ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                  ) : step.status === 'in-progress' ? (
                    <Clock className="h-5 w-5 shrink-0 text-[#9A5B25]" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-[#C5C0B4]" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1C1E21]">
                      {String(step.number).padStart(2, '0')}. {step.title}
                    </p>
                    <p className="truncate text-xs text-[#646870]">{step.subtitle}</p>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-[11px] font-medium ${
                    step.status === 'completed'
                      ? 'text-emerald-700'
                      : step.status === 'in-progress'
                      ? 'text-[#9A5B25]'
                      : 'text-[#8C877C]'
                  }`}
                >
                  {step.status === 'completed'
                    ? 'Validée'
                    : step.status === 'in-progress'
                    ? 'En cours'
                    : 'À venir'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Step Detail & Inspection Checklist */}
        <div className="lg:col-span-7">
          <div className="sticky top-24 rounded-2xl border border-[#E4E2DC] bg-white p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F0EEE8] pb-5">
              <div>
                <p className="font-mono text-xs font-medium text-[#9A5B25]">
                  Étape {currentStepObj.number} sur 13 · Durée estimée :{' '}
                  {currentStepObj.durationWeeks} semaine{currentStepObj.durationWeeks > 1 ? 's' : ''}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1E21]">
                  {currentStepObj.title}
                </h2>
                <p className="mt-1 text-sm text-[#5A5E66]">{currentStepObj.subtitle}</p>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-[#E4E2DC] bg-[#FAF9F5] p-1">
                {(
                  [
                    { id: 'upcoming', label: 'À venir' },
                    { id: 'in-progress', label: 'En cours' },
                    { id: 'completed', label: 'Validée' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      onUpdateStepStatus(activeProject.id, currentStepObj.number, st.id)
                    }
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      currentStepObj.status === st.id
                        ? 'bg-[#1C1E21] text-white'
                        : 'text-[#5A5E66] hover:text-[#1C1E21]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg bg-[#FAF9F5] p-3.5 text-xs">
                <UserCheck className="h-4 w-4 shrink-0 text-[#9A5B25]" />
                <div>
                  <p className="text-[#646870]">Intervenant responsable</p>
                  <p className="font-semibold text-[#1C1E21]">{currentStepObj.responsible}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-[#FAF9F5] p-3.5 text-xs">
                <Calendar className="h-4 w-4 shrink-0 text-[#9A5B25]" />
                <div>
                  <p className="text-[#646870]">
                    {currentStepObj.completedDate ? 'Validée le' : 'Échéance prévisionnelle'}
                  </p>
                  <p className="font-semibold text-[#1C1E21]">
                    {currentStepObj.completedDate || currentStepObj.targetDate}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-sm font-semibold text-[#1C1E21]">
                Points de contrôle qualité
              </h3>
              <div className="space-y-2">
                {currentStepObj.checklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E4E2DC] px-4 py-3 hover:bg-[#FAF9F5]"
                  >
                    <span
                      className={`text-sm ${
                        item.done ? 'text-[#1C1E21] font-medium' : 'text-[#5A5E66]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() =>
                        onToggleChecklist(activeProject.id, currentStepObj.number, item.id)
                      }
                      className="h-4 w-4 accent-[#9A5B25]"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F5] p-4">
              <p className="text-xs font-semibold text-[#1C1E21]">Compte-rendu du conducteur</p>
              <p className="mt-1 text-sm leading-relaxed text-[#52565E]">{currentStepObj.notes}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
