import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_CHALET_CONFIG,
  DEFAULT_OPENINGS,
  INITIAL_MESSAGES,
  calculateQuote,
  createConstructionSteps,
  getEffectiveArchitecturalStyle,
  getEffectiveRoofOverhangM,
  getEffectiveRoofPitchDeg,
  getEffectiveStiltHeightM,
} from '../data/chaletData';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  ChaletConfig,
  ChaletOpening,
  ConstructionStep,
  ConstructorMessage,
  SavedProject,
} from '../types/chalet';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  country?: string;
  city?: string;
}

export interface RegistrationDraft {
  displayName: string;
  phone: string;
  country: string;
  city: string;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : `id-${Date.now()}`;
}

export function sanitizeChaletConfig(raw: ChaletConfig): ChaletConfig {
  const openings: ChaletOpening[] = (
    raw.openings && raw.openings.length > 0 ? raw.openings : DEFAULT_OPENINGS
  )
    .slice(0, 24)
    .map((o, idx) => ({
      id: sanitizeId(o.id || `op-${idx + 1}`).slice(0, 64),
      facade: (['front', 'back', 'left', 'right'].includes(o.facade)
        ? o.facade
        : 'front') as ChaletOpening['facade'],
      kind: (['window', 'bay', 'door'].includes(o.kind)
        ? o.kind
        : 'window') as ChaletOpening['kind'],
      widthM: clamp(Number(o.widthM), 0.4, 8),
      heightM: clamp(Number(o.heightM), 0.4, 4),
      sillM: clamp(Number(o.sillM), 0, 2.5),
      offsetPct: clamp(Number(o.offsetPct), 5, 95),
    }));

  const widthM = clamp(Number(raw.widthM || DEFAULT_CHALET_CONFIG.widthM), 2, 40);
  const depthM = clamp(Number(raw.depthM || DEFAULT_CHALET_CONFIG.depthM), 2, 40);

  return {
    modelId: (raw.modelId || 'alpin-50').trim().slice(0, 64) || 'alpin-50',
    projectName:
      (raw.projectName || 'Mon Chalet Sur-Mesure').trim().slice(0, 120) ||
      'Mon Chalet Sur-Mesure',
    architecturalStyle: getEffectiveArchitecturalStyle(raw),
    stiltHeightM: clamp(getEffectiveStiltHeightM(raw), 0, 4),
    surface: clamp(Number(raw.surface || Math.round(widthM * depthM)), 10, 1000),
    widthM,
    depthM,
    wallHeightM: clamp(Number(raw.wallHeightM || 2.7), 2, 10),
    roofPitchDeg: clamp(getEffectiveRoofPitchDeg(raw), 0, 75),
    roofOverhangM: clamp(getEffectiveRoofOverhangM(raw), 0, 3),
    studSpacingMm: raw.studSpacingMm === 400 ? 400 : 600,
    livingRatioPct: clamp(Number(raw.livingRatioPct ?? 58), 20, 90),
    kitchenLayout: (['lineaire', 'L', 'ilot'].includes(raw.kitchenLayout || '')
      ? raw.kitchenLayout
      : 'L') as 'lineaire' | 'L' | 'ilot',
    stovePosition: (['left', 'center', 'right'].includes(raw.stovePosition || '')
      ? raw.stovePosition
      : 'left') as 'left' | 'center' | 'right',
    openings,
    bedrooms: clamp(Math.round(Number(raw.bedrooms ?? 2)), 0, 12),
    bathrooms: clamp(Math.round(Number(raw.bathrooms ?? 1)), 0, 8),
    shape: (['rectangle', 'L-shape', 'mezzanine', 'A-frame'].includes(raw.shape)
      ? raw.shape
      : 'rectangle') as ChaletConfig['shape'],
    roofType: (['gable', 'mono', 'flat', 'alpine-steep'].includes(raw.roofType)
      ? raw.roofType
      : 'gable') as ChaletConfig['roofType'],
    roofMaterial: (['zinc', 'slate', 'wood-shingle', 'thatch'].includes(
      raw.roofMaterial
    )
      ? raw.roofMaterial
      : 'zinc') as ChaletConfig['roofMaterial'],
    woodType: (['epicea', 'meleze', 'douglas', 'shou-sugi-ban'].includes(raw.woodType)
      ? raw.woodType
      : 'meleze') as ChaletConfig['woodType'],
    woodColor: (['natural', 'honey', 'charcoal', 'ash-grey', 'walnut'].includes(
      raw.woodColor
    )
      ? raw.woodColor
      : 'honey') as ChaletConfig['woodColor'],
    wallThickness: ([140, 200, 280].includes(raw.wallThickness)
      ? raw.wallThickness
      : 200) as ChaletConfig['wallThickness'],
    insulation: (['laine-bois', 'chanvre', 'polyurethane-hp'].includes(raw.insulation)
      ? raw.insulation
      : 'laine-bois') as ChaletConfig['insulation'],
    glazing: (['double-alu', 'triple-bois-alu', 'panoramique-minimal'].includes(
      raw.glazing
    )
      ? raw.glazing
      : 'triple-bois-alu') as ChaletConfig['glazing'],
    windowStyle: (['classic', 'panoramic', 'atelier'].includes(raw.windowStyle)
      ? raw.windowStyle
      : 'panoramic') as ChaletConfig['windowStyle'],
    doorStyle: (['oak-solid', 'glazed-modern', 'double-alpine'].includes(
      raw.doorStyle
    )
      ? raw.doorStyle
      : 'glazed-modern') as ChaletConfig['doorStyle'],
    hasTerrace: Boolean(raw.hasTerrace),
    terraceDepth: clamp(Number(raw.terraceDepth ?? 3), 0, 10),
    hasBalcony: Boolean(raw.hasBalcony),
    interiorStyle: (['nordic-light', 'alpine-warm', 'contemporary-dark'].includes(
      raw.interiorStyle
    )
      ? raw.interiorStyle
      : 'alpine-warm') as ChaletConfig['interiorStyle'],
    deliveryMode: (['kit', 'montage', 'cle-en-main'].includes(raw.deliveryMode)
      ? raw.deliveryMode
      : 'cle-en-main') as ChaletConfig['deliveryMode'],
    equipment: {
      woodStove: Boolean(raw.equipment?.woodStove),
      solarPanels: Boolean(raw.equipment?.solarPanels),
      heatPump: Boolean(raw.equipment?.heatPump),
      sauna: Boolean(raw.equipment?.sauna),
      domotique: Boolean(raw.equipment?.domotique),
    },
  };
}

