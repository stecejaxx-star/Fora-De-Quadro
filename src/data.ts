import luaPortrait from './assets/images/lua_portrait_1797048367483.jpg';
import marceloPortrait from './assets/images/marcelo_portrait_1797048367003.jpg';
import phoneWallpaper from './assets/images/phone_wallpaper_1797048366852.jpg';

export const PROP_ASSETS = {
  phoneWallpaper,
  luaPortrait,
  marceloPortrait,
};

export const SENTIDO_ASSETS = {
  logoObsidian: '/assets/aistudio/PhotoRoom-20261127_151445_577858c2.png',
  cliff45Wallpaper: '/assets/aistudio/1796155200286_b7452f1b.jpg',
};

export interface CrewProfileData {
  id: string;
  name: string;
  artisticName: string;
  headline: string;
  location: string;
  phone: string;
  email?: string;
  instagram: string;
  summary: string;
  competencies: string[];
  credits: string[];
}

export const CREW_PROFILES: CrewProfileData[] = [
  {
    id: 'kayoo',
    name: 'Caique José da Silva Schautz',
    artisticName: "Kayoo Infinity's",
    headline: 'Roteirista · Script Doctor · Continuísta · Assistente de Direção · Preparador de Elenco · Ator',
    location: 'Guarulhos / São Paulo – SP',
    phone: '(11) 93618-3713',
    email: 'stecejaxx@gmail.com',
    instagram: '@kayooinfinity',
    summary:
      'Criador e showrunner focado no desenvolvimento de propriedades intelectuais (IPs), projetos seriados, jogos e longas-metragens. Atua da concepção de mundos complexos (world-building) e estrutura dramática até suporte técnico e criativo em set, especializado em suspense, thriller urbano, drama e realismo poético.',
    competencies: [
      'Roteiro & Dramaturgia: criação de bíblias, argumentos e roteiros para ficção e séries com foco em ritmo e subtexto.',
      'Script Doctoring: revisão estrutural, fortalecimento de arcos dramáticos e otimização de diálogos.',
      'Atuação em Set (Continuísta e AD): controle de continuidade técnica/narrativa, apoio direto à direção e cronograma.',
      'Direção de Atores & Atuação: condução de ensaios, preparação emocional e interpretação em papéis protagonistas.',
      'World-Building & Transmídia: universo expandido, ARG, mapas conceituais e aplicativos de apoio à rodagem.',
      'Composição & Trilha Sonora: cantor e compositor para construção de identidade auditiva original.',
    ],
    credits: ['Fora De Quadro (Novela Vertical)', 'Histórias que Conectam', 'A Última Entrega', 'Quando a Fé Termina'],
  },
  {
    id: 'yasmim',
    name: 'Yasmim da Silva Schautz',
    artisticName: 'Yasmim Schautz',
    headline: 'Assistente de Direção · Continuidade · Operadora de Claquete',
    location: 'Guarulhos – São Paulo / SP',
    phone: '(11) 9 7276-0021',
    instagram: '@yasmim_schautz',
    summary:
      'Assistente de Direção (AD), Assistente de Continuidade e Operadora de Claquete com sólida experiência em sets de cinema e projetos seriados. Especialista em otimização do tempo no set, gestão de cronogramas, ordens do dia e sincronia técnica de cena para montagem e pós-produção.',
    competencies: [
      'Assistência de Direção (AD): mediação serena entre direção, equipe técnica e elenco mantendo cronogramas precisos.',
      'Operação de Claquete & Sincronia Técnica: organização de metadados de cena e agilidade direta para montagem.',
      'Assistência de Continuidade: vigilância de figurino, objetos de arte, eixo de câmera e racord entre diárias.',
      'Ordens do Dia & Logística de Set: controle operacional para rodagens intensivas sem estourar janelas de descanso.',
    ],
    credits: ['Fora De Quadro (Novela Vertical)', 'A Última Entrega', 'Quando a Fé Termina'],
  },
];

export const PROJECT_DETAILS = {
  title: 'Fora De Quadro',
  subtitle: 'Novela Vertical · 20 Episódios · 19 Personagens · 72h na Chácara',
  author: "Kayoo Infinity's",
  company: 'SENTIDO SET',
  director: "Kayoo Infinity's",
  production: 'SENTIDO SET',
  email: 'stecejaxx@gmail.com',
  phone: '(11) 93618-3713',
  instagram: '@kayooinfinity',
  city: 'Guarulhos / São Paulo – SP',
  country: 'Brazil',
};

export const AI_DEFAULT_KNOWLEDGE = `Você é o Assistente Oficial da novela vertical "Fora De Quadro", escrita por Kayoo Infinity's e produzida pela SENTIDO SET.
Detalhes do projeto:
- Formato: Novela Vertical (9:16), 20 episódios divididos em 4 blocos dramáticos, com 19 personagens estruturados em 5 níveis de pirâmide de falas.
- Premissa: Lua Mendes (24), influenciadora carismática, tem sua privacidade invadida durante transmissões ao vivo por @Observador_00 — que conhece detalhes fora do enquadramento da câmera. Enquanto o empresário Caio e a marca de Helena pressionam por audiência, o técnico Rogério encontra uma microescuta e descobre a clonagem de Wi-Fi via repetidor portátil. Marcelo, um ex-colega da 8ª série, reaparece como "amigo prestativo de TI" e se infiltra no apartamento, até Lua flagrar o repetidor no casaco dele (Ep 16), obter respaldo dos empresários Arthur & Camila (Ep 19) e armar a live de desmascaramento com o Moderador acionando o SINAL VERDE para a polícia prender Marcelo ao vivo (Ep 20).
- Operação de Rodagem: 72h contínuas na Chácara (Sexta 18h a Segunda 18h), sem gravações de madrugada, divididas em 8 sets e finalizando na segunda-feira com monólogos individuais e ensaio fotográfico para os 19 atores.`;

export interface CastMemberData {
  id: string;
  level: number;
  name: string;
  actor: string;
  role: string;
  appearances: string;
  avgLines: string;
  totalLines: string;
  wardrobe: string;
  description: string;
  photoBase64?: string;
  deleted: boolean;
  pinned: boolean;
}

