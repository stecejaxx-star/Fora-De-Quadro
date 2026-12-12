import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from './firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Sparkles, Loader2 } from 'lucide-react';
import { askGemini } from './services/geminiService';
import { AI_DEFAULT_KNOWLEDGE } from './data';

export function AiAssistantScreen({ userRole }: { userRole?: string }) {
  const navigate = useNavigate();
  const [aiPrompt, setAiPrompt] = useState('');

  // AI Chat States
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'app_settings', 'global'), (docSnap) => {
      if (docSnap.exists()) {
        setAiPrompt(docSnap.data().aiPrompt || '');
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'app_settings/global'));
    return () => unsub();
  }, []);

  const handleSendMessageToAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMsg = aiInput.trim();
    setAiInput('');
    setAiMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsAiTyping(true);

    try {
      const effectiveContext = aiPrompt.trim() || AI_DEFAULT_KNOWLEDGE;
      const reply = await askGemini(userMsg, effectiveContext, aiMessages);
      setAiMessages(prev => [...prev, { role: 'model', text: reply }]);
    } catch {
      setAiMessages(prev => [
        ...prev,
        { role: 'model', text: 'Não foi possível conectar com o servidor do assistente. Tente novamente em instantes.' }
      ]);
    } finally {
      setIsAiTyping(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#020202] text-white font-sans p-4 md:p-6 flex flex-col">
      <div className="max-w-4xl mx-auto w-full space-y-4 md:space-y-6 pt-3 md:pt-8 flex-1 flex flex-col max-h-[100dvh]">
        <div className="flex justify-between items-center bg-black/60 p-4 md:p-6 border border-blue-500/30 rounded-2xl shrink-0">
          <div>
            <h1 className="text-lg md:text-2xl font-bold uppercase tracking-widest text-blue-400 flex items-center gap-2.5 font-title">
              <Sparkles className="w-5 h-5 md:w-6 md:h-6" /> Assistente IA · Fora De Quadro
            </h1>
            <p className="text-white/45 text-[10px] md:text-xs tracking-widest uppercase mt-1">
              Inteligência Oficial · Kayoo Infinity&apos;s &amp; SENTIDO SET
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="min-h-[44px] px-3.5 py-2 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-xl uppercase tracking-widest text-xs flex items-center gap-2 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> <span className="hidden md:inline">Voltar</span>
          </button>
        </div>

        <div className="flex-1 bg-black/45 border border-blue-500/20 rounded-2xl overflow-hidden flex flex-col relative min-h-0">
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6">
            {aiMessages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <span className="text-[10px] text-white/40 uppercase tracking-widest mb-1.5 px-2">
                  {msg.role === 'user' ? 'Você' : 'Assistente Oficial'}
                </span>
                <div
                  className={`px-5 py-3 rounded-2xl max-w-[85%] text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-blue-600/85 text-white rounded-tr-none shadow-lg'
                      : 'bg-black/70 border border-blue-500/25 text-white/90 rounded-tl-none shadow-md'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isAiTyping && (
              <div className="flex flex-col items-start">
                <span className="text-[10px] text-white/40 uppercase tracking-widest mb-1.5 px-2">Assistente Oficial</span>
                <div className="px-4 py-3 rounded-2xl bg-black/70 border border-blue-500/25 text-blue-300 rounded-tl-none flex items-center gap-2.5 text-xs uppercase tracking-widest">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Consultando base da novela...</span>
                </div>
              </div>
            )}

            {aiMessages.length === 0 && !isAiTyping && (
              <div className="flex flex-col items-center justify-center h-full py-12 px-4 space-y-5">
                <Sparkles className="w-12 h-12 text-blue-400/70" />
                <p className="text-center text-white/60 text-xs md:text-sm uppercase tracking-widest leading-relaxed max-w-md">
                  Olá! Sou o assistente oficial de &quot;Fora De Quadro&quot;.<br /><br />
                  Pergunte sobre os 20 episódios, os 19 personagens, plano de 72h na chácara, adereços ou figurino.
                </p>
              </div>
            )}
          </div>

          <form onSubmit={handleSendMessageToAi} className="p-4 bg-black/70 border-t border-blue-500/20 shrink-0 flex gap-3 items-center">
            <label htmlFor="ai-chat-input" className="sr-only">Pergunte sobre Fora De Quadro</label>
            <input
              id="ai-chat-input"
              type="text"
              value={aiInput}
              onChange={e => setAiInput(e.target.value)}
              placeholder="Pergunte sobre roteiro, episódios, elenco ou cronograma..."
              className="flex-1 min-h-[48px] bg-black/50 border border-white/15 text-white rounded-full text-sm outline-none focus:border-blue-500 transition-colors px-5"
              disabled={isAiTyping}
            />
            <button
              type="submit"
              disabled={!aiInput.trim() || isAiTyping}
              aria-label="Enviar pergunta"
              className="bg-blue-600 hover:bg-blue-500 text-white rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0 w-12 h-12"
            >
              {isAiTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <MessageSquare className="w-5 h-5" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
