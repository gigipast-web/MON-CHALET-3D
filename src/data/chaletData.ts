import {
  ArchitecturalStyle,
  BomItem,
  CatalogModel,
  ChaletConfig,
  ChaletOpening,
  ConstructionStep,
  ConstructorMessage,
  InvoiceRecord,
  QuoteBreakdown,
  QuoteLineItem,
  SavedProject,
} from '../types/chalet';

export const HERO_CHALET_IMAGE = '/src/assets/images/hero_alpine_chalet_1795890384083.jpg';
export const CATALOG_NORDIC_IMAGE = '/src/assets/images/catalog_chalet_nordic_1795890384137.jpg';
export const CATALOG_LODGE_IMAGE = '/src/assets/images/catalog_chalet_lodge_1795890384549.jpg';
export const CATALOG_STUDIO_IMAGE = '/src/assets/images/catalog_chalet_studio_1795890384517.jpg';
export const MATERIAL_CRAFT_IMAGE = '/src/assets/images/material_wood_craft_1795890385615.jpg';

export const DEFAULT_OPENINGS: ChaletOpening[] = [
  {
    id: 'op-front-bay',
    facade: 'front',
    kind: 'bay',
    widthM: 3.2,
    heightM: 2.2,
    sillM: 0,
    offsetPct: 36,
  },
  {
    id: 'op-front-door',
    facade: 'front',
    kind: 'door',
    widthM: 1.05,
    heightM: 2.15,
    sillM: 0,
    offsetPct: 76,
  },
  {
    id: 'op-back-win1',
    facade: 'back',
    kind: 'window',
    widthM: 1.4,
    heightM: 1.25,
    sillM: 0.9,
    offsetPct: 28,
  },
  {
    id: 'op-back-win2',
    facade: 'back',
    kind: 'window',
    widthM: 1.4,
    heightM: 1.25,
    sillM: 0.9,
    offsetPct: 72,
  },
  {
    id: 'op-left-win',
    facade: 'left',
    kind: 'window',
    widthM: 1.8,
    heightM: 1.5,
    sillM: 0.75,
    offsetPct: 50,
  },
  {
    id: 'op-right-win',
    facade: 'right',
    kind: 'window',
    widthM: 1.2,
    heightM: 1.25,
    sillM: 0.9,
    offsetPct: 45,
  },
];

export function getEffectiveOpenings(config: ChaletConfig): ChaletOpening[] {
  if (config.openings && config.openings.length > 0) {
    return config.openings;
  }
  return DEFAULT_OPENINGS;
}

export const ARCHITECTURAL_STYLES: {
  id: ArchitecturalStyle;
  label: string;
  subtitle: string;
  description: string;
  priceMultiplier: number;
  defaultRoofType: ChaletConfig['roofType'];
  defaultRoofMaterial: ChaletConfig['roofMaterial'];
  defaultWoodColor: ChaletConfig['woodColor'];
  defaultPitchDeg: number;
  defaultOverhangM: number;
  defaultStiltM: number;
  defaultTerrace: boolean;
  defaultTerraceDepth: number;
}[] = [
  {
    id: 'alpin-ossature',
    label: 'Ossature Alpine',
    subtitle: 'Structure bois isolée contemporaine',
    description: 'Murs à ossature bois haute précision, bardage profilé et lignes épurées.',
    priceMultiplier: 1.0,
    defaultRoofType: 'gable',
    defaultRoofMaterial: 'zinc',
    defaultWoodColor: 'honey',
    defaultPitchDeg: 32,
    defaultOverhangM: 0.55,
    defaultStiltM: 0.28,
    defaultTerrace: true,
    defaultTerraceDepth: 3.0,
  },
  {
    id: 'rondins',
    label: 'Rondins / Fuste',
    subtitle: 'Bois massif empilé à angles croisés',
    description: 'Véritables fustes cylindriques empilées avec entailles d’angles apparentes.',
    priceMultiplier: 1.18,
    defaultRoofType: 'gable',
    defaultRoofMaterial: 'wood-shingle',
    defaultWoodColor: 'honey',
    defaultPitchDeg: 35,
    defaultOverhangM: 0.75,
    defaultStiltM: 0.32,
    defaultTerrace: true,
    defaultTerraceDepth: 2.5,
  },
  {
    id: 'louisiane',
    label: 'Style Louisiane',
    subtitle: 'Pilotis, galerie couverte & colonnes',
    description: 'Surélevé sur pilotis avec véranda ombragée à colonnade, balustrades et volets.',
    priceMultiplier: 1.14,
    defaultRoofType: 'gable',
    defaultRoofMaterial: 'slate',
    defaultWoodColor: 'natural',
    defaultPitchDeg: 28,
    defaultOverhangM: 0.65,
    defaultStiltM: 0.95,
    defaultTerrace: true,
    defaultTerraceDepth: 2.6,
  },
  {
    id: 'africain',
    label: 'Lodge Africain',
    subtitle: 'Toit chaume débordant & véranda bois',
    description: 'Poteaux ronds, soubassement pierre chaude, large toiture chaume ventilée.',
    priceMultiplier: 1.1,
    defaultRoofType: 'alpine-steep',
    defaultRoofMaterial: 'thatch',
    defaultWoodColor: 'walnut',
    defaultPitchDeg: 40,
    defaultOverhangM: 0.9,
    defaultStiltM: 0.45,
    defaultTerrace: true,
    defaultTerraceDepth: 2.8,
  },
  {
    id: 'nordique-scand',
    label: 'Style Nordique',
    subtitle: 'Pignon vitré & bardage scandinave',
    description: 'Volumes minimalistes, débords courts et grandes ouvertures plein cadre.',
    priceMultiplier: 1.05,
    defaultRoofType: 'alpine-steep',
    defaultRoofMaterial: 'zinc',
    defaultWoodColor: 'ash-grey',
    defaultPitchDeg: 42,
    defaultOverhangM: 0.35,
    defaultStiltM: 0.28,
    defaultTerrace: true,
    defaultTerraceDepth: 2.5,
  },
  {
    id: 'japonais-machiya',
    label: 'Pavillon Japonais',
    subtitle: 'Claustras bois & larges avant-toits',
    description: 'Bois foncé carbonisé, brise-soleil kōshi et toiture basse à grand débord.',
    priceMultiplier: 1.12,
    defaultRoofType: 'gable',
    defaultRoofMaterial: 'slate',
    defaultWoodColor: 'charcoal',
    defaultPitchDeg: 24,
    defaultOverhangM: 0.85,
    defaultStiltM: 0.36,
    defaultTerrace: true,
    defaultTerraceDepth: 2.4,
  },
];

export function getEffectiveArchitecturalStyle(config: ChaletConfig): ArchitecturalStyle {
  return config.architecturalStyle ?? 'alpin-ossature';
}

export function getEffectiveStiltHeightM(config: ChaletConfig): number {
  if (typeof config.stiltHeightM === 'number') return config.stiltHeightM;
  const style = getEffectiveArchitecturalStyle(config);
  return ARCHITECTURAL_STYLES.find((s) => s.id === style)?.defaultStiltM ?? 0.28;
}

export function getEffectiveRoofPitchDeg(config: ChaletConfig): number {
  if (typeof config.roofPitchDeg === 'number') return config.roofPitchDeg;
  if (config.roofType === 'flat') return 3;
  if (config.roofType === 'mono') return 16;
  if (config.roofType === 'alpine-steep') return 45;
  return 32;
}

export function getEffectiveRoofOverhangM(config: ChaletConfig): number {
  return typeof config.roofOverhangM === 'number' ? config.roofOverhangM : 0.55;
}

