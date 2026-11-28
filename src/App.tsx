import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { Menu, X } from 'lucide-react';
import { AccountView } from './components/AccountView';
import { AuthRegistrationModal } from './components/AuthRegistrationModal';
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
import { auth, googleProvider } from './firebase';
import {
  RegistrationDraft,
  UserProfile,
  deleteProjectFromFirestore,
  ensureUserProfileAndBootstrap,
  sanitizeChaletConfig,
  saveProjectToFirestore,
  sendMessageToFirestore,
  subscribeToUserWorkspace,
  updateProjectStepsInFirestore,
  updateUserProfileInFirestore,
} from './services/firestoreService';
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

function mapAuthErrorToFrench(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  if (code === 'auth/popup-closed-by-user') {
    return 'La fenêtre Google a été fermée avant la fin de l’inscription.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Votre navigateur a bloqué la fenêtre de connexion. Veuillez autoriser les pop-ups pour ce site.';
  }
  if (code === 'auth/cancelled-popup-request') {
    return 'Connexion annulée. Veuillez réessayer.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Erreur réseau lors de la connexion. Vérifiez votre connexion internet.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return `Domaine non autorisé (${host}). Ajoutez ce domaine dans Firebase Console > Authentication > Paramètres > Domaines autorisés.`;
  }
  return error instanceof Error
    ? error.message
    : 'Impossible de finaliser la connexion Google pour le moment.';
}

