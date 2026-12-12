export type ScriptElementType = 'action' | 'dialogue' | 'insert' | 'transition';

export interface ScriptElement {
  type: ScriptElementType;
  character?: string;
  parenthetical?: string;
  text: string;
}

export interface ScriptScene {
  id: string;
  heading: string;
  elements: ScriptElement[];
}

export interface ScriptEpisode {
  number: number;
  label: string;
  title: string;
  scenes: ScriptScene[];
}

export const SCRIPT_CHARACTER_FILTERS: string[] = [
  'NONE',
  'LUA',
  'MARCELO',
  'OBSERVADOR_00',
  'CAIO',
  'HELENA',
  'ARTHUR',
  'CAMILA',
  'RAFAEL',
  'BRUNO',
  'ROGÉRIO',
  'DRA. BEATRIZ',
  'DONA NEIDE',
  'VIZINHO 1',
  'ENTREGADOR',
  'LÉO',
  'CLARA',
  'BIANCA',
  'MODERADOR',
  'LUANÁTICOS',
  'HATER',
];

export const FULL_SCRIPT_EPISODES: ScriptEpisode[] = [
  {
    number: 1,
    label: 'EP 01',
    title: 'A Live e a Caixa Preta',
    scenes: [
      {
        id: 'EP01_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'LUA (24), carismática e impecavelmente arrumada, ajusta um ring light. O enquadramento simula a tela de um celular na vertical, com corações e comentários subindo rapidamente. Ao lado, o notebook exibe o painel de moderação.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(sorrindo para a câmera)',
            text: 'Gente, vocês pediram muito e finalmente eu tô aqui sem filtro, respondendo tudo! Manda pergunta!',
          },
          {
            type: 'insert',
            character: 'MODERADOR (PRIVADO)',
            text: 'INSERT - TELA DO NOTEBOOK (CHAT DE MODERAÇÃO): MODERADOR (PRIVADO): "LUA, SEGURANDO O SPAM AQUI, TUDO LIMPO. SÓ TEM UM PERFIL NOVO SEM FOTO COMENTANDO UNS NEGÓCIOS ESTRANHOS NO MEIO."',
          },
          {
            type: 'dialogue',
            character: 'LUA (CONT\'D)',
            parenthetical: '(disfarçando, bebendo água)',
            text: 'Obrigada aos meus mods maravilhosos que deixam o chat sempre leve! Inclusive, um beijo pro @Luanáticos_Oficial que tá desde o primeiro minuto!',
          },
          {
            type: 'action',
            text: 'Lua pega uma caneca na mesa. O chat rola rápido. Um comentário fixado por um perfil sem foto (@Observador_00) chama sua atenção.',
          },
          {
            type: 'insert',
            character: '@OBSERVADOR_00 / FÃ',
            text: 'INSERT - TELA DO CELULAR (CHAT DA LIVE):\nLuanáticos_Oficial (Fã): "Sempre com você, rainha! Já subimos a tag nos assuntos do momento!"\n@OBSERVADOR_00: "ESSA CANECA LASCADA NA BORDA NÃO COMBINA COM A SUA ESTÉTICA PERFEITA, LUA."',
          },
          {
            type: 'action',
            text: 'Lua franze a testa, disfarçando o desconforto. Ela gira a caneca discretamente: há uma pequena lasca na parte de trás, fora do ângulo da câmera.',
          },
          {
            type: 'dialogue',
            character: 'LUA (CONT\'D)',
            parenthetical: '(rindo sem graça)',
            text: 'Olha, tem gente reparando demais nos detalhes, hein? Vamos para a próxima...',
          },
          {
            type: 'insert',
            character: 'MODERADOR (PRIVADO)',
            text: 'INSERT - TELA DO NOTEBOOK (CHAT DE MODERAÇÃO): MODERADOR (PRIVADO): "ACABEI DE SILENCIAR O @OBSERVADOR_00. QUER QUE EU BLOQUEIE DE VEZ?"',
          },
          {
            type: 'action',
            text: 'Lua se levanta para pegar um carregador no sofá ao fundo. Antes que ela chegue lá, surge um novo comentário do mesmo usuário — furando o bloqueio.',
          },
          {
            type: 'insert',
            character: '@OBSERVADOR_00',
            text: 'INSERT - TELA DO CELULAR (CHAT): Observador_00: "Não adianta bloquear, mod. Cuidado com o fio solto perto do tapete. E fecha a cortina da esquerda, o reflexo do prédio da frente entrega tudo."',
          },
          {
            type: 'action',
            text: 'Lua congela. Ela olha para a janela à esquerda — que está totalmente fora do enquadramento da live. O som de uma NOTIFICAÇÃO DE INTERFONE ecoa pelo apartamento silencioso.',
          },
          {
            type: 'dialogue',
            character: 'LUA (CONT\'D)',
            parenthetical: '(para a live, voz trêmula)',
            text: 'Espera aí, gente... eu não pedi nada hoje.',
          },
        ],
      },
      {
        id: 'EP01_2',
        heading: '2. INT. HALL DO APARTAMENTO DE LUA - NOITE',
        elements: [
          {
            type: 'action',
            text: 'Lua abre a porta devagar, ainda segurando o celular transmitindo ao vivo (com a câmera virada para o chão). No tapete de entrada, há uma caixa preta pequena com um bilhete. Lua pega o bilhete. Câmera fecha em super close nos olhos assustados dela enquanto lê.',
          },
          {
            type: 'insert',
            character: 'BILHETE',
            text: 'INSERT - BILHETE: "VOCÊ FICA AINDA MAIS BONITA QUANDO NÃO SABE QUE ESTÁ SENDO GRAVADA. OLHA PARA O CHAT."',
          },
          {
            type: 'action',
            text: 'Lua levanta o celular. Na tela da live, o contador de espectadores caiu para 1. Apenas @Observador_00 está online.',
          },
          {
            type: 'insert',
            character: '@OBSERVADOR_00',
            text: 'INSERT - TELA DO CELULAR (CHAT): Observador_00: "Gostou do presente? Abre."',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 2,
    label: 'EP 02',
    title: 'O Vaso e a Caneca Nova',
    scenes: [
      {
        id: 'EP02_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - DIA SEGUINTE',
        elements: [
          {
            type: 'action',
            text: 'A luz da manhã entra pela janela. LUA (24), com olheiras leves e cabelo preso de qualquer jeito, está sentada no balcão da cozinha. Ela toma café e olha fixamente para a tela do notebook. O chat da transmissão anterior ainda está aberto.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(falando sozinha, tensa)',
            text: 'Foi trote. Só pode ter sido algum hater entediado na internet.',
          },
          {
            type: 'action',
            text: 'Lua se levanta, pega um pano de prato e começa a limpar a bancada. Ela se descuida, esbarra o cotovelo em um vaso de cerâmica decorativo que cai e se estilhaça no chão de porcelanato.',
          },
          {
            type: 'dialogue',
            character: 'LUA (CONT\'D)',
            parenthetical: '(praguejando baixinho)',
            text: 'Droga!',
          },
          {
            type: 'action',
            text: 'O celular dela toca em chamada de vídeo. É CAIO (28), seu empresário. Lua atende apoiando o aparelho no suporte da bancada enquanto junta os cacos.',
          },
          {
            type: 'dialogue',
            character: 'CAIO (TELA)',
            parenthetical: '(apressado, andando na rua)',
            text: 'Lua, bom dia! O que foi aquele apagão na live ontem? O servidor caiu ou foi jogada de marketing? Porque o corte do seu susto já bateu meio milhão de views!',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(tensa)',
            text: 'Não foi jogada nenhuma, Caio! Deixaram uma caixa na minha porta ontem à noite, alguém sabe o que acontece aqui dentro!',
          },
          {
            type: 'dialogue',
            character: 'CAIO (TELA)',
            parenthetical: '(minimiza, cético)',
            text: 'Calma, respira. Deve ser algum fã sem noção que descobriu teu condomínio. A gente reforça a portaria. Mas não perde o timing, posta um story agradecendo o carinho que os números estão voando!',
          },
          {
            type: 'action',
            text: 'Caio desliga. Lua olha desesperada para os cantos da sala, checando se há alguma câmera escondida. Respira aliviada ao ver que a ring light está desligada. A campainha toca. Lua dá um pulo.',
          },
        ],
      },
      {
        id: 'EP02_2',
        heading: '2. INT. HALL DO APARTAMENTO DE LUA - CONTINUAÇÃO',
        elements: [
          {
            type: 'action',
            text: 'Lua abre a porta com a corrente presa. No corredor estão o ENTREGADOR DE DELIVERY (22), segurando um pacote pardo, e o VIZINHO 1 (50), saindo do elevador com o cachorro.',
          },
          {
            type: 'dialogue',
            character: 'ENTREGADOR',
            text: 'Entrega pra Lua Mendes. Já tá pago no aplicativo.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(desconfiada)',
            text: 'Quem mandou? Não tem remetente?',
          },
          {
            type: 'dialogue',
            character: 'ENTREGADOR',
            text: 'Só tá escrito "pra acompanhar o café da manhã". Assina aqui, por favor.',
          },
          {
            type: 'dialogue',
            character: 'VIZINHO 1',
            parenthetical: '(olhando curioso para o pacote)',
            text: 'Opa, bom dia, vizinha! Movimento tá intenso no teu andar hoje, hein? Ontem à noite vi um rapaz de boné descendo as escadas de serviço bem na hora que você abriu a porta. Achei que fosse técnico da internet.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(gelando)',
            text: 'De boné? Você viu o rosto dele?',
          },
          {
            type: 'dialogue',
            character: 'VIZINHO 1',
            text: 'Que nada, estava de cabeça baixa. Bom dia pra vocês!',
          },
          {
            type: 'action',
            text: 'O Vizinho 1 entra em seu apartamento. Lua pega o pacote com as mãos trêmulas e fecha a porta.',
          },
        ],
      },
      {
        id: 'EP02_3',
        heading: '3. INT. APARTAMENTO DE LUA - SALA DE ESTAR - MINUTOS DEPOIS',
        elements: [
          {
            type: 'action',
            text: 'Lua abre o pacote: dentro há uma caneca nova idêntica à lascada. O celular dela vibra. Primeiro, uma notificação de story de CLARA (Influenciadora Humilde).',
          },
          {
            type: 'insert',
            character: 'CLARA (VÍDEO)',
            text: 'INSERT - TELA DO CELULAR (STORY DE CLARA): CLARA (VÍDEO): "GENTE, ACABEI DE VER OS CORTES DA LIVE DA @LUAMENDES... NÃO SEI O QUE TÁ ROLANDO, MAS FORÇA, AMIGA! VOCÊ ME INSPIROU A COMEÇAR E TODO MUNDO AQUI SABE DO TEU CORAÇÃO!"',
          },
          {
            type: 'action',
            text: 'Lua pega o aparelho vagarosamente. A tela brilha com uma notificação direta de @Observador_00.',
          },
          {
            type: 'insert',
            character: '@OBSERVADOR_00',
            text: 'INSERT - TELA DO CELULAR (DM / MENSAGEM DIRETA): Observador_00: "Que desperdício de cerâmica, Lua. Aquele vaso combinava com a cor da parede. Deveria ter tomado mais cuidado ao limpar. Gostou da caneca nova?"',
          },
          {
            type: 'action',
            text: 'Lua arregala os olhos. O sangue gela. Ela olha para os cacos no chão e para a parede. Não havia câmeras visíveis... e ela estava sozinha.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 3,
    label: 'EP 03',
    title: 'O Eco e a Suspensão da Marca',
    scenes: [
      {
        id: 'EP03_1',
        heading: '1. INT. APARTAMENTO DE LUA - QUARTO / CORREDOR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'O apartamento está em silêncio absoluto. Todas as luzes estão apagadas, exceto pela luz azulada da TV na sala. Lua caminha pelo corredor com passos lentos, segurando um abajur portátil como se fosse uma arma. Ela confia na tranca da porta de entrada, que está com duas voltas na chave e a corrente de segurança travada.',
          },
          {
            type: 'action',
            text: 'De repente, o celular dela, que está sobre a cama no quarto, começa a tocar com uma chamada de voz de número privado. Lua entra no quarto, hesita por dois segundos, mas atende com a mão trêmula.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(voz firme, mas trêmula)',
            text: 'Quem é? Quem tá aí?!',
          },
          {
            type: 'action',
            text: 'Do outro lado da linha, não há voz humana. Há apenas um som abafado, estático... e o eco exato da voz de Lua repetindo o que ela disse segundos atrás, mas com um atraso de som macabro:',
          },
          {
            type: 'dialogue',
            character: 'VOZ NO CELULAR (COM ECO)',
            text: '"...Quem é? Quem tá aí?..."',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(em pânico, gritando)',
            text: 'Chega! Me deixa em paz!',
          },
          {
            type: 'action',
            text: 'Lua aperta o botão vermelho e encerra a chamada bruscamente. Ela desaba sentada na beirada da cama, ofegante. O celular vibra na sua mão com uma mensagem de vídeo enviada no WhatsApp por um número desconhecido — e logo abaixo, notificações de um perfil crítico (HATER) viralizando o caso.',
          },
          {
            type: 'action',
            text: 'Lua clica para abrir o vídeo. A miniatura mostra a câmera traseira do quarto dela gravando ela mesma sentada na cama naquele exato segundo, de costas para um pequeno urso de pelúcia que ganhou de aniversário há dois anos.',
          },
          {
            type: 'insert',
            character: 'VÍDEO AO VIVO / @OBSERVADOR_00',
            text: 'INSERT - TELA DO CELULAR (VÍDEO AO VIVO): A IMAGEM NO VÍDEO SE MEXE LEVEMENTE. O URSO DE PELÚCIA NA ESTANTE AO FUNDO PARECE GIRAR MILIMETRICAMENTE NA DIREÇÃO DELA.\nVOZ DO VÍDEO (SUSSURRADA AO FUNDO): "Eu nunca saí daqui, Lua."',
          },
        ],
      },
      {
        id: 'EP03_2',
        heading: '2. INT. CAFETERIA MODERNA - DIA',
        elements: [
          {
            type: 'action',
            text: 'O ambiente é barulhento e iluminado. LUA está sentada em uma mesa de canto, com olheiras fundas escondidas por uma camada pesada de corretivo. À sua frente está CAIO (28), seu empresário, que mexe no celular enquanto toma um espresso, acompanhado de HELENA (35), Representante da Marca patrocinadora.',
          },
          {
            type: 'dialogue',
            character: 'HELENA (MARCA)',
            parenthetical: '(fria, direta)',
            text: 'Lua, nós investimos alto na sua imagem de leveza e autenticidade. Com essa história de invasão e agora esses vídeos de haters acusando você de forjar crise por audiência, a diretoria suspendeu a campanha de sexta até vocês esclarecerem tudo.',
          },
          {
            type: 'action',
            text: 'Helena se levanta e sai. Caio continua olhando para o celular, sem erguer os olhos da tela.',
          },
          {
            type: 'dialogue',
            character: 'CAIO',
            parenthetical: '(sem erguer os olhos da tela)',
            text: 'Lua, respira. Você tá vendo fantasma onde não tem. Sabe o que isso significa em termos de métricas? Engajamento puro!',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(baixa, tensa)',
            text: 'Caio, não é engajamento. Alguém mandou um vídeo meu dormindo, invadiu meu celular e... tem um cara me chamando pelo chat sabendo de coisas que só eu sei!',
          },
          {
            type: 'dialogue',
            character: 'CAIO',
            parenthetical: '(sorri, dando de ombros)',
            text: 'Exatamente. O público ama um mistério. Olha o seu alcance nos últimos dois dias! Subiu trinta porcento. O que a gente faz? A gente usa isso a nosso favor.',
          },
          {
            type: 'action',
            text: 'Caio inclina-se para a frente, apoiando os braços na mesa.',
          },
          {
            type: 'dialogue',
            character: 'CAIO (CONT\'D)',
            text: 'Faz uma live hoje à noite. Título: "Caçando o Hater ao Vivo". Promete que vai expor o perfil do mané. Já avisei teu moderador pra deixar o filtro pronto. Os seguidores vão virar detetives, vão te defender, o chat vai bombar e as marcas vão amar a audiência. Topa?',
          },
          {
            type: 'action',
            text: 'Lua olha para o copo de café descartável entre suas mãos. No celular sobre a mesa, pipoca uma mensagem do MODERADOR confirmando que a sala está configurada e um alerta do HATER dizendo: "Hoje a máscara da farsa cai ao vivo!". Ela está acuada, mas a lógica fria de Caio sobre o dinheiro e os contratos pesa em sua mente. Ela engole em seco.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(com um suspiro pesado)',
            text: 'Se isso der errado... a culpa é sua, Caio.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 4,
    label: 'EP 04',
    title: 'A Proposta na Chácara e os Boatos',
    scenes: [
      {
        id: 'EP04_1',
        heading: '1. EXT. CHÁCARA DE LUXO (VARANDA GOURMET) - MANHÃ',
        elements: [
          {
            type: 'action',
            text: 'Um cenário deslumbrante com jardins impecáveis e arquitetura contemporânea. LUA (24) é recebida com elegância por ARTHUR (38) e CAMILA (36), um casal sofisticado de empreendedores do ramo de cosméticos limpos e bem-estar.',
          },
          {
            type: 'dialogue',
            character: 'CAMILA',
            parenthetical: '(sorridente, servindo suco natural)',
            text: 'Lua, que alegria receber você aqui na chácara! Nós acompanhamos o seu trabalho há meses e admiramos a forma verdadeira como você fala com o seu público.',
          },
          {
            type: 'dialogue',
            character: 'ARTHUR',
            parenthetical: '(elegante, direto)',
            text: 'Não somos do tipo que se assusta com barulho passageiro de internet, Lua. Queremos propor algo maior: uma linha exclusiva assinada por você, com participação societária. Um contrato milionário para construir patrimônio de verdade.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(emocionada, respirando aliviada)',
            text: 'Nossa... vocês não têm ideia do quanto ouvir isso hoje significa pra mim. É exatamente o recomeço limpo que eu preciso.',
          },
          {
            type: 'dialogue',
            character: 'CAMILA',
            parenthetical: '(tocando o braço de Lua com gentileza)',
            text: 'O contrato já está com o nosso jurídico. Tire esses dias para colocar a cabeça no lugar — e conte conosco.',
          },
        ],
      },
      {
        id: 'EP04_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - TARDE',
        elements: [
          {
            type: 'action',
            text: 'De volta ao apartamento, Lua conversa em chamada de vídeo com a DRA. BEATRIZ (42), sua Psicóloga.',
          },
          {
            type: 'dialogue',
            character: 'DRA. BEATRIZ (TELA)',
            text: 'Essa proposta na chácara mostra que há vida e reconhecimento fora dessa bolha de medo, Lua. Mas não ignore os sinais do seu corpo: antes de abrir qualquer câmera hoje, tranque tudo e proteja sua privacidade.',
          },
        ],
      },
      {
        id: 'EP04_3',
        heading: '3. INT. CORREDOR DO PRÉDIO DE LUA - FINAL DE TARDE',
        elements: [
          {
            type: 'action',
            text: 'Ao sair para pegar uma correspondência, Lua cruza com a VIZINHA 2 (DONA NEIDE, 55), que finge encerrar uma ligação.',
          },
          {
            type: 'dialogue',
            character: 'DONA NEIDE',
            parenthetical: '(falsa simpatia)',
            text: 'Oi, querida! Tudo bem? O pessoal do prédio tá todo comentando esses boatos... dizendo que até seu ex-namorado andou rondando a portaria ontem!',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(seca)',
            text: 'Não tem nada disso, Dona Neide. Com licença.',
          },
          {
            type: 'action',
            text: 'Lua entra. Dona Neide manda um áudio imediato para LÉO VASCONCELOS (Jornalista de Fofocas). Minutos depois, o celular de Lua vibra com a postagem de Léo e uma mensagem de BRUNO avisando que está na portaria.',
          },
          {
            type: 'insert',
            character: 'LÉO (JORNALISTA)',
            text: 'INSERT - TELA DO CELULAR (POST DE FOFOCA): LÉO (JORNALISTA): "BOMBA! VIZINHOS DE LUA MENDES GARANTEM QUE A CRISE NOS BASTIDORES ENVOLVE BRIGA FEIA COM O EX-NAMORADO NA PORTARIA!"',
          },
          {
            type: 'dialogue',
            character: 'LUA (CONT\'D)',
            parenthetical: '(revoltada)',
            text: 'Não é possível! Como esse cara sabe do condomínio?!',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 5,
    label: 'EP 05',
    title: 'Caçando o Hater e o Roteador Clonado',
    scenes: [
      {
        id: 'EP05_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'A iluminação do estúdio está impecável. A ring light reflete nos olhos de LUA, que sorri para a câmera com uma energia forçada. Na tela, o contador de espectadores voa: 10k, 25k, 50k...',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(animada, para a câmera)',
            text: 'Boa noite, meus amores! Como vocês sabem, ultimamente tem aparecido um engraçadinho querendo invadir minha privacidade... Pois bem, hoje a gente vai descobrir quem é! Mandem prints, investiguem o @Observador_00!',
          },
          {
            type: 'action',
            text: 'O chat rola a uma velocidade absurda. No notebook ao lado, entram mensagens simultâneas do Fã Dedicado, de Caio e da Representante da Marca.',
          },
          {
            type: 'insert',
            character: 'FÃ / CAIO',
            text: 'INSERT - TELA DO NOTEBOOK (MENSAGENS):\nLuanáticosOficial (Fã): "Lua, rastreamos a criação da conta @Observador00! Foi criada usando um servidor local aqui da zona sul, perto de você!"\nCAIO (WHATSAPP): "55 MIL AO VIVO!! A HELENA DA MARCA DISSE QUE VAI MANTER O CONTRATO SE VOCÊ SEGURAR ESSA AUDIÊNCIA!"',
          },
          {
            type: 'action',
            text: 'Lua aponta para a tela, fingindo confiança. De repente, o celular dela vibra com uma notificação externa — um link direto enviado por SMS de um número desconhecido. Lua franze a testa, o sorriso vacila por um segundo.',
          },
          {
            type: 'insert',
            character: 'SMS DESCONHECIDO',
            text: 'INSERT - TELA DO CELULAR (NOTIFICAÇÃO / LINK): UM LINK CURTO ACOMPANHADO DE UMA LEGENDA: "QUER ME ACHAR? CLICA AÍ."',
          },
          {
            type: 'action',
            text: 'Impulsionada pela curiosidade e pelo medo, Lua distrai a mão da transmissão e clica no link. A tela do celular dela pisca e abre um player de vídeo em tempo real. O feed mostra a câmera traseira do celular de Lua ligada, mas o ângulo não é o da sala... É o ângulo de dentro do armário do quarto dela, apontado diretamente para a cama. E na tela, o vídeo mostra ela mesma sentada ali na sala, transmitindo ao vivo agora, em tempo real.',
          },
          {
            type: 'action',
            text: 'O chat da live explode com uma mensagem fixa de @Observador_00 que paralisa Lua:',
          },
          {
            type: 'insert',
            character: '@OBSERVADOR_00',
            text: 'INSERT - TELA DO CELULAR (CHAT): Observador_00: "Você está procurando no lugar errado, Lua. Eu não estou na internet. Estou assistindo ao seu reflexo na minha tela... bem aqui no seu corredor."',
          },
          {
            type: 'action',
            text: 'Lua congela com o celular na mão. O sorriso some de vez do rosto dela. O som de passos leves arrastando-se no piso de madeira vem de trás da porta fechada da sala.',
          },
        ],
      },
      {
        id: 'EP05_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - DIA SEGUINTE',
        elements: [
          {
            type: 'action',
            text: 'A luz do dia entra forte, mas o clima dentro do apartamento é gélido. LUA está de braços cruzados, roendo as unhas, enquanto ROGÉRIO (40), um técnico de segurança cibernética com aspecto cansado, mexe em cabos perto do painel de TV com um aparelho de varredura de sinal.',
          },
          {
            type: 'dialogue',
            character: 'ROGÉRIO',
            parenthetical: '(sem olhar para ela)',
            text: 'Olha, Lua... câmera física tradicional eu não achei nos cômodos principais, mas achamos uma microescuta embutida naquela caixa de recebido e o teu roteador de Wi-Fi foi clonado há pelo menos duas semanas.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(sobressaltada)',
            text: 'Clonado? Como assim?',
          },
          {
            type: 'dialogue',
            character: 'ROGÉRIO',
            text: 'Quem invadiu criou uma ponte com um repetidor portátil de curto alcance. Ele tem acesso total à tua rede: smart TV, lâmpadas inteligentes, teu notebook... e a câmera do teu celular.',
          },
          {
            type: 'action',
            text: 'Na porta entreaberta, o VIZINHO 1 passa pelo corredor e para curioso.',
          },
          {
            type: 'dialogue',
            character: 'VIZINHO 1',
            text: 'Problemas na internet de novo, vizinha? O sinal aqui no andar caiu ontem bem na hora da tua live!',
          },
          {
            type: 'action',
            text: 'Rogério fecha a porta com educação e olha sério para Lua.',
          },
          {
            type: 'dialogue',
            character: 'ROGÉRIO (CONT\'D)',
            text: 'O conselho que eu te dou? Desliga a internet da tomada, formata tudo e muda de endereço hoje mesmo. Isso aqui é obsessão profissional de alguém que manja muito.',
          },
          {
            type: 'action',
            text: 'Lua olha para o painel da TV, sentindo o estômago revirar.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 6,
    label: 'EP 06',
    title: 'A Armadilha de Logs e a Chegada de Rafael',
    scenes: [
      {
        id: 'EP06_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - MANHÃ',
        elements: [
          {
            type: 'action',
            text: 'ROGÉRIO recolhe os equipamentos após instalar um monitoramento de logs no roteador.',
          },
          {
            type: 'dialogue',
            character: 'ROGÉRIO',
            text: 'Instalei um registro oculto aqui. Se o repetidor dele voltar a conectar perto do corredor, a gente grava o endereço físico do aparelho.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(tensa)',
            text: 'Obrigada, Rogério. Me avisa qualquer movimento.',
          },
          {
            type: 'action',
            text: 'A campainha toca. Lua abre uma fresta com a corrente: o ENTREGADOR DE DELIVERY deixa um envelope pardo sem remetente e sai. Dentro há uma foto impressa da porta de Lua tirada do corredor.',
          },
          {
            type: 'action',
            text: 'Simultaneamente, o celular vibra com um vídeo de BIANCA (Influenciadora Rival) e um alerta do MODERADOR.',
          },
          {
            type: 'insert',
            character: 'BIANCA / MODERADOR',
            text: 'INSERT - TELA DO CELULAR (RIVAL & MODERADOR):\nBIANCA (VÍDEO, IRÔNICA): "GENTE, SÉRIO, É MUITO DRAMA PRA POUCA ENTREGA. QUEM TEM PROVA, MOSTRA!"\nMODERADOR (PRIVADO): "LUA, OS PERFIS DA BIANCA TÃO INUNDANDO SEUS COMENTÁRIOS. JÁ ATIVEI O BLOQUEIO AUTOMÁTICO."',
          },
          {
            type: 'action',
            text: 'A porta se abre com a chave reserva: RAFAEL (29), o Irmão Mais Velho de Lua, entra com uma mochila nas costas. Lua corre e o abraça forte.',
          },
          {
            type: 'dialogue',
            character: 'RAFAEL (IRMÃO)',
            text: 'Cheguei, maninha. Agora você não fica mais sozinha aqui dentro.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 7,
    label: 'EP 07',
    title: 'O Confronto com Bruno e a Pista do Colégio',
    scenes: [
      {
        id: 'EP07_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - TARDE',
        elements: [
          {
            type: 'action',
            text: 'LUA está em chamada de vídeo com a DRA. BEATRIZ (Psicóloga), enquanto no celular chegam mensagens de CLARA (Influenciadora Humilde) e um corte de vídeo de um HATER.',
          },
          {
            type: 'dialogue',
            character: 'DRA. BEATRIZ (TELA)',
            text: 'Lua, quando estamos sob ameaça constante, a mente procura um rosto conhecido para culpar porque o desconhecido assusta mais. Não gaste energia acusando sem prova.',
          },
          {
            type: 'insert',
            character: 'CLARA / HATER',
            text: 'INSERT - TELA DO CELULAR (MENSAGENS):\nCLARA (DM): "LUA, NÃO LIGA PROS ATAQUES. QUEM TE ACOMPANHA DE VERDADE SABE DA TUA LUZ!"\nHATER (VÍDEO): "MAIS UM DIA DE NOVELA MEXICANA DA LUA MENDES! CADÊ O TAL HACKER?"',
          },
        ],
      },
      {
        id: 'EP07_2',
        heading: '2. INT. HALL DO PRÉDIO DE LUA - NOITE',
        elements: [
          {
            type: 'action',
            text: 'A porta de vidro do prédio está aberta. BRUNO (26), ex-namorado de Lua, gesticula para o porteiro, tentando passar, mas é barrado. LUA desce correndo as escadas do prédio e chega ao lobby bufando de raiva.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(gritando)',
            text: 'Bruno, você perdeu o juízo?! Quer infernizar minha vida de vez?!',
          },
          {
            type: 'dialogue',
            character: 'BRUNO',
            parenthetical: '(surpreso, levantando as mãos)',
            text: 'Eu? Lua, eu só vim saber se você tá bem! O Twitter inteiro tá dizendo que você armou essa história de hater para ganhar seguidores!',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(olhando com ódio nos olhos dele)',
            text: 'Fui eu? Fui eu que mandei vídeo meu dormindo? Fui eu que hackeei meu próprio Wi-Fi?! Só podia ser você, Bruno! Você nunca aceitou que a gente terminou!',
          },
          {
            type: 'dialogue',
            character: 'BRUNO',
            parenthetical: '(perplexo, balançando a cabeça)',
            text: 'Você tá louca. Tá vendo fantasma em todo lugar. Quer saber? Se vira.',
          },
          {
            type: 'action',
            text: 'Bruno vira as costas e sai batendo a porta de vidro da rua. Lua fica sozinha no lobby, respirando com dificuldade. No bolso do casaco, o celular vibra com uma notificação silenciosa.',
          },
          {
            type: 'insert',
            character: '@OBSERVADOR_00',
            text: 'INSERT - TELA DO CELULAR (MENSAGEM): Observador_00: "Desperdiçando energia com o idiota errado, Lua. O Bruno é burro demais para criar algo tão sofisticado. Tenta lembrar de quem de verdade prestava atenção em você... no tempo de colégio."',
          },
          {
            type: 'action',
            text: 'Lua trava na mesma hora. Colégio?',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 8,
    label: 'EP 08',
    title: 'Pressão da Marca e o Homem de Óculos',
    scenes: [
      {
        id: 'EP08_1',
        heading: '1. INT. ESCRITÓRIO / SALA DE REUNIÃO - DIA',
        elements: [
          {
            type: 'action',
            text: 'CAIO e LUA estão reunidos com HELENA (Representante da Marca).',
          },
          {
            type: 'dialogue',
            character: 'HELENA (MARCA)',
            parenthetical: '(séria)',
            text: 'Os números subiram, mas a reputação está instável. Precisamos de garantia de que você tem controle da sua imagem antes de liberar a próxima verba.',
          },
          {
            type: 'dialogue',
            character: 'CAIO',
            text: 'A Lua vai estabilizar tudo esta semana, Helena.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(firme)',
            text: 'Eu vou resolver isso sem transformar a minha vida pessoal em espetáculo.',
          },
        ],
      },
      {
        id: 'EP08_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'O ENTREGADOR DE DELIVERY deixa um pedido na porta e sai. Logo em seguida, o celular de Lua toca: é BRUNO. Ela atende desconfiada.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            text: 'Que foi agora, Bruno?',
          },
          {
            type: 'dialogue',
            character: 'BRUNO (CELULAR)',
            parenthetical: '(voz séria, sem raiva)',
            text: 'Lua, escuta: quando eu tava saindo da tua rua ontem, vi um cara de óculos parado perto do poste olhando direto pra tua janela. Ele anotou algo no celular e entrou no prédio ao lado. Toma cuidado, não fui eu.',
          },
          {
            type: 'action',
            text: 'Lua olha pela fresta da cortina para a rua escura, pensativa.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 9,
    label: 'EP 09',
    title: 'Horários Cruzados e Pista Antiga',
    scenes: [
      {
        id: 'EP09_1',
        heading: '1. INT. CORREDOR DO PRÉDIO DE LUA - TARDE',
        elements: [
          {
            type: 'action',
            text: 'LUA e RAFAEL (Irmão) saem do elevador e cruzam com DONA NEIDE (Vizinha 2) observando o movimento.',
          },
          {
            type: 'dialogue',
            character: 'DONA NEIDE',
            parenthetical: '(curiosa)',
            text: 'Oi, Lua! O rapaz é seu segurança novo? O pessoal do grupo do prédio tá comentando...',
          },
          {
            type: 'dialogue',
            character: 'RAFAEL (IRMÃO)',
            parenthetical: '(seco, protetor)',
            text: 'Sou o irmão dela, Dona Neide. E a gente agradece se cuidarem da própria vida.',
          },
        ],
      },
      {
        id: 'EP09_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'No celular de Lua, LÉO VASCONCELOS (Jornalista) publica uma nota sensacionalista, enquanto @Luanáticos_Oficial (Fã Dedicado) envia uma pista crucial.',
          },
          {
            type: 'insert',
            character: 'LÉO / LUANÁTICOS',
            text: 'INSERT - TELA DO CELULAR (JORNALISTA & FÃ):\nLÉO (POST): "CRISE NO CONDOMÍNIO! LUA MENDES COLOCA IRMÃO COMO GUARDA-COSTAS APÓS BARRACO COM EX NA PORTARIA!"\nLuanáticosOficial (DM): "Lua, cruzamos o horário das mensagens do @Observador00! Ele mencionou o tempo de colégio logo depois que você desceu ao lobby. Alguém antigo tá na tua cola!"',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(para Rafael)',
            text: '"Tempo de colégio"... Rafael, eu preciso descer aqui na cafeteria da esquina cinco minutos pra clarear a cabeça.',
          },
          {
            type: 'dialogue',
            character: 'RAFAEL (IRMÃO)',
            text: 'Vai lá, eu fico de olho da varanda e desço em dois minutos se precisar.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 10,
    label: 'EP 10',
    title: 'O Reencontro com Marcelo',
    scenes: [
      {
        id: 'EP10_1',
        heading: '1. EXT. ESTÚDIO / ENTREVISTA DE MÍDIA - MANHÃ',
        elements: [
          {
            type: 'action',
            text: 'LÉO VASCONCELOS (Jornalista de Fofocas) entrevista ARTHUR e CAMILA (Casal Elegante de Empreendedores) diante de um painel corporativo.',
          },
          {
            type: 'dialogue',
            character: 'LÉO (JORNALISTA)',
            parenthetical: '(provocativo)',
            text: 'Arthur, Camila, vocês anunciaram um contrato milionário com a Lua Mendes bem no meio de uma crise de imagem e acusações nas redes. Não têm medo de prejuízo?',
          },
          {
            type: 'dialogue',
            character: 'ARTHUR',
            parenthetical: '(sereno, firme)',
            text: 'Negócios sólidos se constroem olhando para o caráter e o potencial a longo prazo, Léo, não para boatos de internet.',
          },
          {
            type: 'dialogue',
            character: 'CAMILA',
            parenthetical: '(elegante, sorrindo)',
            text: 'A Lua tem talento, verdade e o nosso respaldo integral. Seguimos firmes com o lançamento.',
          },
        ],
      },
      {
        id: 'EP10_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - TARDE',
        elements: [
          {
            type: 'action',
            text: 'LUA assiste à entrevista aliviada, enquanto faz sessão rápida com a DRA. BEATRIZ (Psicóloga) e vê no feed comentários ácidos de BIANCA (Rival) e apoio de CLARA (Humilde).',
          },
        ],
      },
      {
        id: 'EP10_3',
        heading: '3. EXT. CAFETERIA PERTO DO PRÉDIO DE LUA - FINAL DE TARDE',
        elements: [
          {
            type: 'action',
            text: 'Uma mesa ao ar livre, sol suave. LUA está tomando uma água com gás, exausta. Um homem se aproxima com uma bandeja, hesita por um segundo e sorri timidamente.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO (25)',
            parenthetical: '(voz mansa, nostálgica)',
            text: 'Licença... o lugar tá meio cheio. Posso sentar aqui? Lua? Caramba, é você mesma?',
          },
          {
            type: 'action',
            text: 'Lua levanta o rosto, piscando confusa. Demora alguns segundos para reconhecer o rapaz de óculos de armação fina e postura discreta.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(incerta)',
            text: 'Marcelo...? Marcelo da oitava série?',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(sorri, puxando a cadeira)',
            text: 'O próprio. Caramba, que coincidência te achar aqui. Acabei de pegar as chaves de um apê aqui perto na semana passada, depois de ficar uns dias na casa de um amigo no bairro. Vi teus vídeos na internet, confesso que demorei para ligar a influenciadora famosa à garota que dividia o lanche comigo na escola.',
          },
          {
            type: 'action',
            text: 'A tensão nos ombros de Lua diminui um pouco. A menção ao passado traz uma onda estranha de conforto e normalidade em meio ao caos.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(dando um meio sorriso genuíno)',
            text: 'Nossa, Marcelo... quanto tempo! Senta aí. Sabe... eu tô precisando conversar com alguém que não fale de internet há cinco minutos. Minha vida virou um inferno.',
          },
          {
            type: 'action',
            text: 'Marcelo olha para ela com um brilho de adulação e falsa empatia nos olhos, ajeitando os óculos.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            text: 'Pode falar. Eu tenho todo o tempo do mundo para você, Lua. Sempre tive.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 11,
    label: 'EP 11',
    title: 'O Flagra no Celular de Marcelo',
    scenes: [
      {
        id: 'EP11_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'O ambiente está iluminado apenas por uma luminária de canto. LUA (24) e MARCELO (25) estão sentados no sofá comendo pizza. Lua ri de uma lembrança boba de colégio que Marcelo contou. Pela primeira vez em dias, ela parece relaxada.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(sorrindo)',
            text: 'Nossa, eu tinha totalmente esquecido daquele professor de matemática caindo da cadeira! Você lembra de cada detalhe, Marcão.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(com um sorriso doce, olhando nos olhos dela)',
            text: 'As coisas importantes a gente nunca esquece, Lua. Principalmente de quem tratava a gente bem quando ninguém mais olhava.',
          },
          {
            type: 'action',
            text: 'Lua sente um leve toque de carinho na fala dele, mas balança a cabeça, voltando à realidade. Ela pega o celular na mesa de centro.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(suspirando)',
            text: 'Queria que todo mundo fosse igual a você agora. Minha vida tá de cabeça para baixo. Aquela história do hater... piorou. Ele mandou mensagem citando coisas da minha época de escola.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(franzindo a testa, fingindo preocupação)',
            text: 'Sério? Pessoas da escola? Nossa... quer que eu dê uma olhada técnica nisso para você? Na faculdade eu me especializei em segurança de rede e recuperação de dados. Posso checar seu celular se quiser.',
          },
          {
            type: 'action',
            text: 'Lua vai até a cozinha pegar taças. De repente, o celular de Marcelo, deixado sobre a mesa, vibra com uma notificação pop-up na tela. O design da notificação flutuante é idêntico — até no ícone minimalista — ao alerta do sistema que o @Observador_00 sempre usa.',
          },
          {
            type: 'insert',
            character: '@OBSERVADOR_00',
            text: 'INSERT - TELA DO CELULAR DE MARCELO (NOTIFICAÇÃO OCULTA): "@OBSERVADOR_00: O CAFÉ COM ELA ESTÁ AGRADÁVEL? NÃO ESQUECE DE APAGAR OS LOGS DO ROTEADOR DO CORREDOR."',
          },
          {
            type: 'action',
            text: 'Lua se vira com as taças na mão bem a tempo de ver a tela acesa. Ela congela. Os olhos dela vão da tela do celular para o rosto de Marcelo, que entra na cozinha segundos depois, limpando as mãos em um guardanapo.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO (CONT\'D)',
            parenthetical: '(com a voz perfeitamente calma)',
            text: 'Pronto, dei uma olhada rápida no teu roteador, Lua. Pelo que vi, o IP que clonou o teu sinal veio de um roteador bem aqui do prédio. A gente vai achar quem é.',
          },
          {
            type: 'action',
            text: 'Lua sente o sangue sumir do rosto. As taças escorregam levemente de sua mão, fazendo um barulho abafado na bancada. Ela percebe, com pavor absoluto, que o monstro não veio de fora: ele estava sentado no sofá dela comendo pizza.',
          },
        ],
      },
      {
        id: 'EP11_2',
        heading: '2. INT. CORREDOR DO PRÉDIO DE LUA - DIA SEGUINTE',
        elements: [
          {
            type: 'action',
            text: 'ROGÉRIO (40) sai do apartamento de Lua com seu aparelho de varredura. No corredor, o VIZINHO 1 passa e observa a porta.',
          },
          {
            type: 'dialogue',
            character: 'VIZINHO 1',
            parenthetical: '(curioso)',
            text: 'E aí, técnico, achou o problema? Aquele rapaz de óculos tá indo direto pra lá esses dias.',
          },
          {
            type: 'dialogue',
            character: 'ROGÉRIO',
            parenthetical: '(sério)',
            text: 'Só conferindo a rede. Mantenha o apartamento blindado e não deixe estranhos mexerem nos aparelhos.',
          },
        ],
      },
      {
        id: 'EP11_3',
        heading: '3. INT. ESCRITÓRIO / REUNIÃO ONLINE - TARDE',
        elements: [
          {
            type: 'action',
            text: 'LUA está com o notebook aberto diante de CAIO e HELENA (Representante da Marca). Ao fundo, os alertas de um HATER continuam pipocando.',
          },
          {
            type: 'dialogue',
            character: 'HELENA (MARCA)',
            text: 'A ausência prolongada e esses cortes de haters atacando a credibilidade deixam a nossa ação em alerta máximo.',
          },
          {
            type: 'dialogue',
            character: 'CAIO',
            text: 'A Lua tá se organizando pra voltar com tudo. A gente já tem o alinhamento do posicionamento.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(firme)',
            text: 'Eu vou voltar quando estiver segura de verdade. Não vou colocar a minha integridade em risco por contrato nenhum.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(com a voz perfeitamente calma, guardando o celular)',
            text: 'Pronto, dei uma olhada rápida no teu roteador, Lua. Tá tudo sob controle por enquanto. Eu já vou indo pra você descansar, mas amanhã passo aqui pra ver como você tá.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(voz trêmula, forçando um sorriso pálido)',
            text: 'Obrigada, Marcelo... Até amanhã.',
          },
          {
            type: 'action',
            text: 'Marcelo pega o casaco e sai. Assim que a porta fecha, Lua encosta na parede, sem ar, percebendo com pavor absoluto que o stalker estava dentro da casa dela.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 12,
    label: 'EP 12',
    title: '24 Horas de Silêncio e a Sopa na Porta',
    scenes: [
      {
        id: 'EP12_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - TARDE',
        elements: [
          {
            type: 'action',
            text: 'LUA conversa em chamada de vídeo com a DRA. BEATRIZ (Psicóloga), enquanto o ENTREGADOR DE DELIVERY passa na porta e DONA NEIDE (Vizinha 2) observa da fresta do corredor.',
          },
          {
            type: 'dialogue',
            character: 'DRA. BEATRIZ (TELA)',
            text: 'Lua, perceba quem está ocupando espaço na sua casa agora. Alguém que chegou de repente e se coloca como indispensável pode estar limitando a sua autonomia sem que você veja.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(tensa)',
            text: 'É que eu tô exausta, doutora... Quando a gente tá com medo, parece que qualquer mão estendida ajuda.',
          },
        ],
      },
      {
        id: 'EP12_2',
        heading: '2. INT. HALL DO PRÉDIO DE LUA - NOITE',
        elements: [
          {
            type: 'action',
            text: 'RAFAEL (Irmão) chega apressado e encontra BRUNO na recepção, enquanto DONA NEIDE espia o movimento.',
          },
          {
            type: 'dialogue',
            character: 'RAFAEL (IRMÃO)',
            text: 'O que você tá fazendo aqui de novo?',
          },
          {
            type: 'dialogue',
            character: 'BRUNO',
            text: 'Calma, cara. Só te falo uma coisa: fica de olho nesse tal de Marcelo que tá colado na Lua. Tem algo esquisito na forma como ele apareceu do nada.',
          },
          {
            type: 'dialogue',
            character: 'RAFAEL (IRMÃO)',
            text: 'Eu cuido da minha irmã. Mas se tiver qualquer coisa errada com esse cara, eu vou descobrir.',
          },
        ],
      },
      {
        id: 'EP12_3',
        heading: '3. INT. APARTAMENTO DE LUA - QUARTO / COZINHA - NOITE',
        elements: [
          {
            type: 'action',
            text: 'Todas as luzes estão apagadas. A única claridade vem da rua pela janela. LUA está encolhida no canto do sofá, com o notebook fechado e as redes sociais totalmente fora do ar. O celular vibra com um áudio eletrônico de número desconhecido.',
          },
          {
            type: 'dialogue',
            character: 'ÁUDIO NO CELULAR (VOZ ELETRÔNICA)',
            text: '"Se você tentar chamar a polícia ou avisar o seu empresário, eu publico todas as gravações de você trocando de roupa no seu quarto. Você tem 24 horas de silêncio total..."',
          },
          {
            type: 'action',
            text: 'Lua joga o celular na cama, trêmula. Logo em seguida, o som de batidas suaves na porta de entrada ecoa pelo apartamento. Lua sobressalta, olhando para a porta com pavor. Novas batidas, mais insistentes, e a voz de Marcelo abafada do lado de fora:',
          },
          {
            type: 'dialogue',
            character: 'MARCELO (FORA)',
            text: 'Lua? Abre aqui, sou eu, o Marcelo! Vi que suas redes caíram do nada e fiquei preocupado. Vim ver se você tá bem!',
          },
          {
            type: 'action',
            text: 'Lua se levanta devagar, respirando fundo, tentando recompor a feição. Ela caminha até a porta e destrava a fechadura, abrindo uma fresta com a corrente de segurança.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO (DO OUTRO LADO) (CONT\'D)',
            parenthetical: '(olhando com falsa preocupação)',
            text: 'Por que você trancou tudo assim? Tá tudo bem? Deixa eu entrar, eu trouxe sopa para a gente comer. Você não pode ficar sozinha nesse estado.',
          },
          {
            type: 'action',
            text: 'Encurralada pelas ameaças e pela presença dele, Lua engole a seco e abre a porta por completo.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(voz seca, disfarçando)',
            text: 'Entra, Marcelo... Obrigada.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 13,
    label: 'EP 13',
    title: 'Atrito Técnico com Rogério',
    scenes: [
      {
        id: 'EP13_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - MANHÃ',
        elements: [
          {
            type: 'action',
            text: 'ROGÉRIO faz uma checagem com o detector de sinal enquanto MARCELO acompanha de braços cruzados, fingindo entender do assunto, e o VIZINHO 1 aparece na porta perguntando sobre a internet.',
          },
          {
            type: 'dialogue',
            character: 'ROGÉRIO',
            text: 'O ruído no canal continua aparecendo em picos curtos, exatamente quando a rede é exigida.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(sorrindo, metido)',
            text: 'Pode ser interferência dos aparelhos do prédio, né? Às vezes o sinal reflete e dá falso positivo.',
          },
          {
            type: 'dialogue',
            character: 'ROGÉRIO',
            parenthetical: '(olhando para Marcelo com desconfiança)',
            text: 'Interferência não clona firmware nem cria ponte de acesso.',
          },
        ],
      },
      {
        id: 'EP13_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'LUA está sozinha na sala. No notebook, o MODERADOR manda um aviso sobre novas investidas de um HATER nos comentários antigos, e entra uma orientação da DRA. BEATRIZ para ela manter o próprio discernimento.',
          },
          {
            type: 'insert',
            character: 'MODERADOR',
            text: 'INSERT - TELA DO NOTEBOOK (MODERADOR): MODERADOR: "LUA, MAIS UM VÍDEO DESSE HATER TENTANDO FORÇAR CORTE FORA DE CONTEXTO. JÁ DEIXEI TUDO REGISTRADO AQUI."',
          },
          {
            type: 'action',
            text: 'Lua olha para a porta, sabendo que Marcelo está por perto observando cada passo.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 14,
    label: 'EP 14',
    title: 'O Ultimato da Marca e o Alerta na Calçada',
    scenes: [
      {
        id: 'EP14_1',
        heading: '1. INT. ESCRITÓRIO / SALA DE REUNIÃO - DIA',
        elements: [
          {
            type: 'action',
            text: 'CAIO tenta contornar a pressão de HELENA (Representante da Marca), enquanto LUA mantém postura firme. No celular, novas postagens mostram LÉO (Jornalista) especulando sobre o "novo acompanhante" de Lua e BIANCA (Rival) ironizando a situação.',
          },
          {
            type: 'dialogue',
            character: 'HELENA (MARCA)',
            text: 'A exposição virou um cabo de guerra. Precisamos de clareza sobre os próximos passos ou teremos que rever o acordo.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(firme)',
            text: 'Eu vou dar o meu posicionamento na hora certa, com responsabilidade.',
          },
        ],
      },
      {
        id: 'EP14_2',
        heading: '2. EXT. CALÇADA EM FRENTE AO PRÉDIO DE LUA - NOITE',
        elements: [
          {
            type: 'action',
            text: 'RAFAEL (Irmão) conversa sério com BRUNO, enquanto MARCELO sai do prédio com ar tranquilo e observa os dois de longe, com um sorriso frio.',
          },
          {
            type: 'dialogue',
            character: 'BRUNO',
            text: 'Eu te avisei: ele não parece só um amigo antigo que reapareceu por acaso.',
          },
          {
            type: 'dialogue',
            character: 'RAFAEL (IRMÃO)',
            parenthetical: '(olhando para Marcelo)',
            text: 'Ele tá perto demais da minha irmã... e perto demais de tudo o que tá acontecendo.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 15,
    label: 'EP 15',
    title: 'Recuperando a Voz e Cruzando Horários',
    scenes: [
      {
        id: 'EP15_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - TARDE',
        elements: [
          {
            type: 'action',
            text: 'LUA fala em chamada com a DRA. BEATRIZ (Psicóloga). RAFAEL (Irmão) está na sala, atento, enquanto DONA NEIDE (Vizinha 2) passa pelo corredor olhando pela fresta da porta.',
          },
          {
            type: 'dialogue',
            character: 'DRA. BEATRIZ (TELA)',
            text: 'Lua, quando alguém tenta assumir o controle de tudo ao seu redor sob o disfarce de cuidado, o primeiro passo é recuperar a sua própria voz.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(respirando fundo)',
            text: 'Eu tô começando a enxergar isso, doutora. Chega de depender da aprovação ou do controle de qualquer pessoa.',
          },
        ],
      },
      {
        id: 'EP15_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'MARCELO está na sala, aparentando tranquilidade, enquanto LUA lê no celular uma mensagem de apoio de CLARA (Influenciadora Humilde) e um alerta de @Luanáticos_Oficial (Fã Dedicado).',
          },
          {
            type: 'insert',
            character: 'LUANÁTICOS / CLARA',
            text: 'INSERT - TELA DO CELULAR (FÃ DEDICADO & HUMILDE):\nLuanáticos_Oficial: "Lua, cruzamos os horários dos últimos picos de acesso com o que você postou... sempre bate com o exato momento em que alguém estava por perto!"\nCLARA: "TÔ AQUI TORCENDO PELA TUA PAZ, AMIGA."',
          },
          {
            type: 'action',
            text: 'Lua ergue os olhos do celular e encara Marcelo. A falsa segurança começa a ruir.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 16,
    label: 'EP 16',
    title: 'A Prova no Casaco e a Virada no Espelho',
    scenes: [
      {
        id: 'EP16_1',
        heading: '1. INT. APARTAMENTO DE LUA - COZINHA - NOITE',
        elements: [
          {
            type: 'action',
            text: 'MARCELO está de costas para a ilha da cozinha, mexendo em uma panela no fogão. Ele cantarola baixinho, parecendo perfeitamente à vontade, dono do espaço.',
          },
          {
            type: 'action',
            text: 'Na bancada, o casaco de Marcelo está dobrado. Do bolso interno, sobressai o cabo de um pequeno dispositivo eletrônico com luzes de LED piscando discretamente — um mini repetidor de sinal Wi-Fi portátil com a logo idêntica ao equipamento clonado que ROGÉRIO encontrou.',
          },
          {
            type: 'action',
            text: 'Enquanto Marcelo está distraído, LUA entra na cozinha na ponta dos pés, com o celular dela na mão. Sem fazer barulho, ela aciona a câmera e grava um super close do dispositivo no bolso do casaco dele, pegando perfeitamente o número de série e os detalhes.',
          },
          {
            type: 'action',
            text: 'De repente, Marcelo vira o rosto bruscamente para trás. Lua congela, abaixando o celular rápido bem a tempo.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(arqueando uma sobrancelha, desconfiado)',
            text: 'Tudo bem, Lua? Você tá muito calada hoje. Aconteceu alguma coisa?',
          },
          {
            type: 'action',
            text: 'Lua sente o coração parar. Ela força um sorriso pálido, fingindo tontura.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(levando a mão à testa)',
            text: 'Só... enxaqueca forte, Marcão. Acho que é estresse acumulado.',
          },
          {
            type: 'action',
            text: 'Marcelo a analisa por dois segundos inteiros, o olhar estreitado, antes de abrir um sorriso leve e voltar a mexer na sopa. Ao fundo, BIANCA (Rival) posta mais uma ironia nas redes e o VIZINHO 1 passa no corredor.',
          },
        ],
      },
      {
        id: 'EP16_2',
        heading: '2. INT. BANHEIRO DO APARTAMENTO DE LUA - NOITE (TRANSIÇÃO)',
        elements: [
          {
            type: 'action',
            text: 'Lua entra no banheiro, tranca a porta em silêncio e encosta as costas contra a madeira. Ela respira fundo, sufocando o choro e a adrenalina. Com as mãos ainda trêmulas, ela pega o celular do bolso e dá o PLAY no vídeo que acabou de gravar na cozinha.',
          },
          {
            type: 'insert',
            character: 'VÍDEO DO CELULAR',
            text: 'INSERT - TELA DO CELULAR DE LUA: O VÍDEO EM SUPER CLOSE EXIBE O REPETIDOR PORTÁTIL DE WI-FI SOBRESSAINDO DO BOLSO DO CASACO DE MARCELO, REGISTRANDO COM CLAREZA AS LUZES PISCANDO E O NÚMERO DE SÉRIE DO APARELHO.',
          },
          {
            type: 'action',
            text: 'Lua fecha os olhos por um segundo. Quando abre, o pavor em seu rosto dá lugar a um olhar de raiva e clareza absoluta. Ela limpa uma lágrima rápida com a manga da blusa e encara fixamente o próprio reflexo no espelho.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(em um sussurro frio e decidido, olhando no espelho)',
            text: 'Acabou o teu show, Marcelo.',
          },
          {
            type: 'action',
            text: 'Ela guarda o celular no bolso com determinação, destrava a porta e sai pronta para virar o jogo.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 17,
    label: 'EP 17',
    title: 'Denúncia Técnica e Operação de Flagrante',
    scenes: [
      {
        id: 'EP17_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - MANHÃ',
        elements: [
          {
            type: 'action',
            text: 'ROGÉRIO analisa o registro do dispositivo com RAFAEL (Irmão), enquanto o ENTREGADOR DE DELIVERY deixa um pacote na porta e LÉO (Jornalista) e um HATER seguem agitando as redes.',
          },
          {
            type: 'dialogue',
            character: 'ROGÉRIO',
            text: 'Esse modelo de repetidor portátil explica o alcance curto e a clonagem da rede. Com esse registro e os logs que eu separei, dá pra sustentar uma denúncia técnica sólida.',
          },
          {
            type: 'dialogue',
            character: 'RAFAEL (IRMÃO)',
            parenthetical: '(firme)',
            text: 'A gente não vai deixar esse cara encostar mais um dedo nela.',
          },
        ],
      },
      {
        id: 'EP17_2',
        heading: '2. INT. APARTAMENTO DE LUA - BANHEIRO / SALA - TARDE',
        elements: [
          {
            type: 'action',
            text: 'Após falar rapidamente com a DRA. BEATRIZ (Psicóloga), LUA tranca-se no banheiro, abre o WhatsApp e envia a prova para a polícia.',
          },
          {
            type: 'insert',
            character: 'LUA -> DELEGACIA',
            text: 'INSERT - MENSAGEM ENVIADA PARA DELEGACIA: "É ELE. TENHO A PROVA FÍSICA E ELE ESTÁ TRANCADO NO MEU APARTAMENTO AGORA. VENHAM."',
          },
          {
            type: 'insert',
            character: 'DELEGACIA DE CRIMES CIBERNÉTICOS',
            text: 'INSERT - (MENSAGEM DA DELEGACIA DE CRIMES CIBERNÉTICOS): "PROVA TÉCNICA RECEBIDA E CONFIRMADA. ESTAMOS ALINHANDO A OPERAÇÃO DE FLAGRANTE JUNTO AO SEU IRMÃO E À MODERAÇÃO PARA O MOMENTO DA SUA PRÓXIMA TRANSMISSÃO AO VIVO. MANTENHA A CALMA E AJA NATURALMENTE."',
          },
          {
            type: 'action',
            text: 'Lua guarda o celular no bolso do roupão. Ela olha para o próprio reflexo no espelho, limpa as lágrimas com as costas da mão e destrava a porta do banheiro. O jogo de gato e rato acabou. Agora é sobrevivência.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 18,
    label: 'EP 18',
    title: 'Isca Armada e Café da Manhã Tenso',
    scenes: [
      {
        id: 'EP18_1',
        heading: '1. INT. ESCRITÓRIO / SALA DE REUNIÃO - DIA',
        elements: [
          {
            type: 'action',
            text: 'CAIO tenta contornar a situação com HELENA (Representante da Marca), enquanto LUA mantém a calma. No corredor do prédio, DONA NEIDE (Vizinha 2) observa a movimentação.',
          },
          {
            type: 'dialogue',
            character: 'HELENA (MARCA)',
            text: 'Nós precisamos de um desfecho claro e responsável. Se houver exposição irresponsável, encerramos a parceria.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(olhando firme para Helena)',
            text: 'Vai ter transparência e responsabilidade. Eu mesma vou conduzir isso.',
          },
        ],
      },
      {
        id: 'EP18_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - MANHÃ SEGUINTE',
        elements: [
          {
            type: 'action',
            text: 'A luz do sol brilha lá fora, mas o clima dentro do apartamento é cortante. MARCELO está sentado à mesa de jantar, tomando café tranquilamente. LUA está em pé perto da janela, fingindo mexer no celular com as mãos firmes. RAFAEL (Irmão) e o MODERADOR estão a postos para a ação.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(sorrindo de forma cínica)',
            text: 'Sabe, Lua... você andou meio estranha ontem à noite depois que fui embora. Tem certeza de que não tá guardando segredo de mim? Lembra que eu cuido de você.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(sem olhar para ele, voz controlada)',
            text: 'Nenhum segredo, Marcelo. Pelo contrário... decidi que hoje vou dar uma satisfação para os meus seguidores. Vou voltar com tudo nas redes.',
          },
          {
            type: 'action',
            text: 'Marcelo para com a xícara no ar, os olhos brilhando de uma excitação doentia.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            text: 'Sério? Vai voltar a transmitir? Excelente ideia. As pessoas precisam saber que você está segura... sob os meus olhos.',
          },
          {
            type: 'action',
            text: 'Lua aperta o celular com tanta força que os nós dos dedos ficam brancos. Ela engole o ódio e assente.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 19,
    label: 'EP 19',
    title: 'Blindagem Jurídica e Preparação para o Ao Vivo',
    scenes: [
      {
        id: 'EP19_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - TARDE',
        elements: [
          {
            type: 'action',
            text: 'LUA faz o alinhamento com a DRA. BEATRIZ e confere com ROGÉRIO se os logs e o registro do dispositivo estão prontos. Nas redes, LÉO (Jornalista) e BIANCA (Rival) especulam sobre uma suposta quebra de contrato, enquanto CLARA (Humilde) e @Luanáticos_Oficial (Fã Dedicado) enviam apoio.',
          },
          {
            type: 'insert',
            character: 'LÉO / LUANÁTICOS / CLARA',
            text: 'INSERT - TELA DO CELULAR (MENSAGENS & REDES):\nLÉO (POST): "E AGORA? COM A CRISE NO AUGE, SERÁ QUE OS EMPREENDEDORES DO CONTRATO MILIONÁRIO VÃO PULAR FORA?"\nLuanáticos_Oficial: "Estamos todos aqui acompanhando, Lua! Se for pra virar o jogo, é agora!"\nCLARA: "MUITA FORÇA, LUA. VOCÊ NÃO TÁ SOZINHA."',
          },
        ],
      },
      {
        id: 'EP19_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - CONTINUAÇÃO (A SURPRESA)',
        elements: [
          {
            type: 'action',
            text: 'A campainha toca. Lua abre a porta e se surpreende ao ver ARTHUR e CAMILA (Casal Elegante de Empreendedores) entrando com uma pasta executiva, acompanhados do advogado deles.',
          },
          {
            type: 'dialogue',
            character: 'CAMILA',
            parenthetical: '(firme, calorosa)',
            text: 'Lua, vimos os boatos de que íamos recuar... e viemos pessoalmente dizer o contrário.',
          },
          {
            type: 'dialogue',
            character: 'ARTHUR',
            parenthetical: '(sério, impondo respeito)',
            text: 'Na verdade, tivemos uma surpresa esta semana: um intermediário ligado ao perfil que vinha te perseguindo tentou comprar os direitos da nossa parceria para tentar te calar e assumir o controle da tua imagem.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(arregalando os olhos)',
            text: 'O quê?! Ele tentou falar com vocês?!',
          },
          {
            type: 'dialogue',
            character: 'CAMILA',
            parenthetical: '(sorrindo com determinação)',
            text: 'Recusamos na hora e registramos tudo. E viemos te apoiar agora: vamos assinar a blindagem jurídica da sua marca hoje mesmo e bancar o suporte técnico e de segurança para a transmissão desta noite. Você não está sozinha — e não vai recuar.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(emocionada, apertando as mãos de Arthur e Camila)',
            text: 'Obrigada... de verdade. Isso muda tudo.',
          },
        ],
      },
      {
        id: 'EP19_3',
        heading: '3. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'LUA ajusta o tripé e a iluminação com calma e firmeza, olhando para o celular antes da transmissão começar.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(respirando fundo, voz decidida)',
            text: 'Vamos encerrar isso de uma vez por todas.',
          },
          {
            type: 'transition',
            text: 'CORTA PARA: GANCHO FINAL / TELA PRETA.',
          },
        ],
      },
    ],
  },
  {
    number: 20,
    label: 'EP 20',
    title: 'A Live Final e o Sinal Verde (Clímax)',
    scenes: [
      {
        id: 'EP20_1',
        heading: '1. INT. APARTAMENTO DE LUA - SALA DE ESTAR - NOITE',
        elements: [
          {
            type: 'action',
            text: 'A ring light está ligada, banhando o ambiente com luz branca. A câmera do celular está posicionada. LUA, impecavelmente arrumada, senta-se em frente à lente com um sorriso ensaiado. Ao fundo, sentado de propósito em uma poltrona levemente fora do foco da câmera, está MARCELO, assistindo a tudo com um sorriso vitorioso. O MODERADOR acompanha o chat, enquanto CAIO e BRUNO acompanham à distância o desfecho.',
          },
          {
            type: 'insert',
            character: 'MODERADOR (PRIVADO)',
            text: 'INSERT - TELA DO NOTEBOOK (CHAT DE MODERAÇÃO PRIVADO): MODERADOR (PRIVADO): "LUA, ÁUDIO DA LIVE TÁ ESPELHADO EM TEMPO REAL PARA A EQUIPE DO RAFAEL E DA POLÍCIA NO HALL. NO PRIMEIRO SINAL DE DESCONTROLE DELE, A GENTE DÁ O COMANDO."',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(olhando para a câmera, voz firme)',
            text: 'Boa noite, gente! Eu sei que sumi por vinte e quatro horas... mas eu voltei. E hoje, essa live é especial. Hoje a gente vai encerrar essa história do @Observador_00 de uma vez por todas.',
          },
          {
            type: 'action',
            text: 'O chat da live começa a subir numa velocidade absurda, milhares de pessoas entrando em segundos.',
          },
          {
            type: 'dialogue',
            character: 'LUA (CONT\'D)',
            text: 'E eu não estou sozinha hoje. Tenho uma companhia muito especial aqui no estúdio... alguém que me ajudou a juntar todas as peças. Marcelo, vem aqui pra luz. Quer falar um oi para o chat?',
          },
          {
            type: 'action',
            text: 'Marcelo sorri largamente, levanta-se da poltrona e caminha até parar bem ao lado de Lua, acenando para a câmera.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(olhando para a tela)',
            text: 'Olá, pessoal. Só vim garantir que ninguém mais vai machucar a Lua. Ela merece paz.',
          },
          {
            type: 'action',
            text: 'Na tela, o chat começa a congelar em um comentário fixado de um perfil secundário da polícia que está monitorando a ação do lado de fora.',
          },
        ],
      },
      {
        id: 'EP20_2',
        heading: '2. INT. APARTAMENTO DE LUA - SALA DE ESTAR - CONTINUAÇÃO',
        elements: [
          {
            type: 'action',
            text: 'Lua olha para Marcelo com um sorriso gélido, que desfaz a pose de amigável. Ela vira o celular levemente para a tela de seu notebook aberto na mesa de apoio ao lado.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(voz cortante)',
            text: 'Sabe, Marcelo? Você foi muito inteligente clonando meu roteador, colocando escutas nos meus recebidos e usando um repetidor portátil de sinal Wi-Fi... Exatamente igual a esse aqui que está no seu bolso.',
          },
          {
            type: 'action',
            text: 'O sorriso no rosto de Marcelo congela instantaneamente. Ele tateia o bolso do casaco por reflexo, a cor sumindo do seu rosto.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(gaguejando, nervoso)',
            text: 'O... O que você tá dizendo, Lua? Do que você tá falando?',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(apontando o dedo para a cara dele, sem abaixar o tom)',
            text: 'Estou falando de você, Marcelo. O colega de colégio que nunca aceitou um "não", o garoto obcecado que transformou minha casa numa prisão virtual. Você achou que eu não ia reconhecer o IP e o dispositivo que a polícia já rastreou?',
          },
          {
            type: 'action',
            text: 'O chat da live explode em um caos absoluto: "O QUÊ?!", "É ELE?!", "CARACA, O AMIGO É O HATER!"',
          },
        ],
      },
      {
        id: 'EP20_3',
        heading: '3. INT. APARTAMENTO DE LUA - SALA DE ESTAR - CONTINUAÇÃO',
        elements: [
          {
            type: 'action',
            text: 'MARCELO perde o controle totalmente. A máscara de bom moço despenca, revelando um olhar maníaco e distorcido. Ele dá um passo agressivo em direção a Lua, erguendo a voz para o microfone do celular.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(gritando, fora de si)',
            text: 'VOCÊ NÃO TINHA O DIREITO DE EXPOR A GENTE! EU FIZ TUDO POR VOCÊ! EU PROTEGI VOCÊ DOS OUTROS! SEM MIM VOCÊ NÃO É NADA, SUA INGRATA!',
          },
          {
            type: 'action',
            text: 'Marcelo avança e tenta dar um tapa no celular para derrubar a transmissão ao vivo. LUA se desvia rápido, recuando para trás do balcão. Milhares de pessoas assistem em tempo real ao desespero e à fúria descontrolada de Marcelo na tela.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO (CONT\'D)',
            parenthetical: '(agarrando os próprios cabelos, olhando para a lente com ódio puro)',
            text: 'VOCÊS NÃO ENTENDEM! ELA É MINHA! ELA SEMPRE FOI MINHA DESDE A OITAVA SÉRIE!',
          },
          {
            type: 'insert',
            character: 'MODERADOR',
            text: 'INSERT - TELA DO NOTEBOOK (PAINEL DE CONTROLE): MODERADOR (APERTANDO O COMANDO): "SINAL VERDE: ENTRAR AGORA!"',
          },
          {
            type: 'action',
            text: 'De repente, o som de SIRENES POLICIAIS começa a ecoar abafado do lado de fora da janela do apartamento.',
          },
        ],
      },
      {
        id: 'EP20_4',
        heading: '4. INT. APARTAMENTO DE LUA - SALA DE ESTAR - SEGUNDOS DEPOIS',
        elements: [
          {
            type: 'action',
            text: 'A porta de entrada do apartamento é esmagada e arrombada com um estrondo violento. DOIS POLICIAIS FEDERAIS/CIBERNÉTICOS entram correndo com armas em punho, com RAFAEL (Irmão) logo atrás. Antes que Marcelo consiga reagir, ele é imobilizado com violência contra o chão da sala, algemado com as mãos para trás.',
          },
          {
            type: 'dialogue',
            character: 'MARCELO',
            parenthetical: '(gritando, com o rosto prensado no chão)',
            text: 'ME SOLTA! VOCÊS NÃO PODEM FAZER ISSO! LUA, DIZ PRA ELES! LUA!',
          },
          {
            type: 'action',
            text: 'LUA está encostada na bancada da cozinha, respirando fundo, com os olhos marejados de alívio e adrenalina pura. Ela caminha lentamente até a mesa, olha fixamente para a lente do celular que continua transmitindo tudo para mais de 100 mil espectadores atônitos.',
          },
          {
            type: 'dialogue',
            character: 'LUA',
            parenthetical: '(voz firme, olhando direto na câmera)',
            text: 'A transmissão de hoje acabou, pessoal. A justiça foi feita.',
          },
          {
            type: 'action',
            text: 'Lua estica o braço, toca na tela do celular e encerra a transmissão ao vivo. A tela pisca e fica totalmente PRETA.',
          },
          {
            type: 'transition',
            text: 'FIM',
          },
        ],
      },
    ],
  },
];
