export type ThemeAccentId = 'foradequadro' | 'crimson' | 'emerald' | 'cyan' | 'gold';

export type ThemeLogoId =
  | 'fdqPrincipal'
  | 'fdqSeloFQ'
  | 'fdqMonoBranco'
  | 'fdqMonoPreto'
  | 'obsidian'
  | 'crimsonVelvet'
  | 'goldDunes'
  | 'emeraldForest'
  | 'cyanIce'
  | 'marble'
  | 'panther'
  | 'editorial'
  | 'whiteGlow'
  | 'whiteOutline';

export type ThemeWallpaperId =
  | 'sombraNoturna'
  | 'default'
  | 'colorCrimson'
  | 'colorEmerald'
  | 'colorCyan'
  | 'colorGold'
  | 'cliff45';

export interface ThemePaletteOption {
  id: ThemeAccentId;
  name: string;
  subtitle: string;
  accentHex: string;
  accentFgHex: string;
  surfaceTint: string;
  goldHex: string;
  inkHex: string;
}

export interface ThemeLogoOption {
  id: ThemeLogoId;
  name: string;
  subtitle: string;
  imageUrl: string;
  brandGroup: 'foradequadro' | 'sentidoset';
  previewSurface: 'dark' | 'light';
}

export interface ThemeWallpaperOption {
  id: ThemeWallpaperId;
  name: string;
  subtitle: string;
  imageUrl: string | null;
  swatchHex: string;
  aspectNote?: string;
}

export interface ThemeConfigState {
  accent: ThemeAccentId;
  logo: ThemeLogoId;
  wallpaper: ThemeWallpaperId;
}

export const THEME_ACCENT_STORAGE_KEY = 'fdq-theme-accent';
export const THEME_LOGO_STORAGE_KEY = 'fdq-theme-logo';
export const THEME_WALLPAPER_STORAGE_KEY = 'fdq-theme-wallpaper';
export const THEME_CHANGE_EVENT = 'fdq-theme-change';

export const FORA_DE_QUADRO_ASSETS = {
  logoPrincipalTransparent: '/assets/aistudio/1797054412138_9e28b496.png',
  logoSeloFQTransparent: '/assets/aistudio/1797054412138__3__7f1a7d06.png',
  logoMonoBrancoTransparent: '/assets/aistudio/1797054412138__2__ea8cf62b.png',
  logoMonoPretoTransparent: '/assets/aistudio/1797054412138__1__9ac0d516.png',
  identityBoard: '/assets/aistudio/1797055364212_ceff0193.jpg',
  audioOOhloDoOutroLado: '/assets/audio/o_olho_do_outro_lado.mp3',
  audioQualOMeuNome: '/assets/audio/qual_o_meu_nome.mp3',
  colors: {
    sombraNoturna: '#141417',
    brancoOptico: '#F4F4F6',
    vermelhoObturador: '#D62839',
    ouroCrepusculo: '#C8A97E',
  },
} as const;

export const SENTIDO_BRAND_ASSETS = {
  logoObsidian: '/assets/aistudio/PhotoRoom-20261127_151445_577858c2.png',
  logoWhiteGlow: '/assets/aistudio/PhotoRoom-20261127_150842_743026c3.png',
  logoWhiteOutline: '/assets/aistudio/PhotoRoom-20261127_152616_a61a3e9d.png',
  logoPanther: '/assets/aistudio/PhotoRoom-20261127_153902_547c9155.png',
  logoMarble: '/assets/aistudio/PhotoRoom-20261127_151426_3293e301.png',
  logoEditorial: '/assets/aistudio/PhotoRoom-20261127_154221_e42fb235.png',
  logoCrimsonVelvet: '/assets/aistudio/PhotoRoom-20261127_151011_47b2a00c.png',
  logoGoldDunes: '/assets/aistudio/PhotoRoom-20261127_151934_1bb0199c.png',
  logoEmeraldForest: '/assets/aistudio/PhotoRoom-20261127_153634_d1411abf.png',
  logoCyanIce: '/assets/aistudio/PhotoRoom-20261127_151907_3f2c5006.png',
  cliff45Wallpaper: '/assets/aistudio/1796155200286_b7452f1b.jpg',
} as const;

