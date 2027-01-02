(function(){
"use strict";
var NS=window.NSF=window.NSF||{};
NS.dados={
 "navios": {
  "Bote": {
   "hp": 80,
   "vidasAntigas": 3,
   "gender": "m",
   "grupo": "Navios comuns"
  },
  "Barco Pesqueiro": {
   "hp": 140,
   "vidasAntigas": 5,
   "gender": "m",
   "grupo": "Navios comuns"
  },
  "Escuna": {
   "hp": 160,
   "vidasAntigas": 7,
   "gender": "f",
   "grupo": "Navios comuns"
  },
  "Brigue": {
   "hp": 180,
   "vidasAntigas": 8,
   "gender": "m",
   "grupo": "Navios comuns"
  },
  "Caravela": {
   "hp": 260,
   "vidasAntigas": 9,
   "gender": "f",
   "grupo": "Navios comuns"
  },
  "Fragata": {
   "hp": 320,
   "vidasAntigas": 10,
   "gender": "f",
   "grupo": "Navios comuns"
  },
  "Gran General": {
   "hp": 340,
   "vidasAntigas": 12,
   "gender": "m",
   "grupo": "Navios comuns"
  },
  "C-15 Kenpachi": {
   "hp": 140,
   "vidasAntigas": 5,
   "gender": "m",
   "grupo": "Navios do Governo"
  },
  "Z-10 Perci": {
   "hp": 220,
   "vidasAntigas": 7,
   "gender": "m",
   "grupo": "Navios do Governo"
  },
  "B-47 Hajime": {
   "hp": 320,
   "vidasAntigas": 10,
   "gender": "m",
   "grupo": "Navios do Governo"
  },
  "T-33 Apollo": {
   "hp": 320,
   "vidasAntigas": 10,
   "gender": "m",
   "grupo": "Navios do Governo"
  },
  "K-55 Mereoleona": {
   "hp": 360,
   "vidasAntigas": 15,
   "gender": "m",
   "grupo": "Navios do Governo"
  },
  "A-1 Atlas": {
   "hp": 400,
   "vidasAntigas": 20,
   "gender": "m",
   "grupo": "Navios do Governo"
  },
  "5-01 Sparkle": {
   "hp": 220,
   "vidasAntigas": 7,
   "gender": "m",
   "grupo": "Navios da Vanguarda"
  },
  "4-01 Dream": {
   "hp": 320,
   "vidasAntigas": 10,
   "gender": "m",
   "grupo": "Navios da Vanguarda"
  },
  "3-01 Scream": {
   "hp": 330,
   "vidasAntigas": 10,
   "gender": "m",
   "grupo": "Navios da Vanguarda"
  },
  "2-01 Liberty": {
   "hp": 370,
   "vidasAntigas": 15,
   "gender": "m",
   "grupo": "Navios da Vanguarda"
  },
  "1-01 Hope": {
   "hp": 400,
   "vidasAntigas": 20,
   "gender": "m",
   "grupo": "Navios da Vanguarda"
  },
  "Pérola Negra": {
   "hp": 290,
   "vidasAntigas": null,
   "gender": "m",
   "grupo": "Navios especiais"
  },
  "Holandês Voador": {
   "hp": 400,
   "vidasAntigas": null,
   "gender": "m",
   "grupo": "Navios especiais"
  },
  "Vingança da Rainha Ana": {
   "hp": 380,
   "vidasAntigas": null,
   "gender": "f",
   "grupo": "Navios especiais"
  },
  "Silent Mary": {
   "hp": 380,
   "vidasAntigas": null,
   "gender": "f",
   "grupo": "Navios especiais"
  },
  "Pequod": {
   "hp": 410,
   "vidasAntigas": null,
   "gender": "m",
   "grupo": "Navios especiais"
  }
 },
 "classesBase": [
  "Arqueólogo",
  "Artista",
  "Atirador",
  "Carpinteiro",
  "Cientista",
  "Combatente",
  "Cozinheiro",
  "Ferreiro",
  "Inventor",
  "Médico",
  "Musicista",
  "Navegador"
 ],
 "racas": {
  "Braços Longos": {
   "f": 0.2,
   "d": 0.05
  },
  "Bucaneiro": {
   "f": 0.25,
   "r": 0.2
  },
  "Gigante": {
   "f": 0.25,
   "r": 0.2,
   "v": -0.1
  },
  "Humano": {},
  "Kuja": {},
  "Kumate": {
   "f": 0.15,
   "r": 0.1
  },
  "Lunariano": {
   "v": 0.2,
   "r": 0.25
  },
  "Meio-Gigante": {
   "f": 0.15,
   "r": 0.15,
   "v": -0.05
  },
  "Mink": {
   "v": 0.15,
   "r": 0.1
  },
  "Oni": {
   "f": 0.25,
   "r": 0.2
  },
  "Pernas Longas": {
   "v": 0.2,
   "f": 0.05
  },
  "Povo do Céu: Birkan": {
   "d": 0.15,
   "v": 0.1
  },
  "Povo do Céu: Shandia": {
   "d": 0.15,
   "v": 0.1
  },
  "Povo do Céu: Skypieano": {
   "d": 0.15,
   "v": 0.1
  },
  "Sereiano": {
   "d": 0.15,
   "r": 0.1
  },
  "Tontatta": {
   "v": 0.2,
   "d": 0.1
  },
  "Três-Olhos": {
   "d": 0.1,
   "esp": 0.1
  },
  "Tritão": {
   "f": 0.15,
   "r": 0.15
  },
  "Wotan": {
   "f": 0.2,
   "r": 0.15
  }
 },
 "linhagens": {
  "Nenhuma": {},
  "Augur": {
   "d": 0.1,
   "v": 0.1,
   "req": [
    "Humano"
   ]
  },
  "Barnum": {
   "req": [
    "Braços Longos",
    "Pernas Longas",
    "Kumate",
    "Três-Olhos"
   ]
  },
  "Beckman": {
   "d": 0.1,
   "v": 0.05,
   "ho": 0.1,
   "req": [
    "Humano"
   ]
  },
  "Boa": {
   "f": 0.1,
   "ha": 0.1,
   "req": [
    "Kuja"
   ]
  },
  "Capone": {
   "d": 0.1,
   "r": 0.05,
   "req": [
    "Humano"
   ]
  },
  "Charlotte": {
   "charlotte": true
  },
  "Chinjao": {
   "f": 0.1,
   "r": 0.05,
   "req": [
    "Humano"
   ]
  },
  "D.": {},
  "Dracule": {
   "d": 0.1,
   "ho": 0.1,
   "req": [
    "Humano"
   ]
  },
  "Drole": {
   "f": 0.1,
   "r": 0.1,
   "req": [
    "Gigante",
    "Meio-Gigante",
    "Wotan"
   ]
  },
  "Família do Sol": {
   "f": 0.15,
   "req": [
    "Tritão",
    "Sereiano",
    "Wotan"
   ]
  },
  "Gan": {
   "esp": 0.05,
   "req": [
    "Povo do Céu: Birkan",
    "Povo do Céu: Shandia",
    "Povo do Céu: Skypieano"
   ]
  },
  "Kong": {
   "ha": 0.1,
   "req": [
    "Humano"
   ]
  },
  "Kozuki": {
   "d": 0.05,
   "v": 0.05,
   "esp": 0.05,
   "req": [
    "Humano"
   ]
  },
  "Kurozumi": {
   "d": 0.1,
   "f": 0.1,
   "req": [
    "Humano"
   ]
  },
  "Laufey": {
   "f": 0.1,
   "r": 0.1,
   "v": -0.05,
   "req": [
    "Gigante"
   ]
  },
  "Mokomo": {
   "v": 0.1,
   "req": [
    "Mink"
   ]
  },
  "Nefertari": {
   "d": 0.1,
   "v": 0.05,
   "req": [
    "Humano"
   ]
  },
  "Neptune": {
   "d": 0.05,
   "v": 0.1,
   "req": [
    "Sereiano"
   ]
  },
  "Newgate": {
   "r": 0.1,
   "f": 0.1,
   "req": [
    "Humano",
    "Meio-Gigante"
   ]
  },
  "Nico": {
   "req": [
    "Humano"
   ]
  },
  "Sakazuki": {
   "f": 0.1,
   "r": 0.1,
   "req": [
    "Humano"
   ]
  },
  "Shinryoku": {
   "v": 0.05,
   "req": [
    "Tontatta"
   ]
  },
  "Silvers": {
   "req": [
    "Humano"
   ]
  },
  "Tenryūbito: Família Donquixote": {
   "d": 0.1,
   "ami": 0.1,
   "req": [
    "Humano"
   ]
  },
  "Tenryūbito: Família Figarland": {
   "d": 0.15,
   "esp": 0.1,
   "req": [
    "Humano"
   ]
  },
  "Tom": {
   "f": 0.15,
   "r": 0.1,
   "req": [
    "Tritão"
   ]
  },
  "Vega": {
   "d": 0.1,
   "v": 0.1,
   "req": [
    "Humano"
   ]
  }
 },
 "habilidades": {
  "Arte da Esgrima": "+10% em Destreza aos 5.000 pontos base (15% aos 15.000, 20% aos 25.000). A partir dos 5.000 pontos base: -20% de gasto de Estamina.",
  "Batedor de Carteiras": "+15% em Destreza aos 5.000 pontos base (20% aos 15.000, 25% aos 25.000).",
  "Caminho do Atirador": "+5% em Destreza aos 5.000 pontos base (10% aos 15.000, 15% aos 25.000). +10% em Destreza ao atirar com armas de fogo (15% aos 15.000, 20% aos 25.000).",
  "Constituição Demoníaca": "+5% de Força e Resistência desde o início. Aos 10.000 pontos base: +10% e redução de 5% dos danos físicos recebidos. Aos 20.000: +15% e redução de 10%. Aos 30.000: +20% e redução de 15%.",
  "Constituição Única": "+10% de Força e +15% de Resistência.",
  "Contração Muscular": "+10% de Força e Resistência aos 5.000 pontos base (20% aos 15.000).",
  "Corpo da Caça": "+10% em Destreza ou Força. Aos 25.000 pontos base: +20% em Destreza ou Força e +10% em Resistência ou Velocidade. Aos 40.000: desbloqueia com Missão Secreta.",
  "Espírito Contagiante": "Aos 5.000 pontos base: Aliados +5% em todos os atributos (ativo, não se acumula) e -10% de Estamina para ambos. Aos 15.000: Aliados +10% em todos os atributos, Usuário +10% de Resistência. Aos 25.000: Aliados +15% em todos os atributos, Usuário +10% de Redução de Dano.",
  "Estilo de Luta Aprimorado": "Aos 5.000 pontos base: +10% em Velocidade Corporal ao lutar com o Bōjutsu. Aos 15.000: pode personalizar o bastão com um treinamento específico com um NPC da Marinha. Aos 40.000: o bastão se torna lendário. (...) ???",
  "Estoque Negro": "Até duas Akuma no Mi em estoque (se o usuário já tiver comido uma) e compra de Akuma no Mi fora da ilha onde foram sorteadas. Descontos no Submundo: 30% em Akuma no Mi de ฿1.000.000.000 a ฿1.999.999.999, 25% de ฿2.000.000.000 a ฿2.999.999.999 e 20% a partir de ฿3.000.000.000. Itens da loja que não sejam Akuma no Mi: 10%.",
  "Favoritismo Armista": "Aos 5.000 pontos base: arma favorita (+10% em Destreza ou Força e em Resistência). Aos 15.000: criações próprias (+10% em Destreza ou Força, Resistência e Velocidade). Aos 25.000: bônus massivos de Resistência, Velocidade, Dano e Redução de Dano.",
  "Filho do Mar": "+5% em Reflexo e Resistência aos 5.000 pontos base (10% aos 15.000, 15% aos 25.000).",
  "Flexibilidade": "+10% em Velocidade aos 5.000 pontos base (20% aos 15.000).",
  "Fúria Ardente": "+5% em Destreza ou Força aos 5.000 pontos base (10% aos 15.000, 15% aos 25.000).",
  "Golpe de Ponta": "+15% em Força e +15% de Dano Final ao usar o Hasshoken.",
  "Herança Celestial": "Aos 20.000 pontos base: +10% em Destreza ou Força (à escolha), +15% em Resistência e +15% em Velocidade Corporal.",
  "Herança dos Gigantes": "+5% de Força e Resistência desde o início. Aos 10.000 pontos base: +10% de Força e Resistência e +5% de HP. Aos 20.000: +15% de Força, +20% de Resistência e +10% de HP.",
  "O Escolhido": "+5% em todos os tipos de Haki aos 5.000 pontos base (10% aos 15.000, 15% aos 25.000).",
  "Pensamento Acelerado": "+20% em Reflexo aos 5.000 pontos base (25% aos 15.000).",
  "Último Recurso": "Habilidade oculta.",
  "Vontade Inabalável": "Habilidade oculta.",
  "Treinamento de Cavaleiro": "Aos 5.000 pontos base: +10% em um atributo físico escolhido. Aos 15.000: Buff sobe para 15%. Especialização Ofensiva (-20% de Estamina) ou Defensiva (+15% de absorção). Defesa dos Fracos. Aos 25.000: Buff base sobe para 20%. Pela Honra: +15% em 2 atributos por 3 turnos e imunidade a medo.",
  "QI Avançado": "O gasto de estamina é reduzido em 50%. Caso dure mais de 3 turnos, Reflexos aumentados em 5%.",
  "Potencial Extraordinário": "+10% permanente em um atributo físico escolhido. Pode ultrapassar em até 5% o limite máximo passivo desse atributo. Em extremo esforço físico, +5% ativo temporário no atributo escolhido, uma vez por combate."
 },
 "habilidadesLinhagem": {
  "Augur": [
   "Caminho do Atirador"
  ],
  "Barnum": [
   "Corpo da Caça"
  ],
  "Beckman": [
   "QI Avançado"
  ],
  "Boa": [
   "Flexibilidade"
  ],
  "Capone": [
   "Batedor de Carteiras"
  ],
  "Chinjao": [
   "Golpe de Ponta"
  ],
  "D.": [
   "Espírito Contagiante",
   "Vontade Inabalável"
  ],
  "Dracule": [
   "Arte da Esgrima"
  ],
  "Drole": [
   "Constituição Única"
  ],
  "Família do Sol": [
   "Filho do Mar"
  ],
  "Gan": [
   "Treinamento de Cavaleiro"
  ],
  "Kong": [
   "Estilo de Luta Aprimorado"
  ],
  "Kozuki": [
   "Favoritismo Armista"
  ],
  "Laufey": [
   "Constituição Única",
   "Vontade Inabalável"
  ],
  "Mokomo": [
   "Vontade Inabalável"
  ],
  "Nefertari": [
   "Vontade Inabalável"
  ],
  "Neptune": [
   "Filho do Mar",
   "Flexibilidade"
  ],
  "Newgate": [
   "Contração Muscular",
   "Espírito Contagiante"
  ],
  "Sakazuki": [
   "Fúria Ardente"
  ],
  "Shinryoku": [
   "Potencial Extraordinário"
  ],
  "Silvers": [
   "Pensamento Acelerado"
  ],
  "Tenryūbito: Família Donquixote": [
   "Estoque Negro"
  ],
  "Tenryūbito: Família Figarland": [
   "Arte da Esgrima"
  ]
 },
 "estilos": [
  "Nenhum",
  "Armadilha de Cores",
  "Arsenal",
  "Arte do Tempo",
  "Artista Marcial",
  "Atirador",
  "Black Cat",
  "Bōjutsu",
  "Boxe",
  "Combate Gigante",
  "Combate Tontatta",
  "Cortes Precisos",
  "Electro",
  "Escultura de Forma",
  "Fencing",
  "Freestyle",
  "Fúria das Marés",
  "Galaxy Combat",
  "Hasshoken",
  "Impacto Estrutural",
  "Instinto Animal",
  "Jao Kun Dō",
  "Karatê Homem-Peixe",
  "Kitsunebi-ryū",
  "Kozuki-Nitōryū",
  "Kung Fu",
  "Melodia Impactante",
  "Mutōryū",
  "Ninjutsu",
  "Okama Kenpō",
  "Paladino",
  "Perna Negra",
  "Punch Style",
  "Punho Suave",
  "Ranger",
  "Rokushiki",
  "Rope Action",
  "Ryūsōken",
  "Seimei Kikan",
  "Sinfonia Ilusória",
  "Stin Style",
  "Sumô",
  "Sword Style",
  "Tōryū",
  "Yari Style"
 ],
 "estilosDaClasse": {
  "Arqueólogo": [
   "Instinto Animal"
  ],
  "Artista": [
   "Armadilha de Cores",
   "Escultura de Forma"
  ],
  "Atirador": [
   "Atirador"
  ],
  "Carpinteiro": [
   "Impacto Estrutural",
   "Rope Action"
  ],
  "Cientista": [
   "Punho Suave"
  ],
  "Combatente": [
   "Freestyle"
  ],
  "Cozinheiro": [
   "Cortes Precisos",
   "Perna Negra"
  ],
  "Ferreiro": [
   "Impacto Estrutural",
   "Rope Action"
  ],
  "Inventor": [
   "Impacto Estrutural",
   "Rope Action"
  ],
  "Médico": [
   "Punho Suave"
  ],
  "Musicista": [
   "Melodia Impactante",
   "Sinfonia Ilusória"
  ],
  "Navegador": [
   "Arte do Tempo",
   "Fúria das Marés"
  ]
 },
 "patenteGenero": {
  "Aprendiz": {
   "m": "Aprendiz",
   "f": "Aprendiz"
  },
  "Recruta": {
   "m": "Recruta",
   "f": "Recruta"
  },
  "Cabo": {
   "m": "Cabo",
   "f": "Cabo"
  },
  "Sargento": {
   "m": "Sargento",
   "f": "Sargento"
  },
  "Tenente": {
   "m": "Tenente",
   "f": "Tenente"
  },
  "Comandante": {
   "m": "Comandante",
   "f": "Comandante"
  },
  "Capitão": {
   "m": "Capitão",
   "f": "Capitã"
  },
  "Comodoro": {
   "m": "Comodoro",
   "f": "Comodoro"
  },
  "Contra-Almirante": {
   "m": "Contra-Almirante",
   "f": "Contra-Almirante"
  },
  "Vice-Almirante": {
   "m": "Vice-Almirante",
   "f": "Vice-Almirante"
  },
  "Almirante": {
   "m": "Almirante",
   "f": "Almirante"
  },
  "Almirante-de-Frota": {
   "m": "Almirante-de-Frota",
   "f": "Almirante-de-Frota"
  },
  "Agente Judicial": {
   "m": "Agente Judicial",
   "f": "Agente Judicial"
  },
  "CP-1": {
   "m": "CP-1",
   "f": "CP-1"
  },
  "CP-2": {
   "m": "CP-2",
   "f": "CP-2"
  },
  "CP-3": {
   "m": "CP-3",
   "f": "CP-3"
  },
  "CP-4": {
   "m": "CP-4",
   "f": "CP-4"
  },
  "CP-5": {
   "m": "CP-5",
   "f": "CP-5"
  },
  "CP-6": {
   "m": "CP-6",
   "f": "CP-6"
  },
  "CP-7": {
   "m": "CP-7",
   "f": "CP-7"
  },
  "CP-8": {
   "m": "CP-8",
   "f": "CP-8"
  },
  "CP-9": {
   "m": "CP-9",
   "f": "CP-9"
  },
  "CP-0": {
   "m": "CP-0",
   "f": "CP-0"
  },
  "Gorosei": {
   "m": "Gorosei",
   "f": "Gorosei"
  },
  "Líder do Governo": {
   "m": "Líder do Governo",
   "f": "Líder do Governo"
  },
  "Iniciado": {
   "m": "Iniciado",
   "f": "Iniciada"
  },
  "Operador": {
   "m": "Operador",
   "f": "Operadora"
  },
  "Infiltrador": {
   "m": "Infiltrador",
   "f": "Infiltradora"
  },
  "Soldado Revolucionário": {
   "m": "Soldado Revolucionário",
   "f": "Soldada Revolucionária"
  },
  "Coordenador De Operações": {
   "m": "Coordenador de Operações",
   "f": "Coordenadora de Operações"
  },
  "Esquadrão de Combate": {
   "m": "Esquadrão de Combate",
   "f": "Esquadrão de Combate"
  },
  "Esquadrão de Operações": {
   "m": "Esquadrão de Operações",
   "f": "Esquadrão de Operações"
  },
  "Esquadrão de Inteligência": {
   "m": "Esquadrão de Inteligência",
   "f": "Esquadrão de Inteligência"
  },
  "Esquadrão de Defesa": {
   "m": "Esquadrão de Defesa",
   "f": "Esquadrão de Defesa"
  },
  "Comandante Tático de Combate": {
   "m": "Comandante Tático de Combate",
   "f": "Comandante Tática de Combate"
  },
  "Comandante Tático de Operações": {
   "m": "Comandante Tático de Operações",
   "f": "Comandante Tática de Operações"
  },
  "Comandante Tático de Inteligência": {
   "m": "Comandante Tático de Inteligência",
   "f": "Comandante Tática de Inteligência"
  },
  "Comandante Tático de Defesa": {
   "m": "Comandante Tático de Defesa",
   "f": "Comandante Tática de Defesa"
  },
  "Capitão Tático de Combate": {
   "m": "Capitão Tático de Combate",
   "f": "Capitã Tática de Combate"
  },
  "Capitão Tático de Operações": {
   "m": "Capitão Tático de Operações",
   "f": "Capitã Tática de Operações"
  },
  "Capitão Tático de Inteligência": {
   "m": "Capitão Tático de Inteligência",
   "f": "Capitã Tática de Inteligência"
  },
  "Capitão Tático de Defesa": {
   "m": "Capitão Tático de Defesa",
   "f": "Capitã Tática de Defesa"
  },
  "Pilar": {
   "m": "Pilar",
   "f": "Pilar"
  },
  "Vice-Líder": {
   "m": "Vice-Líder",
   "f": "Vice-Líder"
  },
  "Eixo": {
   "m": "Eixo",
   "f": "Eixo"
  }
 },
 "classeGenero": {
  "Arqueólogo": {
   "m": "Arqueólogo",
   "f": "Arqueóloga"
  },
  "Artista": {
   "m": "Artista",
   "f": "Artista"
  },
  "Atirador": {
   "m": "Atirador",
   "f": "Atiradora"
  },
  "Carpinteiro": {
   "m": "Carpinteiro",
   "f": "Carpinteira"
  },
  "Cientista": {
   "m": "Cientista",
   "f": "Cientista"
  },
  "Combatente": {
   "m": "Combatente",
   "f": "Combatente"
  },
  "Cozinheiro": {
   "m": "Cozinheiro",
   "f": "Cozinheira"
  },
  "Ferreiro": {
   "m": "Ferreiro",
   "f": "Ferreira"
  },
  "Inventor": {
   "m": "Inventor",
   "f": "Inventora"
  },
  "Médico": {
   "m": "Médico",
   "f": "Médica"
  },
  "Musicista": {
   "m": "Musicista",
   "f": "Musicista"
  },
  "Navegador": {
   "m": "Navegador",
   "f": "Navegadora"
  }
 },
 "titulosClasse": {
  "Arqueólogo": [
   {
    "m": "Aprendiz de Arqueologia",
    "f": "Aprendiz de Arqueologia"
   },
   {
    "m": "Historiador",
    "f": "Historiadora"
   },
   {
    "m": "Mestre de Artefatos",
    "f": "Mestra de Artefatos"
   },
   {
    "m": "Dominante da História",
    "f": "Dominante da História"
   }
  ],
  "Artista": [
   {
    "m": "Ilustrador",
    "f": "Ilustradora"
   },
   {
    "m": "Empresário",
    "f": "Empresária"
   },
   {
    "m": "Estilista de Mil Faces",
    "f": "Estilista de Mil Faces"
   },
   {
    "m": "Escultor de Símbolos",
    "f": "Escultora de Símbolos"
   }
  ],
  "Atirador": [
   {
    "m": "Atirador Iniciante",
    "f": "Atiradora Iniciante"
   },
   {
    "m": "Atirador de Precisão",
    "f": "Atiradora de Precisão"
   },
   {
    "m": "Atirador de Elite",
    "f": "Atiradora de Elite"
   },
   {
    "m": "Criador Bélico",
    "f": "Criadora Bélica"
   }
  ],
  "Carpinteiro": [
   {
    "m": "Aprendiz da Madeira",
    "f": "Aprendiz da Madeira"
   },
   {
    "m": "Construtor de Bordo",
    "f": "Construtora de Bordo"
   },
   {
    "m": "Engenheiro Naval",
    "f": "Engenheira Naval"
   },
   {
    "m": "Mestre da Madeira",
    "f": "Mestra da Madeira"
   }
  ],
  "Cientista": [
   {
    "m": "Estudioso",
    "f": "Estudiosa"
   },
   {
    "m": "Biólogo",
    "f": "Bióloga"
   },
   {
    "m": "Bioengenheiro",
    "f": "Bioengenheira"
   },
   {
    "m": "Alquimista",
    "f": "Alquimista"
   }
  ],
  "Combatente": [
   {
    "m": "Discípulo do Punho",
    "f": "Discípula do Punho"
   },
   {
    "m": "Guerreiro de Aço",
    "f": "Guerreira de Aço"
   },
   {
    "m": "Mestre da Guerra",
    "f": "Mestra da Guerra"
   },
   {
    "m": "Doutrinador Marcial",
    "f": "Doutrinadora Marcial"
   }
  ],
  "Cozinheiro": [
   {
    "m": "Garçom",
    "f": "Garçonete"
   },
   {
    "m": "Especialista Culinário",
    "f": "Especialista Culinária"
   },
   {
    "m": "Nutricionista",
    "f": "Nutricionista"
   },
   {
    "m": "Chef",
    "f": "Chef"
   }
  ],
  "Ferreiro": [
   {
    "m": "Artesão",
    "f": "Artesã"
   },
   {
    "m": "Forjador de Imperfeições",
    "f": "Forjadora de Imperfeições"
   },
   {
    "m": "Forjador de Lendas Menores",
    "f": "Forjadora de Lendas Menores"
   },
   {
    "m": "Mestre das Lâminas",
    "f": "Mestra das Lâminas"
   }
  ],
  "Inventor": [
   {
    "m": "Improvisador",
    "f": "Improvisadora"
   },
   {
    "m": "Mecânico",
    "f": "Mecânica"
   },
   {
    "m": "Arquitetônico",
    "f": "Arquitetônica"
   },
   {
    "m": "Condutor",
    "f": "Condutora"
   }
  ],
  "Médico": [
   {
    "m": "Clínico de Campo",
    "f": "Clínica de Campo"
   },
   {
    "m": "Cirurgião",
    "f": "Cirurgiã"
   },
   {
    "m": "Biomédico Avançado",
    "f": "Biomédica Avançada"
   },
   {
    "m": "Mestre da Vida",
    "f": "Mestra da Vida"
   }
  ],
  "Musicista": [
   {
    "m": "Sonante",
    "f": "Sonante"
   },
   {
    "m": "Celebridade Local",
    "f": "Celebridade Local"
   },
   {
    "m": "Pop Star",
    "f": "Pop Star"
   },
   {
    "m": "Ídolo Mundial",
    "f": "Ídolo Mundial"
   }
  ],
  "Navegador": [
   {
    "m": "Marujo",
    "f": "Maruja"
   },
   {
    "m": "Cartógrafo",
    "f": "Cartógrafa"
   },
   {
    "m": "Timoneiro",
    "f": "Timoneira"
   },
   {
    "m": "Capitão dos Ventos",
    "f": "Capitã dos Ventos"
   }
  ]
 },
 "salarios": {
  "Aprendiz": 0,
  "Recruta": 10000000,
  "Cabo": 20000000,
  "Sargento": 30000000,
  "Tenente": 40000000,
  "Comandante": 50000000,
  "Capitão": 60000000,
  "Comodoro": 80000000,
  "Contra-Almirante": 90000000,
  "Vice-Almirante": 100000000,
  "Almirante": 150000000,
  "Almirante-de-Frota": 200000000,
  "Agente Judicial": 10000000,
  "CP-1": 20000000,
  "CP-2": 30000000,
  "CP-3": 40000000,
  "CP-4": 50000000,
  "CP-5": 60000000,
  "CP-6": 70000000,
  "CP-7": 80000000,
  "CP-8": 100000000,
  "CP-9": 150000000,
  "CP-0": 200000000,
  "Gorosei": 500000000,
  "Líder do Governo": 0,
  "Iniciado": 5000000,
  "Operador": 10000000,
  "Infiltrador": 20000000,
  "Soldado Revolucionário": 30000000,
  "Coordenador De Operações": 50000000,
  "Esquadrão de Combate": 60000000,
  "Esquadrão de Operações": 60000000,
  "Esquadrão de Inteligência": 60000000,
  "Esquadrão de Defesa": 60000000,
  "Comandante Tático de Combate": 80000000,
  "Comandante Tático de Operações": 80000000,
  "Comandante Tático de Inteligência": 80000000,
  "Comandante Tático de Defesa": 80000000,
  "Comandante Tática de Combate": 80000000,
  "Comandante Tática de Operações": 80000000,
  "Comandante Tática de Inteligência": 80000000,
  "Comandante Tática de Defesa": 80000000,
  "Capitão Tático de Combate": 100000000,
  "Capitão Tático de Operações": 100000000,
  "Capitão Tático de Inteligência": 100000000,
  "Capitão Tático de Defesa": 100000000,
  "Capitã Tática de Combate": 100000000,
  "Capitã Tática de Operações": 100000000,
  "Capitã Tática de Inteligência": 100000000,
  "Capitã Tática de Defesa": 100000000,
  "Pilar": 150000000,
  "Vice-Líder": 175000000,
  "Eixo": 200000000
 },
 "akumas": {
  "Paramecia": [
   "Ami Ami no Mi",
   "Aro Aro no Mi",
   "Ato Ato no Mi",
   "Awa Awa no Mi",
   "Baku Baku no Mi",
   "Bane Bane no Mi",
   "Bara Bara no Mi",
   "Bari Bari no Mi",
   "Bata Bata no Mi",
   "Beri Beri no Mi",
   "Beta Beta no Mi",
   "Bijo Bijo no Mi",
   "Bisu Bisu no Mi",
   "Bomu Bomu no Mi",
   "Buki Buki no Mi",
   "Buku Buku no Mi",
   "Chiyu Chiyu no Mi",
   "Choki Choki no Mi",
   "Deka Deka no Mi",
   "Dero Dero no Mi",
   "Doa Doa no Mi",
   "Doku Doku no Mi",
   "Doru Doru no Mi",
   "Fude Fude no Mi",
   "Fuku Fuku no Mi",
   "Fuwa Fuwa no Mi",
   "Gabu Gabu no Mi",
   "Gasha Gasha no Mi",
   "Gatsu Gatsu no Mi",
   "Genso Genso no Mi",
   "Giro Giro no Mi",
   "Gocha Gocha no Mi",
   "Goe Goe no Mi",
   "Gomu Gomu no Mi",
   "Goru Goru no Mi",
   "Gura Gura no Mi",
   "Guru Guru no Mi",
   "Gutsu Gutsu no Mi",
   "Hana Hana no Mi",
   "Hemo Hemo no Mi",
   "Hira Hira no Mi",
   "Hiso Hiso no Mi",
   "Hobi Hobi no Mi",
   "Hone Hone no Mi",
   "Horo Horo no Mi",
   "Horu Horu no Mi",
   "Hoya Hoya no Mi",
   "Iro Iro no Mi",
   "Ishi Ishi no Mi",
   "Ito Ito no Mi",
   "Jake Jake no Mi",
   "Jara Jara no Mi",
   "Jiki Jiki no Mi",
   "Juku Juku no Mi",
   "Kachi Kachi no Mi",
   "Kage Kage no Mi",
   "Kama Kama no Mi",
   "Kegawa Kegawa no Mi",
   "Kesshō Kesshō no Mi",
   "Kibi Kibi no Mi",
   "Kira Kira no Mi",
   "Kiro Kiro no Mi",
   "Kobu Kobu no Mi",
   "Kon Kon no Mi",
   "Koro Koro no Mi",
   "Kuku Kuku no Mi",
   "Kuri Kuri no Mi",
   "Kyubu Kyubu no Mi",
   "Maki Maki no Mi",
   "Mane Mane no Mi",
   "Masu Masu no Mi",
   "Mato Mato no Mi",
   "Memo Memo no Mi",
   "Mero Mero no Mi",
   "Mini Mini no Mi",
   "Mira Mira no Mi",
   "Moa Moa no Mi",
   "Modo Modo no Mi",
   "Mosa Mosa no Mi",
   "Muchi Muchi no Mi",
   "Nagi Nagi no Mi",
   "Nawa Nawa no Mi",
   "Nemu Nemu no Mi",
   "Netsu Netsu no Mi",
   "Nikyu Nikyu no Mi",
   "Noko Noko no Mi",
   "Nomi Nomi no Mi",
   "Nori Nori no Mi",
   "Noro Noro no Mi",
   "Nui Nui no Mi",
   "Nuke Nuke no Mi",
   "Ope Ope no Mi",
   "Ori Ori no Mi",
   "Oshi Oshi no Mi",
   "Oto Oto no Mi",
   "Pamu Pamu no Mi",
   "Pero Pero no Mi",
   "Peto Peto no Mi",
   "Poke Poke no Mi",
   "Rashin Rashin no Mi",
   "Rēzā Rēzā no Mi",
   "Riki Riki no Mi",
   "Rokku Rokku no Mi",
   "Sabi Sabi no Mi",
   "Shari Shari no Mi",
   "Shibo Shibo no Mi",
   "Shiku Shiku no Mi",
   "Shima Shima no Mi",
   "Shiro Shiro no Mi",
   "Soru Soru no Mi",
   "Sube Sube no Mi",
   "Sui Sui no Mi",
   "Suji Suji no Mi",
   "Suke Suke no Mi",
   "Supa Supa no Mi",
   "Toge Toge no Mi",
   "Toki Toki no Mi",
   "Ton Ton no Mi",
   "Toshi Toshi no Mi",
   "Tsutsu Tsutsu no Mi",
   "Uta Uta no Mi",
   "Wapu Wapu no Mi",
   "Wara Wara no Mi",
   "Woshu Woshu no Mi",
   "Yomi Yomi no Mi",
   "Zushi Zushi no Mi"
  ],
  "Paramecia Especial": [
   "Karan Karan no Mi",
   "Mochi Mochi no Mi"
  ],
  "Logia": [
   "Ame Ame no Mi",
   "Chikyū Chikyū no Mi",
   "Gasu Gasu no Mi",
   "Goro Goro no Mi",
   "Hie Hie no Mi",
   "Kaze Kaze no Mi",
   "Kumo Kumo no Mi",
   "Magu Magu no Mi",
   "Mera Mera no Mi",
   "Moku Moku no Mi",
   "Mori Mori no Mi",
   "Numa Numa no Mi",
   "Pasa Pasa no Mi",
   "Pika Pika no Mi",
   "Suna Suna no Mi",
   "Susu Susu no Mi",
   "Toro Toro no Mi",
   "Yami Yami no Mi",
   "Yuki Yuki no Mi"
  ],
  "Zoan": [
   "Batto Batto no Mi",
   "Gama Gama no Mi",
   "Hebi Hebi no Mi, Modelo: Anaconda",
   "Hebi Hebi no Mi, Modelo: Cobra-Real",
   "Hito Hito no Mi",
   "Inu Inu no Mi, Modelo: Cão de Caça",
   "Inu Inu no Mi, Modelo: Cão-Guaxinim",
   "Inu Inu no Mi, Modelo: Chacal",
   "Inu Inu no Mi, Modelo: Dachshund",
   "Inu Inu no Mi, Modelo: Lobo",
   "Kame Kame no Mi",
   "Mogu Mogu no Mi",
   "Mushi Mushi no Mi, Modelo: Besouro-Rinoceronte",
   "Mushi Mushi no Mi, Modelo: Mosca-Varejeira-Verde",
   "Mushi Mushi no Mi, Modelo: Vespa-Mandarina",
   "Neko Neko no Mi, Modelo: Leão",
   "Neko Neko no Mi, Modelo: Leopardo",
   "Neko Neko no Mi, Modelo: Onça-Pintada",
   "Neko Neko no Mi, Modelo: Tigre-de-Bengala",
   "Rako Rako no Mi",
   "Sara Sara no Mi, Modelo: Axolote",
   "Tama Tama no Mi",
   "Tori Tori no Mi, Modelo: Águia",
   "Tori Tori no Mi, Modelo: Albatroz",
   "Tori Tori no Mi, Modelo: Falcão",
   "Uma Uma no Mi",
   "Usagi Usagi no Mi",
   "Ushi Ushi no Mi, Modelo: Bisão",
   "Ushi Ushi no Mi, Modelo: Girafa",
   "Ushi Ushi no Mi, Modelo: Rinoceronte",
   "Zou Zou no Mi"
  ],
  "Zoan Ancestral": [
   "Kumo Kumo no Mi, Modelo: Rosamygale grauvogeli",
   "Neko Neko no Mi, Modelo: Tigre-Dente-de-Sabre",
   "Ryū Ryū no Mi, Modelo: Alossauro",
   "Ryū Ryū no Mi, Modelo: Braquiossauro",
   "Ryū Ryū no Mi, Modelo: Espinossauro",
   "Ryū Ryū no Mi, Modelo: Paquicefalossauro",
   "Ryū Ryū no Mi, Modelo: Pteranodonte",
   "Ryū Ryū no Mi, Modelo: Tiranossauro Rex",
   "Ryū Ryū no Mi, Modelo: Triceratops",
   "Zou Zou no Mi, Modelo: Mamute"
  ],
  "Zoan Mítica": [
   "Batto Batto no Mi, Modelo: Vampiro",
   "Hebi Hebi no Mi, Modelo: Kaijū",
   "Hebi Hebi no Mi, Modelo: Yamata no Orochi",
   "Hito Hito no Mi, Modelo: Daibutsu",
   "Hito Hito no Mi, Modelo: Estátua",
   "Hito Hito no Mi, Modelo: O Anfitrião",
   "Hito Hito no Mi, Modelo: Ōnyūdō",
   "Inu Inu no Mi, Modelo: Bake-Danuki",
   "Inu Inu no Mi, Modelo: Cérbero",
   "Inu Inu no Mi, Modelo: Ōkuchi no Makami",
   "Inu Inu no Mi, Modelo: Raposa de Nove Caudas",
   "Ryū Ryū no Mi, Modelo: Dragão Ocidental",
   "Ryū Ryū no Mi, Modelo: Kirin",
   "Tori Tori no Mi, Modelo: Fênix",
   "Tori Tori no Mi, Modelo: Nue",
   "Tori Tori no Mi, Modelo: Pássaro de Cinzas",
   "Tori Tori no Mi, Modelo: Pássaro de Gelo",
   "Tori Tori no Mi, Modelo: Thunderbird",
   "Uma Uma no Mi, Modelo: Pégaso",
   "Uo Uo no Mi, Modelo: Carpa Seiryū"
  ]
 },
 "ilhas": {
  "East Blue": [
   "Base da Marinha G-03",
   "Clockwork",
   "Conomi",
   "Cozia",
   "Dawn",
   "Gecko",
   "Goat",
   "Ilha dos Animais Raros",
   "Ilha Navio de Guerra",
   "Ilha Shimotsuki",
   "Kumate",
   "Mirrorball",
   "Organ",
   "Oykot",
   "Polestar",
   "Tequila Wolf",
   "Yotsuba"
  ],
  "West Blue": [
   "Ballywood",
   "Base da Marinha G-12",
   "God Valley",
   "Ilusia",
   "Kano",
   "Las Camp",
   "Ohara",
   "Soja",
   "Thriller Bark",
   "Toroa"
  ],
  "North Blue": [
   "Base da Marinha G-11",
   "Deul",
   "Downs",
   "Flevance",
   "Kuen",
   "Lvneel",
   "Minion",
   "Notice",
   "Polo Norte",
   "Rakesh",
   "Rubeck",
   "Spider Miles",
   "Swallow",
   "Welbems",
   "Whiteland"
  ],
  "South Blue": [
   "Base da Marinha G-10",
   "Baterilla",
   "Briss",
   "Centaurea",
   "Karate",
   "Kutsukku",
   "Reino Negro de Drum",
   "Roshwan",
   "Samba",
   "Samuwanai",
   "Sorbet",
   "Taya",
   "Torino",
   "Tumi",
   "Vespa"
  ],
  "Paraíso": [
   "Baltigo",
   "Banaro",
   "Base da Marinha G-01",
   "Base da Marinha G-02",
   "Base da Marinha G-08",
   "Boin",
   "Cactus",
   "Corrente Tarai",
   "Drum",
   "Enies Lobby",
   "Foolshout",
   "Ilha dos Homens-Peixe",
   "Ilha Spa",
   "Jaya",
   "Karakuri",
   "Kenzan",
   "Kuraigana",
   "Kyuka",
   "Little Garden",
   "Long Ring Long Land",
   "Lulusia",
   "Mary Geoise",
   "Merveille",
   "Momoiro",
   "Namakura",
   "Nanimonai",
   "Pucci",
   "Sabaody",
   "San Faldo",
   "Sandy",
   "Skypiea",
   "Water 7"
  ],
  "Novo Mundo": [
   "Applenine",
   "Base da Marinha G-09",
   "Base da Marinha G-13",
   "Base da Marinha G-14",
   "Base da Marinha G-15",
   "Dressrosa",
   "Egghead",
   "Elbaf",
   "Foodvalten",
   "Green Bit",
   "Hachinosu",
   "Mystoria",
   "Prodence",
   "Punk Hazard",
   "Raijin",
   "Risky Red",
   "Wano",
   "Whole Cake",
   "Yukiryu"
  ],
  "Calm Belt": [
   "Amazon Lily",
   "Base da Marinha G-05",
   "Base da Marinha G-06",
   "Base da Marinha G-07",
   "Ecdysis",
   "Impel Down",
   "Rusukaina",
   "Shitsurakujima"
  ],
  "Localização Desconhecida": [
   "Arkham Island",
   "Atlantis",
   "Gran Tesoro",
   "Ilha do Sol",
   "Zou"
  ]
 },
 "habilidadesRequisito": {
  "Constituição Demoníaca": {
   "raca": "Oni"
  },
  "Estilo de Luta Aprimorado": {
   "linhagem": "Kong"
  },
  "Estoque Negro": {
   "raca": "Humano",
   "linhagem": "Tenryūbito: Família Donquixote"
  },
  "Herança Celestial": {
   "raca": "Lunariano"
  },
  "Herança dos Gigantes": {
   "raca": "Bucaneiro"
  },
  "Potencial Extraordinário": {
   "raca": "Tontatta",
   "linhagem": "Shinryoku"
  }
 },
 "habilidadesEstagios": {
  "Constituição Demoníaca": [
   { "nome": "Estágio I — Herança Oni", "pontos": 0 },
   { "nome": "Estágio II — Despertar Demoníaco", "pontos": 10000 },
   { "nome": "Estágio III — Constituição Ancestral", "pontos": 20000 },
   { "nome": "Estágio IV — Oni Primordial", "pontos": 30000 }
  ],
  "Herança Celestial": [
   { "nome": "Estágio Único — Legado Lunarian", "pontos": 20000 }
  ],
  "Herança dos Gigantes": [
   { "nome": "Estágio I — Sangue Ancestral", "pontos": 0 },
   { "nome": "Estágio II — Herança Despertada", "pontos": 10000 },
   { "nome": "Estágio III — Legado dos Gigantes", "pontos": 20000 }
  ]
 },
 "zoanSemEscolha": [
  "Batto Batto no Mi",
  "Uma Uma no Mi",
  "Tori Tori no Mi, Modelo: Albatroz",
  "Hito Hito no Mi, Modelo: Daibutsu",
  "Hito Hito no Mi, Modelo: Estátua",
  "Hito Hito no Mi, Modelo: O Anfitrião"
 ],
 "limites": {
  "maximoRpg": 100000,
  "espirito": {
   "padrao": 35000,
   "comAkuma": 30000,
   "silvers": 45000,
   "bonusHakiDoRei": 5000,
   "maximoHakiDoRei": 10000
  },
  "akumaPorAtributo": 10000
 }
};
})();