export type AppSection =
  | 'accueil'
  | 'catalogue'
  | 'constructeur'
  | 'plans'
  | 'materiaux'
  | 'devis'
  | 'construction'
  | 'compte';

export type ChaletShape = 'rectangle' | 'L-shape' | 'mezzanine' | 'A-frame';

export type RoofType = 'gable' | 'mono' | 'flat' | 'alpine-steep';

export type RoofMaterial = 'zinc' | 'slate' | 'wood-shingle';

export type WoodType = 'epicea' | 'meleze' | 'douglas' | 'shou-sugi-ban';

export type WoodColor = 'natural' | 'honey' | 'charcoal' | 'ash-grey' | 'walnut';

export type WallThickness = 140 | 200 | 280;

export type InsulationType = 'laine-bois' | 'chanvre' | 'polyurethane-hp';

export type GlazingType = 'double-alu' | 'triple-bois-alu' | 'panoramique-minimal';

export type WindowStyle = 'classic' | 'panoramic' | 'atelier';

export type DoorStyle = 'oak-solid' | 'glazed-modern' | 'double-alpine';

export type InteriorStyle = 'nordic-light' | 'alpine-warm' | 'contemporary-dark';

export type DeliveryMode = 'kit' | 'montage' | 'cle-en-main';

export interface ChaletEquipment {
  woodStove: boolean;
  solarPanels: boolean;
  heatPump: boolean;
  sauna: boolean;
  domotique: boolean;
}

export interface ChaletConfig {
  modelId: string;
  projectName: string;
  surface: number; // 20, 30, 40, 50, 80, 100, 120+
  widthM: number;
  depthM: number;
  wallHeightM: number;
  bedrooms: number;
  bathrooms: number;
  shape: ChaletShape;
  roofType: RoofType;
  roofMaterial: RoofMaterial;
  woodType: WoodType;
  woodColor: WoodColor;
  wallThickness: WallThickness;
  insulation: InsulationType;
  glazing: GlazingType;
  windowStyle: WindowStyle;
  doorStyle: DoorStyle;
  hasTerrace: boolean;
  terraceDepth: number;
  hasBalcony: boolean;
  interiorStyle: InteriorStyle;
  deliveryMode: DeliveryMode;
  equipment: ChaletEquipment;
}

export interface CatalogModel {
  id: string;
  name: string;
  category: 'studio' | 'famille' | 'lodge';
  tagline: string;
  description: string;
  surface: number;
  dimensionsLabel: string;
  bedrooms: number;
  bathrooms: number;
  basePriceHT: number;
  leadTimeWeeks: number;
  imageUrl: string;
  presetConfig: Partial<ChaletConfig>;
}

export interface QuoteLineItem {
  id: string;
  category: string;
  label: string;
  detail: string;
  amountHT: number;
}

export interface QuoteBreakdown {
  items: QuoteLineItem[];
  totalHT: number;
  tvaRate: number;
  tvaAmount: number;
  totalTTC: number;
  pricePerSqmHT: number;
  estimatedWeeks: number;
  thermalRating: string;
}

export type ConstructionStepStatus = 'completed' | 'in-progress' | 'upcoming';

export interface ConstructionStep {
  number: number;
  title: string;
  subtitle: string;
  durationWeeks: number;
  status: ConstructionStepStatus;
  completedDate?: string;
  targetDate: string;
  responsible: string;
  checklist: { id: string; label: string; done: boolean }[];
  notes: string;
}

export interface InvoiceRecord {
  id: string;
  number: string;
  date: string;
  milestone: string;
  amountTTC: number;
  status: 'Payée' | 'À régler' | 'Planifiée';
}

export interface ConstructorMessage {
  id: string;
  sender: 'client' | 'constructeur';
  author: string;
  timestamp: string;
  content: string;
  attachmentLabel?: string;
}

export interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  reference: string;
  config: ChaletConfig;
  quoteTTC: number;
  currentStep: number;
  steps: ConstructionStep[];
}
