// Guia: o que vale para qualquer raid. Nada aqui vem de um log; os números de cada raid ficam em raids/AAAA-MM-DD.json.

// ---------- Bosses: [id, raid, nome, faça, evite, quando usar cooldowns, âncora, fases, duração de exemplo, máximo]
const P='Plano padrão: um uso no pull, se a luta for longa, e tudo no Execute.';
// a: ancora dos cooldowns (fim | 30 | janela)
const B=[
['bandalar','Hyjal Summit','Bandalar',['Mate os Treants assim que aparecerem','Se Heaven’s Wrath marcar você, saia do grupo'],['Bater com pouca vida: Thorns devolve dano a cada golpe seu','Ficar na frente dele: Wild Slash é em cone'],P+' Aproveite para acertar os Treants junto com o boss.'],
['decay','Hyjal Summit','Ancient of Decay',['Saia de perto do cogumelo antes dos 5 s da explosão'],['Continuar batendo com um cogumelo prestes a explodir ao lado'],P],
['battalion','Hyjal Summit','Time-Lost Battalion',['Troque de alvo quando subir o escudo','Fique a 10 m dos outros no Chaotic Attack','Leve o fogo do Chaos Brand para fora do grupo'],['Ficar na frente do Basaltus: Boulder Toss pode matar em um golpe'],'Os três comandantes se revezam. Nunca gaste em alvo com escudo ou que está prestes a sair.'],
['sylvestris','Hyjal Summit','Sylvestris Dusksong',['Troque para quem estiver sem Elune’s Grace','Fique espalhado para Storm Leap e Ricochet'],['Bater em quem tem Elune’s Grace: toma 99% menos dano','Ficar dentro da Rain of Arrows'],'Só no alvo sem Elune’s Grace. Se ela estiver ativa na hora marcada, espere.'],
['gloomlurker','Hyjal Summit','Old Gloomlurker',['Troque na hora para cada Mist-Forgotten Horror e mate rápido'],['Ficar no boss enquanto um Horror está vivo'],P],
['gharalis','Hyjal Summit','Gharalis the Abyssal',['Derrube o crocodilo e bata na Kathris, que aparece por cerca de 30 s e volta para o corpo dele','Afaste-se dos outros com Reeking Miasma','Na segunda fase do crocodilo ele toma 20% mais dano: junte com o Execute dele'],['Pisar na Boiling Water','Guardar cooldowns para o final: a luta acaba com a Kathris em 40%, sem Execute nela'],'Em kills de até cerca de 3 min, 4 de 5 tops gastaram o Death Wish quando a Kathris apareceu.','janela'],
['kathris','Hyjal Summit','Kathris the Haunted',['Mate cada Fragmented Soul antes que chegue nela','Interrompa todo Shriek','Em 30%, 20% e 10%, saia do centro ou bata do alcance máximo'],['Ficar perto de quem tem Soul Rip quando acabar','Ficar no centro nos pulos: você toma fear'],'Use depois de um pulo, nunca durante.'],
['anara','Hyjal Summit','Anara Chillwind',['Fique a 3 m dos outros e saia da marca do Starfall','Corra contra a Singularity'],['Tocar em um Umbral Void','Ficar no Gravity Well'],'Evite gastar durante o Astral Bulwark, por volta do primeiro minuto: ele absorve dano físico. Guarde Recklessness e poção para o Execute.'],
['minderel','Hyjal Summit','Elder Minderel',['Mate as Huntresses e os soldados','Saia do Lunar Rage durante os 5 s de cast'],['Gastar por causa do Crystallize: o bônus é só para dano de fogo'],P],
['stillwind','Hyjal Summit','Tracker Stillwind',['Saia das armadilhas de gelo em até 3 s'],['Ficar na frente dele: Multi-Shot é em cone'],P],
['council','Hyjal Summit','Council of Thorns',['Bata no alvo marcado: os quatro dividem a mesma vida e morrem juntos','Entre no revezamento para interromper Tranquility, da Mave: 1,5 s de cast, a cada 20 s','Troque quando subir Barkskin: 75% menos dano por 30 s','Dê cleave nos Treants depois que o tank pegar aggro'],['Ficar perto do Baelin sem tank nele: um Maul mata em um golpe','Ficar no Hurricane: 30 s de dano e lentidão'],'Dois tops guardaram Death Wish, Recklessness e Mighty Rage para o Execute. Em luta acima de 4 min, um deles usou também um Death Wish em 0:24.'],
['nythus','Hyjal Summit','Nythus the Dreambound',['Troque na hora para os Crushing Brambles, a cada 51 s: quem fica preso morre em 25 s','Volte ao lugar depois do empurrão do Unstable Dream','Use Intimidating Shout em um Bramble que está quase terminando o cast'],['Ficar na frente dele: Breath of Decay','Ficar com o grupo a menos de 12 m de quem toma o Emerald Lightning'],'Guarde tudo para o Dreamless Waking, por volta de 1:26: ele fica 10 s atordoado e toma o dobro de dano. A luta acaba com ele em cerca de 10%.','stun'],
['wildking','Hyjal Summit','The Wild King',['Aranha: junte com o grupo atrás dele e quebre as teias com dano em área','Lagarto e Wild Form: fique do outro lado do boss, a mais de 10 m do tank','A partir de 65%, bata nos Wild Spirits que passarem pelo boss','Se um Spirit seguir você, leve-o até o boss e continue andando'],['Ficar nas poças verdes: cada tick cura o boss','Encostar nos outros com um Spirit atrás de você: ele explode em 10 m'],'A luta se decide na Wild Form, de 45% até o fim. O último Death Wish, a poção e o Recklessness caem nela. Berserker Rage quebra o fear da abertura.','',[65,45],263],
['chillhowl','Barrow Deeps','Chillhowl',['Fique a mais de 5 m dos outros','Ande contra a puxada do Frigid Squall'],['Ficar onde a Snowball vai cair'],P],
['amethrax','Barrow Deeps','Amethrax',['Fique atrás dele, para o lado do meio da sala','Pare de bater por 2 s depois de cada Crystal Breaker, até um tank pegar a aggro'],['Ficar na frente: Crystal Breaker','Ficar perto da ametista grande'],'Use nos primeiros 30 s de cada ciclo de um minuto, quando não há Crystal Breaker.','ciclo'],
['tangleclaw','Barrow Deeps','Elder Tangleclaw',['Largue o boss quando os totens nascerem: fogo primeiro, terra por último, água e vento no meio'],['Dar cleave nos Raging Rumblers do totem de terra'],'Guarde tudo para 30%, quando os quatro totens voltam juntos.','30'],
['khalith','Barrow Deeps','Khalith e Arrax',['Bata nas duas e mate juntas','Se for perseguido, corra em volta da Arrax'],['Matar uma muito antes: a outra entra em enrage','Pisar nas teias brancas: 30% mais lento'],'Use com as duas coladas, para acertar ambas. No Arms, combine com Sweeping Strikes.'],
['well','Barrow Deeps','Well of Sorrow',['Mantenha sempre alguém no melee','Com Power Overwhelming, espalhe em volta do boss'],['Limpar o Power Overwhelming sem os healers pedirem','Passar de 4 min: enrage'],'A partir de cerca de 30%, gaste tudo.','30',null,210,240],
['dellynar','Barrow Deeps','Del’lynar Songwood',['Absorva só os orbs do seu grupo: fique na linha entre ele e o tank, 5 m à frente dele','Quando ele alinhar as imagens na parede, corra para a parede oposta em até 10 s'],['Absorver um segundo orb com Arcane Vulnerability: mata','Bater nas imagens: elas não tomam dano'],'Gaste tudo antes de 10%: ali ele encerra a luta com Time Stop.','',null,170],
['ravus','Barrow Deeps','Ravus e Darlissa',['Bata no que estiver mais perto: os dois dividem a vida','Quando alguém for encantado perto de você, vire nele, use Hamstring e pare quando ele se soltar'],['Ficar a menos de 30 m do boss se você for a isca','Marcado por Out With a Bang: vá para a parede, longe dos outros'],P,'',null,148],
['sonya','Barrow Deeps','Sonya Darkhallow',['Fique colado nas pernas dela: ela pula em quem está longe','Em 75%, 50% e 25% ela some por 22 s: junte na parede de fora e corra 15 m com o grupo a cada pulo','Mate o Avatar em até um minuto'],['Bater nela com o Avatar vivo: toma 99% menos dano','Pisar nas armadilhas da escuridão'],'Segure tudo de 50% até o Avatar aparecer, no fim da terceira escuridão. Quando ele morrer, ela fica 10 s atordoada.','avatar',[75,50,25],289],
['onyxia','Onyxia’s Lair','Onyxia',['No chão, fique entre as patas da frente e as de trás','No ar, espalhe 8 a 10 m e mate os whelps quando o tank tiver aggro','Use Berserker Rage contra o fear da última fase'],['Ficar no caminho do Deep Breath','Bater logo após ela pousar, antes de o tank recuperar a aggro'],'Death Wish e Recklessness também dão imunidade a fear na última fase. O plano evita gastar enquanto ela está no ar.','ar']
].map(([id,raid,name,d,n,cd,a,m,t,max])=>({id,raid,name,d,n,cd,a:a||'fim',m,t:t||240,max:max||600}));

