import { AmbienceModeId, ClassroomThemeId, DeskItemId } from '@/src/types/classroom';

export interface ClassroomThemeDefinition {
  id: ClassroomThemeId;
  label: string;
  shortLabel: string;
  description: string;
  swatches: [string, string, string];
  // 3D SharedClassroomMaterials palette multipliers & physical properties
  palette3D: {
    oakDeskColor: string;
    oakDeskRoughness: number;
    oakFrameColor: string;
    oakFrameRoughness: number;
    oakDarkColor: string;
    oakDarkRoughness: number;
    steelFrameColor: string;
    steelRoughness: number;
    steelMetalness: number;
    brassColor: string;
    brassRoughness: number;
    brassMetalness: number;
    floorColor: string;
    floorRoughness: number;
    wallColor: string;
    wallRoughness: number;
    wainscotColor: string;
    wainscotRoughness: number;
    pendantShadeColor: string;
    pendantRoughness: number;
    pendantMetalness: number;
    bulbColor: string;
    bulbEmissive: string;
    chalkboardTint: string;
  };
  // Subtle 2D classroom accents
  frame2DGradient: string;
  ledge2DBg: string;
  board2DBg: string;
}

export const CLASSROOM_THEMES: readonly ClassroomThemeDefinition[] = [
  {
    id: 'classic-oak',
    label: 'Classic Oak',
    shortLabel: 'Oak',
    description: 'Warm heritage timber benches, forest emerald wainscoting & plaster walls',
    swatches: ['#1E3A2F', '#B67F45', '#F3ECE0'],
    palette3D: {
      oakDeskColor: '#FFFFFF',
      oakDeskRoughness: 0.62,
      oakFrameColor: '#E3C39D',
      oakFrameRoughness: 0.56,
      oakDarkColor: '#B89066',
      oakDarkRoughness: 0.64,
      steelFrameColor: '#2B3136',
      steelRoughness: 0.42,
      steelMetalness: 0.72,
      brassColor: '#D6A856',
      brassRoughness: 0.28,
      brassMetalness: 0.85,
      floorColor: '#FFFFFF',
      floorRoughness: 0.78,
      wallColor: '#FFFFFF',
      wallRoughness: 0.92,
      wainscotColor: '#234236',
      wainscotRoughness: 0.76,
      pendantShadeColor: '#1E3A2F',
      pendantRoughness: 0.34,
      pendantMetalness: 0.35,
      bulbColor: '#FFF7DF',
      bulbEmissive: '#FFD68A',
      chalkboardTint: '#FFFFFF',
    },
    frame2DGradient: 'linear-gradient(145deg, #8B5A2B 0%, #6E4520 55%, #563416 100%)',
    ledge2DBg: '#533318',
    board2DBg: '#1A342A',
  },
  {
    id: 'modern-lecture',
    label: 'Modern Lecture Hall',
    shortLabel: 'Modern',
    description: 'Light birch desks, architectural slate charcoal paneling & brushed steel',
    swatches: ['#334155', '#E2C9A8', '#E2E8F0'],
    palette3D: {
      oakDeskColor: '#FFF7EC',
      oakDeskRoughness: 0.5,
      oakFrameColor: '#ECE0CF',
      oakFrameRoughness: 0.48,
      oakDarkColor: '#9CA3AF',
      oakDarkRoughness: 0.52,
      steelFrameColor: '#1E293B',
      steelRoughness: 0.32,
      steelMetalness: 0.84,
      brassColor: '#CBD5E1',
      brassRoughness: 0.24,
      brassMetalness: 0.88,
      floorColor: '#E4E7EC',
      floorRoughness: 0.64,
      wallColor: '#F3F6FA',
      wallRoughness: 0.88,
      wainscotColor: '#334155',
      wainscotRoughness: 0.62,
      pendantShadeColor: '#1E293B',
      pendantRoughness: 0.26,
      pendantMetalness: 0.6,
      bulbColor: '#F8FAFC',
      bulbEmissive: '#E0EEFF',
      chalkboardTint: '#E9F2F8',
    },
    frame2DGradient: 'linear-gradient(145deg, #475569 0%, #334155 55%, #1E293B 100%)',
    ledge2DBg: '#1E293B',
    board2DBg: '#1B2A38',
  },
  {
    id: 'cozy-library',
    label: 'Cozy Library',
    shortLabel: 'Library',
    description: 'Deep mahogany wood, midnight library paneling & antique amber brass lamps',
    swatches: ['#4C1D24', '#6E3B23', '#D4A351'],
    palette3D: {
      oakDeskColor: '#B57B52',
      oakDeskRoughness: 0.54,
      oakFrameColor: '#8B5434',
      oakFrameRoughness: 0.5,
      oakDarkColor: '#5B331D',
      oakDarkRoughness: 0.58,
      steelFrameColor: '#231C1A',
      steelRoughness: 0.44,
      steelMetalness: 0.68,
      brassColor: '#E5B454',
      brassRoughness: 0.24,
      brassMetalness: 0.9,
      floorColor: '#C5A486',
      floorRoughness: 0.68,
      wallColor: '#F3E5CF',
      wallRoughness: 0.9,
      wainscotColor: '#4A1E25',
      wainscotRoughness: 0.68,
      pendantShadeColor: '#5B212A',
      pendantRoughness: 0.3,
      pendantMetalness: 0.42,
      bulbColor: '#FFE8B8',
      bulbEmissive: '#FFBE62',
      chalkboardTint: '#FAF0E0',
    },
    frame2DGradient: 'linear-gradient(145deg, #6A3320 0%, #4E2315 55%, #37170D 100%)',
    ledge2DBg: '#3B190E',
    board2DBg: '#1C2E26',
  },
] as const;

