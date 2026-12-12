import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface PromptOptions {
  title: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  confirmLabel?: string;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
  confirmAction: (options: ConfirmOptions) => Promise<boolean>;
  promptInput: (options: PromptOptions) => Promise<string | null>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const confirmResolverRef = useRef<((val: boolean) => void) | null>(null);

  const [promptState, setPromptState] = useState<PromptOptions | null>(null);
  const [promptValue, setPromptValue] = useState('');
  const promptResolverRef = useRef<((val: string | null) => void) | null>(null);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const confirmAction = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      confirmResolverRef.current = resolve;
      setConfirmState(options);
    });
  }, []);

  const resolveConfirm = (accepted: boolean) => {
    setConfirmState(null);
    if (confirmResolverRef.current) {
      confirmResolverRef.current(accepted);
      confirmResolverRef.current = null;
    }
  };

  const promptInput = useCallback((options: PromptOptions) => {
    return new Promise<string | null>((resolve) => {
      promptResolverRef.current = resolve;
      setPromptValue(options.defaultValue || '');
      setPromptState(options);
    });
  }, []);

  const resolvePrompt = (value: string | null) => {
    setPromptState(null);
    if (promptResolverRef.current) {
      promptResolverRef.current(value);
      promptResolverRef.current = null;
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, confirmAction, promptInput }}>
      {children}

      {/* Floating Toasts */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[200] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-2xl backdrop-blur-md text-xs font-medium tracking-wide transition-all ${
              t.variant === 'success'
                ? 'bg-[#0a140d]/95 border-emerald-500/40 text-emerald-100'
                : t.variant === 'error'
                ? 'bg-[#1a0a0a]/95 border-red-500/40 text-red-100'
                : 'bg-[#111]/95 border-cinema-gold/40 text-white'
            }`}
          >
            {t.variant === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : t.variant === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-cinema-gold shrink-0 mt-0.5" />
            )}
            <span className="flex-1 leading-relaxed">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Fechar notificação"
              className="text-white/40 hover:text-white p-1 -m-1 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Confirm Dialog */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="fixed inset-0 z-[210] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[#0e0e0e] border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="space-y-2">
              <h3
                id="confirm-dialog-title"
                className="text-base font-bold uppercase tracking-widest text-white font-title"
              >
                {confirmState.title}
              </h3>
              <p className="text-sm text-white/70 leading-relaxed">{confirmState.message}</p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => resolveConfirm(false)}
                className="min-h-[44px] px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-colors"
              >
                {confirmState.cancelLabel || 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={() => resolveConfirm(true)}
                className={`min-h-[44px] px-5 py-2.5 text-xs font-bold uppercase tracking-widest rounded-lg transition-colors ${
                  confirmState.destructive
                    ? 'bg-red-600 hover:bg-red-500 text-white'
                    : 'bg-cinema-gold hover:bg-white text-black'
                }`}
              >
                {confirmState.confirmLabel || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prompt Dialog */}
      {promptState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="prompt-dialog-title"
          className="fixed inset-0 z-[210] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              resolvePrompt(promptValue.trim() ? promptValue.trim() : null);
            }}
            className="bg-[#0e0e0e] border border-cinema-gold/30 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3
              id="prompt-dialog-title"
              className="text-base font-bold uppercase tracking-widest text-cinema-gold font-title"
            >
              {promptState.title}
            </h3>
            <div>
              <label htmlFor="prompt-modal-input" className="block text-xs uppercase tracking-widest text-white/60 mb-2">
                {promptState.label}
              </label>
              <input
                id="prompt-modal-input"
                type="text"
                autoFocus
                value={promptValue}
                onChange={(e) => setPromptValue(e.target.value)}
                placeholder={promptState.placeholder || ''}
                className="w-full min-h-[44px] bg-black border border-white/20 focus:border-cinema-gold rounded-lg px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => resolvePrompt(null)}
                className="min-h-[44px] px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 bg-cinema-gold hover:bg-white text-black text-xs font-bold uppercase tracking-widest rounded-lg transition-colors"
              >
                {promptState.confirmLabel || 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
