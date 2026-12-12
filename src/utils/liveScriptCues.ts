export type CueBlock = 'BLOCO_1' | 'BLOCO_2' | 'BLOCO_3' | 'BLOCO_4';
export type CueTarget = 'LUA' | 'INSERT' | 'BOTH';
export type PropLuaMode = 'PHONE_HOME' | 'SPLASH' | 'NORMAL' | 'SPECIAL' | 'SPECIAL_RESULT' | 'PENALTY' | 'CALL';
export type InsertViewMode = 'MODERATION' | 'MARCELO_PHONE';

export type ChatRoleTone =
  | 'fan'
  | 'observer'
  | 'ally'
  | 'rival'
  | 'hater'
  | 'media'
  | 'mod'
  | 'police'
  | 'lua';

export interface LiveChatMessage {
  id: string;
  handle: string;
  badge?: string;
  text: string;
  tone: ChatRoleTone;
}

export interface PushNotificationData {
  app: string;
  sender: string;
  text: string;
  episode: string;
  urgent?: boolean;
}

export interface LiveScriptCue {
  id: string;
  episode: string;
  block: CueBlock;
  title: string;
  subtitle: string;
  target: CueTarget;
  luaMode?: PropLuaMode;
  insertMode?: InsertViewMode;
  sinalVerde?: boolean;
  viewerCount?: string;
  networkStatus?: string;
  pinMessage?: LiveChatMessage | null;
  chatMessages?: LiveChatMessage[];
  notification?: PushNotificationData | null;
  marceloPopup?: string | null;
}

export const DEFAULT_INITIAL_CHAT: LiveChatMessage[] = [
  {
    id: 'init-1',
    handle: '@Luanáticos_Oficial',
    badge: 'Fã #1',
    text: 'Sempre com você, rainha! Já subimos a tag nos assuntos do momento!',
    tone: 'fan',
  },
  {
    id: 'init-2',
    handle: '@clara.oficial',
    badge: 'Amiga',
    text: 'Amiga, finalmente live sem filtro!! Manda um oi pra gente!',
    tone: 'ally',
  },
  {
    id: 'init-3',
    handle: '@mod_oficial',
    badge: 'Mod',
    text: 'Chat estável e filtro de palavras ativo por aqui.',
    tone: 'mod',
  },
];

