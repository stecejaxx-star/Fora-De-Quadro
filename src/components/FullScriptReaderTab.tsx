import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  BookOpen,
  X,
  UserCheck,
  Mic,
  Play,
  Pause,
  Square,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FULL_SCRIPT_EPISODES,
  SCRIPT_CHARACTER_FILTERS,
  ScriptElement,
} from '../fullScriptData';
import {
  countCharacterCuesInEpisodes,
  matchesCharacterHighlight,
  normalizeCharacterToken,
  searchAndFilterEpisodes,
} from '../utils/tabLogic';
import {
  computeRehearsalPauseMs,
  flattenEpisodesForRehearsal,
  getSpeakableLine,
  isActorCue,
} from '../utils/productionExtrasLogic';

type FontScale = 'P' | 'M' | 'G';
const READ_EPISODES_STORAGE_KEY = 'fdq-read-episodes-v1';

function resolveDefaultCharacterToken(rawName?: string): string {
  if (!rawName) return 'NONE';
  const norm = normalizeCharacterToken(rawName);
  const found = SCRIPT_CHARACTER_FILTERS.find(
    (c) => c !== 'NONE' && norm.includes(normalizeCharacterToken(c))
  );
  return found || 'NONE';
}

export function FullScriptReaderTab({
  defaultHighlightCharacter,
  accentClass = 'text-cinema-gold',
}: {
  defaultHighlightCharacter?: string;
  accentClass?: string;
}) {
  const [selectedEp, setSelectedEp] = useState<number | 'ALL'>(1);
  const [highlightChar, setHighlightChar] = useState<string>(() =>
    resolveDefaultCharacterToken(defaultHighlightCharacter)
  );
  useEffect(() => {
    setHighlightChar(resolveDefaultCharacterToken(defaultHighlightCharacter));
  }, [defaultHighlightCharacter]);

  const [searchQuery, setSearchQuery] = useState('');
  const [fontScale, setFontScale] = useState<FontScale>('M');
  const [readEpisodes, setReadEpisodes] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(READ_EPISODES_STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
    } catch {
      return [];
    }
  });

  // Teleprompter / Voice Rehearsal state
  const [rehearsalOpen, setRehearsalOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speechRate, setSpeechRate] = useState<number>(1.05);
  const [actorWaitMode, setActorWaitMode] = useState<number>(4); // seconds, 0 = manual advance
  const [readNarrations, setReadNarrations] = useState(true);

  const stepRefs = useRef<Record<string, HTMLElement | null>>({});
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filteredEpisodes = useMemo(
    () => searchAndFilterEpisodes(FULL_SCRIPT_EPISODES, selectedEp, searchQuery),
    [selectedEp, searchQuery]
  );

  const cueCount = useMemo(
    () => countCharacterCuesInEpisodes(filteredEpisodes, highlightChar),
    [filteredEpisodes, highlightChar]
  );

  const rehearsalSteps = useMemo(
    () => flattenEpisodesForRehearsal(filteredEpisodes),
    [filteredEpisodes]
  );

  // Build quick lookup from (ep, sceneId, elementIdx) -> flattened index
  const elementStepIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    let idx = 0;
    for (const ep of filteredEpisodes) {
      for (const sc of ep.scenes) {
        for (let elIdx = 0; elIdx < sc.elements.length; elIdx++) {
          map.set(`${ep.number}:${sc.id}:${elIdx}`, idx);
          idx += 1;
        }
      }
    }
    return map;
  }, [filteredEpisodes]);

  const stopRehearsalPlayback = () => {
    setIsPlaying(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore speech synthesis cleanup error
      }
    }
  };

  useEffect(() => {
    setActiveStepIdx(0);
    stopRehearsalPlayback();
  }, [selectedEp, searchQuery]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Rehearsal driver effect
  useEffect(() => {
    if (!rehearsalOpen || !isPlaying || rehearsalSteps.length === 0) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      return;
    }

    if (activeStepIdx >= rehearsalSteps.length) {
      stopRehearsalPlayback();
      return;
    }

    const step = rehearsalSteps[activeStepIdx];
    const elKey = `step-${activeStepIdx}`;
    const node = stepRefs.current[elKey];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const advanceNext = () => {
      setActiveStepIdx((prev) => {
        if (prev + 1 >= rehearsalSteps.length) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    };

    const mine = isActorCue(step, highlightChar);

    if (mine) {
      // Never speak the actor's own line: pause so the actor reads out loud
      if (actorWaitMode === 0) {
        // Manual mode: stay paused at this step until actor presses Next
        return;
      }
      const pauseMs = computeRehearsalPauseMs(step.text, actorWaitMode);
      timerRef.current = setTimeout(advanceNext, pauseMs);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }

    // Skip narration/action lines rapidly if readNarrations is disabled
    if (!readNarrations && step.type === 'action') {
      timerRef.current = setTimeout(advanceNext, 700);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }

    const canSpeak =
      voiceEnabled &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';

    if (canSpeak) {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        timerRef.current = setTimeout(advanceNext, 450);
      };

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(getSpeakableLine(step));
        utterance.lang = 'pt-BR';
        utterance.rate = speechRate;
        utterance.onend = done;
        utterance.onerror = done;

        const voices = window.speechSynthesis.getVoices();
        const ptVoice = voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
        if (ptVoice) utterance.voice = ptVoice;

        // Safety fallback timeout if browser TTS hangs
        const maxFallbackMs = Math.max(4500, Math.min(26000, step.text.length * 95));
        timerRef.current = setTimeout(done, maxFallbackMs);
        window.speechSynthesis.speak(utterance);
      } catch {
        timerRef.current = setTimeout(advanceNext, computeRehearsalPauseMs(step.text, 2));
      }

      return () => {
        settled = true;
        if (timerRef.current) clearTimeout(timerRef.current);
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      };
    }

    // Visual-only teleprompter auto-advance when voice is muted
    const visualDelayMs = computeRehearsalPauseMs(step.text, 2);
    timerRef.current = setTimeout(advanceNext, visualDelayMs);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [rehearsalOpen, isPlaying, activeStepIdx, rehearsalSteps, highlightChar, voiceEnabled, speechRate, actorWaitMode, readNarrations]);

  const jumpToStep = (idx: number) => {
    const safe = Math.max(0, Math.min(rehearsalSteps.length - 1, idx));
    setActiveStepIdx(safe);
    const node = stepRefs.current[`step-${safe}`];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const toggleEpisodeRead = (epNumber: number) => {
    setReadEpisodes((prev) => {
      const next = prev.includes(epNumber)
        ? prev.filter((n) => n !== epNumber)
        : [...prev, epNumber];
      try {
        localStorage.setItem(READ_EPISODES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const textSizeClass =
    fontScale === 'P'
      ? 'text-xs sm:text-sm'
      : fontScale === 'G'
      ? 'text-base sm:text-lg'
      : 'text-sm sm:text-base';

  const currentStep = rehearsalSteps[activeStepIdx];
  const currentStepIsMine = currentStep ? isActorCue(currentStep, highlightChar) : false;

  const renderElement = (epNumber: number, sceneId: string, el: ScriptElement, idx: number) => {
    const highlighted = matchesCharacterHighlight(el.character, el.text, highlightChar);
    const flatIdx = elementStepIndexMap.get(`${epNumber}:${sceneId}:${idx}`) ?? -1;
    const isCurrentRehearsalStep = rehearsalOpen && flatIdx === activeStepIdx;
    const refCb = (node: HTMLElement | null) => {
      if (flatIdx >= 0) stepRefs.current[`step-${flatIdx}`] = node;
    };

    const interactiveClass = rehearsalOpen
      ? 'cursor-pointer hover:border-cinema-gold/45 transition-all'
      : '';
    const activeRingClass = isCurrentRehearsalStep
      ? 'ring-2 ring-cinema-gold bg-cinema-gold/15'
      : '';

    if (el.type === 'transition') {
      return (
        <p
          key={idx}
          ref={refCb}
          onClick={() => rehearsalOpen && flatIdx >= 0 && jumpToStep(flatIdx)}
          className={`text-right text-xs font-mono font-bold uppercase tracking-widest text-white/55 pt-2 px-2 rounded-lg ${interactiveClass} ${activeRingClass}`}
        >
          {el.text}
        </p>
      );
    }

    if (el.type === 'insert') {
      return (
        <div
          key={idx}
          ref={refCb}
          onClick={() => rehearsalOpen && flatIdx >= 0 && jumpToStep(flatIdx)}
          className={`rounded-xl border p-4 font-mono text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${interactiveClass} ${activeRingClass} ${
            highlighted
              ? 'bg-emerald-950/35 border-emerald-400/60 text-emerald-100'
              : 'bg-blue-950/25 border-blue-500/35 text-blue-100'
          }`}
        >
          {el.text}
        </div>
      );
    }

    if (el.type === 'dialogue') {
      return (
        <div
          key={idx}
          ref={refCb}
          onClick={() => rehearsalOpen && flatIdx >= 0 && jumpToStep(flatIdx)}
          className={`max-w-xl mx-auto rounded-xl px-4 py-3 border transition-colors ${interactiveClass} ${activeRingClass} ${
            highlighted
              ? 'bg-amber-950/35 border-cinema-gold/70 shadow-sm'
              : 'bg-white/[0.03] border-white/10'
          }`}
        >
          <div className="text-center font-bold uppercase tracking-widest text-xs text-cinema-gold flex items-center justify-center gap-2">
            <span>{el.character}</span>
            {isCurrentRehearsalStep && highlighted && (
              <span className="text-[10px] font-mono text-emerald-300">· SUA VEZ</span>
            )}
          </div>
          {el.parenthetical && (
            <div className="text-center italic text-xs text-white/60 mt-0.5">
              {el.parenthetical}
            </div>
          )}
          <p className={`${textSizeClass} text-white/95 text-center leading-relaxed mt-1.5`}>
            {el.text}
          </p>
        </div>
      );
    }

    return (
      <p
        key={idx}
        ref={refCb}
        onClick={() => rehearsalOpen && flatIdx >= 0 && jumpToStep(flatIdx)}
        className={`${textSizeClass} text-white/80 leading-relaxed px-2 py-1 rounded-lg ${interactiveClass} ${activeRingClass}`}
      >
        {el.text}
      </p>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Read progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold uppercase tracking-widest ${accentClass}`}>
            Roteiro Completo · Leitura de Elenco
          </h2>
          <p className="text-xs text-white/60 mt-1">
            20 Episódios Integrais · Novela Vertical Fora De Quadro · Por Kayoo Infinity&apos;s
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (rehearsalOpen) {
                stopRehearsalPlayback();
                setRehearsalOpen(false);
              } else {
                setRehearsalOpen(true);
              }
            }}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 border transition-colors ${
              rehearsalOpen
                ? 'bg-cinema-gold text-accent-fg border-cinema-gold'
                : 'bg-[#0e0e0e] border-cinema-gold/45 text-cinema-gold hover:bg-cinema-gold/15'
            }`}
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>{rehearsalOpen ? 'Fechar Ensaio' : 'Ensaio & Teleprompter'}</span>
          </button>

          <div className="bg-[#0e0e0e] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-white/80">
            Lidos: <strong>{readEpisodes.length}/20</strong>
          </div>

          <div
            className="flex items-center bg-[#0e0e0e] border border-white/15 rounded-lg p-1"
            role="group"
            aria-label="Tamanho da fonte do roteiro"
          >
            {(['P', 'M', 'G'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontScale(sz)}
                className={`min-h-[36px] min-w-[36px] rounded-md text-xs font-bold transition-colors ${
                  fontScale === sz
                    ? 'bg-cinema-gold text-accent-fg'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Voice Rehearsal & Teleprompter Bar */}
      {rehearsalOpen && (
        <section className="sticky top-[74px] z-30 bg-[#0b0b0f]/95 backdrop-blur-md border border-cinema-gold/45 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider">
                <span className="text-cinema-gold font-bold">
                  Modo Ensaio · Etapa {rehearsalSteps.length > 0 ? activeStepIdx + 1 : 0}/{rehearsalSteps.length}
                </span>
                {currentStep && (
                  <>
                    <span className="text-white/35">·</span>
                    <span className="text-white/65 truncate max-w-[260px]">
                      EP {String(currentStep.episodeNumber).padStart(2, '0')}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-white">
                {currentStepIsMine
                  ? `Sua fala (${highlightChar}) — fale em voz alta${actorWaitMode === 0 ? ' e clique Avançar' : ''}`
                  : currentStep?.type === 'dialogue'
                  ? `Bate-bola falando: ${currentStep.character}`
                  : 'Lendo rubrica / tela de cena · clique em qualquer bloco abaixo para pular'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => jumpToStep(activeStepIdx - 1)}
                disabled={activeStepIdx <= 0}
                aria-label="Fala anterior"
                className="min-h-[42px] min-w-[42px] bg-white/10 hover:bg-white/20 disabled:opacity-40 rounded-lg flex items-center justify-center text-white"
              >
                <SkipBack className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                disabled={rehearsalSteps.length === 0}
                className="min-h-[42px] px-4 bg-cinema-gold hover:opacity-90 disabled:opacity-40 text-accent-fg font-bold uppercase tracking-wider text-xs rounded-lg flex items-center gap-2"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{activeStepIdx > 0 ? 'Continuar' : 'Iniciar Ensaio'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => jumpToStep(activeStepIdx + 1)}
                disabled={activeStepIdx >= rehearsalSteps.length - 1}
                aria-label="Próxima fala"
                className="min-h-[42px] min-w-[42px] bg-white/10 hover:bg-white/20 disabled:opacity-40 rounded-lg flex items-center justify-center text-white"
              >
                <SkipForward className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  stopRehearsalPlayback();
                  setActiveStepIdx(0);
                }}
                aria-label="Reiniciar ensaio"
                className="min-h-[42px] min-w-[42px] bg-red-950/50 hover:bg-red-900/60 border border-red-500/35 rounded-lg flex items-center justify-center text-red-200"
              >
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => setVoiceEnabled((prev) => !prev)}
              className={`min-h-[40px] px-3 rounded-lg border flex items-center justify-center gap-2 font-bold uppercase tracking-wider ${
                voiceEnabled
                  ? 'bg-emerald-950/35 border-emerald-500/45 text-emerald-200'
                  : 'bg-black border-white/15 text-white/60'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{voiceEnabled ? 'Voz Deixas: Ativa' : 'Voz: Muda'}</span>
            </button>

            <label className="min-h-[40px] px-3 bg-black border border-white/15 rounded-lg flex items-center justify-between gap-2 text-white/80">
              <span className="uppercase tracking-wider text-[11px]">Velocidade:</span>
              <select
                aria-label="Velocidade da fala"
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="bg-transparent text-cinema-gold font-bold outline-none"
              >
                <option value={0.9} className="bg-black text-white">0.9x Lento</option>
                <option value={1.05} className="bg-black text-white">1.05x Normal</option>
                <option value={1.2} className="bg-black text-white">1.2x Ágil</option>
                <option value={1.35} className="bg-black text-white">1.35x Rápido</option>
              </select>
            </label>

            <label className="min-h-[40px] px-3 bg-black border border-white/15 rounded-lg flex items-center justify-between gap-2 text-white/80">
              <span className="uppercase tracking-wider text-[11px]">Sua Fala:</span>
              <select
                aria-label="Tempo de pausa na sua fala"
                value={actorWaitMode}
                onChange={(e) => setActorWaitMode(Number(e.target.value))}
                className="bg-transparent text-cinema-gold font-bold outline-none"
              >
                <option value={3} className="bg-black text-white">Auto (min 3s)</option>
                <option value={5} className="bg-black text-white">Auto (min 5s)</option>
                <option value={8} className="bg-black text-white">Auto (min 8s)</option>
                <option value={0} className="bg-black text-white">Pausar (Manual)</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setReadNarrations((prev) => !prev)}
              className={`min-h-[40px] px-3 rounded-lg border font-bold uppercase tracking-wider ${
                readNarrations
                  ? 'bg-white/10 border-white/25 text-white'
                  : 'bg-black border-white/10 text-white/55'
              }`}
            >
              {readNarrations ? 'Lendo Rubricas' : 'Só Diálogos'}
            </button>
          </div>
        </section>
      )}

      {/* Search + Character Highlight Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#0d0d0d] border border-white/10 rounded-xl p-4">
        <div className="md:col-span-6 relative">
          <Search
            className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Buscar falas, cenas ou objetos no roteiro"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar falas, cenas, caneca, repetidor..."
            className="w-full min-h-[44px] bg-black border border-white/15 rounded-lg pl-10 pr-9 text-sm text-white placeholder:text-white/40 focus:border-cinema-gold outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-white/50 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="md:col-span-6 flex items-center gap-2.5">
          <UserCheck className="w-4 h-4 text-cinema-gold shrink-0" aria-hidden="true" />
          <select
            aria-label="Destacar falas de personagem"
            value={highlightChar}
            onChange={(e) => setHighlightChar(e.target.value)}
            className="flex-1 min-h-[44px] bg-black border border-white/15 rounded-lg px-3 text-xs sm:text-sm text-white focus:border-cinema-gold outline-none"
          >
            {SCRIPT_CHARACTER_FILTERS.map((char) => (
              <option key={char} value={char}>
                {char === 'NONE'
                  ? 'Seu Personagem / Destaque: Nenhum'
                  : `Personagem: ${char}`}
              </option>
            ))}
          </select>
          {highlightChar !== 'NONE' && (
            <span className="text-xs font-mono tabular-nums bg-cinema-gold/15 border border-cinema-gold/40 text-cinema-gold px-2.5 py-2 rounded-lg shrink-0">
              {cueCount} {cueCount === 1 ? 'deixa' : 'deixas'}
            </span>
          )}
        </div>
      </div>

      {/* Episode Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 touch-pan-x">
        <button
          type="button"
          onClick={() => setSelectedEp('ALL')}
          className={`min-h-[42px] px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0 transition-colors ${
            selectedEp === 'ALL'
              ? 'bg-cinema-gold text-accent-fg'
              : 'bg-[#0e0e0e] border border-white/10 text-white/70 hover:text-white'
          }`}
        >
          Todos (20 Eps)
        </button>
        {FULL_SCRIPT_EPISODES.map((ep) => {
          const isRead = readEpisodes.includes(ep.number);
          const isActive = selectedEp === ep.number;
          return (
            <button
              key={ep.number}
              type="button"
              onClick={() => setSelectedEp(ep.number)}
              className={`min-h-[42px] px-3 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0 flex items-center gap-1.5 transition-colors tabular-nums ${
                isActive
                  ? 'bg-cinema-gold text-accent-fg'
                  : isRead
                  ? 'bg-emerald-950/35 border border-emerald-500/40 text-emerald-300'
                  : 'bg-[#0e0e0e] border border-white/10 text-white/70 hover:text-white'
              }`}
            >
              <span>{ep.label}</span>
              {isRead && !isActive && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {/* Screenplay Content */}
      {filteredEpisodes.length === 0 ? (
        <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-white/35 mx-auto" aria-hidden="true" />
          <p className="text-sm text-white/70">
            Nenhum trecho encontrado para &ldquo;{searchQuery}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredEpisodes.map((ep) => {
            const isRead = readEpisodes.includes(ep.number);
            return (
              <article
                key={ep.number}
                className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-5 sm:p-7 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-cinema-gold">
                      Episódio {String(ep.number).padStart(2, '0')}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">{ep.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleEpisodeRead(ep.number)}
                    className={`min-h-[42px] px-4 rounded-xl text-xs font-bold uppercase tracking-wider border flex items-center gap-2 transition-colors ${
                      isRead
                        ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300'
                        : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>{isRead ? 'Episódio Lido' : 'Marcar como Lido'}</span>
                  </button>
                </div>

                <div className="space-y-8">
                  {ep.scenes.map((scene) => (
                    <section key={scene.id} className="space-y-4">
                      <h4 className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-cinema-gold bg-white/[0.04] border border-white/10 px-4 py-2.5 rounded-lg">
                        {scene.heading}
                      </h4>
                      <div className="space-y-4">
                        {scene.elements.map((el, elIdx) =>
                          renderElement(ep.number, scene.id, el, elIdx)
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Episode Pagination Footer when single episode selected */}
      {typeof selectedEp === 'number' && (
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={selectedEp <= 1}
            onClick={() => setSelectedEp((prev) => (typeof prev === 'number' && prev > 1 ? prev - 1 : 1))}
            className="min-h-[44px] px-4 bg-[#0e0e0e] border border-white/15 rounded-xl text-xs font-bold uppercase tracking-wider text-white disabled:opacity-40 flex items-center gap-2 hover:bg-white/10"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Episódio Anterior</span>
          </button>
          <button
            type="button"
            disabled={selectedEp >= 20}
            onClick={() => setSelectedEp((prev) => (typeof prev === 'number' && prev < 20 ? prev + 1 : 20))}
            className="min-h-[44px] px-4 bg-cinema-gold text-accent-fg rounded-xl text-xs font-bold uppercase tracking-wider disabled:opacity-40 flex items-center gap-2 hover:opacity-90"
          >
            <span>Próximo Episódio</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