export const DEFAULT_CLASSROOM_THEME: ClassroomThemeId = 'classic-oak';

export interface DeskItemDefinition {
  id: DeskItemId;
  label: string;
  shortLabel: string;
  hint: string;
}

export const DESK_ITEMS: readonly DeskItemDefinition[] = [
  {
    id: 'notebook',
    label: 'Notebook & Pencil',
    shortLabel: 'Notebook',
    hint: 'Classic ruled notebook',
  },
  {
    id: 'coffee',
    label: 'Coffee Mug',
    shortLabel: 'Coffee',
    hint: 'Warm ceramic mug on saucer',
  },
  {
    id: 'headphones',
    label: 'Studio Headphones',
    shortLabel: 'Headphones',
    hint: 'Over-ear headphones on desk',
  },
  {
    id: 'football',
    label: 'Mini Football',
    shortLabel: 'Football',
    hint: 'Classic match ball on ring',
  },
  {
    id: 'plant',
    label: 'Desk Plant',
    shortLabel: 'Plant',
    hint: 'Terracotta potted succulent',
  },
  {
    id: 'books',
    label: 'Book Stack',
    shortLabel: 'Books',
    hint: 'Three stacked hardcover books',
  },
  {
    id: 'trophy',
    label: 'Gold Trophy',
    shortLabel: 'Trophy',
    hint: 'Brass cup on oak plinth',
  },
] as const;

export const DEFAULT_DESK_ITEM: DeskItemId = 'notebook';

export interface AmbienceModeDefinition {
  id: AmbienceModeId;
  label: string;
  shortLabel: string;
  description: string;
}

export const AMBIENCE_MODES: readonly AmbienceModeDefinition[] = [
  {
    id: 'off',
    label: 'Sound Off',
    shortLabel: 'Off',
    description: 'Mute classroom ambience',
  },
  {
    id: 'rain',
    label: 'Window Rain',
    shortLabel: 'Rain',
    description: 'Soft rain pattering outside the classroom windows',
  },
  {
    id: 'chalk',
    label: 'Chalk & Study',
    shortLabel: 'Chalk',
    description: 'Quiet study room tone with gentle chalk writing strokes',
  },
  {
    id: 'campus',
    label: 'Quiet Campus',
    shortLabel: 'Campus',
    description: 'Warm nostalgic harmonic pad with soft breeze tones',
  },
] as const;

const VALID_THEME_IDS = new Set<string>(CLASSROOM_THEMES.map((t) => t.id));
const VALID_DESK_ITEM_IDS = new Set<string>(DESK_ITEMS.map((d) => d.id));

export function isValidClassroomTheme(value: unknown): value is ClassroomThemeId {
  return typeof value === 'string' && VALID_THEME_IDS.has(value);
}

export function resolveClassroomTheme(value: unknown): ClassroomThemeId {
  return isValidClassroomTheme(value) ? value : DEFAULT_CLASSROOM_THEME;
}

export function getClassroomTheme(value: unknown): ClassroomThemeDefinition {
  const id = resolveClassroomTheme(value);
  return CLASSROOM_THEMES.find((t) => t.id === id) ?? CLASSROOM_THEMES[0];
}

export function isValidDeskItem(value: unknown): value is DeskItemId {
  return typeof value === 'string' && VALID_DESK_ITEM_IDS.has(value);
}

export function resolveDeskItem(value: unknown): DeskItemId {
  return isValidDeskItem(value) ? value : DEFAULT_DESK_ITEM;
}

export function getDeskItem(value: unknown): DeskItemDefinition {
  const id = resolveDeskItem(value);
  return DESK_ITEMS.find((d) => d.id === id) ?? DESK_ITEMS[0];
}