// ---------- Skills dos bosses
// skills por boss: [nome, efeito, resposta do warrior, tipo]  i=interromper f=fear s=sair a=alvo b=burst n=nada a fazer d=defensivo
const SK={
bandalar:[['Wild Slash','Golpe em cone à frente, a cada 20 s','Fique sempre atrás dele','s'],['Heaven’s Wrath','Marca 3 jogadores, que explodem em 5 s num raio de 10 m','Marcado: afaste-se 10 m e volte com Intercept','s'],['Entangling Roots','Prende por 9 s','Avise o healer se também estiver com Heaven’s Wrath','n'],['Force of Nature','Ondas de Treants','Whirlwind e Cleave assim que o tank juntar','a'],['Thorns Aura','Devolve dano a cada golpe seu','Com pouca vida, pare de bater por alguns segundos','d']],
decay:[['Rotting Breath','Cone à frente; corta 25% da cura recebida','Fique atrás','s'],['Spore Explosion','Cogumelo que explode após 5 s de cast','Afaste-se do cogumelo e volte','s'],['Putrefaction','Nascem cogumelos embaixo dos jogadores','Ande com o boss, sem parar de bater','s'],['Mycosis','Doença que deixa uma poça ao ser removida','Saia do melee antes do dispel','s']],
battalion:[['Chaotic Attack','Tiros em jogadores aleatórios, com área de 8 m','Fique a 10 m dos outros','s'],['Chaos Brand','Queima você e deixa fogo no chão','Leve o fogo para fora do grupo','s'],['Boulder Toss','Pedra na direção em que Basaltus olha','Saia da frente dele na hora','s'],['Curse of the Mountain','Prende por 10 s','Peça decurse a mago ou druida','n'],['Arcane Bloom','Arremessa quem está com o debuff','Afaste-se antes do dispel e volte com Intercept','s'],['Prismatic Aegis','Escudo que absorve dano na Astraea','Troque para outro alvo e guarde os cooldowns','a']],
sylvestris:[['Elune’s Grace','Ela toma 99% menos dano','Vá para o Stormwraith','a'],['Rain of Arrows','Dano contínuo no chão','Saia da área','s'],['Ricochet','Salta entre jogadores','Não fique colado em outro melee','s'],['Everlasting Bond','Ela e o Stormwraith dividem a vida','Juntos: Cleave e Whirlwind acertam os dois','a']],
gloomlurker:[['Beseech the Mists','Chama um Horror perto de 0:30 e depois a cada 44 s','Intercept no Horror e mate rápido','a'],['Writhing Agony','O Horror canaliza dano na raid até morrer','Horror é sempre prioridade','a'],['Renewing Fog','O boss perto do Horror cura 10% da vida dele por segundo','Mate o Horror longe do boss','a'],['Mournful Blow','Empurra o tank e zera a aggro, a cada 35 s','Pare de bater por 2 s, até o tank retomar','d'],['Gruesome Wail','Dano físico em 30 m, a cada 18 s','Não dá para evitar; cuide da vida','n']],
gharalis:[['Rotting Spit','Poças de ácido','Saia da poça','s'],['Reeking Miasma','Debuff que não tem dispel','Entre na água, limpe e volte com Intercept','s'],['Boiling Scream','Dano na raid e sangramento','Não dá para evitar','n'],['Unstable Possession','O boss toma 20% mais dano e causa 5% a mais','Junte com Execute','b'],['Fase da Kathris','Ela fica exposta por cerca de 30 s','Intercept nela e bata sem parar: ela não tem skills nessa fase','b']],
kathris:[['Shriek','2 s de cast: dano na raid e 6 s de silence','Pummel, no seu turno do revezamento','i'],['Aura of Fear','Fear de 3 s em volta dela','Saia do centro. Berserker Rage cobre 10 s','f'],['Soul Tether','Puxa as almas por 30 s; cada uma que chega fortalece ela','Whirlwind e Cleave nas almas, perto da parede','a'],['Soul Rip','Debuff de 5 s; deixa uma alma onde você estava','Fique longe dos outros marcados','s'],['Tortured Mind','Maldição de 12 s que pode controlar você','Peça decurse na hora','n']],
anara:[['Starfall','Área após 2,5 s de cast, a cada 20 s','Dê um passo junto com a raid','s'],['Lunar Mark e Umbral Mark','Marca 3 jogadores; o Umbral deixa um vazio que mata','Vá até a parede antes do dispel','s'],['Astral Bulwark','Absorve dano físico por um minuto','Não gaste cooldowns nela durante o escudo','d'],['Lunar Cascade','Três empurrões','Volte com Intercept','s'],['Singularity','Puxa por 15 s e mata quem cair','Corra no começo do cast','s']],
minderel:[['Lunar Rage','Huntress canaliza dano em volta dela','Troque para a outra Huntress','a'],['Cyclone','Vai e volta: stun de 6 s e 75% menos cura','Desvie nas duas passagens','s'],['Enfeeble','Maldição: após 10 s, você causa 25% menos dano','Peça decurse antes de usar cooldowns','n'],['Crystallize','O boss fica 10 s congelado e atordoado','Continue batendo; o bônus é só para fogo','a']],
stillwind:[['Multi-Shot','Cone à frente por 4 s','Fique atrás ou do lado','s'],['Freezing Arrow','Armadilha que prende','Saia em até 3 s','s'],['Howling Wind','Empurra a raid; cair da arena mata','Fique no centro e ande contra o vento','s'],['Pierce Armor','Tira 75% da armadura do tank','É troca de tank; segure um segundo na troca','n']],
council:[['Tranquility','Mave: 1,5 s de cast perto de 0:20, depois a cada 21 s','Pummel no seu turno. Avise quando estiver em cooldown','i'],['Barkskin','75% menos dano por 30 s','Troque de druida','a'],['Berserk e Maul','Baelin bate muito mais forte','Fique atrás dele. Se o tank cair, saia ou use Shield Wall','d'],['Hurricane','30 s de dano e lentidão','Saia na hora','s'],['Force of Nature','Ondas de Treants','Whirlwind e Cleave depois da aggro do tank','a'],['Mass Insect Swarm','Veneno que reduz seu hit','Peça cleanse','n']],
nythus:[['Crushing Brambles','Prende 5 jogadores a cada 51 s; mata em 25 s','Troque na hora. Intimidating Shout para um que esteja no fim do cast','a'],['Breath of Decay','Cone à frente','Nunca fique na frente','s'],['Emerald Lightning','Salta entre jogadores a menos de 12 m','Não atravesse grupos durante o cast','s'],['Unstable Dream','Empurra e, por 30 s, todos tomam 15% mais dano','Volte ao lugar e guarde Rage','d'],['Dreamless Waking','10 s atordoado, com dano dobrado','Death Wish, poção e Recklessness','b']],
wildking:[['Dreadful Screech','Fear em 5 jogadores, uns 15 s após virar corvo e no começo da Wild Form','Berserker Rage um pouco antes. Death Wish e Recklessness também protegem','f'],['Silken Tomb','Prende 5 jogadores em teias, na forma de aranha','Whirlwind e Cleave nas teias','a'],['Investida do lagarto','Corre até um jogador: stun em 15 m','Se for você, corra para longe do grupo','s'],['Chain Lightning','Salta a partir do tank','Fique a mais de 10 m do tank, do outro lado do boss','s'],['Wild Spirits','A partir de 65%, um a cada 8 s; explodem em 10 m','Bata no que passar pelo boss. Hamstring se seguir um colega','a'],['Assimilation','Poças verdes que curam o boss','Saia na hora','s']],
chillhowl:[['Frigid Squall','Puxa todos por 10 s, em 0:39 e a cada 51 s','Corra para longe assim que começar','s'],['Furious Smash','Pulo com dano em 20 m, logo depois da puxada','Espere ele pousar e volte com Intercept','s'],['Snowdrift','Gelo no chão onde ele pousou','Dê a volta, nunca por cima','s'],['Stalagmite Upheaval','Estacas em 5 m, a cada 10 s','Abra espaço entre os melee','s']],
amethrax:[['Crystal Breaker','Cone que empurra e zera a aggro de quem acerta','Fique atrás e pare por 2 s depois de cada um','d'],['Amethyst Attunement e Expulsion','Cristal que queima 25 m até o fim da luta','Ande 30 m pela parede durante o cast','s'],['Geode Pulse','Dano na raid a cada 12 s','Não dá para evitar','n']],
tangleclaw:[['Totem de fogo','Dano na raid que cresce a cada pulso','Primeiro alvo, sempre','a'],['Totem de vento','O boss fica 10% mais rápido a cada golpe','Mate depois do fogo e da água, ou na ordem da sua raid','a'],['Totem de água','Prende um jogador numa bolha','Mate o totem; os ranged quebram a bolha','a'],['Totem de terra','Chama Raging Rumblers','Último totem. Ignore os Rumblers','a'],['Totemic Resurgence','Em 30%, chama todos os totens de novo','Death Wish, poção e Recklessness','b'],['Chain Lightning','Salta em 12 m; não dá para interromper','Fique longe dos ranged e guarde o Pummel','n']],
khalith:[['Fixate','Khalith segue um jogador por 20 s','Hamstring nela a luta toda: é função sua','a'],['Coiled Gallows','Prende em teia quem está a 10 m; mata se ninguém soltar','Quebre a teia na hora','a'],['Life Mate','Uma morre e a outra enfurece em 10 s','Compare as vidas; segure a mais baixa nos últimos 10%','a'],['Ruinous Blight','Dano forte e veneno na raid, a cada 25 s','Não dá para evitar; cuide da vida','n']],
well:[['Violent Swell','Dano na raid se não houver ninguém no melee','Combine com outro melee: um de vocês sempre fica','d'],['Power Overwhelming','Acumula dano em você e em quem está a 8 m','Fique a 8 m dos outros; limpe na poça verde quando chamarem','s'],['Corrupted Tears','Três adds a cada 40 s, que deixam poças','Mate um de cada vez, a 10 m um do outro','a'],['Merciless Flood','Dano na raid a cada 28 s','Não dá para evitar','n']],
dellynar:[['Arcane Orb','Orb com 4 cargas, em pares','Absorva só no seu grupo, a 5 m dele, na linha do tank','d'],['Arcane Vulnerability','30 s: o próximo orb bate cinco vezes mais','Fique fora da linha','s'],['Inexorable Advance','Quatro linhas de explosão, em 0:47 e a cada 61 s','Do meio, corra para a parede oposta','s'],['Arcane Cascade','Imagens pulam e causam dano em 8 m','Saia em 2 s, junto com o grupo','s'],['Time Stop','Em 10%, ele encerra a luta','Gaste tudo antes disso','b']],
ravus:[['Primal Attraction','Encanta um jogador e puxa até o boss, a cada 40 s','Bata nele até soltar, com Hamstring ou o stun do Intercept','a'],['Out With a Bang','Marca 2; explode em 6 s num raio de 10 m','Vá para a parede e saia da poça','s'],['Passion Nova','Dano em 30 m, a cada 20 s','Não dá para evitar no melee; cuide da vida','n'],['Love Crazed','Juntos a menos de 15 m, batem mais rápido','Não use Cleave para tentar juntar os dois','n']],
sonya:[['Fan of Knives','Pula em quem está fora do melee','Fique nas pernas dela','s'],['Shadow Barrage','Após o pulo, 3 s até a explosão em 10 m','Corra 15 m com o grupo, na mesma direção','s'],['Trap of Night','Prende por 6 s na escuridão','Olhe o chão antes de correr','s'],['Mark of the Raven','Raio que segue um jogador por 10 s','Fuja da raid ou use um pilar','s'],['Avatar of Vengeance','Sonya toma 99% menos dano até ele morrer','Tudo no Avatar. Stun funciona nele: use Intercept','b'],['Assimilate','Avatar morto: ela fica 10 s atordoada','Volte para ela na hora','b']],
onyxia:[['Bellowing Roar','Fear em toda a raid, na última fase','Berserker Rage antes. Death Wish e Recklessness também protegem','f'],['Flame Breath e Tail Sweep','Fogo à frente, rabo atrás','Bata pelo lado','s'],['Whelps','Saem das cavernas laterais','Vá ao tank do seu lado: Whirlwind e Cleave','a'],['Blast Nova','Guard: 5 s de cast, 12 m','Saia quando começar','s'],['Deep Breath','Fogo pela sala','Saia da linha dela','s'],['Eruption','Lava nas rachaduras depois do fear','Fique longe das rachaduras','s']]};