export const CAST: CastMemberData[] = [
  {
    id: '1',
    level: 1,
    name: 'Lua Mendes',
    actor: 'A definir (Protagonista)',
    role: 'Lua Mendes · Protagonista (Nível 1)',
    appearances: '20 / 20 Episódios (Eps 01 a 20)',
    avgLines: '6 a 9 falas/ep',
    totalLines: '~140 falas',
    wardrobe: 'Eps 01-05: Croppeds pastel e make de live; Eps 06-15: Moletons sóbrios; Eps 16-20: Alfaiataria marcante e batom vermelho.',
    description: 'Eixo dramático principal (24 anos). Influenciadora carismática que sofre ataques digitais e físicos de @Observador_00, recupera sua autonomia e lidera estrategicamente a armadilha na live do Ep 20.',
    photoBase64: luaPortrait,
    deleted: false,
    pinned: true,
  },
  {
    id: '2',
    level: 2,
    name: 'Marcelo (@Observador_00)',
    actor: 'A definir (Antagonista)',
    role: 'Marcelo / @Observador_00 · Antagonista (Nível 2)',
    appearances: '12 / 20 Episódios (Eps 01, 03, 05 chat/áudio; Eps 11 a 20 presencial)',
    avgLines: '4 a 7 falas/ep',
    totalLines: '~60 falas',
    wardrobe: 'Camisas neutras (cinza/azul), óculos armação fina, sapatênis e casaco com bolsos profundos para o repetidor Wi-Fi.',
    description: 'Ex-colega da 8ª série (25 anos). Inicia como ameaça anônima no chat, clona o roteador com um repetidor portátil e se infiltra como amigo de TI prestativo até o surto e prisão ao vivo.',
    photoBase64: marceloPortrait,
    deleted: false,
    pinned: true,
  },
  {
    id: '3',
    level: 3,
    name: 'Caio',
    actor: 'Núcleo Suporte Direto',
    role: 'Caio · Empresário de Lua (Nível 3)',
    appearances: '8 Episódios (Eps 02, 03, 05, 08, 11, 14, 18, 20)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~30 falas',
    wardrobe: 'Camisa social dobrada no cotovelo, relógio marcante e calça sarja.',
    description: 'Empresário (28 anos) focado em métricas e alcance comercial. Tenta transformar a invasão em engajamento e entra em conflito com Rafael e Dra. Beatriz.',
    deleted: false,
    pinned: false,
  },
  {
    id: '4',
    level: 3,
    name: 'Dra. Beatriz',
    actor: 'Núcleo Suporte Direto',
    role: 'Dra. Beatriz · Psicóloga / Terapeuta (Nível 3)',
    appearances: '8 Episódios (Eps 04, 07, 10, 12, 13, 15, 17, 19)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~28 falas',
    wardrobe: 'Estilo sereno e profissional, tons neutros suaves para chamadas de vídeo e sessões.',
    description: 'Psicóloga (42 anos) que atende Lua em momentos críticos. Identifica o padrão de cerco psicológico de Marcelo e orienta Lua a retomar a própria voz.',
    deleted: false,
    pinned: false,
  },
  {
    id: '5',
    level: 3,
    name: 'Rafael',
    actor: 'Núcleo Suporte Direto',
    role: 'Rafael · Irmão Mais Velho / Protetor (Nível 3)',
    appearances: '8 Episódios (Eps 06, 09, 12, 14, 15, 17, 18, 20)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~30 falas',
    wardrobe: 'Jaqueta jeans ou couro sintético, camiseta preta básica e bota.',
    description: 'Pilar familiar e protetor físico (29 anos). Desconfia de Caio e de Marcelo, investiga o entorno com Bruno e coordena a entrada tática da polícia no Ep 20.',
    deleted: false,
    pinned: false,
  },
  {
    id: '6',
    level: 3,
    name: 'Rogério',
    actor: 'Núcleo Suporte Direto',
    role: 'Rogério · Técnico de Segurança & TI (Nível 3)',
    appearances: '8 Episódios (Eps 05, 06, 11, 13, 16, 17, 19, 20)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~26 falas',
    wardrobe: 'Camiseta polo neutra, colete utilitário com bolsos de ferramentas e crachá técnico.',
    description: 'Especialista em segurança cibernética (40 anos). Descobre a microescuta, a clonagem do roteador, instala logs ocultos e valida a prova pericial do repetidor.',
    deleted: false,
    pinned: false,
  },
  {
    id: '7',
    level: 4,
    name: 'Bruno',
    actor: 'Núcleo Tensão & Mídia',
    role: 'Bruno · Ex-namorado (Nível 4)',
    appearances: '6 Episódios (Eps 04, 07, 08, 12, 14, 20)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~18 falas',
    wardrobe: 'Visual casual urbano em tons escuros.',
    description: 'Ex-namorado de Lua (26 anos). Torna-se suspeito inicial no lobby do prédio, mas ajuda Rafael ao avistar o rapaz de óculos vigiando a janela de Lua.',
    deleted: false,
    pinned: false,
  },
  {
    id: '8',
    level: 4,
    name: 'Helena',
    actor: 'Núcleo Tensão & Mídia',
    role: 'Helena · Representante da Marca (Nível 4)',
    appearances: '6 Episódios (Eps 03, 05, 08, 11, 14, 18)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~16 falas',
    wardrobe: 'Blazer estruturado, salto e acessórios sofisticados.',
    description: 'Executiva da marca patrocinadora (35 anos). Suspende campanhas e pressiona Lua e Caio por estabilidade de imagem e transparência sob risco de rescisão.',
    deleted: false,
    pinned: false,
  },
  {
    id: '9',
    level: 4,
    name: 'Arthur',
    actor: 'Núcleo Luxo',
    role: 'Arthur · Empresário de Luxo (Nível 4)',
    appearances: '6 Episódios (Eps 08, 11, 14, 18, 19, 20)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~17 falas',
    wardrobe: 'Roupas de linho em tons claros (branco/bege) e estética sofisticada.',
    description: 'Empreendedor de cosméticos limpos e bem-estar (38 anos). Propõe linha societária milionária na chácara, recusa suborno do stalker e apoia a live decisiva.',
    deleted: false,
    pinned: false,
  },
  {
    id: '10',
    level: 4,
    name: 'Camila',
    actor: 'Núcleo Luxo',
    role: 'Camila · Empresária de Luxo (Nível 4)',
    appearances: '6 Episódios (Eps 08, 11, 14, 18, 19, 20)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~17 falas',
    wardrobe: 'Linho contemporâneo claro e joias discretas.',
    description: 'Sócia-proprietária e investidora (36 anos). Garante a blindagem jurídica e o suporte de segurança para Lua enfrentar Marcelo ao vivo no Ep 20.',
    deleted: false,
    pinned: false,
  },
  {
    id: '11',
    level: 4,
    name: 'Léo Vasconcelos',
    actor: 'Núcleo Mídia',
    role: 'Léo Vasconcelos · Jornalista de Fofocas (Nível 4)',
    appearances: '6 Episódios (Eps 04, 09, 10, 14, 17, 19)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~18 falas',
    wardrobe: 'Camisa casual de repórter e microfone acoplado.',
    description: 'Repórter sensacionalista de TV e portais. Recebe vazamentos de Dona Neide e publica notas incendiárias que alimentam a crise pública de Lua.',
    deleted: false,
    pinned: false,
  },
  {
    id: '12',
    level: 4,
    name: 'Moderador das Lives',
    actor: 'Núcleo Digital',
    role: 'Moderador · Controle de Live (Nível 4)',
    appearances: '6 Episódios (Eps 01, 03, 06, 13, 18, 20)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~16 falas',
    wardrobe: 'Headset, camisa escura operacional diante do notebook de moderação.',
    description: 'Filtra ataques no chat ao vivo e registra cortes de haters. No Ep 20, espelha o áudio da live para a polícia no hall e aciona o comando SINAL VERDE.',
    deleted: false,
    pinned: false,
  },
  {
    id: '13',
    level: 4,
    name: 'Bianca',
    actor: 'Núcleo Mídia',
    role: 'Bianca · Influenciadora Rival (Nível 4)',
    appearances: '6 Episódios (Eps 02, 06, 10, 14, 16, 19)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~15 falas',
    wardrobe: 'Figurino fashionista marcante com maquiagem editorial de câmera.',
    description: 'Influenciadora oportunista que grava vídeos e reacts irônicos debochando de Lua e incitando mutirões de cancelamento.',
    deleted: false,
    pinned: false,
  },
  {
    id: '14',
    level: 5,
    name: 'Clara',
    actor: 'Núcleo Digital',
    role: 'Clara · Influenciadora Humilde (Nível 5)',
    appearances: '5 Episódios (Eps 02, 07, 10, 15, 19)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~12 falas',
    wardrobe: 'Tons quentes e acolhedores, iluminação caseira suave.',
    description: 'Criadora de conteúdo inspirada por Lua. Envia mensagens carinhosas e apoio público durante toda a crise, servindo de contraponto positivo.',
    deleted: false,
    pinned: false,
  },
  {
    id: '15',
    level: 5,
    name: 'Hater / Perfil Crítico',
    actor: 'Núcleo Digital',
    role: 'Hater · Perfil Crítico Viral (Nível 5)',
    appearances: '5 Episódios (Eps 03, 07, 11, 13, 17)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~11 falas',
    wardrobe: 'Streetwear escuro e iluminação de quarto com LED frio.',
    description: 'Criador de cortes polêmicos que acusa Lua de forjar a invasão para ganhar audiência e puxa mutirões contra ela.',
    deleted: false,
    pinned: false,
  },
  {
    id: '16',
    level: 5,
    name: '@Luanáticos_Oficial',
    actor: 'Núcleo Digital',
    role: 'Fã Dedicado · @Luanáticos_Oficial (Nível 5)',
    appearances: '5 Episódios (Eps 01, 05, 09, 15, 19)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~12 falas',
    wardrobe: 'Camiseta personalizada / moletom casual com setup de fã-clube.',
    description: 'Lidera a defesa nas redes, rastreia o servidor local de @Observador_00 e cruza os horários dos ataques com quem estava por perto de Lua.',
    deleted: false,
    pinned: false,
  },
  {
    id: '17',
    level: 5,
    name: 'Vizinho 1',
    actor: 'Núcleo Condomínio',
    role: 'Vizinho 1 · Morador Curioso (Nível 5)',
    appearances: '5 Episódios (Eps 02, 05, 11, 13, 16)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~11 falas',
    wardrobe: 'Roupa casual de condomínio e coleira de cachorro.',
    description: 'Morador do andar (50 anos). Testemunha o rapaz de boné descendo a escada de serviço, quedas de Wi-Fi e a presença frequente de Marcelo.',
    deleted: false,
    pinned: false,
  },
  {
    id: '18',
    level: 5,
    name: 'Dona Neide',
    actor: 'Núcleo Condomínio',
    role: 'Dona Neide · Vizinha 2 Fofoqueira (Nível 5)',
    appearances: '5 Episódios (Eps 04, 09, 12, 15, 18)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~11 falas',
    wardrobe: 'Cardigã confortável e celular sempre à mão no corredor.',
    description: 'Moradora fofoqueira (55 anos). Espia pela fresta da porta e vaza áudios sobre a vida privada de Lua diretamente para o jornalista Léo Vasconcelos.',
    deleted: false,
    pinned: false,
  },
  {
    id: '19',
    level: 5,
    name: 'Entregador de Delivery',
    actor: 'Núcleo Externo',
    role: 'Entregador de Delivery (Nível 5)',
    appearances: '5 Episódios (Eps 02, 06, 08, 12, 17)',
    avgLines: '4 a 5 falas/ep',
    totalLines: '~10 falas',
    wardrobe: 'Uniforme neutro de entregas, capacete/boné e bag térmica.',
    description: 'Entrega encomendas sem remetente ("pra acompanhar o café da manhã", foto do corredor) que geram sobressalto na porta de Lua.',
    deleted: false,
    pinned: false,
  },
];

