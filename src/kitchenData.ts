export interface KitchenKpi {
  label: string;
  value: string;
  detail: string;
}

export interface KitchenMealItem {
  id: string;
  day: 'Sexta-feira' | 'Sábado' | 'Domingo' | 'Segunda-feira';
  time: string;
  meal: string;
  menu: string;
}

export interface KitchenShoppingItem {
  id: string;
  label: string;
}

export interface KitchenShoppingCategory {
  id: string;
  corridor: string;
  items: KitchenShoppingItem[];
}

export interface KitchenRecipe {
  id: string;
  title: string;
  shift: string;
  prepTime: string;
  ingredients: string;
  instructions: string;
}

export interface KitchenRoutineItem {
  id: string;
  title: string;
  detail: string;
}

export const KITCHEN_KPIS: KitchenKpi[] = [
  { label: 'Público Total', value: '20 Pessoas', detail: 'Elenco + Equipe' },
  { label: 'Grade Oficial', value: '12 Refeições', detail: 'Cardápio Atualizado' },
  { label: 'Permanência', value: '72 Horas', detail: 'Sex 18h até Seg 19h' },
  { label: 'Suporte Contínuo', value: 'Estação 24h', detail: 'Café, Água & Frutas' },
];

export const KITCHEN_GOLDEN_RULE =
  'REGRA DE OURO DA COZINHA NO SET: Todos os alimentos e bebidas destinados a cenas de gravação (ex.: pratos de cena, bebidas de cena, alimentos de estúdio) devem ser rigorosamente separados e etiquetados na prateleira superior da geladeira assim que chegarem, evitando consumo acidental pela equipe antes da rodagem.';

export const KITCHEN_MEAL_GRID: KitchenMealItem[] = [
  {
    id: 'meal_sex_jantar',
    day: 'Sexta-feira',
    time: '20:00 – 21:00',
    meal: 'Jantar de Chegada',
    menu: 'Macarronada à bolonhesa servida com queijo ralado e salada fresca. Apoio Noturno: Garrafa térmica de café fresco, água gelada e biscoitos.',
  },
  {
    id: 'meal_sab_cafe',
    day: 'Sábado',
    time: '07:30 – 08:15',
    meal: 'Café da Manhã',
    menu: 'Pães franceses, presunto, queijo mussarela, ovos mexidos cremosos, café coado, leite integral e suco.',
  },
  {
    id: 'meal_sab_almoco',
    day: 'Sábado',
    time: '12:30 – 13:30',
    meal: 'Almoço',
    menu: 'Frango ensopado com batatas, arroz branco soltinho, feijão carioca temperado e salada fresca.',
  },
  {
    id: 'meal_sab_tarde',
    day: 'Sábado',
    time: '16:30 – 17:00',
    meal: 'Café da Tarde',
    menu: 'Bolo de chocolate caseiro de tabuleiro, café fresco coado e suco gelado.',
  },
  {
    id: 'meal_sab_jantar',
    day: 'Sábado',
    time: '20:00 – 21:00',
    meal: 'Jantar',
    menu: 'Bisteca suína suculenta com arroz de forno, salada fresca e café.',
  },
  {
    id: 'meal_dom_cafe',
    day: 'Domingo',
    time: '07:30 – 08:15',
    meal: 'Café da Manhã',
    menu: 'Pães franceses, frios fatiados (presunto e mussarela), ovos mexidos, frutas da estação, café e leite.',
  },
  {
    id: 'meal_dom_almoco',
    day: 'Domingo',
    time: '12:30 – 13:30',
    meal: 'Almoço',
    menu: 'Carne de panela com batatas macias, arroz branco, feijão carioca e salada fresca.',
  },
  {
    id: 'meal_dom_tarde',
    day: 'Domingo',
    time: '16:30 – 17:00',
    meal: 'Café da Tarde',
    menu: 'Sanduíches naturais reforçados de frango desfiado com cenoura e maionese + suco gelado.',
  },
  {
    id: 'meal_dom_jantar',
    day: 'Domingo',
    time: '20:00 – 21:00',
    meal: 'Jantar',
    menu: 'Escondidinho de carne moída gratinado com queijo, servido com arroz branco e salada.',
  },
  {
    id: 'meal_seg_cafe',
    day: 'Segunda-feira',
    time: '07:30 – 08:15',
    meal: 'Café da Manhã',
    menu: 'Pães, frios, ovos mexidos, frutas frescas da estação, café fresco e leite.',
  },
  {
    id: 'meal_seg_almoco',
    day: 'Segunda-feira',
    time: '12:30 – 13:30',
    meal: 'Almoço de Encerramento',
    menu: 'Frango assado dourado, arroz soltinho, farofa temperada, maionese de batata e salada colorida.',
  },
  {
    id: 'meal_seg_tarde',
    day: 'Segunda-feira',
    time: '16:30 – 17:00',
    meal: 'Café da Tarde & Despedida',
    menu: 'Bolo de cenoura caseiro, frutas frescas, café e suco antes do checkout às 19:00.',
  },
];

