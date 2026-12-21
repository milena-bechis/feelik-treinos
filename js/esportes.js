/* feelik treinos: biblioteca de esportes, exercícios e hábitos, e o gerador de plano a partir do briefing.
   Tudo aqui é dado + funções puras: nada toca a tela nem o banco.

   Princípios usados (resumo do que a ciência do esporte recomenda):
   - Força pelo menos 2x por semana para todo mundo (OMS/ACSM), inclusive para quem "só" pratica um esporte:
     é o que mais previne lesão e sustenta o desempenho.
   - 150 a 300 min de atividade aeróbica moderada por semana (OMS).
   - Progressão em 3 blocos de 4 semanas: adaptação → base → evolução. Volume de endurance sobe no máximo ~10% por semana.
   - Lesão ou condição de saúde troca o exercício, não exclui a pessoa.
   - Cada esporte ganha exercícios de prevenção (ombro para raquete, panturrilha para corrida, adutor para futebol...). */

/* ---------- equipamento e restrições ----------
   eq:    g academia · h halteres e banco · e elástico · b barra fixa · c peso do corpo
   evita: j joelho · o ombro · l lombar · t tornozelo · p punho · q quadril
   tipo:  c composto · i isolado · t tempo · u um lado de cada vez */
const EQUIP=[
 ['academia','Academia completa','Máquinas, barras, halteres e polias'],
 ['predio','Academia do prédio ou halteres','Halteres, banco, talvez esteira ou bike'],
 ['elastico','Elásticos e mini bands',''],
 ['barra','Barra fixa',''],
 ['corpo','Só o peso do corpo','Em casa, no parque, na praia'],
 ['cardio','Esteira ou bike em casa','']
];
const EQ_FLAGS={academia:'ghebc',predio:'hc',elastico:'ec',barra:'bc',corpo:'c',cardio:'c'};

const LIMITES=[
 ['joelho','Joelho','j'],['ombro','Ombro','o'],['lombar','Lombar ou coluna','l'],['tornozelo','Tornozelo','t'],['quadril','Quadril','q'],['punho','Punho ou cotovelo','p']
];
const CONDICOES=[
 ['diabetes','Diabetes'],['hipertensao','Pressão alta'],['asma','Asma'],['cardiaca','Problema no coração'],['gestante','Gestante ou pós-parto'],['sobrepeso','Muito acima do peso']
];

