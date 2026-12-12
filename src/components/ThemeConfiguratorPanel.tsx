import React from 'react';
import { Check, Image as ImageIcon, Palette, Save, Sparkles } from 'lucide-react';
import {
  FORA_DE_QUADRO_ASSETS,
  THEME_LOGOS,
  THEME_PALETTES,
  THEME_WALLPAPERS,
  ThemeAccentId,
  ThemeLogoId,
  ThemeLogoOption,
  ThemeWallpaperId,
  getLogoConfig,
} from '../utils/themeManager';

interface ThemeConfiguratorPanelProps {
  themeAccent: ThemeAccentId;
  themeLogo: ThemeLogoId;
  themeWallpaper: ThemeWallpaperId;
  onChangeAccent: (accent: ThemeAccentId) => void;
  onChangeLogo: (logo: ThemeLogoId) => void;
  onChangeWallpaper: (wallpaper: ThemeWallpaperId) => void;
  onSaveGlobalTheme: () => void;
  isSaving: boolean;
}

export function ThemeConfiguratorPanel({
  themeAccent,
  themeLogo,
  themeWallpaper,
  onChangeAccent,
  onChangeLogo,
  onChangeWallpaper,
  onSaveGlobalTheme,
  isSaving,
}: ThemeConfiguratorPanelProps) {
  const activeLogo = getLogoConfig(themeLogo);
  const fdqLogos = THEME_LOGOS.filter((l) => l.brandGroup === 'foradequadro');
  const sentidoLogos = THEME_LOGOS.filter((l) => l.brandGroup === 'sentidoset');

  const renderLogoCard = (logo: ThemeLogoOption) => {
    const isSelected = themeLogo === logo.id;
    const isLightSurface = logo.previewSurface === 'light';
    return (
      <button
        key={logo.id}
        type="button"
        onClick={() => onChangeLogo(logo.id)}
        className={`rounded-xl border overflow-hidden text-left transition-all flex flex-col ${
          isSelected
            ? 'border-cinema-gold ring-2 ring-cinema-gold/40 bg-cinema-gold/10'
            : 'border-white/15 bg-black/50 hover:border-white/35'
        }`}
      >
        <div
          className={`w-full h-24 relative overflow-hidden flex items-center justify-center p-2.5 ${
            isLightSurface ? 'bg-[#F4F4F6]' : 'bg-[#141417]'
          }`}
        >
          <img
            src={logo.imageUrl}
            alt={logo.name}
            className="w-full h-full object-contain rounded"
          />
          {logo.brandGroup === 'foradequadro' && (
            <span
              className={`absolute top-1.5 left-1.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                isLightSurface
                  ? 'bg-black/10 border-black/15 text-[#141417]'
                  : 'bg-black/65 border-white/15 text-fdq-gold'
              }`}
            >
              PNG Transp.
            </span>
          )}
          {isSelected && (
            <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-cinema-gold text-accent-fg flex items-center justify-center shadow">
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
            </span>
          )}
        </div>
        <div className="p-2.5 flex-1">
          <span className="block text-[11px] font-bold text-white leading-tight">{logo.name}</span>
          <span className="block text-[10px] text-white/55 mt-0.5 leading-snug line-clamp-2">
            {logo.subtitle}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="bg-black/65 border border-white/15 rounded-2xl p-5 sm:p-6 space-y-8 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cinema-gold font-fdq-tech">
            <Palette className="w-4 h-4" aria-hidden="true" />
            <span>Identidade Visual Oficial (ADM) · Fora De Quadro &amp; SENTIDO SET</span>
          </div>
          <h2 className="text-lg font-bold uppercase tracking-wider text-white font-title">
            Logotipo Inicial, Paleta &amp; Papel de Parede
          </h2>
          <p className="text-xs text-white/60">
            Somente administradores alteram a aparência global. As alterações refletem na tela de entrada, cabeçalhos e selo oficial do app.
          </p>
        </div>

        <button
          type="button"
          onClick={onSaveGlobalTheme}
          disabled={isSaving}
          className="min-h-[44px] px-5 py-2.5 bg-cinema-gold hover:opacity-90 text-accent-fg font-bold uppercase tracking-widest text-xs rounded-xl flex items-center gap-2 disabled:opacity-50 transition-opacity"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{isSaving ? 'Aplicando...' : 'Salvar Tema Global'}</span>
        </button>
      </div>

      {/* Identity Reference Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-[#141417]/80 border border-white/10 rounded-xl p-3">
        {[
          { label: 'Sombra Noturna', hex: FORA_DE_QUADRO_ASSETS.colors.sombraNoturna, role: 'Fundos & Profundidade' },
          { label: 'Branco Óptico', hex: FORA_DE_QUADRO_ASSETS.colors.brancoOptico, role: 'Legendas & Textos' },
          { label: 'Vermelho Obturador', hex: FORA_DE_QUADRO_ASSETS.colors.vermelhoObturador, role: 'REC, Miras & Ação' },
          { label: 'Ouro Crepúsculo', hex: FORA_DE_QUADRO_ASSETS.colors.ouroCrepusculo, role: 'Destaques & Selos' },
        ].map((swatch) => (
          <div key={swatch.label} className="flex items-center gap-2.5 bg-black/50 border border-white/10 rounded-lg p-2">
            <span
              className="w-7 h-7 rounded-md border border-white/20 shrink-0"
              style={{ backgroundColor: swatch.hex }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-white truncate">{swatch.label}</span>
              <span className="block text-[10px] font-fdq-tech text-white/55 truncate">{swatch.hex}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Section 1A: 4 Transparent Fora De Quadro Logos */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-cinema-gold" aria-hidden="true" />
              <span>1A. Logotipos Fora De Quadro · Fundo Transparente (4)</span>
            </h3>
            <p className="text-[11px] text-white/55 mt-0.5">
              PNGs transparentes oficiais da novela exibidos sobre o fundo ativo do sistema.
            </p>
          </div>
          <div
            className={`flex items-center gap-2.5 border border-white/15 rounded-xl px-3 py-1.5 ${
              activeLogo.previewSurface === 'light' ? 'bg-[#F4F4F6]' : 'bg-[#141417]'
            }`}
          >
            <img
              src={activeLogo.imageUrl}
              alt={activeLogo.name}
              className="h-9 w-9 object-contain rounded"
            />
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                activeLogo.previewSurface === 'light' ? 'text-[#141417]' : 'text-fdq-gold'
              }`}
            >
              {activeLogo.name}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {fdqLogos.map(renderLogoCard)}
        </div>
      </section>

      {/* Section 1B: 10 SENTIDO SET Logos */}
      <section className="space-y-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/90">
            1B. Selos &amp; Texturas da Produtora SENTIDO SET (10)
          </h3>
          <p className="text-[11px] text-white/55 mt-0.5">
            Opções alternativas de assinatura da produtora audiovisual para telas de entrada e cabeçalho.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {sentidoLogos.map(renderLogoCard)}
        </div>
      </section>

      {/* Section 2: Accent Color Palette */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-white">
          2. Paleta de Cores &amp; Tipografia (Botões, Títulos e Bordas)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEME_PALETTES.map((palette) => {
            const isSelected = themeAccent === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => onChangeAccent(palette.id)}
                className={`min-h-[64px] p-3.5 rounded-xl border text-left flex items-center gap-3.5 transition-all ${
                  isSelected
                    ? 'border-cinema-gold bg-cinema-gold/10'
                    : 'border-white/10 bg-black/50 hover:border-white/30'
                }`}
              >
                <span
                  className="w-8 h-8 rounded-lg border border-white/25 shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: palette.accentHex, color: palette.accentFgHex }}
                  aria-hidden="true"
                >
                  {isSelected && <Check className="w-4 h-4" strokeWidth={3} />}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-xs font-bold uppercase tracking-wider text-white truncate">
                    {palette.name}
                  </span>
                  <span className="block text-[11px] text-white/55 truncate mt-0.5">
                    {palette.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Wallpaper (Solid/Color Gradients + 4:5 Photo only) */}
      <section className="space-y-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-white">
            3. Papel de Parede do Aplicativo (Cores &amp; Foto 4:5)
          </h3>
          <p className="text-[11px] text-white/55 mt-0.5">
            Escolha a Sombra Noturna oficial (#141417), degradês da paleta ou a fotografia oficial 4:5 da SENTIDO SET.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {THEME_WALLPAPERS.map((wp) => {
            const isSelected = themeWallpaper === wp.id;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => onChangeWallpaper(wp.id)}
                className={`rounded-xl border overflow-hidden text-left transition-all flex flex-col ${
                  isSelected
                    ? 'border-cinema-gold ring-2 ring-cinema-gold/40 bg-cinema-gold/10'
                    : 'border-white/15 bg-black/50 hover:border-white/35'
                }`}
              >
                <div
                  className="w-full h-24 relative overflow-hidden flex items-center justify-center"
                  style={wp.imageUrl ? undefined : { backgroundColor: wp.swatchHex }}
                >
                  {wp.imageUrl ? (
                    <img
                      src={wp.imageUrl}
                      alt={wp.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-white/75">
                      <Sparkles className="w-5 h-5" aria-hidden="true" />
                      <span className="text-[10px] uppercase tracking-widest font-mono">
                        {wp.swatchHex}
                      </span>
                    </div>
                  )}
                  {wp.aspectNote && (
                    <span className="absolute top-1.5 left-1.5 bg-black/80 border border-white/25 text-white text-[10px] font-mono px-1.5 py-0.5 rounded">
                      {wp.aspectNote}
                    </span>
                  )}
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-cinema-gold text-accent-fg flex items-center justify-center shadow">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <div className="p-2.5 flex-1">
                  <span className="block text-[11px] font-bold text-white leading-tight">
                    {wp.name}
                  </span>
                  <span className="block text-[10px] text-white/55 mt-0.5 leading-snug line-clamp-2">
                    {wp.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
