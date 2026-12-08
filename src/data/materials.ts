export type UpholsteryId =
  | 'cognac-leather'
  | 'oatmeal-boucle'
  | 'forest-velvet'
  | 'alabaster-linen';

export type TimberId = 'black-walnut' | 'smoked-oak' | 'bleached-ash';

export type MetalId = 'champagne-brass' | 'obsidian-steel' | 'satin-bronze';

export type CameraPresetId =
  | 'hero-editorial'
  | 'joinery-profile'
  | 'material-macro'
  | 'top-plan';

export type CurrencyCode = 'USD' | 'CAD' | 'AED' | 'AUD' | 'NZD';

export type OrderTierId = 'single' | 'boutique' | 'container';

export interface UpholsteryOption {
  id: UpholsteryId;
  name: string;
  shortName: string;
  origin: string;
  composition: string;
  swatchColor: string;
  colorHex: string;
  roughness: number;
  metalness: number;
  sheen: number;
  sheenRoughness: number;
  sheenColor: string;
  clearcoat: number;
  clearcoatRoughness: number;
  bumpScale: number;
  textureKind: 'leather' | 'boucle' | 'velvet' | 'linen';
  unitUpchargeUsd: number;
  martindale: string;
}

export interface TimberOption {
  id: TimberId;
  name: string;
  shortName: string;
  origin: string;
  finishSpec: string;
  swatchColor: string;
  baseHex: string;
  grainHex: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  unitUpchargeUsd: number;
  kilnSpec: string;
}

export interface MetalOption {
  id: MetalId;
  name: string;
  shortName: string;
  finishSpec: string;
  swatchColor: string;
  colorHex: string;
  metalness: number;
  roughness: number;
  unitUpchargeUsd: number;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  subtitle: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface EngineeringHotspot {
  id: string;
  title: string;
  badge: string;
  position: [number, number, number];
  dimensionsImperial: string;
  dimensionsMetric: string;
  specDetail: string;
  exportNote: string;
}

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  market: string;
  rateFromUsd: number;
  cifFreightMultiplier: number;
  destinationPort: string;
}

export interface OrderTierConfig {
  id: OrderTierId;
  label: string;
  units: number;
  badge: string;
  discountRate: number;
  containerShare: string;
  leadTimeWeeks: string;
  packagingSpec: string;
}

export const UPHOLSTERY_OPTIONS: UpholsteryOption[] = [
  {
    id: 'cognac-leather',
    name: 'Full-Grain Cognac Saddle Leather',
    shortName: 'Cognac Leather',
    origin: 'Vicenza, Italy',
    composition: '1.4mm Aniline Top-Grain Hide',
    swatchColor: '#82421f',
    colorHex: '#7d3e1c',
    roughness: 0.44,
    metalness: 0.04,
    sheen: 0.28,
    sheenRoughness: 0.55,
    sheenColor: '#b86c3b',
    clearcoat: 0.16,
    clearcoatRoughness: 0.48,
    bumpScale: 0.0045,
    textureKind: 'leather',
    unitUpchargeUsd: 420,
    martindale: '85,000+ Cycles',
  },
  {
    id: 'oatmeal-boucle',
    name: 'Belgian Oatmeal Bouclé',
    shortName: 'Oatmeal Bouclé',
    origin: 'Kortrijk, Belgium',
    composition: '62% Alpaca Wool · 28% Cotton · 10% Linen',
    swatchColor: '#d9cfc0',
    colorHex: '#d5cab9',
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.78,
    sheenRoughness: 0.75,
    sheenColor: '#f3ede2',
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    bumpScale: 0.011,
    textureKind: 'boucle',
    unitUpchargeUsd: 260,
    martindale: '60,000 Cycles',
  },
  {
    id: 'forest-velvet',
    name: 'Deep Forest Italian Velvet',
    shortName: 'Forest Velvet',
    origin: 'Como, Italy',
    composition: '100% Combed Mohair Pile Velvet',
    swatchColor: '#1a3b2e',
    colorHex: '#18382b',
    roughness: 0.72,
    metalness: 0.02,
    sheen: 1.0,
    sheenRoughness: 0.36,
    sheenColor: '#488269',
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    bumpScale: 0.003,
    textureKind: 'velvet',
    unitUpchargeUsd: 340,
    martindale: '100,000 Cycles (Contract)',
  },
  {
    id: 'alabaster-linen',
    name: 'Alabaster Linen Weave',
    shortName: 'Alabaster Linen',
    origin: 'Normandy, France',
    composition: '100% Heavyweight Belgian Flax (640 GSM)',
    swatchColor: '#ebe5da',
    colorHex: '#e6dfd2',
    roughness: 0.87,
    metalness: 0.0,
    sheen: 0.42,
    sheenRoughness: 0.7,
    sheenColor: '#fbf8f3',
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    bumpScale: 0.007,
    textureKind: 'linen',
    unitUpchargeUsd: 180,
    martindale: '50,000 Cycles',
  },
];

