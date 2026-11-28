import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Box,
  Check,
  Download,
  FileText,
  FolderOpen,
  HardHat,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Pencil,
  Receipt,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { calculateQuote, formatEUR } from '../data/chaletData';
import { RegistrationDraft, UserProfile } from '../services/firestoreService';
import {
  ConstructorMessage,
  InvoiceRecord,
  SavedProject,
} from '../types/chalet';
import { generatePlanPdf, generateQuotePdf } from '../utils/pdfGenerator';

interface AccountViewProps {
  user: User | null;
  authReady: boolean;
  userProfile: UserProfile | null;
  authLoading: boolean;
  authError: string | null;
  projects: SavedProject[];
  invoices: InvoiceRecord[];
  messages: ConstructorMessage[];
  onRegisterWithGoogle: (draft: RegistrationDraft) => Promise<void>;
  onUpdateProfile: (draft: RegistrationDraft) => Promise<void>;
  onSignOut: () => Promise<void>;
  onLoadProject: (project: SavedProject) => void;
  onDeleteProject: (id: string) => void;
  onOpenConstruction: (projectId: string) => void;
  onOpenPlans: (project: SavedProject) => void;
  onOpenBuilder: () => void;
  onSendMessage: (text: string, includeProjectRef?: string) => void;
}