export {
  type SceneData,
  SCENES,
  type ContinuitySceneRow,
  CONTINUITY_SCENE_ROWS,
  type PickupChecklistItem,
  type PickupChecklistSection,
  PICKUPS_CHECKLIST_SECTIONS,
} from './productionScheduleData';


export const BIBLE = {
  title: 'Bíblia do Ator — Fora De Quadro (9:16)',
  intro: 'Este thriller psicológico foi desenhado nativamente para tela vertical (9:16). O terror nasce da intimidade do celular e daquilo que escapa ao enquadramento da câmera ("fora de quadro").',
  sections: [
    {
      title: '1. Núcleo Psicológico: Protagonista & Antagonista',
      type: 'list',
      items: [
        {
          title: 'LUA MENDES (Nível 1 · 20 Eps)',
          content: 'Desejo: Recuperar paz, segurança e autonomia sobre sua imagem e sua casa. Medo: Ser desacreditada como "biscoiteira" enquanto perde o controle de sua própria intimidade. Máscara: Sorriso luminoso de live até o colapso e a retomada fria no espelho (Ep 16).',
        },
        {
          title: 'MARCELO / @OBSERVADOR_00 (Nível 2 · 12 Eps)',
          content: 'Desejo: Possuir exclusividade emocional e vigilância total sobre Lua desde a 8ª série. Medo: Ser rejeitado ou exposto diante de todos como o garoto invisível que nunca aceitou um "não". Máscara: Amigo manso de TI que só perde a compostura quando encurralado ao vivo (Ep 20).',
        },
        {
          title: 'NÚCLEO DE SUPORTE & PRESSÃO (Níveis 3–5)',
          content: 'Caio (métricas a qualquer custo) vs. Rafael & Dra. Beatriz (proteção real e saúde mental); Rogério (precisão técnica e prova material); Arthur & Camila (elegância e blindagem financeira); Léo, Bianca & Hater (linchamento digital).',
        },
      ],
    },
    {
      title: '2. Fisicalidade e Direção de Câmara Vertical (9:16)',
      type: 'list',
      items: [
        {
          title: 'Zonas de Contato na Lente (9:16)',
          content: 'Na live, Lua fala diretamente com a lente (eixo dos olhos); fora da live, seus olhares fogem para cantos fora de quadro (janela esquerda, fresta da porta, bolso do casaco). Nunca quebrar o eixo vertical ao operar os celulares cenográficos.',
        },
        {
          title: 'Curva Vocal & Respiração',
          content: 'Bloco 1: voz projetada e alegre na live contrastando com sussurros tensos fora dela. Bloco 3: respiração curta e cautela disfarçada diante de Marcelo. Bloco 4: corte vocal gélido e firmeza absoluta no Ep 20.',
        },
        {
          title: 'Direção de Olhar no Banheiro (Ep 16)',
          content: 'Cena "A Virada no Espelho": o tremor nas mãos dá lugar à imobilidade cirúrgica. Ao limpar a lágrima e encarar o próprio reflexo, nasce a estrategista.',
        },
      ],
    },
    {
      title: '3. Arco Dramático por Blocos (Episódios 01 a 20)',
      type: 'table',
      headers: ['Bloco', 'Episódios', 'Estado de Lua', 'Ação de Marcelo / @Observador_00'],
      rows: [
        ['Bloco 1 · A Invasão', 'Eps 01 – 05', 'Desconfiança inicial -> Pavor no corredor', 'Vigia fora do quadro, envia caneca e caixa preta, clona Wi-Fi'],
        ['Bloco 2 · O Cerco', 'Eps 06 – 10', 'Isolamento, paranoia com Bruno, exaustão', 'Instiga mídia/haters e prepara reencontro "casual" na cafeteria'],
        ['Bloco 3 · O Infiltrado', 'Eps 11 – 15', 'Falsa segurança -> Descoberta silenciosa (Ep 11)', 'Entra no sofá (pizza/sopa), chantageia 24h e finge ajudar na rede'],
        ['Bloco 4 · A Virada', 'Eps 16 – 20', 'Coleta prova no casaco (Ep 16) -> Armadilha ao vivo', 'Cai na isca da live final, surta ao vivo e é preso após SINAL VERDE'],
      ],
    },
  ],
};