export const DEFAULT_CHALET_CONFIG: ChaletConfig = {
  modelId: 'alpin-50',
  projectName: 'Chalet du Belvédère',
  architecturalStyle: 'alpin-ossature',
  stiltHeightM: 0.28,
  surface: 50,
  widthM: 8.5,
  depthM: 6.0,
  wallHeightM: 2.7,
  roofPitchDeg: 32,
  roofOverhangM: 0.55,
  studSpacingMm: 600,
  livingRatioPct: 58,
  kitchenLayout: 'L',
  stovePosition: 'left',
  openings: DEFAULT_OPENINGS,
  bedrooms: 2,
  bathrooms: 1,
  shape: 'rectangle',
  roofType: 'gable',
  roofMaterial: 'zinc',
  woodType: 'meleze',
  woodColor: 'honey',
  wallThickness: 200,
  insulation: 'laine-bois',
  glazing: 'triple-bois-alu',
  windowStyle: 'panoramic',
  doorStyle: 'glazed-modern',
  hasTerrace: true,
  terraceDepth: 3,
  hasBalcony: false,
  interiorStyle: 'alpine-warm',
  deliveryMode: 'cle-en-main',
  equipment: {
    woodStove: true,
    solarPanels: false,
    heatPump: true,
    sauna: false,
    domotique: false,
  },
};

export const WOOD_COLORS: {
  id: ChaletConfig['woodColor'];
  label: string;
  hex: string;
  grainHex: string;
  description: string;
}[] = [
  {
    id: 'natural',
    label: 'Naturel Brut',
    hex: '#D4B48C',
    grainHex: '#B69165',
    description: 'Finition brute satinée révélant le veinage d’origine',
  },
  {
    id: 'honey',
    label: 'Miel Alpin',
    hex: '#B87A44',
    grainHex: '#8E5729',
    description: 'Huile chaude protectrice anti-UV aux reflets dorés',
  },
  {
    id: 'walnut',
    label: 'Noyer Fumé',
    hex: '#6E4A32',
    grainHex: '#4E311E',
    description: 'Lasure profonde chaleureuse pour intégration forestière',
  },
  {
    id: 'ash-grey',
    label: 'Gris Patiné',
    hex: '#92918B',
    grainHex: '#6F6E68',
    description: 'Pré-grisaillement minéral aspect altitude vieilli',
  },
  {
    id: 'charcoal',
    label: 'Noir Charbon',
    hex: '#2F3032',
    grainHex: '#1D1E20',
    description: 'Saturateur profond inspiration Shou Sugi Ban',
  },
];

export const WOOD_ESSENCES: {
  id: ChaletConfig['woodType'];
  label: string;
  origin: string;
  density: string;
  lifespan: string;
  pricePerSqmHT: number;
  description: string;
}[] = [
  {
    id: 'epicea',
    label: 'Épicéa Nordique',
    origin: 'Forêts gérées durablement · Certifié PEFC',
    density: '470 kg/m³',
    lifespan: '45+ ans',
    pricePerSqmHT: 0,
    description: 'Bois léger et clair, excellente stabilité thermique et rapport qualité-prix.',
  },
  {
    id: 'douglas',
    label: 'Douglas Cœur Rouge',
    origin: 'Forêts de montagne · Classe 3 naturelle',
    density: '540 kg/m³',
    lifespan: '60+ ans',
    pricePerSqmHT: 95,
    description: 'Résineux durable naturellement imputrescible, teinte rosée chaleureuse.',
  },
  {
    id: 'meleze',
    label: 'Mélèze des Alpes',
    origin: 'Massifs alpins · Haute densité',
    density: '610 kg/m³',
    lifespan: '75+ ans',
    pricePerSqmHT: 165,
    description: 'Essence de haute montagne dense, résistance exceptionnelle au gel et UV.',
  },
  {
    id: 'shou-sugi-ban',
    label: 'Mélèze Brûlé (Shou Sugi Ban)',
    origin: 'Carbonisation artisanale en atelier',
    density: '620 kg/m³',
    lifespan: '85+ ans',
    pricePerSqmHT: 240,
    description: 'Protection naturelle par carbonisation contre insectes, champignons et feu.',
  },
];

export const WALL_THICKNESS_OPTIONS: {
  value: ChaletConfig['wallThickness'];
  label: string;
  usage: string;
  uValue: string;
  multiplier: number;
}[] = [
  {
    value: 140,
    label: '140 mm · Ossature Essentielle',
    usage: 'Studio de jardin, usage 3 saisons ou bureau',
    uValue: 'U = 0,22 W/m²K',
    multiplier: 1.0,
  },
  {
    value: 200,
    label: '200 mm · Confort 4 Saisons',
    usage: 'Résidence principale ou secondaire 4 saisons',
    uValue: 'U = 0,15 W/m²K',
    multiplier: 1.12,
  },
  {
    value: 280,
    label: '280 mm · Haute Altitude Passive',
    usage: 'Climat montagnard sévère (> 1 200 m)',
    uValue: 'U = 0,11 W/m²K',
    multiplier: 1.24,
  },
];

export const INSULATION_OPTIONS: {
  id: ChaletConfig['insulation'];
  label: string;
  rValue: string;
  acoustic: string;
  pricePerSqmHT: number;
  description: string;
}[] = [
  {
    id: 'laine-bois',
    label: 'Fibre de Bois Haute Densité',
    rValue: 'R = 6,8 m²K/W',
    acoustic: '-48 dB',
    pricePerSqmHT: 75,
    description: 'Déphasage thermique estival exceptionnel (12h) et régulation hygrométrique.',
  },
  {
    id: 'chanvre',
    label: 'Béton & Laine de Chanvre Bio',
    rValue: 'R = 6,2 m²K/W',
    acoustic: '-50 dB',
    pricePerSqmHT: 95,
    description: 'Isolant biosourcé zéro COV, confort acoustique et perspirance.',
  },
  {
    id: 'polyurethane-hp',
    label: 'Panneaux PIR Haute Performance',
    rValue: 'R = 8,1 m²K/W',
    acoustic: '-41 dB',
    pricePerSqmHT: 65,
    description: 'Résistance thermique maximale à épaisseur réduite pour optimiser l’espace intérieur.',
  },
];

export const ROOF_TYPES: {
  id: ChaletConfig['roofType'];
  label: string;
  slope: string;
  priceFactor: number;
}[] = [
  { id: 'gable', label: 'Double Pente Classique', slope: '32°', priceFactor: 1.0 },
  { id: 'alpine-steep', label: 'Pente Alpine Neige', slope: '45°', priceFactor: 1.14 },
  { id: 'mono', label: 'Monopente Contemporaine', slope: '16°', priceFactor: 1.05 },
  { id: 'flat', label: 'Toit Plat Végétalisable', slope: '3°', priceFactor: 1.12 },
];

export const ROOF_MATERIALS: {
  id: ChaletConfig['roofMaterial'];
  label: string;
  colorHex: string;
  pricePerSqmHT: number;
  description: string;
}[] = [
  {
    id: 'zinc',
    label: 'Zinc Joint Debout Anthracite',
    colorHex: '#2C3036',
    pricePerSqmHT: 115,
    description: 'Étanchéité parfaite sur 60 ans, lignes épurées contemporaines.',
  },
  {
    id: 'slate',
    label: 'Ardoise Naturelle de Montagne',
    colorHex: '#3A3E45',
    pricePerSqmHT: 155,
    description: 'Pierre clivée traditionnelle adaptée aux zones à fort enneigement.',
  },
  {
    id: 'wood-shingle',
    label: 'Tavaillons de Mélèze',
    colorHex: '#7A5C42',
    pricePerSqmHT: 170,
    description: 'Tuiles de bois fendues, patine argentée authentique au fil des hivers.',
  },
  {
    id: 'thatch',
    label: 'Chaume & Palme Naturelle',
    colorHex: '#B69454',
    pricePerSqmHT: 140,
    description: 'Couverture isolante ventilée idéale pour lodges tropicaux et chalets savane.',
  },
];