export const KITCHEN_SHOPPING_CATEGORIES: KitchenShoppingCategory[] = [
  {
    id: 'cat_acougue',
    corridor: 'Açougue & Proteínas',
    items: [
      { id: 'shop_carne_moida', label: 'Carne moída (acém/patinho): 6 kg no total (3 kg Macarronada Sexta + 3 kg Escondidinho Domingo)' },
      { id: 'shop_frango_ensopado', label: 'Frango para ensopado: 5 kg em pedaços (Almoço Sábado)' },
      { id: 'shop_bisteca_suina', label: 'Bisteca suína: 5 kg fatiada (Jantar Sábado)' },
      { id: 'shop_carne_panela', label: 'Carne para panela (acém/músculo): 5 kg em cubos (Almoço Domingo)' },
      { id: 'shop_frango_assar', label: 'Frango inteiro para assar: 8 unidades médias (Almoço Segunda)' },
      { id: 'shop_peito_frango', label: 'Peito de frango (cozido/desfiado): 2 kg (Sanduíches Domingo)' },
      { id: 'shop_ovos_frescos', label: 'Ovos frescos: 100 unidades / 10 dúzias (Cafés da manhã e preparações)' },
    ],
  },
  {
    id: 'cat_hortifruti',
    corridor: 'Hortifrúti',
    items: [
      { id: 'shop_batata', label: 'Batata inglesa: 17 kg (ensopado, carne de panela, escondidinho e maionese)' },
      { id: 'shop_tomate', label: 'Tomate maduro: 6 kg (saladas diárias e molhos)' },
      { id: 'shop_cebola_alho', label: 'Cebola: 4 kg | Alho: 500g (base para refogados de todas as refeições)' },
      { id: 'shop_cenoura', label: 'Cenoura: 3 kg (ensopado, saladas e bolo de cenoura)' },
      { id: 'shop_alface_beterraba_pimentao', label: 'Alface fresca: 10 pés (saladas diárias) | Beterraba: 2 kg | Pimentão: 1 kg' },
      { id: 'shop_limao_cheiro', label: 'Limão Taiti: 2 kg | Cheiro-verde: 6 maços (salsinha e cebolinha)' },
      { id: 'shop_frutas_set', label: 'Frutas do set & cafés: 3 dúzias de bananas, 20 maçãs e 2 kg de uvas' },
    ],
  },
  {
    id: 'cat_mercearia',
    corridor: 'Mercearia & Grãos',
    items: [
      { id: 'shop_arroz', label: 'Arroz branco tipo 1: 9 kg (acompanhamento principal de almoços e jantares)' },
      { id: 'shop_feijao_macarrao', label: 'Feijão carioca: 2,5 kg | Macarrão espaguete/penne: 2,5 kg' },
      { id: 'shop_molho_tomate', label: 'Molho de tomate pronto: 12 sachês de 300g' },
      { id: 'shop_milho_ervilha', label: 'Milho verde: 4 latas | Ervilha: 4 latas' },
      { id: 'shop_batata_farofa', label: 'Batata palha: 1,5 kg | Farofa pronta temperada: 2 kg' },
      { id: 'shop_maionese', label: 'Maionese: 2 kg (maionese de batata e sanduíches naturais)' },
      { id: 'shop_trigo_acucar_sal', label: 'Farinha de trigo: 1 kg | Açúcar refinado: 3 kg | Sal: 1 kg' },
      { id: 'shop_oleo_azeite', label: 'Óleo de soja: 3 litros | Azeite de oliva: 500ml' },
      { id: 'shop_po_cafe', label: 'Pó de café tradicional: 1,5 kg (estação 24h e refeições principais)' },
      { id: 'shop_temperos', label: 'Kit temperos secos: Pimenta-do-reino, orégano, colorau e louro' },
    ],
  },
  {
    id: 'cat_frios',
    corridor: 'Frios & Laticínios',
    items: [
      { id: 'shop_mussarela', label: 'Queijo mussarela fatiado: 5,5 kg (cafés da manhã, escondidinho e arroz de forno)' },
      { id: 'shop_presunto', label: 'Presunto cozido fatiado: 3 kg (cafés da manhã)' },
      { id: 'shop_leite_margarina', label: 'Leite integral: 12 litros | Margarina: 2 kg | Manteiga com sal: 500g' },
      { id: 'shop_requeijao', label: 'Requeijão cremoso: 1 kg' },
    ],
  },
  {
    id: 'cat_padaria',
    corridor: 'Padaria & Confeitaria',
    items: [
      { id: 'shop_pao_frances', label: 'Pão francês fresco: 105 unidades (refeições matinais)' },
      { id: 'shop_pao_forma', label: 'Pão de forma tradicional: 4 pacotes (sanduíches naturais)' },
      { id: 'shop_bolo_chocolate', label: 'Bolo de chocolate grande: 1 tabuleiro (aprox. 2 kg - Sábado à tarde)' },
      { id: 'shop_bolo_cenoura', label: 'Bolo de cenoura grande: 1 tabuleiro (aprox. 2 kg - Segunda à tarde)' },
      { id: 'shop_aux_confeitaria', label: 'Auxiliares de confeitaria: 2 potes de fermento, 2 latas de leite condensado e 2 caixas de creme de leite' },
    ],
  },
  {
    id: 'cat_bebidas',
    corridor: 'Bebidas & Estação 24h',
    items: [
      { id: 'shop_agua', label: 'Água mineral: 120 litros (galões e garrafas de set)' },
      { id: 'shop_sucos_refri', label: 'Sucos variados (néctar/concentrado): 30 litros | Refrigerantes: 24 litros' },
    ],
  },
  {
    id: 'cat_descartaveis',
    corridor: 'Descartáveis & Limpeza',
    items: [
      { id: 'shop_copos', label: 'Copos descartáveis: 200 unid. (200ml) + 100 unid. (50ml café)' },
      { id: 'shop_pratos_guardanapos', label: 'Pratos descartáveis: 100 unidades | Guardanapos: 4 pacotes | Papel-toalha: 4 rolos' },
      { id: 'shop_aluminio_pvc_lixo', label: 'Papel-alumínio: 2 rolos | Filme PVC: 1 rolo | Sacos de lixo (100L): 2 pacotes' },
      { id: 'shop_limpeza', label: 'Limpeza da cozinha: 3 detergentes, 4 esponjas e 4 panos de prato limpos' },
    ],
  },
];