/* [id, nome, eq, evita, nível 0-2, tipo, sem carga, como fazer] */
const PADROES={
 agachar:[
  ['legpress','Leg press 45°','g','',0,'c',0,'Pés no meio da plataforma. Desça controlado e suba sem travar o joelho lá em cima.'],
  ['agachbarra','Agachamento livre com barra','g','jl',2,'c',0,'Barra apoiada no trapézio, pés na largura dos ombros. Desça com o peito aberto até a coxa ficar paralela ao chão.'],
  ['goblet','Agachamento goblet','h','j',1,'c',0,'Halter junto ao peito, cotovelos para dentro. Desça entre as pernas mantendo o peito aberto.'],
  ['goblet90','Agachamento goblet até o banco','h','',0,'c',0,'Banco na altura do joelho. Sente de leve e suba. O joelho não passa de 90°.'],
  ['agachcorpo','Agachamento livre','c','j',0,'c',1,'Pés na largura dos ombros, quadril para trás como quem vai sentar. Joelhos na direção da ponta dos pés.'],
  ['sentarlev','Sentar e levantar do banco','c','',0,'c',1,'Banco ou cadeira firme. Levante sem usar as mãos e sente devagar.'],
  ['agachpausa','Agachamento com pausa de 2 s embaixo','c','j',1,'c',1,'Desça, segure 2 segundos e suba forte.'],
  ['pistolbanco','Agachamento numa perna até o banco','c','jq',2,'u',1,'Uma perna esticada à frente, sente no banco com a outra e levante. Use a mão num apoio se precisar.']
 ],
 quadril:[
  ['rdlbarra','Levantamento terra romeno','g','l',2,'c',0,'Barra rente às pernas, quadril para trás, costas retas. Desça até sentir o posterior da coxa esticar.'],
  ['stiff','Stiff com halteres','h','l',1,'c',0,'Quadril para trás, joelhos levemente dobrados, halteres rente às pernas.'],
  ['stiff1','Stiff numa perna só','hc','lt',1,'u',1,'Incline o tronco e leve a outra perna para trás, em linha. Apoie a mão numa parede se precisar.'],
  ['ponte','Ponte de glúteo','c','',0,'c',1,'Deitado, pés perto do glúteo. Suba o quadril e segure 1 s no alto, sem arquear a lombar.'],
  ['kbswing','Swing com halter','h','l',2,'c',0,'Movimento de quadril, não de braço: o halter sobe pelo impulso do glúteo até a altura do peito.']
 ],
 empurrarH:[
  ['supbarra','Supino reto com barra','g','o',2,'c',0,'Pés firmes, escápulas encaixadas no banco. Peça ajuda nas últimas repetições.'],
  ['supinoh','Supino reto com halteres','h','o',1,'c',0,'Escápulas encaixadas no banco, cotovelos a uns 45° do tronco. Desça até a linha do peito.'],
  ['supneutro','Supino com halteres, pegada neutra','h','',0,'c',0,'Palmas viradas uma para a outra: menos estresse no ombro.'],
  ['supmaq','Supino na máquina','g','',0,'c',0,'Ajuste o banco para a pegada ficar na altura do meio do peito.'],
  ['flexinc','Flexão com as mãos no banco','c','p',0,'c',1,'Corpo reto da cabeça ao calcanhar. Quanto mais alto o apoio, mais fácil.'],
  ['flexao','Flexão de braço','c','p',1,'c',1,'Mãos um pouco mais abertas que os ombros, cotovelos a 45°. Se não sair, apoie os joelhos.'],
  ['flexpes','Flexão com os pés elevados','c','po',2,'c',1,'Pés num banco. Mais carga no peito de cima e no ombro.']
 ],
 empurrarV:[
  ['desenvh','Desenvolvimento com halteres sentado','h','o',1,'c',0,'Costas apoiadas, sem arquear a lombar. Empurre até quase esticar os braços.'],
  ['desenvmaq','Desenvolvimento na máquina','g','o',0,'c',0,'Costas apoiadas, empurre sem travar os cotovelos.'],
  ['landmine','Desenvolvimento landmine','g','',1,'u',0,'Ponta da barra apoiada no canto. Empurre na diagonal: mais amigo do ombro.'],
  ['pike','Flexão pike (quadril alto)','c','op',1,'c',1,'Quadril bem alto, formando um V. Desça a cabeça entre as mãos.'],
  ['elevfrontleve','Elevação frontal com elástico','e','',0,'i',0,'Braço esticado até a altura do ombro, sem balançar o tronco.']
 ],
 puxarV:[
  ['puxada','Puxada frente na polia','g','',0,'c',0,'Puxe a barra até o queixo, peito aberto, sem balançar o tronco.'],
  ['puxneutra','Puxada com pegada neutra','g','',1,'c',0,'Palmas viradas uma para a outra. Puxe até o peito.'],
  ['barraneg','Barra fixa negativa','b','o',1,'c',1,'Suba com ajuda de um banco e desça em 4 segundos.'],
  ['barrafixa','Barra fixa','b','o',2,'c',1,'Pegada um pouco mais aberta que os ombros. Suba até o queixo passar a barra, sem balanço.'],
  ['puxelast','Puxada com elástico','e','',0,'c',0,'Elástico preso no alto. Puxe os cotovelos em direção às costelas.'],
  ['ychao','Y deitado de bruços','c','',0,'i',1,'Braços em Y, polegar para cima. Suba os braços com a força das costas e segure 2 s.']
 ],
 puxarH:[
  ['remadab','Remada baixa sentado','g','',0,'c',0,'Puxe em direção ao umbigo, ombros para trás e para baixo no fim.'],
  ['remada1','Remada unilateral com halter','h','',1,'u',0,'Mão e joelho no banco, costas retas. Puxe o cotovelo em direção ao quadril.'],
  ['remapoio','Remada com o peito apoiado no banco','h','',1,'c',0,'Banco inclinado, peito apoiado. Tira a carga da lombar.'],
  ['remcurv','Remada curvada com barra','g','l',2,'c',0,'Tronco inclinado a uns 45°, costas retas. Puxe a barra até o umbigo.'],
  ['remelast','Remada com elástico','e','',0,'c',0,'Elástico na altura do peito. Puxe juntando as escápulas.'],
  ['remadainv','Remada invertida na barra baixa ou mesa','bc','',1,'c',1,'Deitado embaixo de uma barra baixa ou mesa firme. Puxe o peito até ela com o corpo reto.']
 ],
 unilateral:[
  ['stepup','Subida no step baixo','hc','',0,'u',0,'Step de uns 20 cm. Suba com a força da perna de cima, sem impulso da de baixo.'],
  ['afundorev','Afundo para trás','hc','j',1,'u',0,'Dê um passo para trás e desça até o joelho de trás quase tocar o chão. Tronco reto.'],
  ['bulgaro','Agachamento búlgaro','hc','jq',2,'u',0,'Pé de trás no banco. Desça na vertical, peso na perna da frente.'],
  ['passada','Passada andando','h','jt',2,'u',0,'Passos longos, tronco reto, joelho da frente sobre o pé.']
 ],
 gluteo:[
  ['hipthrust','Hip thrust com barra','g','',2,'c',0,'Costas no banco, barra no quadril com proteção. Suba até o tronco ficar reto e segure 1 s.'],
  ['hipthrusth','Hip thrust com halter','h','',1,'c',0,'Costas no banco, halter no quadril. Pausa de 1 s no alto.'],
  ['ponte1','Ponte de glúteo numa perna','c','',1,'u',1,'Uma perna esticada no ar. Suba com a força do glúteo da perna apoiada.'],
  ['pontechao','Ponte de glúteo','c','',0,'c',1,'Contraia 1 s no alto, sem arquear a lombar.']
 ],
 posterior:[
  ['flexora','Mesa flexora','g','',0,'i',0,'Puxe o rolo em direção ao glúteo e volte em 3 segundos.'],
  ['flexbola','Flexão de perna com toalha no chão','c','',1,'c',1,'Deitado, calcanhares numa toalha num piso liso. Suba o quadril e puxe os pés em direção ao glúteo.'],
  ['nordico','Nórdico (descida controlada)','c','',2,'c',1,'Joelhos no colchonete e pés presos. Desça o tronco devagar o máximo que conseguir e use as mãos para voltar.']
 ],
 coreA:[
  ['prancha','Prancha','c','',0,'t',1,'Antebraços no chão, cotovelos embaixo dos ombros, corpo em linha. Aperte abdômen e glúteo.'],
  ['deadbug','Dead bug','c','',0,'u',1,'Lombar colada no chão o tempo todo. Estique braço e perna opostos devagar.'],
  ['hollow','Canoa (hollow hold)','c','l',2,'t',1,'Lombar colada no chão, braços e pernas estendidos a um palmo do chão.'],
  ['rollout','Rollout com rodinha ou bola','c','lo',2,'c',1,'De joelhos, role para frente sem deixar a lombar cair.']
 ],
 coreR:[
  ['birddog','Perdigueiro (bird dog)','c','',0,'u',1,'Quatro apoios. Estique braço e perna opostos sem mexer o quadril.'],
  ['pallof','Pallof press','ge','',1,'u',0,'De lado para a polia ou elástico, braços esticados à frente sem deixar o tronco girar.'],
  ['pranchalat','Prancha lateral','c','o',1,'t',1,'Apoio no antebraço e na lateral do pé (ou do joelho). Quadril alto.'],
  ['lenhador','Lenhador na polia','g','l',2,'u',0,'Gire o tronco puxando a polia na diagonal, de cima para baixo.']
 ],
 panturrilha:[
  ['pantur','Panturrilha em pé','c','',0,'i',1,'Suba na ponta dos pés, segure 1 s e desça devagar.'],
  ['panth','Panturrilha em pé com halter','h','',1,'i',0,'Um halter na mão, a outra apoiada. Pausa de 1 s no alto.'],
  ['pantexc','Panturrilha excêntrica no degrau','c','',1,'u',1,'Suba com as duas pernas e desça em 3 s com uma só, calcanhar abaixo do degrau.']
 ],
 biceps:[
  ['rosca','Rosca alternada com halteres','h','',0,'i',0,'Cotovelos parados ao lado do corpo.'],
  ['roscaw','Rosca com barra W','g','',1,'i',0,'Sem jogar o tronco para trás.'],
  ['roscaelast','Rosca com elástico','e','',0,'i',0,'Pise no elástico e suba sem mexer os cotovelos.'],
  ['barrasup','Barra fixa com pegada supinada','b','o',2,'c',1,'Palmas viradas para você. Puxa mais bíceps.']
 ],
 triceps:[
  ['tricorda','Tríceps na polia com corda','g','',0,'i',0,'Cotovelos colados ao corpo, abra a corda no final.'],
  ['tricfr','Tríceps francês com halter','h','o',1,'i',0,'Sentado, cotovelos apontando para cima.'],
  ['tricelast','Tríceps com elástico','e','',0,'i',0,'Elástico preso no alto, cotovelos colados ao corpo.'],
  ['mergbanco','Mergulho no banco','c','op',1,'c',1,'Mãos no banco atrás do corpo, desça até o cotovelo a 90°.'],
  ['flexfech','Flexão com as mãos juntas','c','p',2,'c',1,'Mãos embaixo do peito, cotovelos raspando o corpo.']
 ],
 ombroL:[
  ['elevlat','Elevação lateral','h','',0,'i',0,'Leve. Suba só até a linha do ombro.'],
  ['elevlatel','Elevação lateral com elástico','e','',0,'i',0,'Pise no elástico e suba até a linha do ombro.'],
  ['ytw','Y-T-W deitado de bruços','c','',0,'i',1,'Faça as três letras com os braços, segurando 2 s em cada.']
 ],
 ombroP:[
  ['facepull','Face pull na polia','g','',0,'i',0,'Puxe na altura dos olhos abrindo os cotovelos. Ótimo para a postura.'],
  ['pullapart','Pull-apart com elástico','e','',0,'i',0,'Braços esticados à frente, abra o elástico até o peito.'],
  ['crucinv','Crucifixo invertido com halteres','h','',1,'i',0,'Tronco inclinado, abra os braços como asas.'],
  ['ytw2','Y-T-W deitado de bruços','c','',0,'i',1,'Faça as três letras com os braços, segurando 2 s em cada.']
 ],
 abdutor:[
  ['abdutora','Cadeira abdutora','g','',0,'i',0,'Abra com a força do glúteo e volte devagar.'],
  ['monster','Monster walk com mini band','e','',0,'u',0,'Mini band acima dos joelhos, semiagachado. Passos laterais sem deixar os joelhos caírem para dentro.'],
  ['abdlado','Abdução deitado de lado','c','',0,'u',1,'Suba a perna de cima sem girar o quadril para trás.']
 ],
 /* prevenção por esporte */
 rotext:[
  ['rotexte','Rotação externa de ombro com elástico','e','',0,'u',0,'Cotovelo colado ao corpo a 90°, gire o antebraço para fora. Protege o manguito de quem saca e arremessa.'],
  ['rotexth','Rotação externa deitado de lado com halter leve','h','',0,'u',0,'Halter bem leve (1 a 3 kg). Cotovelo apoiado no corpo, gire para cima.'],
  ['rotextc','Rotação externa sem peso','c','',0,'u',1,'Deitado de lado, cotovelo a 90° colado ao corpo. Gire para cima devagar.']
 ],
 pantexc:[['pantexc2','Panturrilha excêntrica no degrau','c','',0,'u',1,'Suba com as duas pernas e desça em 3 s com uma só. Protege o tendão de Aquiles.']],
 adutor:[['copenhagen','Prancha de Copenhagen (adutor)','c','',1,'t',1,'De lado, perna de cima apoiada num banco. Comece com o joelho apoiado; evolua para o pé.']],
 equil:[['equilibrio','Equilíbrio numa perna','c','',0,'t',1,'Olhe para um ponto fixo. Ficou fácil? Feche os olhos ou fique sobre uma almofada.']],
 lateral:[['monster2','Deslocamento lateral com mini band','ec','',0,'u',0,'Semiagachado, passos curtos para o lado sem deixar os joelhos caírem para dentro.']],
 punho:[['punho','Flexão e extensão de punho com halter leve','hc','',0,'i',0,'Antebraço apoiado na coxa. Fortalece o cotovelo contra a epicondilite (cotovelo de tenista).']],
 pescoco:[['pescoco','Isometria de pescoço com a mão','c','',0,'t',1,'Empurre a cabeça contra a mão para frente, trás e lados, 10 s cada, sem mexer.']],
 pegada:[['farmer','Caminhada do fazendeiro','h','',0,'t',0,'Um halter pesado em cada mão, ombros para trás. Pegada, core e postura.']],
 toracica:[['livro','Mobilidade torácica (livro aberto)','c','',0,'u',1,'Deitado de lado, joelhos dobrados. Abra o braço de cima acompanhando com o olhar.']],
 flexquad:[['flexquad','Alongamento do flexor do quadril','c','',0,'t',1,'Ajoelhado em afundo, empurre o quadril para frente com o glúteo contraído.']],
 escapula:[['pullapart2','Pull-apart com elástico','ec','',0,'i',0,'Abra o elástico até o peito juntando as escápulas.']]
};

