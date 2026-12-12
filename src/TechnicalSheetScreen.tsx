import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, handleFirestoreError, OperationType } from './firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { compressImageFile, compressDataUrl } from './utils/imageCompression';
import { useToast } from './components/ToastProvider';
import { useGlobalTheme } from './hooks/useGlobalTheme';
import { CREW_PROFILES, PROJECT_DETAILS, DOSSIER_OFFICIAL } from './data';
import { SoundtrackPlayer } from './components/SoundtrackPlayer';
import { ArrowLeft, Save, Plus, Trash2, Instagram, Link as LinkIcon, Camera, LayoutGrid, ArrowUp, ArrowDown, Award, MapPin, Phone, Mail, Music } from 'lucide-react';

export function TechnicalSheetScreen({ userRole }: { userRole?: string }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logoUrl, logoConfig } = useGlobalTheme();
  const isAdmin = userRole === 'admin' || userRole === 'director';

  const [items, setItems] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'app_settings', 'technical'), (docSnap) => {
      if (docSnap.exists() && docSnap.data().items) {
        setItems(docSnap.data().items);
      } else {
        setItems([]);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'app_settings/technical'));
    return () => unsub();
  }, []);

  const handleSave = async () => {
    if (!isAdmin) return;
    setSaving(true);
    try {
      const compressedItems = await Promise.all(
        items.map(async (item) => {
          if (item.photoBase64 && item.photoBase64.startsWith('data:') && item.photoBase64.length > 5000) {
            try {
              const newBase64 = await compressDataUrl(item.photoBase64, {
                maxWidth: 160,
                maxHeight: 160,
                initialQuality: 0.75,
                minQuality: 0.35,
                maxBase64Bytes: 110_000,
              });
              return { ...item, photoBase64: newBase64.length > 150_000 ? '' : newBase64 };
            } catch {
              return { ...item, photoBase64: '' };
            }
          }
          return item;
        })
      );

      await setDoc(doc(db, 'app_settings', 'technical'), { items: compressedItems }, { merge: true });
      setIsEditing(false);
      setItems(compressedItems);
      showToast('Ficha técnica salva com sucesso!', 'success');
    } catch (e: any) {
      showToast('Erro ao salvar ficha técnica: ' + e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
        category: 'Equipe',
        name: 'Nome',
        role: 'Função',
        instagram: '',
        link: '',
        photoBase64: ''
      }
    ]);
  };

  const updateItem = (index: number, field: string, value: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const newItems = [...items];
      [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
      setItems(newItems);
    } else if (direction === 'down' && index < items.length - 1) {
      const newItems = [...items];
      [newItems[index + 1], newItems[index]] = [newItems[index], newItems[index + 1]];
      setItems(newItems);
    }
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const b64 = await compressImageFile(file, {
        maxWidth: 160,
        maxHeight: 160,
        initialQuality: 0.78,
        minQuality: 0.35,
        maxBase64Bytes: 110_000,
      });
      updateItem(index, 'photoBase64', b64);
      showToast('Foto da ficha comprimida com sucesso.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Falha ao carregar imagem.', 'error');
    }
  };

  const groupedItems = items.reduce((acc: any, item: any) => {
    const cat = item.category || 'Equipe';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const categories = Object.keys(groupedItems).sort();

  return (
    <div className="min-h-screen bg-transparent text-white font-sans p-4 md:p-6 pb-24">
      <div className="max-w-4xl mx-auto space-y-8 pt-6 md:pt-8">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-black/80 backdrop-blur-md p-5 md:p-6 border border-cinema-gold/30 rounded-2xl sticky top-4 z-40 shadow-xl">
          <div className="flex items-center gap-4">
            <img
              src={logoUrl}
              alt="SENTIDO SET"
              className={`h-11 sm:h-14 w-auto object-contain rounded-xl border p-1 shrink-0 ${
                logoConfig.previewSurface === 'light'
                  ? 'bg-[#F4F4F6] border-black/15'
                  : 'bg-[#141417]/90 border-white/10'
              }`}
            />
            <div>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-white/60 hover:text-white mb-1 flex items-center gap-2 text-xs uppercase tracking-widest transition-colors min-h-[36px]"
              >
                <ArrowLeft className="w-4 h-4" /> Voltar
              </button>
              <h1 className="text-xl md:text-2xl font-bold uppercase tracking-[0.18em] text-cinema-gold font-title">
                Ficha Técnica
              </h1>
              <p className="text-white/50 text-[10px] tracking-widest uppercase">
                Equipe Oficial · {PROJECT_DETAILS.title} · {PROJECT_DETAILS.company}
              </p>
            </div>
          </div>

          {isAdmin && (
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={addItem}
                    aria-label="Adicionar membro"
                    className="min-h-[44px] px-4 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4 text-white" />
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="min-h-[44px] px-5 py-2.5 bg-cinema-gold hover:opacity-90 text-accent-fg font-bold uppercase tracking-widest text-xs transition-opacity rounded-xl disabled:opacity-50 flex items-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>Salvar</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="min-h-[44px] px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold uppercase tracking-widest text-xs transition-colors rounded-xl flex items-center gap-2"
                >
                  <LayoutGrid className="w-4 h-4" /> Editar Ficha
                </button>
              )}
            </div>
          )}
        </div>

        {/* Categories */}
        {isEditing ? (
          <div className="space-y-6">
            <p className="text-xs text-orange-300 uppercase tracking-widest bg-orange-950/30 p-4 rounded-xl border border-orange-500/30 leading-relaxed">
              Modo Edição Ativo. Cadastre os profissionais de Fora De Quadro por categoria (ex: Direção, Roteiro, Elenco, Arte, Produção). As imagens enviadas são comprimidas automaticamente.
            </p>

            {items.map((item, index) => (
              <div key={item.id} className="bg-black/45 border border-white/15 p-5 md:p-6 rounded-2xl flex flex-col md:flex-row gap-6 relative">
                <div className="flex md:absolute md:top-4 md:right-4 items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => moveItem(index, 'up')}
                    disabled={index === 0}
                    aria-label="Mover para cima"
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center text-white/50 hover:text-white bg-white/5 rounded-lg disabled:opacity-20"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(index, 'down')}
                    disabled={index === items.length - 1}
                    aria-label="Mover para baixo"
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center text-white/50 hover:text-white bg-white/5 rounded-lg disabled:opacity-20"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    aria-label="Remover membro"
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center text-red-400 hover:text-red-300 bg-red-500/10 rounded-lg ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="w-32 shrink-0 flex flex-col gap-2">
                  <label className="w-32 h-32 bg-white/5 rounded-xl border border-white/15 flex items-center justify-center relative overflow-hidden cursor-pointer hover:border-orange-500/50 transition-colors">
                    {item.photoBase64 ? (
                      <img src={item.photoBase64} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-white/25" />
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-black/80 py-1 text-[9px] uppercase font-bold text-white/90 tracking-widest text-center">
                      Trocar Foto
                    </span>
                    <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e, index)} className="hidden" />
                  </label>
                  <input
                    type="text"
                    placeholder="Ou link da foto (URL)"
                    value={item.photoBase64?.startsWith('http') ? item.photoBase64 : ''}
                    onChange={(e) => updateItem(index, 'photoBase64', e.target.value)}
                    className="w-full min-h-[38px] bg-black border border-white/15 text-white px-2.5 py-1.5 rounded-lg text-[10px] outline-none focus:border-orange-500"
                  />
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`tech-cat-${index}`} className="text-[10px] text-white/50 uppercase tracking-widest">Categoria</label>
                    <input
                      id={`tech-cat-${index}`}
                      value={item.category}
                      onChange={e => updateItem(index, 'category', e.target.value)}
                      className="min-h-[44px] bg-black border border-white/15 text-white px-3 py-2 rounded-lg text-sm outline-none focus:border-orange-500"
                      placeholder="ex: Elenco, Roteiro, Direção"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`tech-name-${index}`} className="text-[10px] text-white/50 uppercase tracking-widest">Nome</label>
                    <input
                      id={`tech-name-${index}`}
                      value={item.name}
                      onChange={e => updateItem(index, 'name', e.target.value)}
                      className="min-h-[44px] bg-black border border-white/15 text-white px-3 py-2 rounded-lg text-sm outline-none focus:border-orange-500"
                      placeholder="Nome completo"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`tech-role-${index}`} className="text-[10px] text-white/50 uppercase tracking-widest">Função / Papel</label>
                    <input
                      id={`tech-role-${index}`}
                      value={item.role}
                      onChange={e => updateItem(index, 'role', e.target.value)}
                      className="min-h-[44px] bg-black border border-white/15 text-white px-3 py-2 rounded-lg text-sm outline-none focus:border-orange-500"
                      placeholder="ex: Direção de Arte"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`tech-ig-${index}`} className="text-[10px] text-white/50 uppercase tracking-widest">Instagram (URL)</label>
                    <input
                      id={`tech-ig-${index}`}
                      value={item.instagram}
                      onChange={e => updateItem(index, 'instagram', e.target.value)}
                      className="min-h-[44px] bg-black border border-white/15 text-white px-3 py-2 rounded-lg text-sm outline-none focus:border-orange-500"
                      placeholder="https://instagram.com/..."
                    />
                  </div>
                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label htmlFor={`tech-link-${index}`} className="text-[10px] text-white/50 uppercase tracking-widest">Portfólio / IMDb</label>
                    <input
                      id={`tech-link-${index}`}
                      value={item.link}
                      onChange={e => updateItem(index, 'link', e.target.value)}
                      className="min-h-[44px] bg-black border border-white/15 text-white px-3 py-2 rounded-lg text-sm outline-none focus:border-orange-500"
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </div>
            ))}

            {items.length === 0 && (
              <div className="text-center p-12 border border-dashed border-white/20 rounded-2xl bg-black/30">
                <p className="text-white/55 text-xs uppercase tracking-widest">Nenhum membro cadastrado na ficha técnica.</p>
                <button
                  type="button"
                  onClick={addItem}
                  className="mt-4 min-h-[44px] px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-colors"
                >
                  Adicionar Primeiro Membro
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-12">
            {/* Pinned Leadership & Verified CVs */}
            <section className="space-y-5">
              <h2 className="text-lg font-bold uppercase tracking-widest border-b border-white/10 pb-3 text-cinema-gold font-title flex items-center gap-2">
                <Award className="w-5 h-5" aria-hidden="true" />
                <span>Direção, Roteiro &amp; Coordenação de Set</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {CREW_PROFILES.map((person) => (
                  <article
                    key={person.id}
                    className="bg-black/75 border border-cinema-gold/30 p-5 sm:p-6 rounded-2xl space-y-4 shadow-xl"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cinema-gold font-bold">
                        {person.artisticName}
                      </span>
                      <h3 className="text-base font-bold text-white uppercase tracking-wide mt-0.5">
                        {person.name}
                      </h3>
                      <p className="text-xs text-white/65 mt-1 leading-relaxed">{person.headline}</p>
                    </div>

                    <p className="text-xs text-white/80 leading-relaxed">{person.summary}</p>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-cinema-gold block">
                        Competências em Set
                      </span>
                      <ul className="space-y-1 text-[11px] text-white/75 list-disc pl-4">
                        {person.competencies.slice(0, 4).map((comp, idx) => (
                          <li key={idx}>{comp}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-white/60 block">
                        Créditos &amp; Produções
                      </span>
                      <p className="text-[11px] text-white/75">{person.credits.join(' · ')}</p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex flex-wrap gap-3 text-[11px] text-white/70">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-cinema-gold" aria-hidden="true" />
                        {person.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-cinema-gold" aria-hidden="true" />
                        {person.phone}
                      </span>
                      {person.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-cinema-gold" aria-hidden="true" />
                          {person.email}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Instagram className="w-3.5 h-3.5 text-cinema-gold" aria-hidden="true" />
                        {person.instagram}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {categories.length === 0 ? (
              <div className="text-center p-8 border border-white/10 rounded-2xl bg-black/50">
                <p className="text-white/55 text-xs uppercase tracking-widest">
                  Integrantes adicionais do elenco e equipe técnica podem ser cadastrados via &quot;Editar Ficha&quot;.
                </p>
              </div>
            ) : (
              categories.map((cat: string) => (
                <div key={cat} className="space-y-5">
                  <h2 className="text-lg font-bold uppercase tracking-widest border-b border-white/10 pb-3 text-cinema-gold font-title">
                    {cat}
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {groupedItems[cat].map((item: any) => (
                      <div
                        key={item.id}
                        className="bg-black/60 border border-white/10 p-5 rounded-2xl flex items-center gap-4 hover:bg-black/80 hover:border-white/20 transition-colors"
                      >
                        <div className="w-16 h-16 shrink-0 bg-black rounded-full border-2 border-cinema-gold/30 overflow-hidden shadow-lg">
                          {item.photoBase64 ? (
                            <img src={item.photoBase64} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-white/5 text-white/30 text-2xl font-bold">
                              {(item.name || '?').charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-white truncate">{item.name}</h3>
                          <p className="text-[10px] text-cinema-gold uppercase tracking-widest mb-2 font-mono truncate">
                            {item.role}
                          </p>
                          <div className="flex gap-3">
                            {item.instagram && (
                              <a
                                href={item.instagram}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Instagram de ${item.name}`}
                                className="text-white/50 hover:text-pink-400 transition-colors"
                              >
                                <Instagram className="w-4 h-4" />
                              </a>
                            )}
                            {item.link && (
                              <a
                                href={item.link}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Link externo de ${item.name}`}
                                className="text-white/50 hover:text-blue-400 transition-colors"
                              >
                                <LinkIcon className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}

            {/* Trilha Sonora Oficial */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold uppercase tracking-widest border-b border-white/10 pb-3 text-cinema-gold font-title flex items-center gap-2">
                <Music className="w-5 h-5" aria-hidden="true" />
                <span>Trilha Sonora Oficial</span>
              </h2>
              <SoundtrackPlayer compact />
            </section>

            {/* Rodapé Institucional Oficial */}
            <footer className="bg-black/75 border border-cinema-gold/25 rounded-2xl p-6 space-y-3 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cinema-gold">
                SENTIDO SET PRODUTORA AUDIOVISUAL · Brasil &amp; Portugal
              </p>
              <p className="text-xs text-white/75 leading-relaxed">
                Direção &amp; Roteiro: <strong>Kayoo Infinity&apos;s</strong> · Assistência de Direção &amp; Continuidade: <strong>Yasmim da Silva Schautz</strong>
              </p>
              <p className="text-[11px] text-white/60 leading-relaxed">
                {DOSSIER_OFFICIAL.footer}
              </p>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
}