export const THEME_PALETTES: ThemePaletteOption[] = [
  {
    id: 'foradequadro',
    name: 'Fora De Quadro · Oficial (Padrão)',
    subtitle: 'Sombra Noturna #141417 · Obturador #D62839 · Ouro #C8A97E',
    accentHex: '#d62839',
    accentFgHex: '#ffffff',
    surfaceTint: '#141417',
    goldHex: '#c8a97e',
    inkHex: '#f4f4f6',
  },
  {
    id: 'crimson',
    name: 'Obsidian Carmesim (SENTIDO SET)',
    subtitle: 'Carmesim & Preto Obsidiana Clássico',
    accentHex: '#d62839',
    accentFgHex: '#ffffff',
    surfaceTint: '#06070a',
    goldHex: '#d62839',
    inkHex: '#e5e5e5',
  },
  {
    id: 'emerald',
    name: 'Esmeralda Floresta',
    subtitle: 'Verde Folha Intenso & Preto Profundo',
    accentHex: '#10b981',
    accentFgHex: '#050505',
    surfaceTint: '#040907',
    goldHex: '#34d399',
    inkHex: '#ecfdf5',
  },
  {
    id: 'cyan',
    name: 'Ciano Gelo',
    subtitle: 'Azul Cyber & Contraste de Tela',
    accentHex: '#06b6d4',
    accentFgHex: '#050505',
    surfaceTint: '#04080b',
    goldHex: '#22d3ee',
    inkHex: '#ecfeff',
  },
  {
    id: 'gold',
    name: 'Ouro Penhasco',
    subtitle: 'Dourado Crepúsculo & Obsidiana',
    accentHex: '#c8a97e',
    accentFgHex: '#050505',
    surfaceTint: '#080705',
    goldHex: '#c8a97e',
    inkHex: '#fefce8',
  },
];

export const THEME_LOGOS: ThemeLogoOption[] = [
  {
    id: 'fdqPrincipal',
    name: 'Fora De Quadro · Principal (Padrão)',
    subtitle: 'Tipografia branca + mira Vermelho Obturador & Ouro',
    imageUrl: FORA_DE_QUADRO_ASSETS.logoPrincipalTransparent,
    brandGroup: 'foradequadro',
    previewSurface: 'dark',
  },
  {
    id: 'fdqSeloFQ',
    name: 'Selo Compacto "FQ"',
    subtitle: 'Monograma transparente para selos, cabeçalhos e favicons',
    imageUrl: FORA_DE_QUADRO_ASSETS.logoSeloFQTransparent,
    brandGroup: 'foradequadro',
    previewSurface: 'dark',
  },
  {
    id: 'fdqMonoBranco',
    name: 'Monocromático Branco',
    subtitle: 'Logotipo oficial invertido transparente para fundos escuros',
    imageUrl: FORA_DE_QUADRO_ASSETS.logoMonoBrancoTransparent,
    brandGroup: 'foradequadro',
    previewSurface: 'dark',
  },
  {
    id: 'fdqMonoPreto',
    name: 'Monocromático Preto',
    subtitle: 'Logotipo oficial escuro transparente para fundos claros',
    imageUrl: FORA_DE_QUADRO_ASSETS.logoMonoPretoTransparent,
    brandGroup: 'foradequadro',
    previewSurface: 'light',
  },
  {
    id: 'obsidian',
    name: 'Obsidiana Preta',
    subtitle: 'Emblema prateado SENTIDO SET em fundo escuro',
    imageUrl: SENTIDO_BRAND_ASSETS.logoObsidian,
    brandGroup: 'sentidoset',
    previewSurface: 'dark',
  },
  {
    id: 'crimsonVelvet',
    name: 'Veludo Carmesim',
    subtitle: 'Identidade SENTIDO SET carmesim',
    imageUrl: SENTIDO_BRAND_ASSETS.logoCrimsonVelvet,
    brandGroup: 'sentidoset',
    previewSurface: 'dark',
  },
  {
    id: 'goldDunes',
    name: 'Dunas Douradas',
    subtitle: 'Textura areia dourada contrastada',
    imageUrl: SENTIDO_BRAND_ASSETS.logoGoldDunes,
    brandGroup: 'sentidoset',
    previewSurface: 'dark',
  },
  {
    id: 'emeraldForest',
    name: 'Floresta Esmeralda',
    subtitle: 'Selo verde esmeralda orgânico',
    imageUrl: SENTIDO_BRAND_ASSETS.logoEmeraldForest,
    brandGroup: 'sentidoset',
    previewSurface: 'dark',
  },
  {
    id: 'cyanIce',
    name: 'Gelo Ciano',
    subtitle: 'Selo azul cibernético luminoso',
    imageUrl: SENTIDO_BRAND_ASSETS.logoCyanIce,
    brandGroup: 'sentidoset',
    previewSurface: 'dark',
  },
  {
    id: 'marble',
    name: 'Mármore Preto',
    subtitle: 'Textura mineral escura veiada',
    imageUrl: SENTIDO_BRAND_ASSETS.logoMarble,
    brandGroup: 'sentidoset',
    previewSurface: 'dark',
  },
  {
    id: 'panther',
    name: 'Pantera Escura',
    subtitle: 'Padronagem escura acetinada',
    imageUrl: SENTIDO_BRAND_ASSETS.logoPanther,
    brandGroup: 'sentidoset',
    previewSurface: 'dark',
  },
  {
    id: 'editorial',
    name: 'Concreto Editorial',
    subtitle: 'Fatia minimalista alto contraste',
    imageUrl: SENTIDO_BRAND_ASSETS.logoEditorial,
    brandGroup: 'sentidoset',
    previewSurface: 'light',
  },
  {
    id: 'whiteGlow',
    name: 'Branco Sombreado',
    subtitle: 'Tipografia clara com sombra projetada',
    imageUrl: SENTIDO_BRAND_ASSETS.logoWhiteGlow,
    brandGroup: 'sentidoset',
    previewSurface: 'light',
  },
  {
    id: 'whiteOutline',
    name: 'Branco Contorno',
    subtitle: 'Traço minimalista em fundo claro',
    imageUrl: SENTIDO_BRAND_ASSETS.logoWhiteOutline,
    brandGroup: 'sentidoset',
    previewSurface: 'light',
  },
];