export const GLAZING_OPTIONS: {
  id: ChaletConfig['glazing'];
  label: string;
  uw: string;
  priceBaseHT: number;
  description: string;
}[] = [
  {
    id: 'double-alu',
    label: 'Double Vitrage Alu Thermique',
    uw: 'Uw = 1,3 W/m²K',
    priceBaseHT: 3400,
    description: 'Profilés fins aluminium noir sablé avec rupture de pont thermique.',
  },
  {
    id: 'triple-bois-alu',
    label: 'Triple Vitrage Mixte Bois-Alu',
    uw: 'Uw = 0,82 W/m²K',
    priceBaseHT: 5800,
    description: 'Chêne chaleureux à l’intérieur, capotage aluminium sans entretien à l’extérieur.',
  },
  {
    id: 'panoramique-minimal',
    label: 'Baies Panoramiques Minimal Frame',
    uw: 'Uw = 0,85 W/m²K',
    priceBaseHT: 7900,
    description: 'Montants ultra-fins 22 mm encastrés dans le sol et le plafond.',
  },
];

export const CATALOG_MODELS: CatalogModel[] = [
  {
    id: 'studio-25',
    name: 'L’Atelier Boréal 25',
    category: 'studio',
    tagline: 'Studio de jardin ou bureau panoramique sans permis (>20 m² avec DP)',
    description:
      'Volume épuré à toit plat avec larges baies coulissantes et terrasse en mélèze intégrée. Idéal pour un studio indépendant, un cabinet ou un gîte haut de gamme.',
    surface: 25,
    dimensionsLabel: '6,2 × 4,0 m',
    bedrooms: 1,
    bathrooms: 1,
    basePriceHT: 42500,
    leadTimeWeeks: 8,
    imageUrl: CATALOG_STUDIO_IMAGE,
    presetConfig: {
      modelId: 'studio-25',
      projectName: 'Atelier Boréal 25',
      surface: 25,
      widthM: 6.2,
      depthM: 4.0,
      wallHeightM: 2.6,
      bedrooms: 1,
      bathrooms: 1,
      shape: 'rectangle',
      roofType: 'flat',
      roofMaterial: 'zinc',
      woodType: 'douglas',
      woodColor: 'ash-grey',
      wallThickness: 140,
      hasTerrace: true,
      terraceDepth: 2,
      hasBalcony: false,
      windowStyle: 'panoramic',
    },
  },
  {
    id: 'nordic-35',
    name: 'Le Refuge Nordique 35',
    category: 'studio',
    tagline: 'Chalet pignon scandinave avec mezzanine lumineuse',
    description:
      'Charpente apparente en pignon vitré, terrasse sur pilotis et poêle à bois central. Conçu pour les terrains pentus et les escapades quatre saisons.',
    surface: 35,
    dimensionsLabel: '7,0 × 5,0 m',
    bedrooms: 1,
    bathrooms: 1,
    basePriceHT: 64800,
    leadTimeWeeks: 10,
    imageUrl: CATALOG_NORDIC_IMAGE,
    presetConfig: {
      modelId: 'nordic-35',
      projectName: 'Refuge Nordique 35',
      surface: 35,
      widthM: 7.0,
      depthM: 5.0,
      wallHeightM: 2.7,
      bedrooms: 1,
      bathrooms: 1,
      shape: 'mezzanine',
      roofType: 'alpine-steep',
      roofMaterial: 'zinc',
      woodType: 'meleze',
      woodColor: 'natural',
      wallThickness: 200,
      hasTerrace: true,
      terraceDepth: 3,
      hasBalcony: false,
      windowStyle: 'panoramic',
      equipment: {
        woodStove: true,
        solarPanels: false,
        heatPump: false,
        sauna: false,
        domotique: false,
      },
    },
  },
  {
    id: 'alpin-50',
    name: 'Le Belvédère 50',
    category: 'famille',
    tagline: 'L’équilibre parfait entre chalet familial et résidence locative',
    description:
      'Deux chambres confortables, vaste pièce de vie cathédrale ouverte sur une terrasse généreuse et isolation haute performance en fibre de bois.',
    surface: 50,
    dimensionsLabel: '8,5 × 6,0 m',
    bedrooms: 2,
    bathrooms: 1,
    basePriceHT: 91200,
    leadTimeWeeks: 12,
    imageUrl: HERO_CHALET_IMAGE,
    presetConfig: {
      modelId: 'alpin-50',
      projectName: 'Belvédère 50',
      surface: 50,
      widthM: 8.5,
      depthM: 6.0,
      wallHeightM: 2.7,
      bedrooms: 2,
      bathrooms: 1,
      shape: 'rectangle',
      roofType: 'gable',
      roofMaterial: 'zinc',
      woodType: 'meleze',
      woodColor: 'honey',
      wallThickness: 200,
      hasTerrace: true,
      terraceDepth: 3,
      hasBalcony: false,
      windowStyle: 'panoramic',
    },
  },
  {
    id: 'lodge-90',
    name: 'Le Grand Lodge en L 90',
    category: 'lodge',
    tagline: 'Architecture en L avec balcon filant et suite parentale',
    description:
      'Conception bicorps séparant clairement l’espace jour convivial du coin nuit. Balcon panoramique, triple vitrage bois-alu et finitions haute montagne.',
    surface: 90,
    dimensionsLabel: '11,5 × 8,5 m',
    bedrooms: 3,
    bathrooms: 2,
    basePriceHT: 168500,
    leadTimeWeeks: 16,
    imageUrl: CATALOG_LODGE_IMAGE,
    presetConfig: {
      modelId: 'lodge-90',
      projectName: 'Grand Lodge 90',
      surface: 90,
      widthM: 11.5,
      depthM: 8.5,
      wallHeightM: 2.8,
      bedrooms: 3,
      bathrooms: 2,
      shape: 'L-shape',
      roofType: 'gable',
      roofMaterial: 'slate',
      woodType: 'meleze',
      woodColor: 'walnut',
      wallThickness: 280,
      hasTerrace: true,
      terraceDepth: 4,
      hasBalcony: true,
      windowStyle: 'panoramic',
      equipment: {
        woodStove: true,
        solarPanels: true,
        heatPump: true,
        sauna: false,
        domotique: true,
      },
    },
  },
  {
    id: 'sommet-110',
    name: 'Le Sommet A-Frame 110',
    category: 'lodge',
    tagline: 'Charpente cathédrale haute pente et sauna privatif',
    description:
      'Silhouette iconique en A pensée pour les fortes chutes de neige, verrière pleine hauteur et balcon suspendu face aux sommets.',
    surface: 110,
    dimensionsLabel: '12,0 × 9,2 m',
    bedrooms: 4,
    bathrooms: 2,
    basePriceHT: 204000,
    leadTimeWeeks: 18,
    imageUrl: CATALOG_NORDIC_IMAGE,
    presetConfig: {
      modelId: 'sommet-110',
      projectName: 'Sommet A-Frame 110',
      surface: 110,
      widthM: 12.0,
      depthM: 9.2,
      wallHeightM: 2.9,
      bedrooms: 4,
      bathrooms: 2,
      shape: 'A-frame',
      roofType: 'alpine-steep',
      roofMaterial: 'zinc',
      woodType: 'shou-sugi-ban',
      woodColor: 'charcoal',
      wallThickness: 280,
      hasTerrace: true,
      terraceDepth: 3,
      hasBalcony: true,
      windowStyle: 'atelier',
      equipment: {
        woodStove: true,
        solarPanels: true,
        heatPump: true,
        sauna: true,
        domotique: true,
      },
    },
  },
  {
    id: 'horizon-40',
    name: 'L’Horizon Monopente 40',
    category: 'famille',
    tagline: 'Ligne contemporaine monopente baignée de lumière',
    description:
      'Orientation solaire optimale grâce à une toiture monopente vitrée en partie haute, deux espaces nuit modulables et bardage douglas naturel.',
    surface: 40,
    dimensionsLabel: '8,0 × 5,0 m',
    bedrooms: 2,
    bathrooms: 1,
    basePriceHT: 74900,
    leadTimeWeeks: 11,
    imageUrl: CATALOG_STUDIO_IMAGE,
    presetConfig: {
      modelId: 'horizon-40',
      projectName: 'Horizon Monopente 40',
      surface: 40,
      widthM: 8.0,
      depthM: 5.0,
      wallHeightM: 2.7,
      bedrooms: 2,
      bathrooms: 1,
      shape: 'rectangle',
      roofType: 'mono',
      roofMaterial: 'zinc',
      woodType: 'douglas',
      woodColor: 'honey',
      wallThickness: 200,
      hasTerrace: true,
      terraceDepth: 3,
      hasBalcony: false,
      windowStyle: 'panoramic',
    },
  },
  {
    id: 'yukon-rondins-65',
    name: 'Le Yukon Rondins Massifs 65',
    category: 'famille',
    tagline: 'Fustes cylindriques empilées à angles croisés et grand auvent',
    description:
      'Véritable chalet en rondins calibrés de 220 mm avec entailles d’angle apparentes, toit en tavaillons de mélèze et terrasse couverte.',
    surface: 65,
    dimensionsLabel: '9,5 × 7,0 m',
    bedrooms: 2,
    bathrooms: 1,
    basePriceHT: 118500,
    leadTimeWeeks: 14,
    imageUrl: HERO_CHALET_IMAGE,
    presetConfig: {
      modelId: 'yukon-rondins-65',
      projectName: 'Yukon Rondins 65',
      architecturalStyle: 'rondins',
      stiltHeightM: 0.32,
      surface: 65,
      widthM: 9.5,
      depthM: 7.0,
      wallHeightM: 2.75,
      roofPitchDeg: 35,
      roofOverhangM: 0.75,
      bedrooms: 2,
      bathrooms: 1,
      shape: 'rectangle',
      roofType: 'gable',
      roofMaterial: 'wood-shingle',
      woodType: 'meleze',
      woodColor: 'honey',
      wallThickness: 200,
      hasTerrace: true,
      terraceDepth: 2.5,
      hasBalcony: false,
      windowStyle: 'classic',
    },
  },
  {
    id: 'louisiane-75',
    name: 'Le Bayou Louisiane 75',
    category: 'lodge',
    tagline: 'Architecture sur pilotis avec galerie couverte à colonnade',
    description:
      'Chalet surélevé sur pilotis de 95 cm, grande véranda couverte soutenue par des colonnes, garde-corps à colonnettes et volets persiennés.',
    surface: 75,
    dimensionsLabel: '10,0 × 7,5 m',
    bedrooms: 3,
    bathrooms: 2,
    basePriceHT: 136900,
    leadTimeWeeks: 15,
    imageUrl: CATALOG_LODGE_IMAGE,
    presetConfig: {
      modelId: 'louisiane-75',
      projectName: 'Bayou Louisiane 75',
      architecturalStyle: 'louisiane',
      stiltHeightM: 0.95,
      surface: 75,
      widthM: 10.0,
      depthM: 7.5,
      wallHeightM: 2.85,
      roofPitchDeg: 28,
      roofOverhangM: 0.65,
      bedrooms: 3,
      bathrooms: 2,
      shape: 'rectangle',
      roofType: 'gable',
      roofMaterial: 'slate',
      woodType: 'douglas',
      woodColor: 'natural',
      wallThickness: 200,
      hasTerrace: true,
      terraceDepth: 2.6,
      hasBalcony: false,
      windowStyle: 'classic',
    },
  },
  {
    id: 'savane-africain-60',
    name: 'Le Savane Lodge Africain 60',
    category: 'famille',
    tagline: 'Toiture chaume grand débord, poteaux ronds et véranda ombragée',
    description:
      'Conception ventilée adaptée aux climats chauds et tempérés : soubassement pierre ocre, toiture chaume naturelle à fort débord et terrasse périphérique.',
    surface: 60,
    dimensionsLabel: '9,0 × 6,7 m',
    bedrooms: 2,
    bathrooms: 2,
    basePriceHT: 104500,
    leadTimeWeeks: 13,
    imageUrl: CATALOG_NORDIC_IMAGE,
    presetConfig: {
      modelId: 'savane-africain-60',
      projectName: 'Savane Lodge 60',
      architecturalStyle: 'africain',
      stiltHeightM: 0.45,
      surface: 60,
      widthM: 9.0,
      depthM: 6.7,
      wallHeightM: 2.8,
      roofPitchDeg: 40,
      roofOverhangM: 0.9,
      bedrooms: 2,
      bathrooms: 2,
      shape: 'rectangle',
      roofType: 'alpine-steep',
      roofMaterial: 'thatch',
      woodType: 'meleze',
      woodColor: 'walnut',
      wallThickness: 200,
      hasTerrace: true,
      terraceDepth: 2.8,
      hasBalcony: false,
      windowStyle: 'panoramic',
    },
  },
];

