export type ChecklistMap = Record<string, boolean>;

export function toggleChecklistKey(state: ChecklistMap, key: string): ChecklistMap {
  if (!key) return state;
  const next = { ...state };
  if (next[key]) {
    delete next[key];
  } else {
    next[key] = true;
  }
  return next;
}

export function computeChecklistStats(
  state: ChecklistMap,
  keys: readonly string[]
): { completed: number; total: number; percentage: number } {
  const uniqueKeys = Array.from(new Set(keys.filter(Boolean)));
  const total = uniqueKeys.length;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }
  let completed = 0;
  for (const key of uniqueKeys) {
    if (state[key]) completed += 1;
  }
  const percentage = Math.round((completed / total) * 100);
  return { completed, total, percentage };
}

export function buildManualSectionItemKey(sectionId: string, index: number): string {
  return `manual_${sectionId}_${index}`;
}

export function getSceneCountsByDay(
  scenes: ReadonlyArray<{ setDay: string }>
): Record<'Sexta' | 'Sábado' | 'Domingo' | 'Outros', number> {
  const counts: Record<'Sexta' | 'Sábado' | 'Domingo' | 'Outros', number> = {
    Sexta: 0,
    Sábado: 0,
    Domingo: 0,
    Outros: 0,
  };
  for (const scene of scenes) {
    const label = (scene.setDay || '').toLowerCase();
    if (label.includes('sexta')) counts.Sexta += 1;
    else if (label.includes('sábado') || label.includes('sabado')) counts.Sábado += 1;
    else if (label.includes('domingo')) counts.Domingo += 1;
    else counts.Outros += 1;
  }
  return counts;
}