export function sanitizeSteps(steps: ConstructionStep[]): ConstructionStep[] {
  return steps.slice(0, 13).map((step, index) => {
    const cleanStep: ConstructionStep = {
      number: Math.round(clamp(Number(step.number || index + 1), 1, 13)),
      title: (step.title || `Étape ${index + 1}`).slice(0, 120),
      subtitle: (step.subtitle || '').slice(0, 240),
      durationWeeks: clamp(Number(step.durationWeeks || 1), 0, 52),
      status: (['completed', 'in-progress', 'upcoming'].includes(step.status)
        ? step.status
        : 'upcoming') as ConstructionStep['status'],
      targetDate: (step.targetDate || '').slice(0, 40),
      responsible: (step.responsible || 'Équipe MON CHALET 3D').slice(0, 120),
      checklist: (step.checklist || []).slice(0, 12).map((item, cIdx) => ({
        id: sanitizeId(item.id || `c-${index + 1}-${cIdx + 1}`).slice(0, 40),
        label: (item.label || '').slice(0, 180),
        done: Boolean(item.done),
      })),
      notes: (step.notes || '').slice(0, 500),
    };
    if (step.completedDate && step.completedDate.trim()) {
      cleanStep.completedDate = step.completedDate.trim().slice(0, 40);
    }
    return cleanStep;
  });
}

