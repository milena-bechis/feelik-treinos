/* feelik treinos: fichas feitas à mão (Perfil 1 e Perfil 2) e textos fixos.
   Carregado antes de biblioteca.js e app.js; as constantes daqui são globais. */
/* ---------- FICHAS ----------
   exercício: [id, nome, séries, repetições, descanso em s, como fazer, semCarga]
   séries 0 = item de tempo (cardio, pilates), marcado de uma vez */
const FASES=[
 {curto:'Mês 1',nome:'Adaptação',txt:'Voltar ao ritmo. Carga leve: no fim de cada série ainda sobrariam 3 ou 4 repetições. Já são 3 séries em cada exercício: o que fica leve é a carga, não o volume.'},
 {curto:'Mês 2',nome:'Base',txt:'O exercício principal de cada treino vai para 4 séries e alguns são trocados por versões mais difíceis. Sobram 2 ou 3 repetições no fim da série.'},
 {curto:'Mês 3',nome:'Evolução',txt:'Menos repetições e mais carga. Sobram 1 ou 2 repetições. Subam o peso sempre que fecharem todas as séries no número máximo de repetições.'}
];
const AQ='Aquecimento: 5 min de bike leve e 1 série leve do primeiro exercício, sem contar na ficha.';
const BIKE=(m,s)=>['bikefim','Bike no fim',0,m,0,s||'Ritmo leve a moderado. Ajuda a baixar a glicose depois do treino.',1];
const P={
 perfil1:{nome:'Perfil 1',meta:5,
  semana:{1:'A',2:'B',3:'C',4:'D',5:'E',6:'livre',0:null},
  why:'Cinco dias de musculação, de A a E. Cada músculo é treinado duas vezes por semana, com um dia mais pesado e outro com mais volume, o que rende mais para quem é natural do que treinar cada músculo uma vez só. As pernas ficam na terça e na sexta, com dois dias de folga entre elas para o joelho. Todo treino termina com bike, para somar o aeróbico que a diabetes pede, e o sábado fica para uma caminhada se der vontade.',
  treinos:{
   A:{nome:'Treino A',foco:'Superior: peito, costas e ombros, mais pesado',fases:[
    [['supino','Supino reto com halteres',3,'10–12',75,'Escápulas encaixadas no banco, cotovelos a uns 45° do tronco. Desça até a linha do peito.'],['puxada','Puxada frente na polia',3,'10–12',75,'Puxe a barra até o queixo, peito aberto, sem balançar o tronco.'],['desenv','Desenvolvimento com halteres sentado',3,'10–12',60,'Costas apoiadas, sem arquear a lombar.'],['remadab','Remada baixa sentado',3,'10–12',60,'Puxe em direção ao umbigo, ombros para trás e para baixo no fim.'],['elevlat','Elevação lateral',3,'12–15',45,'Leve. Suba só até a linha do ombro.'],['tricorda','Tríceps na polia com corda',3,'12',45,'Cotovelos colados ao corpo, abra a corda no final.'],BIKE('10 min')],
    [['supbarra','Supino reto com barra',4,'8–10',90,'Pés firmes no chão, escápulas encaixadas. Peça ajuda para as últimas repetições.'],['puxada','Puxada frente na polia',3,'8–10',90,''],['desenv','Desenvolvimento com halteres sentado',3,'10',75,''],['remadab','Remada baixa sentado',3,'10',75,''],['elevlat','Elevação lateral',3,'12–15',45,''],['rosca','Rosca direta com halteres',3,'12',45,'Cotovelos parados ao lado do corpo.'],['tricorda','Tríceps na polia com corda',3,'12',45,''],BIKE('15 min')],
    [['supbarra','Supino reto com barra',4,'6–8',120,'O exercício principal do dia. Suba a carga quando fechar as 4 séries com 8.'],['puxada','Puxada frente na polia',4,'6–8',120,''],['desenv','Desenvolvimento com halteres sentado',3,'8',90,''],['remada1','Remada unilateral com halter',3,'8 cada lado',90,'Halter pesado, sem girar o tronco. Puxe o cotovelo em direção ao quadril.'],['elevlat','Elevação lateral',3,'12–15',45,''],['roscaw','Rosca direta com barra W',3,'10',60,''],['tricorda','Tríceps na polia com corda',3,'10',60,''],BIKE('15 min')]
   ]},
   B:{nome:'Treino B',foco:'Pernas: coxas e glúteo, joelho até 90°',fases:[
    [['legpress','Leg press 45°, até o joelho a 90°',3,'12',90,'Não deixe o joelho dobrar além de 90°. Pés no meio da plataforma, sem travar o joelho lá em cima.'],['sentar','Sentar e levantar do banco com halter',3,'12',60,'Banco na altura do joelho. Joelhos na direção da ponta dos pés, sem cair para dentro.'],['flexora','Mesa flexora',3,'12',60,'Posterior forte ajuda a proteger o ligamento. Volte devagar.'],['abdutora','Cadeira abdutora',3,'15',45,'Fortalece o glúteo médio, que segura o joelho no lugar.'],['pantur','Panturrilha em pé',3,'15',45,'Pausa de 1 s no alto.'],['prancha','Prancha',3,'30 s',45,'Corpo em linha, abdômen e glúteo firmes.',1],BIKE('10 min')],
    [['legpress','Leg press 45°, até o joelho a 90°',4,'10',90,''],['goblet','Agachamento goblet até o banco',3,'10',75,'Halter junto ao peito, encosta no banco e sobe. Ainda sem passar de 90°.'],['stepup','Subida no step (20 cm)',3,'10 cada perna',60,'Suba com a força da perna de cima, sem impulso e sem girar o joelho.'],['flexora','Mesa flexora',3,'10–12',60,'Volte em 3 segundos.'],['abdutora','Cadeira abdutora',3,'15',45,''],['pantur','Panturrilha em pé com carga',3,'15',45,''],BIKE('15 min')],
    [['legpress','Leg press 45°, até o joelho a 90°',4,'8–10',120,'Mais carga, mesma profundidade.'],['goblet','Agachamento goblet até o banco',3,'8–10',90,''],['stepup','Subida no step com halteres (30 cm)',3,'8–10 cada perna',75,'Se o joelho falsear, volte para o step de 20 cm sem carga.'],['flexora','Mesa flexora',3,'10',60,''],['pantur','Panturrilha em pé com carga',4,'12',45,''],['pallof','Pallof press na polia',3,'10 cada lado',45,'Braços esticados à frente, sem deixar o tronco girar.'],BIKE('15 min')]
   ]},
   C:{nome:'Treino C',foco:'Empurrar: peito, ombros e tríceps, mais volume',fases:[
    [['supinc','Supino inclinado com halteres',3,'12',60,'Banco a 30°. Desça controlado até a linha do peito.'],['crucifixo','Crucifixo na máquina (peck deck)',3,'12–15',60,'Cotovelos levemente dobrados, abraço lento.'],['desenvm','Desenvolvimento na máquina',3,'12',60,'Costas apoiadas, empurre sem travar os cotovelos.'],['elevlat','Elevação lateral',3,'15',45,'Leve. Suba só até a linha do ombro.'],['tricfr','Tríceps francês com halter',3,'12',45,'Sentado, cotovelos apontando para cima.'],['flexinc','Flexão de braço com as mãos no banco',3,'10–12',60,'Corpo reto. Ficou fácil? Mãos num apoio mais baixo.',1],BIKE('10 min')],
    [['supinc','Supino inclinado com halteres',4,'10–12',75,''],['cross','Crossover na polia',3,'12',60,'Polias no alto, mãos se encontram na frente do quadril.'],['desenvm','Desenvolvimento na máquina',3,'10–12',75,''],['elevlat','Elevação lateral',3,'15',45,''],['trictesta','Tríceps testa com halteres',3,'10–12',60,'Deitado, desça os halteres ao lado da cabeça.'],['flexao','Flexão de braço no chão',3,'o máximo com boa técnica',60,'Se não sair, apoie os joelhos.',1],BIKE('15 min')],
    [['supinc','Supino inclinado com halteres',4,'8–10',90,''],['cross','Crossover na polia',3,'12',60,''],['desenvm','Desenvolvimento na máquina',3,'8–10',90,''],['elevlat','Elevação lateral',4,'12–15',45,'Na última série, ao falhar, pegue um halter mais leve e continue até falhar de novo.'],['trictesta','Tríceps testa com halteres',3,'8–10',60,''],['tricorda','Tríceps na polia com corda',3,'12',45,'Cotovelos colados ao corpo, abra a corda no final.'],BIKE('15 min')]
   ]},
   D:{nome:'Treino D',foco:'Puxar: costas, bíceps e abdômen, mais volume',fases:[
    [['remada1','Remada unilateral com halter',3,'12 cada lado',60,'Puxe o cotovelo em direção ao quadril, sem girar o tronco.'],['puxneutra','Puxada com pegada neutra',3,'12',60,'Palmas viradas uma para a outra, puxe até o peito.'],['facepull','Face pull na polia',3,'15',45,'Puxe na altura dos olhos abrindo os cotovelos. Bom para a postura.'],['rosca','Rosca alternada com halteres',3,'12',45,'Cotovelos parados ao lado do corpo.'],['martelo','Rosca martelo',3,'12',45,'Palmas viradas uma para a outra.'],['deadbug','Dead bug',3,'8 cada lado',45,'Lombar colada no chão o tempo todo.',1],BIKE('10 min')],
    [['remapoio','Remada com peito apoiado no banco inclinado',4,'10–12',75,'Tira a carga da lombar. Puxe com as costas, não com os braços.'],['puxneutra','Puxada com pegada neutra',3,'10–12',75,''],['remada1','Remada unilateral com halter',3,'10 cada lado',60,''],['facepull','Face pull na polia',3,'15',45,''],['roscaw','Rosca direta com barra W',3,'10–12',60,'Mãos na parte angulada da barra, sem jogar o tronco para trás.'],['martelo','Rosca martelo',3,'10–12',45,''],['pallof','Pallof press na polia',3,'10 cada lado',45,'Braços esticados à frente, sem deixar o tronco girar.'],BIKE('15 min')],
    [['cavalinho','Remada cavalinho',4,'8–10',90,'Peito apoiado se a máquina tiver. Costas sempre retas.'],['barra','Barra fixa (ou no graviton)',3,'6–8',120,'Se não sair sozinho, use a máquina com contrapeso (graviton) ou um elástico de ajuda.'],['remada1','Remada unilateral com halter',3,'8–10 cada lado',75,''],['facepull','Face pull na polia',3,'15',45,''],['roscaw','Rosca direta com barra W',3,'8–10',60,''],['martelo','Rosca martelo',3,'10',45,''],['elevjoelho','Elevação de joelhos (abdômen infra)',3,'12',45,'Na paralela ou deitado. Sem balanço.',1],BIKE('15 min')]
   ]},
   E:{nome:'Treino E',foco:'Pernas: posterior de coxa e glúteo',fases:[
    [['ponte','Ponte de glúteo no chão',3,'15',45,'Contraia 1 s no alto, sem arquear a lombar.',1],['stiff','Stiff com halteres',3,'12',75,'Quadril para trás, joelhos levemente dobrados, halteres rente às pernas.'],['flexsent','Cadeira flexora',3,'12',60,'Sentado, puxe o rolo para baixo e volte em 3 segundos.'],['abdutora','Cadeira abdutora',3,'15',45,'Fortalece o glúteo médio, que segura o joelho no lugar.'],['pantsent','Panturrilha sentado',3,'15',45,'Pausa de 1 s no alto, desça até alongar bem.'],['birddog','Perdigueiro (bird dog)',3,'8 cada lado',45,'Braço e perna opostos, quadril parado.',1],BIKE('10 min')],
    [['hipthrust','Hip thrust com halter',4,'10–12',75,'Costas no banco, halter no quadril, pausa de 1 s no alto.'],['stiff','Stiff com halteres',3,'10–12',75,''],['flexsent','Cadeira flexora',3,'12',60,''],['legalto','Leg press com os pés no alto, até 90°',3,'12',75,'Pés altos e afastados puxam mais glúteo e posterior. O joelho continua parando em 90°.'],['abdutora','Cadeira abdutora',3,'15',45,''],['pantsent','Panturrilha sentado',3,'15',45,''],BIKE('15 min')],
    [['hipthrust','Hip thrust com barra',4,'8–10',90,'O exercício principal do dia. Suba a carga quando fechar as 4 séries com 10.'],['rdl','Levantamento terra romeno',3,'8–10',120,'Igual ao stiff, com mais carga. Costas sempre retas.'],['flexsent','Cadeira flexora',3,'10',60,''],['legalto','Leg press com os pés no alto, até 90°',3,'10',90,''],['farmer','Caminhada do fazendeiro',3,'30 m',75,'Um halter pesado em cada mão, ombros para trás. Trabalha pegada, core e postura.'],['pantsent','Panturrilha sentado',4,'12–15',45,''],BIKE('15 min')]
   ]},
   cardio:{nome:'Cardio extra',foco:'Para um dia a mais, ou no lugar de um treino num dia cansado',fases:[
    [['bike','Bike ergométrica',0,'20–25 min',0,'Ritmo em que dá para conversar, mas não cantar.',1],['posref','Caminhada de 10 min depois de uma refeição',0,'10 min',0,'Logo depois do almoço ou do jantar. Ajuda a segurar o pico de glicose.',1],['along','Alongamento de posterior, quadril e peito',0,'5 min',0,'',1]],
    [['bike','Bike ergométrica',0,'30 min',0,'',1],['posref','Caminhada de 10 min depois de uma refeição',0,'10 min',0,'',1],['along','Alongamento',0,'5 min',0,'',1]],
    [['bike','Bike com tiros',0,'35 min',0,'No meio do treino, 6 vezes: 30 s forte e 90 s leve. Os tiros só com a glicemia estável.',1],['posref','Caminhada de 10 min depois de uma refeição',0,'10 min',0,'',1],['along','Alongamento',0,'5 min',0,'',1]]
   ]},
   livre:{nome:'Caminhada',foco:'Sábado, se der vontade',fases:[
    [['caminh','Caminhada',0,'30–40 min',0,'Ritmo de conversa, tênis com bom amortecimento.',1]],
    [['caminh','Caminhada',0,'40 min',0,'',1]],
    [['caminh','Caminhada ou bike',0,'40–45 min',0,'',1]]
   ]}
  },
  cuidados:[
   'Joelho: antes de começar, mostre esta ficha ao ortopedista ou fisioterapeuta. O ligamento parcialmente rompido aguenta musculação, mas o limite é quem examina o joelho que dá.',
   'Sem saltos, corrida, giros com o pé parado e agachamento profundo. Nas pernas, o joelho para em 90°.',
   'Pare o exercício se o joelho falsear, inchar ou doer de um jeito diferente do cansaço do músculo.',
   'Meça a glicemia antes do treino. Abaixo de 100 mg/dL, coma um carboidrato antes. Acima de 250 mg/dL, faça só algo leve nesse dia e fale com o médico.',
   'Leve algo doce na mochila (bala, sachê de mel ou suco) para o caso de hipoglicemia: tremor, suor frio, tontura.',
   'Se usa insulina ou remédio que baixa a glicose, a dose perto do treino pode precisar de ajuste. Combine com o endocrinologista.',
   'Tênis fechado e confortável. Olhe os pés depois do treino para ver se há bolhas ou feridas.'
  ]},
 perfil2:{nome:'Perfil 2',meta:5,
  semana:{1:'A',2:'pilates',3:'B',4:'pilates',5:'C',6:'livre',0:null},
  why:'Ficha ABC com foco em pernas: A e C são de glúteo e coxas, B é parte de cima e abdômen, simples. Pilates na terça e na quinta, entre os treinos de academia, cuida do core e da postura e deixa as pernas descansarem. Quatro dias de academia ficam para depois do terceiro mês, se o corpo estiver respondendo bem.',
  treinos:{
   A:{nome:'Treino A',foco:'Glúteo e posterior de coxa',fases:[
    [['ponte','Ponte de glúteo no chão',3,'15',45,'Pausa de 1 s no alto, apertando o glúteo.',1],['sentar','Sentar e levantar do banco',3,'12',60,'Sem peso no começo. Joelhos para fora, alinhados com os pés.'],['abdband','Abdução deitada de lado com mini band',3,'15 cada lado',45,'',1],['stiff','Stiff com halteres leves',3,'12',60,'Quadril para trás, costas retas. Sinta a parte de trás da coxa.'],['kickback','Coice de glúteo em 4 apoios',3,'12 cada lado',45,'Com caneleira ou elástico, sem arquear a lombar.'],['pantur','Panturrilha em pé',3,'15',45,''],['prancha','Prancha com os joelhos no chão',3,'20 s',45,'',1]],
    [['hipthrust','Hip thrust com halter',4,'12',75,'Costas no banco, queixo para baixo, suba até o quadril ficar reto e segure 1 s.'],['goblet','Agachamento goblet',3,'12',75,'Halter junto ao peito, desça até onde mantiver as costas retas.'],['abdband','Abdução deitada com mini band',3,'20 cada lado',45,'',1],['stiff','Stiff com halteres',3,'12',75,''],['passtras','Afundo para trás',3,'10 cada perna',60,'Passo para trás, tronco levemente inclinado à frente: pega mais glúteo.'],['kickpolia','Coice de glúteo na polia',3,'12 cada lado',45,''],['prancha','Prancha',3,'30 s',45,'',1]],
    [['hipthrust','Hip thrust com barra',4,'8–12',90,'O exercício principal do glúteo. Suba a carga sempre que fechar as 4 séries.'],['bulgaro','Agachamento búlgaro',3,'8–10 cada perna',90,'Pé de trás no banco. Pé da frente mais longe pega mais glúteo.'],['rdl','Levantamento terra romeno',3,'10',90,'Halteres ou barra, costas retas.'],['abdutora','Cadeira abdutora',3,'15 + 10 parciais',60,'Termine cada série com 10 repetições curtas no fim do movimento.'],['kickpolia','Coice de glúteo na polia',3,'12 cada lado',45,''],['frog','Frog pump',3,'20',45,'Deitada, solas dos pés juntas, joelhos abertos, suba o quadril.',1],['pantur','Panturrilha em pé com halter',3,'15',45,'']]
   ]},
   B:{nome:'Treino B',foco:'Costas, ombros, braços e abdômen',fases:[
    [['puxada','Puxada frente na polia',3,'12',60,'Puxe até o queixo, peito aberto.'],['supino','Supino com halteres leves',3,'12',60,''],['remadab','Remada baixa sentada',3,'12',60,'Ombros para trás e para baixo.'],['desenv','Desenvolvimento com halteres sentada',3,'12',60,''],['deadbug','Dead bug',3,'8 cada lado',45,'Lombar colada no chão.',1],['birddog','Perdigueiro',3,'8 cada lado',45,'Em 4 apoios, braço e perna opostos, quadril parado.',1],['esteira','Caminhada inclinada na esteira',0,'15 min',0,'Inclinação de 6 a 8%, ritmo de conversa.',1]],
    [['puxada','Puxada frente na polia',3,'12',60,''],['supino','Supino com halteres',3,'12',60,''],['remadab','Remada baixa sentada',3,'12',60,''],['desenv','Desenvolvimento com halteres',3,'12',60,''],['tricorda','Tríceps na polia com corda',3,'12',45,''],['deadbug','Dead bug',3,'10 cada lado',45,'',1],['esteira','Caminhada inclinada na esteira',0,'20 min',0,'',1]],
    [['puxada','Puxada frente na polia',3,'10–12',60,''],['supino','Supino com halteres',3,'10–12',60,''],['remadab','Remada baixa sentada',3,'10–12',60,''],['desenv','Desenvolvimento com halteres',3,'10–12',60,''],['tricorda','Tríceps na polia com corda',3,'12',45,''],['rosca','Rosca com halteres',3,'12',45,''],['pranchalat','Prancha lateral',3,'20 s cada lado',45,'',1],['esteira','Caminhada inclinada na esteira',0,'20–25 min',0,'',1]]
   ]},
   C:{nome:'Treino C',foco:'Coxas e glúteo',fases:[
    [['legpress','Leg press 45°',3,'12–15',60,'Pés no meio da plataforma, sem travar os joelhos lá em cima.'],['stepup','Subida no step baixo',3,'10 cada perna',60,'Força na perna de cima.'],['flexora','Mesa flexora',3,'12',60,''],['sumo','Agachamento sumô com halter',3,'12',60,'Pés afastados, pontas para fora.'],['abdutora','Cadeira abdutora',3,'15',45,''],['deadbug','Dead bug',3,'8 cada lado',45,'',1]],
    [['legpress','Leg press 45°',4,'12',75,''],['stepup','Subida no step mais alto',3,'10 cada perna',60,''],['flexora','Mesa flexora',3,'12',60,''],['sumo','Agachamento sumô com halter',3,'12',60,''],['extensora','Cadeira extensora',3,'12',60,''],['ponte1','Ponte de glúteo com uma perna',3,'10 cada lado',45,'',1],['abdutora','Cadeira abdutora',3,'15',45,'']],
    [['legalto','Leg press com os pés no alto da plataforma',4,'10',90,'Pés altos e afastados puxam mais glúteo e posterior.'],['stepcarga','Subida no step com halteres',3,'10 cada perna',75,''],['flexora','Mesa flexora',3,'10–12',60,'Volte em 3 segundos.'],['sumo','Agachamento sumô com halter',3,'10',75,''],['extensora','Cadeira extensora',3,'12',60,''],['monster','Passada lateral com mini band',3,'12 passos cada lado',45,'Meio agachada, sem deixar os joelhos caírem para dentro.',1],['abdutora','Cadeira abdutora',3,'15',45,'']]
   ]},
   pilates:{nome:'Pilates',foco:'Core, mobilidade e postura',fases:[
    [['pilates','Aula de pilates',0,'50–60 min',0,'Conte à instrutora que está voltando agora e que quer foco em glúteo e abdômen.',1]],
    [['pilates','Aula de pilates',0,'50–60 min',0,'',1]],
    [['pilates','Aula de pilates',0,'50–60 min',0,'',1]]
   ]},
   livre:{nome:'Caminhada',foco:'Sábado, se der vontade',fases:[
    [['caminh','Caminhada',0,'30 min',0,'Ritmo de conversa.',1]],
    [['caminh','Caminhada',0,'30–40 min',0,'',1]],
    [['caminh','Caminhada ou bike',0,'40 min',0,'',1]]
   ]}
  },
  cuidados:[
   'As primeiras duas semanas são para o corpo se acostumar. Dor muscular leve por 1 ou 2 dias é normal. Se a dor impedir o próximo treino, a carga passou do ponto.',
   'Não faça perna dois dias seguidos. Pilates no dia seguinte ao treino de perna tudo bem, porque ele trabalha mais o core.',
   'Glúteo cresce com carga que sobe aos poucos. Anote o peso em todos os treinos e suba quando fechar todas as séries no número máximo.',
   'Coma proteína em todas as refeições (ovo, frango, carne, iogurte, feijão) e durma bem. É no descanso que o músculo se forma.',
   'Na primeira vez em cada exercício, peça para o professor da academia mostrar a execução.'
  ]}
};
const ORD=[1,2,3,4,5,6,0];
/* dica padrão por exercício: vale quando a fase não traz uma própria */
const DICAS={
 roscaw:'Barra W com as mãos na parte angulada. Cotovelos parados ao lado do corpo, sem jogar o tronco para trás.',
 along:'Segure cada posição de 20 a 30 s, sem balançar e sem chegar à dor.',
 abdband:'Deitada de lado, mini band acima dos joelhos. Suba a perna de cima sem girar o quadril para trás.',
 pantur:'Suba na ponta dos pés, segure 1 s no alto e desça devagar até o calcanhar quase tocar o chão.',
 prancha:'Antebraços no chão, cotovelos embaixo dos ombros, corpo em linha. Aperte abdômen e glúteo.',
 kickpolia:'Tornozeleira na polia baixa. Leve a perna para trás e para cima com a força do glúteo, sem arquear a lombar.',
 supino:'Escápulas encaixadas no banco, cotovelos a uns 45° do tronco. Desça até a linha do peito.',
 desenv:'Sentada com as costas apoiadas. Empurre os halteres para cima sem arquear a lombar.',
 tricorda:'Cotovelos colados ao corpo, só o antebraço se mexe. Abra a corda no final.',
 rosca:'Cotovelos parados ao lado do corpo. Suba e desça devagar.',
 pranchalat:'Apoio no antebraço e na lateral do pé (ou do joelho). Quadril alto, corpo em linha.',
 flexora:'Deitado de bruços, puxe o rolo em direção ao glúteo e volte em 3 segundos.',
 abdutora:'Costas apoiadas. Abra as pernas com a força do glúteo e volte devagar, sem deixar o peso bater.',
 deadbug:'Deitado de costas, braços para cima e joelhos a 90°. Estique braço e perna opostos com a lombar colada no chão.',
 extensora:'Ajuste o encosto para o joelho ficar alinhado com o eixo da máquina. Estique sem travar o joelho e volte devagar.',
 ponte1:'Deitada, uma perna esticada no ar. Suba o quadril com a força do glúteo da perna apoiada.',
 stepcarga:'Um halter em cada mão. Suba com a força da perna de cima, sem impulso da de baixo.'
};