export const TIMBER_OPTIONS: TimberOption[] = [
  {
    id: 'black-walnut',
    name: 'American Black Walnut',
    shortName: 'Black Walnut',
    origin: 'Appalachian Basin, USA (FSC)',
    finishSpec: '7-Ply Molded Shell · Hand-Rubbed Satin Oil',
    swatchColor: '#432719',
    baseHex: '#4b2d1d',
    grainHex: '#25140c',
    roughness: 0.34,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
    unitUpchargeUsd: 320,
    kilnSpec: 'Kiln-Dried 7–9% Moisture Content (Export Grade)',
  },
  {
    id: 'smoked-oak',
    name: 'Smoked European Oak',
    shortName: 'Smoked Oak',
    origin: 'Slavonia, Croatia (PEFC)',
    finishSpec: 'Ammonia-Fumed Quarter-Sawn Veneer · Matte Wax',
    swatchColor: '#5e4b3a',
    baseHex: '#634f3d',
    grainHex: '#35281e',
    roughness: 0.46,
    clearcoat: 0.14,
    clearcoatRoughness: 0.42,
    unitUpchargeUsd: 240,
    kilnSpec: 'Kiln-Dried 7–9% Moisture Content (ISPM-15 Certified)',
  },
  {
    id: 'bleached-ash',
    name: 'Bleached Ash',
    shortName: 'Bleached Ash',
    origin: 'Northern Vermont, USA (FSC)',
    finishSpec: 'Lye-Washed Open Pore · Invisible UV Sealant',
    swatchColor: '#cbb99e',
    baseHex: '#cbb99d',
    grainHex: '#9e8a6e',
    roughness: 0.52,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
    unitUpchargeUsd: 160,
    kilnSpec: 'Kiln-Dried 8% Moisture Content (Zero-VOC Finish)',
  },
];

export const METAL_OPTIONS: MetalOption[] = [
  {
    id: 'champagne-brass',
    name: 'Brushed Champagne Brass',
    shortName: 'Champagne Brass',
    finishSpec: 'CNC-Turned Solid Brass · Micro-Brushed PVD',
    swatchColor: '#c8a96e',
    colorHex: '#cfa968',
    metalness: 0.92,
    roughness: 0.25,
    unitUpchargeUsd: 190,
  },
  {
    id: 'obsidian-steel',
    name: 'Matte Obsidian Steel',
    shortName: 'Obsidian Steel',
    finishSpec: 'Bead-Blasted 304 Stainless · Blackened Anodize',
    swatchColor: '#232429',
    colorHex: '#1f2026',
    metalness: 0.84,
    roughness: 0.42,
    unitUpchargeUsd: 110,
  },
  {
    id: 'satin-bronze',
    name: 'Satin Bronze',
    shortName: 'Satin Bronze',
    finishSpec: 'Oil-Rubbed Architectural Bronze · Wax Sealed',
    swatchColor: '#74563f',
    colorHex: '#73533b',
    metalness: 0.89,
    roughness: 0.31,
    unitUpchargeUsd: 160,
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero-editorial',
    label: 'Hero Editorial',
    subtitle: '3/4 Studio Gallery Perspective',
    position: [2.75, 1.55, 2.95],
    target: [0.05, 0.46, 0.12],
    fov: 36,
  },
  {
    id: 'joinery-profile',
    label: 'Joinery & Profile',
    subtitle: '15° Reclined Shell Silhouette',
    position: [2.35, 0.72, 0.25],
    target: [-0.08, 0.52, -0.05],
    fov: 32,
  },
  {
    id: 'material-macro',
    label: 'Material Macro',
    subtitle: 'Upholstery & Veneer Grain Study',
    position: [1.05, 1.05, 1.15],
    target: [-0.06, 0.56, -0.18],
    fov: 28,
  },
  {
    id: 'top-plan',
    label: 'Top Architectural Plan',
    subtitle: 'Footprint & Spatial Clearance',
    position: [0.01, 4.15, 0.28],
    target: [0.0, 0.25, 0.08],
    fov: 34,
  },
];