/* modelos de sessão de força: lista de padrões; ":2" pede a segunda opção para variar */
const MODELOS={
 FA:{nome:'Força A',foco:'Corpo todo',p:['agachar','empurrarH','puxarH','quadril','ombroL','coreA']},
 FB:{nome:'Força B',foco:'Corpo todo, variação',p:['unilateral','puxarV','empurrarV','gluteo','posterior','coreR']},
 FC:{nome:'Força C',foco:'Corpo todo, posterior e braços',p:['quadril:2','empurrarH:2','puxarV:2','agachar:2','biceps','triceps','panturrilha']},
 SUP1:{nome:'Superior A',foco:'Peito, costas e ombros, mais pesado',p:['empurrarH','puxarV','empurrarV','puxarH','biceps','triceps']},
 INF1:{nome:'Inferior A',foco:'Coxas e glúteo',p:['agachar','posterior','unilateral','abdutor','panturrilha','coreA']},
 SUP2:{nome:'Superior B',foco:'Peito, costas e braços, mais volume',p:['empurrarH:2','puxarH:2','ombroL','ombroP','triceps:2','biceps:2']},
 INF2:{nome:'Inferior B',foco:'Posterior e glúteo',p:['quadril','gluteo','unilateral:2','posterior:2','panturrilha','coreR']}
};
const SPLITS={1:['FA'],2:['FA','FB'],3:['FA','FB','FC'],4:['SUP1','INF1','SUP2','INF2'],5:['SUP1','INF1','SUP2','INF2','FC']};

