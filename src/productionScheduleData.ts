export interface SceneData {
  number: string;
  episode: string;
  location: string;
  time: string;
  type: string;
  setDay: string;
  description: string;
}

export const SCENES: SceneData[] = [
  { number: '01.1', episode: 'EP 01', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sexta · Set 1 (21:00)', description: 'Live inicial de Lua. @Observador_00 cita a caneca lascada fora do quadro e manda fechar a cortina da esquerda.' },
  { number: '01.2', episode: 'EP 01', location: 'HALL DO APARTAMENTO DE LUA', time: 'NOITE', type: 'INT', setDay: 'Sexta · Set 1 (21:00)', description: 'Interfone toca. Lua encontra caixa preta no tapete com bilhete: "Você fica ainda mais bonita quando não sabe que está sendo gravada". Contador cai para 1 espectador.' },
  { number: '02.1', episode: 'EP 02', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'DIA SEGUINTE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Lua derruba vaso de cerâmica ao limpar bancada. Caio liga minimizando a invasão e cobrando stories pelo engajamento.' },
  { number: '02.2', episode: 'EP 02', location: 'HALL DO APARTAMENTO DE LUA', time: 'DIA', type: 'INT', setDay: 'Sábado · Set 3 (13:30)', description: 'Entregador deixa pacote pago sem remetente ("pra acompanhar o café da manhã"). Vizinho 1 revela ter visto rapaz de boné na escada de serviço.' },
  { number: '02.3', episode: 'EP 02', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'DIA', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Pacote revela caneca nova idêntica à lascada. Clara envia story de apoio; @Observador_00 envia DM citando o vaso quebrado.' },
  { number: '03.1', episode: 'EP 03', location: 'APARTAMENTO DE LUA - QUARTO / CORREDOR', time: 'NOITE', type: 'INT', setDay: 'Sexta · Set 1 (21:00)', description: 'Luzes apagadas, Lua anda com abajur. Chamada anônima repete a própria voz dela com eco. WhatsApp recebe vídeo ao vivo de trás do urso de pelúcia.' },
  { number: '03.2', episode: 'EP 03', location: 'CAFETERIA MODERNA (MESA GOURMET)', time: 'DIA', type: 'INT', setDay: 'Sábado · Set 4 (17:00)', description: 'Helena suspende campanha diante de ataques de haters. Caio propõe a live "Caçando o Hater ao Vivo" usando a crise a favor das métricas.' },
  { number: '04.1', episode: 'EP 04', location: 'CHÁCARA DE LUXO (VARANDA GOURMET)', time: 'MANHÃ', type: 'EXT', setDay: 'Domingo · Set 6 (08:15)', description: 'Arthur e Camila recebem Lua com elegância e propõem linha societária exclusiva e contrato milionário.' },
  { number: '04.2', episode: 'EP 04', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Sessão em vídeo com Dra. Beatriz, que alerta Lua para trancar tudo e proteger sua privacidade antes de abrir câmeras.' },
  { number: '04.3', episode: 'EP 04', location: 'CORREDOR DO PRÉDIO DE LUA', time: 'FINAL DE TARDE', type: 'INT', setDay: 'Sábado · Set 3 (13:30)', description: 'Dona Neide insinua boatos sobre o ex na portaria e vaza áudio para Léo Vasconcelos publicar nota sensacionalista.' },
  { number: '05.1', episode: 'EP 05', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sexta · Set 1 (21:00)', description: 'Live bate 55 mil espectadores. Fã @Luanáticos_Oficial rastreia servidor local. Lua clica em link SMS, vê câmera escondida do quarto e mensagem de @Observador_00 no corredor.' },
  { number: '05.2', episode: 'EP 05', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'DIA SEGUINTE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Técnico Rogério faz varredura, acha microescuta na caixa e descobre Wi-Fi clonado por repetidor portátil. Vizinho 1 comenta queda do sinal.' },
  { number: '06.1', episode: 'EP 06', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'MANHÃ', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Rogério instala logger no roteador. Entregador deixa foto impressa da porta; Bianca ironiza na internet. Irmão Rafael chega com mochila e chave reserva.' },
  { number: '07.1', episode: 'EP 07', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Dra. Beatriz orienta Lua a não acusar sem prova; chegam DM de Clara e corte ácido de Hater.' },
  { number: '07.2', episode: 'EP 07', location: 'HALL DO PRÉDIO DE LUA / FACHADA', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 3 (13:30)', description: 'Lua desce ao lobby e briga com Bruno acusando-o da invasão. Após ele sair, @Observador_00 manda mensagem citando "tempo de colégio".' },
  { number: '08.1', episode: 'EP 08', location: 'ESCRITÓRIO / SALA DE REUNIÃO', time: 'DIA', type: 'INT', setDay: 'Sábado · Set 4 (17:00)', description: 'Helena exige controle imediato da imagem antes de liberar nova verba; Lua garante que não transformará a vida pessoal em espetáculo.' },
  { number: '08.2', episode: 'EP 08', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Entregador deixa pedido. Bruno liga sério alertando ter visto um rapaz de óculos perto do poste observando a janela e entrando no prédio ao lado.' },
  { number: '09.1', episode: 'EP 09', location: 'CORREDOR DO PRÉDIO DE LUA', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 3 (13:30)', description: 'Lua e Rafael saem do elevador e cortam a curiosidade de Dona Neide no corredor.' },
  { number: '09.2', episode: 'EP 09', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Léo publica matéria sobre "irmão guarda-costas"; @Luanáticos_Oficial cruza horários e aponta ligação com época de colégio. Lua desce à cafeteria.' },
  { number: '10.1', episode: 'EP 10', location: 'EXT. ESTÚDIO / PAINEL DE MÍDIA', time: 'MANHÃ', type: 'EXT', setDay: 'Domingo · Set 6 (08:15)', description: 'Léo provoca Arthur e Camila sobre a crise de Lua diante de painel corporativo; o casal defende publicamente o caráter da influenciadora.' },
  { number: '10.2', episode: 'EP 10', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Lua assiste à entrevista aliviada durante sessão com Dra. Beatriz entre comentários de Bianca e apoio de Clara.' },
  { number: '10.3', episode: 'EP 10', location: 'CAFETERIA / REUNIÃO ONLINE', time: 'FINAL DE TARDE', type: 'EXT', setDay: 'Sábado · Set 4 (17:00)', description: 'Marcelo (25), de óculos armação fina, aborda Lua com água com gás fingindo reencontro casual da 8ª série e conquista sua confiança.' },
  { number: '11.1', episode: 'EP 11', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sexta · Set 1 (21:00)', description: 'Lua e Marcelo comem pizza no sofá lembrando o colégio. Celular de Marcelo acende notificação secreta de @Observador_00; Lua congela em pavor.' },
  { number: '11.2', episode: 'EP 11', location: 'CORREDOR DO PRÉDIO DE LUA', time: 'DIA SEGUINTE', type: 'INT', setDay: 'Sábado · Set 3 (13:30)', description: 'Rogério sai com detector de sinal; Vizinho 1 comenta que o "rapaz de óculos" tem ido direto ao apartamento.' },
  { number: '11.3', episode: 'EP 11', location: 'ESCRITÓRIO / REUNIÃO ONLINE', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 4 (17:00)', description: 'Helena e Caio pressionam por posicionamento em reunião online enquanto Marcelo disfarça despedida e sai levando o casaco.' },
  { number: '12.1', episode: 'EP 12', location: 'APARTAMENTO DE LUA - CORREDOR / PORTA', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 3 (13:30)', description: 'Sessão com Dra. Beatriz enquanto Entregador passa na porta e Dona Neide esfrega/observa da fresta do corredor.' },
  { number: '12.2', episode: 'EP 12', location: 'HALL DO PRÉDIO DE LUA', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 3 (13:30)', description: 'Rafael encontra Bruno na recepção; Bruno reforça alerta sobre Marcelo enquanto Dona Neide observa a movimentação.' },
  { number: '12.3', episode: 'EP 12', location: 'APARTAMENTO DE LUA - QUARTO / COZINHA', time: 'NOITE', type: 'INT', setDay: 'Sexta · Set 1 (21:00)', description: 'Áudio eletrônico chantageia Lua com 24h de silêncio sob ameaça de vazar vídeos íntimos. Marcelo bate à porta trazendo pote térmico de sopa e entra.' },
  { number: '13.1', episode: 'EP 13', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'MANHÃ', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Rogério mede picos de ruído na rede diante de Marcelo, que tenta minimizar sugerindo falso positivo enquanto Vizinho 1 passa.' },
  { number: '13.2', episode: 'EP 13', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Moderador alerta sobre novo corte de Hater enquanto Lua percebe a vigilância constante de Marcelo.' },
  { number: '14.1', episode: 'EP 14', location: 'ESCRITÓRIO / SALA DE REUNIÃO', time: 'DIA', type: 'INT', setDay: 'Sábado · Set 4 (17:00)', description: 'Helena exige desfecho claro diante de notas de Léo e reacts de Bianca; Lua mantém firmeza.' },
  { number: '14.2', episode: 'EP 14', location: 'CALÇADA EM FRENTE AO PRÉDIO / GARAGEM', time: 'NOITE', type: 'EXT', setDay: 'Domingo · Set 7 (13:30)', description: 'Rafael e Bruno conversam sério sobre a proximidade suspeita de Marcelo enquanto o stalker os observa de longe com sorriso frio.' },
  { number: '15.1', episode: 'EP 15', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Com Rafael atento na sala e Dona Neide espiando da fresta, Dra. Beatriz orienta Lua a recuperar sua própria voz contra o controle disfarçado de cuidado.' },
  { number: '15.2', episode: 'EP 15', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: '@Luanáticos_Oficial envia cruzamento de horários provando que ataques batem com visitas presenciais. Lua encara Marcelo.' },
  { number: '16.1', episode: 'EP 16', location: 'APARTAMENTO DE LUA - COZINHA', time: 'NOITE', type: 'INT', setDay: 'Sexta · Set 1 (21:00)', description: 'Marcelo cozinha de costas; Lua grava em super close o mini repetidor Wi-Fi com LEDs piscando no bolso do casaco dele.' },
  { number: '16.2', episode: 'EP 16', location: 'BANHEIRO DA SUÍTE PREMIUM', time: 'NOITE', type: 'INT', setDay: 'Sexta · Set 1 (21:00)', description: 'A Virada no Espelho: trancada no banheiro, Lua confere o vídeo e o número de série e sussurra ao espelho: "Acabou o teu show, Marcelo."' },
  { number: '17.1', episode: 'EP 17', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'MANHÃ', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Rogério e Rafael analisam o número de série e os logs ocultos que sustentam denúncia criminal sólida.' },
  { number: '17.2', episode: 'EP 17', location: 'BANHEIRO / SALA', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Lua de roupão no banheiro envia prova técnica por WhatsApp à Delegacia de Crimes Cibernéticos, que confirma operação de flagrante.' },
  { number: '18.1', episode: 'EP 18', location: 'ESCRITÓRIO / SALA DE REUNIÃO', time: 'DIA', type: 'INT', setDay: 'Sábado · Set 4 (17:00)', description: 'Lua garante a Helena e Caio que haverá transparência e que ela mesma conduzirá o desfecho.' },
  { number: '18.2', episode: 'EP 18', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'MANHÃ SEGUINTE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Lua anuncia para Marcelo na mesa de café da manhã que voltará ao vivo hoje. Ele comemora, enquanto Rafael e Moderador preparam o cerco.' },
  { number: '19.1', episode: 'EP 19', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'TARDE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Lua alinha últimas etapas com Dra. Beatriz e Rogério enquanto Clara e fãs enviam força contra especulações de Léo e Bianca.' },
  { number: '19.2', episode: 'EP 19', location: 'INT. SALA DO APARTAMENTO DE LUA (A SURPRESA)', time: 'TARDE', type: 'INT', setDay: 'Domingo · Set 6 (08:15)', description: 'Arthur e Camila chegam de surpresa ao apê de Lua com pasta executiva e Advogado (terno), revelam tentativa de compra do stalker e assinam a blindagem jurídica.' },
  { number: '19.3', episode: 'EP 19', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 2 (08:15)', description: 'Lua posiciona tripé, ring light e celular com calma decidida antes de abrir a live final.' },
  { number: '20.1', episode: 'EP 20', location: 'APARTAMENTO DE LUA - SALA COM RING LIGHT', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 5 (21:00)', description: 'Live de desmascaramento para 100 mil espectadores. Áudio espelhado para Rafael e polícia no hall. Lua chama Marcelo para a luz do ring light.' },
  { number: '20.2', episode: 'EP 20', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 5 (21:00)', description: 'Lua expõe o repetidor no casaco de Marcelo ao vivo para a tela do notebook; o chat explode revelando o stalker.' },
  { number: '20.3', episode: 'EP 20', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 5 (21:00)', description: 'Surto de Marcelo ao vivo tentando derrubar o celular. Moderador aciona o comando "SINAL VERDE: ENTRAR AGORA!".' },
  { number: '20.4', episode: 'EP 20', location: 'APARTAMENTO DE LUA - SALA DE ESTAR', time: 'NOITE', type: 'INT', setDay: 'Sábado · Set 5 (21:00)', description: '2 Policiais cibernéticos/federais e Rafael arrombam a porta e algemam Marcelo no chão. Lua olha para a lente e encerra a transmissão: "A justiça foi feita."' },
];

export interface ContinuitySceneRow {
  id: string;
  dayGroup: 'sexta' | 'sabado' | 'domingo_segunda';
  cenaLocal: string;
  elencoFigurino: string;
  aderecosNotas: string;
}

export const CONTINUITY_SCENE_ROWS: ContinuitySceneRow[] = [
  // Sexta-Feira (8)
  {
    id: 'cont_sex_ep1_c1',
    dayGroup: 'sexta',
    cenaLocal: 'EP1_C1 · Sala (Noite)',
    elencoFigurino: 'Lua (Fase 1: look impecável de live)',
    aderecosNotas: 'Ring light ligado, notebook com painel de moderação, celular no tripé, caneca com borda traseira lascada, carregador/fio solto no sofá/tapete, cortina esquerda.',
  },
  {
    id: 'cont_sex_ep1_c2',
    dayGroup: 'sexta',
    cenaLocal: 'EP1_C2 · Hall (Noite)',
    elencoFigurino: 'Lua (Fase 1, segurando celular)',
    aderecosNotas: "Celular com live aberta (virado para o chão), caixa preta pequena no tapete de entrada, bilhete impresso ('Você fica ainda mais bonita...').",
  },
  {
    id: 'cont_sex_ep3_c1',
    dayGroup: 'sexta',
    cenaLocal: 'EP3_C1 · Quarto / Corredor',
    elencoFigurino: 'Lua (Fase 1, roupa de dormir/casa)',
    aderecosNotas: 'Luz azulada da TV na sala, abajur portátil na mão, corrente de segurança travada na porta, celular na cama, urso de pelúcia na estante.',
  },
  {
    id: 'cont_sex_ep5_c1',
    dayGroup: 'sexta',
    cenaLocal: 'EP5_C1 · Sala (Noite)',
    elencoFigurino: 'Lua (Fase 1, energia forçada)',
    aderecosNotas: 'Ring light aceso, notebook de moderação ao lado, celular transmitindo live, porta da sala fechada.',
  },
  {
    id: 'cont_sex_ep11_c1',
    dayGroup: 'sexta',
    cenaLocal: 'EP11_C1 · Sala (Noite)',
    elencoFigurino: 'Lua (Fase 2: casual/relaxada) + Marcelo (neutro + óculos)',
    aderecosNotas: 'Luminária de canto acesa, caixa de pizza aberta no sofá/mesa, guardanapos, taças na cozinha, celular de Marcelo sobre a mesa de centro.',
  },
  {
    id: 'cont_sex_ep12_c3',
    dayGroup: 'sexta',
    cenaLocal: 'EP12_C3 · Quarto / Cozinha',
    elencoFigurino: 'Lua (Fase 2: abalada) + Marcelo (casaco)',
    aderecosNotas: 'Luz apenas da rua pela janela, notebook fechado, celular na cama, corrente na porta, pote térmico com sopa trazido por Marcelo.',
  },
  {
    id: 'cont_sex_ep16_c1',
    dayGroup: 'sexta',
    cenaLocal: 'EP16_C1 · Cozinha (Noite)',
    elencoFigurino: 'Lua (Fase 3: transição) + Marcelo (de costas)',
    aderecosNotas: 'Panela no fogão, casaco de Marcelo dobrado na bancada com repetidor portátil Wi-Fi (LEDs piscando) no bolso interno, celular de Lua gravando.',
  },
  {
    id: 'cont_sex_ep16_c2',
    dayGroup: 'sexta',
    cenaLocal: 'EP16_C2 · Banheiro (Noite)',
    elencoFigurino: 'Lua (mesmo figurino de EP16_C1)',
    aderecosNotas: 'Espelho do banheiro (Suíte Premium), porta trancada, celular de Lua exibindo o vídeo do repetidor no casaco.',
  },
  // Sábado (20)
  {
    id: 'cont_sab_ep2_c1',
    dayGroup: 'sabado',
    cenaLocal: 'EP2_C1 · Sala (Dia)',
    elencoFigurino: 'Lua (Fase 1: olheiras leves, cabelo preso)',
    aderecosNotas: 'Bancada da cozinha, pano de prato, vaso de cerâmica decorativo (quebrável), cacos no chão, xícara de café, notebook aberto, suporte de celular.',
  },
  {
    id: 'cont_sab_ep2_c3',
    dayGroup: 'sabado',
    cenaLocal: 'EP2_C3 · Sala (Dia)',
    elencoFigurino: 'Lua (mesmo look EP2_C1)',
    aderecosNotas: 'Pacote pardo aberto revelando caneca NOVA idêntica sem lasca, cacos ainda no chão/parede ao fundo, celular vibrando.',
  },
  {
    id: 'cont_sab_ep4_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP4_C2 · Sala (Tarde)',
    elencoFigurino: 'Lua (Fase 1)',
    aderecosNotas: 'Celular/notebook em videochamada com Dra. Beatriz.',
  },
  {
    id: 'cont_sab_ep5_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP5_C2 · Sala (Dia)',
    elencoFigurino: 'Lua (Fase 1/2), Rogério (colete TI), Vizinho 1',
    aderecosNotas: 'Aparelho de varredura de sinal + maleta técnica de Rogério, cabos no painel da TV, caixa de recebido com microescuta.',
  },
  {
    id: 'cont_sab_ep6_c1',
    dayGroup: 'sabado',
    cenaLocal: 'EP6_C1 · Sala (Manhã)',
    elencoFigurino: 'Lua (Fase 2), Rogério, Entregador, Rafael (jaqueta)',
    aderecosNotas: 'Equipamento de logs no roteador, corrente na porta, envelope pardo + foto impressa da porta, mochila de Rafael.',
  },
  {
    id: 'cont_sab_ep7_c1',
    dayGroup: 'sabado',
    cenaLocal: 'EP7_C1 · Sala (Tarde)',
    elencoFigurino: 'Lua (Fase 2)',
    aderecosNotas: 'Videochamada com Dra. Beatriz + celular com notificações.',
  },
  {
    id: 'cont_sab_ep8_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP8_C2 · Sala (Noite)',
    elencoFigurino: 'Lua (Fase 2), Entregador',
    aderecosNotas: 'Cortina fechada (simular noite), pacote de delivery na porta, celular na chamada de áudio com Bruno.',
  },
  {
    id: 'cont_sab_ep9_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP9_C2 · Sala (Noite)',
    elencoFigurino: 'Lua (Fase 2), Rafael',
    aderecosNotas: 'Cortina fechada, celular com mensagens do fã e jornalista.',
  },
  {
    id: 'cont_sab_ep10_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP10_C2 · Sala (Tarde)',
    elencoFigurino: 'Lua (Fase 2)',
    aderecosNotas: 'TV/notebook exibindo entrevista de Arthur & Camila, celular em chamada com Dra. Beatriz.',
  },
  {
    id: 'cont_sab_ep13_c1',
    dayGroup: 'sabado',
    cenaLocal: 'EP13_C1 · Sala (Manhã)',
    elencoFigurino: 'Rogério, Marcelo, Vizinho 1',
    aderecosNotas: 'Detector de sinal na mão de Rogério, roteador visível.',
  },
  {
    id: 'cont_sab_ep13_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP13_C2 · Sala (Noite)',
    elencoFigurino: 'Lua (Fase 2)',
    aderecosNotas: 'Cortina fechada, notebook aberto com chat do Moderador.',
  },
  {
    id: 'cont_sab_ep15_c1',
    dayGroup: 'sabado',
    cenaLocal: 'EP15_C1 · Sala (Tarde)',
    elencoFigurino: 'Lua (Fase 2), Rafael, Dona Neide (corredor)',
    aderecosNotas: 'Chamada de vídeo com Dra. Beatriz, porta entreaberta para Dona Neide.',
  },
  {
    id: 'cont_sab_ep15_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP15_C2 · Sala (Noite)',
    elencoFigurino: 'Lua (Fase 2), Marcelo',
    aderecosNotas: 'Cortina fechada, celular na mão de Lua.',
  },
  {
    id: 'cont_sab_ep17_c1',
    dayGroup: 'sabado',
    cenaLocal: 'EP17_C1 · Sala (Manhã)',
    elencoFigurino: 'Rogério, Rafael, Entregador',
    aderecosNotas: 'Notebook/tablet com logs do repetidor, pacote de delivery na porta.',
  },
  {
    id: 'cont_sab_ep17_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP17_C2 · Banheiro / Sala',
    elencoFigurino: 'Lua (Fase 3: roupão)',
    aderecosNotas: 'Espelho do banheiro, celular no bolso do roupão, chamada rápida com Dra. Beatriz.',
  },
  {
    id: 'cont_sab_ep18_c2',
    dayGroup: 'sabado',
    cenaLocal: 'EP18_C2 · Sala (Manhã)',
    elencoFigurino: 'Lua (Fase 3), Marcelo',
    aderecosNotas: 'Mesa de jantar posta para café da manhã, xícara na mão de Marcelo, celular apertado por Lua.',
  },
  {
    id: 'cont_sab_ep19_c1_c3',
    dayGroup: 'sabado',
    cenaLocal: 'EP19_C1 / C3 · Sala (Tarde/Noite)',
    elencoFigurino: 'Lua (Fase 3), Rogério',
    aderecosNotas: 'Logs técnicos conferidos (C1); tripé, ring light e luz ajustados para live (C3).',
  },
  {
    id: 'cont_sab_set3',
    dayGroup: 'sabado',
    cenaLocal: 'Set 3 (13:30) · Corredor & Hall',
    elencoFigurino: 'Lua, Rafael, Bruno, Rogério, Entregador, Vizinho 1, Dona Neide',
    aderecosNotas: 'EP2_C2: pacote pardo + guia de cachorro. EP4_C3: correspondência + celular. EP7_C2: porta de vidro/portaria. EP9_C1, EP11_C2, EP12_C1, EP12_C2: movimentação de porta e corredor.',
  },
  {
    id: 'cont_sab_set4',
    dayGroup: 'sabado',
    cenaLocal: 'Set 4 (17:00) · Cafeteria / Reunião',
    elencoFigurino: 'Lua, Caio, Helena, Marcelo (Dona Neide corte)',
    aderecosNotas: 'EP3_C2: espresso + copo descartável (Lua com corretivo). EP8_C1, EP14_C1, EP18_C1: mesa corporativa/notebooks. EP10_C3: bandeja + água com gás. EP11_C3: notebook online + casaco de Marcelo.',
  },
  {
    id: 'cont_sab_set5',
    dayGroup: 'sabado',
    cenaLocal: 'Set 5 (21:00) · EP20_C1 a C4 (Clímax)',
    elencoFigurino: 'Lua (Fase 3: look poder/batom vermelho), Marcelo (casaco c/ repetidor), Rafael, 2 Policiais',
    aderecosNotas: 'Ring light aceso, celular no tripé, notebook de moderação aberto ao lado, poltrona ao fundo, repetidor Wi-Fi no bolso de Marcelo, algemas e equipamento tático policial.',
  },
  // Domingo & Segunda (7)
  {
    id: 'cont_dom_ep4_c1',
    dayGroup: 'domingo_segunda',
    cenaLocal: 'EP4_C1 · Varanda Gourmet (Dom 08h15)',
    elencoFigurino: 'Lua (Fase 1), Arthur & Camila (linho tons claros)',
    aderecosNotas: 'Jarras e copos de suco natural servidos na Varanda Gourmet da chácara.',
  },
  {
    id: 'cont_dom_ep10_c1',
    dayGroup: 'domingo_segunda',
    cenaLocal: 'EP10_C1 · Estúdio Mídia (Dom 08h15)',
    elencoFigurino: 'Léo Vasconcelos, Arthur & Camila (elegantes)',
    aderecosNotas: 'Fundo corporativo neutro, microfone de lapela/mão para entrevista.',
  },
  {
    id: 'cont_dom_ep19_c2',
    dayGroup: 'domingo_segunda',
    cenaLocal: 'EP19_C2 · Sala Apê (Dom 08h15)',
    elencoFigurino: 'Lua (Fase 3), Arthur, Camila + Advogado (terno)',
    aderecosNotas: 'Pasta executiva com contrato impresso e caneta para assinatura.',
  },
  {
    id: 'cont_dom_ep14_c2',
    dayGroup: 'domingo_segunda',
    cenaLocal: 'EP14_C2 · Calçada / Garagem (Dom 13h30)',
    elencoFigurino: 'Rafael, Bruno, Marcelo (ao fundo)',
    aderecosNotas: 'Iluminação externa noturna/sombra na fachada ou garagem da chácara.',
  },
  {
    id: 'cont_dom_set8',
    dayGroup: 'domingo_segunda',
    cenaLocal: 'Set 8 (Dom 17h) · Núcleo Mídia & Reacts',
    elencoFigurino: 'Bianca, Clara, Hater, Fã Dedicado, Léo, Moderador, Dra. Beatriz, Caio',
    aderecosNotas: 'Fundos neutros/jardim simulando estúdios caseiros e escritórios para vídeos de feed, DMs, reacts e videochamadas.',
  },
  {
    id: 'cont_dom_set9',
    dayGroup: 'domingo_segunda',
    cenaLocal: 'Set 9 (Dom 21h) · Inserts & Pickups',
    elencoFigurino: 'Equipe técnica + dublês de mão',
    aderecosNotas: 'Execução integral do Checklist de Inserts & Pickups (31 itens: telas de celular/notebook, objetos e wild tracks).',
  },
  {
    id: 'cont_seg_monologos',
    dayGroup: 'domingo_segunda',
    cenaLocal: 'Segunda (08h15–16h30) · Monólogos & Fotos',
    elencoFigurino: 'TODOS OS 19 ATORES (figurino principal de cada personagem)',
    aderecosNotas: 'Monólogos individuais nos sets iluminados + 3 fotos por ator (deck da piscina, gramado e varanda gourmet) + Pickups rápidos às 16h00.',
  },
];

export interface PickupChecklistItem {
  id: string;
  ep: string;
  description: string;
  tag: string;
}

export interface PickupChecklistSection {
  id: string;
  title: string;
  subtitle: string;
  items: PickupChecklistItem[];
}

export const PICKUPS_CHECKLIST_SECTIONS: PickupChecklistSection[] = [
  {
    id: 'inserts_notebook',
    title: '1. Inserts de Notebook (Telas / Gravação Limpa ou Tela Verde)',
    subtitle: 'Captar primeiro as telas em plano fechado e em ângulo para facilitar a montagem sem travar a equipe de som.',
    items: [
      {
        id: 'pick_nb_1',
        ep: 'Ep 01',
        description: 'Chat privado do Moderador alertando sobre spam/perfil sem foto e, depois, perguntando se bloqueia @Observador_00 após silenciá-lo.',
        tag: 'Notebook / Mod',
      },
      {
        id: 'pick_nb_2',
        ep: 'Ep 05',
        description: 'Mensagem de @Luanáticos_Oficial sobre servidor na zona sul + WhatsApp de Caio cobrando 55 mil ao vivo.',
        tag: 'Notebook / Chat',
      },
      {
        id: 'pick_nb_3',
        ep: 'Ep 13',
        description: 'Aviso do Moderador sobre novo vídeo do Hater tentando forçar corte fora de contexto.',
        tag: 'Notebook / Mod',
      },
      {
        id: 'pick_nb_4',
        ep: 'Ep 20',
        description: 'Chat privado do Moderador informando que o áudio da live está espelhado para Rafael e a polícia no hall.',
        tag: 'Notebook / Clímax',
      },
      {
        id: 'pick_nb_5',
        ep: 'Ep 20',
        description: 'Painel de controle do Moderador acionando o comando: "SINAL VERDE: ENTRAR AGORA!".',
        tag: 'Notebook / Clímax',
      },
    ],
  },
  {
    id: 'inserts_celular',
    title: '2. Inserts de Celular (Feeds, DMs, Live & Celular do Marcelo)',
    subtitle: 'Gravar com brilho calibrado para evitar estouro em câmera vertical (9:16).',
    items: [
      {
        id: 'pick_cel_1',
        ep: 'Ep 01',
        description: 'Chat da live (@Luanáticos_Oficial e comentários de @Observador_00 sobre caneca lascada, fio solto, cortina esquerda e "Gostou do presente? Abre.") + contador caindo para 1.',
        tag: 'Celular Lua / Live',
      },
      {
        id: 'pick_cel_2',
        ep: 'Ep 02',
        description: 'Story de apoio de Clara + DM de @Observador_00 citando o vaso de cerâmica e a caneca nova.',
        tag: 'Celular Lua / DM',
      },
      {
        id: 'pick_cel_3',
        ep: 'Ep 03',
        description: 'Chamada de número privado, notificações do Hater e vídeo ao vivo no WhatsApp mostrando Lua na cama de costas para o urso.',
        tag: 'Celular Lua / Vídeo',
      },
      {
        id: 'pick_cel_4',
        ep: 'Ep 04',
        description: 'Post de fofoca de Léo Vasconcelos sobre briga na portaria + mensagem de Bruno avisando que está na portaria.',
        tag: 'Celular Lua / Feed',
      },
      {
        id: 'pick_cel_5',
        ep: 'Ep 05',
        description: 'SMS com link curto ("Quer me achar? Clica aí."), player em tempo real da câmera do armário e mensagem fixa de @Observador_00 no chat.',
        tag: 'Celular Lua / Player',
      },
      {
        id: 'pick_cel_6',
        ep: 'Ep 06',
        description: 'Vídeo irônico de Bianca (Rival) + alerta privado do Moderador sobre o bloqueio automático dos perfis.',
        tag: 'Celular Lua / Feed',
      },
      {
        id: 'pick_cel_7',
        ep: 'Ep 07',
        description: 'DM de apoio de Clara, corte de vídeo do Hater e mensagem de @Observador_00 citando o "tempo de colégio".',
        tag: 'Celular Lua / DM',
      },
      {
        id: 'pick_cel_8',
        ep: 'Ep 09',
        description: 'Post sensacionalista de Léo sobre guarda-costas + DM de @Luanáticos_Oficial cruzando o horário das mensagens.',
        tag: 'Celular Lua / DM',
      },
      {
        id: 'pick_cel_9',
        ep: 'Ep 11',
        description: 'Celular de Marcelo: Notificação pop-up oculta na mesa ("@OBSERVADOR_00: O CAFÉ COM ELA ESTÁ AGRADÁVEL? NÃO ESQUECE DE APAGAR OS LOGS...").',
        tag: 'Celular Marcelo',
      },
      {
        id: 'pick_cel_10',
        ep: 'Ep 15',
        description: 'Mensagens de @Luanáticos_Oficial (cruzamento de picos de acesso) e de apoio de Clara.',
        tag: 'Celular Lua / Chat',
      },
      {
        id: 'pick_cel_11',
        ep: 'Ep 16',
        description: 'Player do vídeo gravado por Lua exibindo em super close o repetidor portátil de Wi-Fi no casaco de Marcelo (LEDs piscando e número de série).',
        tag: 'Celular Lua / Player',
      },
      {
        id: 'pick_cel_12',
        ep: 'Ep 17',
        description: 'Mensagem enviada para a delegacia + resposta oficial da Delegacia de Crimes Cibernéticos alinhando o flagrante.',
        tag: 'Celular Lua / WhatsApp',
      },
      {
        id: 'pick_cel_13',
        ep: 'Ep 19',
        description: 'Post de Léo questionando os empreendedores + mensagens de apoio de @Luanáticos_Oficial e Clara.',
        tag: 'Celular Lua / Feed',
      },
      {
        id: 'pick_cel_14',
        ep: 'Ep 20',
        description: 'Comentário fixado da polícia na live, chat em caos após a revelação e tela piscando/escurecendo ao encerrar a transmissão.',
        tag: 'Celular Lua / Clímax',
      },
    ],
  },
  {
    id: 'detalhes_objetos',
    title: '3. Planos Detalhe: Objetos de Cena, Cenário e Mãos',
    subtitle: 'Inserts físicos para cobrir cortes de continuidade e aumentar a tensão visual.',
    items: [
      {
        id: 'pick_det_1',
        ep: 'Ep 01',
        description: 'Super close discreto da pequena lasca na borda traseira da caneca; fio do carregador solto perto do tapete; cortina da janela à esquerda.',
        tag: 'Sala / Props',
      },
      {
        id: 'pick_det_2',
        ep: 'Ep 01',
        description: 'Caixa preta pequena no tapete da porta de entrada + close no bilhete impresso ("Você fica ainda mais bonita...").',
        tag: 'Hall / Props',
      },
      {
        id: 'pick_det_3',
        ep: 'Ep 02',
        description: 'Cacos do vaso de cerâmica no porcelanato e mãos recolhendo com pano; corrente de segurança da porta; mãos abrindo pacote pardo com a caneca nova idêntica.',
        tag: 'Sala & Hall / Mãos',
      },
      {
        id: 'pick_det_4',
        ep: 'Ep 03',
        description: 'Plano detalhe do urso de pelúcia na estante girando milimetricamente.',
        tag: 'Quarto / Efeito prático',
      },
      {
        id: 'pick_det_5',
        ep: 'Ep 05',
        description: 'Cabos perto do painel de TV + visor/detalhe do aparelho de varredura de sinal de Rogério.',
        tag: 'Sala / Técnico',
      },
      {
        id: 'pick_det_6',
        ep: 'Ep 06',
        description: 'Mãos abrindo o envelope pardo sem remetente e revelando a foto impressa da porta de Lua tirada do corredor.',
        tag: 'Sala / Mãos',
      },
      {
        id: 'pick_det_7',
        ep: 'Ep 16',
        description: 'Super close do cabo e das luzes de LED piscando no bolso interno do casaco de Marcelo dobrado na bancada.',
        tag: 'Cozinha / Props',
      },
      {
        id: 'pick_det_8',
        ep: 'Ep 18',
        description: 'Mãos de Lua apertando o celular com força até os nós dos dedos ficarem brancos.',
        tag: 'Sala / Mãos',
      },
      {
        id: 'pick_det_9',
        ep: 'Ep 20',
        description: 'Mão de Lua esticando o braço e tocando a tela do celular para encerrar a transmissão ao vivo.',
        tag: 'Sala / Mãos',
      },
    ],
  },
  {
    id: 'audios_segunda',
    title: '4. Áudios (Wild Tracks) & Fechamento de Segunda (16:00 – 16:30)',
    subtitle: 'Gravar áudios puros no silêncio do quarto/set para encaixe cirúrgico na edição de som.',
    items: [
      {
        id: 'pick_aud_1',
        ep: 'Ep 03',
        description: 'Wild Track: Eco macabro da voz de Lua na chamada privada + sussurro de fundo do vídeo no quarto ("Eu nunca saí daqui, Lua.").',
        tag: 'Som Direto / Silêncio',
      },
      {
        id: 'pick_aud_2',
        ep: 'Ep 12',
        description: 'Wild Track: Áudio da voz eletrônica no celular com a ameaça das 24 horas de silêncio total.',
        tag: 'Som Direto / Pós',
      },
      {
        id: 'pick_aud_3',
        ep: 'Seg 16h',
        description: 'Pickups Rápidos & Sobras de Fotos: Conferir se todos os 19 atores têm suas 3 fotos oficiais do ensaio e captar eventuais planos de cobertura pendentes antes do checkout (18:00).',
        tag: 'Piscina / Geral',
      },
    ],
  },
];