export const ENGINEERING_HOTSPOTS: EngineeringHotspot[] = [
  {
    id: 'chair-shell',
    title: '7-Ply Bentwood Cradle Shell',
    badge: 'Shell & Joinery',
    position: [-0.36, 0.78, -0.42],
    dimensionsImperial: '33.5" W × 34.0" D × 33.8" H',
    dimensionsMetric: '850 × 865 × 860 mm',
    specDetail: 'Kiln-dried 7–9% MC hardwood veneer pressed at 140°C with concealed mortise shock-mounts.',
    exportNote: 'Net Weight: 29.5 kg · 1.52 CBM crated ensemble volume',
  },
  {
    id: 'seat-cushion',
    title: 'Multi-Density Feather-Down Core',
    badge: 'Upholstery',
    position: [-0.08, 0.52, -0.05],
    dimensionsImperial: '24.4" Seat W × 21.6" D × 16.5" Seat H',
    dimensionsMetric: '620 × 550 × 420 mm',
    specDetail: 'CertiPUR-US 45 kg/m³ HR core wrapped in ethically sourced duck-down baffle chambers.',
    exportNote: 'CAL 133 / BS 5852 Contract Fire-Retardant compliant upon request',
  },
  {
    id: 'swivel-base',
    title: '5-Star Die-Cast Architectural Base',
    badge: 'Hardware',
    position: [-0.14, 0.19, -0.12],
    dimensionsImperial: '26.8" Ø Footprint · 360° Auto-Return',
    dimensionsMetric: '680 mm Ø · Concealed Bearing',
    specDetail: 'Precision-milled metal armature with micro-leveling nylon floor glides for marble or timber.',
    exportNote: 'KD flat-pack base option cuts 40ft HQ volume by 22%',
  },
  {
    id: 'ottoman-unit',
    title: 'Matching Articulated Ottoman',
    badge: 'Ottoman',
    position: [-0.1, 0.44, 0.64],
    dimensionsImperial: '25.6" W × 21.3" D × 16.5" H',
    dimensionsMetric: '650 × 540 × 420 mm',
    specDetail: 'Ergonomic 8° pitch matching lounge chair seat angle with 4-star fixed architectural base.',
    exportNote: 'Ships nested inside master lounge crate (0.34 CBM)',
  },
  {
    id: 'travertine-table',
    title: 'Honed Roman Travertine Pedestal',
    badge: 'Side Table',
    position: [0.76, 0.56, 0.14],
    dimensionsImperial: '17.7" Ø × 20.5" H',
    dimensionsMetric: '450 mm Ø × 520 mm H',
    specDetail: 'Solid CNC-turned Tivoli travertine drum with chamfered bullnose edge and brass collar.',
    exportNote: 'ISPM-15 foam-lined timber crate · 24 units per pallet',
  },
];

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD — United States',
    market: 'USA (NY / LA / Miami)',
    rateFromUsd: 1,
    cifFreightMultiplier: 1.11,
    destinationPort: 'Port of Los Angeles / Newark',
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    label: 'CAD — Canada',
    market: 'Canada (Toronto / Vancouver)',
    rateFromUsd: 1.38,
    cifFreightMultiplier: 1.12,
    destinationPort: 'Port of Vancouver / Montreal',
  },
  AED: {
    code: 'AED',
    symbol: 'AED ',
    label: 'AED — United Arab Emirates',
    market: 'UAE (Dubai / Abu Dhabi)',
    rateFromUsd: 3.67,
    cifFreightMultiplier: 1.09,
    destinationPort: 'Jebel Ali Port, Dubai',
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    label: 'AUD — Australia',
    market: 'Australia (Sydney / Melbourne)',
    rateFromUsd: 1.54,
    cifFreightMultiplier: 1.14,
    destinationPort: 'Port Botany, Sydney',
  },
  NZD: {
    code: 'NZD',
    symbol: 'NZ$',
    label: 'NZD — New Zealand',
    market: 'New Zealand (Auckland)',
    rateFromUsd: 1.69,
    cifFreightMultiplier: 1.15,
    destinationPort: 'Ports of Auckland',
  },
};

export const ORDER_TIERS: OrderTierConfig[] = [
  {
    id: 'single',
    label: 'Single Showroom Piece',
    units: 1,
    badge: '1 Unit · Display / Spec Sample',
    discountRate: 0,
    containerShare: '1.52 CBM · LCL Air / Sea Crate',
    leadTimeWeeks: '3–4 Weeks Production',
    packagingSpec: 'ISPM-15 Export Plywood Crate + Moisture Barrier',
  },
  {
    id: 'boutique',
    label: 'Boutique Trade Order',
    units: 10,
    badge: '10 Units · Hospitality / Studio',
    discountRate: 0.18,
    containerShare: '15.2 CBM · 52% of 20ft GP Container',
    leadTimeWeeks: '5–6 Weeks Production',
    packagingSpec: '10× Palletized Heavy-Duty 5-Ply Corrugated + Corner Guards',
  },
  {
    id: 'container',
    label: 'Full 40ft HQ Container',
    units: 45,
    badge: '45 Units · Wholesale / Flagship',
    discountRate: 0.34,
    containerShare: '68.4 CBM · 98% Load Factor (40ft HQ)',
    leadTimeWeeks: '7–9 Weeks Production',
    packagingSpec: 'Optimized KD Nested Export Packaging · Full Manifest & HS Code 9401.61',
  },
];

export const BASE_ENSEMBLE_FOB_USD = 2650; // Base Lounge Chair + Ottoman + Side Table trade base