export const KITCHEN_RECIPES: KitchenRecipe[] = [
  {
    id: 'rec_1',
    title: '1. Macarronada à Bolonhesa',
    shift: 'Sexta Jantar',
    prepTime: '40 min',
    ingredients:
      '2,5 kg de macarrão (espaguete ou penne), 3 kg de carne moída, 6 sachês de molho de tomate, 3 cebolas picadas, 6 dentes de alho amassados, 3 colheres (sopa) de óleo, sal, pimenta-do-reino, orégano e queijo ralado.',
    instructions:
      'Em panela grande, adicione óleo e refogue a cebola e o alho até dourarem. Junte a carne moída e mexa até ficar bem soltinha e cozida. Adicione os sachês de molho de tomate, 500ml de água quente, sal, pimenta e orégano. Deixe apurar por 15 a 20 min em fogo médio. Em outra panela grande, cozinhe o macarrão em água fervente com sal até ficar al dente. Escorra o macarrão, misture-o diretamente ao molho bolonhesa bem quente e sirva com queijo ralado por cima e salada fresca.',
  },
  {
    id: 'rec_2',
    title: '2. Frango Ensopado com Batatas',
    shift: 'Sábado Almoço',
    prepTime: '50 min',
    ingredients:
      '5 kg de frango em pedaços, 3 kg de batatas cortadas em cubos médios, 1 kg de cenoura em rodelas, 3 cebolas, 6 dentes de alho, 2 sachês de molho de tomate, suco de 2 limões, colorau, cheiro-verde, sal e azeite.',
    instructions:
      'Tempere o frango com limão, alho amassado, sal e colorau. Em uma panela de grande porte, doure a cebola no azeite e sele os pedaços de frango em levas para criar fundo de sabor. Adicione o molho de tomate, as cenouras e 1,5L de água quente. Tampe e cozinhe por 20 min. Acrescente as batatas e cozinhe por mais 15 min até ficarem macias. Finalize com cheiro-verde picado fresco.',
  },
  {
    id: 'rec_3',
    title: '3. Bisteca Suína com Arroz de Forno',
    shift: 'Sábado Jantar',
    prepTime: '45 min',
    ingredients:
      '5 kg de bisteca suína fatiada, suco de 4 limões, 8 dentes de alho, 3 kg de arroz cozido, 2 latas de milho verde, 2 latas de ervilha, 1 kg de mussarela fatiada/ralada, molho de tomate, sal e pimenta.',
    instructions:
      'Tempere a bisteca com alho, limão, sal e pimenta. Grelhe ou asse as bistecas em assadeiras grandes até dourarem bem (aprox. 30 min). Para o arroz de forno: misture o arroz cozido com milho, ervilha, um pouco de molho de tomate e cheiro-verde. Coloque em refratários ou assadeiras, cubra com a mussarela e leve ao forno para gratinar por 15 min. Sirva a bisteca ao lado do arroz de forno fumegante.',
  },
  {
    id: 'rec_4',
    title: '4. Carne de Panela com Batatas',
    shift: 'Domingo Almoço',
    prepTime: '1h',
    ingredients:
      '5 kg de carne bovina em cubos (acém/músculo), 4 kg de batatas em cubos grandes, 4 cebolas picadas, 8 dentes de alho, 3 colheres (sopa) de colorau, 2 folhas de louro, sal, pimenta e cheiro-verde.',
    instructions:
      'Na panela de pressão grande (ou panela pesada), adicione óleo e doure bem os cubos de carne com cebola, alho, colorau e louro. Adicione 1L de água quente e sal. Cozinhe na pressão por 35 min até a carne ficar bem macia. Abra a panela, adicione as batatas e cozinhe sem pressão por mais 15 min até o caldo engrossar e as batatas ficarem macias. Acerte o tempero e jogue cheiro-verde por cima.',
  },
  {
    id: 'rec_5',
    title: '5. Sanduíches Naturais de Frango',
    shift: 'Domingo Café da Tarde',
    prepTime: '25 min',
    ingredients:
      '4 pacotes de pão de forma, 2 kg de peito de frango cozido e desfiado, 1,5 kg de cenoura ralada bem fina, 1 kg de maionese, 500g de requeijão, cheiro-verde picado e sal.',
    instructions:
      'Em uma tigela grande, misture o frango desfiado, a cenoura ralada, a maionese, o requeijão e o cheiro-verde até formar um patê cremoso e bem temperado. Ajuste o sal. Monte os sanduíches no pão de forma de maneira generosa, corte ao meio em triângulos e embrulhe em filme PVC ou sirva em travessas cobertas.',
  },
  {
    id: 'rec_6',
    title: '6. Escondidinho de Carne Moída',
    shift: 'Domingo Jantar',
    prepTime: '50 min',
    ingredients:
      '3 kg de carne moída refogada com cebola, alho e molho de tomate; 5 kg de batatas cozidas e espremidas com 200g de margarina e 200ml de leite (purê macio); 1,5 kg de queijo mussarela.',
    instructions:
      'Prepare o purê de batatas homogêneo. Em assadeiras grandes de chácara, faça uma camada de purê no fundo, espalhe a carne moída refogada e bem temperada, cubra com o restante do purê e finalize com uma camada generosa de mussarela. Leve ao forno preaquecido por 20 min até o queijo derreter e gratinar.',
  },
  {
    id: 'rec_7',
    title: '7. Frango Assado com Farofa & Maionese',
    shift: 'Segunda Almoço',
    prepTime: '1h30',
    ingredients:
      '8 frangos inteiros médios (ou 7 kg em cortes), suco de 8 limões, alho, sal e colorau; 2 kg de farofa pronta; 3 kg de batatas em cubos cozidas misturadas com 1 kg de maionese, cenoura ralada e milho.',
    instructions:
      'Tempere os frangos com limão, alho e sal na véspera. Asse em forno médio coberto com papel-alumínio por 50 min, depois retire o alumínio e deixe dourar por mais 35 min. Prepare a salada de maionese com as batatas cozidas frias, maionese, milho e tempero. Sirva o frango suculento acompanhado de arroz, farofa e maionese.',
  },
  {
    id: 'rec_8',
    title: '8. Pré-Preparos, Bolos & Ovos Mexidos',
    shift: 'Cafés e Apoio Diário',
    prepTime: 'Contínuo',
    ingredients:
      'Ovos Mexidos Cremosos (20 pessoas): 30 ovos, 100ml de leite, sal, cheiro-verde, 100g de margarina/manteiga. Bolos de Tabuleiro: Chocolate (Sábado) e Cenoura (Segunda).',
    instructions:
      'Ovos Mexidos: quebre 30 ovos em tigela com leite, sal e cheiro-verde. Derreta manteiga/margarina em frigideira grande e despeje em fogo baixo, mexendo delicadamente até ficarem cremosos. Bolos: asse em assadeiras grandes retangulares e sirva fatiado com café fresco e suco.',
  },
];

