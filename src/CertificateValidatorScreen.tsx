import React, { useState } from 'react';
import { db } from './firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { sanitizeCertificateCode } from './utils/productionLogic';
import { Search, ShieldCheck, ShieldAlert, Lock, ArrowLeft, Award, Calendar, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CertificateData {
  id: string;
  code: string;
  artistName: string;
  role: string;
  photoBase64: string;
  blocked: boolean;
  createdAt: any;
  updatedAt?: string;
}

export function CertificateValidatorScreen({ userRole }: { userRole: string }) {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [cert, setCert] = useState<CertificateData | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = sanitizeCertificateCode(code);
    if (!cleanCode) return;

    setLoading(true);
    setSearched(false);
    setCert(null);
    setErrorMsg('');

    try {
      const q = query(
        collection(db, 'certificates'),
        where('code', '==', cleanCode)
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setErrorMsg('Código inválido ou certificado não localizado em nossa base oficial.');
        setSearched(true);
      } else {
        const docSnap = querySnapshot.docs[0];
        const data = docSnap.data() as Omit<CertificateData, 'id'>;
        setCert({
          id: docSnap.id,
          ...data
        });
        setSearched(true);
      }
    } catch {
      setErrorMsg('Ocorreu um erro ao consultar o servidor de validação.');
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#06070a]/95 text-white font-sans flex flex-col items-center p-4 md:p-8 relative overflow-hidden selection:bg-cinema-gold selection:text-accent-fg">
      {/* Cinematic ambient background glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-cinema-gold/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-cinema-gold/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-2xl w-full z-10 my-auto py-8 flex flex-col space-y-8">
        {/* Header */}
        <div className="flex flex-col space-y-4">
          <button
            id="back-button"
            type="button"
            onClick={handleBack}
            className="min-h-[44px] flex items-center gap-2 text-white/60 hover:text-cinema-gold text-xs uppercase tracking-widest transition-colors w-fit group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>{userRole && userRole !== 'public' ? 'Voltar ao Portal' : 'Voltar ao Login'}</span>
          </button>

          <div className="text-center md:text-left space-y-2 mt-1">
            <div className="inline-flex items-center gap-2 bg-cinema-gold/10 border border-cinema-gold/30 px-3 py-1 rounded-full text-[10px] text-cinema-gold font-bold uppercase tracking-widest">
              <Award className="w-3.5 h-3.5" /> SENTIDO SET · Autenticidade Oficial
            </div>
            <h1 className="text-2xl md:text-4xl font-extrabold uppercase tracking-widest text-white mt-1 font-title">
              Validar Certificado do Artista
            </h1>
            <p className="text-white/55 text-xs md:text-sm tracking-wide leading-relaxed">
              Insira o código único do certificado emitido pela produção de Fora De Quadro para verificar sua autenticidade e status ativo.
            </p>
          </div>
        </div>

        {/* Input Form */}
        <div
          id="search-box-card"
          className="bg-black/60 border border-white/15 p-6 md:p-8 rounded-2xl shadow-2xl relative"
        >
          <form onSubmit={handleValidate} className="space-y-4">
            <div>
              <label htmlFor="code-input" className="block text-xs uppercase tracking-widest text-white/65 font-semibold mb-2">
                Código Único de Autenticidade
              </label>
              <div className="relative">
                <input
                  id="code-input"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="EX: FDQ-2026, LUA-01..."
                  className="w-full min-h-[52px] bg-black border border-white/20 hover:border-white/40 focus:border-cinema-gold text-white px-4 py-3.5 pr-12 focus:outline-none transition-all rounded-xl font-mono uppercase text-sm tracking-widest placeholder-white/25"
                  required
                  disabled={loading}
                />
                <button
                  id="search-icon-btn"
                  type="submit"
                  aria-label="Pesquisar código"
                  disabled={loading || !code.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 text-white/50 hover:text-cinema-gold disabled:text-white/15 transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </div>

            <button
              id="validate-btn"
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full min-h-[52px] bg-cinema-gold hover:opacity-90 text-accent-fg font-extrabold uppercase tracking-widest py-3.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cinema-gold/10"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-accent-fg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Consultando Autenticidade...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Validar Certificado</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <AnimatePresence mode="wait">
          {searched && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {cert ? (
                cert.blocked ? (
                  <div
                    id="blocked-result-card"
                    className="bg-zinc-950 border border-red-500/35 p-6 md:p-8 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-xl"
                  >
                    <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center border border-red-500/35">
                      <Lock className="w-8 h-8 text-red-500" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold uppercase tracking-widest text-red-500">Acesso Restrito / Bloqueado</h3>
                      <p className="text-sm font-mono text-cinema-gold uppercase tracking-wider">{cert.code}</p>
                      <p className="text-white/65 text-xs md:text-sm max-w-md mx-auto leading-relaxed">
                        Este certificado artístico consta na base da produção, porém encontra-se{' '}
                        <strong className="text-red-400">bloqueado temporariamente</strong> pela administração da SENTIDO SET.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    id="success-result-card"
                    className="bg-black/85 border-2 border-cinema-gold p-6 md:p-8 rounded-3xl flex flex-col space-y-6 shadow-2xl relative overflow-hidden"
                  >
                    <div className="absolute top-4 right-4 bg-cinema-gold/10 border border-cinema-gold/40 px-3 py-1 rounded-full flex items-center gap-1.5 text-[9px] text-cinema-gold font-bold uppercase tracking-widest">
                      <ShieldCheck className="w-3.5 h-3.5" /> Oficial
                    </div>

                    <div className="text-center space-y-2">
                      <div className="w-16 h-16 bg-cinema-gold/10 rounded-full flex items-center justify-center border border-cinema-gold/30 mx-auto">
                        <UserCheck className="w-8 h-8 text-cinema-gold" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-cinema-gold">Registro Autenticado</span>
                        <h3 className="text-2xl font-extrabold uppercase tracking-wide text-white font-title">{cert.artistName}</h3>
                        <p className="text-xs uppercase tracking-widest text-white/60 font-mono font-bold">{cert.role}</p>
                      </div>
                    </div>

                    {cert.photoBase64 && (
                      <div className="border border-white/15 rounded-2xl overflow-hidden bg-zinc-950 aspect-[4/3] flex items-center justify-center relative">
                        <img
                          src={cert.photoBase64}
                          alt={`Certificado de ${cert.artistName}`}
                          className="w-full h-full object-contain p-2 max-h-[420px]"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    <div className="bg-cinema-gold/5 border border-cinema-gold/25 p-4 rounded-xl flex items-center justify-center gap-3">
                      <ShieldCheck className="w-6 h-6 text-green-500 shrink-0" />
                      <div className="text-left">
                        <p className="text-sm font-extrabold uppercase tracking-wider text-green-400">
                          Certificado autenticado e original
                        </p>
                        <p className="text-[10px] text-white/50 uppercase tracking-widest tabular-nums">
                          Código: {cert.code} · Situação: Ativo &amp; Homologado
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-white/10 pt-4 text-[10px] font-mono text-white/45 uppercase tracking-wider tabular-nums">
                      <div className="flex items-center gap-1.5 justify-center sm:justify-start">
                        <Calendar className="w-3.5 h-3.5 text-cinema-gold" />
                        <span>
                          Emissão:{' '}
                          {cert.createdAt
                            ? typeof cert.createdAt === 'string'
                              ? cert.createdAt
                              : new Date(cert.createdAt.seconds * 1000).toLocaleDateString('pt-BR')
                            : '---'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 justify-center sm:justify-end">
                        <ShieldCheck className="w-3.5 h-3.5 text-cinema-gold" />
                        <span>{cert.updatedAt ? `Atualizado: ${cert.updatedAt}` : 'Status: Validação Concluída'}</span>
                      </div>
                    </div>
                  </div>
                )
              ) : (
                <div
                  id="error-result-card"
                  className="bg-zinc-950 border border-orange-500/25 p-6 md:p-8 rounded-2xl flex flex-col items-center text-center space-y-4 shadow-xl"
                >
                  <div className="w-16 h-16 bg-orange-950/25 rounded-full flex items-center justify-center border border-orange-500/30">
                    <ShieldAlert className="w-8 h-8 text-orange-500" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold uppercase tracking-widest text-orange-500">Certificado Não Localizado</h3>
                    <p className="text-white/65 text-xs md:text-sm max-w-sm mx-auto leading-relaxed">
                      {errorMsg || 'Verifique se o código digitado está correto.'}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