export function calculateQuote(config: ChaletConfig): QuoteBreakdown {
  const actualSurface = Math.round(config.widthM * config.depthM);
  const effectiveSurface = Math.max(20, actualSurface || config.surface);
  const archStyle = getEffectiveArchitecturalStyle(config);
  const archDef =
    ARCHITECTURAL_STYLES.find((s) => s.id === archStyle) || ARCHITECTURAL_STYLES[0];

  const wallOpt =
    WALL_THICKNESS_OPTIONS.find((w) => w.value === config.wallThickness) ||
    WALL_THICKNESS_OPTIONS[1];
  const woodOpt =
    WOOD_ESSENCES.find((w) => w.id === config.woodType) || WOOD_ESSENCES[0];
  const insulOpt =
    INSULATION_OPTIONS.find((i) => i.id === config.insulation) ||
    INSULATION_OPTIONS[0];
  const roofTypeOpt =
    ROOF_TYPES.find((r) => r.id === config.roofType) || ROOF_TYPES[0];
  const roofMatOpt =
    ROOF_MATERIALS.find((r) => r.id === config.roofMaterial) ||
    ROOF_MATERIALS[0];
  const glazingOpt =
    GLAZING_OPTIONS.find((g) => g.id === config.glazing) || GLAZING_OPTIONS[1];

  const shapeMultiplier =
    config.shape === 'L-shape'
      ? 1.12
      : config.shape === 'mezzanine'
      ? 1.16
      : config.shape === 'A-frame'
      ? 1.09
      : 1.0;

  // 1. Structure bois / rondins / pilotis & plancher
  const stiltExtra =
    archStyle === 'louisiane' ? getEffectiveStiltHeightM(config) * effectiveSurface * 45 : 0;
  const structureBase =
    effectiveSurface * 980 * wallOpt.multiplier * shapeMultiplier * archDef.priceMultiplier +
    stiltExtra;

  // 2. Bardage & essence de bois (net des ouvertures)
  const openings = getEffectiveOpenings(config);
  const totalOpeningsArea = openings.reduce((sum, op) => sum + op.widthM * op.heightM, 0);
  const wallPerimeter = 2 * (config.widthM + config.depthM);
  const grossFacadeArea = wallPerimeter * config.wallHeightM;
  const facadeArea = Math.max(12, grossFacadeArea - totalOpeningsArea);
  const woodCost = facadeArea * (110 + woodOpt.pricePerSqmHT);

  // 3. Isolation & étanchéité à l'air
  const insulationCost = (facadeArea + effectiveSurface * 1.15) * insulOpt.pricePerSqmHT;

  // 4. Charpente & couverture toiture (pente & débords exacts)
  const pitchDeg = getEffectiveRoofPitchDeg(config);
  const overhangM = getEffectiveRoofOverhangM(config);
  const pitchFactor = 1 / Math.max(0.55, Math.cos((pitchDeg * Math.PI) / 180));
  const roofFootprint = (config.widthM + overhangM * 2) * (config.depthM + overhangM * 2);
  const roofArea = roofFootprint * pitchFactor * (config.shape === 'L-shape' ? 1.18 : 1);
  const roofCost = roofArea * (145 + roofMatOpt.pricePerSqmHT);

  // 5. Menuiseries (calcul précis par ouverture définie par l'utilisateur)
  const windowStyleExtra =
    config.windowStyle === 'panoramic'
      ? 1.12
      : config.windowStyle === 'atelier'
      ? 1.18
      : 1.0;
  const glazingSqmRate =
    config.glazing === 'panoramique-minimal'
      ? 920
      : config.glazing === 'triple-bois-alu'
      ? 680
      : 460;
  const doorsCount = openings.filter((o) => o.kind === 'door').length;
  const doorUnitRate =
    config.doorStyle === 'double-alpine'
      ? 2450
      : config.doorStyle === 'glazed-modern'
      ? 1850
      : 1550;
  const windowsArea = openings
    .filter((o) => o.kind !== 'door')
    .reduce((sum, o) => sum + o.widthM * o.heightM, 0);
  const glazingCost =
    Math.round(windowsArea * glazingSqmRate * windowStyleExtra) +
    doorsCount * doorUnitRate +
    1200;

  // 6. Terrasse & Balcon
  const terraceArea = config.hasTerrace ? config.widthM * config.terraceDepth : 0;
  const terraceCost = terraceArea * 295;
  const balconyCost = config.hasBalcony ? config.widthM * 1.3 * 540 : 0;

  // 7. Aménagement & pièces d'eau
  const roomsCost =
    config.bedrooms * 2400 +
    config.bathrooms * 5800 +
    (config.interiorStyle === 'contemporary-dark' ? 2200 : 1200);

  // 8. Équipements techniques
  let equipmentCost = 0;
  const equipmentLabels: string[] = [];
  if (config.equipment.woodStove) {
    equipmentCost += 4600;
    equipmentLabels.push('Poêle à bois & conduit');
  }
  if (config.equipment.heatPump) {
    equipmentCost += 7400;
    equipmentLabels.push('Pompe à chaleur air/air');
  }
  if (config.equipment.solarPanels) {
    equipmentCost += 6800;
    equipmentLabels.push('Panneaux solaires 3 kWc');
  }
  if (config.equipment.sauna) {
    equipmentCost += 5900;
    equipmentLabels.push('Sauna finlandais cèdre');
  }
  if (config.equipment.domotique) {
    equipmentCost += 2400;
    equipmentLabels.push('Domotique pilotage chauffage');
  }

  // 9. Main-d'œuvre selon mode de livraison
  const subtotalMaterials =
    structureBase +
    woodCost +
    insulationCost +
    roofCost +
    glazingCost +
    terraceCost +
    balconyCost +
    roomsCost +
    equipmentCost;

  const laborCost =
    config.deliveryMode === 'kit'
      ? Math.round(effectiveSurface * 95) // Pré-assemblage atelier uniquement
      : config.deliveryMode === 'montage'
      ? Math.round(subtotalMaterials * 0.19)
      : Math.round(subtotalMaterials * 0.31); // Clés en main inclut élec/plomberie/finitions

  // 10. Transport & Grutage
  const transportCost =
    2600 +
    Math.round(effectiveSurface * 38) +
    (config.deliveryMode === 'kit' ? 0 : 1850);

  const items: QuoteLineItem[] = [
    {
      id: 'structure',
      category: 'Gros œuvre bois',
      label:
        archStyle === 'rondins'
          ? `Fustes rondins massifs Ø ${config.wallThickness} mm`
          : archStyle === 'louisiane'
          ? `Structure sur pilotis & galerie (${archDef.label})`
          : archStyle === 'africain'
          ? `Charpente poteaux-poutres (${archDef.label})`
          : `Structure ${archDef.label} (${config.wallThickness} mm)`,
      detail: `${effectiveSurface} m² · Volume ${config.shape} · H. ${config.wallHeightM.toFixed(2)} m`,
      amountHT: Math.round(structureBase),
    },
    {
      id: 'wood',
      category: 'Enveloppe',
      label: `Bardage ${woodOpt.label}`,
      detail: `${Math.round(facadeArea)} m² de façade · Teinte ${
        WOOD_COLORS.find((c) => c.id === config.woodColor)?.label ?? config.woodColor
      }`,
      amountHT: Math.round(woodCost),
    },
    {
      id: 'insulation',
      category: 'Performance thermique',
      label: `Isolation ${insulOpt.label}`,
      detail: `${insulOpt.rValue} · Acoustique ${insulOpt.acoustic}`,
      amountHT: Math.round(insulationCost),
    },
    {
      id: 'roof',
      category: 'Couverture',
      label: `Toiture ${roofTypeOpt.label} — ${roofMatOpt.label}`,
      detail: `${roofArea.toFixed(1)} m² développés · Pente ${pitchDeg}° · Débord ${(overhangM * 100).toFixed(0)} cm`,
      amountHT: Math.round(roofCost),
    },
    {
      id: 'glazing',
      category: 'Menuiseries',
      label: `${glazingOpt.label} (${openings.length} ouvertures)`,
      detail: `${windowsArea.toFixed(1)} m² vitrés · ${doorsCount} porte(s) · ${glazingOpt.uw}`,
      amountHT: Math.round(glazingCost),
    },
  ];

  if (terraceCost > 0 || balconyCost > 0) {
    items.push({
      id: 'exterior',
      category: 'Aménagements extérieurs',
      label: [
        config.hasTerrace ? `Terrasse mélèze ${Math.round(terraceArea)} m²` : '',
        config.hasBalcony ? 'Balcon filant garde-corps' : '',
      ]
        .filter(Boolean)
        .join(' + '),
      detail: 'Lambourdes classe 4, plots réglables et visserie inox A4',
      amountHT: Math.round(terraceCost + balconyCost),
    });
  }

  items.push({
    id: 'interior',
    category: 'Agencement intérieur',
    label: `${config.bedrooms} ch. · ${config.bathrooms} sdb · Cloisons & sols`,
    detail: `Ambiance ${config.interiorStyle.replace('-', ' ')}`,
    amountHT: Math.round(roomsCost),
  });

  if (equipmentCost > 0) {
    items.push({
      id: 'equipment',
      category: 'Équipements',
      label: equipmentLabels.join(', '),
      detail: 'Fourniture et pré-câblage atelier certifié',
      amountHT: Math.round(equipmentCost),
    });
  }

  items.push({
    id: 'labor',
    category: 'Main-d’œuvre',
    label:
      config.deliveryMode === 'kit'
        ? 'Préfabrication atelier & notice de montage'
        : config.deliveryMode === 'montage'
        ? 'Montage charpente, hors d’eau / hors d’air'
        : 'Construction complète clés en main (élec, plomberie, finitions)',
    detail:
      config.deliveryMode === 'kit'
        ? 'Plans d’exécution inclus'
        : 'Garantie décennale incluse',
    amountHT: laborCost,
  });

  items.push({
    id: 'transport',
    category: 'Logistique',
    label: 'Transport exceptionnel & levage grue',
    detail:
      config.deliveryMode === 'kit'
        ? 'Livraison sur chantier par semi-remorque'
        : 'Acheminement + grue télescopique sur site',
    amountHT: transportCost,
  });

  const totalHT = items.reduce((sum, item) => sum + item.amountHT, 0);
  const tvaRate = config.deliveryMode === 'kit' ? 0.2 : 0.2;
  const tvaAmount = Math.round(totalHT * tvaRate);
  const totalTTC = totalHT + tvaAmount;

  const estimatedWeeks =
    Math.round(6 + effectiveSurface / 12) +
    (config.deliveryMode === 'kit' ? -2 : config.deliveryMode === 'cle-en-main' ? 4 : 1);

  const thermalRating =
    config.wallThickness === 280
      ? 'Classe A+ · Passif Montagne'
      : config.wallThickness === 200
      ? 'Classe A · Confort 4 Saisons'
      : 'Classe B · Standard RT';

  return {
    items,
    totalHT,
    tvaRate,
    tvaAmount,
    totalTTC,
    pricePerSqmHT: Math.round(totalHT / effectiveSurface),
    estimatedWeeks,
    thermalRating,
  };
}