export default function App() {
  const [section, setSection] = useState<AppSection>('accueil');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  const authBootstrappingRef = useRef(false);
  const pendingSaveAfterAuthRef = useRef(false);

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
    if (user) return;
    try {
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // ignore
    }
  }, [projects, user]);

  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages, user]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setUserProfile(null);
        return;
      }

      if (!authBootstrappingRef.current) {
        try {
          await ensureUserProfileAndBootstrap(firebaseUser, null, config);
        } catch (err) {
          console.error('Erreur initialisation profil:', err);
        }
      }
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Subscribe to real-time Firestore collections ONLY when authenticated & ready
  useEffect(() => {
    if (!authReady || !user) return;

    const unsubscribe = subscribeToUserWorkspace(user.uid, {
      onProfile: (profile) => {
        setUserProfile(profile);
      },
      onProjects: (cloudProjects) => {
        setProjects(cloudProjects);
        if (cloudProjects.length > 0) {
          setActiveProjectId((prev) =>
            cloudProjects.some((p) => p.id === prev) ? prev : cloudProjects[0].id
          );
        }
      },
      onMessages: (cloudMessages) => {
        setMessages(cloudMessages);
      },
    });

    return () => unsubscribe();
  }, [authReady, user]);

  const navigateTo = (target: AppSection) => {
    setSection(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const persistProjectForSignedInUser = async (uid: string, currentProjects: SavedProject[]) => {
    const cleanConfig = sanitizeChaletConfig(config);
    const cleanName = cleanConfig.projectName;
    const existing = currentProjects.find(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    const nowLabel = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    if (existing) {
      const updated: SavedProject = {
        ...existing,
        name: cleanName,
        updatedAt: nowLabel,
        config: cleanConfig,
        quoteTTC: Math.round(quote.totalTTC),
      };
      await saveProjectToFirestore(uid, updated, false);
      setActiveProjectId(existing.id);
    } else {
      const newId = `proj-${Date.now()}`;
      const newRef = `MC3D-2026-${String(Math.floor(100 + Math.random() * 899))}`;
      const newProj: SavedProject = {
        id: newId,
        name: cleanName,
        updatedAt: nowLabel,
        reference: newRef,
        config: cleanConfig,
        quoteTTC: Math.round(quote.totalTTC),
        currentStep: 1,
        steps: createConstructionSteps(cleanName),
      };
      await saveProjectToFirestore(uid, newProj, true);
      setActiveProjectId(newId);
    }
  };

  const handleRegisterWithGoogle = async (draft: RegistrationDraft) => {
    setAuthLoading(true);
    setAuthError(null);
    authBootstrappingRef.current = true;

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const { createdNewProfile, bootstrappedProjectId } =
        await ensureUserProfileAndBootstrap(credential.user, draft, config);

      if (bootstrappedProjectId) {
        setActiveProjectId(bootstrappedProjectId);
      }

      if (pendingSaveAfterAuthRef.current && !createdNewProfile) {
        await persistProjectForSignedInUser(credential.user.uid, projects);
      }

      if (pendingSaveAfterAuthRef.current) {
        setSaveFeedback('Projet enregistré dans votre compte');
        window.setTimeout(() => setSaveFeedback(null), 2800);
      }

      pendingSaveAfterAuthRef.current = false;
      setRegisterModalOpen(false);
    } catch (error) {
      setAuthError(mapAuthErrorToFrench(error));
    } finally {
      authBootstrappingRef.current = false;
      setAuthLoading(false);
    }
  };

  const handleUpdateProfile = async (draft: RegistrationDraft) => {
    if (!user) return;
    await updateUserProfileInFirestore(
      user.uid,
      user.email || userProfile?.email || 'client@monchalet3d.app',
      draft
    );
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUserProfile(null);
    setProjects(INITIAL_SAVED_PROJECTS);
    setMessages(INITIAL_MESSAGES);
    setActiveProjectId(INITIAL_SAVED_PROJECTS[0].id);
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

  const handleSaveProject = async () => {
    if (!user) {
      pendingSaveAfterAuthRef.current = true;
      setAuthError(null);
      setRegisterModalOpen(true);
      return;
    }

    await persistProjectForSignedInUser(user.uid, projects);
    setSaveFeedback('Projet enregistré');
    window.setTimeout(() => setSaveFeedback(null), 2400);
  };

  const handleToggleChecklist = async (
    projectId: string,
    stepNumber: number,
    itemId: string
  ) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;

    const nextSteps = target.steps.map((step) => {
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

    const activeStep =
      nextSteps.find((s) => s.status === 'in-progress')?.number ||
      nextSteps.find((s) => s.status === 'upcoming')?.number ||
      13;

    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? { ...proj, currentStep: activeStep, steps: nextSteps }
          : proj
      )
    );

    if (user) {
      const nowLabel = new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      await updateProjectStepsInFirestore(user.uid, projectId, activeStep, nextSteps, nowLabel);
    }
  };

  const handleUpdateStepStatus = async (
    projectId: string,
    stepNumber: number,
    status: ConstructionStepStatus
  ) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;

    const nextSteps = target.steps.map((step) =>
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

    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? { ...proj, currentStep: activeStep, steps: nextSteps }
          : proj
      )
    );

    if (user) {
      const nowLabel = new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      await updateProjectStepsInFirestore(user.uid, projectId, activeStep, nextSteps, nowLabel);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (user) {
      await deleteProjectFromFirestore(user.uid, id);
    } else {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (activeProjectId === id && projects[0]) {
        setActiveProjectId(projects[0].id);
      }
    }
  };

  const handleSendMessage = async (text: string, includeProjectRef?: string) => {
    const nowTime = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const clientMsg: ConstructorMessage = {
      id: `m-${Date.now()}`,
      sender: 'client',
      author: userProfile?.displayName || user?.displayName || 'Vous',
      timestamp: `Aujourd'hui · ${nowTime}`,
      content: text,
      attachmentLabel: includeProjectRef,
    };

    if (user) {
      await sendMessageToFirestore(user.uid, clientMsg);
    } else {
      setMessages((prev) => [...prev, clientMsg]);
    }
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
              {user ? 'Mon compte' : 'Inscription / Connexion'}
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
          <>
            {!user && authReady && (
              <div className="border-b border-[#E4E2DC] bg-white">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-3 text-xs">
                  <p className="text-[#5A5E66]">
                    Aperçu local du suivi de chantier. Inscrivez-vous pour mémoriser et synchroniser
                    vos validations de travaux.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('compte')}
                    className="font-semibold text-[#9A5B25] hover:underline whitespace-nowrap shrink-0"
                  >
                    Créer mon compte client →
                  </button>
                </div>
              </div>
            )}
            <ConstructionView
              projects={projects}
              activeProjectId={activeProjectId}
              onSelectProject={setActiveProjectId}
              onToggleChecklist={handleToggleChecklist}
              onUpdateStepStatus={handleUpdateStepStatus}
            />
          </>
        )}

        {section === 'compte' && (
          <AccountView
            user={user}
            authReady={authReady}
            userProfile={userProfile}
            authLoading={authLoading}
            authError={authError}
            projects={projects}
            invoices={INITIAL_INVOICES}
            messages={messages}
            onRegisterWithGoogle={handleRegisterWithGoogle}
            onUpdateProfile={handleUpdateProfile}
            onSignOut={handleSignOut}
            onLoadProject={(proj) => {
              setConfig(proj.config);
              setActiveProjectId(proj.id);
              navigateTo('constructeur');
            }}
            onDeleteProject={handleDeleteProject}
            onOpenConstruction={(projectId) => {
              setActiveProjectId(projectId);
              navigateTo('construction');
            }}
            onOpenPlans={(proj) => {
              setConfig(proj.config);
              navigateTo('plans');
            }}
            onOpenBuilder={() => navigateTo('constructeur')}
            onSendMessage={handleSendMessage}
          />
        )}
      </main>

      {/* Registration Modal triggered when saving while logged out */}
      <AuthRegistrationModal
        isOpen={registerModalOpen}
        onClose={() => {
          pendingSaveAfterAuthRef.current = false;
          setRegisterModalOpen(false);
        }}
        onRegisterWithGoogle={handleRegisterWithGoogle}
        projectName={config.projectName || 'Mon Chalet Sur-Mesure'}
        authLoading={authLoading}
        authError={authError}
      />

      {/* Clean Architectural Footer */}
      <footer className="border-t border-[#E4E2DC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-8 text-xs text-[#646870]">
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-[#1C1E21]">MON CHALET 3D</p>
            <p>
              Conception 3D, chalets en kit, clés en main & suivi de chantier · International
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
              {user ? 'Mon compte' : 'Inscription / Connexion'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