// ---------- Rotação
const S={
fury:{n:'Fury, 17/34/0 com duas armas',s:'Berserker Stance. Whirlwind e Bloodthirst no cooldown, e a Rage que sobra vira Heroic Strike cedo.',
r:[[30,'Bloodthirst: 30','l'],[50,'Heroic Strike: 50','u'],[65,'Hamstring: 65','l']],
st:[['Whirlwind e Bloodthirst','No cooldown: 8 s e 6 s. Em um alvo, a ordem entre os dois quase não importa: o topo começou por um ou por outro quase igual'],['Heroic Strike','A partir de 50 de Rage, sem esperar encher. Só segure se for faltar Rage para Whirlwind ou Bloodthirst'],['Overpower e Rend','Com menos de 40 de Rage, vá para Battle Stance, use os dois e volte. Das 94 kills que comparei, 62 têm isso'],['Hamstring','Só com Windfury, Whirlwind e Bloodthirst em cooldown e mais de 65 de Rage. O uso varia muito no topo, então deixe por último']],
ex:'Só Execute. Em 16 kills do topo, ninguém usou Whirlwind nessa fase e só um usou Bloodthirst.',
mt:[['Primeiro','Whirlwind. Com os dois prontos, o topo começou por ele em 111 de 126 vezes'],['Depois','Bloodthirst'],['Rage sobrando','Cleave no lugar de Heroic Strike, a partir de 50 de Rage. O topo usa de 11 a 16 por minuto']],
mn:'Visto em 16 kills do topo: 8 no Council of Thorns e 8 na Khalith.',
er:'Segurar Rage: Heroic Strike entra a partir de 50.'},
arms:{n:'Arms com arma de duas mãos',s:'Battle Stance. Ciclo de Mortal Strike, Overpower e Slam, com Rend sempre no boss.',
r:[[30,'Mortal Strike: 30','l'],[60,'Hamstring: 60','u'],[70,'Heroic Strike: 70','l']],
st:[['Rend','Sempre ativo; renove só quando acabar, a cada 21 s'],['Overpower','Assim que acender: custa 5 de Rage. O topo faz 5 por minuto'],['Mortal Strike','No cooldown: tenha 30 de Rage prontos a cada 6 s'],['Slam','No cooldown: cerca de 4 por minuto com Improved Slam'],['Spearing Strike','A cada 15 s, abaixo de 85 de Rage: gera 15'],['Heroic Strike','Só acima de 70 de Rage'],['Hamstring','Com o resto em cooldown e mais de 60 de Rage. É barato e pode ativar o Windfury. Os 8 melhores no Stillwind usam, de 8 a 13 por minuto']],
ex:'Execute vira a maioria dos golpes: 22 por minuto no topo. Encaixe Mortal Strike e Overpower quando estiverem prontos.',
mt:[['Antes','Chegue com cerca de 60 de Rage: 30 do Sweeping Strikes e 30 do Mortal Strike. Use em Battle Stance, assim que voltar, a cada 30 s'],['Com Sweeping Strikes ativo','Mortal Strike, Overpower e, abaixo de 20%, Execute. São os que mais machucam o segundo alvo'],['Cleave nessa hora','Opcional. Com Rage sobrando, ele entra no lugar de um golpe branco e bate mais no segundo alvo. Não use se for faltar 30 de Rage para o Mortal Strike'],['Evite nessa hora','Hamstring e Pummel: gastam uma das 5 cargas para uns 30 de dano no segundo alvo'],['Fora dele','Cleave no lugar de Heroic Strike, acima de 60 de Rage'],['Três alvos ou mais juntos','Inclua Whirlwind: vá para Berserker Stance, use e volte']],
mn:'Dano médio de cada carga no segundo alvo, em 80 usos de 16 kills do topo: Mortal Strike 1.049, Overpower 982, Execute 922, Cleave 855, Slam 681, Whirlwind 573, golpe branco 548. Golpes brancos e Windfury gastam 46% das cargas sozinhos.',
er:'Ficar sem 30 de Rage quando Mortal Strike volta.'}};
const KIT=[['Pummel','Interrompe e trava a escola por 4 s. Cooldown de 10 s'],['Berserker Rage','Remove fear e dá 10 s de imunidade. Cooldown de 30 s, em Berserker Stance'],['Death Wish e Recklessness','Imunidade a fear por 30 s e 15 s. Você toma mais dano'],['Intercept','Volta ao boss de até 25 m, com stun. Cooldown de 30 s'],['Intimidating Shout','Fear de 8 s em até 5 inimigos. Cooldown de 3 min'],['Hamstring','Deixa o alvo lento'],['Shield Wall','Emergência, com escudo e Defensive Stance. Cooldown de 15 min']];