export function createConstructionSteps(projectName: string): ConstructionStep[] {
  return [
    {
      number: 1,
      title: 'Étude du projet',
      subtitle: 'Cahier des charges, esquisses 3D et faisabilité PLU',
      durationWeeks: 2,
      status: 'completed',
      completedDate: '12 sept. 2026',
      targetDate: '15 sept. 2026',
      responsible: 'Bureau d’études Mon Chalet 3D',
      checklist: [
        { id: 's1-1', label: 'Validation du volume 3D et des surfaces', done: true },
        { id: 's1-2', label: 'Vérification règles d’urbanisme (PLU / zone montagne)', done: true },
        { id: 's1-3', label: `Dépôt déclaration préalable / permis — ${projectName}`, done: true },
      ],
      notes: 'Dossier architectural validé sans réserve par le bureau d’études.',
    },
    {
      number: 2,
      title: 'Choix du terrain',
      subtitle: 'Analyse d’exposition, accès grue et bornage',
      durationWeeks: 1,
      status: 'completed',
      completedDate: '24 sept. 2026',
      targetDate: '25 sept. 2026',
      responsible: 'Marc Vasseur · Conducteur de travaux',
      checklist: [
        { id: 's2-1', label: 'Relevé topographique et altimétrie', done: true },
        { id: 's2-2', label: 'Validation accès convoi bois & aire de grutage', done: true },
        { id: 's2-3', label: 'Orientation solaire optimisée plein Sud-Ouest', done: true },
      ],
      notes: 'Accès validé pour porteur 19T, dénivelé de 4% compensé sur plots.',
    },
    {
      number: 3,
      title: 'Étude des fondations',
      subtitle: 'Étude géotechnique G2 et dimensionnement porteur',
      durationWeeks: 2,
      status: 'completed',
      completedDate: '08 oct. 2026',
      targetDate: '10 oct. 2026',
      responsible: 'Cabinet GéoAlpes Ingénierie',
      checklist: [
        { id: 's3-1', label: 'Sondages pénétrométriques réalisés', done: true },
        { id: 's3-2', label: 'Calcul des charges neige & vent (Eurocode 5)', done: true },
        { id: 's3-3', label: 'Plan de ferraillage dalle / micropieux validé', done: true },
      ],
      notes: 'Sol calcaire compact à -1,10 m. Fondation sur dalle béton isolée retenue.',
    },
    {
      number: 4,
      title: 'Préparation du terrain',
      subtitle: 'Terrassement, VRD, raccordements et dalle de propreté',
      durationWeeks: 2,
      status: 'completed',
      completedDate: '26 oct. 2026',
      targetDate: '28 oct. 2026',
      responsible: 'Partenaire Terrassement & VRD',
      checklist: [
        { id: 's4-1', label: 'Décapage terre végétale et nivellement', done: true },
        { id: 's4-2', label: 'Tranchées eau, électricité, fibre et assainissement', done: true },
        { id: 's4-3', label: 'Coulage dalle béton et séchage 21 jours', done: true },
      ],
      notes: 'Planéité contrôlée au laser (< 3 mm sur 10 m). Prêt pour levage bois.',
    },
    {
      number: 5,
      title: 'Construction de la structure en bois',
      subtitle: 'Levage des murs ossature bois et charpente atelier',
      durationWeeks: 2,
      status: 'in-progress',
      targetDate: '04 déc. 2026',
      responsible: 'Équipe Charpente Alpine',
      checklist: [
        { id: 's5-1', label: 'Pose lisses d’ancrage et barrière anti-remontées capillaires', done: true },
        { id: 's5-2', label: 'Levage des panneaux ossature bois préfabriqués', done: true },
        { id: 's5-3', label: 'Pose des pannes lamellé-collé et chevrons de toiture', done: false },
      ],
      notes: 'Murs périphériques montés en 2 jours. Assemblage de la charpente en cours.',
    },
    {
      number: 6,
      title: 'Isolation',
      subtitle: 'Isolation thermique haute densité, pare-vapeur et étanchéité',
      durationWeeks: 1,
      status: 'upcoming',
      targetDate: '14 déc. 2026',
      responsible: 'Équipe Enveloppe Bois',
      checklist: [
        { id: 's6-1', label: 'Pose isolant biosourcé entre montants', done: false },
        { id: 's6-2', label: 'Membrane frein-vapeur continue et scotchage', done: false },
        { id: 's6-3', label: 'Test préliminaire d’étanchéité à l’air', done: false },
      ],
      notes: 'Matériaux livrés sur site et stockés sous bâche ventilée.',
    },
    {
      number: 7,
      title: 'Pose de la toiture',
      subtitle: 'Écran sous-toiture, litelage et couverture finale',
      durationWeeks: 1,
      status: 'upcoming',
      targetDate: '22 déc. 2026',
      responsible: 'Équipe Couverture & Zinguerie',
      checklist: [
        { id: 's7-1', label: 'Pose écran HPV et contre-lattage ventilé', done: false },
        { id: 's7-2', label: 'Couverture zinc joint debout / ardoise & gouttières', done: false },
        { id: 's7-3', label: 'Étanchéité souche de cheminée et arrêts de neige', done: false },
      ],
      notes: 'Étape clé de mise hors d’eau du chalet.',
    },
    {
      number: 8,
      title: 'Installation des fenêtres et portes',
      subtitle: 'Menuiseries extérieures haute performance et vitrages',
      durationWeeks: 1,
      status: 'upcoming',
      targetDate: '05 jan. 2027',
      responsible: 'Menuiserie Atelier du Lac',
      checklist: [
        { id: 's8-1', label: 'Pose des châssis sur compribande étanche', done: false },
        { id: 's8-2', label: 'Réglage des baies coulissantes et porte d’entrée', done: false },
        { id: 's8-3', label: 'Pose des appuis aluminium laqué', done: false },
      ],
      notes: 'Validation de la mise hors d’air complète.',
    },
    {
      number: 9,
      title: 'Électricité',
      subtitle: 'Tableau NF C 15-100, pieuvres, VMC et domotique',
      durationWeeks: 2,
      status: 'upcoming',
      targetDate: '19 jan. 2027',
      responsible: 'Élec’Alpin Solutions',
      checklist: [
        { id: 's9-1', label: 'Passage des gaines dans le vide technique', done: false },
        { id: 's9-2', label: 'Raccordement tableau, prises, spots et PAC', done: false },
        { id: 's9-3', label: 'Contrôle et certification électrique', done: false },
      ],
      notes: 'Plan électrique validé avec positionnement exact des luminaires.',
    },
    {
      number: 10,
      title: 'Plomberie',
      subtitle: 'Alimentation multicouche, évacuations et production eau chaude',
      durationWeeks: 1,
      status: 'upcoming',
      targetDate: '28 jan. 2027',
      responsible: 'ThermoSanit Montagne',
      checklist: [
        { id: 's10-1', label: 'Réseaux PER/multicouche cuisine et salles d’eau', done: false },
        { id: 's10-2', label: 'Pose ballon thermodynamique et nourrices', done: false },
        { id: 's10-3', label: 'Mise en pression et contrôle d’étanchéité', done: false },
      ],
      notes: 'Pré-équipement prévu pour la salle de bain et l’îlot cuisine.',
    },
    {
      number: 11,
      title: 'Aménagement intérieur',
      subtitle: 'Cloisons, lambris, parquet massif et pose de la terrasse',
      durationWeeks: 2,
      status: 'upcoming',
      targetDate: '12 fév. 2027',
      responsible: 'Agencement Intérieur Bois',
      checklist: [
        { id: 's11-1', label: 'Pose des parements bois intérieurs et plafonds', done: false },
        { id: 's11-2', label: 'Montage cuisine, dressing et sanitaires', done: false },
        { id: 's11-3', label: 'Construction de la terrasse extérieure en mélèze', done: false },
      ],
      notes: 'Suivi esthétique réalisé avec l’architecte d’intérieur.',
    },
    {
      number: 12,
      title: 'Finitions',
      subtitle: 'Saturateur bois, joints acryliques, poêle et test infiltrométrie',
      durationWeeks: 1,
      status: 'upcoming',
      targetDate: '20 fév. 2027',
      responsible: 'Équipe Finitions Atelier',
      checklist: [
        { id: 's12-1', label: 'Application finition huile/lasure et plinthes', done: false },
        { id: 's12-2', label: 'Installation et première flambée test du poêle', done: false },
        { id: 's12-3', label: 'Test final d’étanchéité à l’air', done: false },
      ],
      notes: 'Nettoyage complet de chantier avant visite de pré-réception.',
    },
    {
      number: 13,
      title: 'Livraison du chalet',
      subtitle: 'Visite de réception, PV de livraison et remise des clés',
      durationWeeks: 1,
      status: 'upcoming',
      targetDate: '27 fév. 2027',
      responsible: 'Marc Vasseur & Client',
      checklist: [
        { id: 's13-1', label: 'Tour complet avec procès-verbal de réception', done: false },
        { id: 's13-2', label: 'Remise du carnet d’entretien et garanties décennales', done: false },
        { id: 's13-3', label: 'Remise officielle des clés', done: false },
      ],
      notes: 'Accompagnement SAV inclus pendant 24 mois post-livraison.',
    },
  ];
}