export const LIVE_SCRIPT_CUES: LiveScriptCue[] = [
  {
    id: 'ep01_open',
    episode: 'EP 01',
    block: 'BLOCO_1',
    title: 'Abertura da Live & Aviso do Moderador',
    subtitle: 'Fã celebra tag no topo; mod alerta sobre perfil novo sem foto',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '12.4K',
    networkStatus: 'Wi-Fi Estável',
    pinMessage: null,
    chatMessages: [
      {
        id: 'ep01-open-1',
        handle: '@Luanáticos_Oficial',
        badge: 'Fã #1',
        text: 'Sempre com você, rainha! Já subimos a tag nos assuntos do momento!',
        tone: 'fan',
      },
      {
        id: 'ep01-open-2',
        handle: '@clara.oficial',
        badge: 'Criadora',
        text: 'Tô colada na live, Lua! Tua luz inspira demais!',
        tone: 'ally',
      },
    ],
    notification: {
      app: 'Moderação (Privado)',
      sender: 'Moderador da Live',
      text: 'Lua, segurando o spam aqui, tudo limpo. Só tem um perfil novo sem foto comentando uns negócios estranhos no meio.',
      episode: 'EP 01',
    },
  },
  {
    id: 'ep01_caneca',
    episode: 'EP 01',
    block: 'BLOCO_1',
    title: 'Comentário Fixado: Caneca Lascada',
    subtitle: '@Observador_00 repara na lasca fora do quadro',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '14.8K',
    networkStatus: 'Wi-Fi Estável',
    pinMessage: {
      id: 'ep01-pin-caneca',
      handle: '@Observador_00',
      badge: 'Fixado',
      text: 'ESSA CANECA LASCADA NA BORDA NÃO COMBINA COM A SUA ESTÉTICA PERFEITA, LUA.',
      tone: 'observer',
    },
    chatMessages: [
      {
        id: 'ep01-caneca-1',
        handle: '@Observador_00',
        text: 'ESSA CANECA LASCADA NA BORDA NÃO COMBINA COM A SUA ESTÉTICA PERFEITA, LUA.',
        tone: 'observer',
      },
    ],
    notification: {
      app: 'Moderação (Privado)',
      sender: 'Moderador da Live',
      text: 'Acabei de silenciar o @Observador_00. Quer que eu bloqueie de vez?',
      episode: 'EP 01',
      urgent: true,
    },
  },
  {
    id: 'ep01_cortina',
    episode: 'EP 01',
    block: 'BLOCO_1',
    title: 'Fura Bloqueio: Fio Solto & Cortina + Interfone',
    subtitle: 'Stalker fura silenciamento e interfone toca com caixa preta',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '18.2K',
    networkStatus: 'Oscilação Leve',
    pinMessage: {
      id: 'ep01-pin-cortina',
      handle: '@Observador_00',
      badge: 'Fixado',
      text: 'Não adianta bloquear, mod. Cuidado com o fio solto perto do tapete. E fecha a cortina da esquerda, o reflexo do prédio da frente entrega tudo.',
      tone: 'observer',
    },
    chatMessages: [
      {
        id: 'ep01-cortina-1',
        handle: '@Observador_00',
        text: 'Não adianta bloquear, mod. Cuidado com o fio solto perto do tapete. E fecha a cortina da esquerda, o reflexo do prédio da frente entrega tudo.',
        tone: 'observer',
      },
    ],
    notification: {
      app: 'Interfone Condomínio',
      sender: 'Portaria · Entrada Hall',
      text: 'Entrega deixada no seu tapete: caixa preta pequena sem remetente.',
      episode: 'EP 01',
      urgent: true,
    },
  },
  {
    id: 'ep01_queda_um',
    episode: 'EP 01',
    block: 'BLOCO_1',
    title: 'Gancho Ep 01: Contador Cai para 1',
    subtitle: 'Apenas @Observador_00 permanece online no hall',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '1',
    networkStatus: 'Sinal Instável',
    pinMessage: {
      id: 'ep01-pin-um',
      handle: '@Observador_00',
      badge: '1 online',
      text: 'Gostou do presente? Abre.',
      tone: 'observer',
    },
    chatMessages: [
      {
        id: 'ep01-um-1',
        handle: '@Observador_00',
        text: 'Gostou do presente? Abre.',
        tone: 'observer',
      },
    ],
    notification: {
      app: 'Bilhete (Caixa Preta)',
      sender: 'Sem Remetente',
      text: 'VOCÊ FICA AINDA MAIS BONITA QUANDO NÃO SABE QUE ESTÁ SENDO GRAVADA. OLHA PARA O CHAT.',
      episode: 'EP 01',
      urgent: true,
    },
  },
  {
    id: 'ep02_clara_vaso',
    episode: 'EP 02',
    block: 'BLOCO_1',
    title: 'Story de Clara + DM do Vaso Quebrado',
    subtitle: 'Apoio de Clara seguido pelo pavor da DM sobre o vaso na bancada',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '19.6K',
    chatMessages: [
      {
        id: 'ep02-1',
        handle: '@clara.oficial',
        badge: 'Story',
        text: 'Gente, acabei de ver os cortes da live da @luamendes... Força, amiga! Você me inspirou a começar!',
        tone: 'ally',
      },
    ],
    notification: {
      app: 'LUME Direct',
      sender: '@Observador_00',
      text: 'Que desperdício de cerâmica, Lua. Aquele vaso combinava com a cor da parede. Deveria ter tomado mais cuidado ao limpar. Gostou da caneca nova?',
      episode: 'EP 02',
      urgent: true,
    },
  },
  {
    id: 'ep03_chamada_eco',
    episode: 'EP 03',
    block: 'BLOCO_1',
    title: 'Chamada Número Desconhecido (Eco)',
    subtitle: 'Tela cheia de ligação noturna com retorno da voz de Lua',
    target: 'LUA',
    luaMode: 'CALL',
    notification: {
      app: 'Telefone',
      sender: 'Número Desconhecido',
      text: '...Quem é? Quem tá aí?...',
      episode: 'EP 03',
      urgent: true,
    },
  },
  {
    id: 'ep03_urso_hater',
    episode: 'EP 03',
    block: 'BLOCO_1',
    title: 'WhatsApp Vídeo do Urso + Hater',
    subtitle: 'Vídeo do quarto com sussurro + mutirão crítico do Hater',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '24.3K',
    chatMessages: [
      {
        id: 'ep03-hater',
        handle: '@critica_real',
        badge: 'Hater',
        text: 'Tudo encenado pra ganhar corte! Cadê a prova dessa invasão?!',
        tone: 'hater',
      },
      {
        id: 'ep03-mod',
        handle: '@mod_oficial',
        badge: 'Mod',
        text: 'Sala noturna "Caçando o Hater ao Vivo" configurada conforme pedido do Caio.',
        tone: 'mod',
      },
    ],
    notification: {
      app: 'WhatsApp · Desconhecido',
      sender: 'Vídeo Recebido (Quarto)',
      text: 'Câmera traseira mirando a cama e o urso de pelúcia: "Eu nunca saí daqui, Lua."',
      episode: 'EP 03',
      urgent: true,
    },
  },
  {
    id: 'ep04_leo_bruno',
    episode: 'EP 04',
    block: 'BLOCO_1',
    title: 'Bomba de Léo Vasconcelos + Bruno na Portaria',
    subtitle: 'Dona Neide vaza áudio e portal de fofoca explode',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '31.0K',
    chatMessages: [
      {
        id: 'ep04-leo',
        handle: '@LeoVasconcelosTV',
        badge: 'Mídia',
        text: 'BOMBA! Vizinhos garantem que a crise nos bastidores envolve briga feia com ex-namorado na portaria!',
        tone: 'media',
      },
    ],
    notification: {
      app: 'Alerta Portal Fofoca',
      sender: 'Léo Vasconcelos',
      text: 'Vizinhos de Lua Mendes revelam movimentação e briga com ex-namorado no condomínio!',
      episode: 'EP 04',
      urgent: true,
    },
  },
  {
    id: 'ep05_55k_caio',
    episode: 'EP 05',
    block: 'BLOCO_1',
    title: 'Explosão 55.4K + Caio & Fã Dedicado',
    subtitle: 'Audiência voa para 55 mil; fã rastreia servidor local da Zona Sul',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '55.4K',
    networkStatus: 'Alto Tráfego',
    chatMessages: [
      {
        id: 'ep05-fan',
        handle: '@Luanáticos_Oficial',
        badge: 'Fã #1',
        text: 'Lua, rastreamos a criação da conta @Observador00! Foi criada usando um servidor local aqui da zona sul, perto de você!',
        tone: 'fan',
      },
      {
        id: 'ep05-hater',
        handle: '@critica_real',
        badge: 'Hater',
        text: 'Hoje a máscara da farsa cai ao vivo!',
        tone: 'hater',
      },
    ],
    notification: {
      app: 'WhatsApp · Empresário',
      sender: 'Caio',
      text: '55 MIL AO VIVO!! A Helena da marca disse que vai manter o contrato se você segurar essa audiência!',
      episode: 'EP 05',
    },
  },
  {
    id: 'ep05_sms_armario',
    episode: 'EP 05',
    block: 'BLOCO_1',
    title: 'SMS Link Curto (Armário) + Reflexo no Corredor',
    subtitle: 'Dispara tela de invasão com câmera espelhada ao vivo',
    target: 'LUA',
    luaMode: 'SPECIAL',
    viewerCount: '58.9K',
    pinMessage: {
      id: 'ep05-pin-corredor',
      handle: '@Observador_00',
      badge: 'Fixado',
      text: 'Você está procurando no lugar errado, Lua. Estou assistindo ao seu reflexo na minha tela... bem aqui no seu corredor.',
      tone: 'observer',
    },
    chatMessages: [
      {
        id: 'ep05-sms-chat',
        handle: '@Observador_00',
        text: 'Estou assistindo ao seu reflexo na minha tela... bem aqui no seu corredor.',
        tone: 'observer',
      },
    ],
    notification: {
      app: 'SMS · Número Desconhecido',
      sender: 'Link Direto',
      text: 'QUER ME ACHAR? CLICA AÍ.',
      episode: 'EP 05',
      urgent: true,
    },
  },
  {
    id: 'ep05_wifi_alerta',
    episode: 'EP 05',
    block: 'BLOCO_1',
    title: 'Alerta Técnico: Repetidor Portátil Wi-Fi',
    subtitle: 'Banner vermelho de clonagem de roteador detectada por Rogério',
    target: 'LUA',
    luaMode: 'PENALTY',
    networkStatus: 'Wi-Fi Clonado!',
    notification: {
      app: 'Segurança de Rede · Rogério',
      sender: 'Varredura TI',
      text: 'Ponte de acesso com repetidor portátil detectada: TV, lâmpadas, notebook e câmera comprometidos.',
      episode: 'EP 05',
      urgent: true,
    },
  },
  {
    id: 'ep06_bianca_mod',
    episode: 'EP 06',
    block: 'BLOCO_2',
    title: 'React de Bianca + Bloqueio Automático',
    subtitle: 'Influenciadora rival incita ataques e mod ativa filtro',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '41.2K',
    chatMessages: [
      {
        id: 'ep06-bianca',
        handle: '@bianca.vibe',
        badge: 'Rival',
        text: 'Gente, sério, é muito drama pra pouca entrega. Quem tem prova, mostra!',
        tone: 'rival',
      },
    ],
    notification: {
      app: 'Moderação (Privado)',
      sender: 'Moderador da Live',
      text: 'Lua, os perfis da Bianca tão inundando seus comentários. Já ativei o bloqueio automático.',
      episode: 'EP 06',
    },
  },
  {
    id: 'ep07_clara_colegio',
    episode: 'EP 07',
    block: 'BLOCO_2',
    title: 'DM de Clara + Pista "Tempo de Colégio"',
    subtitle: '@Observador_00 inocenta Bruno e entrega pista da escola',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '43.5K',
    chatMessages: [
      {
        id: 'ep07-clara',
        handle: '@clara.oficial',
        badge: 'Amiga',
        text: 'LUA, NÃO LIGA PROS ATAQUES. QUEM TE ACOMPANHA DE VERDADE SABE DA TUA LUZ!',
        tone: 'ally',
      },
      {
        id: 'ep07-hater',
        handle: '@critica_real',
        badge: 'Hater',
        text: 'Mais um dia de novela mexicana da Lua Mendes! Cadê o tal hacker?',
        tone: 'hater',
      },
    ],
    pinMessage: {
      id: 'ep07-pin-colegio',
      handle: '@Observador_00',
      badge: 'DM Privada',
      text: 'O Bruno é burro demais para criar algo tão sofisticado. Tenta lembrar de quem prestava atenção em você... no tempo de colégio.',
      tone: 'observer',
    },
    notification: {
      app: 'LUME Direct',
      sender: '@Observador_00',
      text: 'Desperdiçando energia com o idiota errado, Lua. Tenta lembrar de quem prestava atenção em você... no tempo de colégio.',
      episode: 'EP 07',
      urgent: true,
    },
  },
  {
    id: 'ep09_leo_fan_horario',
    episode: 'EP 09',
    block: 'BLOCO_2',
    title: 'Nota do Léo & Cruzamento de Horários',
    subtitle: 'Rafael vira manchete; fã alerta sobre proximidade antiga',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '47.8K',
    chatMessages: [
      {
        id: 'ep09-leo',
        handle: '@LeoVasconcelosTV',
        badge: 'Mídia',
        text: 'CRISE NO CONDOMÍNIO! Lua Mendes coloca irmão como guarda-costas após barraco com ex na portaria!',
        tone: 'media',
      },
      {
        id: 'ep09-fan',
        handle: '@Luanáticos_Oficial',
        badge: 'Fã #1',
        text: 'Lua, cruzamos o horário das mensagens do @Observador00! Ele citou o colégio logo que você desceu ao lobby!',
        tone: 'fan',
      },
    ],
    notification: {
      app: 'LUME Direct',
      sender: '@Luanáticos_Oficial',
      text: 'Cruzamos o horário das mensagens do @Observador00! Alguém antigo tá na tua cola!',
      episode: 'EP 09',
    },
  },
  {
    id: 'ep11_marcelo_celular',
    episode: 'EP 11',
    block: 'BLOCO_3',
    title: 'Insert Ep 11: Celular do Marcelo na Mesa',
    subtitle: 'Cena da pizza: tela acende com pop-up idêntico ao @Observador_00',
    target: 'INSERT',
    insertMode: 'MARCELO_PHONE',
    marceloPopup:
      '@OBSERVADOR_00: "O CAFÉ COM ELA ESTÁ AGRADÁVEL? NÃO ESQUECE DE APAGAR OS LOGS DO ROTEADOR DO CORREDOR."',
  },
  {
    id: 'ep12_chantagem_24h',
    episode: 'EP 12',
    block: 'BLOCO_3',
    title: 'Áudio Eletrônico: 24h de Silêncio Total',
    subtitle: 'Redes caem e stalker ameaça expor vídeos do quarto',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '0',
    networkStatus: 'Redes Offline',
    pinMessage: {
      id: 'ep12-pin',
      handle: 'Voz Eletrônica',
      badge: 'Ameaça',
      text: 'Se você tentar chamar a polícia ou avisar seu empresário, eu publico todas as gravações do quarto. 24 horas de silêncio total...',
      tone: 'observer',
    },
    notification: {
      app: 'Áudio · Número Desconhecido',
      sender: 'Mensagem Bloqueada',
      text: 'Você tem 24 horas de silêncio total... Não conte à polícia nem ao seu empresário.',
      episode: 'EP 12',
      urgent: true,
    },
  },
  {
    id: 'ep13_mod_hater_registro',
    episode: 'EP 13',
    block: 'BLOCO_3',
    title: 'Notebook Moderação: Dossiê de Cortes do Hater',
    subtitle: 'Mod registra novos ataques para sustentar prova',
    target: 'BOTH',
    insertMode: 'MODERATION',
    luaMode: 'NORMAL',
    viewerCount: '38.4K',
    chatMessages: [
      {
        id: 'ep13-hater',
        handle: '@critica_real',
        badge: 'Hater',
        text: 'Mais um corte provando que tudo foi combinado nos bastidores!',
        tone: 'hater',
      },
    ],
    notification: {
      app: 'Moderação (Notebook)',
      sender: 'Moderador da Live',
      text: 'Lua, mais um vídeo desse hater tentando forçar corte fora de contexto. Já deixei tudo registrado aqui.',
      episode: 'EP 13',
    },
  },
  {
    id: 'ep15_picos_acesso',
    episode: 'EP 15',
    block: 'BLOCO_3',
    title: 'Picos de Acesso Batem com Quem Está Perto',
    subtitle: 'Fã cruza horários enquanto Lua encara Marcelo na sala',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '62.1K',
    chatMessages: [
      {
        id: 'ep15-fan',
        handle: '@Luanáticos_Oficial',
        badge: 'Fã #1',
        text: 'Lua, cruzamos os horários dos últimos picos de acesso com o que você postou... sempre bate com o exato momento em que alguém estava por perto!',
        tone: 'fan',
      },
      {
        id: 'ep15-clara',
        handle: '@clara.oficial',
        badge: 'Amiga',
        text: 'TÔ AQUI TORCENDO PELA TUA PAZ, AMIGA.',
        tone: 'ally',
      },
    ],
    notification: {
      app: 'LUME Direct',
      sender: '@Luanáticos_Oficial',
      text: 'Os picos de acesso sempre batem com alguém próximo a você!',
      episode: 'EP 15',
    },
  },
  {
    id: 'ep17_policia_confirmacao',
    episode: 'EP 17',
    block: 'BLOCO_4',
    title: 'Delegacia Cibernética Confirma Prova',
    subtitle: 'Polícia alinha operação de flagrante com Rafael e Moderação',
    target: 'BOTH',
    insertMode: 'MODERATION',
    luaMode: 'NORMAL',
    viewerCount: '68.0K',
    networkStatus: 'Monitoramento Policial',
    pinMessage: {
      id: 'ep17-pin-pol',
      handle: 'Delegacia_Ciber',
      badge: 'Sigilo',
      text: 'Prova técnica recebida e confirmada. Mantenha a calma e aja naturalmente até a próxima live.',
      tone: 'police',
    },
    notification: {
      app: 'WhatsApp · Delegacia Cibernética',
      sender: 'Operação de Flagrante',
      text: 'PROVA TÉCNICA RECEBIDA E CONFIRMADA. Alinhamos o flagrante junto ao seu irmão e à moderação para a próxima live.',
      episode: 'EP 17',
      urgent: true,
    },
  },
  {
    id: 'ep19_arthur_camila_apoio',
    episode: 'EP 19',
    block: 'BLOCO_4',
    title: 'Esquenta Live Decisiva (Fãs vs. Léo)',
    subtitle: 'Apoio total dos fãs e Clara antes da entrada de Arthur & Camila',
    target: 'LUA',
    luaMode: 'NORMAL',
    viewerCount: '74.5K',
    chatMessages: [
      {
        id: 'ep19-leo',
        handle: '@LeoVasconcelosTV',
        badge: 'Mídia',
        text: 'E agora? Com a crise no auge, será que os empreendedores do contrato milionário vão pular fora?',
        tone: 'media',
      },
      {
        id: 'ep19-fan',
        handle: '@Luanáticos_Oficial',
        badge: 'Fã #1',
        text: 'Estamos todos aqui acompanhando, Lua! Se for pra virar o jogo, é agora!',
        tone: 'fan',
      },
      {
        id: 'ep19-clara',
        handle: '@clara.oficial',
        badge: 'Amiga',
        text: 'MUITA FORÇA, LUA. VOCÊ NÃO TÁ SOZINHA.',
        tone: 'ally',
      },
    ],
    notification: {
      app: 'LUME Live',
      sender: 'Sistema de Transmissão',
      text: '74.500 pessoas aguardando seu pronunciamento oficial.',
      episode: 'EP 19',
    },
  },
  {
    id: 'ep20_live_climax',
    episode: 'EP 20',
    block: 'BLOCO_4',
    title: 'Clímax Ep 20: Live 104K & Desmascaramento',
    subtitle: 'Áudio espelhado para polícia no hall; chat explode com revelação',
    target: 'BOTH',
    insertMode: 'MODERATION',
    luaMode: 'NORMAL',
    viewerCount: '104.8K',
    networkStatus: 'Áudio Espelhado · Hall',
    pinMessage: {
      id: 'ep20-pin-pol',
      handle: 'Polícia_Ciber',
      badge: 'Monitor Hall',
      text: 'ÁUDIO DA LIVE ESPELHADO EM TEMPO REAL · EQUIPE POSICIONADA NO HALL.',
      tone: 'police',
    },
    chatMessages: [
      {
        id: 'ep20-1',
        handle: '@Luanáticos_Oficial',
        badge: 'Fã #1',
        text: 'O QUÊ?! É ELE?!',
        tone: 'fan',
      },
      {
        id: 'ep20-2',
        handle: '@bianca.vibe',
        badge: 'Rival',
        text: 'CARACA, O AMIGO DA ESCOLA É O STALKER!!',
        tone: 'rival',
      },
      {
        id: 'ep20-3',
        handle: '@clara.oficial',
        badge: 'Amiga',
        text: 'CHAMA A POLÍCIA AGORA!! NÃO SOLTA O CELULAR, LUA!!',
        tone: 'ally',
      },
    ],
    notification: {
      app: 'Moderação (Privado)',
      sender: 'Moderador da Live',
      text: 'Lua, áudio da live tá espelhado em tempo real para a equipe do Rafael e da polícia no hall. No primeiro sinal de descontrole dele, damos o comando.',
      episode: 'EP 20',
      urgent: true,
    },
  },
  {
    id: 'ep20_sinal_verde',
    episode: 'EP 20',
    block: 'BLOCO_4',
    title: 'SINAL VERDE: ENTRAR AGORA! (Ep 20)',
    subtitle: 'Moderação dispara ordem de arrombamento e captura de Marcelo ao vivo',
    target: 'BOTH',
    insertMode: 'MODERATION',
    sinalVerde: true,
    luaMode: 'NORMAL',
    viewerCount: '128.4K',
    networkStatus: 'FLAGRANTE AO VIVO',
    pinMessage: {
      id: 'ep20-pin-sinal',
      handle: 'Polícia_Ciber',
      badge: 'SINAL VERDE',
      text: 'SINAL VERDE ACIONADO: EQUIPE TÁTICA ENTRANDO NO APARTAMENTO!',
      tone: 'police',
    },
    chatMessages: [
      {
        id: 'ep20-sv-1',
        handle: '@mod_oficial',
        badge: 'Mod',
        text: 'SINAL VERDE: ENTRAR AGORA!!',
        tone: 'mod',
      },
      {
        id: 'ep20-sv-2',
        handle: '@Luanáticos_Oficial',
        badge: 'Fã #1',
        text: 'A JUSTIÇA FOI FEITA!! MAIS DE 100 MIL ASSISTINDO!!',
        tone: 'fan',
      },
    ],
    notification: {
      app: 'Painel Moderação -> Polícia',
      sender: 'Comando Tático',
      text: 'SINAL VERDE: ENTRAR AGORA! Prisão em flagrante ao vivo.',
      episode: 'EP 20',
      urgent: true,
    },
  },
];