/* ---------- esportes ----------
   tipo: forca · endur (resistência) · quadra (raquete, bola) · luta · mente (corpo e mente) · aventura
   pre:  padrões de prevenção somados às sessões de força
   main(f, b, d, i): texto da parte principal na fase f, com d minutos, i = qual sessão do esporte na semana */
const T=(d)=>d+' min';
const ESP={
 musculacao:{nome:'Musculação',g:'Força',tipo:'forca',loc:'in'},
 calistenia:{nome:'Calistenia',g:'Força',tipo:'forca',loc:'ambos'},
 funcional:{nome:'Funcional ou cross',g:'Força',tipo:'forca',loc:'ambos'},
 corrida:{nome:'Corrida',g:'Resistência',tipo:'endur',loc:'out',rpe:6,pre:['pantexc','gluteo','equil'],
  aq:'Aquecimento: 5 min de caminhada rápida, depois skipping baixo e balanço de pernas',
  main:(f,b,d,i)=>{const ini=b.nivel<=1;
   if(i%2===1)return['Longão leve','Corrida contínua bem leve, '+T(d)+'. Dá para conversar o tempo todo.'];
   if(ini)return[['Corrida e caminhada','1 min trotando e 2 min andando, repetindo por '+T(d)],['Corrida e caminhada','2 min trotando e 1 min andando, repetindo por '+T(d)],['Corrida contínua','Corrida leve sem parar, '+T(d)]][f];
   return[['Corrida leve','Corrida contínua leve, '+T(d)+'. Dá para conversar.'],['Corrida com acelerações','Corrida leve com 6 × 1 min mais forte, '+T(d)+' no total'],['Intervalado','5 × 3 min forte com 2 min leve entre eles, '+T(d)+' no total']][f]},
  cuid:'Corrida: aumente o volume da semana no máximo 10% por vez. Dor que piora durante a corrida é sinal para parar.'},
 caminhada:{nome:'Caminhada',g:'Resistência',tipo:'endur',loc:'out',rpe:4,pre:['pantexc','equil'],
  aq:'Comece em ritmo tranquilo nos primeiros 5 min',
  main:(f,b,d)=>[['Caminhada rápida','Ritmo em que dá para falar, mas não cantar, '+T(d)],['Caminhada com subidas','Inclua ladeiras ou escadas, '+T(d)],['Caminhada com tiros','A cada 5 min, 1 min bem rápido, '+T(d)]][f]},
 ciclismo:{nome:'Ciclismo ou pedal',g:'Resistência',tipo:'endur',loc:'ambos',rpe:6,pre:['gluteo','toracica','flexquad','coreA'],
  aq:'Aquecimento: 10 min de giro leve, marcha leve',
  main:(f,b,d,i)=>i%2===1?['Pedal longo','Ritmo confortável (zona 2), '+T(Math.round(d*1.5/5)*5),Math.round(d*1.5/5)*5]:[['Pedal leve','Ritmo confortável, dá para conversar, '+T(d)],['Pedal com blocos','3 × 5 min mais forte com 5 min leve entre eles, '+T(d)+' no total'],['Pedal intervalado','5 × 4 min forte com 3 min leve, '+T(d)+' no total']][f],
  cuid:'Ciclismo: regule a altura do selim (joelho quase esticado embaixo). Dor no joelho na bike costuma ser selim baixo.'},
 natacao:{nome:'Natação',g:'Resistência',tipo:'endur',loc:'in',rpe:6,pre:['rotext','escapula','coreA'],
  aq:'Aquecimento: 200 m bem leves, alternando estilos',
  main:(f,b,d)=>[['Técnica','Séries de 25 m focando a respiração, com 30 s de pausa, '+T(d)],['Contínuo','Nado contínuo leve, parando só se precisar, '+T(d)],['Intervalado','8 × 100 m com 30 s de pausa, '+T(d)+' no total']][f],
  cuid:'Natação: ombro dolorido costuma ser técnica. Uma aula de ajuste vale ouro.'},
 remo:{nome:'Remo, stand up ou canoa',g:'Resistência',tipo:'endur',loc:'out',rpe:6,pre:['rotext','escapula','coreR'],
  aq:'Aquecimento: rotação de ombros e tronco, 5 min leves na água',
  main:(f,b,d)=>[['Remada leve','Ritmo contínuo e técnico, '+T(d)],['Remada com blocos','4 × 3 min mais forte, '+T(d)+' no total'],['Remada longa','Ritmo constante, '+T(d)]][f]},
 beach:{nome:'Beach tennis',g:'Raquete e quadra',tipo:'quadra',loc:'out',rpe:7,pre:['rotext','pantexc','lateral','punho'],
  aq:'Aquecimento na areia: 8 min de deslocamento lateral, rotação de ombro, saltitos leves e golpes sem bola',
  main:(f,b,d)=>[['Fundamentos e jogo leve','Treino de golpes e jogo leve, '+T(d)],['Jogo','Jogo ou aula, '+T(d)],['Jogo e saque','Jogo ou aula, '+T(d)+', mais 10 min só de saque e smash']][f],
  cuid:'Beach tennis: cotovelo e ombro sofrem com o smash. Aqueça o ombro sempre e use raquete adequada. Protetor solar e água a cada 20 min.'},
 tenis:{nome:'Tênis',g:'Raquete e quadra',tipo:'quadra',loc:'ambos',rpe:7,pre:['rotext','punho','lateral','pantexc'],
  aq:'Aquecimento: 8 min de deslocamento lateral, rotação de ombro e tronco, golpes curtos no mini tênis',
  main:(f,b,d)=>[['Fundamentos','Bate-bola e golpes de fundo, '+T(d)],['Jogo','Jogo ou aula, '+T(d)],['Jogo e saque','Jogo, '+T(d)+', mais 10 min de saque']][f],
  cuid:'Tênis: cotovelo de tenista se previne com antebraço forte e encordoamento não muito tenso.'},
 padel:{nome:'Padel',g:'Raquete e quadra',tipo:'quadra',loc:'in',rpe:7,pre:['rotext','punho','lateral','pantexc'],
  aq:'Aquecimento: 8 min de deslocamento lateral, rotação de ombro e voleios leves',
  main:(f,b,d)=>[['Fundamentos','Voleio, saída de parede e jogo leve, '+T(d)],['Jogo','Jogo ou aula, '+T(d)],['Jogo','Jogo, '+T(d)+', mais 10 min de bandeja e smash']][f],
  cuid:'Padel: as paradas bruscas pedem panturrilha e tendão de Aquiles fortes.'},
 futevolei:{nome:'Futevôlei',g:'Raquete e quadra',tipo:'quadra',loc:'out',rpe:7,pre:['adutor','pantexc','equil'],
  aq:'Aquecimento na areia: 8 min de trote, abertura de quadril, saltitos e toques de controle',
  main:(f,b,d)=>[['Fundamentos','Controle, passe e jogo leve, '+T(d)],['Jogo','Jogo, '+T(d)],['Jogo','Jogo, '+T(d)+', mais 10 min de ataque']][f],
  cuid:'Futevôlei: adutor e virilha são o ponto fraco. Aqueça bem o quadril.'},
 volei:{nome:'Vôlei ou vôlei de praia',g:'Raquete e quadra',tipo:'quadra',loc:'ambos',rpe:7,pre:['rotext','pantexc','equil'],
  aq:'Aquecimento: 8 min de trote, rotação de ombro, saltitos e manchete leve',
  main:(f,b,d)=>[['Fundamentos','Toque, manchete e jogo leve, '+T(d)],['Jogo','Jogo ou treino, '+T(d)],['Jogo','Jogo, '+T(d)+', mais 10 min de saque e ataque']][f],
  cuid:'Vôlei: aterrisse dos saltos com os joelhos alinhados com os pés, nunca caindo para dentro.'},
 futebol:{nome:'Futebol',g:'Raquete e quadra',tipo:'quadra',loc:'ambos',rpe:8,pre:['posterior','adutor','equil','pantexc'],
  aq:'Aquecimento estilo FIFA 11+: 8 min de trote, abertura de quadril, deslocamentos e acelerações curtas',
  main:(f,b,d)=>[['Pelada leve','Jogo em ritmo leve, '+T(d)],['Jogo','Jogo, '+T(d)],['Jogo','Jogo, '+T(d)]][f],
  cuid:'Futebol: o aquecimento FIFA 11+ antes do jogo reduz lesões em cerca de um terço. O nórdico protege o posterior da coxa.'},
 basquete:{nome:'Basquete',g:'Raquete e quadra',tipo:'quadra',loc:'in',rpe:8,pre:['equil','pantexc','lateral'],
  aq:'Aquecimento: 8 min de trote, deslocamentos, saltitos e arremessos curtos',
  main:(f,b,d)=>[['Fundamentos','Arremesso, drible e jogo leve, '+T(d)],['Jogo','Jogo, '+T(d)],['Jogo','Jogo, '+T(d)]][f],
  cuid:'Basquete: tornozelo é a lesão mais comum. Equilíbrio numa perna previne.'},
 jiu:{nome:'Jiu-jítsu',g:'Luta',tipo:'luta',loc:'in',rpe:8,pre:['pescoco','pegada','coreR'],
  aq:'Aquecimento: mobilidade de pescoço, ombro e quadril, fuga de quadril e rolamentos',
  main:(f,b,d)=>[['Aula','Aula técnica, rola leve no fim, '+T(d)],['Aula','Aula e rola, '+T(d)],['Aula','Aula e rola, '+T(d)]][f],
  cuid:'Luta: bata (desista) cedo nas finalizações. Pescoço e dedos fortes evitam lesão.'},
 muay:{nome:'Muay thai ou boxe',g:'Luta',tipo:'luta',loc:'in',rpe:8,pre:['rotext','pescoco','coreR'],
  aq:'Aquecimento: pular corda ou trote, rotação de ombro e quadril, sombra leve',
  main:(f,b,d)=>[['Aula','Aula técnica, '+T(d)],['Aula','Aula com rounds, '+T(d)],['Aula','Aula com rounds e sparring leve, '+T(d)]][f],
  cuid:'Luta em pé: use bandagem nas mãos e proteção bucal no sparring.'},
 pilates:{nome:'Pilates',g:'Corpo e mente',tipo:'mente',loc:'in',rpe:4,
  main:(f,b,d)=>['Aula de pilates','Aula, '+T(d)+'. Foco em respiração e centro do corpo.']},
 yoga:{nome:'Yoga',g:'Corpo e mente',tipo:'mente',loc:'ambos',rpe:3,
  main:(f,b,d)=>['Yoga','Prática, '+T(d)+'. Sem forçar o alongamento até a dor.']},
 danca:{nome:'Dança',g:'Corpo e mente',tipo:'mente',loc:'in',rpe:5,
  main:(f,b,d)=>['Aula de dança','Aula, '+T(d)]},
 trilha:{nome:'Trilha ou caminhada na natureza',g:'Aventura',tipo:'endur',loc:'out',rpe:5,pre:['equil','unilateral','pantexc'],
  aq:'Aquecimento: mobilidade de tornozelo e quadril',
  main:(f,b,d)=>[['Trilha leve','Trilha plana, '+T(d)],['Trilha com subida','Trilha com desnível, '+T(Math.round(d*1.3/5)*5),Math.round(d*1.3/5)*5],['Trilha longa','Trilha longa, '+T(Math.round(d*1.6/5)*5)+'. Leve água e lanche.',Math.round(d*1.6/5)*5]][f],
  cuid:'Trilha: descida cansa mais o joelho que a subida. Bastão ajuda.'},
 escalada:{nome:'Escalada',g:'Aventura',tipo:'aventura',loc:'ambos',rpe:7,pre:['rotext','escapula','empurrarH'],
  aq:'Aquecimento: rotação de ombro, dedos e punhos, vias bem fáceis',
  main:(f,b,d)=>[['Escalada técnica','Vias fáceis focando pés, '+T(d)],['Escalada','Sessão de vias ou boulder, '+T(d)],['Escalada','Sessão com projetos, '+T(d)]][f],
  cuid:'Escalada: dedos e ombro precisam de descanso. Não escale forte dois dias seguidos.'},
 surf:{nome:'Surf',g:'Aventura',tipo:'aventura',loc:'out',rpe:6,pre:['rotext','escapula','toracica','equil'],
  aq:'Aquecimento na areia: rotação de ombro, agachamentos e simulação de remada',
  main:(f,b,d)=>[['Surf','Sessão, '+T(d)],['Surf','Sessão, '+T(d)],['Surf','Sessão, '+T(d)]][f],
  cuid:'Surf: protetor solar e hidratação. Remada forte depende de ombro e costas.'},
 skate:{nome:'Skate ou patins',g:'Aventura',tipo:'aventura',loc:'out',rpe:6,pre:['equil','unilateral'],
  aq:'Aquecimento: tornozelo, joelho e quadril, remadas leves',
  main:(f,b,d)=>[['Sessão','Sessão, '+T(d)],['Sessão','Sessão, '+T(d)],['Sessão','Sessão, '+T(d)]][f],
  cuid:'Skate: capacete e proteção de punho.'}
};
const ESP_GRUPOS=['Força','Resistência','Raquete e quadra','Luta','Corpo e mente','Aventura'];