export const INITIAL_SAVED_PROJECTS: SavedProject[] = [
  {
    id: 'proj-belvedere',
    name: 'Chalet du Belvédère',
    updatedAt: '28 nov. 2026',
    reference: 'MC3D-2026-084',
    config: DEFAULT_CHALET_CONFIG,
    quoteTTC: calculateQuote(DEFAULT_CHALET_CONFIG).totalTTC,
    currentStep: 5,
    steps: createConstructionSteps('Chalet du Belvédère'),
  },
  {
    id: 'proj-studio-annecy',
    name: 'Atelier Jardin Annecy',
    updatedAt: '14 nov. 2026',
    reference: 'MC3D-2026-061',
    config: {
      ...DEFAULT_CHALET_CONFIG,
      ...CATALOG_MODELS[0].presetConfig,
      projectName: 'Atelier Jardin Annecy',
      deliveryMode: 'kit',
    },
    quoteTTC: calculateQuote({
      ...DEFAULT_CHALET_CONFIG,
      ...CATALOG_MODELS[0].presetConfig,
      projectName: 'Atelier Jardin Annecy',
      deliveryMode: 'kit',
    }).totalTTC,
    currentStep: 13,
    steps: createConstructionSteps('Atelier Jardin Annecy').map((s) => ({
      ...s,
      status: 'completed',
      completedDate: s.targetDate,
      checklist: s.checklist.map((c) => ({ ...c, done: true })),
    })),
  },
];

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'inv-1',
    number: 'FAC-2026-0412',
    date: '15 sept. 2026',
    milestone: 'Acompte Étude & Dépôt Permis (15%)',
    amountTTC: 19800,
    status: 'Payée',
  },
  {
    id: 'inv-2',
    number: 'FAC-2026-0508',
    date: '28 oct. 2026',
    milestone: 'Situation Fondations & Commande Bois (30%)',
    amountTTC: 39600,
    status: 'Payée',
  },
  {
    id: 'inv-3',
    number: 'FAC-2026-0591',
    date: '26 nov. 2026',
    milestone: 'Situation Structure & Levage Charpente (25%)',
    amountTTC: 33000,
    status: 'À régler',
  },
  {
    id: 'inv-4',
    number: 'FAC-2027-0110',
    date: '15 jan. 2027',
    milestone: 'Hors d’eau / Hors d’air & Lots Techniques (20%)',
    amountTTC: 26400,
    status: 'Planifiée',
  },
  {
    id: 'inv-5',
    number: 'FAC-2027-0227',
    date: '27 fév. 2027',
    milestone: 'Solde à la Remise des Clés (10%)',
    amountTTC: 13200,
    status: 'Planifiée',
  },
];