// ---------- Itens e BiS
// itens: nome:[id no Wowhead, icone, qualidade, item level, desenho reserva]
const IT={'Deathbringer':[17068,'inv_axe_09',4,70,'w'],
'Rumination':[278218,'inv_sword_1h_raidhyjalc60_d_01',4,70,'w'],
'Lionheart Helm':[12640,'inv_helmet_36',4,61,'h'],
'Locket of Forbidden Love':[279498,'inv_jewelry_necklace_05',4,75,'n'],
'Drake Root Pauldrons':[278394,'inv_shoulder_15',4,72,'s'],
'Eskhandar’s Pelt':[18204,'inv_misc_cape_07',4,65,'k'],
'Cloak of the Unerring':[278412,'inv_cape_plate_raidwarriorhyjalc60_d_01',4,70,'k'],
'Breastplate of Glory':[280902,'inv_chest_plate_raidwarriorhyjalc60_d_01',4,72,'c'],
'Bearclaw Bracers':[278322,'inv_bracer_plate_raidwarriorhyjalc60_d_01',4,68,'b'],
'Grips of Fading Life':[278239,'inv_gauntlets_28',4,65,'g'],
'Moonsplitter Cord':[278308,'inv_belt_leather_raidroguehyjalc60_d_01',4,65,'e'],
'Mortal King Legguards':[278486,'inv_pants_plate_05',4,72,'l'],
'Greaves of Glory':[280900,'inv_boot_plate_raidwarriorhyjalc60_d_01',4,70,'f'],
'Ring of Last Light':[278311,'inv_jewelry_ring_34',4,65,'r'],
'Band of Fallen Ambition':[280212,'inv_jewelry_ring_ahnqiraj_05',4,72,'r'],
'Heart of Wyrmthalak':[22321,'inv_misc_gem_bloodstone_01',3,61,'t'],
'Gnomish Battle Chicken':[10725,'spell_magic_polymorphchicken',1,46,'t'],
'Dragonslayer’s Javelin':[228165,'inv_spear_07',4,70,'a'],
'Ironfoe':[11684,'spell_frost_frostbrand',4,60,'w'],
'Persuader':[22384,'inv_hammer_08',4,63,'w'],
'Beads of Ogre Might':[22150,'inv_jewelry_amulet_05',3,63,'n'],
'Darkspear Pauldrons':[272105,'inv_shoulder_06',4,65,'s'],
'Howler’s Furs':[272414,'inv_misc_cape_10',3,65,'k'],
'Timbermaw Tunic':[252484,'inv_chest_fur',4,61,'c'],
'Forest Stalker’s Bracers':[19587,'inv_bracer_12',4,65,'b'],
'Raider Gauntlets':[272095,'inv_gauntlets_29',4,65,'g'],
'Valiant’s Waistguard':[272403,'inv_belt_33',4,60,'e'],
'Outrider’s Chain Leggings':[22673,'inv_pants_03',4,65,'l'],
'Furbolg Berserker’s Boots':[287033,'inv_boots_chain_08',3,58,'f'],
'Engraved Band':[260219,'inv_jewelcrafting_70_lvlupring_purple',3,62,'r'],
'Don Julio’s Band':[19325,'inv_jewelry_ring_35',4,60,'r'],
'Satyr’s Bow':[18323,'inv_weapon_bow_03',3,58,'a'],
'Temerabor, Greatsword of Reckoning':[278478,'inv_sword_2h_raidhyjalc60_d_01',4,70,'w'],
'Wyr’raendor, the Rotcleaver':[278217,'inv_axe_2h_raidhyjalc60_d_01',4,70,'w'],
'Destiny':[647,'inv_sword_19',4,57,'w'],
'Arcanite Reaper':[12784,'inv_axe_09',3,63,'w'],
'Thaloruun, Crown of the Wild King':[278488,'inv_helm_armor_wildkingc60_d_01',4,75,'h'],
'Darkspear Epaulets':[272106,'inv_shoulder_12',4,65,'s'],
'Vest of the Lightless Sky':[278509,'inv_chest_leather_02',4,65,'c'],
'Nightwarden Bindings':[278977,'inv_bracer_leather_raiddruidhyjalc60_d_01',4,72,'b'],
'Outrider’s Plate Legguards':[22651,'inv_pants_plate_20',4,65,'l'],
'Direclaw Greaves':[278459,'inv_boots_plate_06',4,70,'f'],
'Battleboots of Heroism':[226857,'inv_boots_plate_03',4,60,'f'],
'Hand of Justice':[11815,'inv_jewelry_talisman_01',3,58,'t'],
'Crystalstring Hornbow':[278666,'inv_bow_1h_raidbarrowc60_d_01',4,70,'a'],
'Dal’Rend’s Sacred Charge':[12940,'inv_sword_43',3,63,'w'],
'Dal’Rend’s Tribal Guardian':[12939,'inv_sword_40',3,63,'w'],
'Fury Visor':[20521,'inv_helmet_01',3,52,'h'],
'Mark of Fordring':[15411,'inv_jewelry_talisman_07',3,63,'n'],
'Razorsteel Shoulders':[20517,'inv_shoulder_16',3,52,'s'],
'Cape of the Black Baron':[13340,'inv_misc_cape_20',3,63,'k'],
'Battleborn Armbraces':[12936,'inv_bracer_17',3,63,'b'],
'Devilsaur Gauntlets':[15063,'inv_gauntlets_26',3,58,'g'],
'Frost Giant Belt':[279517,'inv_belt_14',4,65,'e'],
'Devilsaur Leggings':[15062,'inv_pants_wolf',3,60,'l'],
'Ribsteel Footguards':[13259,'inv_boots_plate_08',3,61,'f'],
'Cutthroat’s Signet':[272408,'inv_jewelry_ring_01',3,65,'r'],
'Blackhand’s Breadth':[13965,'inv_misc_armorkit_09',3,63,'t'],
'Rune of the Guard Captain':[19120,'inv_misc_rune_07',2,51,'t'],
'Flightblade Throwing Axe':[13173,'inv_throwingaxe_06',3,60,'a'],
'Dark Warder’s Pauldrons':[22241,'inv_shoulder_07',3,57,'s'],
'Truestrike Shoulders':[12927,'inv_shoulder_10',3,61,'s'],
'Dreadmire Hatchet':[278227,'inv_axe_1h_raidhyjalc60_d_01',4,70,'w'],
'Ironwood Blade':[279259,'inv_sword_07',4,65,'w'],
'Mighty Rage Potion':[13442,'inv_potion_41',1,0,'p'],
'Juju Power':[12451,'inv_misc_monsterscales_11',1,0,'o'],
'Juju Might':[12460,'inv_misc_monsterscales_07',1,0,'o'],
'Arcanum of Rapidity':[18329,'inv_misc_gem_02',2,0,'t'],
'Libram of Rapidity':[18332,'inv_misc_book_02',2,0,'q'],
'Elemental Sharpening Stone':[18262,'inv_stone_02',2,0,'o'],
'Receita: colar, Força':[249496,'inv_misc_note_01',2,0,'q'],
'Receita: capa, Agilidade':[274399,'inv_enchant_formulasuperior_01',3,0,'q'],
'Receita: braçadeira, Força':[16246,'inv_misc_note_01',2,0,'q'],
'Flask of Natural Aggression':[274274,'inv_potionc_1',2,0,'p'],
'Elixir of the Mongoose':[13452,'inv_potion_32',1,0,'p'],
'Smoked Desert Dumplings':[20452,'inv_misc_food_64',1,0,'d'],
'Major Healing Potion':[13446,'inv_potion_54',1,0,'p']};
// BiS: [slot, [item de raid, origem, 1 se cai de boss que ele ja mata], [antes da raid, origem]]
const LH=['Lionheart Helm','Blacksmithing ou leilão, perto de 380g em materiais'],LK=['Locket of Forbidden Love','Ravus e Darlissa, Barrow Deeps, 3%'],OG=['Beads of Ogre Might','Quest Falrin’s Vendetta, Dire Maul'],HF=['Howler’s Furs','Pix Xizzix, 75 Tarnished Undermine Real'],DR=['Drake Root Pauldrons','Nythus, Hyjal Summit'],TT=['Timbermaw Tunic','Leatherworking'],FB=['Forest Stalker’s Bracers','Kelm Hargunth, Warsong Outriders Exalted'],GF=['Grips of Fading Life','Ancient of Decay, 6%',1],RG=['Raider Gauntlets','Creeg Bothunk, Darkspear Raiders Exalted'],MC=['Moonsplitter Cord','Anara Chillwind, 6%',1],VW2=['Valiant’s Waistguard','Pix Xizzix, 100 Tarnished Undermine Real'],MK=['Mortal King Legguards','The Wild King, 11%'],BF=['Band of Fallen Ambition','The Wild King, 4%'],RL=['Ring of Last Light','Anara Chillwind, 12%',1],EB=['Engraved Band','Quest Blackmaw Reclamation, Blackmaw Hold'],DJ=['Don Julio’s Band','Alterac Valley, Frostwolf Clan Exalted'],HW=['Heart of Wyrmthalak','Overlord Wyrmthalak, Lower Blackrock Spire, 15%'],GC=['Gnomish Battle Chicken','Só com Engineering 230. Sem ela, Hand of Justice'],SB=['Satyr’s Bow','Zevrim Thornhoof, Dire Maul, 18%'];
const BIS={
fury:{n:'BiS de Fury com duas armas',s:'Na simulação, o set de raid faz 1.256 de DPS e o de antes da raid, 1.050.',l:[
['Arma principal',['Deathbringer','Onyxia, 5%',0,'Dreadmire Hatchet','Old Gloomlurker, 12%. Transição: equipe junto com a Rumination'],['Ironfoe','Emperor Dagran Thaurissan, Blackrock Depths, só 1%']],
['Arma secundária',['Rumination','Time-Lost Battalion, 12%',1],['Persuader','Blacksmithing ou leilão']],
['Elmo',LH,LH],
['Colar',LK,OG],
['Ombro',DR,['Darkspear Pauldrons','Creeg Bothunk, Darkspear Raiders Exalted']],
['Capa',['Eskhandar’s Pelt','Chillhowl, Barrow Deeps',0,'Cloak of the Unerring','Tracker Stillwind, 14%. Rende o mesmo'],HF],
['Peito',['Breastplate of Glory','Token do The Wild King'],TT],
['Braçadeira',['Bearclaw Bracers','Elder Minderel, 9%',1],FB],
['Luva',GF,RG],
['Cinto',MC,VW2],
['Calça',MK,['Outrider’s Chain Leggings','Kelm Hargunth, Warsong Outriders Exalted']],
['Bota',['Greaves of Glory','Token do Tracker Stillwind, 54%, e uma quest',1],['Furbolg Berserker’s Boots','Drop de mundo ou leilão']],
['Anel 1',RL,EB],
['Anel 2',BF,DJ],
['Trinket 1',HW,HW],
['Trinket 2',GC,GC],
['À distância',['Dragonslayer’s Javelin','Onyxia, 10%'],SB]]},
arms:{n:'BiS de Arms com arma de duas mãos',s:'Na simulação, o set de raid faz 1.262 de DPS e o de antes da raid, 1.083. O de raid conta com a espada de PvP rank 14, 22 de DPS acima da Temerabor.',l:[
['Arma de duas mãos',['Temerabor, Greatsword of Reckoning','The Wild King, 18%',0,'Wyr’raendor, the Rotcleaver','Ancient of Decay, 11%. Fica só 9 de DPS atrás'],['Destiny','Drop de mundo ou leilão',0,'Arcanite Reaper','Mais barata, de Blacksmithing']],
['Elmo',['Thaloruun, Crown of the Wild King','The Wild King, 3%'],LH],
['Colar',LK,OG],
['Ombro',DR,['Darkspear Epaulets','Darkspear Raiders Exalted']],
['Capa',['Cloak of the Unerring','Tracker Stillwind, 14%',1],HF],
['Peito',['Vest of the Lightless Sky','Bandalar, 13%',1],TT],
['Braçadeira',['Nightwarden Bindings','Sonya Darkhallow, Barrow Deeps'],FB],
['Luva',GF,RG],
['Cinto',MC,VW2],
['Calça',MK,['Outrider’s Plate Legguards','Kelm Hargunth, Warsong Outriders Exalted']],
['Bota',['Direclaw Greaves','Council of Thorns, 6%',0,'Greaves of Glory','Token do Tracker Stillwind, 54%. Rende o mesmo'],['Battleboots of Heroism','Quests do Dungeon Set 2']],
['Anel 1',RL,EB],
['Anel 2',BF,DJ],
['Trinket 1',HW,HW],
['Trinket 2',['Hand of Justice','Emperor Dagran Thaurissan, Blackrock Depths, 17%'],GC],
['À distância',['Crystalstring Hornbow','Chillhowl, Barrow Deeps, 12%'],SB]]}};

