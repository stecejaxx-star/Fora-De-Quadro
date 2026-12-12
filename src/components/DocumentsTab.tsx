import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  Receipt,
  FileSignature,
  FolderOpen,
  Plus,
  Search,
  Upload,
  ExternalLink,
  Download,
  Trash2,
  Eye,
  X,
  Lock,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { OFFICIAL_SET_PDFS } from '../officialDocsData';
import { compressImageFile } from '../utils/imageCompression';
import { formatBytesCompact, sanitizeMediaOrDocUrl } from '../utils/tabLogic';
import { useToast } from './ToastProvider';

export type DocumentCategory =
  | 'nota_fiscal'
  | 'contrato'
  | 'set_material'
  | 'roteiro_anexo';

export interface ProductionDocRecord {
  id: string;
  title: string;
  category: DocumentCategory;
  notes?: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  fileUrl: string;
  uploaderId: string;
  uploaderName: string;
  uploaderRole?: string;
  createdAt?: any;
}

const CATEGORY_LABELS: Record<DocumentCategory, string> = {
  nota_fiscal: 'Nota Fiscal',
  contrato: 'Termo / Contrato',
  set_material: 'Material de Set',
  roteiro_anexo: 'Anexo de Roteiro',
};

export function DocumentsTab({
  userRole,
  accentClass = 'text-cinema-gold',
}: {
  userRole: string;
  accentClass?: string;
}) {
  const { showToast, confirmAction } = useToast();
  const isAdmin = userRole === 'admin' || userRole === 'director';
  const [docsList, setDocsList] = useState<ProductionDocRecord[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | DocumentCategory>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string; fileType: string } | null>(
    null
  );

  // Upload Composer
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('nota_fiscal');
  const [notes, setNotes] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('link/https');
  const [fileSizeBytes, setFileSizeBytes] = useState(0);
  const [fileUrl, setFileUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let unsubs: Array<() => void> = [];
    const clearSubs = () => {
      unsubs.forEach((fn) => fn());
      unsubs = [];
    };

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      clearSubs();
      if (!user) {
        setDocsList([]);
        return;
      }

      if (isAdmin) {
        const q = query(
          collection(db, 'production_documents'),
          orderBy('createdAt', 'desc'),
          limit(100)
        );
        const u = onSnapshot(
          q,
          (snap) => {
            setDocsList(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<ProductionDocRecord, 'id'>),
              }))
            );
          },
          (error) => handleFirestoreError(error, OperationType.LIST, 'production_documents')
        );
        unsubs.push(u);
      } else {
        const ownMap = new Map<string, ProductionDocRecord>();
        const sharedMap = new Map<string, ProductionDocRecord>();
        const syncMerged = () => {
          const combined = new Map<string, ProductionDocRecord>([...sharedMap, ...ownMap]);
          const arr = Array.from(combined.values()).sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() || 0;
            const tb = b.createdAt?.toMillis?.() || 0;
            return tb - ta;
          });
          setDocsList(arr);
        };

        const qOwn = query(
          collection(db, 'production_documents'),
          where('uploaderId', '==', user.uid),
          limit(50)
        );
        const qShared = query(
          collection(db, 'production_documents'),
          where('category', 'in', ['set_material', 'roteiro_anexo']),
          limit(50)
        );

        unsubs.push(
          onSnapshot(
            qOwn,
            (snap) => {
              ownMap.clear();
              snap.docs.forEach((d) =>
                ownMap.set(d.id, { id: d.id, ...(d.data() as Omit<ProductionDocRecord, 'id'>) })
              );
              syncMerged();
            },
            (error) => handleFirestoreError(error, OperationType.LIST, 'production_documents/own')
          )
        );

        unsubs.push(
          onSnapshot(
            qShared,
            (snap) => {
              sharedMap.clear();
              snap.docs.forEach((d) =>
                sharedMap.set(d.id, { id: d.id, ...(d.data() as Omit<ProductionDocRecord, 'id'>) })
              );
              syncMerged();
            },
            (error) => handleFirestoreError(error, OperationType.LIST, 'production_documents/shared')
          )
        );
      }
    });

    return () => {
      clearSubs();
      unsubAuth();
    };
  }, [isAdmin]);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (file.type.startsWith('image/')) {
        const b64 = await compressImageFile(file, {
          maxWidth: 1400,
          maxHeight: 1600,
          initialQuality: 0.84,
          maxBase64Bytes: 640_000,
        });
        setFileName(file.name.slice(0, 200));
        setFileType('image/jpeg');
        setFileSizeBytes(b64.length);
        setFileUrl(b64);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 150));
        }
        showToast('Comprovante/imagem otimizado para envio seguro.', 'success');
        return;
      }

      const isAllowedDoc =
        file.type === 'application/pdf' ||
        file.type === 'text/plain' ||
        file.name.toLowerCase().endsWith('.pdf') ||
        file.name.toLowerCase().endsWith('.txt');

      if (!isAllowedDoc) {
        showToast(
          'Formato não suportado diretamente. Envie PDF, TXT, foto do documento ou link HTTPS (Google Drive).',
          'info'
        );
        return;
      }

      if (file.size > 620_000) {
        showToast(
          'PDF maior que 600 KB: envie o link compartilhado (Google Drive) ou uma foto legível.',
          'info'
        );
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        setFileName(file.name.slice(0, 200));
        setFileType(file.type || 'application/pdf');
        setFileSizeBytes(file.size);
        setFileUrl(res);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^.]+$/, '').slice(0, 150));
        }
        showToast('Documento carregado e pronto para salvar.', 'success');
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      showToast(err?.message || 'Falha ao ler arquivo.', 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      showToast('Entre com sua conta autorizada para enviar documentos.', 'error');
      return;
    }

    const cleanTitle = title.trim().slice(0, 180);
    const safeUrl = sanitizeMediaOrDocUrl(fileUrl, [
      'data:image/',
      'data:application/pdf',
      'data:text/plain',
    ]);
    if (!cleanTitle || !safeUrl) {
      showToast('Preencha o título e anexe um arquivo ou link HTTPS válido.', 'error');
      return;
    }
    if (safeUrl.length > 940_000) {
      showToast('Arquivo excede o limite de armazenamento direto. Use um link HTTPS.', 'error');
      return;
    }

    const docId = `doc_${Date.now()}_${user.uid.slice(0, 6).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    setIsUploading(true);
    try {
      await setDoc(doc(db, 'production_documents', docId), {
        title: cleanTitle,
        category,
        notes: notes.trim().slice(0, 1200),
        fileName: (fileName || cleanTitle).slice(0, 200),
        fileType: (fileType || 'link/https').slice(0, 120),
        fileSizeBytes: Number.isFinite(fileSizeBytes) ? fileSizeBytes : 0,
        fileUrl: safeUrl,
        uploaderId: user.uid,
        uploaderName: (user.email?.split('@')[0] || 'Equipe').slice(0, 100),
        uploaderRole: (userRole || 'cast').slice(0, 40),
        createdAt: serverTimestamp(),
      });
      setTitle('');
      setNotes('');
      setFileName('');
      setFileSizeBytes(0);
      setFileType('link/https');
      setFileUrl('');
      setIsComposerOpen(false);
      showToast('Documento registrado com segurança.', 'success');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, `production_documents/${docId}`);
      showToast('Erro ao enviar documento: ' + (err?.message || 'permissão negada'), 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDoc = async (docItem: ProductionDocRecord) => {
    const canDelete = isAdmin || auth.currentUser?.uid === docItem.uploaderId;
    if (!canDelete) return;
    const confirmed = await confirmAction({
      title: 'Remover Documento',
      message: `Deseja excluir "${docItem.title}" do cofre de produção?`,
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, 'production_documents', docItem.id));
      showToast('Documento removido.', 'info');
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, `production_documents/${docItem.id}`);
      showToast('Erro ao remover documento.', 'error');
    }
  };

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return docsList.filter((d) => {
      if (categoryFilter !== 'ALL' && d.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        (d.notes || '').toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q) ||
        d.uploaderName.toLowerCase().includes(q)
      );
    });
  }, [docsList, categoryFilter, searchTerm]);

  const getCategoryIcon = (cat: DocumentCategory) => {
    if (cat === 'nota_fiscal') return Receipt;
    if (cat === 'contrato') return FileSignature;
    if (cat === 'set_material') return FolderOpen;
    return FileText;
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold uppercase tracking-widest ${accentClass}`}>
            Cofre de Documentos &amp; Materiais
          </h2>
          <p className="text-xs text-white/60 mt-1">
            Notas fiscais, termos de contrato, materiais de set e PDFs oficiais de Fora De Quadro
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsComposerOpen((prev) => !prev)}
          className="min-h-[44px] px-5 bg-cinema-gold text-accent-fg font-bold uppercase tracking-widest text-xs rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{isComposerOpen ? 'Fechar Envio' : 'Enviar Documento / Nota'}</span>
        </button>
      </div>

      {!isAdmin && (
        <div className="bg-[#0e0e0e] border border-white/10 rounded-xl p-4 flex items-center gap-3 text-xs text-white/75">
          <Lock className="w-4 h-4 text-cinema-gold shrink-0" aria-hidden="true" />
          <span>
            Privacidade ativa: notas fiscais e contratos enviados por você ficam visíveis apenas para você e para a Direção. Materiais de Set são compartilhados com toda a equipe.
          </span>
        </div>
      )}

      {/* Upload Form */}
      {isComposerOpen && (
        <form
          onSubmit={handleSaveDoc}
          className="bg-[#0d0d0d] border border-cinema-gold/35 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-title" className="block text-xs text-white/60 uppercase mb-1.5">
                Título do Documento
              </label>
              <input
                id="doc-title"
                type="text"
                required
                maxLength={180}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Nota Fiscal Mercado Platô ou Termo de Uso de Imagem"
                className="w-full min-h-[44px] bg-black border border-white/15 rounded-lg px-3.5 text-sm text-white focus:border-cinema-gold outline-none"
              />
            </div>

            <div>
              <label htmlFor="doc-cat" className="block text-xs text-white/60 uppercase mb-1.5">
                Categoria
              </label>
              <select
                id="doc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full min-h-[44px] bg-black border border-white/15 rounded-lg px-3 text-sm text-white focus:border-cinema-gold outline-none"
              >
                <option value="nota_fiscal">Nota Fiscal / Reembolso</option>
                <option value="contrato">Termo / Contrato de Elenco ou Locação</option>
                <option value="set_material">Material de Set (Compartilhado)</option>
                <option value="roteiro_anexo">Anexo de Roteiro / Continuidade</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="doc-url" className="block text-xs text-white/60 uppercase">
              Arquivo (Foto de nota/contrato, PDF até 600 KB) ou Link HTTPS
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="doc-url"
                type="text"
                value={fileUrl.startsWith('data:') ? `${fileName} (${formatBytesCompact(fileSizeBytes)})` : fileUrl}
                onChange={(e) => {
                  setFileUrl(e.target.value);
                  setFileName('Link Externo');
                  setFileType('link/https');
                  setFileSizeBytes(0);
                }}
                placeholder="https://drive.google.com/... ou selecione o arquivo ao lado"
                className="flex-1 min-h-[44px] bg-black border border-white/15 rounded-lg px-3.5 text-sm text-white focus:border-cinema-gold outline-none"
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/*,application/pdf,text/plain,.pdf,.txt"
                className="hidden"
                onChange={handleFilePick}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-[44px] px-4 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 shrink-0"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Selecionar Arquivo</span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="doc-notes" className="block text-xs text-white/60 uppercase mb-1.5">
              Observações / Valor / Referência (opcional)
            </label>
            <textarea
              id="doc-notes"
              maxLength={1200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Compra de açougue para almoço de sábado, CPF/CNPJ na nota..."
              className="w-full h-20 bg-black border border-white/15 rounded-lg p-3 text-sm text-white focus:border-cinema-gold outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isUploading}
              className="min-h-[44px] px-6 bg-cinema-gold text-accent-fg font-bold uppercase tracking-widest text-xs rounded-xl hover:opacity-90 disabled:opacity-50"
            >
              {isUploading ? 'Enviando...' : 'Salvar Documento'}
            </button>
            <button
              type="button"
              onClick={() => setIsComposerOpen(false)}
              className="min-h-[44px] px-5 bg-white/10 hover:bg-white/15 text-white font-bold uppercase tracking-widest text-xs rounded-xl"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Sent Documents List */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'ALL', label: `Todos (${docsList.length})` },
                { id: 'nota_fiscal', label: 'Notas Fiscais' },
                { id: 'contrato', label: 'Contratos' },
                { id: 'set_material', label: 'Materiais de Set' },
                { id: 'roteiro_anexo', label: 'Anexos' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 transition-colors ${
                  categoryFilter === cat.id
                    ? 'bg-cinema-gold text-accent-fg'
                    : 'bg-[#0d0d0d] border border-white/10 text-white/70 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Buscar documentos enviados"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar nota, contrato ou remetente..."
              className="w-full min-h-[40px] bg-[#0d0d0d] border border-white/15 rounded-xl pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-cinema-gold outline-none"
            />
          </div>
        </div>

        {filteredDocs.length === 0 ? (
          <div className="bg-[#0d0d0d] border border-white/10 rounded-xl p-8 text-center text-xs text-white/55">
            Nenhum documento enviado nesta categoria ainda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredDocs.map((docItem) => {
              const Icon = getCategoryIcon(docItem.category);
              const safeHref = sanitizeMediaOrDocUrl(docItem.fileUrl);
              const canDelete = isAdmin || auth.currentUser?.uid === docItem.uploaderId;
              const isDataImage = docItem.fileUrl.startsWith('data:image/');

              return (
                <article
                  key={docItem.id}
                  className="bg-[#0d0d0d] border border-white/10 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider">
                      <span className={`font-bold flex items-center gap-1.5 ${accentClass}`}>
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{CATEGORY_LABELS[docItem.category]}</span>
                      </span>
                      <span className="font-mono tabular-nums text-white/55">
                        {formatBytesCompact(docItem.fileSizeBytes)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug">{docItem.title}</h3>
                    <p className="text-[11px] text-white/50">
                      Enviado por {docItem.uploaderName} · {docItem.fileName}
                    </p>
                    {docItem.notes && (
                      <p className="text-xs text-white/75 leading-relaxed pt-1">{docItem.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                    {safeHref && (isDataImage || docItem.fileUrl.startsWith('data:application/pdf')) && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            title: docItem.title,
                            url: safeHref,
                            fileType: docItem.fileType,
                          })
                        }
                        className="min-h-[38px] px-3.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Visualizar</span>
                      </button>
                    )}
                    {safeHref && (
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={docItem.fileUrl.startsWith('data:') ? docItem.fileName : undefined}
                        className="min-h-[38px] px-3.5 bg-cinema-gold/15 hover:bg-cinema-gold/25 border border-cinema-gold/40 rounded-lg text-xs font-bold uppercase tracking-wider text-cinema-gold flex items-center gap-1.5"
                      >
                        {docItem.fileUrl.startsWith('data:') ? (
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{docItem.fileUrl.startsWith('data:') ? 'Baixar' : 'Abrir Link'}</span>
                      </a>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteDoc(docItem)}
                        className="min-h-[38px] px-3 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5 ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Excluir</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Official Bundled PDFs Library */}
      <section className="space-y-4 pt-2 border-t border-white/10">
        <div>
          <h3 className={`text-sm font-bold uppercase tracking-widest ${accentClass}`}>
            Acervo Oficial do Set (9 PDFs Originais)
          </h3>
          <p className="text-xs text-white/55 mt-0.5">
            Consulte ou baixe a qualquer momento os manuais, o cronograma e o roteiro em PDF.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {OFFICIAL_SET_PDFS.map((pdf) => {
            const safePdfUrl = sanitizeMediaOrDocUrl(pdf.url) || '#';
            return (
              <div
                key={pdf.id}
                className="bg-[#0d0d0d] border border-white/10 rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cinema-gold">
                    {pdf.category}
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {pdf.title}
                  </h4>
                  <p className="text-xs text-white/65 leading-relaxed">{pdf.summary}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                  <a
                    href={safePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[38px] flex-1 bg-white/10 hover:bg-white/20 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Abrir PDF</span>
                  </a>
                  <a
                    href={safePdfUrl}
                    download
                    className="min-h-[38px] px-3.5 bg-cinema-gold/15 hover:bg-cinema-gold/25 border border-cinema-gold/40 rounded-lg text-[11px] font-bold uppercase tracking-wider text-cinema-gold flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Baixar</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewDoc.title}
        >
          <div className="max-w-4xl w-full bg-[#0d0d0d] border border-white/15 rounded-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
              <h3 className="text-sm font-bold text-white truncate">{previewDoc.title}</h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label="Fechar pré-visualização"
                className="min-h-[40px] min-w-[40px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 bg-black overflow-auto flex items-center justify-center p-3">
              {previewDoc.url.startsWith('data:image/') ? (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[76vh] w-auto object-contain"
                />
              ) : (
                <iframe
                  src={previewDoc.url}
                  title={previewDoc.title}
                  className="w-full h-[75vh] bg-white rounded-lg border-0"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
