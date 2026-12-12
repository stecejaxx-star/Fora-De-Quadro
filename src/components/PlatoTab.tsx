import React, { useEffect, useMemo, useState } from 'react';
import {
  UtensilsCrossed,
  ShoppingCart,
  ChefHat,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Coffee,
  Save,
} from 'lucide-react';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import {
  KITCHEN_GOLDEN_RULE,
  KITCHEN_KPIS,
  KITCHEN_MEAL_GRID,
  KITCHEN_RECIPES,
  KITCHEN_ROUTINES,
  KITCHEN_SHOPPING_CATEGORIES,
  KitchenMealItem,
} from '../kitchenData';
import { ChecklistMap, toggleChecklistKey } from '../utils/productionChecklist';
import { computeKitchenProgress } from '../utils/tabLogic';
import { useToast } from './ToastProvider';
import { SetDiariaTimer } from './SetDiariaTimer';

type PlatoSubTab = 'MEALS' | 'SHOPPING' | 'RECIPES' | 'ROUTINES';
type MealDayFilter = 'ALL' | KitchenMealItem['day'];

const LOCAL_STORAGE_KEY = 'fdq-kitchen-state-v1';

interface LocalKitchenState {
  shoppingChecklist: ChecklistMap;
  mealsServedChecklist: ChecklistMap;
  dietaryNotes: string;
}

function readLocalKitchenState(): LocalKitchenState {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
    return {
      shoppingChecklist:
        raw?.shoppingChecklist && typeof raw.shoppingChecklist === 'object'
          ? raw.shoppingChecklist
          : {},
      mealsServedChecklist:
        raw?.mealsServedChecklist && typeof raw.mealsServedChecklist === 'object'
          ? raw.mealsServedChecklist
          : {},
      dietaryNotes: typeof raw?.dietaryNotes === 'string' ? raw.dietaryNotes : '',
    };
  } catch {
    return { shoppingChecklist: {}, mealsServedChecklist: {}, dietaryNotes: '' };
  }
}

