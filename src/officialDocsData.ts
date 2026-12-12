export interface OfficialPdfDocument {
  id: string;
  title: string;
  category: 'roteiro' | 'manual' | 'cronograma' | 'continuidade' | 'curriculo' | 'plato';
  summary: string;
  url: string;
}

export const OFFICIAL_SET_PDFS: OfficialPdfDocument[] = [
  {
    id: 'pdf_roteiro_completo',
    title: 'Roteiro Completo — Fora De Quadro (20 Episódios · 34 págs.)',
    category: 'roteiro',
    summary: 'Texto dramático integral oficial de Kayoo Infinity’s para leitura de mesa e gravação.',
    url: '/assets/aistudio/Fora_de_Quadro.pdf_20261212_062451_0000_0f7c6a37.pdf',
  },
  {
    id: 'pdf_cozinha_set',
    title: 'Manual da Cozinha no Set (Atualizado · 20 Pessoas / 72h)',
    category: 'plato',
    summary: 'Grade de 12 refeições, lista definitiva de compras, 8 receitas e rotina de checkout.',
    url: '/assets/aistudio/Manual_Cozinha_Set_Atualizado_d1f878ac.pdf',
  },
  {
    id: 'pdf_manual_integrado',
    title: 'Manual Integrado Fora de Quadro (Pirâmide & Operação)',
    category: 'manual',
    summary: 'Hierarquia de falas em 5 níveis, estrutura narrativa e normas operacionais.',
    url: '/assets/aistudio/Manual_Integrado_Fora_de_Quadro.docx_b58ab6c7.pdf',
  },
  {
    id: 'pdf_cronograma_definitivo',
    title: 'Cronograma Definitivo 72h na Chácara (Sex 18h – Seg 18h)',
    category: 'cronograma',
    summary: 'Distribuição dos 9 sets, convocação presencial/remota e monólogos de segunda-feira.',
    url: '/assets/aistudio/DOC-20261212-WA0003_39a629a0.pdf',
  },
  {
    id: 'pdf_continuidade_arte',
    title: 'Prancheta de Continuidade: Arte, Props & Figurino',
    category: 'continuidade',
    summary: 'Fases visuais de figurino, Kits 1 a 8 da Mala de Arte e conferência cena a cena.',
    url: '/assets/aistudio/DOC-20261212-WA0002_4f75168f.pdf',
  },
  {
    id: 'pdf_pickups_inserts',
    title: 'Checklist de Inserts & Pickups (31 Itens · Set 9)',
    category: 'continuidade',
    summary: 'Inserts de tela, wild tracks, objetos críticos e pickups finais.',
    url: '/assets/aistudio/DOC-20261212-WA0004_7fdeec0a.pdf',
  },
  {
    id: 'pdf_dossie_sentido_set',
    title: 'Dossiê Oficial SENTIDO SET (Brasil & Portugal)',
    category: 'manual',
    summary: 'Identidade de marca, estética visual, ecossistema transmídia e plano internacional.',
    url: '/assets/aistudio/DOC-20261212-WA0007.pdf_20261212_055243_0000_c17648d2.pdf',
  },
  {
    id: 'pdf_cv_kayoo',
    title: "Currículo Audiovisual — Kayoo Infinity's",
    category: 'curriculo',
    summary: 'Créditos de direção, roteiro, world-building e atuação da SENTIDO SET.',
    url: '/assets/aistudio/_Curr_culum_Audiovisual____Kayoo_Infinity_s_5a1ce51c.pdf',
  },
  {
    id: 'pdf_cv_yasmim',
    title: 'Currículo — Yasmim da Silva Schautz',
    category: 'curriculo',
    summary: 'Assistência de direção, continuidade e operação de claquete.',
    url: '/assets/aistudio/Curr_culo_Yasmim_b4e573b8.pdf',
  },
];