const OBJETIVOS=[
 ['saude','Saúde e disposição'],['emagrecer','Emagrecer'],['massa','Ganhar massa muscular'],['performance','Render mais no meu esporte'],['voltar','Voltar a treinar sem me machucar'],['mente','Aliviar estresse e dormir melhor'],['postura','Postura e menos dor']
];
const NIVEIS=[
 ['0','Parado há bastante tempo','Mais de 6 meses sem treinar'],['1','Começando','Treino há poucos meses ou às vezes'],['2','Ativo','Treino com regularidade há mais de 6 meses'],['3','Competitivo','Treino para competir ou tenho meta de desempenho']
];

/* ---------- hábitos ---------- */
const HABITOS={
 creatina:{nome:'Creatina',hora:'08:00',txt:'3 a 5 g por dia, todo dia, inclusive no descanso. O horário não importa: tome junto de uma refeição para não esquecer. O efeito aparece depois de 3 a 4 semanas de uso contínuo.'},
 agua:{nome:'Água',txt:'Cerca de 35 ml por kg de peso por dia, mais 500 ml por hora de treino no calor.'},
 proteina:{nome:'Proteína',txt:'Cerca de 1,6 g por kg de peso por dia, dividida nas refeições. Comida resolve; whey é só praticidade.'},
 sono:{nome:'Sono',hora:'23:00',txt:'De 7 a 9 horas. É no sono que o músculo se recupera. Desligue telas 30 min antes de deitar.'},
 mobilidade:{nome:'Mobilidade',txt:'10 min de mobilidade de quadril, coluna e ombro. Pode ser de manhã ou antes de dormir.'},
 passos:{nome:'Passos',txt:'Uns 7.000 a 8.000 passos por dia. Fora do treino, é o que mais gasta energia.'},
 alongar:{nome:'Alongar depois do treino',txt:'5 min alongando o que mais trabalhou.'}
};

