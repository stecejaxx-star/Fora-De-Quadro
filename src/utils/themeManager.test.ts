import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORA_DE_QUADRO_ASSETS,
  THEME_LOGOS,
  THEME_PALETTES,
  THEME_WALLPAPERS,
  getLogoConfig,
  getPaletteConfig,
  getWallpaperConfig,
  normalizeThemeAccent,
  normalizeThemeLogo,
  normalizeWallpaper,
} from './themeManager';

test('Fora De Quadro defaults to official identity palette, transparent principal logo, and Sombra Noturna wallpaper', () => {
  assert.equal(normalizeThemeAccent(null), 'foradequadro');
  assert.equal(normalizeThemeAccent('invalid-accent'), 'foradequadro');
  assert.equal(normalizeThemeLogo(null), 'fdqPrincipal');
  assert.equal(normalizeThemeLogo('invalid-logo'), 'fdqPrincipal');
  assert.equal(normalizeWallpaper(null), 'sombraNoturna');
  assert.equal(normalizeWallpaper('marble'), 'sombraNoturna');

  const fdq = getPaletteConfig('foradequadro');
  assert.equal(fdq.accentHex, '#d62839');
  assert.equal(fdq.surfaceTint, '#141417');
  assert.equal(fdq.goldHex, '#c8a97e');
  assert.equal(fdq.inkHex, '#f4f4f6');
});

test('All 14 logos (4 transparent Fora De Quadro + 10 SENTIDO SET), 5 palettes, and 7 wallpapers are registered cleanly', () => {
  assert.equal(THEME_LOGOS.length, 14);
  const fdqLogos = THEME_LOGOS.filter((l) => l.brandGroup === 'foradequadro');
  const sentidoLogos = THEME_LOGOS.filter((l) => l.brandGroup === 'sentidoset');
  assert.equal(fdqLogos.length, 4);
  assert.equal(sentidoLogos.length, 10);

  const monoPreto = getLogoConfig('fdqMonoPreto');
  assert.equal(monoPreto.previewSurface, 'light');
  assert.equal(monoPreto.imageUrl, FORA_DE_QUADRO_ASSETS.logoMonoPretoTransparent);

  const seloFQ = getLogoConfig('fdqSeloFQ');
  assert.equal(seloFQ.previewSurface, 'dark');

  assert.equal(THEME_PALETTES.length, 5);
  assert.equal(THEME_WALLPAPERS.length, 7);

  const nonCliffWallpapers = THEME_WALLPAPERS.filter((w) => w.id !== 'cliff45');
  assert.equal(nonCliffWallpapers.length, 6);
  assert.ok(nonCliffWallpapers.every((w) => w.imageUrl === null));

  const cliff = getWallpaperConfig('cliff45');
  assert.equal(cliff.aspectNote, '4:5');
  assert.ok(cliff.imageUrl && cliff.imageUrl.includes('1796155200286_b7452f1b.jpg'));
});