// ---------- Melhorias e checklist
// [id, nome, por que, como conseguir, custo em texto, ouro para a soma]
const UPS=[
['wf','Windfury no seu grupo','','Mande a mensagem da aba Grupo para os xamãs.','grátis',0],
['shd','Ombro','O seu é item level 52. Este dá 11 de força e 17 de agilidade.','Dark Warder’s Pauldrons: Warder Stilgiss, em Blackrock Depths, 26% de chance. Se faltar hit, Truestrike Shoulders, com 1,5%: Pyroguard Emberseer, em Upper Blackrock Spire, 19%.','grátis, só farm',0],
['trk','Trinket','Heart of Wyrmthalak: golpes seus podem soltar um dano de fogo extra. Está em 77 das 94 kills que comparei. Em um simulador ele rende 2,3%, contra 0,9% da sua Rune of the Guard Captain.','Overlord Wyrmthalak, em Lower Blackrock Spire, 15% de chance. Entra no lugar da Rune.','grátis, só farm',0],
['weap','As duas armas','As suas são item level 63; estas, 70. Troque as duas juntas: a dupla Dal’Rend dá 50 de attack power, e trocar uma só perde esse bônus. Pela minha conta, uma rende menos de 1% e as duas, cerca de 4%.','Dreadmire Hatchet: Old Gloomlurker, 12% de chance. Rumination: Time-Lost Battalion, 12%. Guarde a primeira na bolsa até cair a segunda.','grátis, nos bosses que você já mata',0],
['pot','Mighty Rage e Juju Power','Nas 94 kills que comparei, 88 tinham Mighty Rage e 73, Juju Power. O Juju dá 30 de força, contra 25 do seu Elixir of Greater Strength.','Mighty Rage: leilão ou alquimista (2 Gromsblood). Juju Power: junte Winterfall E’ko em Winterspring e troque com Witch Doctor Mau’ari, em Everlook. Precisa da Cache of Mau’ari na bolsa.','1 a 2g por poção; Juju só no farm',20],
['ench','Encantar elmo e calça','Arcanum of Rapidity: 1% de velocidade de ataque em cada. Você está sem nenhum.','Termine a quest Elven Legends. Para cada um, leve a Lorekeeper Lydros, em Dire Maul oeste: Libram of Rapidity, 1 Pristine Black Diamond, 2 Large Brilliant Shard e 2 Blood of Heroes. O libram cai em Dire Maul.','cerca de 16g cada',32],
['ench2','Encantar colar, capa e bota','Força +5 no colar, Agilidade +5 na capa e 4% de velocidade na bota.','Peça a um enchanter. As receitas do colar e da capa são novas, então confirme antes se ele tem.','cerca de 17g, 12g e até 15g',44],
['wrist','Melhorar o encantamento da braçadeira','Superior Strength dá +9 de força; a sua tem +7.','Enchanter com a receita: 6 Illusion Dust e 6 Greater Eternal Essence.','cerca de 21g',21],
['stone','Pedra nas armas','Elemental Sharpening Stone: 2% de crítico, no lugar da pedra de +8 de dano.','Leilão ou blacksmith com a receita: 2 Elemental Earth e 3 Dense Stone. Dura 30 min, então guarde para os bosses.','3 a 4g por arma, a cada 30 min',30],
['head','Elmo','Lionheart Helm: 18 de força, 2% de hit e 2% de crítico. É o maior salto e o mais caro, e está em 86 das 94 kills que comparei.','Armorsmith com a receita, ou leilão. Materiais: 80 Thorium Bar, 12 Arcanite Bar, 40 Wicked Claw, 10 Blue Sapphire e 4 Azerothian Diamond.','cerca de 380g em materiais',380]];
const UI={pot:['Mighty Rage Potion','Juju Power'],ench:['Arcanum of Rapidity','Libram of Rapidity'],ench2:['Receita: colar, Força','Receita: capa, Agilidade'],wrist:['Receita: braçadeira, Força'],stone:['Elemental Sharpening Stone'],trk:['Heart of Wyrmthalak'],shd:['Dark Warder’s Pauldrons','Truestrike Shoulders'],weap:['Dreadmire Hatchet','Rumination'],head:['Lionheart Helm']},CI={flask:'Flask of Natural Aggression',mongoose:'Elixir of the Mongoose',jujup:'Juju Power',jujum:'Juju Might',food:'Smoked Desert Dumplings',stone:'Elemental Sharpening Stone',rage:'Mighty Rage Potion',heal:'Major Healing Potion'};
const CG=[['Consumíveis',['flask','mongoose','jujup','jujum','food','stone','rage','heal']],['No personagem e no grupo',['hit','zerk','wf','log']],['Só para a Onyxia',['amulet','fire']]];
const C=[['flask','Flask ativo','Natural Aggression no Hyjal e em Barrow Deeps, com 2% de crítico. Na Onyxia, Flask of the Titans'],['mongoose','Elixir of the Mongoose',''],['jujup','Juju Power','30 de força'],['jujum','Juju Might','40 de attack power. Um guia diz que só um Juju fica ativo por vez; se for assim, prefira o Power'],['food','Smoked Desert Dumplings','20 de força'],['stone','Elemental Sharpening Stone nas duas armas','2% de crítico'],['wf','Windfury combinado com o xamã',''],['rage','Mighty Rage Potion','Leve pelo menos duas por boss'],['heal','Major Healing Potion',''],['hit','Cerca de 8% de hit no gear','Um dos guias recomenda 9%'],['zerk','Berserker Rage na barra','Quebra o fear'],['log','Combat log ligado','Digite /combatlog antes do primeiro pull'],['amulet','Drakefire Amulet na bolsa','Só para a Onyxia'],['fire','Alguma resistência a fogo','Só para a Onyxia']];