/* ---------- gerador ---------- */
const ORDEM_EQ='gbhec';
function eqFlags(b){let s=(b.equip||[]).map(e=>EQ_FLAGS[e]||'').join('')+'c';if((b.esportes||[]).includes('calistenia')&&!(b.esportes||[]).includes('musculacao'))s=s.replace(/[gh]/g,'');return s}
function limFlags(b){return LIMITES.filter(l=>(b.saude||[]).includes(l[0])).map(l=>l[2]).join('')}
function escolher(pad,b,f,variante,usados){
 const eq=eqFlags(b),lim=limFlags(b),teto=f+(+b.nivel>=2?1:0);
 const ok=(PADROES[pad]||[]).filter(o=>[...o[2]].some(x=>eq.includes(x))&&![...o[3]].some(x=>lim.includes(x))&&!usados.has(o[0])&&o[4]<=teto+1);
 if(!ok.length)return null;
 const rank=o=>{const eqp=Math.min(...[...o[2]].filter(x=>eq.includes(x)).map(x=>ORDEM_EQ.indexOf(x)));return o[4]<=teto?o[4]*10-eqp:-100*(o[4]-teto)-eqp};
 const ord=ok.slice().sort((a,c)=>rank(c)-rank(a));
 return ord[Math.min(variante,ord.length-1)];
}
const REPS_ESP={barrafixa:['3–5','4–6','5–8'],barrasup:['3–5','4–6','5–8'],barraneg:['3–5','4–6','5–6'],nordico:['3–5','4–6','5–8'],pistolbanco:['5 cada lado','6 cada lado','8 cada lado'],flexpes:['8–10','8–12','10–12'],rollout:['6–8','8–10','10–12']};
const REPS={c:['12–15','10–12','8–10'],i:['15','12–15','12'],t:['30 s','40 s','45 s'],u:['10 cada lado','10–12 cada lado','8–10 cada lado']};
const DESC={c:[60,75,90],i:[45,45,60],t:[30,30,45],u:[45,60,60]};
function itemForca(o,f,principal,b){
 const[id,nome,,, ,tipo,semC,dica]=o;let n=nome,d=dica;
 if((b.saude||[]).includes('joelho')&&['legpress','goblet90','sentarlev','stepup'].includes(id)){n+=', até o joelho a 90°';d+=' Com o joelho sensível, não passe de 90° e não pule.'}
 const s=principal&&(f>0||+b.nivel>=2)?4:3;
 return[id,n,s,(REPS_ESP[id]||REPS[tipo])[f],DESC[tipo][f]+(principal&&f>0?15:0),d,semC];
}
function maxEx(dur){return dur<=20?4:dur<=30?5:dur<=45?6:dur<=60?7:8}
function sessaoForca(mod,b,f,pre,extraCardio){
 const usados=new Set(),its=[];
 const lim=maxEx(+b.dur||45)-(pre.length?1:0);
 for(const raw of MODELOS[mod].p){if(its.length>=lim)break;const[pad,v]=raw.split(':');const o=escolher(pad,b,f,v?1:0,usados);if(!o)continue;usados.add(o[0]);its.push(itemForca(o,f,its.length===0,b))}
 for(const pad of pre){const o=escolher(pad,b,f,0,usados);if(o){usados.add(o[0]);its.push(itemForca(o,0,false,b))}}
 if(extraCardio)its.push(['cardiofim','Cardio no fim',0,['10 min','12 min','15 min'][f],0,'Bike, esteira inclinada, elíptico ou corda. Ritmo em que dá para falar frases curtas.',1]);
 return its;
}
function sessaoFuncional(b,f,v){
 const usados=new Set(),its=[],pads=v?['unilateral','puxarV','empurrarV','gluteo','coreR','agachar']:['agachar','empurrarH','puxarH','quadril','coreA','unilateral'];
 for(const p of pads){const o=escolher(p,b,f,v?1:0,usados);if(!o)continue;usados.add(o[0]);const[id,nome,,,,,semC,dica]=o;its.push([id,nome,[3,4,5][f],['40 s de trabalho, 20 s de pausa','40 s / 20 s','45 s / 15 s'][f],20,dica+' Circuito: faça um exercício atrás do outro e descanse 1 min no fim da rodada.',semC])}
 return its;
}
function sessaoEsporte(k,b,f,i){
 const e=ESP[k],dur=+b.dur||60,its=[];
 const base=e.tipo==='endur'?Math.round(dur*[0.7,0.85,1][f]/5)*5:dur-(e.aq?15:5);
 const d=Math.max(15,base);
 if(e.aq)its.push(['aq_'+k,'Aquecimento',0,'8 min',0,e.aq,1]);
 const[mn,mt,dm]=e.main(f,b,d,i);
 its.push(['main_'+k,mn,0,T(dm||d),0,mt,1]);
 its.push(['volta','Volta à calma e alongamento',0,'5 min',0,'Respiração calma e alongamento do que mais trabalhou. Segure cada posição 20 a 30 s.',1]);
 return its;
}
function nomeCurto(t){return t}
const DOW=[1,2,3,4,5,6,0];
const DLETRA={0:'D',1:'S',2:'T',3:'Q',4:'Q',5:'S',6:'S'};