export const THEME_WALLPAPERS: ThemeWallpaperOption[] = [
  {
    id: 'sombraNoturna',
    name: 'Sombra Noturna Oficial (Padrão)',
    subtitle: 'Degradê Fora De Quadro #141417 com vinheta Carmesim & Ouro',
    imageUrl: null,
    swatchHex: '#141417',
  },
  {
    id: 'default',
    name: 'Preto Obsidiana',
    subtitle: 'Cor sólida escura de estúdio',
    imageUrl: null,
    swatchHex: '#06070a',
  },
  {
    id: 'colorCrimson',
    name: 'Vermelho Obturador Noturno',
    subtitle: 'Degradê escuro carmesim #D62839',
    imageUrl: null,
    swatchHex: '#5e0f1a',
  },
  {
    id: 'colorEmerald',
    name: 'Verde Floresta',
    subtitle: 'Degradê escuro verde esmeralda',
    imageUrl: null,
    swatchHex: '#0a422d',
  },
  {
    id: 'colorCyan',
    name: 'Ciano Abissal',
    subtitle: 'Degradê escuro azul ciano',
    imageUrl: null,
    swatchHex: '#0a3c52',
  },
  {
    id: 'colorGold',
    name: 'Ouro Crepúsculo',
    subtitle: 'Degradê escuro dourado #C8A97E',
    imageUrl: null,
    swatchHex: '#4f350d',
  },
  {
    id: 'cliff45',
    name: 'Foto 4:5 SENTIDO SET',
    subtitle: 'Penhasco ao pôr do sol enviado (4:5)',
    imageUrl: SENTIDO_BRAND_ASSETS.cliff45Wallpaper,
    swatchHex: '#7a511c',
    aspectNote: '4:5',
  },
];

export function normalizeThemeAccent(raw: string | null | undefined): ThemeAccentId {
  if (
    raw === 'foradequadro' ||
    raw === 'crimson' ||
    raw === 'emerald' ||
    raw === 'cyan' ||
    raw === 'gold'
  ) {
    return raw;
  }
  return 'foradequadro';
}