export function PlatoTab({ accentClass = 'text-cinema-gold' }: { accentClass?: string }) {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<PlatoSubTab>('MEALS');
  const [dayFilter, setDayFilter] = useState<MealDayFilter>('ALL');
  const [shoppingChecklist, setShoppingChecklist] = useState<ChecklistMap>(
    () => readLocalKitchenState().shoppingChecklist
  );
  const [mealsServedChecklist, setMealsServedChecklist] = useState<ChecklistMap>(
    () => readLocalKitchenState().mealsServedChecklist
  );
  const [dietaryNotes, setDietaryNotes] = useState<string>(
    () => readLocalKitchenState().dietaryNotes
  );
  const [savedNotes, setSavedNotes] = useState<string>(
    () => readLocalKitchenState().dietaryNotes
  );
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'scene_state', 'kitchen_state'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        const nextShop =
          data.shoppingChecklist && typeof data.shoppingChecklist === 'object'
            ? (data.shoppingChecklist as ChecklistMap)
            : {};
        const nextMeals =
          data.mealsServedChecklist && typeof data.mealsServedChecklist === 'object'
            ? (data.mealsServedChecklist as ChecklistMap)
            : {};
        const nextNotes = typeof data.dietaryNotes === 'string' ? data.dietaryNotes : '';

        setShoppingChecklist(nextShop);
        setMealsServedChecklist(nextMeals);
        setDietaryNotes(nextNotes);
        setSavedNotes(nextNotes);
        try {
          localStorage.setItem(
            LOCAL_STORAGE_KEY,
            JSON.stringify({
              shoppingChecklist: nextShop,
              mealsServedChecklist: nextMeals,
              dietaryNotes: nextNotes,
            })
          );
        } catch {
          // ignore storage quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, 'scene_state/kitchen_state')
    );
    return () => unsub();
  }, []);

  const persistKitchenPatch = async (patch: Partial<LocalKitchenState>) => {
    const merged: LocalKitchenState = {
      shoppingChecklist: patch.shoppingChecklist ?? shoppingChecklist,
      mealsServedChecklist: patch.mealsServedChecklist ?? mealsServedChecklist,
      dietaryNotes: patch.dietaryNotes ?? savedNotes,
    };
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // ignore
    }

    if (!auth.currentUser) return;
    try {
      await setDoc(
        doc(db, 'scene_state', 'kitchen_state'),
        {
          ...patch,
          updatedBy: auth.currentUser.email || auth.currentUser.uid,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'scene_state/kitchen_state');
      showToast('Alteração salva localmente; erro ao sincronizar na nuvem.', 'info');
    }
  };

  const handleToggleShopping = (id: string) => {
    const next = toggleChecklistKey(shoppingChecklist, id);
    setShoppingChecklist(next);
    void persistKitchenPatch({ shoppingChecklist: next });
  };

  const handleToggleMealServed = (id: string) => {
    const next = toggleChecklistKey(mealsServedChecklist, id);
    setMealsServedChecklist(next);
    void persistKitchenPatch({ mealsServedChecklist: next });
  };

  const handleSaveDietaryNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = dietaryNotes.trim();
    setIsSavingNotes(true);
    setSavedNotes(cleaned);
    await persistKitchenPatch({ dietaryNotes: cleaned });
    setIsSavingNotes(false);
    showToast('Notas e restrições alimentares atualizadas para o platô.', 'success');
  };

  const progress = useMemo(
    () =>
      computeKitchenProgress(
        shoppingChecklist,
        mealsServedChecklist,
        KITCHEN_SHOPPING_CATEGORIES,
        KITCHEN_MEAL_GRID
      ),
    [shoppingChecklist, mealsServedChecklist]
  );

  const filteredMeals = useMemo(
    () =>
      dayFilter === 'ALL'
        ? KITCHEN_MEAL_GRID
        : KITCHEN_MEAL_GRID.filter((m) => m.day === dayFilter),
    [dayFilter]
  );

  const subTabs = [
    { id: 'MEALS', label: `Cardápio (${progress.mealsDone}/${progress.mealsTotal})`, icon: UtensilsCrossed },
    { id: 'SHOPPING', label: `Compras (${progress.shoppingDone}/${progress.shoppingTotal})`, icon: ShoppingCart },
    { id: 'RECIPES', label: `Receitas (${KITCHEN_RECIPES.length})`, icon: ChefHat },
    { id: 'ROUTINES', label: 'Rotinas & Alergias', icon: ClipboardCheck },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold uppercase tracking-widest ${accentClass}`}>
            Platô &amp; Cozinha no Set
          </h2>
          <p className="text-xs text-white/60 mt-1">
            Manual atualizado para 20 pessoas (Elenco + Equipe) · 72h na Chácara (Sex 18h – Seg 19h)
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <div className="bg-[#0e0e0e] border border-white/15 rounded-lg px-3 py-2 text-white/85">
            Refeições: <strong>{progress.mealsDone}/{progress.mealsTotal}</strong>
          </div>
          <div className="bg-[#0e0e0e] border border-white/15 rounded-lg px-3 py-2 text-white/85">
            Compras: <strong>{progress.shoppingPercent}%</strong>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {KITCHEN_KPIS.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-[#0e0e0e] border border-white/10 rounded-xl p-4 space-y-1"
          >
            <span className="text-[10px] uppercase tracking-widest text-white/50 block">
              {kpi.label}
            </span>
            <strong className={`text-base sm:text-lg font-bold tabular-nums block ${accentClass}`}>
              {kpi.value}
            </strong>
            <span className="text-[11px] text-white/65 block">{kpi.detail}</span>
          </div>
        ))}
      </div>

      {/* Golden Rule */}
      <div className="bg-amber-950/25 border border-amber-500/35 rounded-xl p-4 sm:p-5 flex items-start gap-3.5">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
          {KITCHEN_GOLDEN_RULE}
        </p>
      </div>

      <SetDiariaTimer compact />

      {/* Sub-navigation */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 touch-pan-x">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 flex items-center gap-2 transition-colors ${
              subTab === t.id
                ? 'bg-cinema-gold text-accent-fg'
                : 'bg-[#0e0e0e] border border-white/10 text-white/70 hover:text-white'
            }`}
          >
            <t.icon className="w-4 h-4" aria-hidden="true" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* MEALS */}
      {subTab === 'MEALS' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(['ALL', 'Sexta-feira', 'Sábado', 'Domingo', 'Segunda-feira'] as const).map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setDayFilter(day)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0 transition-colors ${
                  dayFilter === day
                    ? 'bg-white text-black'
                    : 'bg-white/5 text-white/65 hover:text-white border border-white/10'
                }`}
              >
                {day === 'ALL' ? 'Todos os Dias (12)' : day}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredMeals.map((item) => {
              const served = Boolean(mealsServedChecklist[item.id]);
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors ${
                    served
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-[#0d0d0d] border-white/10'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-wider">
                      <span className={`font-bold ${accentClass}`}>{item.day}</span>
                      <span className="font-mono tabular-nums text-white/60">{item.time}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-white">{item.meal}</h3>
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed">{item.menu}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleMealServed(item.id)}
                    className={`min-h-[44px] w-full rounded-lg border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                      served
                        ? 'bg-emerald-900/40 border-emerald-500 text-emerald-300'
                        : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>{served ? 'Servida e Concluída' : 'Marcar como Servida'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SHOPPING */}
      {subTab === 'SHOPPING' && (
        <div className="space-y-5">
          <div className="bg-[#0e0e0e] border border-white/10 rounded-xl p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider">
              <span className="font-bold text-white/80">Progresso de Abastecimento</span>
              <span className="font-mono tabular-nums text-cinema-gold font-bold">
                {progress.shoppingDone}/{progress.shoppingTotal} itens ({progress.shoppingPercent}%)
              </span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progress.shoppingPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {KITCHEN_SHOPPING_CATEGORIES.map((category) => {
              const catDone = category.items.filter((i) => Boolean(shoppingChecklist[i.id])).length;
              return (
                <section
                  key={category.id}
                  className="bg-[#0d0d0d] border border-white/10 rounded-xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                    <h3 className={`text-xs sm:text-sm font-bold uppercase tracking-wider ${accentClass}`}>
                      {category.corridor}
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-white/60">
                      {catDone}/{category.items.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {category.items.map((item) => {
                      const checked = Boolean(shoppingChecklist[item.id]);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-start gap-3 min-h-[44px] p-3 rounded-lg border transition-colors cursor-pointer ${
                            checked
                              ? 'bg-emerald-950/20 border-emerald-500/35'
                              : 'bg-black/40 border-white/10 hover:bg-white/5'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleShopping(item.id)}
                            className="w-4 h-4 mt-0.5 rounded border-white/30 bg-black accent-cinema-gold shrink-0"
                          />
                          <span
                            className={`text-xs sm:text-sm leading-snug ${
                              checked ? 'text-white/50 line-through' : 'text-white/85'
                            }`}
                          >
                            {item.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* RECIPES */}
      {subTab === 'RECIPES' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {KITCHEN_RECIPES.map((recipe) => (
            <article
              key={recipe.id}
              className="bg-[#0d0d0d] border border-white/10 rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <h3 className={`text-sm sm:text-base font-bold ${accentClass}`}>
                  {recipe.title}
                </h3>
                <span className="text-[11px] font-mono tabular-nums text-white/65">
                  {recipe.shift} · {recipe.prepTime}
                </span>
              </div>
              <div className="space-y-2 text-xs sm:text-sm leading-relaxed">
                <div>
                  <strong className="text-white uppercase tracking-wider text-[11px] block mb-0.5">
                    Ingredientes (20 porções):
                  </strong>
                  <p className="text-white/75">{recipe.ingredients}</p>
                </div>
                <div>
                  <strong className="text-white uppercase tracking-wider text-[11px] block mb-0.5">
                    Modo de Preparo:
                  </strong>
                  <p className="text-white/80">{recipe.instructions}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ROUTINES & DIETARY NOTES */}
      {subTab === 'ROUTINES' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            {KITCHEN_ROUTINES.map((routine) => (
              <section
                key={routine.id}
                className="bg-[#0d0d0d] border border-white/10 rounded-xl p-4 sm:p-5 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <Coffee className={`w-4 h-4 shrink-0 ${accentClass}`} aria-hidden="true" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                    {routine.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed">{routine.detail}</p>
              </section>
            ))}
          </div>

          <form
            onSubmit={handleSaveDietaryNotes}
            className="lg:col-span-5 bg-[#0d0d0d] border border-white/10 rounded-xl p-5 space-y-4 h-fit"
          >
            <div>
              <h3 className={`text-xs sm:text-sm font-bold uppercase tracking-wider ${accentClass}`}>
                Restrições Alimentares &amp; Avisos do Platô
              </h3>
              <p className="text-xs text-white/60 mt-1">
                Registre alergias, opções vegetarianas/veganas ou intolerâncias do elenco e da equipe.
              </p>
            </div>
            <textarea
              aria-label="Restrições alimentares e observações da cozinha"
              value={dietaryNotes}
              onChange={(e) => setDietaryNotes(e.target.value)}
              maxLength={1200}
              placeholder="Ex: Lua (sem lactose), 2 pessoas vegetarianas, suco sem açúcar disponível na estação..."
              className="w-full h-40 bg-black border border-white/15 rounded-xl p-3.5 text-sm text-white placeholder:text-white/35 focus:border-cinema-gold outline-none"
            />
            <button
              type="submit"
              disabled={isSavingNotes}
              className="min-h-[44px] w-full bg-cinema-gold hover:opacity-90 disabled:opacity-50 text-accent-fg font-bold uppercase tracking-widest text-xs rounded-xl flex items-center justify-center gap-2 transition-opacity"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{isSavingNotes ? 'Salvando...' : 'Salvar Restrições do Set'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
