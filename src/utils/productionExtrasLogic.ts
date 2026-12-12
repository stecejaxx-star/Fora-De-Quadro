import type { ScriptElementType, ScriptEpisode } from '../fullScriptData';
import type { KitchenMealItem } from '../kitchenData';
import { matchesCharacterHighlight } from './tabLogic';

export interface ScheduleBlock {
  horario: string;
  setLocal: string;
  cenasOuAtividade: string;
  elencoNecessario: string;
  isMealOrRest?: boolean;
}

export interface ScheduleDay {
  id: 'sexta' | 'sabado' | 'domingo' | 'segunda';
  title: string;
  hours: string;
  subtitle: string;
  blocks: ScheduleBlock[];
}

export interface CallSheetRow {
  dia: string;
  presencial: string;
  remotoOuTela: string;
}

export interface ContinuitySceneRow {
  id: string;
  dayGroup: 'sexta' | 'sabado' | 'domingo_segunda';
  cenaLocal: string;
  elencoFigurino: string;
  aderecosNotas: string;
}

// ---------------------------------------------------------------------------
// 1. Camera Logger (Boletim de Câmera)
// ---------------------------------------------------------------------------

export type TakeRating = 'BOM' | 'RESERVA' | 'PICKUP' | 'DESCARTAR';

export interface CameraLogEntry {
  id: string;
  sceneNumber: string;
  episode: string;
  takeNumber: number;
  rating: TakeRating;
  sdCard: string;
  lens: string;
  audioTrack: string;
  notes: string;
  authorId: string;
  authorName: string;
  createdAtMs: number;
}

export interface CameraLogStats {
  total: number;
  bom: number;
  reserva: number;
  pickup: number;
  descartar: number;
}

export function computeCameraLogStats(logs: CameraLogEntry[]): CameraLogStats {
  const stats: CameraLogStats = {
    total: logs.length,
    bom: 0,
    reserva: 0,
    pickup: 0,
    descartar: 0,
  };
  for (const log of logs) {
    if (log.rating === 'BOM') stats.bom += 1;
    else if (log.rating === 'RESERVA') stats.reserva += 1;
    else if (log.rating === 'PICKUP') stats.pickup += 1;
    else if (log.rating === 'DESCARTAR') stats.descartar += 1;
  }
  return stats;
}

