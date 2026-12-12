import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Bell, BellOff, Clock, UtensilsCrossed } from 'lucide-react';
import { computeDiariaSnapshot } from '../utils/productionExtrasLogic';
import { playSetSfxCue } from '../utils/setAudioCues';
import { useToast } from './ToastProvider';

type SimulationPreset =
  | 'live'
  | 'sexta_jantar'
  | 'sexta_noite'
  | 'sabado_pre_climax'
  | 'domingo_inserts'
  | 'segunda_monologos';

const ALARM_STORAGE_KEY = 'fdq-diaria-alarm-enabled-v1';

function buildSimulatedDate(preset: SimulationPreset, tickSeconds: number): Date {
  const sec = tickSeconds % 60;
  if (preset === 'sexta_jantar') return new Date(2026, 11, 11, 20, 48, sec);
  if (preset === 'sexta_noite') return new Date(2026, 11, 11, 21, 35, sec);
  if (preset === 'sabado_pre_climax') return new Date(2026, 11, 12, 20, 50, sec);
  if (preset === 'domingo_inserts') return new Date(2026, 11, 13, 21, 15, sec);
  if (preset === 'segunda_monologos') return new Date(2026, 11, 14, 11, 50, sec);
  return new Date();
}

export function SetDiariaTimer({ compact = false }: { compact?: boolean }) {
  const { showToast } = useToast();
  const [preset, setPreset] = useState<SimulationPreset>('live');
  const [tick, setTick] = useState(0);
  const [alarmEnabled, setAlarmEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ALARM_STORAGE_KEY) !== 'false';
    } catch {
      return true;
    }
  });
  const lastAlertKeyRef = useRef<string>('');

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const referenceDate = useMemo(
    () => (preset === 'live' ? new Date() : buildSimulatedDate(preset, tick)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [preset, tick]
  );

  const snapshot = useMemo(() => computeDiariaSnapshot(referenceDate), [referenceDate]);

  useEffect(() => {
    if (!alarmEnabled || !snapshot.inShootWindow || !snapshot.alertSoon) return;
    const key = `${snapshot.dayId}:${snapshot.nextTransitionLabel}`;
    if (lastAlertKeyRef.current === key) return;
    lastAlertKeyRef.current = key;
    playSetSfxCue('slate_beep');
    showToast(
      `Alerta 15 min: ${snapshot.nextTransitionLabel} (${snapshot.nextTransitionCountdown})`,
      'info'
    );
  }, [alarmEnabled, snapshot, showToast]);

  const toggleAlarm = () => {
    const next = !alarmEnabled;
    setAlarmEnabled(next);
    try {
      localStorage.setItem(ALARM_STORAGE_KEY, String(next));
    } catch {
      // ignore
    }
    if (next) {
      playSetSfxCue('slate_beep');
      showToast('Alarme sonoro de transição (15 min antes) ativado.', 'success');
    } else {
      showToast('Alarme sonoro silenciado.', 'info');
    }
  };

  return (
    <section
      aria-label="Cronômetro de diária 72 horas e alerta de refeições"
      className={`rounded-xl border transition-colors ${
        snapshot.alertSoon && snapshot.inShootWindow
          ? 'bg-amber-950/30 border-amber-500/50'
          : 'bg-[#0b0b0e] border-white/12'
      } ${compact ? 'p-3.5 sm:p-4 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <Clock className="w-4 h-4 text-cinema-gold shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-cinema-gold">
                {snapshot.dayLabel}
              </span>
              <span className="text-white/35">·</span>
              <span className="font-mono tabular-nums text-white/70">
                {snapshot.currentBlockRange}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-white truncate">
              {snapshot.currentBlockTitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Modo de horário do cronômetro de diária"
            value={preset}
            onChange={(e) => setPreset(e.target.value as SimulationPreset)}
            className="min-h-[38px] bg-black border border-white/15 rounded-lg px-2.5 text-[11px] text-white/85 outline-none focus:border-cinema-gold"
          >
            <option value="live">Horário Real (Agora)</option>
            <option value="sexta_jantar">Simular Sex 20:48 (Pré-Set 1)</option>
            <option value="sexta_noite">Simular Sex 21:35 (Set 1)</option>
            <option value="sabado_pre_climax">Simular Sáb 20:50 (10m Clímax Ep 20)</option>
            <option value="domingo_inserts">Simular Dom 21:15 (Set 9 Inserts)</option>
            <option value="segunda_monologos">Simular Seg 11:50 (Monólogos)</option>
          </select>

          <button
            type="button"
            onClick={toggleAlarm}
            aria-pressed={alarmEnabled}
            className={`min-h-[38px] px-3 rounded-lg border text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              alarmEnabled
                ? 'bg-cinema-gold/15 border-cinema-gold/45 text-cinema-gold'
                : 'bg-black border-white/15 text-white/55 hover:text-white'
            }`}
          >
            {alarmEnabled ? (
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Alarme 15m</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
        <div className="bg-black/55 border border-white/10 rounded-lg p-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-white/50 block">
              Próxima Transição
            </span>
            <span className="font-semibold text-white truncate block">
              {snapshot.nextTransitionLabel}
            </span>
          </div>
          <span className="font-mono font-bold text-sm text-cinema-gold tabular-nums shrink-0">
            {snapshot.nextTransitionCountdown}
          </span>
        </div>

        <div className="bg-black/55 border border-white/10 rounded-lg p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <UtensilsCrossed className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-white/50 block">
                Chamada de Platô
              </span>
              <span className="font-semibold text-white truncate block">
                {snapshot.nextMealLabel}
              </span>
            </div>
          </div>
          <span className="font-mono font-bold text-sm text-emerald-300 tabular-nums shrink-0">
            {snapshot.nextMealCountdown}
          </span>
        </div>

        <div className="bg-black/55 border border-white/10 rounded-lg p-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-amber-300/85 block">
              Alerta de Continuidade
            </span>
            <p className="text-[11px] text-white/80 leading-snug">
              {snapshot.luaContinuityAlert}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