export async function ensureUserProfileAndBootstrap(
  user: User,
  draft: RegistrationDraft | null,
  activeConfig: ChaletConfig
): Promise<{ createdNewProfile: boolean; bootstrappedProjectId?: string }> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const email = (user.email || 'client@monchalet3d.app').trim().slice(0, 254);
  const fallbackName =
    draft?.displayName.trim() ||
    user.displayName?.trim() ||
    email.split('@')[0] ||
    'Client MON CHALET 3D';

  if (!snap.exists()) {
    const profilePayload: Record<string, unknown> = {
      uid: user.uid,
      email,
      displayName: fallbackName.slice(0, 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (draft?.phone.trim()) profilePayload.phone = draft.phone.trim().slice(0, 40);
    if (draft?.country.trim()) profilePayload.country = draft.country.trim().slice(0, 80);
    if (draft?.city.trim()) profilePayload.city = draft.city.trim().slice(0, 100);

    try {
      await setDoc(userRef, profilePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }

    // Seed initial project preserving active 3D configuration
    const cleanConfig = sanitizeChaletConfig(activeConfig);
    const quoteTTC = Math.max(0, Math.round(calculateQuote(cleanConfig).totalTTC));
    const nowLabel = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const projectId = `proj-${Date.now()}`;
    const projectPath = `users/${user.uid}/projects/${projectId}`;

    try {
      await setDoc(doc(db, 'users', user.uid, 'projects', projectId), {
        id: projectId,
        ownerId: user.uid,
        name: cleanConfig.projectName,
        reference: `MC3D-2026-${String(Math.floor(100 + Math.random() * 899))}`,
        updatedAtLabel: nowLabel.slice(0, 40),
        quoteTTC,
        currentStep: 1,
        config: cleanConfig,
        steps: sanitizeSteps(createConstructionSteps(cleanConfig.projectName)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, projectPath);
    }

    // Seed initial welcome message from builder
    const welcomeMsg = INITIAL_MESSAGES[0];
    const msgId = `msg-welcome-${Date.now()}`;
    const msgPath = `users/${user.uid}/messages/${msgId}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'messages', msgId), {
        id: msgId,
        ownerId: user.uid,
        sender: 'constructeur',
        author: welcomeMsg.author.slice(0, 120),
        timestamp: 'Bienvenue',
        content: `Bonjour ${fallbackName.split(' ')[0]}, votre espace client MON CHALET 3D est activé. Votre projet "${cleanConfig.projectName}" est enregistré et prêt pour l’étude technique.`,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, msgPath);
    }

    return { createdNewProfile: true, bootstrappedProjectId: projectId };
  }

  // Returning user: update profile fields only if user explicitly provided draft info
  if (
    draft &&
    (draft.displayName.trim() || draft.phone.trim() || draft.country.trim() || draft.city.trim())
  ) {
    const updatePayload: Record<string, unknown> = {
      displayName: (draft.displayName.trim() || snap.data()?.displayName || fallbackName).slice(0, 120),
      email,
      updatedAt: serverTimestamp(),
    };
    if (draft.phone.trim()) updatePayload.phone = draft.phone.trim().slice(0, 40);
    if (draft.country.trim()) updatePayload.country = draft.country.trim().slice(0, 80);
    if (draft.city.trim()) updatePayload.city = draft.city.trim().slice(0, 100);

    try {
      await updateDoc(userRef, updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  return { createdNewProfile: false };
}

export async function updateUserProfileInFirestore(
  uid: string,
  email: string,
  fields: RegistrationDraft
): Promise<void> {
  const userPath = `users/${uid}`;
  const payload: Record<string, unknown> = {
    displayName: (fields.displayName.trim() || 'Client MON CHALET 3D').slice(0, 120),
    email: email.trim().slice(0, 254),
    phone: fields.phone.trim().slice(0, 40),
    country: fields.country.trim().slice(0, 80),
    city: fields.city.trim().slice(0, 100),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function saveProjectToFirestore(
  uid: string,
  project: SavedProject,
  isNew: boolean
): Promise<void> {
  const projectId = sanitizeId(project.id);
  const projectPath = `users/${uid}/projects/${projectId}`;
  const cleanConfig = sanitizeChaletConfig(project.config);
  const cleanName = (project.name || cleanConfig.projectName).trim().slice(0, 120) || 'Mon Chalet';
  const updatedAtLabel = (project.updatedAt || '').trim().slice(0, 40) || 'Aujourd’hui';
  const quoteTTC = Math.max(0, Math.round(Number(project.quoteTTC) || 0));

  if (isNew) {
    try {
      await setDoc(doc(db, 'users', uid, 'projects', projectId), {
        id: projectId,
        ownerId: uid,
        name: cleanName,
        reference: (project.reference || `MC3D-2026-001`).slice(0, 64),
        updatedAtLabel,
        quoteTTC,
        currentStep: Math.round(clamp(Number(project.currentStep || 1), 1, 13)),
        config: cleanConfig,
        steps: sanitizeSteps(project.steps),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, projectPath);
    }
  } else {
    try {
      await updateDoc(doc(db, 'users', uid, 'projects', projectId), {
        name: cleanName,
        updatedAtLabel,
        quoteTTC,
        config: cleanConfig,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, projectPath);
    }
  }
}

export async function updateProjectStepsInFirestore(
  uid: string,
  projectId: string,
  currentStep: number,
  steps: ConstructionStep[],
  updatedAtLabel: string
): Promise<void> {
  const safeId = sanitizeId(projectId);
  const projectPath = `users/${uid}/projects/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'projects', safeId), {
      currentStep: Math.round(clamp(currentStep, 1, 13)),
      steps: sanitizeSteps(steps),
      updatedAtLabel: updatedAtLabel.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, projectPath);
  }
}

export async function deleteProjectFromFirestore(
  uid: string,
  projectId: string
): Promise<void> {
  const safeId = sanitizeId(projectId);
  const projectPath = `users/${uid}/projects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'projects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, projectPath);
  }
}

export async function sendMessageToFirestore(
  uid: string,
  message: ConstructorMessage
): Promise<void> {
  const safeId = sanitizeId(message.id);
  const msgPath = `users/${uid}/messages/${safeId}`;
  const payload: Record<string, unknown> = {
    id: safeId,
    ownerId: uid,
    sender: message.sender,
    author: message.author.trim().slice(0, 120) || 'Client',
    timestamp: message.timestamp.trim().slice(0, 60) || 'Aujourd’hui',
    content: message.content.trim().slice(0, 2000),
    createdAt: serverTimestamp(),
  };
  if (message.attachmentLabel && message.attachmentLabel.trim()) {
    payload.attachmentLabel = message.attachmentLabel.trim().slice(0, 160);
  }

  try {
    await setDoc(doc(db, 'users', uid, 'messages', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, msgPath);
  }
}

export function subscribeToUserWorkspace(
  uid: string,
  callbacks: {
    onProfile: (profile: UserProfile | null) => void;
    onProjects: (projects: SavedProject[]) => void;
    onMessages: (messages: ConstructorMessage[]) => void;
  }
): () => void {
  const userPath = `users/${uid}`;
  const projectsPath = `users/${uid}/projects`;
  const messagesPath = `users/${uid}/messages`;

  const unsubProfile = onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        callbacks.onProfile(null);
        return;
      }
      const d = snap.data();
      callbacks.onProfile({
        uid: String(d.uid || uid),
        email: String(d.email || ''),
        displayName: String(d.displayName || ''),
        phone: typeof d.phone === 'string' ? d.phone : '',
        country: typeof d.country === 'string' ? d.country : '',
        city: typeof d.city === 'string' ? d.city : '',
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, userPath);
    }
  );

  const projectsQuery = query(
    collection(db, 'users', uid, 'projects'),
    where('ownerId', '==', uid)
  );
  const unsubProjects = onSnapshot(
    projectsQuery,
    (snapshot) => {
      const list: SavedProject[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          name: String(d.name || 'Mon Chalet'),
          updatedAt: String(d.updatedAtLabel || 'Aujourd’hui'),
          reference: String(d.reference || 'MC3D-2026'),
          config: sanitizeChaletConfig(d.config as ChaletConfig),
          quoteTTC: Number(d.quoteTTC || 0),
          currentStep: Number(d.currentStep || 1),
          steps: Array.isArray(d.steps)
            ? (d.steps as ConstructionStep[])
            : createConstructionSteps(String(d.name || 'Mon Chalet')),
          _createdMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : 0,
        };
      })
        .sort((a, b) => (b as { _createdMs: number })._createdMs - (a as { _createdMs: number })._createdMs)
        .map(({ _createdMs: _unused, ...rest }) => rest);

      callbacks.onProjects(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, projectsPath);
    }
  );

  const messagesQuery = query(
    collection(db, 'users', uid, 'messages'),
    where('ownerId', '==', uid)
  );
  const unsubMessages = onSnapshot(
    messagesQuery,
    (snapshot) => {
      const list: ConstructorMessage[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: String(d.id || docSnap.id),
            sender: (d.sender === 'constructeur' ? 'constructeur' : 'client') as
              | 'client'
              | 'constructeur',
            author: String(d.author || 'Client'),
            timestamp: String(d.timestamp || ''),
            content: String(d.content || ''),
            attachmentLabel:
              typeof d.attachmentLabel === 'string' ? d.attachmentLabel : undefined,
            _createdMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : 0,
          };
        })
        .sort((a, b) => a._createdMs - b._createdMs)
        .map(({ _createdMs: _unused, ...rest }) => rest);

      callbacks.onMessages(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, messagesPath);
    }
  );

  return () => {
    unsubProfile();
    unsubProjects();
    unsubMessages();
  };
}