export const KITCHEN_ROUTINES: KitchenRoutineItem[] = [
  {
    id: 'rout_estacao_24h',
    title: 'Estação de Café & Hidratação 24h',
    detail:
      'Manter 2 garrafas térmicas grandes de café quente (uma na cozinha e outra na área de convivência/set) e jarras de água mineral gelada sempre abastecidas. Repor frutas frescas (bananas e maçãs) na mesa central durante todo o dia e gravações noturnas.',
  },
  {
    id: 'rout_mise_en_place',
    title: 'Pré-Preparo Inteligente (Mise en Place)',
    detail:
      'Na chegada (Sexta à noite) ou Sábado cedo, picar 1 kg de cebola e amassar 500g de alho guardando em potes herméticos na geladeira. Deixar batatas e cenouras pré-lavadas para reduzir pela metade o tempo de preparo.',
  },
  {
    id: 'rout_revezamento',
    title: 'Escala de Revezamento & Higienização de Louça',
    detail:
      'Após cada refeição principal (café, almoço e jantar), 2 membros da equipe livre fazem limpeza imediata das bancadas, recolhimento dos descartáveis e lavagem de panelas e utensílios maiores.',
  },
  {
    id: 'rout_alimentos_cena',
    title: 'Gestão de Alimentos de Cena (Lembrete)',
    detail:
      "Nenhum item da prateleira superior da geladeira (etiquetado 'CENA') pode ser aberto ou reutilizado para as refeições da equipe sem autorização prévia da direção de arte/produção.",
  },
  {
    id: 'rout_checkout',
    title: 'Protocolo de Encerramento e Checkout (Segunda até 19:00)',
    detail:
      'Após o Café da Tarde de Despedida (16:30–17:00): 1) Esvaziar geladeira e freezer distribuindo sobras embaladas; 2) Recolher sacos de lixo (100L) na lixeira externa; 3) Higienizar bancadas, fogão e pias com detergente e álcool 70%; 4) Conferir utensílios, pratos e panelas antes das 19:00.',
  },
];