export function filterCameraLogs(
  logs: CameraLogEntry[],
  opts: {
    rating?: TakeRating | 'ALL';
    episode?: string;
    sdCard?: string;
    query?: string;
  }
): CameraLogEntry[] {
  const normalizedQuery = (opts.query || '').trim().toLowerCase();
  const normalizedCard = (opts.sdCard || '').trim().toLowerCase();
  return [...logs]
    .filter((entry) => {
      if (opts.rating && opts.rating !== 'ALL' && entry.rating !== opts.rating) {
        return false;
      }
      if (opts.episode && opts.episode !== 'ALL' && entry.episode !== opts.episode) {
        return false;
      }
      if (normalizedCard && normalizedCard !== 'all' && entry.sdCard.toLowerCase() !== normalizedCard) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = `${entry.episode} ${entry.sceneNumber} T${entry.takeNumber} ${entry.sdCard} ${entry.lens} ${entry.audioTrack} ${entry.notes} ${entry.authorName}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export function escapeCsvField(value: string | number | undefined | null): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportCameraLogsToCsv(logs: CameraLogEntry[]): string {
  const header = [
    'Episodio',
    'Cena',
    'Take',
    'Classificacao',
    'Cartao_SD',
    'Lente',
    'Canal_Audio',
    'Notas',
    'Operador',
    'Data_Hora',
  ].join(',');

  const sorted = [...logs].sort((a, b) => a.createdAtMs - b.createdAtMs);
  const rows = sorted.map((log) => {
    const formattedDate = new Date(log.createdAtMs || Date.now()).toLocaleString('pt-BR', {
      hour12: false,
    });
    return [
      escapeCsvField(log.episode),
      escapeCsvField(log.sceneNumber),
      escapeCsvField(String(log.takeNumber).padStart(2, '0')),
      escapeCsvField(log.rating),
      escapeCsvField(log.sdCard),
      escapeCsvField(log.lens),
      escapeCsvField(log.audioTrack),
      escapeCsvField(log.notes),
      escapeCsvField(log.authorName),
      escapeCsvField(formattedDate),
    ].join(',');
  });

  return [header, ...rows].join('\r\n');
}

// ---------------------------------------------------------------------------
// 2. Set Diária Timer & Alerts (72h Chácara)
// ---------------------------------------------------------------------------

export type ShootDayId = 'sexta' | 'sabado' | 'domingo' | 'segunda' | 'pre_shoot';

interface ScheduleSlot {
  startMin: number;
  endMin: number;
  title: string;
  isMeal?: boolean;
  luaAlert: string;
}

const DAILY_SLOTS: Record<'sexta' | 'sabado' | 'domingo' | 'segunda', ScheduleSlot[]> = {
  sexta: [
    {
      startMin: 18 * 60,
      endMin: 19 * 60 + 30,
      title: 'Chegada, Alojamento & Briefing',
      luaAlert: 'Lua Fase 1 (Look live) e conferência da caneca lascada na Sala.',
    },
    {
      startMin: 19 * 60 + 30,
      endMin: 20 * 60,
      title: 'Montagem Prática de Luz (Sets Internos)',
      luaAlert: 'Conferir luminária de canto, cortina esquerda e ring light.',
    },
    {
      startMin: 20 * 60,
      endMin: 21 * 60,
      title: 'Jantar de Boas-Vindas (Área Gourmet)',
      isMeal: true,
      luaAlert: 'Troca rápida para figurino de abertura (Ep 01) às 20:50.',
    },
    {
      startMin: 21 * 60,
      endMin: 24 * 60,
      title: 'Set 1 · Noturnas Apê de Lua (Eps 01, 03, 05, 11, 12, 16)',
      luaAlert: 'Atenção máxima à troca Fase 1 (Ep 01/05) -> Fase 2 (Ep 11/12) -> Fase 3 (Ep 16).',
    },
  ],
  sabado: [
    {
      startMin: 7 * 60 + 30,
      endMin: 8 * 60 + 15,
      title: 'Café da Manhã (Área Gourmet)',
      isMeal: true,
      luaAlert: 'Preparar Lua Fase 1 (olheiras leves) e vaso de cerâmica do Ep 02.',
    },
    {
      startMin: 8 * 60 + 15,
      endMin: 12 * 60 + 30,
      title: 'Set 2 · Interiores Sala & Banheiro',
      luaAlert: 'Caneca NOVA (sem lasca) no Ep 02.3; roupão no banheiro (Ep 17.2).',
    },
    {
      startMin: 12 * 60 + 30,
      endMin: 13 * 60 + 30,
      title: 'Almoço (Área Gourmet)',
      isMeal: true,
      luaAlert: 'Preparar guia de cachorro (Vizinho 1) e pacote pardo (Set 3).',
    },
    {
      startMin: 13 * 60 + 30,
      endMin: 16 * 60 + 30,
      title: 'Set 3 · Hall, Corredor & Portaria',
      luaAlert: 'Cenas fora de ordem: checar continuidade Fase 1 (Ep 02/04) vs Fase 2 (Ep 07/09/12).',
    },
    {
      startMin: 16 * 60 + 30,
      endMin: 17 * 60,
      title: 'Café da Tarde (Pausa Técnica)',
      isMeal: true,
      luaAlert: 'Liberar Set 4 (Cafeteria / Reunião) e microfone de lapela.',
    },
    {
      startMin: 17 * 60,
      endMin: 20 * 60,
      title: 'Set 4 · Cafeteria & Sala de Reunião',
      luaAlert: 'Lua com corretivo pesado (Ep 03) e casaco do Marcelo com bolso interno.',
    },
    {
      startMin: 20 * 60,
      endMin: 21 * 60,
      title: 'Jantar (Pré-Clímax)',
      isMeal: true,
      luaAlert: 'Troca para Look Poder + Batom Vermelho (Lua Fase 3) e 2 Policiais prontos.',
    },
    {
      startMin: 21 * 60,
      endMin: 23 * 60,
      title: 'Set 5 · Clímax Final Ep 20 (Ao Vivo & Polícia)',
      luaAlert: 'Repetidor Wi-Fi no bolso de Marcelo + Módulo Insert SINAL VERDE armado.',
    },
  ],
  domingo: [
    {
      startMin: 7 * 60 + 30,
      endMin: 8 * 60 + 15,
      title: 'Café da Manhã (Área Gourmet)',
      isMeal: true,
      luaAlert: 'Luz natural: Arthur & Camila de linho claro na Varanda Gourmet.',
    },
    {
      startMin: 8 * 60 + 15,
      endMin: 12 * 60 + 30,
      title: 'Set 6 · Varanda Gourmet, Estúdio Mídia & Apê (Ep 19)',
      luaAlert: 'Lua Fase 1 no Ep 04 (Varanda) e Fase 3 no Ep 19.2 (pasta jurídica).',
    },
    {
      startMin: 12 * 60 + 30,
      endMin: 13 * 60 + 30,
      title: 'Almoço (Área Gourmet)',
      isMeal: true,
      luaAlert: 'Preparar iluminação de sombra na fachada/garagem para Set 7.',
    },
    {
      startMin: 13 * 60 + 30,
      endMin: 16 * 60 + 30,
      title: 'Set 7 · Calçada & Garagem (Ep 14.2)',
      luaAlert: 'Rafael e Bruno em primeiro plano; Marcelo observando ao fundo.',
    },
    {
      startMin: 16 * 60 + 30,
      endMin: 17 * 60,
      title: 'Café da Tarde (Pausa Técnica)',
      isMeal: true,
      luaAlert: 'Convocar núcleo digital completo nos jardins/fundos neutros.',
    },
    {
      startMin: 17 * 60,
      endMin: 20 * 60,
      title: 'Set 8 · Núcleo Mídia, Reacts & Telas',
      luaAlert: 'Bianca, Clara, Hater, Fã, Léo, Dra. Beatriz, Caio e Moderador em lote.',
    },
    {
      startMin: 20 * 60,
      endMin: 21 * 60,
      title: 'Jantar (Área Gourmet)',
      isMeal: true,
      luaAlert: 'Organizar Mala de Arte completa para bancada do Set 9.',
    },
    {
      startMin: 21 * 60,
      endMin: 22 * 60,
      title: 'Set 9 · Inserts, Planos Detalhe & Wild Tracks',
      luaAlert: 'Checklist de 31 inserts; encerramento rigoroso às 22:00 para descanso.',
    },
  ],
  segunda: [
    {
      startMin: 7 * 60 + 30,
      endMin: 8 * 60 + 15,
      title: 'Café da Manhã (19 Atores)',
      isMeal: true,
      luaAlert: 'Todos os 19 atores com figurino principal para monólogos.',
    },
    {
      startMin: 8 * 60 + 15,
      endMin: 12 * 60 + 30,
      title: 'Monólogos Individuais (Portfólio 19 Atores)',
      luaAlert: 'Captação em ordem nos sets iluminados com áudio limpo.',
    },
    {
      startMin: 12 * 60 + 30,
      endMin: 13 * 60 + 30,
      title: 'Almoço de Encerramento',
      isMeal: true,
      luaAlert: 'Retoque de visagismo para ensaio fotográfico na piscina e gramado.',
    },
    {
      startMin: 13 * 60 + 30,
      endMin: 16 * 60,
      title: 'Ensaio Fotográfico (3 Fotos / Ator)',
      luaAlert: 'Deck da piscina (60 mil L), gramado e varanda gourmet.',
    },
    {
      startMin: 16 * 60,
      endMin: 16 * 60 + 30,
      title: 'Pickups Rápidos & Conferência Final',
      luaAlert: 'Conferir pendências no Boletim de Câmera antes do café.',
    },
    {
      startMin: 16 * 60 + 30,
      endMin: 17 * 60,
      title: 'Café da Tarde & Despedida',
      isMeal: true,
      luaAlert: 'Check final da Mala de Arte (Kits 1–8).',
    },
    {
      startMin: 17 * 60,
      endMin: 18 * 60,
      title: 'Desmontagem & Checkout Oficial (18h)',
      luaAlert: 'Backup duplo de cartões SD e fechamento da chácara.',
    },
  ],
};

export interface DiariaSnapshot {
  inShootWindow: boolean;
  dayId: ShootDayId;
  dayLabel: string;
  currentBlockTitle: string;
  currentBlockRange: string;
  isMealNow: boolean;
  nextTransitionLabel: string;
  nextTransitionCountdown: string;
  minutesToNextTransition: number;
  nextMealLabel: string;
  nextMealCountdown: string;
  minutesToNextMeal: number;
  alertSoon: boolean;
  luaContinuityAlert: string;
}

export function formatCountdownHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatHHMM(minutesFromMidnight: number): string {
  const clamped = ((minutesFromMidnight % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function computeDiariaSnapshot(nowDate: Date): DiariaSnapshot {
  const dow = nowDate.getDay(); // 0=Dom, 1=Seg, 5=Sex, 6=Sab
  const nowSecs =
    nowDate.getHours() * 3600 + nowDate.getMinutes() * 60 + nowDate.getSeconds();
  const nowMin = nowSecs / 60;

  let activeDay: 'sexta' | 'sabado' | 'domingo' | 'segunda' | null = null;
  let dayLabel = 'Pré-Diária · Chácara 72h';

  if (dow === 5 && nowMin >= 18 * 60) {
    activeDay = 'sexta';
    dayLabel = 'Sexta-Feira · Noite 1';
  } else if (dow === 6 && nowMin >= 7 * 60 + 30 && nowMin < 23 * 60) {
    activeDay = 'sabado';
    dayLabel = 'Sábado · Diária Principal';
  } else if (dow === 0 && nowMin >= 7 * 60 + 30 && nowMin < 22 * 60) {
    activeDay = 'domingo';
    dayLabel = 'Domingo · Externas & Inserts';
  } else if (dow === 1 && nowMin >= 7 * 60 + 30 && nowMin < 18 * 60) {
    activeDay = 'segunda';
    dayLabel = 'Segunda · Monólogos & Checkout';
  }

  if (!activeDay) {
    // Compute countdown to next Friday 18:00 (or next morning 07:30 if Sat/Sun/Mon before 07:30)
    let secsToNextWindow = 0;
    let nextLabel = 'Abertura Sexta 18:00 (Chácara)';
    if ((dow === 6 || dow === 0 || dow === 1) && nowMin < 7 * 60 + 30) {
      secsToNextWindow = (7 * 60 + 30) * 60 - nowSecs;
      nextLabel = 'Café da Manhã · 07:30';
    } else if (dow === 5 && nowMin < 18 * 60) {
      secsToNextWindow = 18 * 3600 - nowSecs;
      nextLabel = 'Chegada na Chácara · 18:00';
    } else {
      const daysUntilFriday = (5 - dow + 7) % 7 || 7;
      secsToNextWindow = daysUntilFriday * 86400 - nowSecs + 18 * 3600;
    }
    const mins = Math.ceil(secsToNextWindow / 60);
    return {
      inShootWindow: false,
      dayId: 'pre_shoot',
      dayLabel,
      currentBlockTitle: 'Fora da janela ativa de gravação',
      currentBlockRange: 'Sex 18h – Seg 18h (Descanso noturno preservado)',
      isMealNow: false,
      nextTransitionLabel: nextLabel,
      nextTransitionCountdown: formatCountdownHMS(secsToNextWindow),
      minutesToNextTransition: mins,
      nextMealLabel: dow === 5 ? 'Jantar Boas-Vindas (20:00)' : 'Café da Manhã (07:30)',
      nextMealCountdown: formatCountdownHMS(secsToNextWindow),
      minutesToNextMeal: mins,
      alertSoon: mins <= 15,
      luaContinuityAlert:
        'Use o seletor de simulação ao lado para ensaiar os alertas de chamada e refeições antes do set.',
    };
  }

  const slots = DAILY_SLOTS[activeDay];
  const currentIdx = slots.findIndex((s) => nowMin >= s.startMin && nowMin < s.endMin);
  const currentSlot = currentIdx >= 0 ? slots[currentIdx] : slots[slots.length - 1];
  const nextSlot = currentIdx >= 0 && currentIdx + 1 < slots.length ? slots[currentIdx + 1] : null;

  const transitionTargetSecs = (nextSlot ? nextSlot.startMin : currentSlot.endMin) * 60;
  const secsToTransition = Math.max(0, transitionTargetSecs - nowSecs);
  const minsToTransition = Math.ceil(secsToTransition / 60);

  const upcomingMeal = slots.find((s) => s.isMeal && s.startMin * 60 > nowSecs);
  const secsToMeal = upcomingMeal ? upcomingMeal.startMin * 60 - nowSecs : secsToTransition;
  const minsToMeal = Math.ceil(secsToMeal / 60);

  return {
    inShootWindow: true,
    dayId: activeDay,
    dayLabel,
    currentBlockTitle: currentSlot.title,
    currentBlockRange: `${formatHHMM(currentSlot.startMin)} – ${formatHHMM(currentSlot.endMin)}`,
    isMealNow: Boolean(currentSlot.isMeal),
    nextTransitionLabel: nextSlot ? `Próximo: ${nextSlot.title}` : 'Encerramento da Diária',
    nextTransitionCountdown: formatCountdownHMS(secsToTransition),
    minutesToNextTransition: minsToTransition,
    nextMealLabel: currentSlot.isMeal
      ? `Em andamento: ${currentSlot.title}`
      : upcomingMeal
      ? `${upcomingMeal.title} (${formatHHMM(upcomingMeal.startMin)})`
      : 'Última refeição concluída hoje',
    nextMealCountdown: currentSlot.isMeal
      ? formatCountdownHMS(currentSlot.endMin * 60 - nowSecs)
      : formatCountdownHMS(secsToMeal),
    minutesToNextMeal: upcomingMeal ? minsToMeal : 999,
    alertSoon: minsToTransition <= 15 || (upcomingMeal ? minsToMeal <= 15 : false),
    luaContinuityAlert: currentSlot.luaAlert,
  };
}

// ---------------------------------------------------------------------------
// 3. Call Sheet Generator (Ordem do Dia -> WhatsApp & Print)
// ---------------------------------------------------------------------------

export interface GeneratedCallSheet {
  dayId: 'sexta' | 'sabado' | 'domingo' | 'segunda';
  dayTitle: string;
  hours: string;
  subtitle: string;
  presencial: string;
  remotoOuTela: string;
  blocks: ScheduleBlock[];
  meals: KitchenMealItem[];
  continuityItems: ContinuitySceneRow[];
  whatsappText: string;
}

const DAY_MAP: Record<
  'sexta' | 'sabado' | 'domingo' | 'segunda',
  { matrixPrefix: string; kitchenDay: KitchenMealItem['day']; contGroup: ContinuitySceneRow['dayGroup'] }
> = {
  sexta: { matrixPrefix: 'Sexta', kitchenDay: 'Sexta-feira', contGroup: 'sexta' },
  sabado: { matrixPrefix: 'Sábado', kitchenDay: 'Sábado', contGroup: 'sabado' },
  domingo: { matrixPrefix: 'Domingo', kitchenDay: 'Domingo', contGroup: 'domingo_segunda' },
  segunda: { matrixPrefix: 'Segunda', kitchenDay: 'Segunda-feira', contGroup: 'domingo_segunda' },
};

export function buildDailyCallSheet(
  dayId: 'sexta' | 'sabado' | 'domingo' | 'segunda',
  scheduleDays: ScheduleDay[],
  callMatrix: CallSheetRow[],
  continuityRows: ContinuitySceneRow[],
  kitchenMeals: KitchenMealItem[]
): GeneratedCallSheet {
  const day = scheduleDays.find((d) => d.id === dayId) || scheduleDays[0];
  const cfg = DAY_MAP[day.id];
  const matrixRow = callMatrix.find((r) => r.dia.startsWith(cfg.matrixPrefix));
  const meals = kitchenMeals.filter((m) => m.day === cfg.kitchenDay);
  const continuityItems = continuityRows.filter((r) => {
    if (r.dayGroup !== cfg.contGroup) return false;
    if (day.id === 'domingo') return !r.cenaLocal.toLowerCase().includes('segunda');
    if (day.id === 'segunda') return r.cenaLocal.toLowerCase().includes('segunda');
    return true;
  });

  const presencial = matrixRow?.presencial || 'Equipe completa + Elenco convocado';
  const remotoOuTela = matrixRow?.remotoOuTela || 'Consultar direção';

  const lines: string[] = [
    `*ORDEM DO DIA — FORA DE QUADRO (SENTIDO SET)*`,
    `*${day.title}* (${day.hours})`,
    `${day.subtitle}`,
    '',
    `*ELENCO PRESENCIAL NO SET:*`,
    presencial,
    '',
    `*PARTICIPAÇÃO EM TELA / ÁUDIO:*`,
    remotoOuTela,
    '',
    `*CRONOGRAMA DE BLOCOS & SETS:*`,
    ...day.blocks.map(
      (b) => `• *${b.horario}* — ${b.setLocal}: ${b.cenasOuAtividade} (${b.elencoNecessario})`
    ),
    '',
    `*PLATÔ & ALIMENTAÇÃO:*`,
    ...meals.map((m) => `• *${m.time}* · ${m.meal}: ${m.menu}`),
  ];

  if (continuityItems.length > 0) {
    lines.push('', `*ALERTAS DE CONTINUIDADE & ARTE (${continuityItems.length} itens):*`);
    for (const item of continuityItems) {
      lines.push(`• ${item.cenaLocal} — ${item.elencoFigurino} | Props: ${item.aderecosNotas}`);
    }
  }

  lines.push('', `Direção: Kayoo Infinity's | Produção: SENTIDO SET (Chácara 72h)`);

  return {
    dayId: day.id,
    dayTitle: day.title,
    hours: day.hours,
    subtitle: day.subtitle,
    presencial,
    remotoOuTela,
    blocks: day.blocks,
    meals,
    continuityItems,
    whatsappText: lines.join('\n'),
  };
}

// ---------------------------------------------------------------------------
// 4. Teleprompter & Rehearsal Logic
// ---------------------------------------------------------------------------

export interface RehearsalStep {
  index: number;
  episodeNumber: number;
  episodeTitle: string;
  sceneId: string;
  sceneHeading: string;
  type: ScriptElementType;
  character?: string;
  parenthetical?: string;
  text: string;
}

export function flattenEpisodesForRehearsal(episodes: ScriptEpisode[]): RehearsalStep[] {
  const steps: RehearsalStep[] = [];
  for (const ep of episodes) {
    for (const scene of ep.scenes) {
      for (const el of scene.elements) {
        steps.push({
          index: steps.length,
          episodeNumber: ep.number,
          episodeTitle: ep.title,
          sceneId: scene.id,
          sceneHeading: scene.heading,
          type: el.type,
          character: el.character,
          parenthetical: el.parenthetical,
          text: el.text,
        });
      }
    }
  }
  return steps;
}

export function isActorCue(step: RehearsalStep, actorToken: string): boolean {
  if (!actorToken || actorToken === 'NONE') return false;
  return matchesCharacterHighlight(step.character, step.text, actorToken);
}

export function getSpeakableLine(step: RehearsalStep): string {
  if (step.type === 'dialogue' && step.character) {
    return `${step.character}. ${step.text}`;
  }
  if (step.type === 'insert') {
    return `Tela na cena: ${step.text}`;
  }
  return step.text;
}

export function computeRehearsalPauseMs(text: string, minActorDelaySec: number): number {
  const words = text.trim() ? text.trim().split(/\s+/).length : 1;
  const calculated = words * 360 + 1800;
  return Math.max(Math.max(1, minActorDelaySec) * 1000, Math.min(20000, calculated));
}

// ---------------------------------------------------------------------------
// 5. Interactive Fan Dossier (Suspect Polls & Clues)
// ---------------------------------------------------------------------------

export interface DossierSuspect {
  id: string;
  name: string;
  roleHint: string;
}

export interface DossierSuspectTally extends DossierSuspect {
  votes: number;
  percentage: number;
}

export interface DossierClue {
  id: string;
  unlockEpisode: number;
  code: string;
  title: string;
  summary: string;
  evidenceDetail: string;
  sfxCueId?: 'interfone' | 'notificacao_obs' | 'chamada_privada' | 'claquete' | 'sirene';
}

export const DOSSIER_SUSPECTS: DossierSuspect[] = [
  { id: 'marcelo', name: 'Marcelo', roleHint: 'Ex-colega da 8ª série que entende de segurança de rede' },
  { id: 'bruno', name: 'Bruno', roleHint: 'Ex-namorado insistente visto na portaria do prédio' },
  { id: 'caio', name: 'Caio', roleHint: 'Empresário obcecado por métricas e engajamento' },
  { id: 'vizinho_1', name: 'Vizinho 1', roleHint: 'Morador do andar que sempre nota as quedas de Wi-Fi' },
  { id: 'dona_neide', name: 'Dona Neide', roleHint: 'Vizinha que monitora o corredor e vaza áudios' },
  { id: 'rogerio', name: 'Rogério', roleHint: 'Técnico cibernético com acesso ao roteador de Lua' },
];

export const DOSSIER_CLUES: DossierClue[] = [
  {
    id: 'clue_ep01_caneca',
    unlockEpisode: 1,
    code: 'ARQUIVO 01 · CANECA',
    title: 'A Lasca Fora do Enquadramento',
    summary: '@Observador_00 cita exatamente o lado lascado da caneca que estava atrás do eixo 9:16.',
    evidenceDetail:
      'Durante a live inaugural, o ângulo da câmera não cobria o fundo da caneca nem a cortina esquerda. Logo após, o interfone toca e surge uma caixa preta no tapete.',
    sfxCueId: 'interfone',
  },
  {
    id: 'clue_ep02_vaso',
    unlockEpisode: 2,
    code: 'ARQUIVO 02 · CERÂMICA',
    title: 'Caneca Idêntica & Vaso Quebrado',
    summary: 'Um entregador deixa pacote sem remetente com caneca nova; DM cita cacos de porcelanato.',
    evidenceDetail:
      'Lua derrubou o vaso de manhã quando a ring light estava desligada. Horas depois, recebeu DM detalhando a cor da parede e os cacos.',
    sfxCueId: 'notificacao_obs',
  },
  {
    id: 'clue_ep03_eco',
    unlockEpisode: 3,
    code: 'ARQUIVO 03 · ECO & URSO',
    title: 'Chamada Privada & Vídeo do Armário',
    summary: 'Ligação devolve a voz de Lua com atraso macabro seguida de vídeo filmado atrás do urso.',
    evidenceDetail:
      'A câmera captava Lua sentada na cama naquele exato segundo, provando acesso remoto ou dispositivo oculto em tempo real.',
    sfxCueId: 'chamada_privada',
  },
  {
    id: 'clue_ep05_wifi',
    unlockEpisode: 5,
    code: 'ARQUIVO 04 · VARREDURA TI',
    title: 'Microescuta na Caixa & Roteador Clonado',
    summary: 'Rogério encontra microescuta na caixa preta e uma ponte via repetidor portátil de curto alcance.',
    evidenceDetail:
      'O invasor precisa estar fisicamente perto do andar para manter o repetidor ativo — e @Luanáticos_Oficial rastreou servidor da Zona Sul.',
  },
  {
    id: 'clue_ep08_poste',
    unlockEpisode: 8,
    code: 'ARQUIVO 05 · VIGIA DE ÓCULOS',
    title: 'O Observador Perto do Poste',
    summary: 'Bruno vê um rapaz de óculos olhando para a janela de Lua e entrando no prédio ao lado.',
    evidenceDetail:
      'Ao mesmo tempo, @Observador_00 provoca Lua mencionando "quem prestava atenção em você no tempo de colégio".',
  },
  {
    id: 'clue_ep11_pizza',
    unlockEpisode: 11,
    code: 'ARQUIVO 06 · NOTIFICAÇÃO OCULTA',
    title: 'Alerta na Mesa Durante a Pizza',
    summary: 'Enquanto Lua pega taças na cozinha, a tela do visitante acende aviso do @Observador_00.',
    evidenceDetail:
      'Design idêntico ao sistema de mensagens anônimas: "Não esquece de apagar os logs do roteador do corredor".',
    sfxCueId: 'notificacao_obs',
  },
  {
    id: 'clue_ep16_casaco',
    unlockEpisode: 16,
    code: 'ARQUIVO 07 · PROVA FÍSICA',
    title: 'LEDs Piscando no Bolso do Casaco',
    summary: 'Lua registra em super close o número de série do mini repetidor Wi-Fi escondido no casaco.',
    evidenceDetail:
      'Modelo portátil idêntico ao interceptado pelos logs ocultos de Rogério, suficiente para sustentar flagrante policial.',
  },
  {
    id: 'clue_ep20_sinal_verde',
    unlockEpisode: 20,
    code: 'ARQUIVO 08 · DESFECHO AO VIVO',
    title: 'Operação SINAL VERDE na Live',
    summary: 'Com áudio espelhado para o hall e blindagem jurídica assinada, a polícia entra no apartamento.',
    evidenceDetail:
      'O Moderador dispara o comando no notebook ao vivo para mais de 100 mil espectadores enquanto o caso é encerrado.',
    sfxCueId: 'sirene',
  },
];

export function tallySuspectVotes(
  votes: Array<{ suspectId?: string }>,
  suspects: DossierSuspect[] = DOSSIER_SUSPECTS
): { totalVotes: number; results: DossierSuspectTally[] } {
  const counts = new Map<string, number>();
  for (const s of suspects) counts.set(s.id, 0);

  let totalVotes = 0;
  for (const v of votes) {
    if (v.suspectId && counts.has(v.suspectId)) {
      counts.set(v.suspectId, (counts.get(v.suspectId) || 0) + 1);
      totalVotes += 1;
    }
  }

  const results: DossierSuspectTally[] = suspects
    .map((s) => {
      const count = counts.get(s.id) || 0;
      const percentage = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
      return {
        ...s,
        votes: count,
        percentage,
      };
    })
    .sort((a, b) => b.votes - a.votes);

  return { totalVotes, results };
}

export function filterCluesByUnlockedEpisode(
  clues: DossierClue[],
  unlockedUpToEpisode: number
): { unlocked: DossierClue[]; locked: DossierClue[] } {
  const safeLimit = Math.max(1, Math.min(20, Math.floor(unlockedUpToEpisode || 1)));
  const unlocked: DossierClue[] = [];
  const locked: DossierClue[] = [];
  for (const clue of clues) {
    if (clue.unlockEpisode <= safeLimit) unlocked.push(clue);
    else locked.push(clue);
  }
  return { unlocked, locked };
}
