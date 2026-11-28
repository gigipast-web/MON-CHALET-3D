import React, { useState } from 'react';
import { CheckCircle2, Lock, X } from 'lucide-react';
import { RegistrationDraft } from '../services/firestoreService';

interface AuthRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterWithGoogle: (draft: RegistrationDraft) => Promise<void>;
  projectName: string;
  authLoading: boolean;
  authError: string | null;
}

export const AuthRegistrationModal: React.FC<AuthRegistrationModalProps> = ({
  isOpen,
  onClose,
  onRegisterWithGoogle,
  projectName,
  authLoading,
  authError,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRegisterWithGoogle({ displayName, phone, country, city });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1E21]/55 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-[#E4E2DC] bg-white p-6 sm:p-8 space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#646870] hover:bg-[#F3F1EC] hover:text-[#1C1E21]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1.5 pr-6">
          <p className="text-xs font-semibold text-[#9A5B25]">
            Inscription client · Sauvegarde cloud
          </p>
          <h2 id="auth-modal-title" className="font-display text-2xl font-semibold text-[#1C1E21]">
            Enregistrer « {projectName} »
          </h2>
          <p className="text-sm text-[#5A5E66]">
            Créez votre compte en quelques secondes pour mémoriser votre chalet 3D, suivre les 13
            étapes de construction et télécharger vos devis PDF.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4E525A]">
                Nom complet (optionnel)
              </label>
              <input
                type="text"
                maxLength={120}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ex. Camille Martin"
                className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4E525A]">
                Téléphone (optionnel)
              </label>
              <input
                type="tel"
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+33 6 00 00 00 00"
                className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4E525A]">
                Pays du projet (optionnel)
              </label>
              <input
                type="text"
                maxLength={80}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="France, Suisse, Canada..."
                className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4E525A]">
                Ville / Région (optionnel)
              </label>
              <input
                type="text"
                maxLength={100}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Annecy, Valais, Québec..."
                className="w-full rounded-lg border border-[#D8D4CA] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1E21] focus:border-[#9A5B25] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {authError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {authError}
            </div>
          )}

          <div className="space-y-2 pt-2">
            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1C1E21] px-4 py-3 text-sm font-semibold text-white hover:bg-[#9A5B25] disabled:opacity-60 transition-colors"
            >
              <Lock className="h-4 w-4" />
              <span>
                {authLoading
                  ? 'Inscription & sauvegarde en cours...'
                  : 'S’inscrire et enregistrer avec Google'}
              </span>
            </button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#646870]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#9A5B25]" />
              <span>Vos projets restent privés et synchronisés sur tous vos appareils.</span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