// ---------- Abas, ícones e paisagens
const VW=[['boss','Bosses','M5 11a7 7 0 0 1 14 0c0 3-2 4-2 6H7c0-2-2-3-2-6zM10 17v4M14 17v4M9 11h.1M15 11h.1'],['logs','Logs','M4 20V11M10 20V4M16 20v-7M21 20H3'],['grupo','Grupo','M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 7M18 15c3 .5 4 3 4 6'],['classes','Classes','M4 5h9M4 12h16M4 19h6'],['gear','Melhorias','M12 3v14M6 9l6-6 6 6M5 21h14'],['bis','BiS','M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'],['rot','Rotação','M20 11a8 8 0 1 0-2 6M20 5v6h-6'],['check','Checklist','M4 12l5 5L20 6']];
const I={dw:'<path d="M5 11a7 7 0 0 1 14 0c0 3-2 4-2 6H7c0-2-2-3-2-6zM9 17v4M12 17v4M15 17v4M9 11h.1M15 11h.1"/>',pot:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9"/>',rk:'<path d="M4 4l13 13M20 4L7 17M14 20l6-6M10 20l-6-6"/>',rc:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 1 2 2 2 2 2 0-3 0-6 2-9z"/>',br:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'};
const GL={w:'M20 4h-4l-9 9 4 4 9-9zM5 12l7 7M8 16l-4 4',h:'M5 20v-9a7 7 0 0 1 14 0v9h-5v-6h-4v6z',n:'M5 4c0 7 3 10 7 10s7-3 7-10M12 14l3 3-3 4-3-4z',s:'M3 18C3 10 7 6 12 6s9 4 9 12c-3-3-6-3-9-3s-6 0-9 3zM12 6v9',k:'M8 4h8l3 16c-3-1-4-1-7 0-3-1-4-1-7 0z',c:'M7 4l3 2h4l3-2 4 4-3 3v9H6v-9L3 8z',b:'M6 5h12l-2 14H8zM7 10h10M8 15h8',g:'M8 21v-5l-4-5 2-1 2 2V5h3v5-6h3v6-4h3v9l-2 3v3z',e:'M3 9h6v6H3zM15 9h6v6h-6zM9 7h6v10H9z',l:'M7 3h10l1 18h-4l-2-11-2 11H6z',f:'M8 3h7v10l5 4v4H8zM8 17h7',r:'M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM9 9L7 6l2-3h6l2 3-2 3',t:'M12 3l7 6-7 12L5 9zM5 9h14',a:'M6 3c9 1 14 6 15 15M6 3l15 15M4 20L16 8',p:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9',o:'M4 16l5-9h8l4 8-6 5H8z',q:'M6 4h12v16H6zM9 9h6M9 13h6',d:'M4 12h16c0 5-3 8-8 8s-8-3-8-8zM9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4'};
// paisagens originais, uma por raid
const SC={
'Hyjal Summit':`<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#38261a"/><stop offset=".62" stop-color="#b98c5e"/><stop offset="1" stop-color="#dcb583"/></linearGradient></defs><path fill="url(#g)" d="M0 0h1200v400H0z"/><circle cx="800" cy="150" r="66" fill="#f0d5a8"/>
<path fill="#a87d54" d="M0 236l90-52 70 34 110-88 96 74 84-40 120 82 90-46 130 66 120-74 90 46 100-60 100 62v170H0z"/>
<path fill="#7a5738" d="M0 290l120-60 90 34 130-70 120 82 140-54 90 40 150-78 120 60 110-44 130 70v130H0z"/>
<g fill="#4b3323"><path d="M868 300c22-46 24-92 12-140l-38-34 6-6 34 22-6-44h9l8 48 30-36 6 7-28 42c-4 54 4 98 42 176h-104z"/><path d="M728 118c-10-26 18-48 44-40 6-30 52-38 70-14 18-32 74-30 84 4 32-14 66 8 58 38 30 6 34 46 4 54-22 8-40-4-52-14-10 14-34 16-46 2-14 14-42 12-52-4-14 12-40 10-48-6-24 14-58 4-62-20z"/></g>
<path fill="#36251a" d="M0 330l160-50 120 36 150-52 140 58 170-34 160 26 130-42 170 50v78H0z"/><path fill="#15100d" d="M0 356l140-24 200 26 240-32 220 34 210-28 190 24v44H0z"/>
<g fill="#15100d"><path d="M60 350l16-62 16 62zM96 354l12-44 12 44zM1040 344l18-72 18 72zM1086 348l13-50 13 50zM1124 350l10-36 10 36zM420 344l12-46 12 46zM446 346l9-32 9 32z"/></g>`,
'Barrow Deeps':`<defs><radialGradient id="g" cx=".66" cy=".4" r=".62"><stop stop-color="#cfc09a"/><stop offset=".34" stop-color="#8d8163"/><stop offset="1" stop-color="#1c1712"/></radialGradient></defs><path fill="url(#g)" d="M0 0h1200v400H0z"/>
<path fill="#6d6249" d="M560 330c10-90 60-190 210-200 150 6 220 100 236 200z" opacity=".5"/>
<path fill="#4a4030" d="M0 0h1200v60l-40 36-16-24-30 62-26-70-60 26-24 74-30-88-90 10-20 46-24-52-110 6-34 92-30-94-90 10-26 52-22-50-100 18-40 90-30-76-80 24-36 70-30-60-122 40z"/>
<g fill="none" stroke="#33291f" stroke-linecap="round"><path stroke-width="13" d="M700 0c10 60-30 90-16 150s-26 80-14 130"/><path stroke-width="8" d="M744 0c-6 50 26 70 14 120s18 60 10 100M960 0c12 60-20 84-6 140s-12 60-4 110"/><path stroke-width="16" d="M1040 0c-20 70 24 110 0 180s26 90 10 170"/><path stroke-width="6" d="M850 0c8 40-14 60-6 100M612 0c8 50-16 66-4 110"/></g>
<path fill="#33291f" d="M0 0h260c-60 60-70 110-120 150S60 260 0 270zM1200 0h-60c-10 90 20 160 10 220s30 90 50 110z"/>
<g fill="#b9ad86"><path d="M792 318l14-54 13 54zM812 320l9-38 14 38z"/></g>
<path fill="#2b221a" d="M0 330l120-26 90 14 150-34 130 40 160-14 170 18 150-26 230 26v72H0z"/><path fill="#15100d" d="M0 356l200-20 220 24 260-22 240 20 280-22v64H0z"/>`,
'Onyxia’s Lair':`<defs><radialGradient id="g" cx=".68" cy=".72" r=".62"><stop stop-color="#f0a25c"/><stop offset=".3" stop-color="#b4502c"/><stop offset=".7" stop-color="#4e211a"/><stop offset="1" stop-color="#1e120f"/></radialGradient></defs><path fill="url(#g)" d="M0 0h1200v400H0z"/>
<path fill="#5d2a1d" d="M0 0h1200v74l-50 40-24-40-40 90-34-96-70 26-30 70-26-80-90 14-30 90-34-94-100 10-28 60-26-60-110 14-40 96-34-92-90 26-34 70-30-66-180 60z" opacity=".85"/>
<path fill="#7d3522" d="M420 330l60-120 50 80 40-150 60 170 60-60 50 80zM1000 330l50-150 44 96 40-70 66 124z" opacity=".8"/>
<path fill="#331812" d="M0 0h230c-30 70-90 100-110 170S40 270 0 290zM1200 0h-70c0 80 30 120 20 190s30 90 50 120z"/>
<path fill="#f3b46c" d="M560 330c70-16 130 6 200-6s150-10 220 8l-30 16H590z"/>
<g fill="#4a2018"><path d="M640 342c-4-34 8-54 22-54s26 20 22 54zM688 346c-4-26 7-42 18-42s22 16 18 42zM862 346c-4-38 9-60 25-60s29 22 25 60zM918 348c-3-24 6-38 17-38s20 14 17 38zM836 350c-3-20 5-32 14-32s17 12 14 32z"/></g>
<path fill="#2a1510" d="M0 336l150-30 110 20 130-34 150 44 160 10 200 2 130-18 170 20v50H0z"/><path fill="#15100d" d="M0 362l220-20 240 22 260-12 240 12 240-20v56H0z"/>`};
// sala de guerra: a capa. Pela abertura aparece a paisagem da raid escolhida (SC)
const JAN={'Hyjal Summit':'590 60 500 270','Barrow Deeps':'540 70 500 270','Onyxia’s Lair':'520 90 500 270'};
const SALA=r=>`<defs>
<linearGradient id="sw" x2="0" y2="1"><stop stop-color="#1a120d"/><stop offset=".6" stop-color="#33231a"/><stop offset="1" stop-color="#1c130e"/></linearGradient>
<linearGradient id="sm" x2="0" y2="1"><stop stop-color="#c79c68"/><stop offset="1" stop-color="#ecd3a3"/></linearGradient>
<linearGradient id="sf" x2="0" y2="1"><stop stop-color="#15100d" stop-opacity="0"/><stop offset="1" stop-color="#15100d"/></linearGradient>
<radialGradient id="sl"><stop stop-color="#f0a25c" stop-opacity=".5"/><stop offset=".4" stop-color="#c8743c" stop-opacity=".18"/><stop offset="1" stop-color="#c8743c" stop-opacity="0"/></radialGradient>
<clipPath id="sj"><path d="M560 300V112L640 44H960l80 68V300z"/></clipPath>
<clipPath id="sp"><path d="M598 274H1000L1062 326H536z"/></clipPath>
</defs>
<path fill="url(#sw)" d="M-400 0h2000v400H-400z"/>
<path stroke="#17100c" stroke-width="3" opacity=".6" d="M-330 0v320M-250 0v320M-90 0v320M-10 0v320M70 0v320M310 0v320M390 0v320M1210 0v320M1370 0v320M1450 0v320M1530 0v320"/>
<g clip-path="url(#sj)"><svg x="550" y="34" width="500" height="270" viewBox="${JAN[r]}" preserveAspectRatio="xMidYMid slice">${SC[r]}</svg></g>
<path fill="#4a3323" d="M536 310V102L630 22H970l94 80V310h-26V114l-78-66H640l-78 66V310z"/><path fill="#6b4a31" d="M536 102L630 22H970l94 80v7L967 28H633l-97 81z"/>
<path fill="#3d2a1d" d="M-400 0h2000v22H-400z"/><path fill="#573c28" d="M-400 22h2000v4H-400z"/>
<g fill="#3d2a1d"><path d="M476 26h34v284h-34zM1090 26h34v284h-34zM120 26h30v300h-30zM-180 26h30v300h-30zM1290 26h30v300h-30z"/></g>
<g fill="#573c28"><path d="M504 26h6v284h-6zM1090 26h6v284h-6zM144 26h6v300h-6zM-156 26h6v300h-6zM1290 26h6v300h-6zM470 92h46v9h-46zM1084 92h46v9h-46z"/></g>
<path fill="#e8d4b0" d="M560 112c-34-4-52-30-48-70 10 26 28 40 58 44zM1040 112c34-4 52-30 48-70-10 26-28 40-58 44z"/>
<path fill="#5e4129" d="M182 34h136v6H182z"/><path fill="#7e2a1d" d="M192 40h116v182l-58-30-58 30z"/><path fill="#97382a" d="M192 40h10v177l-10 5zM298 40h10v182l-10-5z"/>
<g fill="#dcb583" transform="translate(203 66) scale(3.9)"><path d="M11 2h2v20h-2zM10 4C7 4 4 3 2.500 1.500c-2 4-2 9 0 13C4 13 7 11.500 10 11.500zM14 4c3 0 6-1 7.500-2.500 2 4 2 9 0 13C20 13 17 11.500 14 11.500z"/></g>
<g transform="translate(332 36) scale(.7)"><g id="se"><g transform="rotate(32 1207 130)"><path fill="#a8957c" d="M1200 40l8-16 8 16v112h-16z"/><path fill="#6f6050" d="M1208 24l8 16v112h-8z"/><path fill="#c69b6d" d="M1184 152h48l-6 10h-36z"/><path fill="#4b2a1c" d="M1203 162h10v34h-10z"/><circle cx="1208" cy="201" r="7" fill="#c69b6d"/></g></g>
<use href="#se" transform="matrix(-1 0 0 1 2414 0)"/></g>
<g fill="none" stroke-width="9"><circle cx="-20" cy="140" r="62" fill="#4a3323" stroke="#7a5738"/><circle cx="1450" cy="140" r="62" fill="#4a3323" stroke="#7a5738"/></g><g fill="#c69b6d"><circle cx="-20" cy="140" r="17"/><circle cx="1450" cy="140" r="17"/></g>
<g><circle cx="415" cy="136" r="190" fill="url(#sl)"/><path fill="none" stroke="#7a5738" stroke-width="3" d="M415 26v40M415 66l-34 82M415 66l34 82"/><path fill="#f0a25c" d="M388 148c-8-26 12-32 10-54 14 10 16 20 14 30 8-6 8-16 6-24 20 16 26 32 20 48z"/><path fill="#f8dba4" d="M402 148c-4-14 8-18 8-30 12 10 16 20 12 30z"/><path fill="#5e4129" d="M373 146h84c-4 22-18 32-42 32s-38-10-42-32z"/><path fill="#8a6240" d="M369 142h92v8h-92z"/></g>
<path fill="#130d0a" d="M-400 316h2000v84H-400z"/>
<g fill="#20150f"><path d="M600 290c-6-60 4-102 28-116-4-28 8-50 28-54 22 4 32 26 28 54 24 14 32 56 28 116z"/><path fill="#8a5d3a" d="M656 120c22 4 32 26 28 54 24 14 32 56 28 116h-6c2-56-6-94-28-110 4-30-4-50-22-60z"/><path fill="#c98a50" d="M647 152h7v4h-7zM661 152h7v4h-7z"/><path d="M590 90h7v210h-7z"/><path d="M594 60l16 22-16 20-16-20z" fill="#94aea2"/><path d="M588 196l34-10 6 22-36 8z"/></g>
<g fill="#20150f"><path d="M918 290c-4-50 0-86 12-108l26-12h24l26 12c14 22 18 58 14 108z"/><path d="M944 172v-28c0-18 10-28 24-28s24 10 24 28v28l-24 12z"/><path fill="#c3ab86" d="M946 136c-20 0-30-14-28-34 6 12 16 18 30 18zM990 136c20 0 30-14 28-34-6 12-16 18-30 18z"/><path fill="#c98a50" d="M953 146h30v5h-30z"/><path fill="#8a5d3a" d="M918 290c-4-50 0-86 12-108l8-4c-12 26-16 62-13 112z"/><path d="M920 200l-18 58-34 12 6 14 44-10 20-56z"/></g>
<g fill="#1a110c"><path d="M756 290c-8-40-16-70-14-104l34-24h48l34 24c2 34-6 64-14 104z"/>
<g id="sb"><path fill="#373a26" d="M752 168l-30 14c-16 32-24 60-24 90l-8 14h42l4-14c2-24 12-42 28-58z"/><path fill="#4b3021" d="M699 236l36 8-3 24-34-2z"/><path fill="#a8713f" d="M699 236l36 8-1 5-36-8z"/><path fill="#4b3021" d="M778 158c-34-14-72 0-82 40 28 8 54 6 80-8z"/><path fill="#a8713f" d="M778 158c-34-14-72 0-82 40l5 1c12-32 42-44 76-34z"/><path fill="#d8c19a" d="M704 178l-20-32 34 18zM726 160l-8-34 26 28z"/></g><use href="#sb" transform="matrix(-1 0 0 1 1600 0)"/>
<path fill="#373a26" d="M768 176c4-10 10-16 10-26h44c0 10 6 16 10 26l-14 14h-36z"/><path fill="#373a26" d="M771 134l-19-3 21 17zM829 134l19-3-21 17z"/>
<path fill="#4a4d31" d="M772 126c0-20 12-30 28-30s28 10 28 30c0 10-1 16 1 26-2 14-14 24-29 24s-27-10-29-24c2-10 1-16 1-26z"/><path fill="#373a26" d="M771 152c8 6 18 2 29 2s21 4 29-2c-2 14-14 24-29 24s-27-10-29-24zM775 126l22 7h6l22-7v8l-20 6h-10l-20-6zM796 140h8l3 10h-14z"/>
<path fill="#f0c98c" d="M781 135l11 3v2l-9-1zM819 135l-11 3v2l9-1z"/><path fill="#ecd3a3" d="M784 163l-2-15 8 14zM816 163l2-15-8 14z"/><path fill="#2a1d15" d="M786 161h28v2h-28z"/>
<path fill="#1a110c" d="M776 112c4-12 13-17 24-17s20 5 24 17c-14-8-34-8-48 0zM793 94c-6-18 4-30 16-32 4 10 6 22-2 32z"/><path fill="#a8713f" d="M791 90h18v6h-18z"/></g>
<path fill="#7a5738" d="M560 268h480l78 62H482z"/><path fill="#4a3323" d="M482 330h636v17H482z"/><path fill="#a47a50" d="M482 330h636v3H482z"/><path fill="#2a1c14" d="M520 347h40l-8 53h-26zM1040 347h40l-6 53h-26z"/>
<path fill="url(#sm)" d="M598 274H1000L1062 326H536z"/>
<g clip-path="url(#sp)"><path fill="#b98c5e" d="M520 326l70-30 40 12 46-22 50 40zM930 274l40 18 40-8 60 30V270z" opacity=".75"/><path fill="none" stroke="#a67c50" stroke-width="2" d="M700 330c20-24 70-18 84-34s50-12 60-26M850 330c10-20 50-20 70-34"/></g>
<path fill="none" stroke="#7e2a1d" stroke-width="4" stroke-dasharray="11 7" d="M640 314c50 8 90-22 140-14s80 10 124-8"/>
<path fill="none" stroke="#c23a26" stroke-width="7" d="M908 282l28 16M938 281l-32 18"/>
<g id="pn"><ellipse cx="716" cy="313" rx="13" ry="4" fill="#8f6a44"/><path fill="#7e2a1d" d="M704 312l7-20h10l7 20z"/><circle cx="716" cy="287" r="8" fill="#97382a"/></g>
<use href="#pn" x="34" y="4"/><use href="#pn" x="62" y="-7"/>
<g fill="#3d5148"><path d="M832 317l6-18h9l6 18z"/><circle cx="842" cy="294" r="7"/><path d="M866 320l6-18h9l6 18z"/><circle cx="876" cy="297" r="7"/></g>
<circle cx="1022" cy="270" r="120" fill="url(#sl)"/><path fill="#ecd9b4" d="M1014 268h16v36h-16z"/><path fill="#f8dba4" d="M1022 244c8 10 7 20 0 22-7-2-8-12 0-22z"/><path fill="#8a6240" d="M1006 302h32l-5 8h-22z"/>
<path fill="url(#sf)" d="M-400 330h2000v71H-400z"/>`;