/* gera o plano de uma pessoa a partir do briefing. Retorna o mesmo formato das fichas feitas à mão. */
function gerarPlano(b,nome){
 b=b||{};const esps=(b.esportes||[]).filter(k=>ESP[k]);const dias=DOW.filter(d=>(b.dias||[]).includes(d));const N=dias.length;
 const forca=esps.filter(k=>ESP[k].tipo==='forca'),outros=esps.filter(k=>ESP[k].tipo!=='forca');
 const principal=b.principal&&outros.includes(b.principal)?b.principal:outros[0];
 if(principal){outros.splice(outros.indexOf(principal),1);outros.unshift(principal)}
 let s;
 if(!outros.length)s=Math.min(N,5);
 else if(!forca.length)s=N>=4?2:N>=2?1:0;
 else s=Math.max(N<=2?1:2,Math.min(3,N-outros.length));
 s=Math.min(s,N);
 const sp=N-s;
 /* sessões de esporte: principal recebe as sobras */
 const espSess=[];for(let i=0;i<sp;i++)espSess.push(outros.length?(i<outros.length?outros[i]:principal):null);
 /* prevenção: junta os padrões de todos os esportes */
 const preAll=[...new Set(outros.flatMap(k=>ESP[k].pre||[]))];
 const semEndur=!esps.some(k=>ESP[k].tipo==='endur');
 const querCardio=semEndur&&(b.objetivos||[]).some(o=>['emagrecer','saude'].includes(o))||(b.saude||[]).includes('diabetes')&&semEndur;
 const split=(SPLITS[Math.min(Math.max(s,0),5)]||[]).slice();
 const funcional=forca.includes('funcional');
 const treinos={},seq=[];
 split.forEach((mod,i)=>{
  const key=String.fromCharCode(65+i);
  const pre=preAll.length?[preAll[(i*2)%preAll.length],preAll[(i*2+1)%preAll.length]].filter((x,j,a)=>a.indexOf(x)===j).slice(0,s>=4?1:2):[];
  const isFunc=funcional&&(forca.length===1||i===split.length-1);
  const tituloEsp=forca.includes('calistenia')&&!forca.includes('musculacao')?'Calistenia':isFunc?'Funcional':'Treino';
  treinos[key]={nome:tituloEsp+' '+key,foco:isFunc?'Circuito para o corpo todo':MODELOS[mod].foco+(pre.length&&outros.length?' + prevenção para '+ESP[outros[0]].nome.toLowerCase():''),
   tipo:'forca',fases:[0,1,2].map(f=>isFunc?sessaoFuncional(b,f,i%2):sessaoForca(mod,b,f,pre,querCardio))};
  seq.push(key);
 });
 const sobra=N-s-espSess.filter(Boolean).length;
 for(let i=0;i<sobra;i++){const key='ativo'+(i?i+1:'');treinos[key]={nome:'Ativo leve',foco:'Cardio leve e mobilidade, para recuperar',tipo:'esporte',esporte:'caminhada',
  fases:[0,1,2].map(()=>[['ativo_cardio','Cardio leve',0,'25 min',0,'Caminhada, bike ou elíptico em ritmo de conversa. É recuperação, não treino forte.',1],['ativo_mob','Mobilidade',0,'10 min',0,'Quadril, coluna e ombros, sem pressa.',1]])};seq.push(key)}
 const cont={};
 espSess.forEach(k=>{if(!k)return;const i=cont[k]=(cont[k]??-1)+1;const key=i?k+(i+1):k;
  treinos[key]={nome:ESP[k].nome+(i?' '+(i+1):''),foco:ESP[k].tipo==='mente'?'Aula':'Aquecimento, '+ESP[k].nome.toLowerCase()+' e volta à calma',tipo:'esporte',esporte:k,
   fases:[0,1,2].map(f=>sessaoEsporte(k,b,f,i))};seq.push(key)});
 /* distribui nos dias: força intercalada com esporte; esporte ao ar livre prefere fim de semana */
 const fk=seq.filter(k=>treinos[k].tipo==='forca'),ek=seq.filter(k=>treinos[k].tipo==='esporte');
 const semana={0:null,1:null,2:null,3:null,4:null,5:null,6:null};
 const fds=dias.filter(d=>d===0||d===6),uteis=dias.filter(d=>d>0&&d<6);
 const ekOut=ek.filter(k=>ESP[treinos[k].esporte].loc!=='in'),ekIn=ek.filter(k=>ESP[treinos[k].esporte].loc==='in');
 const livres=new Set(dias);
 ekOut.sort((x,y)=>(/\d$/.test(y)&&ESP[treinos[y].esporte].tipo==='endur')-(/\d$/.test(x)&&ESP[treinos[x].esporte].tipo==='endur'));
 for(const d of fds){const k=ekOut.shift()||null;if(k){semana[d]=k;livres.delete(d)}}
 const resto=[...ekOut,...ekIn];
 const ordem=DOW.filter(d=>livres.has(d));
 /* intercala: F E F E ... começando por força */
 const filas=[fk.slice(),resto.slice()];let turno=0;
 for(const d of ordem){let k=filas[turno].shift();if(!k){turno=1-turno;k=filas[turno].shift()}semana[d]=k||null;turno=1-turno}
 for(const d of DOW)if(semana[d]===undefined)semana[d]=null;
 /* cuidados */
 const cuid=[];
 const cond=b.saude||[];
 if(cond.some(c=>['cardiaca','gestante','hipertensao'].includes(c))||+b.idade>=60)cuid.push('Antes de começar, passe no médico e leve este plano. Com liberação, siga sem medo.');
 if(cond.includes('joelho'))cuid.push('Joelho: agachamentos e leg press só até 90°, sem saltos nem giros com o pé preso no chão. Posterior de coxa e glúteo médio fortes protegem o joelho.');
 if(cond.includes('ombro'))cuid.push('Ombro: nada de exercício acima da cabeça com carga até liberar. Rotação externa e face pull entram como remédio.');
 if(cond.includes('lombar'))cuid.push('Lombar: troque terra e remada curvada por ponte, hip thrust e remada apoiada. Abdômen firme em todo exercício.');
 if(cond.includes('tornozelo'))cuid.push('Tornozelo: equilíbrio numa perna todo dia, 1 min de cada lado. Tênis firme nos esportes.');
 if(cond.includes('quadril'))cuid.push('Quadril: evite amplitude que dói. Glúteo médio forte alivia o quadril.');
 if(cond.includes('punho'))cuid.push('Punho e cotovelo: flexões com punho neutro (halteres no chão) e pegada neutra nas puxadas.');
 if(cond.includes('diabetes'))cuid.push('Diabetes: meça a glicemia antes do treino. Abaixo de 100 mg/dL, coma um carboidrato antes. Acima de 250, só algo leve. Tenha um doce à mão.');
 if(cond.includes('hipertensao'))cuid.push('Pressão alta: não prenda a respiração no esforço. Solte o ar na subida e mantenha 2 ou 3 repetições sobrando.');
 if(cond.includes('asma'))cuid.push('Asma: aquecimento mais longo (10 min) e a bombinha por perto.');
 if(cond.includes('gestante'))cuid.push('Gestação e pós-parto: sem impacto e sem deitar de barriga para cima depois do 1º trimestre. No pós-parto, assoalho pélvico antes de correr.');
 if(cond.includes('sobrepeso'))cuid.push('Comece pelos exercícios sem impacto (bike, caminhada, água). O joelho agradece.');
 for(const k of esps)if(ESP[k].cuid)cuid.push(ESP[k].cuid);
 cuid.push('Dor no peito, falta de ar fora do normal ou tontura: pare na hora e procure um médico.');
 cuid.push('Na primeira vez em cada exercício, peça para um profissional olhar a execução.');
 /* porquê */
 const partes=[];
 if(s)partes.push(s+(s===1?' dia de força':' dias de força'));
 for(const k of [...new Set(espSess.filter(Boolean))]){const n=espSess.filter(x=>x===k).length;partes.push(n+'× '+ESP[k].nome.toLowerCase())}
 let why=N?`${N} ${N===1?'dia':'dias'} por semana: ${partes.join(', ')}.`:'Escolha os dias no briefing para montar a semana.';
 const comPre=outros.filter(k=>ESP[k].pre);
 if(outros.length&&s)why+=' A força entra mesmo para quem pratica esporte: é o que mais previne lesão e faz render mais.'+(comPre.length&&!(funcional&&forca.length===1)?' Cada sessão de força traz exercícios de prevenção para '+comPre.map(k=>ESP[k].nome.toLowerCase()).join(' e ')+'.':'');
 if(s>=4)why+=' Com 4 ou mais dias de força, a divisão é superior e inferior, cada músculo duas vezes por semana.';
 else if(s>=2)why+=' Com 2 ou 3 dias de força, cada treino trabalha o corpo todo.';
 if(querCardio&&!(funcional&&forca.length===1))why+=' Como não há esporte de resistência, cada treino termina com 10 a 15 min de cardio.';
 if(sobra)why+=' '+(sobra===1?'O dia que sobra é':'Os dias que sobram são')+' de cardio leve e mobilidade, para recuperar.';
 if(N>=6)why+=' Seis dias ou mais é muito para começar: se o corpo pedir, troque um dia por caminhada leve.';
 const glic=cond.includes('diabetes');
 return{nome:nome||'Perfil',meta:N,semana,why,treinos,cuidados:cuid,glic,gerado:true};
}

