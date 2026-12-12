import { useEffect, useState } from 'react';
import {
  THEME_CHANGE_EVENT,
  ThemeConfigState,
  getLogoConfig,
  getPaletteConfig,
  getStoredTheme,
  getWallpaperConfig,
} from '../utils/themeManager';

export function useGlobalTheme() {
  const [config, setConfig] = useState<ThemeConfigState>(() => getStoredTheme());

  useEffect(() => {
    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<ThemeConfigState>).detail;
      if (detail && detail.accent && detail.logo && detail.wallpaper) {
        setConfig(detail);
      } else {
        setConfig(getStoredTheme());
      }
    };
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
  }, []);

  const palette = getPaletteConfig(config.accent);
  const logoConfig = getLogoConfig(config.logo);
  const wallpaperConfig = getWallpaperConfig(config.wallpaper);

  return {
    ...config,
    palette,
    logoConfig,
    wallpaperConfig,
    logoUrl: logoConfig.imageUrl,
  };
}