export const MANIFESTO = {
  title: 'Manifesto da Produção — SENTIDO SET & Kayoo Infinity’s',
  quote:
    'Se o público vê apenas o recorte perfeito do celular, o verdadeiro suspense acontece exatamente no que fica fora de quadro.',
  sections: [
    {
      title: '1. Linguagem de Thriller Vertical (Fora De Quadro)',
      content:
        'Fora De Quadro nasce desenhada para o enquadramento 9:16 — tratando o smartphone simultaneamente como palco de exposição pública e instrumento de cerco psicológico. Cada notificação na tela, oscilação de Wi-Fi ou reflexo fora do ângulo da câmera carrega o mesmo peso dramático de uma cena clássica de perseguição.',
      bullets: [
        'Verdade Digital em Cena: Chats ao vivo, áudios com eco, links de SMS e alertas de moderação acontecem em tempo real diante da lente — nunca substituídos por telas apagadas ou colagens genéricas na pós-produção.',
        'Estrutura de Alta Tensão: 20 episódios divididos em 4 blocos dramáticos contínuos (A Invasão, O Cerco, O Infiltrado e A Virada), mantendo gancho ascendente do Ep 01 ao clímax policial no Ep 20.',
        'Coletividade dos 19 Papéis: Da protagonista Lua Mendes e do antagonista Marcelo aos reacts de mídia, fãs, haters e vizinhos, a pirâmide de 5 níveis constrói um ecossistema vivo onde a ameaça digital transborda para o mundo físico.',
      ],
    },
    {
      title: '2. Planejamento de Bastidores & Divulgação das Filmagens (72h na Chácara)',
      intro:
        'A estratégia de comunicação da SENTIDO SET transforma os 4 dias de imersão na chácara em uma vitrine contínua de expectativa e autoridade visual — sem revelar o desfecho do stalker antes da estreia:',
      type: 'list',
      items: [
        {
          title: 'Fase 1 · Aquecimento & Diário de Chegada (Sexta 18h – 00h)',
          content:
            'Captação vertical (Reels/Shorts/TikTok) do desembarque de equipamentos, montagem da iluminação noturna prática na Sala e Suíte Premium e reação orgânica do elenco no jantar de boas-vindas. Foco estético no mistério das primeiras gravações noturnas (Eps 01, 03, 11 e 16) mantendo o celular de cena protegido contra spoilers.',
        },
        {
          title: 'Fase 2 · Ritmo de Set & Bastidores dos 8 Cenários (Sábado e Domingo)',
          content:
            'Drops diários mostrando a transição entre os sets internos (Sala Integrada, Quarto, Mesa Gourmet e Clímax Ep 20) e áreas externas (Varanda Gourmet, Garagem e Jardins). Registros curtos da equipe conferindo os 9 objetos de arte (caneca lascada, caixa preta, urso de pelúcia, repetidor Wi-Fi) para engajar teorias de pista do público.',
        },
        {
          title: 'Fase 3 · Dia de Ouro: Monólogos Individuais & Ensaio na Piscina (Segunda 07h30 – 18h)',
          content:
            'Com o descanso noturno preservado no domingo (zero madrugadas), a segunda-feira é integralmente dedicada ao material promocional e portfólio dos 19 atores sob luz natural: captação de 19 monólogos individuais nos cenários iluminados da chácara e sessão fotográfica profissional (3 fotos por intérprete no deck da piscina de 60 mil litros, gramados e varanda gourmet) para alimentar anúncios de elenco, pôsteres e imprensa.',
        },
        {
          title: 'Fase 4 · Embargo de Clímax & Funil Pós-Estreia',
          content:
            'Proibição rigorosa de publicar imagens do arrombamento policial ou da virada no casaco (Ep 16 / Ep 20) durante a rodagem. O material de bastidores do clímax é reservado exclusivamente para pós-exibição do Episódio 20, somado ao quadro interativo de pistas da Comunidade no aplicativo.',
        },
      ],
    },
    {
      title: '3. Como Kayoo Infinity’s Projetou o Ecossistema Inteligente de Set',
      content:
        'Ao conceber Fora De Quadro em Guarulhos / São Paulo, Caique José da Silva Schautz ("Kayoo Infinity’s") — roteirista, script doctor, continuísta e preparador de elenco à frente da SENTIDO SET — resolveu um gargalo crítico das novelas verticais: rodar dezenas de inserções digitais e trocas de cena em apenas 72 horas sem travar a câmera esperando efeitos de pós-produção.',
      bullets: [
        'Sincronização em Tempo Real (App Set -> Celulares Cenográficos): A direção dispara comandos diretos do App Set para o Celular da Lua (/celular) e para o Celular do Marcelo / Módulo Insert (/celular-marcelo e /insert), eliminando telas apagadas e colagens artificiais na edição.',
        'Câmera Real Dentro da Rede Social Fictícia (LUME Live): O celular da protagonista abre a câmera física do aparelho atrás de uma interface viva de streaming — permitindo reações orgânicas aos comentários do elenco, queda de audiência (de 55.4K até 1 espectador no Ep 01), ligações com eco (Ep 03) e alertas do @Observador_00.',
        'Módulo Insert Duplo (Moderação Ep 20 + Celular do Marcelo Ep 11): Atendimento simultâneo ao notebook policial com comando SINAL VERDE e ao pop-up oculto na mesa durante a cena da pizza, com contador limpo de 3s para closes de câmera.',
        'Direção, Continuidade & Operação Integrada: Apoiado na coordenação de set, claquete e continuidade de Yasmim da Silva Schautz (AD/Continuidade em obras como A Última Entrega e Quando a Fé Termina), o aplicativo centraliza Bíblia 9:16, Manual de 72h, Pirâmide dos 19 Papéis, Estudo de Elenco e Validador Público de Certificados (/validar).',
      ],
    },
    {
      title: '4. Código de Conduta, Segurança em Set & Continuidade',
      content:
        'Toda a equipe técnica e o elenco atuam sob coordenação direta da SENTIDO SET, preservando silêncio absoluto nas tomadas de suspense (Eps 01, 03, 11, 16 e 20), uso correto do modo avião + Wi-Fi nos celulares cenográficos e conferência rigorosa da lista de 9 adereços antes de liberar cada set.',
    },
  ],
};

export interface MealRow {
  refeicao: string;
  horario: string;
  dias: string;
  observacao: string;
}

export const MEAL_SCHEDULE: MealRow[] = [
  {
    refeicao: 'Café da Manhã',
    horario: '07:30 – 08:15',
    dias: 'Sábado, Domingo e Segunda',
    observacao: 'Abertura das diárias antes do primeiro set às 08:15.',
  },
  {
    refeicao: 'Almoço',
    horario: '12:30 – 13:30',
    dias: 'Sábado, Domingo e Segunda',
    observacao: 'Pausa de 1h entre os sets da manhã e da tarde.',
  },
  {
    refeicao: 'Café da Tarde',
    horario: '16:30 – 17:00',
    dias: 'Sábado, Domingo e Segunda',
    observacao: 'Pausa técnica; na Segunda marca a despedida antes do checkout.',
  },
  {
    refeicao: 'Jantar',
    horario: '20:00 – 21:00',
    dias: 'Sexta, Sábado e Domingo',
    observacao: 'Na Sexta atua como jantar de boas-vindas antes do bloco noturno.',
  },
];

export interface ScheduleBlock {
  horario: string;
  setLocal: string;
  cenasOuAtividade: string;
  elencoNecessario: string;
  isMealOrRest?: boolean;
}

export interface ScheduleDay {
  id: 'sexta' | 'sabado' | 'domingo' | 'segunda';
  title: string;
  hours: string;
  subtitle: string;
  blocks: ScheduleBlock[];
}

