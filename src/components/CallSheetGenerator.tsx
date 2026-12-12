import React, { useMemo, useState } from 'react';
import { Copy, FileSpreadsheet, Printer, X } from 'lucide-react';
import {
  CALL_SHEET_MATRIX,
  CONTINUITY_SCENE_ROWS,
  MASTER_SCHEDULE_DAYS,
  PROJECT_DETAILS,
} from '../data';
import { KITCHEN_MEAL_GRID } from '../kitchenData';
import { buildDailyCallSheet } from '../utils/productionExtrasLogic';
import { useToast } from './ToastProvider';

type DayOption = 'sexta' | 'sabado' | 'domingo' | 'segunda';

const DAY_LABELS: Array<{ id: DayOption; label: string }> = [
  { id: 'sexta', label: 'Sexta (18h–00h)' },
  { id: 'sabado', label: 'Sábado (07h30–23h)' },
  { id: 'domingo', label: 'Domingo (07h30–22h)' },
  { id: 'segunda', label: 'Segunda (07h30–18h)' },
];

export function CallSheetGenerator() {
  const { showToast } = useToast();
  const [selectedDay, setSelectedDay] = useState<DayOption>('sabado');
  const [locationNote, setLocationNote] = useState(
    'Chácara SENTIDO SET (72h) · Modo avião + Wi-Fi nos celulares cenográficos'
  );
  const [showPrintModal, setShowPrintModal] = useState(false);

  const callSheet = useMemo(
    () =>
      buildDailyCallSheet(
        selectedDay,
        MASTER_SCHEDULE_DAYS,
        CALL_SHEET_MATRIX,
        CONTINUITY_SCENE_ROWS,
        KITCHEN_MEAL_GRID
      ),
    [selectedDay]
  );

  const fullWhatsappMessage = useMemo(() => {
    const note = locationNote.trim();
    return note
      ? `${callSheet.whatsappText}\n*LOCAL & AVISOS:* ${note}`
      : callSheet.whatsappText;
  }, [callSheet.whatsappText, locationNote]);

  const handleCopyWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(fullWhatsappMessage);
      showToast(`Ordem do Dia (${callSheet.dayTitle}) copiada para WhatsApp.`, 'success');
    } catch {
      showToast('Não foi possível acessar a área de transferência.', 'error');
    }
  };

  const handlePrintPdf = () => {
    setShowPrintModal(true);
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <section className="bg-[#0e0e0e] border border-cinema-gold/30 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold uppercase tracking-widest text-cinema-gold flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            <span>Gerador de Ordem do Dia (Call Sheet PDF / WhatsApp)</span>
          </h3>
          <p className="text-xs text-white/60 mt-1">
            Compila automaticamente horários, elenco presencial/remoto, cardápio do platô e continuidade de cena para enviar à equipe.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyWhatsapp}
            className="min-h-[42px] px-4 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-2 transition-colors"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>Copiar p/ WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="min-h-[42px] px-4 bg-cinema-gold hover:opacity-90 text-accent-fg text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-2 transition-opacity"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Imprimir / Salvar PDF</span>
          </button>
        </div>
      </div>

      {/* Day Selection */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {DAY_LABELS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setSelectedDay(d.id)}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0 transition-colors ${
              selectedDay === d.id
                ? 'bg-cinema-gold text-accent-fg'
                : 'bg-black/60 text-white/70 border border-white/10 hover:text-white'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <label htmlFor="callsheet-note-input" className="text-[11px] uppercase tracking-wider text-white/60 block">
          Nota / Endereço no Cabeçalho da Ordem do Dia
        </label>
        <input
          id="callsheet-note-input"
          type="text"
          maxLength={220}
          value={locationNote}
          onChange={(e) => setLocationNote(e.target.value)}
          className="w-full min-h-[42px] bg-black border border-white/15 rounded-lg px-3.5 text-xs sm:text-sm text-white outline-none focus:border-cinema-gold"
        />
      </div>

      {/* Live Preview Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 bg-black/50 border border-white/10 rounded-xl p-4 text-xs">
        <div className="space-y-2">
          <strong className="text-cinema-gold uppercase tracking-wider block">
            Elenco Presencial ({callSheet.hours})
          </strong>
          <p className="text-white/85 leading-relaxed">{callSheet.presencial}</p>
          <strong className="text-white/60 uppercase tracking-wider block pt-2">
            Telas / Remoto
          </strong>
          <p className="text-white/70 leading-relaxed">{callSheet.remotoOuTela}</p>
        </div>

        <div className="space-y-2">
          <strong className="text-cinema-gold uppercase tracking-wider block">
            Resumo Automático Incluído
          </strong>
          <ul className="space-y-1 text-white/75 tabular-nums">
            <li>• {callSheet.blocks.length} blocos horários e sets do cronograma</li>
            <li>• {callSheet.meals.length} horários de refeição com cardápio do platô</li>
            <li>• {callSheet.continuityItems.length} alertas de adereços &amp; figurino do dia</li>
          </ul>
          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="mt-2 inline-flex items-center gap-1.5 text-cinema-gold underline underline-offset-4 hover:opacity-80 font-bold"
          >
            Pré-visualizar folha A4 completa
          </button>
        </div>
      </div>

      {/* Printable Overlay / Modal (rendered white-on-print via #fdq-printable-callsheet) */}
      {showPrintModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pré-visualização da Ordem do Dia"
          className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-sm overflow-y-auto p-4 sm:p-8 flex flex-col items-center"
        >
          <div className="no-print w-full max-w-4xl flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="text-xs font-bold uppercase tracking-widest text-white">
              Pré-visualização de Impressão / PDF
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyWhatsapp}
                className="min-h-[40px] px-4 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold uppercase rounded-lg flex items-center gap-2"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copiar WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[40px] px-4 bg-cinema-gold text-accent-fg text-xs font-bold uppercase rounded-lg flex items-center gap-2"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Imprimir / PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                aria-label="Fechar pré-visualização"
                className="min-h-[40px] min-w-[40px] bg-white/10 hover:bg-white/20 text-white rounded-lg flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            id="fdq-printable-callsheet"
            className="w-full max-w-4xl bg-white text-zinc-900 rounded-xl p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <header className="border-b-2 border-zinc-900 pb-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-700">
                  {PROJECT_DETAILS.company} · Ordem do Dia Oficial
                </p>
                <h1 className="text-2xl font-black uppercase tracking-wide text-zinc-950 mt-0.5">
                  {PROJECT_DETAILS.title} — {callSheet.dayTitle}
                </h1>
                <p className="text-xs text-zinc-600 mt-1">{callSheet.subtitle}</p>
              </div>
              <div className="text-right text-xs font-mono">
                <strong className="block text-sm text-zinc-950">{callSheet.hours}</strong>
                <span className="text-zinc-600">Dir.: {PROJECT_DETAILS.director}</span>
              </div>
            </header>

            {locationNote.trim() && (
              <div className="bg-zinc-100 border-l-4 border-red-700 px-4 py-2.5 text-xs font-semibold text-zinc-800">
                {locationNote}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border border-zinc-300 rounded-lg p-4">
              <div>
                <strong className="uppercase tracking-wider text-zinc-900 block mb-1">
                  Elenco Convocado Presencialmente
                </strong>
                <p className="text-zinc-700 leading-relaxed">{callSheet.presencial}</p>
              </div>
              <div>
                <strong className="uppercase tracking-wider text-zinc-900 block mb-1">
                  Telas / Áudio / Remoto
                </strong>
                <p className="text-zinc-700 leading-relaxed">{callSheet.remotoOuTela}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                Cronograma de Gravação &amp; Sets
              </h2>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-zinc-900 text-white">
                    <th className="p-2.5 font-bold">Horário</th>
                    <th className="p-2.5 font-bold">Set / Local</th>
                    <th className="p-2.5 font-bold">Cenas / Atividade</th>
                    <th className="p-2.5 font-bold">Elenco</th>
                  </tr>
                </thead>
                <tbody>
                  {callSheet.blocks.map((b, i) => (
                    <tr key={i} className="border-b border-zinc-200 align-top">
                      <td className="p-2.5 font-mono font-bold whitespace-nowrap">{b.horario}</td>
                      <td className="p-2.5 font-semibold">{b.setLocal}</td>
                      <td className="p-2.5 text-zinc-700">{b.cenasOuAtividade}</td>
                      <td className="p-2.5 text-zinc-700">{b.elencoNecessario}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {callSheet.meals.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                  Platô &amp; Alimentação (20 pessoas)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {callSheet.meals.map((m) => (
                    <div key={m.id} className="border border-zinc-300 rounded p-2.5">
                      <strong className="block text-zinc-900">
                        {m.time} · {m.meal}
                      </strong>
                      <p className="text-zinc-700 mt-0.5">{m.menu}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {callSheet.continuityItems.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-black uppercase tracking-widest text-zinc-900">
                  Checklist de Continuidade, Figurino &amp; Adereços ({callSheet.continuityItems.length} cenas)
                </h2>
                <div className="space-y-1.5 text-xs">
                  {callSheet.continuityItems.map((item) => (
                    <div key={item.id} className="border-b border-zinc-200 pb-1.5">
                      <strong className="text-zinc-900">{item.cenaLocal}</strong> ·{' '}
                      <span className="font-semibold text-zinc-700">{item.elencoFigurino}</span> —{' '}
                      <span className="text-zinc-600">{item.aderecosNotas}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
