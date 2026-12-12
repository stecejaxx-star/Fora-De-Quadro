import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from './firebase';
import { PROJECT_DETAILS } from './data';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ShieldCheck } from 'lucide-react';
import { useGlobalTheme } from './hooks/useGlobalTheme';

export function AuthScreen({ onLogin }: { onLogin: () => void }) {
  const navigate = useNavigate();
  const { logoUrl, logoConfig } = useGlobalTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const assignedRole =
          userCredential.user.email === 'stecejaxx@gmail.com' ? 'admin' : 'fan';
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: userCredential.user.email,
          createdAt: serverTimestamp(),
          role: assignedRole,
        });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      onLogin();
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/wrong-password') {
        setError('E-mail ou senha inválidos. Verifique suas credenciais.');
      } else if (err?.code === 'auth/email-already-in-use') {
        setError('Este e-mail já possui cadastro. Faça login ou recupere a senha.');
      } else if (err?.code === 'auth/weak-password') {
        setError('A senha deve ter pelo menos 6 caracteres.');
      } else {
        setError(err?.message || 'Erro ao autenticar.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-transparent text-white flex items-center justify-center p-6 font-sans relative z-10">
      <div className="max-w-md w-full border border-cinema-gold/40 bg-[#08090e]/90 backdrop-blur-md p-7 sm:p-8 rounded-2xl flex flex-col space-y-6 shadow-2xl">
        <div className="flex flex-col items-center space-y-4">
          <img
            src={logoUrl}
            alt="SENTIDO SET Produtora Audiovisual"
            className={`h-24 w-auto object-contain rounded-xl border p-1.5 shadow-lg ${
              logoConfig.previewSurface === 'light'
                ? 'bg-[#F4F4F6] border-black/15'
                : 'bg-[#141417]/90 border-white/10'
            }`}
          />
          <div className="text-center space-y-1.5">
            <h1 className="text-3xl font-extrabold uppercase tracking-[0.18em] text-cinema-gold font-title">
              {PROJECT_DETAILS.title}
            </h1>
            <p className="text-xs uppercase tracking-[0.28em] text-white/60">
              Novela Vertical · 20 Episódios
            </p>
          </div>
        </div>

        <div className="flex flex-col space-y-1 text-xs text-center text-white/60 tracking-wide border-y border-white/10 py-3">
          <span>Roteiro e Direção: {PROJECT_DETAILS.author}</span>
          <span>Produção: {PROJECT_DETAILS.company} · {PROJECT_DETAILS.city}</span>
        </div>

        <p className="text-white/65 text-center text-xs tracking-widest uppercase font-medium">
          {isRegistering ? 'Cadastro de Acesso' : 'Acesso Reservado'}
        </p>

        {error && (
          <div
            role="alert"
            className="p-3.5 bg-red-950/60 border border-red-500/50 text-red-200 text-xs text-center rounded-lg leading-relaxed"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs uppercase tracking-widest text-white/65 mb-2"
            >
              E-mail
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] bg-black border border-white/20 rounded-lg text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-cinema-gold transition-colors"
              required
            />
          </div>
          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs uppercase tracking-widest text-white/65 mb-2"
            >
              Senha
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] bg-black border border-white/20 rounded-lg text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-cinema-gold transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[48px] bg-cinema-gold hover:opacity-90 disabled:opacity-50 text-accent-fg font-bold uppercase tracking-widest text-xs py-3.5 rounded-lg transition-all cursor-pointer"
          >
            {isSubmitting ? 'Autenticando...' : isRegistering ? 'Criar Conta' : 'Entrar'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setError('');
            setIsRegistering(!isRegistering);
          }}
          className="min-h-[44px] text-xs text-white/60 hover:text-white uppercase tracking-widest text-center transition-colors"
        >
          {isRegistering ? 'Já tenho uma conta. Entrar.' : 'Criar nova conta de acesso.'}
        </button>

        <div className="border-t border-white/10 pt-4 flex flex-col">
          <button
            id="public-validate-cert-btn"
            type="button"
            onClick={() => navigate('/validar')}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 text-xs text-cinema-gold hover:text-accent-fg uppercase tracking-widest border border-cinema-gold/45 hover:bg-cinema-gold py-3 px-4 rounded-lg bg-cinema-gold/10 transition-all font-bold"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Validar Certificado de Artista</span>
          </button>
        </div>
      </div>
    </main>
  );
}