type AccountTab = 'projets' | 'factures' | 'messagerie';

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  authReady,
  userProfile,
  authLoading,
  authError,
  projects,
  invoices,
  messages,
  onRegisterWithGoogle,
  onUpdateProfile,
  onSignOut,
  onLoadProject,
  onDeleteProject,
  onOpenConstruction,
  onOpenPlans,
  onOpenBuilder,
  onSendMessage,
}) => {
  const [tab, setTab] = useState<AccountTab>('projets');
  const [draft, setDraft] = useState('');
  const [attachActive, setAttachActive] = useState(false);

  // Registration form fields (used before login)
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCountry, setRegCountry] = useState('');
  const [regCity, setRegCity] = useState('');

  // Profile edit form fields (used after login)
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCountry, setProfileCountry] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setProfileName(userProfile.displayName || '');
      setProfilePhone(userProfile.phone || '');
      setProfileCountry(userProfile.country || '');
      setProfileCity(userProfile.city || '');
    } else if (user) {
      setProfileName(user.displayName || '');
    }
  }, [userProfile, user]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(
      trimmed,
      attachActive && projects[0] ? `Config_${projects[0].reference}.pdf` : undefined
    );
    setDraft('');
    setAttachActive(false);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRegisterWithGoogle({
      displayName: regName,
      phone: regPhone,
      country: regCountry,
      city: regCity,
    });
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateProfile({
      displayName: profileName,
      phone: profilePhone,
      country: profileCountry,
      city: profileCity,
    });
    setEditingProfile(false);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2400);
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16 text-center text-sm text-[#5A5E66]">
        Chargement de votre espace client...
      </div>
    );
  }

  // Unauthenticated view: User Registration & Sign-In screen
  if (!user) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Value proposition */}
          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9A5B25]">
                Espace Client · Inscription & Sauvegarde Cloud
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#1C1E21] sm:text-4xl">
                Créez votre compte pour mémoriser votre chalet 3D
              </h1>
              <p className="text-sm leading-relaxed text-[#5A5E66]">
                Enregistrez vos configurations sur mesure, retrouvez vos plans cotés et devis PDF
                à tout moment, et pilotez les 13 étapes de construction de votre chalet partout dans
                le monde.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: 'Projets 3D mémorisés',
                  desc: 'Sauvegardez plusieurs variantes (rondins, Louisiane, ossature, lodge) et reprenez votre conception à la carte.',
                },
                {
                  title: 'Devis & Plans PDF',
                  desc: 'Générez des dossiers techniques complets avec liste de débit bois et chiffrage temps réel.',
                },
                {
                  title: 'Suivi 13 étapes',
                  desc: 'Cochez vos validations de chantier, de l’étude du terrain jusqu’à la remise des clés.',
                },
                {
                  title: 'Échanges constructeur',
                  desc: 'Conservez l’historique de vos questions techniques et pièces jointes 3D.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E4E2DC] bg-white p-4 space-y-1.5"
                >
                  <p className="font-display text-sm font-semibold text-[#1C1E21]">{item.title}</p>
                  <p className="text-xs leading-relaxed text-[#5A5E66]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Registration Card */}
          <div className="rounded-2xl border border-[#E4E2DC] bg-white p-6 sm:p-8 lg:col-span-6 space-y-5">
            <div className="space-y-1 border-b border-[#F0EEE8] pb-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#9A5B25]">
                <ShieldCheck className="h-4 w-4" />
                <span>Inscription rapide · Compte personnel sécurisé</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-[#1C1E21]">
                Inscription / Connexion Client
              </h2>
              <p className="text-xs text-[#5A5E66]">
                Renseignez vos coordonnées de projet (optionnel) puis finalisez avec votre compte
                Google. Votre configuration 3D en cours sera automatiquement enregistrée.
              </p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#4E525A]">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ex. Camille Martin"
                    className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#4E525A]">
                    Téléphone (optionnel)
                  </label>
                  <input
                    type="tel"
                    maxLength={40}
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+33 6 00 00 00 00"
                    className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#4E525A]">
                    Pays du terrain
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={regCountry}
                    onChange={(e) => setRegCountry(e.target.value)}
                    placeholder="France, Suisse, Canada, Maroc..."
                    className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#4E525A]">
                    Ville / Région
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="Annecy, Montréal, Marrakech..."
                    className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {authError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#1C1E21] px-5 py-3 text-sm font-semibold text-white hover:bg-[#9A5B25] disabled:opacity-60 transition-colors"
              >
                <Lock className="h-4 w-4" />
                <span>
                  {authLoading
                    ? 'Ouverture de la connexion Google...'
                    : 'S’inscrire / Se connecter avec Google'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Client Portal
  const displayTitle = userProfile?.displayName || user.displayName || user.email || 'Client';
  const locationParts = [userProfile?.city, userProfile?.country].filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      {/* Client Portal Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E4E2DC] pb-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#9A5B25]">
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" />
              <span>Espace Client · {displayTitle}</span>
            </span>
            {user.email && <span className="text-[#646870]">({user.email})</span>}
            {locationParts.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[#646870]">
                <MapPin className="h-3 w-3" />
                <span>{locationParts.join(', ')}</span>
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1C1E21] sm:text-4xl">
            Mon Compte & Projets
          </h1>
          <p className="text-sm text-[#5A5E66]">
            Retrouvez vos chalets enregistrés dans le cloud, téléchargez vos devis et plans PDF,
            consultez vos factures et échangez avec votre constructeur.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setEditingProfile((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D4CA] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC] whitespace-nowrap shrink-0"
          >
            {profileSaved ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Pencil className="h-3.5 w-3.5" />
            )}
            <span>{profileSaved ? 'Profil mis à jour' : 'Mon profil'}</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D4CA] bg-white px-3.5 py-2 text-xs font-semibold text-[#5A5E66] hover:border-red-300 hover:text-red-700 whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </div>

      {/* Collapsible Profile Editor */}
      {editingProfile && (
        <form
          onSubmit={handleProfileSave}
          className="rounded-2xl border border-[#E4E2DC] bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#1C1E21]">
              Informations personnelles du dossier
            </h2>
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="text-xs font-medium text-[#646870] hover:text-[#1C1E21]"
            >
              Fermer
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4E525A]">Nom complet</label>
              <input
                type="text"
                required
                maxLength={120}
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3 py-2 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4E525A]">Téléphone</label>
              <input
                type="tel"
                maxLength={40}
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="+33 6 ..."
                className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3 py-2 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4E525A]">Pays</label>
              <input
                type="text"
                maxLength={80}
                value={profileCountry}
                onChange={(e) => setProfileCountry(e.target.value)}
                placeholder="France, Suisse..."
                className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3 py-2 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4E525A]">
                Ville / Région
              </label>
              <input
                type="text"
                maxLength={100}
                value={profileCity}
                onChange={(e) => setProfileCity(e.target.value)}
                placeholder="Annecy..."
                className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3 py-2 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-[#9A5B25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#824B1D]"
            >
              Enregistrer mes coordonnées
            </button>
          </div>
        </form>
      )}

      {/* Workspace Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg border border-[#E4E2DC] bg-white p-1">
          {(
            [
              { id: 'projets', label: `Mes projets (${projects.length})`, icon: FolderOpen },
              { id: 'factures', label: 'Factures & Devis', icon: Receipt },
              { id: 'messagerie', label: 'Échanges constructeur', icon: MessageSquare },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  tab === t.id
                    ? 'bg-[#1C1E21] text-white'
                    : 'text-[#5A5E66] hover:text-[#1C1E21]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenBuilder}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#9A5B25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#824B1D] whitespace-nowrap shrink-0"
        >
          <Box className="h-3.5 w-3.5" />
          <span>Créer un nouveau chalet 3D</span>
        </button>
      </div>

      {/* Tab 1: Saved Projects */}
      {tab === 'projets' && (
        <>
          {projects.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E2DC] bg-white p-10 text-center space-y-4">
              <p className="font-display text-lg font-semibold text-[#1C1E21]">
                Aucun chalet enregistré pour le moment
              </p>
              <p className="mx-auto max-w-md text-sm text-[#5A5E66]">
                Configurez votre chalet sur mesure dans le Constructeur 3D puis cliquez sur «
                Enregistrer le projet » pour l’archiver dans votre compte.
              </p>
              <button
                type="button"
                onClick={onOpenBuilder}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1C1E21] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#9A5B25]"
              >
                <Box className="h-4 w-4" />
                <span>Ouvrir le Constructeur 3D</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {projects.map((proj) => {
                const completed = proj.steps.filter((s) => s.status === 'completed').length;
                const pct = Math.round((completed / proj.steps.length) * 100);
                const quote = calculateQuote(proj.config);
                const surface = Math.round(proj.config.widthM * proj.config.depthM);

                return (
                  <article
                    key={proj.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E4E2DC] bg-white p-6 space-y-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-mono text-xs text-[#646870]">
                            Réf. {proj.reference} · Mis à jour le {proj.updatedAt}
                          </p>
                          <h2 className="mt-1 font-display text-xl font-semibold text-[#1C1E21]">
                            {proj.name}
                          </h2>
                        </div>
                        <p className="font-mono text-lg font-semibold tabular-nums text-[#9A5B25]">
                          {formatEUR(quote.totalTTC)}
                        </p>
                      </div>

                      <p className="mt-3 text-xs text-[#5A5E66]">
                        {surface} m² · {proj.config.bedrooms} ch. · {proj.config.bathrooms} sdb ·{' '}
                        Forme {proj.config.shape} · Toiture {proj.config.roofType}
                      </p>

                      {/* Construction Progress */}
                      <div className="mt-4 space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#5A5E66]">Avancement chantier</span>
                          <span className="font-mono font-semibold tabular-nums text-[#1C1E21]">
                            Étape {completed}/{proj.steps.length} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                          <div className="h-full bg-[#9A5B25]" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EEE8] pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadProject(proj)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C1E21] px-3 py-2 text-xs font-semibold text-white hover:bg-[#9A5B25] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Box className="h-3.5 w-3.5" />
                          <span>Ouvrir en 3D</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenConstruction(proj.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D4CA] px-3 py-2 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC] whitespace-nowrap shrink-0"
                        >
                          <HardHat className="h-3.5 w-3.5" />
                          <span>Chantier</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPlans(proj)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D4CA] px-3 py-2 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC] whitespace-nowrap shrink-0"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Plans</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => generateQuotePdf(proj.config, quote, proj.reference)}
                          title="Télécharger le devis PDF"
                          className="rounded-lg border border-[#D8D4CA] p-2 text-[#1C1E21] hover:bg-[#F3F1EC]"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        {projects.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteProject(proj.id)}
                            title="Supprimer ce projet"
                            className="rounded-lg border border-[#E4E2DC] p-2 text-[#7A7D85] hover:border-red-300 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Tab 2: Invoices & PDF Documents */}
      {tab === 'factures' && (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white">
            <div className="border-b border-[#E4E2DC] bg-[#FAF9F5] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-[#1C1E21]">
                Factures & Situations de travaux
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E4E2DC] bg-[#FCFBF8] text-xs text-[#646870]">
                  <tr>
                    <th className="px-6 py-3 font-medium">N° Facture</th>
                    <th className="px-6 py-3 font-medium">Date</th>
                    <th className="px-6 py-3 font-medium">Échéance / Situation</th>
                    <th className="px-6 py-3 font-medium">Montant TTC</th>
                    <th className="px-6 py-3 font-medium">Statut</th>
                    <th className="px-6 py-3 text-right font-medium">Document</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EEE8]">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-[#FAF9F5]">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-[#1C1E21]">
                        {inv.number}
                      </td>
                      <td className="px-6 py-4 text-xs text-[#5A5E66]">{inv.date}</td>
                      <td className="px-6 py-4 text-sm font-medium text-[#1C1E21]">
                        {inv.milestone}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm font-semibold tabular-nums text-[#1C1E21]">
                        {formatEUR(inv.amountTTC)}
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold">
                        <span
                          className={
                            inv.status === 'Payée'
                              ? 'text-emerald-700'
                              : inv.status === 'À régler'
                              ? 'text-[#9A5B25]'
                              : 'text-[#646870]'
                          }
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            const proj = projects[0];
                            if (proj) {
                              generateQuotePdf(
                                proj.config,
                                calculateQuote(proj.config),
                                inv.number
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A5B25] hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E2DC] bg-white p-6">
            <div>
              <h3 className="font-display text-base font-semibold text-[#1C1E21]">
                Dossier technique téléchargeable
              </h3>
              <p className="text-xs text-[#5A5E66]">
                Exportez le plan côté et le devis complet de votre projet principal au format PDF.
              </p>
            </div>
            {projects[0] && (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => generatePlanPdf(projects[0].config)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D8D4CA] px-4 py-2 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Plan 2D PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    generateQuotePdf(
                      projects[0].config,
                      calculateQuote(projects[0].config),
                      projects[0].reference
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9A5B25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#824B1D]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Devis complet PDF</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Constructor Messaging */}
      {tab === 'messagerie' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E4E2DC] bg-white p-6 lg:col-span-4 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1C1E21]">
              Votre équipe dédiée
            </h2>
            <div className="border-t border-[#F0EEE8] pt-4 space-y-3 text-sm">
              <div>
                <p className="font-semibold text-[#1C1E21]">Marc Vasseur</p>
                <p className="text-xs text-[#646870]">Conducteur de travaux · International</p>
              </div>
              <div>
                <p className="font-semibold text-[#1C1E21]">Claire Delacroix</p>
                <p className="text-xs text-[#646870]">Architecte bois & Dossiers techniques</p>
              </div>
              <p className="pt-2 text-xs leading-relaxed text-[#5A5E66]">
                Réponse garantie sous 24h ouvrées. Joignez directement votre dernière configuration
                3D pour demander une modification de plan ou un chiffrage spécifique.
              </p>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-xl border border-[#E4E2DC] bg-white lg:col-span-8">
            <div className="flex-1 space-y-4 p-6 max-h-[420px] overflow-y-auto">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'client' ? 'items-end' : 'items-start'
                  }`}
                >
                  <span className="mb-1 text-[11px] text-[#646870]">
                    {msg.author} · {msg.timestamp}
                  </span>
                  <div
                    className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      msg.sender === 'client'
                        ? 'bg-[#1C1E21] text-white'
                        : 'border border-[#E4E2DC] bg-[#FAF9F5] text-[#1C1E21]'
                    }`}
                  >
                    <p>{msg.content}</p>
                    {msg.attachmentLabel && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#9A5B25]">
                        <FileText className="h-3.5 w-3.5" />
                        <span>{msg.attachmentLabel}</span>
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="border-t border-[#E4E2DC] bg-[#FAF9F5] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4E525A]">
                  <input
                    type="checkbox"
                    checked={attachActive}
                    onChange={(e) => setAttachActive(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#9A5B25]"
                  />
                  <span>Joindre la fiche technique 3D actuelle</span>
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={2000}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Écrire un message à votre conducteur de travaux..."
                  className="flex-1 rounded-lg border border-[#D8D4CA] bg-white px-4 py-2.5 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9A5B25] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#824B1D] whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Envoyer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