export const MASTER_SCHEDULE_DAYS: ScheduleDay[] = [
  {
    id: 'sexta',
    title: 'Sexta-Feira · Chegada & Bloco Noturno',
    hours: '18:00 – 00:00',
    subtitle: 'Set 1: Apartamento de Lua (Eps 01, 03, 05, 11, 12 e 16).',
    blocks: [
      {
        horario: '18:00 – 19:30',
        setLocal: 'Chácara (Geral)',
        cenasOuAtividade: 'Chegada da equipe e elenco, descarregamento, acomodação nos 4 quartos e briefing geral.',
        elencoNecessario: 'Equipe + Lua, Marcelo',
      },
      {
        horario: '19:30 – 20:00',
        setLocal: 'Sets Internos',
        cenasOuAtividade: 'Montagem da iluminação prática noturna (Sala, Cozinha, Quarto, Banheiro e Hall).',
        elencoNecessario: 'Equipe Técnica',
      },
      {
        horario: '20:00 – 21:00',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Jantar de Boas-Vindas.',
        elencoNecessario: 'Todos presentes',
        isMealOrRest: true,
      },
      {
        horario: '21:00 – 00:00',
        setLocal: 'Set 1: Sala / Quarto / Banheiro / Hall (Noite)',
        cenasOuAtividade:
          'EP1_C1 (Sala: live inicial), EP1_C2 (Hall: caixa preta/bilhete), EP3_C1 (Quarto/Corredor: abajur + chamada eco), EP5_C1 (Sala: Caçando o Hater ao Vivo), EP11_C1 (Sala: Pizza + flagra celular Marcelo), EP12_C3 (Quarto/Cozinha: áudio 24h + sopa), EP16_C1 (Cozinha: repetidor no casaco), EP16_C2 (Banheiro: A Virada no Espelho).',
        elencoNecessario: 'Lua, Marcelo (+ Áudio/Telas remotas Moderador/Fã Ep 01/05)',
      },
    ],
  },
  {
    id: 'sabado',
    title: 'Sábado · Diária Principal de Interiores & Clímax Ep 20',
    hours: '07:30 – 23:00',
    subtitle: 'Sets 2, 3, 4 e Set 5 (Clímax Final Ep 20).',
    blocks: [
      {
        horario: '07:30 – 08:15',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Café da Manhã.',
        elencoNecessario: 'Equipe + Elenco do dia',
        isMealOrRest: true,
      },
      {
        horario: '08:15 – 12:30',
        setLocal: 'Set 2: Int. Sala / Banheiro (Apartamento Lua)',
        cenasOuAtividade:
          'EP2_C1 / EP2_C3 (vaso, café e caneca nova), EP4_C2 / EP7_C1 (sessões Dra. Beatriz), EP5_C2 (varredura Rogério + Vizinho 1), EP6_C1 (logger, foto corredor, chegada Rafael), EP8_C2 / EP9_C2 (Bruno fone / Fã-clube), EP10_C2 / EP13_C2 (TV entrevista / Moderador), EP13_C1 (detector sinal), EP15_C1 / EP15_C2 (Dra. Beatriz / quebra de segurança), EP17_C1 / EP17_C2 (prova técnica / envio à polícia), EP18_C2 / EP19_C1 / EP19_C3 (café tenso + preparação da live final).',
        elencoNecessario: 'Lua, Marcelo, Rogério, Rafael, Vizinho 1, Entregador, Dona Neide, Dra. Beatriz',
      },
      {
        horario: '12:30 – 13:30',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Almoço.',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
      {
        horario: '13:30 – 16:30',
        setLocal: 'Set 3: Int. Hall / Corredor / Porta',
        cenasOuAtividade:
          'EP2_C2 / EP11_C2 (pacote pardo + Vizinho 1 com cachorro + Rogério), EP4_C3 / EP9_C1 (fofocas Dona Neide + Rafael), EP7_C2 / EP12_C1 / EP12_C2 (porta vidro portaria, briga Lua/Bruno e alerta Rafael/Bruno).',
        elencoNecessario: 'Lua, Rafael, Bruno, Rogério, Entregador, Vizinho 1, Dona Neide',
      },
      {
        horario: '16:30 – 17:00',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Café da Tarde.',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
      {
        horario: '17:00 – 20:00',
        setLocal: 'Set 4: Cafeteria & Sala de Reunião',
        cenasOuAtividade:
          'EP3_C2 / EP8_C1 / EP14_C1 / EP18_C1 (Cafeteria e reuniões de pressão comercial Lua, Caio e Helena), EP10_C3 / EP11_C3 (Cafeteria reencontro 8ª série + reunião online / saída com casaco).',
        elencoNecessario: 'Lua, Caio, Helena, Marcelo (corte Dona Neide Ep 18)',
      },
      {
        horario: '20:00 – 21:00',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Jantar.',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
      {
        horario: '21:00 – 23:00',
        setLocal: 'Set 5: Sala Principal (Clímax Final - Noite)',
        cenasOuAtividade:
          'EP20_C1 a EP20_C4 (Live final, exposição do repetidor no casaco, surto de Marcelo, comando SINAL VERDE e arrombamento policial).',
        elencoNecessario: 'Lua, Marcelo, Rafael, 2 Policiais [Moderador, Caio e Bruno remotamente/tela]',
      },
    ],
  },
  {
    id: 'domingo',
    title: 'Domingo · Externas, Mídia & Inserts (Sem Madrugada)',
    hours: '07:30 – 22:00',
    subtitle: 'Sets 6, 7, 8 e Set 9 (Inserts & Pickups) com descanso total às 22:00.',
    blocks: [
      {
        horario: '07:30 – 08:15',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Café da Manhã.',
        elencoNecessario: 'Equipe + Elenco',
        isMealOrRest: true,
      },
      {
        horario: '08:15 – 12:30',
        setLocal: 'Set 6: Varanda Gourmet, Painel Mídia & Sala Apê',
        cenasOuAtividade:
          'EP4_C1 (Manhã · Ext. Varanda Gourmet: Arthur e Camila recebem Lua), EP10_C1 (Manhã · Ext. Estúdio/Painel: Léo entrevista Arthur e Camila), EP19_C2 (Tarde · Int. Sala do Apê A Surpresa: Arthur, Camila e Advogado assinam blindagem jurídica).',
        elencoNecessario: 'Lua, Arthur, Camila, Léo Vasconcelos, Advogado',
      },
      {
        horario: '12:30 – 13:30',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Almoço.',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
      {
        horario: '13:30 – 16:30',
        setLocal: 'Set 7: Ext. Calçada / Garagem (Sombra)',
        cenasOuAtividade: 'EP14_C2 (Diálogo tenso de Rafael e Bruno observados ao fundo por Marcelo).',
        elencoNecessario: 'Rafael, Bruno, Marcelo',
      },
      {
        horario: '16:30 – 17:00',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Café da Tarde.',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
      {
        horario: '17:00 – 20:00',
        setLocal: 'Set 8: Núcleo Mídia & Reacts (Jardins / Fundos Neutros)',
        cenasOuAtividade:
          'Gravação em bloco dos vídeos de feed, DMs, reacts e videochamadas de todo o núcleo digital e suporte.',
        elencoNecessario: 'Bianca, Clara, Hater, Fã Dedicado, Léo Vasconcelos, Dra. Beatriz, Caio e Moderador',
      },
      {
        horario: '20:00 – 21:00',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Jantar.',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
      {
        horario: '21:00 – 22:00',
        setLocal: 'Set 9: Inserts & Pickups (Bancada / Sets Diversos)',
        cenasOuAtividade:
          'Checklist integral de Inserts de Notebook, Telas de Celular, Planos Detalhe de Objetos/Mãos e Wild Tracks de áudio.',
        elencoNecessario: 'Equipe Técnica + Dublê de Mão',
      },
      {
        horario: '22:00 – 07:30',
        setLocal: 'Quartos da Chácara',
        cenasOuAtividade: 'Descanso completo nos quartos (sem madrugada).',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
    ],
  },
  {
    id: 'segunda',
    title: 'Segunda-Feira · Monólogos, Ensaio & Checkout',
    hours: '07:30 – 18:00',
    subtitle: 'Dia de Ouro: Material de portfólio, fotos oficiais e encerramento.',
    blocks: [
      {
        horario: '07:30 – 08:15',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Café da Manhã.',
        elencoNecessario: 'Todos os 19 atores + Equipe',
        isMealOrRest: true,
      },
      {
        horario: '08:15 – 12:30',
        setLocal: 'Sets da Chácara (Luz Natural)',
        cenasOuAtividade: 'Monólogos Individuais de portfólio com luz natural para cada intérprete.',
        elencoNecessario: 'Todos os 19 atores',
      },
      {
        horario: '12:30 – 13:30',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Almoço de Encerramento.',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
      {
        horario: '13:30 – 16:00',
        setLocal: 'Piscina (60 mil L), Gramado e Varanda Gourmet',
        cenasOuAtividade: 'Ensaio Fotográfico Profissional de divulgação (3 fotos por ator).',
        elencoNecessario: 'Todos os 19 atores',
      },
      {
        horario: '16:00 – 16:30',
        setLocal: 'Áreas Diversas',
        cenasOuAtividade: 'Pickups Rápidos / Sobras de Fotos e conferência final de pendências antes da desmontagem.',
        elencoNecessario: 'Equipe Técnica + Pendências',
      },
      {
        horario: '16:30 – 17:00',
        setLocal: 'Área Gourmet',
        cenasOuAtividade: 'Café da Tarde & Despedida.',
        elencoNecessario: 'Todos',
        isMealOrRest: true,
      },
      {
        horario: '17:00 – 18:00',
        setLocal: 'Chácara (Geral)',
        cenasOuAtividade: 'Conferência de equipamentos, mala de arte e checkout oficial às 18:00.',
        elencoNecessario: 'Equipe & Produção SENTIDO SET',
      },
    ],
  },
];

export interface CallSheetRow {
  dia: string;
  presencial: string;
  remotoOuTela: string;
}

export const CALL_SHEET_MATRIX: CallSheetRow[] = [
  {
    dia: 'Sexta (18:00 – 00:00)',
    presencial: 'Lua, Marcelo',
    remotoOuTela: 'Moderador (chat privado Ep 01), Fã Dedicado (chat Ep 01)',
  },
  {
    dia: 'Sábado (07:30 – 23:00)',
    presencial:
      'Lua, Marcelo, Caio, Helena, Rafael, Rogério, Bruno, Vizinho 1, Dona Neide, Entregador, 2 Policiais (clímax Ep 20)',
    remotoOuTela:
      'Dra. Beatriz (chamadas de vídeo; se gravar ao vivo no set, convocar no Sábado), Moderador (painéis Ep 13/18/20)',
  },
  {
    dia: 'Domingo (07:30 – 22:00)',
    presencial:
      'Lua, Marcelo, Arthur, Camila, Advogado (Ep 19), Rafael, Bruno, Bianca, Clara, Hater, Fã Dedicado, Léo Vasconcelos',
    remotoOuTela:
      'Gravação das telas e áudios de Dra. Beatriz, Caio e Moderador (caso não captadas no Sábado)',
  },
  {
    dia: 'Segunda (07:30 – 18:00)',
    presencial: 'TODOS OS 19 ATORES DO ELENCO PRINCIPAL',
    remotoOuTela: 'Não aplicável (foco em monólogos solo e ensaio fotográfico)',
  },
];

export interface ContinuityCostumeRow {
  nucleo: string;
  diretriz: string;
}

export const CONTINUITY_COSTUME_GUIDE: ContinuityCostumeRow[] = [
  {
    nucleo: 'Lua (24) · Protagonista',
    diretriz:
      'Fase 1 (Eps 01–05): Look impecável de live — croppeds em tons pastel, jeans cintura alta, maquiagem iluminada e cabelo alinhado. Fase 2 (Eps 06–15): Cerco psicológico — moletons sóbrios, cabelo preso sem acabamento, olheiras leves (ou corretivo pesado em reuniões). Fase 3 (Eps 16–20): Virada de poder — roupão na cena do banheiro (Ep 17) e vestido/conjunto de alfaiataria marcante com batom vermelho na live final (Ep 20).',
  },
  {
    nucleo: 'Marcelo (25) · Antagonista',
    diretriz:
      'Estilo Camaleão: Camisas neutras (cinza/azul), calça discreta, sapatênis, óculos de armação fina. Peça-chave: Casaco com bolso interno profundo para esconder o repetidor portátil de Wi-Fi (Eps 11, 16, 20). Ep 20 (Clímax): Figurino fica desalinhado durante o surto e a imobilização policial.',
  },
  {
    nucleo: 'Caio (28) & Helena (35) · Núcleo Comercial',
    diretriz:
      'Caio (Empresário): Camisa social com manga dobrada no cotovelo, calça sarja, relógio marcante. Helena (Marca): Blazer estruturado, salto e acessórios corporativos sofisticados (Eps 03, 08, 11, 14, 18).',
  },
  {
    nucleo: 'Arthur (38) & Camila (36) · Empresários de Luxo',
    diretriz:
      'Estilo Chic Contemporâneo: Roupas de linho em tons claros (branco, off-white, bege/areia), joias discretas e estética sofisticada de bem-estar (Eps 04, 10, 19).',
  },
  {
    nucleo: 'Rafael (29) & Bruno (26) · Irmão & Ex-namorado',
    diretriz:
      'Rafael (Irmão): Jaqueta jeans ou de couro sintético, camiseta básica preta, bota e mochila (Ep 06 em diante). Bruno (Ex): Visual casual urbano (jaqueta/camiseta escura) — aparece apressado na portaria e calçada.',
  },
  {
    nucleo: 'Rogério (40) & Dra. Beatriz (42) · Suporte Técnico/Saúde',
    diretriz:
      'Rogério (Técnico TI): Camiseta polo neutra, colete utilitário com bolsos de ferramentas e crachá técnico. Dra. Beatriz (Psicóloga): Blusa/blazer leve em tom neutro, óculos discretos (enquadramento de videochamada).',
  },
  {
    nucleo: 'Núcleo Mídia & Fãs (Bianca, Clara, Léo, Hater, Fã, Mod)',
    diretriz:
      'Bianca (Rival): Visual fashionista marcante. Clara (Humilde): Tons quentes e acolhedores. Léo Vasconcelos (Jornalista): Camisa casual de repórter/estúdio. Hater, Fã & Moderador: Casual urbano.',
  },
  {
    nucleo: 'Núcleo Prédio & Polícia (Vizinho 1, Dona Neide, Entregador, Policiais, Advogado)',
    diretriz:
      'Vizinho 1 (50): Roupa casual de condomínio + guia de cachorro (Ep 02). Dona Neide (55): Roupas de casa/corredor. Entregador (22): Uniforme/mochila de delivery. 2 Policiais (Ep 20): Farda/colete tático e algemas. Advogado (Ep 19): Terno.',
  },
];

export const CHACARA_LOCATIONS: Array<{ area: string; detalhes: string }> = [
  {
    area: 'Sala Integrada com Cozinha Completa',
    detalhes: 'Apartamento de Lua (sofá, bancada/ilha, mesa, luminárias, cortina).',
  },
  {
    area: 'Suíte Premium com Banheira',
    detalhes: 'Quarto de Lua (cama, estante, armário) e Banheiro (espelho para Ep 16/17).',
  },
  {
    area: 'Varanda Gourmet (Forno/Churrasqueira)',
    detalhes: 'Cenário de luxo para Arthur & Camila (Ep 04) e Cafeteria/Reuniões.',
  },
  {
    area: 'Garagem (6 carros), Fachada, Piscina (60 mil L) & Gramado',
    detalhes: 'Portaria/calçada, reacts de mídia, monólogos e fotos.',
  },
];

export const MALA_DE_ARTE_KITS: Array<{ kit: string; itens: string }> = [
  {
    kit: 'Kit 1 — Canecas (Eps 01/02)',
    itens: '1 caneca com borda traseira lascada + 1 caneca NOVA idêntica sem lasca.',
  },
  {
    kit: 'Kit 2 — Caixa & Bilhete (Ep 01)',
    itens: "Caixa preta pequena + bilhete impresso ('Você fica ainda mais bonita...').",
  },
  {
    kit: 'Kit 3 — Vaso & Limpeza (Ep 02)',
    itens: 'Vaso de cerâmica quebrável + pano de prato + vassoura/pá de segurança.',
  },
  {
    kit: 'Kit 4 — Entregas (Eps 02/06/08/17)',
    itens: 'Pacotes e envelopes pardos de delivery + foto impressa do corredor.',
  },
  {
    kit: 'Kit 5 — Quarto & Tensão (Ep 03)',
    itens: 'Urso de pelúcia de aniversário + abajur portátil para o corredor.',
  },
  {
    kit: 'Kit 6 — Espionagem (Eps 05/11/16/20)',
    itens: 'Repetidor portátil Wi-Fi com LEDs + maleta/detector de sinal de Rogério.',
  },
  {
    kit: 'Kit 7 — Comida em Cena (Eps 03/04/11/12)',
    itens: 'Caixa de pizza + taças + pote térmico com sopa + copo de café + suco natural.',
  },
  {
    kit: 'Kit 8 — Estúdio & Jurídico (Eps 01–20)',
    itens: 'Ring light grande, tripé, notebook moderação, pasta executiva (Ep 19) e algemas (Ep 20).',
  },
];



export const DOSSIER_OFFICIAL = {
  tagline: 'O QUE ACONTECE QUANDO O PERIGO ESTÁ LOGO ALÉM DA BORDA DA TELA?',
  metrics: [
    { label: '20 Episódios', detail: 'Formato vertical 9:16' },
    { label: '19 Personagens', detail: 'Elenco em 5 Níveis' },
    { label: '72 Horas', detail: 'Chácara & Apartamento' },
    { label: 'BR + Portugal', detail: 'Estreia luso-brasileira' },
  ],
  narrativeBlocks: [
    {
      block: 'Bloco 1 (Eps 01–05)',
      title: 'A Fresta Digital',
      summary:
        'Uma live aparentemente leve revela que o invasor conhece objetos e ângulos fora do quadro da câmera, culminando na detecção de microescuta e rede clonada.',
    },
    {
      block: 'Bloco 2 (Eps 06–10)',
      title: 'O Cerco Social',
      summary:
        'Pressão comercial, ataques coordenados de mídia e desconfiança no condomínio isolam Lua enquanto um rosto do passado surge na cafeteria.',
    },
    {
      block: 'Bloco 3 (Eps 11–15)',
      title: 'O Infiltrado',
      summary:
        'Dentro do próprio apartamento, o antagonista oferece ajuda técnica enquanto estreita o controle psicológico e dispara chantagens anônimas.',
    },
    {
      block: 'Bloco 4 (Eps 16–20)',
      title: 'A Virada no Quadro',
      summary:
        'Lua coleta a prova física no casaco, aciona a polícia cibernética em segredo e usa a própria transmissão ao vivo para derrubar o stalker.',
    },
  ],
  roadmap: [
    {
      marco: 'Marco 1 · Rodagem em Janeiro (72h)',
      detail: 'Imersão contínua na Chácara (Sexta 18h a Segunda 18h) cobrindo todos os 9 sets sem madrugadas.',
    },
    {
      marco: 'Marco 2 · Edição & Trilha Original',
      detail: 'Montagem 9:16 dos 20 episódios, inserts sincronizados e masterização de "O Olho do Outro Lado" e "Qual o Meu Nome".',
    },
    {
      marco: 'Marco 3 · Estreia Digital (Brasil)',
      detail: 'Lançamento estratégico nas plataformas verticais com quadro interativo de pistas no aplicativo.',
    },
    {
      marco: 'Marco 4 · Lançamento em Portugal',
      detail: 'Expansão internacional luso-brasileira levando a marca SENTIDO SET e a dramaturgia vertical à Europa.',
    },
  ],
  branding: [
    { name: 'Sombra Noturna', hex: '#141417', role: 'Fundo principal e profundidade cinematográfica' },
    { name: 'Branco Óptico', hex: '#F4F4F6', role: 'Tipografia e áreas claras de contraste de logotipos' },
    { name: 'Vermelho Obturador', hex: '#D62839', role: 'Sinal REC, urgência e alertas @Observador_00' },
    { name: 'Ouro Crepúsculo', hex: '#C8A97E', role: 'Sofisticação autoral e destaques de direção' },
  ],
  fonts: [
    { name: 'Arbutus (700)', role: 'Títulos dramáticos e letreiros de destaque' },
    { name: 'Alata (400)', role: 'Interface, leitura fluida de roteiros e chamadas' },
    { name: 'Audiowide (400)', role: 'Dados técnicos, cronômetro de set e sinais LUME' },
  ],
  differentials: [
    {
      title: 'Lançamento Internacional em Portugal',
      desc: 'Projeto concebido para atravessar fronteiras desde o dia um, conectando público de língua portuguesa no Brasil e em Portugal.',
    },
    {
      title: 'App Exclusivo da Live da Lua',
      desc: 'Ecossistema proprietário desenvolvido para set e audiência, eliminando telas mortas e entregando realismo em cena.',
    },
    {
      title: 'Trilha Sonora Original',
      desc: 'Tema oficial "O Olho do Outro Lado" (e faixa "Qual o Meu Nome") compostas para ampliar a identidade do thriller.',
    },
    {
      title: 'Eficiência Operacional em 72h',
      desc: 'Planejamento cirúrgico por locação e cor de figurino com 19 personagens distribuídos em pirâmide equilibrada.',
    },
  ],
  ecosystem: [
    {
      audience: 'Marcas & Patrocinadores',
      value: 'Product placement orgânico em estúdio, cosméticos e tecnologia dentro do formato mobile de maior retenção.',
    },
    {
      audience: 'Investidores & Plataformas',
      value: 'Propriedade Intelectual enxuta, gravada em 72h com 20 episódios seriados de alto gancho de retenção.',
    },
    {
      audience: 'O Público',
      value: 'Experiência transmídia com mural de pistas, trilha sonora e interações em primeira pessoa da protagonista.',
    },
    {
      audience: 'Participantes (Elenco & Equipe)',
      value: 'Monólogos solo de portfólio, 3 fotos profissionais por ator, créditos e certificado artístico validável online.',
    },
  ],
  footer:
    'SENTIDO SET PRODUTORA AUDIOVISUAL • Guarulhos / São Paulo – SP • Brasil & Portugal • WhatsApp Produção: (11) 93618-3713 | E-mail: stecejaxx@gmail.com',
};

export const MANUAL = {
  title: 'Manual Integrado de Produção, Elenco e Decopagem',
  vision: 'NOVELA VERTICAL: FORA DE QUADRO · 20 EPISÓDIOS · 19 PERSONAGENS · 72H NA CHÁCARA (SEXTA 18H A SEGUNDA 18H).',
  sections: [
    {
      title: '1. Pirâmide de Falas e Hierarquia de Elenco (19 Personagens)',
      type: 'table',
      headers: ['Nível', 'Categoria & Personagens', 'Aparições (Eps)', 'Média Falas/Ep', 'Total Estimado'],
      rows: [
        ['Nível 1', 'Protagonista (Lua Mendes)', '20 / 20', '6 a 9 falas', '~140 falas'],
        ['Nível 2', 'Antagonista (Marcelo / @Observador_00)', '12 / 20', '4 a 7 falas', '~60 falas'],
        ['Nível 3', 'Suporte Direto (Caio, Dra. Beatriz, Rafael, Rogério)', '8 / 20', '4 a 5 falas', '~29 falas (cada)'],
        ['Nível 4', 'Tensão, Mídia & Marcas (Bruno, Helena, Arthur, Camila, Léo, Moderador, Bianca)', '6 / 20', '4 a 5 falas', '~17 falas (cada)'],
        ['Nível 5', 'Contextual / Periférico (Vizinho 1, Dona Neide, Fã, Hater, Clara, Entregador)', '5 / 20', '4 a 5 falas', '~12 falas (cada)'],
      ],
    },
    {
      title: '2. Blocos Narrativos (Episódios 01 a 20)',
      type: 'list',
      items: [
        {
          title: 'Bloco 1 (Eps 01 a 05) — A Invasão & A Pressão Comercial',
          content: 'Primeira invasão na live com comentários sobre a caneca lascada e cortina; caixa preta na porta; pressão de Caio e Helena; entrada de Dra. Beatriz; varredura de Rogério detectando microescuta e Wi-Fi clonado.',
        },
        {
          title: 'Bloco 2 (Eps 06 a 10) — O Círculo de Suspeitos & Exposição na Mídia',
          content: 'Bruno vira suspeito; Bianca e Hater puxam cancelamento; Dona Neide vaza áudios para Léo Vasconcelos; Rafael chega para proteger Lua; Arthur & Camila propõem contrato de luxo; Marcelo se reaproxima na cafeteria.',
        },
        {
          title: 'Bloco 3 (Eps 11 a 15) — O Infiltrado & A Falsa Segurança',
          content: 'Marcelo frequenta o apartamento (pizza no Ep 11, flagra da notificação oculta, sopa no Ep 12 após chantagem de 24h); Bruno e Rafael desconfiam; @Luanáticos_Oficial cruza logs.',
        },
        {
          title: 'Bloco 4 (Eps 16 a 20) — A Chantagem, A Armadilha & A Queda Final',
          content: 'Lua grava o repetidor no casaco de Marcelo (Ep 16 - Banheiro); envia prova à polícia (Ep 17); recebe blindagem de Arthur & Camila + Advogado (Ep 19); lidera a live final e o Moderador dá o SINAL VERDE para os 2 Policiais efetuarem a prisão (Ep 20).',
        },
      ],
    },
    {
      title: '3. Plano Operacional de Rodagem (72h na Chácara · Sets 1 a 9)',
      type: 'checklist',
      id: 'cronograma_72h',
      items: [
        'SEXTA (18:00 – 00:00) | Chegada, Briefing, Iluminação Noturna, Jantar (20h) e Set 1 Noturno (21h–00h): EP1_C1, EP1_C2, EP3_C1, EP5_C1, EP11_C1, EP12_C3, EP16_C1 e EP16_C2.',
        'SÁBADO (07:30 – 23:00) | Set 2 Sala/Banheiro (08h15–12h30), Set 3 Corredor/Hall (13h30–16h30), Set 4 Cafeteria/Reunião (17h–20h) e Set 5 Clímax EP20_C1 a C4 com SINAL VERDE e 2 Policiais (21h–23h).',
        'DOMINGO (07:30 – 22:00) | Set 6 Varanda/Painel/Sala Advogado (08h15–12h30), Set 7 Calçada/Garagem (13h30–16h30), Set 8 Núcleo Mídia & Reacts (17h–20h) e Set 9 Inserts & Pickups (21h–22h).',
        'SEGUNDA (07:30 – 18:00) | Monólogos Individuais de Portfólio (19 atores, 08h15–12h30), Ensaio Fotográfico (3 fotos por ator na piscina/jardins, 13h30–16h), Pickups Rápidos (16h–16h30) e Checkout às 18:00.',
      ],
      note: 'Sem gravações de madrugada: descanso noturno completo no domingo (22:00–07:30) e refeições nos horários fixos (Café 07h30, Almoço 12h30, Café da Tarde 16h30, Jantar 20h).',
    },
    {
      title: '4. Convocação Diária de Elenco (Call Sheet Oficial)',
      type: 'table',
      headers: ['Dia da Gravação', 'Elenco Presencial no Set', 'Participação Remota / Tela'],
      rows: [
        ['Sexta (18:00 – 00:00)', 'Lua, Marcelo', 'Moderador (chat privado Ep 01), Fã Dedicado (chat Ep 01)'],
        [
          'Sábado (07:30 – 23:00)',
          'Lua, Marcelo, Caio, Helena, Rafael, Rogério, Bruno, Vizinho 1, Dona Neide, Entregador, 2 Policiais (clímax Ep 20)',
          'Dra. Beatriz (chamadas de vídeo; se gravar ao vivo no set, convocar no Sábado), Moderador (painéis Ep 13/18/20)',
        ],
        [
          'Domingo (07:30 – 22:00)',
          'Lua, Marcelo, Arthur, Camila, Advogado (Ep 19), Rafael, Bruno, Bianca, Clara, Hater, Fã Dedicado, Léo Vasconcelos',
          'Gravação das telas e áudios de Dra. Beatriz, Caio e Moderador (caso não captadas no Sábado)',
        ],
        [
          'Segunda (07:30 – 18:00)',
          'TODOS OS 19 ATORES DO ELENCO PRINCIPAL',
          'Não aplicável (foco em monólogos solo e ensaio fotográfico)',
        ],
      ],
    },
    {
      title: '5. Mala de Arte Oficial (Kits 1–8) & Locação',
      type: 'checklist',
      id: 'props_art_72h',
      items: [
        '[Chácara] Sala Integrada com Cozinha, Suíte Premium com Banheira (Ep 16/17), Varanda Gourmet (Ep 04 / Cafeteria), Garagem (6 carros), Fachada, Piscina (60 mil L) & Gramado.',
        '[Kit 1 · Canecas] 1 caneca com borda traseira lascada (Ep 01) + 1 caneca NOVA idêntica sem lasca (Ep 02).',
        '[Kit 2 · Caixa & Bilhete] Caixa preta pequena + bilhete impresso ("Você fica ainda mais bonita...") (Ep 01).',
        '[Kit 3 · Vaso & Limpeza] Vaso de cerâmica quebrável + pano de prato + vassoura/pá de segurança (Ep 02).',
        '[Kit 4 · Entregas] Pacotes e envelopes pardos de delivery + foto impressa do corredor (Eps 02/06/08/17).',
        '[Kit 5 · Quarto & Tensão] Urso de pelúcia de aniversário + abajur portátil para o corredor (Ep 03).',
        '[Kit 6 · Espionagem] Repetidor portátil Wi-Fi com LEDs + maleta/detector de sinal de Rogério (Eps 05/11/16/20).',
        '[Kit 7 · Comida em Cena] Caixa de pizza + taças + pote térmico com sopa + copo de café + suco natural (Eps 03/04/11/12).',
        '[Kit 8 · Estúdio & Jurídico] Ring light grande, tripé, notebook moderação, pasta executiva (Ep 19) e algemas (Ep 20).',
      ],
    },
    {
      title: '6. Guia de Figurino, Visagismo e Continuidade',
      type: 'list',
      items: [
        {
          title: 'Lua (Evolução Visual em 3 Fases)',
          content: 'Fase 1 (Eps 01–05): Croppeds em tons pastel, jeans cintura alta, maquiagem iluminada. Fase 2 (Eps 06–15): Moletons sóbrios, cabelo preso, olheiras/corretivo. Fase 3 (Eps 16–20): Roupão no banheiro (Ep 17) e alfaiataria marcante com batom vermelho (Ep 20).',
        },
        {
          title: 'Marcelo & Núcleo Polícia / Jurídico',
          content: 'Marcelo camaleão neutro (cinza/azul, sapatênis, óculos finos) + casaco com bolso interno profundo para repetidor (desalinhado no surto Ep 20). Advogado de terno (Ep 19) e 2 Policiais com farda/colete tático e algemas (Ep 20).',
        },
        {
          title: 'Protocolos Técnicos Pós-Diária',
          content: 'Backup imediato dos cartões de vídeo em dois HDs distintos antes de desmontar iluminação; conferência dos logs de claquete e estado da tela dos celulares cenográficos.',
        },
      ],
    },
  ],
};

