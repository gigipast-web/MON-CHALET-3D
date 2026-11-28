import React, { useEffect, useMemo, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AccountView } from './components/AccountView';
import { Builder3DView } from './components/Builder3DView';
import { CatalogView } from './components/CatalogView';
import { ConstructionView } from './components/ConstructionView';
import { HomeView } from './components/HomeView';
import { PlansAndMaterialsView } from './components/PlansAndMaterialsView';
import { QuoteView } from './components/QuoteView';
import {
  DEFAULT_CHALET_CONFIG,
  INITIAL_INVOICES,
  INITIAL_MESSAGES,
  INITIAL_SAVED_PROJECTS,
  calculateQuote,
  createConstructionSteps,
} from './data/chaletData';
import {
  AppSection,
  CatalogModel,
  ChaletConfig,
  ConstructionStepStatus,
  ConstructorMessage,
  SavedProject,
} from './types/chalet';

const STORAGE_KEYS = {
  projects: 'monchalet3d_projects_v1',
  messages: 'monchalet3d_messages_v1',
  config: 'monchalet3d_active_config_v1',
};

export default function App() {
  const [section, setSection] = useState<AppSection>('accueil');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const [config, setConfig] = useState<ChaletConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.config);
      if (saved) return { ...DEFAULT_CHALET_CONFIG, ...JSON.parse(saved) };
    } catch {
      // ignore storage read error
    }
    return DEFAULT_CHALET_CONFIG;
  });

  const [projects, setProjects] = useState<SavedProject[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.projects);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SAVED_PROJECTS;
  });

  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => projects[0]?.id || 'proj-belvedere'
  );

  const [messages, setMessages] = useState<ConstructorMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.messages);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_MESSAGES;
  });

  const quote = useMemo(() => calculateQuote(config), [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // ignore
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  const navigateTo = (target: AppSection) => {
    setSection(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectModel = (model: CatalogModel) => {
    setConfig((prev) => ({
      ...prev,
      ...model.presetConfig,
      equipment: {
        ...prev.equipment,
        ...(model.presetConfig.equipment || {}),
      },
    }));
    navigateTo('constructeur');
  };

  const handleViewQuoteForModel = (model: CatalogModel) => {
    setConfig((prev) => ({
      ...prev,
      ...model.presetConfig,
      equipment: {
        ...prev.equipment,
        ...(model.presetConfig.equipment || {}),
      },
    }));
    navigateTo('devis');
  };

  const handleSaveProject = () => {
    const cleanName = config.projectName.trim() || 'Mon Chalet Sur-Mesure';
    const existing = projects.find(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    const nowLabel = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    if (existing) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === existing.id
            ? {
                ...p,
                updatedAt: nowLabel,
                config: { ...config, projectName: cleanName },
                quoteTTC: quote.totalTTC,
              }
            : p
        )
      );
      setActiveProjectId(existing.id);
    } else {
      const newId = `proj-${Date.now()}`;
      const newRef = `MC3D-2026-${String(Math.floor(100 + Math.random() * 899))}`;
      const newProj: SavedProject = {
        id: newId,
        name: cleanName,
        updatedAt: nowLabel,
        reference: newRef,
        config: { ...config, projectName: cleanName },
        quoteTTC: quote.totalTTC,
        currentStep: 1,
        steps: createConstructionSteps(cleanName),
      };
      setProjects((prev) => [newProj, ...prev]);
      setActiveProjectId(newId);
    }

    setSaveFeedback('Projet enregistré');
    window.setTimeout(() => setSaveFeedback(null), 2400);
  };

  const handleToggleChecklist = (
    projectId: string,
    stepNumber: number,
    itemId: string
  ) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const nextSteps = proj.steps.map((step) => {
          if (step.number !== stepNumber) return step;
          const nextChecklist = step.checklist.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item
          );
          const allDone = nextChecklist.every((i) => i.done);
          return {
            ...step,
            checklist: nextChecklist,
            status: allDone ? ('completed' as const) : step.status,
          };
        });
        return { ...proj, steps: nextSteps };
      })
    );
  };

  const handleUpdateStepStatus = (
    projectId: string,
    stepNumber: number,
    status: ConstructionStepStatus
  ) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const nextSteps = proj.steps.map((step) =>
          step.number === stepNumber
            ? {
                ...step,
                status,
                completedDate:
                  status === 'completed'
                    ? new Date().toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : undefined,
              }
            : step
        );
        const activeStep =
          nextSteps.find((s) => s.status === 'in-progress')?.number ||
          nextSteps.find((s) => s.status === 'upcoming')?.number ||
          13;
        return { ...proj, currentStep: activeStep, steps: nextSteps };
      })
    );
  };

  const handleSendMessage = (text: string, includeProjectRef?: string) => {
    const nowTime = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const clientMsg: ConstructorMessage = {
      id: `m-${Date.now()}`,
      sender: 'client',
      author: 'Vous',
      timestamp: `Aujourd'hui · ${nowTime}`,
      content: text,
      attachmentLabel: includeProjectRef,
    };
    setMessages((prev) => [...prev, clientMsg]);
  };

  const isPlansDevisGroup =
    section === 'plans' || section === 'materiaux' || section === 'devis';

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#1C1E21]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E4E2DC] bg-[#F7F6F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('accueil')}
            className="font-display text-lg font-bold tracking-tight text-[#1C1E21] whitespace-nowrap shrink-0"
          >
            MON CHALET 3D
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
            <button
              type="button"
              onClick={() => navigateTo('accueil')}
              className={`border-b-2 py-0.5 transition-colors whitespace-nowrap shrink-0 ${
                section === 'accueil'
                  ? 'border-[#9A5B25] text-[#1C1E21] font-semibold'
                  : 'border-transparent text-[#5A5E66] hover:text-[#1C1E21]'
              }`}
            >
              Accueil
            </button>
            <button
              type="button"
              onClick={() => navigateTo('catalogue')}
              className={`border-b-2 py-0.5 transition-colors whitespace-nowrap shrink-0 ${
                section === 'catalogue'
                  ? 'border-[#9A5B25] text-[#1C1E21] font-semibold'
                  : 'border-transparent text-[#5A5E66] hover:text-[#1C1E21]'
              }`}
            >
              Catalogue
            </button>
            <button
              type="button"
              onClick={() => navigateTo('constructeur')}
              className={`border-b-2 py-0.5 transition-colors whitespace-nowrap shrink-0 ${
                section === 'constructeur'
                  ? 'border-[#9A5B25] text-[#1C1E21] font-semibold'
                  : 'border-transparent text-[#5A5E66] hover:text-[#1C1E21]'
              }`}
            >
              Constructeur 3D
            </button>
            <button
              type="button"
              onClick={() => navigateTo('devis')}
              className={`border-b-2 py-0.5 transition-colors whitespace-nowrap shrink-0 ${
                isPlansDevisGroup
                  ? 'border-[#9A5B25] text-[#1C1E21] font-semibold'
                  : 'border-transparent text-[#5A5E66] hover:text-[#1C1E21]'
              }`}
            >
              Plans & Devis
            </button>
            <button
              type="button"
              onClick={() => navigateTo('construction')}
              className={`border-b-2 py-0.5 transition-colors whitespace-nowrap shrink-0 ${
                section === 'construction'
                  ? 'border-[#9A5B25] text-[#1C1E21] font-semibold'
                  : 'border-transparent text-[#5A5E66] hover:text-[#1C1E21]'
              }`}
            >
              Construction
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('compte')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                section === 'compte'
                  ? 'bg-[#9A5B25] text-white'
                  : 'bg-[#1C1E21] text-white hover:bg-[#32363B]'
              }`}
            >
              Mon compte
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu navigation"
              className="rounded-lg border border-[#D8D4CA] p-2 text-[#1C1E21] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E4E2DC] bg-white px-6 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <button
                type="button"
                onClick={() => navigateTo('accueil')}
                className="text-left text-[#1C1E21]"
              >
                Accueil
              </button>
              <button
                type="button"
                onClick={() => navigateTo('catalogue')}
                className="text-left text-[#1C1E21]"
              >
                Catalogue
              </button>
              <button
                type="button"
                onClick={() => navigateTo('constructeur')}
                className="text-left text-[#1C1E21]"
              >
                Constructeur 3D
              </button>
              <button
                type="button"
                onClick={() => navigateTo('plans')}
                className="text-left text-[#1C1E21]"
              >
                Plans 2D
              </button>
              <button
                type="button"
                onClick={() => navigateTo('materiaux')}
                className="text-left text-[#1C1E21]"
              >
                Matériaux & Isolation
              </button>
              <button
                type="button"
                onClick={() => navigateTo('devis')}
                className="text-left text-[#1C1E21]"
              >
                Devis PDF
              </button>
              <button
                type="button"
                onClick={() => navigateTo('construction')}
                className="text-left text-[#1C1E21]"
              >
                Construction (13 étapes)
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Contextual Workspace Strip when viewing Plans / Matériaux / Devis */}
      {isPlansDevisGroup && (
        <div className="border-b border-[#E4E2DC] bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 py-2.5">
            {(
              [
                { id: 'plans', label: 'Plans intérieurs & extérieurs' },
                { id: 'materiaux', label: 'Matériaux & Isolation' },
                { id: 'devis', label: 'Devis automatique & PDF' },
              ] as const
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => navigateTo(sub.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  section === sub.id
                    ? 'bg-[#9A5B25] text-white'
                    : 'text-[#5A5E66] hover:bg-[#F3F1EC] hover:text-[#1C1E21]'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {section === 'accueil' && (
          <HomeView onNavigate={navigateTo} onSelectModel={handleSelectModel} />
        )}

        {section === 'catalogue' && (
          <CatalogView
            onSelectModel={handleSelectModel}
            onViewQuoteForModel={handleViewQuoteForModel}
          />
        )}

        {section === 'constructeur' && (
          <Builder3DView
            config={config}
            quote={quote}
            onChange={setConfig}
            onSaveProject={handleSaveProject}
            onGoToQuote={() => navigateTo('devis')}
            onGoToPlans={() => navigateTo('plans')}
            saveFeedback={saveFeedback}
          />
        )}

        {(section === 'plans' || section === 'materiaux') && (
          <PlansAndMaterialsView
            mode={section}
            onModeChange={(m) => navigateTo(m)}
            config={config}
            quote={quote}
            onChange={setConfig}
            onGoToBuilder={() => navigateTo('constructeur')}
            onGoToQuote={() => navigateTo('devis')}
          />
        )}

        {section === 'devis' && (
          <QuoteView
            config={config}
            quote={quote}
            onChange={setConfig}
            onSaveProject={handleSaveProject}
            onGoToConstruction={() => navigateTo('construction')}
            saveFeedback={saveFeedback}
          />
        )}

        {section === 'construction' && (
          <ConstructionView
            projects={projects}
            activeProjectId={activeProjectId}
            onSelectProject={setActiveProjectId}
            onToggleChecklist={handleToggleChecklist}
            onUpdateStepStatus={handleUpdateStepStatus}
          />
        )}

        {section === 'compte' && (
          <AccountView
            projects={projects}
            invoices={INITIAL_INVOICES}
            messages={messages}
            onLoadProject={(proj) => {
              setConfig(proj.config);
              setActiveProjectId(proj.id);
              navigateTo('constructeur');
            }}
            onDeleteProject={(id) => {
              setProjects((prev) => prev.filter((p) => p.id !== id));
              if (activeProjectId === id && projects[0]) {
                setActiveProjectId(projects[0].id);
              }
            }}
            onOpenConstruction={(projectId) => {
              setActiveProjectId(projectId);
              navigateTo('construction');
            }}
            onOpenPlans={(proj) => {
              setConfig(proj.config);
              navigateTo('plans');
            }}
            onSendMessage={handleSendMessage}
          />
        )}
      </main>

      {/* Clean Architectural Footer */}
      <footer className="border-t border-[#E4E2DC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-8 text-xs text-[#646870]">
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-[#1C1E21]">MON CHALET 3D</p>
            <p>
              Conception 3D, chalets en kit, clés en main & suivi de chantier · Savoie & France
              entière
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigateTo('catalogue')}
              className="hover:text-[#1C1E21]"
            >
              Catalogue
            </button>
            <button
              type="button"
              onClick={() => navigateTo('constructeur')}
              className="hover:text-[#1C1E21]"
            >
              Constructeur 3D
            </button>
            <button
              type="button"
              onClick={() => navigateTo('plans')}
              className="hover:text-[#1C1E21]"
            >
              Plans 2D
            </button>
            <button
              type="button"
              onClick={() => navigateTo('materiaux')}
              className="hover:text-[#1C1E21]"
            >
              Matériaux
            </button>
            <button
              type="button"
              onClick={() => navigateTo('devis')}
              className="hover:text-[#1C1E21]"
            >
              Devis PDF
            </button>
            <button
              type="button"
              onClick={() => navigateTo('construction')}
              className="hover:text-[#1C1E21]"
            >
              Construction
            </button>
            <button
              type="button"
              onClick={() => navigateTo('compte')}
              className="hover:text-[#1C1E21]"
            >
              Mon compte
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
