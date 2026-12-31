import { ThemeId } from '../types/cyclehub';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  tamilName: string;
  accent: string;
  canvas: string;
  surface: string;
  isDark: boolean;
}

export const THEMES: ThemeOption[] = [
  {
    id: 'emerald',
    name: 'Peloton Emerald',
    tamilName: 'எமரால்டு',
    accent: '#0f5f3c',
    canvas: '#f6f7f5',
    surface: '#ffffff',
    isDark: false,
  },
  {
    id: 'cobalt',
    name: 'Ocean Cobalt',
    tamilName: 'கோபால்ட்',
    accent: '#1d4ed8',
    canvas: '#f4f7fb',
    surface: '#ffffff',
    isDark: false,
  },
  {
    id: 'crimson',
    name: 'Crimson Sprint',
    tamilName: 'கிரிம்சன்',
    accent: '#b91c1c',
    canvas: '#faf7f6',
    surface: '#ffffff',
    isDark: false,
  },
  {
    id: 'indigo',
    name: 'Indigo Tour',
    tamilName: 'இண்டிகோ',
    accent: '#4338ca',
    canvas: '#f6f6fb',
    surface: '#ffffff',
    isDark: false,
  },
  {
    id: 'terracotta',
    name: 'Terracotta Trail',
    tamilName: 'டெரகோட்டா',
    accent: '#c2410c',
    canvas: '#faf6f2',
    surface: '#ffffff',
    isDark: false,
  },
  {
    id: 'teal',
    name: 'Nordic Teal',
    tamilName: 'டீல்',
    accent: '#0f766e',
    canvas: '#f3f8f7',
    surface: '#ffffff',
    isDark: false,
  },
  {
    id: 'plum',
    name: 'Velvet Plum',
    tamilName: 'பிளம்',
    accent: '#7e22ce',
    canvas: '#f9f5fa',
    surface: '#ffffff',
    isDark: false,
  },
  {
    id: 'carbon',
    name: 'Obsidian Carbon',
    tamilName: 'கார்பன் டார்க்',
    accent: '#2dd4bf',
    canvas: '#0f1315',
    surface: '#171c20',
    isDark: true,
  },
];