/* soma ao plano feito à mão os esportes e hábitos do briefing (para quem já tem ficha própria) */
function mesclarPlano(base,b){
 const esps=(b.esportes||[]).filter(k=>ESP[k]&&ESP[k].tipo!=='forca'&&!(base.semana&&Object.values(base.semana).includes(k)));
 if(!esps.length)return base;
 const p={...base,semana:{...base.semana},treinos:{...base.treinos},cuidados:[...base.cuidados]};
 const livres=DOW.filter(d=>(b.dias||[]).includes(d)&&(p.semana[d]==null||p.semana[d]==='livre'));
 const fds=livres.filter(d=>d===0||d===6),resto=livres.filter(d=>d>0&&d<6);
 const ordem=[...fds,...resto];
 esps.forEach((k,i)=>{if(!ordem.length)return;const d=ordem.shift();
  p.treinos[k]={nome:ESP[k].nome,foco:ESP[k].tipo==='mente'?'Aula':'Aquecimento, '+ESP[k].nome.toLowerCase()+' e volta à calma',tipo:'esporte',esporte:k,fases:[0,1,2].map(f=>sessaoEsporte(k,b,f,0))};
  p.semana[d]=k;if(ESP[k].cuid)p.cuidados.push(ESP[k].cuid)});
 return p;
}