export const MAX_CHAT_BUFFER = 14;

/**
 * Appends incoming live chat messages into a bounded rolling buffer, preserving newest at the end.
 */
export function appendLiveChatMessages(
  current: LiveChatMessage[],
  incoming: LiveChatMessage[],
  maxItems = MAX_CHAT_BUFFER
): LiveChatMessage[] {
  if (!incoming.length) return current;
  const stamped = incoming.map((msg, idx) => ({
    ...msg,
    id: `${msg.id}-${Date.now()}-${idx}`,
  }));
  const combined = [...current, ...stamped];
  if (combined.length <= maxItems) return combined;
  return combined.slice(combined.length - maxItems);
}

/**
 * Filters script cues by dramatic block or returns all cues.
 */
export function filterCuesByBlock(
  block: CueBlock | 'ALL'
): LiveScriptCue[] {
  if (block === 'ALL') return LIVE_SCRIPT_CUES;
  return LIVE_SCRIPT_CUES.filter((c) => c.block === block);
}

/**
 * Finds a script cue by ID cleanly.
 */
export function findCueById(cueId: string): LiveScriptCue | undefined {
  return LIVE_SCRIPT_CUES.find((c) => c.id === cueId);
}

/**
 * Builds the Firestore payload for scene_state/prop_phone with a guaranteed unique cueNonce
 * so retakes of the exact same cue always trigger cleanly on listener devices.
 */
export function buildPropCuePayload(
  cue: LiveScriptCue,
  options: { delaySeconds?: number; nonce?: number } = {}
) {
  const timer = typeof options.delaySeconds === 'number' ? options.delaySeconds : 0;
  const cueNonce = typeof options.nonce === 'number' ? options.nonce : Date.now();

  return {
    command: cue.sinalVerde ? 'INSERT_SIGNAL' : cue.luaMode || 'NORMAL',
    cueId: cue.id,
    cueNonce,
    episode: cue.episode,
    target: cue.target,
    timer,
    viewerCount: cue.viewerCount ?? null,
    networkStatus: cue.networkStatus ?? null,
    pinMessage: cue.pinMessage ?? null,
    chatMessages: cue.chatMessages ?? [],
    notification: cue.notification ?? null,
    insertMode: cue.insertMode ?? null,
    marceloPopup: cue.marceloPopup ?? null,
    sinalVerde: cue.sinalVerde ?? null,
  };
}