export function normalizeThemeLogo(raw: string | null | undefined): ThemeLogoId {
  if (THEME_LOGOS.some((l) => l.id === raw)) {
    return raw as ThemeLogoId;
  }
  return 'fdqPrincipal';
}

export function normalizeWallpaper(raw: string | null | undefined): ThemeWallpaperId {
  if (
    raw === 'sombraNoturna' ||
    raw === 'default' ||
    raw === 'colorCrimson' ||
    raw === 'colorEmerald' ||
    raw === 'colorCyan' ||
    raw === 'colorGold' ||
    raw === 'cliff45'
  ) {
    return raw;
  }
  return 'sombraNoturna';
}

export function getPaletteConfig(accent: ThemeAccentId): ThemePaletteOption {
  return THEME_PALETTES.find((p) => p.id === accent) || THEME_PALETTES[0];
}

export function getLogoConfig(logo: ThemeLogoId): ThemeLogoOption {
  return THEME_LOGOS.find((l) => l.id === logo) || THEME_LOGOS[0];
}

export function getWallpaperConfig(wallpaper: ThemeWallpaperId): ThemeWallpaperOption {
  return THEME_WALLPAPERS.find((w) => w.id === wallpaper) || THEME_WALLPAPERS[0];
}

export function getStoredTheme(): ThemeConfigState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { accent: 'foradequadro', logo: 'fdqPrincipal', wallpaper: 'sombraNoturna' };
  }
  try {
    return {
      accent: normalizeThemeAccent(window.localStorage.getItem(THEME_ACCENT_STORAGE_KEY)),
      logo: normalizeThemeLogo(window.localStorage.getItem(THEME_LOGO_STORAGE_KEY)),
      wallpaper: normalizeWallpaper(window.localStorage.getItem(THEME_WALLPAPER_STORAGE_KEY)),
    };
  } catch {
    return { accent: 'foradequadro', logo: 'fdqPrincipal', wallpaper: 'sombraNoturna' };
  }
}

export function applyThemeToDocument(
  accent: ThemeAccentId,
  wallpaper: ThemeWallpaperId,
  logo: ThemeLogoId = 'fdqPrincipal'
): void {
  if (typeof document === 'undefined') return;
  const palette = getPaletteConfig(accent);
  const root = document.documentElement;
  root.setAttribute('data-accent', accent);
  root.setAttribute('data-wallpaper', wallpaper);
  root.setAttribute('data-logo', logo);
  root.style.setProperty('--theme-accent', palette.accentHex);
  root.style.setProperty('--theme-accent-fg', palette.accentFgHex);
  root.style.setProperty('--theme-bg', palette.surfaceTint);
  root.style.setProperty('--theme-gold', palette.goldHex);
  root.style.setProperty('--theme-ink', palette.inkHex);
  root.style.setProperty('--color-cinema-black', palette.surfaceTint);
}

export function setGlobalThemeConfig(next: Partial<ThemeConfigState>): ThemeConfigState {
  const current = getStoredTheme();
  const merged: ThemeConfigState = {
    accent: next.accent !== undefined ? normalizeThemeAccent(next.accent) : current.accent,
    logo: next.logo !== undefined ? normalizeThemeLogo(next.logo) : current.logo,
    wallpaper: next.wallpaper !== undefined ? normalizeWallpaper(next.wallpaper) : current.wallpaper,
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem(THEME_ACCENT_STORAGE_KEY, merged.accent);
    window.localStorage.setItem(THEME_LOGO_STORAGE_KEY, merged.logo);
    window.localStorage.setItem(THEME_WALLPAPER_STORAGE_KEY, merged.wallpaper);
  }
  applyThemeToDocument(merged.accent, merged.wallpaper, merged.logo);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: merged }));
  }
  return merged;
}

export function saveThemeAccent(accent: ThemeAccentId): void {
  setGlobalThemeConfig({ accent });
}

export function saveThemeLogo(logo: ThemeLogoId): void {
  setGlobalThemeConfig({ logo });
}

export function saveWallpaper(wallpaper: ThemeWallpaperId): void {
  setGlobalThemeConfig({ wallpaper });
}

export function applyStoredTheme(): ThemeConfigState {
  const stored = getStoredTheme();
  applyThemeToDocument(stored.accent, stored.wallpaper, stored.logo);
  return stored;
}