export const INITIAL_MESSAGES: ConstructorMessage[] = [
  {
    id: 'm1',
    sender: 'constructeur',
    author: 'Marc Vasseur · Conducteur de travaux',
    timestamp: '24 nov. · 09:15',
    content:
      'Bonjour ! Les panneaux d’ossature bois en mélèze des Alpes sont arrivés sur votre parcelle ce matin. Le levage des murs périphériques est terminé, nous attaquons le faîtage demain.',
  },
  {
    id: 'm2',
    sender: 'client',
    author: 'Vous',
    timestamp: '24 nov. · 14:40',
    content:
      'Parfait Marc, merci pour le suivi. Pouvons-nous confirmer l’emplacement exact du poêle à bois sur le plan avant la pose des pannes de toiture ?',
  },
  {
    id: 'm3',
    sender: 'constructeur',
    author: 'Marc Vasseur · Conducteur de travaux',
    timestamp: '25 nov. · 08:50',
    content:
      'C’est validé : la sortie de conduit Poujoulat est centrée à 1,20 m du pignon Sud, conforme à votre configuration 3D. Vous pouvez consulter la mise à jour dans l’onglet Plans.',
    attachmentLabel: 'Plan_Cheminement_Conduit_v3.pdf',
  },
];

export function formatEUR(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateStructuralBOM(config: ChaletConfig): BomItem[] {
  const openings = getEffectiveOpenings(config);
  const archStyle = getEffectiveArchitecturalStyle(config);
  const studSpacingM = (config.studSpacingMm ?? 600) / 1000;
  const perimeter = 2 * (config.widthM + config.depthM);
  const floorArea = config.widthM * config.depthM;
  const openingsArea = openings.reduce((s, o) => s + o.widthM * o.heightM, 0);
  const netWallArea = Math.max(10, perimeter * config.wallHeightM - openingsArea);

  const pitchDeg = getEffectiveRoofPitchDeg(config);
  const overhang = getEffectiveRoofOverhangM(config);
  const pitchFactor = 1 / Math.max(0.55, Math.cos((pitchDeg * Math.PI) / 180));
  const roofArea = (config.widthM + overhang * 2) * (config.depthM + overhang * 2) * pitchFactor;

  const studSection =
    config.wallThickness === 280
      ? '45 × 275 mm'
      : config.wallThickness === 200
      ? '45 × 195 mm'
      : '45 × 145 mm';

  const studCount = Math.ceil(perimeter / studSpacingM) + openings.length * 3 + 8;
  const platesMl = Math.ceil(perimeter * 3.15); // lisse basse + double lisse haute
  const osbPanels = Math.ceil((netWallArea * 1.08) / 3.125); // 2500 x 1250 mm = 3.125 m2
  const raftersCount = Math.ceil((config.widthM + overhang * 2) / studSpacingM) * (config.roofType === 'flat' || config.roofType === 'mono' ? 1 : 2);
  const claddingArea = Math.ceil(netWallArea * 1.12);
  const insulationArea = Math.ceil((netWallArea + roofArea) * 1.06);
  const membraneArea = Math.ceil((netWallArea + roofArea) * 1.15);
  const anchorsCount = Math.ceil(perimeter / 1.2) + 4;
  const screwBoxes = Math.ceil((studCount * 12 + osbPanels * 45 + claddingArea * 18) / 250);
  const terraceArea = config.hasTerrace ? Math.ceil(config.widthM * config.terraceDepth * 1.1) : 0;

  const logCourses = Math.ceil(config.wallHeightM / 0.21);
  const totalLogMl = Math.ceil(logCourses * (perimeter + 4 * 0.6) * 0.92);

  const primaryWallItems: BomItem[] =
    archStyle === 'rondins'
      ? [
          {
            id: 'bom-logs',
            lot: 'Fustes / Rondins',
            designation: `Rondins calibrés empilés (${logCourses} rangs, angles croisés)`,
            dimensions: `Ø ${Math.max(180, config.wallThickness)} mm · Pin/Mélèze`,
            quantity: totalLogMl,
            unit: 'ml',
          },
          {
            id: 'bom-dowels',
            lot: 'Assemblage fuste',
            designation: 'Chevilles bois dur & joints compressibles entre rangs',
            dimensions: 'Ø 24 × 320 mm + compribande',
            quantity: Math.ceil(totalLogMl / 1.2),
            unit: 'kits',
          },
        ]
      : [
          {
            id: 'bom-studs',
            lot: 'Ossature murs',
            designation: `Montants bois C24 (entraxe ${(studSpacingM * 1000).toFixed(0)} mm)`,
            dimensions: `${studSection} · H ${(config.wallHeightM * 100).toFixed(0)} cm`,
            quantity: studCount,
            unit: 'pièces',
          },
          {
            id: 'bom-plates',
            lot: 'Ossature murs',
            designation: 'Lisses basses & doubles lisses hautes + linteaux',
            dimensions: `${studSection}`,
            quantity: platesMl,
            unit: 'ml',
          },
        ];

  const styleSpecificItems: BomItem[] = [];
  if (archStyle === 'louisiane') {
    const stiltCols = Math.max(8, Math.ceil(config.widthM / 2.2) * 3);
    styleSpecificItems.push({
      id: 'bom-stilts',
      lot: 'Pilotis & Galerie',
      designation: 'Poteaux pilotis classe 4 + colonnes de galerie Louisiane',
      dimensions: `150 × 150 mm · H ${getEffectiveStiltHeightM(config).toFixed(2)} m`,
      quantity: stiltCols,
      unit: 'poteaux',
    });
  } else if (archStyle === 'africain') {
    const roundPosts = Math.max(6, Math.ceil(config.widthM / 2.0) + 4);
    styleSpecificItems.push({
      id: 'bom-african-posts',
      lot: 'Véranda Lodge',
      designation: 'Poteaux ronds eucalyptus / bois dur traité pour auvent',
      dimensions: `Ø 160 mm · H ${config.wallHeightM.toFixed(2)} m`,
      quantity: roundPosts,
      unit: 'poteaux',
    });
  } else if (archStyle === 'japonais-machiya') {
    styleSpecificItems.push({
      id: 'bom-koshi',
      lot: 'Claustras bois',
      designation: 'Tasseaux verticaux brise-soleil kōshi en cèdre/mélèze',
      dimensions: '40 × 60 mm',
      quantity: Math.ceil(config.widthM * 14),
      unit: 'ml',
    });
  }

  const bom: BomItem[] = [
    ...primaryWallItems,
    ...styleSpecificItems,
    {
      id: 'bom-osb',
      lot: 'Contreventement',
      designation: 'Panneaux OSB3 zéro formaldéhyde',
      dimensions: '2500 × 1250 × 15 mm',
      quantity: osbPanels,
      unit: 'panneaux',
    },
    {
      id: 'bom-rafters',
      lot: 'Charpente',
      designation: 'Chevrons / Poutres de toiture C24',
      dimensions: `60 × 220 mm · Pente ${pitchDeg}°`,
      quantity: raftersCount,
      unit: 'pièces',
    },
    {
      id: 'bom-insul',
      lot: 'Isolation',
      designation: 'Panneaux isolants murs + rampants (+6% découpes)',
      dimensions: `Ép. ${config.wallThickness - 20} mm`,
      quantity: insulationArea,
      unit: 'm²',
    },
    {
      id: 'bom-membrane',
      lot: 'Étanchéité',
      designation: 'Pare-pluie HPV & frein-vapeur (+15% recouvrement)',
      dimensions: 'Rouleaux 1,5 × 50 m',
      quantity: membraneArea,
      unit: 'm²',
    },
    {
      id: 'bom-cladding',
      lot: 'Bardage',
      designation: `Lames de bardage (${config.woodType}) (+12% pertes)`,
      dimensions: '21 × 135 mm profil rainuré',
      quantity: claddingArea,
      unit: 'm²',
    },
    {
      id: 'bom-roof',
      lot: 'Couverture',
      designation: `Couverture complète (${config.roofMaterial}) + rives`,
      dimensions: `Débord ${(overhang * 100).toFixed(0)} cm`,
      quantity: Math.ceil(roofArea * 1.08),
      unit: 'm²',
    },
    {
      id: 'bom-anchors',
      lot: 'Quincaillerie',
      designation: 'Équerres d’ancrage béton & goujons M12',
      dimensions: 'Acier galvanisé Z275',
      quantity: anchorsCount,
      unit: 'ensembles',
    },
    {
      id: 'bom-screws',
      lot: 'Quincaillerie',
      designation: 'Visserie ossature + pointes inox bardage A4',
      dimensions: 'Boîtes de 250 unités',
      quantity: screwBoxes,
      unit: 'boîtes',
    },
    {
      id: 'bom-floor',
      lot: 'Plancher',
      designation: 'Parquet / dalles plancher intérieur',
      dimensions: `Surface brute ${floorArea.toFixed(1)} m²`,
      quantity: Math.ceil(floorArea * 1.07),
      unit: 'm²',
    },
  ];

  if (terraceArea > 0) {
    bom.push({
      id: 'bom-terrace',
      lot: 'Terrasse',
      designation: 'Lames terrasse mélèze + lambourdes classe 4',
      dimensions: '27 × 145 mm · Plots réglables',
      quantity: terraceArea,
      unit: 'm²',
    });
  }

  return bom;
}

