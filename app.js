// Código da página. Dados do guia: guia.js. Dados de cada raid: raids/AAAA-MM-DD.json, na ordem de raids/index.json.
const $=i=>document.getElementById(i),KEY='warrior-raid-v1'; // nao mudar: guarda as marcas do checklist, das melhorias e da BiS
// O site no GitHub carrega fotos e atributos do Wowhead. A página no Claude bloqueia imagens de fora e usa o desenho reserva
const PHOTO=/\.github\.io$/.test(location.hostname);
let RA=[],ULT,HAS=new Set(); // raids da mais nova para a mais antiga, a última do jogador e as peças vistas nos logs
const RAIDS=[...new Set(B.map(b=>b.raid))];
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const f=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

let st={spec:'fury',boss:'bandalar',dur:{},win:{},race:'orc',v:2,reck:true,chk:{},t0:0};
const load=d=>{if(d&&typeof d=='object')st={...st,...d,race:d.v?d.race:'orc',v:2};if(!B.some(b=>b.id==st.boss))st.boss='bandalar'};

// ---------- leitura das raids
const ler=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error(p+': '+r.status);return r.json()};
const esc=o=>typeof o=='string'?o.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]):Array.isArray(o)?o.map(esc):o&&typeof o=='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,esc(v)])):o;
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const dm=r=>r.data.slice(8)+'/'+r.data.slice(5,7),dx=r=>+r.data.slice(8)+' de '+MES[r.data.slice(5,7)-1],link=r=>'https://forever.warcraftlogs.com/reports/'+r.report;
const nome=id=>B.find(b=>b.id==id).name,curto=id=>({wildking:'Wild King',well:'Well of Sorrow'}[id]||id[0].toUpperCase()+id.slice(1)),lista=a=>a.length>1?a.slice(0,-1).join(', ')+' e '+a.at(-1):a.join('');
const minhas=()=>RA.filter(r=>r.presente!==false),com=k=>minhas().find(r=>r[k]);
const velha=r=>r==ULT?'':` Medido na raid de ${dx(r)}.`; // avisa quando o número não é da última raid
const buracos=k=>(k.semWindfury||[]).reduce((s,[a,b])=>s+b-a,0);
const semNoExecute=k=>!k.windfuryDuvida&&(k.semWindfury||[]).some(([a,b])=>k.execute&&b>k.duracao-5&&a<=k.execute+1);
// passa para os bosses a duração, o Execute, o parse e a nota da kill mais nova
function preparar(){
 ULT=minhas()[0];HAS=new Set(minhas().flatMap(r=>Object.values(r.gear||{})));
 B.forEach(b=>{
  const meu=minhas().find(r=>r.kills[b.id]),k=meu?.kills[b.id],g=RA.find(r=>r.kills[b.id]),n=minhas().find(r=>r.kills[b.id]||r.notasDoPlano?.[b.id])?.notasDoPlano?.[b.id];
  b.ex=/dellynar|nythus/.test(b.id)?.89:.8;
  if(k){b.t=k.duracao;b.log=dm(meu);b.q=k.parse;if(k.execute!==undefined){b.ex=(k.execute||0)/k.duracao;b.lido=1}}
  else if(g){b.t=g.kills[b.id].duracao;b.grp=dm(g)}
  if(n)b.cd+=' '+n;
 });
}

const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}window.claude?.hot?.snapshot?.(()=>st)};
const boss=()=>B.find(b=>b.id==st.boss),T=()=>Math.min(st.dur[st.boss]||boss().t,boss().max);
const jw=()=>/janela|stun/.test(boss().a),W=()=>Math.min(st.win[st.boss]||(boss().a=='stun'?86:Math.round(T()*.524)),T()-15);

const X=()=>boss().ex*T();
// Cada evento tem hora (t). No final, vale o gatilho g: [rotulo, texto]; a hora vira so estimativa.
function plan(){
 const b=boss(),t=T(),fury=st.spec=='fury',air=b.a=='ar'?[.35*t,.6*t]:null,x=X(),G={};
 let A=t-30,Pp=t-20,R=t-15;
 if(b.a=='30'){A=Math.round(.7*t);Pp=A;R=Math.round(Math.min(.8*t,A+15));G[A]=['30%','Boss em 30%'];if(R!=A)G[R]=['+15 s','15 s depois, em Berserker Stance']}
 if(b.a=='ciclo'){A=Pp=Math.floor((t-30)/61)*61;R=A+15}
 if(b.a=='avatar'){A=Pp=t-60;R=A+8;G[A]=['Avatar','Assim que o Avatar aparecer'];G[R]=['+8 s','Logo depois, em Berserker Stance']}
 if(b.a=='stun'){A=Pp=W()-3;R=W()-1}
 if(b.a=='janela'){const y=Math.round(W()+.25*t);if(y>=180){A=Pp=R=Math.max(185,y);G[A]=['20%','Crocodilo em Execute, com +20% de dano']}else{A=Pp=R=Math.max(5,W()-Math.round(.133*t));G[A]=['Kathris','Assim que a Kathris aparecer']}}
 const chain=(end,cd,last)=>{const r=[];for(let x=5;;x+=cd){if(air&&x>air[0]-10&&x<air[1]+10)x=Math.round(air[1]+10);if(x>end-cd)break;r.push(x)}r.push(end);if(last>=end+cd)r.push(last);return r};
 const dw=chain(A,180,t-30);let pt=chain(Pp,120,t-20);
 if(b.a=='fim'||b.a=='ar'){ // final pela vida do boss
  const q=b.lido&&t-x>=22?20:25,pv=fury&&dw.length>1?dw.at(-2)+180:0;R=Math.round(x);A=q==25?Math.round(x*.9375):R;
  if(pv>A+2){A=R=Math.round(Math.min(pv,t-15));G[A]=[f(A),'Assim que o Death Wish voltar, já no Execute. Se o boss chegar a 10% antes, use o resto sem esperar']}
  else{if(fury&&A!=R)G[A]=['25%','Boss em 25%, para já entrar ativo no Execute'];if(!fury)A=R;G[R]=['20%','Assim que o Execute abrir, em Berserker Stance']}
  dw[dw.length-1]=A;Pp=R+4;pt[pt.length-1]=Pp;if(pt.length>1&&Pp-pt.at(-2)<120)pt.splice(-2,1);
  G[Pp]=['Execute','Quando a Rage cair abaixo de 40'];
 }
 const L=[];
 if(fury)L.push({k:'dw',n:'Death Wish',c:'var(--red)',d:30,t:dw});
 L.push({k:'pot',n:'Mighty Rage',c:'var(--pot)',d:20,t:pt});
 if(st.reck)L.push({k:'rk',n:'Recklessness',c:'var(--bone)',d:15,t:[R]});
 if(st.race)L.push({k:'rc',n:st.race=='orc'?'Blood Fury':'Berserking',c:'var(--race)',d:15,t:chain(R,st.race=='orc'?120:180,t-15)});
 const ev={};L.forEach(l=>l.t.forEach(x=>(ev[x]??=[]).push(l.n)));
 ev[fury?A:st.reck||st.race?R:Pp]?.push('trinkets');
 return{L,A,air,ev:Object.entries(ev).map(([x,n])=>({t:+x,n,g:G[x]})).sort((a,b)=>a.t-b.t)};
}
const why=(e,p)=>{const t=T(),b=boss();
 if(e.g)return e.g[1]+(e.g[0]==f(e.t)?'':`. Perto de ${f(e.t)}`);
 if(e.t<=5)return'Com o tank já na aggro';
 if(b.a=='ciclo'&&e.t>=p.A&&e.t<=p.A+15)return'Janela sem Crystal Breaker';
 if(b.a=='stun'&&Math.abs(e.t-W())<4)return'Logo antes do Dreamless Waking: dano dobrado por 10 s';
 return'Voltou do cooldown, use de novo'};
const pic=n=>{const i=IT[n];return`<span class="pc q${i[2]}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${GL[i[4]]}"/></svg>${PHOTO?`<img src="https://wow.zamimg.com/images/wow/icons/large/${i[1]}.jpg" alt="" width="56" height="56" loading="lazy" onerror="this.remove()">`:''}</span>`};
const wh=(n,s='',c='')=>`<a class="wi ${c}" href="https://www.wowhead.com/forever/item=${IT[n][0]}" target="_blank" rel="noopener">${pic(n)}<span><b>${n}</b>${s?`<small>${s}</small>`:''}</span></a>`;
const has=k=>st.chk[k]??(k.startsWith('bis_')&&HAS.has(k.slice(4)));
const TG={i:'Pummel',f:'Fear',b:'Cooldowns'},KC={'Death Wish':['dw','var(--red)'],'Mighty Rage':['pot','var(--pot)'],Recklessness:['rk','var(--bone)'],'Blood Fury':['rc','var(--race)'],Berserking:['rc','var(--race)']};
const li=a=>a.map(x=>`<li>${x}</li>`).join('');
const bars=(xs,d,t,c,k)=>xs.map(x=>`<div class="b ${k}" style="left:${x/t*100}%;width:${Math.min(d,t-x)/t*100}%;background:${c}"></div>`).join('');

// ---------- partes que não mudam com o boss
$('nav').innerHTML=VW.map(([i,n,d])=>`<a href="#${i}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</a>`).join('');
$('kit').innerHTML=KIT.map(([a,b])=>`<div><b>${a}</b><span class="dim">${b}</span></div>`).join('');
const ck=(id,k,n,d,x='')=>`<label class="ck" for="${id}"><input type="checkbox" id="${id}" data-c="${k}"><span><b>${n}</b>${d?`<span>${d}</span>`:''}</span>${x}</label>`;
const falhas=()=>{const w=ULT&&Object.values(ULT.kills).filter(k=>k.semWindfury),n=w?.filter(k=>k.semWindfury.length&&!k.windfuryDuvida).length;return n?`Falhou em pelo menos ${n} das ${w.length} kills. A aba Grupo mostra quando.`:''};
function montar(){
$('ups').innerHTML=UPS.map(([i,n,d,h,c,g],k)=>`${!k||!g!=!UPS[k-1][5]?`<h3 class="uh">${g?'Com ouro':'De graça'}</h3>`:''}<div class="ui"><input type="checkbox" id="u-${i}" data-c="up_${i}"><label for="u-${i}"><b>${n}</b><span>${i=='wf'?falhas()||d:d}</span></label><div>${UI[i]?`<div class="chs">${UI[i].map(x=>wh(x,'','mini')).join('')}</div>`:''}${h}<em>${c[0].toUpperCase()+c.slice(1)}</em></div></div>`).join('');
$('items').innerHTML=CG.map(([h,ids])=>`<section><h3>${h}</h3>${ids.map(i=>{const c=C.find(c=>c[0]==i);return ck('c-'+i,i,c[1],h[0]=='S'?'':ULT?.checklist?.[i]||c[2],CI[i]?`<a class="wi ic" href="https://www.wowhead.com/forever/item=${IT[CI[i]][0]}" target="_blank" rel="noopener" aria-label="${CI[i]} no Wowhead">${pic(CI[i])}</a>`:'')}).join('')}</section>`).join('');
if(!ULT){for(const v of['logs','grupo','classes'])$('v-'+v).innerHTML='<h2>Não consegui carregar a raid</h2><p class="lead">O plano dos bosses continua funcionando, com durações de exemplo. Confira a internet e recarregue a página.</p>';$('comp').hidden=true;return}
logs();grupo();classes();comparar();
$('bd').textContent=com('gear')?`Marque o que já tem; o que estava no seu log de ${dx(com('gear'))} já vem marcado. `:'Marque o que já tem. ';
}
function logs(){
const ks=Object.entries(ULT.kills).sort((a,b)=>b[1].parse-a[1].parse),po=ULT.pocao||{nome:'',dura:20},ant=id=>minhas().slice(1).find(r=>r.kills[id]?.parse!=null)?.kills[id].parse;
const cp=ks.filter(([id])=>ant(id)!=null),sb=cp.filter(([id,k])=>k.parse>ant(id)).length,md=a=>Math.round(a.reduce((s,k)=>s+k.parse,0)/a.length);
$('lt').textContent=cp.length?`Seu parse subiu em ${sb} de ${cp.length} ${cp.length==1?'boss':'bosses'}`:`${ks.length} kills em ${ULT.zona}`;
$('ll').innerHTML=`${ULT.zona}, ${dx(ULT)}: ${ks.length} kills, parse médio ${md(ks.map(x=>x[1]))}. ${cp.length?'Ao lado de cada parse, a diferença para a sua kill anterior. ':''}<a href="${link(ULT)}">Abrir o log</a>`;
$('fx').innerHTML=(ULT.destaques||[]).map(d=>`<div><h3>${d.titulo}</h3><p>${d.texto}</p></div>`).join('');
$('pk').textContent=`Poção${po.nome?` (${po.nome}, ${po.dura} s)`:''}`;
$('lrs').innerHTML=ks.map(([id,k])=>{const t=k.duracao,e=k.execute,dw=k.deathWish||[],rk=k.recklessness||[],pt=k.pocao||[],a=ant(id),df=a==null?'':`<sup class="${k.parse<a?'dn':''}">${k.parse<a?'−':'+'}${Math.abs(k.parse-a)}</sup>`;
return`<div class="lr"><div><span class="num">${k.parse}</span>${df}</div><div><strong>${nome(id)}</strong><small>${f(t)}, ${k.dps} de DPS</small></div><div class="tr" role="img" aria-label="Death Wish em ${dw.map(f).join(' e ')}${rk.length?'; Recklessness em '+rk.map(f):''}${pt.length?'; poção em '+pt.map(f).join(' e '):'; sem poção'}"><div class="z" style="${e?`left:${e/t*100}%;right:0`:'left:52.4%;width:31.3%'}"></div>${bars(dw,30,t,'var(--red)','dw')}${bars(rk,15,t,'var(--bone)','rk')}${bars(pt,po.dura,t,'var(--pot)','pot')}</div><p>${k.leitura||''}</p></div>`}).join('');
// historico: as 5 ultimas raids da mesma zona, da mais antiga para a mais nova
const hs=minhas().filter(r=>r.zona==ULT.zona).slice(0,5).reverse(),bs=B.filter(b=>hs.some(r=>r.kills[b.id]));$('hz').hidden=hs.length<2;
$('hi').innerHTML=`<thead><tr><th scope="col">Boss</th>${hs.map(r=>`<th scope="col"><a href="${link(r)}" aria-label="Log de ${dx(r)}">${dm(r)}</a></th>`).join('')}</tr></thead><tbody>${bs.map(b=>`<tr><th scope="row">${b.name}</th>${hs.map(r=>`<td>${r.kills[b.id]?.parse??'<span aria-label="sem kill">–</span>'}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">Média das kills</th>${hs.map(r=>`<td>${md(Object.values(r.kills))}</td>`).join('')}</tr></tfoot>`;
}
function grupo(){
const g=ULT.grupo,ks=Object.entries(ULT.kills).filter(([,k])=>k.semWindfury).sort((a,b)=>buracos(b[1])-buracos(a[1])),n=ks.filter(([,k])=>k.semWindfury.length&&!k.windfuryDuvida).length;
if(!g||!ks.length){$('v-grupo').innerHTML=`<h2>Sem dados do grupo nesta raid</h2><p class="lead">${ULT.zona}, ${dx(ULT)}.</p>`;return}
const ex=ks.filter(([,k])=>semNoExecute(k)).map(([id])=>curto(id)),pc=Math.round(ks.reduce((s,[,k])=>s+buracos(k),0)/ks.reduce((s,[,k])=>s+k.duracao,0)*100);
$('gt').textContent=n?`Windfury falhou em pelo menos ${n} das ${ks.length} kills`:`Windfury sem falha confirmada nas ${ks.length} kills`;
$('gl').textContent=`Só a última raid: ${ULT.zona}, ${dx(ULT)}.`;
$('gn').innerHTML=[['até '+pc+'%','do tempo sem o buff'],[ex.length,(ex.length==1?'Execute':'Executes')+' sem o buff'+(ex.length?': '+lista(ex):'')],...(g.numeros||[])].map(([a,b])=>`<div><span class="num">${a}</span>${b}</div>`).join('');
$('wfs').innerHTML=ks.map(([id,k])=>{const g=k.semWindfury,t=k.duracao,e=k.execute,s=buracos(k),bad=semNoExecute(k);return`<div class="wf"><strong>${nome(id)}</strong><div class="tr" role="img" aria-label="${g.length?'Sem Windfury: '+g.map(([x,y])=>f(x)+' a '+f(y)).join(' e '):'Sem falha longa'}">${g.map(([x,y])=>`<div class="g ${k.windfuryDuvida?'du':''}" style="left:${x/t*100}%;width:${(y-x)/t*100}%"></div>`).join('')}${e?`<div class="ex" style="left:${e/t*100}%"></div>`:''}</div><span class="${bad?'bad':''}">${s?f(s)+' sem'+(bad?', no Execute':k.windfuryDuvida?', '+k.windfuryDuvida:''):'sem falha longa'}</span></div>`}).join('');
$('asks').innerHTML=g.pedidos.map(({nome:n,quem:w,porque:d,mensagem:m})=>`<div class="ask"><div><h3>${n}<small>${w}</small></h3><p>${d}</p></div><div class="msg"><p>${m}</p><button class="btn" data-ask="1">Copiar mensagem</button></div></div>`).join('');
$('gb').innerHTML=(g.bom||[]).map(([a,b])=>`<div><b>${a}</b><span class="dim">${b}</span></div>`).join('');$('gp').innerHTML=g.suaParte||'';$('gs').hidden=!g.suaParte;
}
function comparar(){
const r=com('comparacao'),c=r?.comparacao,k=c&&(c.boss?r.kills[c.boss]:c.texto);$('comp').hidden=!k;if(!k)return;
$('ct').textContent=c.titulo;$('cl').innerHTML=(c.texto||`DPS por fonte no ${nome(c.boss)}. Você em ${f(k.duracao)}, com ${k.dps} de DPS; um ${c.topo.quem} em ${f(c.topo.duracao)}, com <a href="${c.topo.link}">${c.topo.dps}</a>.`)+velha(r);$('cq').textContent=c.rotulo||'Top 30';
const m=Math.max(...c.fontes.flatMap(x=>x.slice(1)))/100;
$('cmp').innerHTML=c.fontes.map(([n,a,b])=>`<div class="cmp"><strong>${n}</strong><i style="width:${a/m}%"></i><em>${a}</em><i class="a" style="width:${b/m}%"></i><em>${b}</em></div>`).join('');
}
// ---------- aba Classes: cada DPS da raid contra a mesma spec
const CLS={Druid:['Druida','#ff7c0a'],Hunter:['Hunter','#aad372'],Mage:['Mago','#3fc7eb'],Paladin:['Paladino','#f48cba'],Priest:['Priest','#fff'],Rogue:['Rogue','#fff468'],Shaman:['Xamã','#0070dd'],Warlock:['Warlock','#8788ee'],Warrior:['Warrior','#c69b6d']};
const spec=j=>`${CLS[j.classe]?.[0]||j.classe} ${j.spec.replace('BeastMastery','Beast Mastery')}`;
function classes(){
 const r=com('classes'),c=r?.classes;
 if(!c){$('v-classes').innerHTML='<h2>Ainda não há comparação por classe</h2><p class="lead">Ela aparece aqui depois do próximo log.</p>';return}
 const j=c.jogadores.find(x=>x.nome==st.jog)||c.jogadores[0],m=Math.max(...j.fontes.flatMap(x=>x.slice(1)))/100,d=Math.round((j.topo/j.dps-1)*100);
 $('jl').innerHTML=`Os DPS da raid de ${dx(r)}, cada um ao lado de jogadores da mesma spec com parse de 90 a 100, nos mesmos bosses. O número é o parse médio nessas kills. <a href="${link(r)}">Abrir o log</a>`;
 $('js').innerHTML=c.jogadores.map(x=>`<button data-jog="${x.nome}" aria-pressed="${x==j}"><i style="background:${CLS[x.classe]?.[1]||'var(--dim)'}"></i><b>${x.nome}</b><small>${spec(x)}</small><span class="num" aria-label="parse ${x.parse}">${x.parse}</span></button>`).join('');
 $('jg').innerHTML=`<h2>${j.nome}</h2><p class="lead">${spec(j)}: ${j.dps} de DPS em ${j.kills} kills, contra ${j.topo} de ${j.comparadas} kills do grupo comparado${d>0?`, ${d}% a mais`:''}.${j.nota?' '+j.nota:''}</p>
<div class="jd"><section><h3>DPS por fonte</h3><div class="key" style="margin-top:14px"><span><i style="background:var(--war)"></i>${j.nome}</span><span><i style="background:var(--bone)"></i>${c.rotulo}</span></div>${j.fontes.map(([n,a,b])=>`<div class="cmp"><strong>${n}</strong><i style="width:${a/m}%"></i><em>${a}</em><i class="a" style="width:${b/m}%"></i><em>${b}</em></div>`).join('')}</section>
<section><div><h3>O que melhorar</h3><ol>${j.melhorar.map(([a,b])=>`<li><b>${a}</b><span class="dim">${b}</span></li>`).join('')}</ol></div><div><h3>Pontos fortes</h3><ul>${j.fortes.map(([a,b])=>`<li><b>${a}</b><span class="dim">${b}</span></li>`).join('')}</ul></div></section></div>`;
}
let cur;
function draw(){
 const b=boss(),t=T(),s=S[st.spec],p=cur=plan();
 document.querySelectorAll('[data-spec]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.spec==st.spec));
 if($('scene').dataset.r!=b.raid){$('scene').innerHTML=SALA(b.raid);$('scene').dataset.r=b.raid}
 $('raid').textContent=b.raid;$('pick').innerHTML=b.name+'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8l8 8 8-8"/></svg>';
 $('meta').textContent=f(t)+(st.dur[b.id]?', duração que você ajustou':b.log?', sua kill de '+b.log:b.grp?', kill do seu grupo em '+b.grp:b.id=='wildking'?', duração vinda de um guia':', duração de exemplo')+(b.q?`. Parse ${b.q}`:'');
 $('gr').innerHTML=RAIDS.map(r=>`<section><h3>${r}</h3>${B.filter(x=>x.raid==r).map(x=>`<button data-boss="${x.id}" aria-pressed="${x==b}"><span>${x.name}</span><small>${x.q||''}</small></button>`).join('')}</section>`).join('');
 $('dur').max=b.max;$('dur').value=t;$('durt').textContent=f(t);$('axe').textContent=(b.a=='stun'?'Stun em '+f(W()):jw()?'+20% de dano em '+f(W()):'Execute em '+f(b.ex*t))+', fim em '+f(t);
 $('winf').hidden=!jw();$('winl').textContent='Quando começa '+(b.a=='stun'?'o Dreamless Waking':'a Unstable Possession');$('win').max=t-15;$('win').value=W();$('wint').textContent=f(W());
 $('race').value=st.race;$('reck').checked=st.reck;$('cd').innerHTML=b.cd;
 const jan=jw(),wl=W()/t*100,z=jan?`<div class="z" style="left:${wl}%;width:${b.a=='stun'?1000/t:Math.min(31.3,100-wl)}%">${b.a=='stun'?'':'+20%'}</div>`:`<div class="z" style="left:${b.ex*100}%;right:0"></div>`;
 $('pl').innerHTML=z+(p.air?'<div class="z air" style="left:35%;width:25%">No ar</div>':'')+(b.a=='30'?[30]:b.m||[]).map(x=>`<div class="mk" style="left:${100-x}%">${x}%</div>`).join('')+p.L.filter(l=>l.k!='br').map(l=>bars(l.t,l.d,t,l.c,l.k)).join('');
 $('seq').innerHTML=p.ev.map(e=>`<li><span class="num${e.g&&/[a-z]{4}/i.test(e.g[0])?' wd':''}">${e.g?e.g[0]:f(e.t)}</span><div><div class="it">${e.n.map(n=>KC[n]?`<span><span style="color:${KC[n][1]}">${ic(KC[n][0])}</span>${n[0].toUpperCase()+n.slice(1)}</span>`:'<span>Trinkets</span>').join('')}</div><div class="dim">${why(e,p)}</div></div></li>`).join('');
 const sk=SK[b.id]||[],row=([n,e,w,k])=>`<div class="sk"><div><b>${n}</b>${TG[k]?`<span class="tag">${TG[k]}</span>`:''}<small>${e}</small></div><div>${w}</div></div>`,G=(h,ks)=>{const a=sk.filter(x=>ks.includes(x[3]));return a.length?`<div class="sg"><h4>${h}</h4>${a.sort((x,y)=>ks.indexOf(x[3])-ks.indexOf(y[3])).map(row).join('')}</div>`:''},o=sk.filter(x=>x[3]=='n');
 $('sks').innerHTML=`<h3>Skills do boss</h3>${G('Sua parte','ifab')}${G('Posição e cuidado','sd')}${o.length?`<details class="more"><summary>${o.length==1?'Mais 1 skill':'Mais '+o.length+' skills'} sem ação direta sua</summary>${o.map(row).join('')}</details>`:''}<details class="more"><summary>Resumo: faça e evite</summary><div class="fe"><div><strong>Faça</strong><ul>${li(b.d)}</ul></div><div class="no"><strong>Evite</strong><ul>${li(b.n)}</ul></div></div></details>`;
 const rr=com('rotacao'),ro=rr?.rotacao[st.spec];
 $('vs').innerHTML=ro?.linhas?`<h3>${ro.titulo}</h3><div class="vh"><span></span><span>Você</span><span>${ro.coluna||'Topo'}</span></div>${ro.linhas.map(x=>`<div class="vr${x.pior?' w':''}"><span>${x.nome}</span><b>${x.voce}</b><b>${x.topo}</b></div>`).join('')}<p class="dim">${ro.nota}${velha(rr)}</p>`:'';$('rt').textContent=s.n;$('rs').textContent=s.s;
 $('rb').innerHTML=s.r.map(([x,n,c])=>`<i class="${c}" style="left:${x}%"><span${x>80?' style="transform:translateX(-82%)"':''}>${n}</span></i>`).join('');$('rb').setAttribute('aria-label','Barra de Rage de 0 a 100. '+s.r.map(x=>x[1]).join(', '));
 $('st').innerHTML=s.st.map(([n,d])=>`<li><div><b>${n}</b><span class="dim">${d+(ro?.frases?.[n]?'. '+ro.frases[n]:'')}</span></div></li>`).join('');$('ex').textContent=s.ex;$('mt').innerHTML=Array.isArray(s.mt)?s.mt.map(([a,b])=>`<span class="mo"><b>${a}</b>${b}</span>`).join('')+`<span class="mo dim">${s.mn}</span>`:s.mt;$('er').innerHTML=ro?.erro||s.er;
 bis();count();tick();
}
function bis(){
 const b=BIS[st.spec],ge=com('gear')?.gear||{},one=(n,o,m,id)=>`<div class="ln">${wh(n,o+(IT[n][3]?`. <span class="nb">Item level ${IT[n][3]}</span>`:''),m?'fm':'')}<input type="checkbox" id="${id}" aria-label="Já tenho ${n}" data-c="bis_${n}" ${has('bis_'+n)?'checked':''}></div>`,
 it=([n,o,m,n2,o2],c,i)=>`<div><span class="bl">${c?'Antes da raid':'Raid'}</span>${one(n,o,m,`b${c}-${i}`)}${n2?one(n2,o2,/Stillwind|Decay|Gloomlurker/.test(o2),`d${c}-${i}`):''}</div>`;
 $('bn').textContent=b.n;$('bs').textContent=b.s;$('bw').hidden=!!PHOTO;
 $('bl').innerHTML='<div class="bi bt"><div>Slot e peça do seu log</div><div>Raid</div><div>Antes da raid</div></div>'+b.l.map(([s,a,c],i)=>{const h=ge[s];return`<div class="bi"><div><h3>${s}</h3>${h?`<span class="bl">No seu log</span>${IT[h]?wh(h,'Item level '+IT[h][3],'mini'):`<b>${h}</b>`}`:''}</div>${it(a,0,i)}${a==c?'<div class="dim same"><span class="bl">Antes da raid</span>O mesmo</div>':it(c,1,i)}</div>`}).join('');
}
function bisn(){const l=BIS[st.spec].l,all=l.flatMap(x=>[[x[1][0],x[1][1],x[1][2]],...(x[1][3]?[[x[1][3],x[1][4],1]]:[])]),g=all.filter(x=>x[2]&&!has('bis_'+x[0]));$('bc').textContent=l.filter(x=>has('bis_'+x[1][0])||x[1][3]&&!/Transição/.test(x[1][4])&&has('bis_'+x[1][3])).length+' de '+l.length;
 $('bf').innerHTML=g.length?g.map(x=>wh(x[0],x[1].split(/\.|, e uma/)[0])).join(''):'<p>Você já tem tudo o que cai dos bosses que mata.</p>'}
function count(){bisn();const lf=UPS.filter(u=>!st.chk['up_'+u[0]]);$('upg').textContent='~'+lf.reduce((a,u)=>a+u[5],0)+'g';$('upn').textContent=(UPS.length-lf.length)+' de '+UPS.length;const n=C.filter(c=>st.chk[c[0]]).length;$('cn').textContent=`${n} de ${C.length}`;$('pbar').style.width=n/C.length*100+'%'}
let tm;
function tick(){
 const on=!!st.t0;clearInterval(tm);$('pl').classList.toggle('on',on);$('cue').hidden=!on;$('go').textContent=on?'Parar e zerar':'Iniciar luta';if(!on)return;
 const step=()=>{const s=(Date.now()-st.t0)/1000,t=T();if(s>1200){st.t0=0;save();return tick()}
 $('pl').style.setProperty('--p',Math.min(100,s/t*100)+'%');$('clk').textContent=f(Math.floor(s))+' / '+f(t);
 const ev=cur.ev,i=ev.findIndex(e=>e.g||e.t>=s-4),e=ev[i],fin=!!e?.g,now=e&&!fin&&e.t<=s;$('cue').classList.toggle('now',!!now);
 $('nx').textContent=fin?ev.slice(i).filter(e=>e.g).map(e=>e.g[0]+': '+e.n.join(' + ')).join('. '):e?e.n.join(' + '):s<t?'Execute até o fim':'Passou da duração prevista';$('nin').textContent=fin?'perto de '+f(e.t):e?(now?'agora':'em '+f(Math.ceil(e.t-s))):'';$('cue').classList.toggle('fin',fin);
 const x=boss().ex*t;$('wfr').hidden=!(s<6||s>x-22&&s<x-4);
 [...$('seq').children].forEach((l,j)=>{l.classList.toggle('past',!ev[j].g&&ev[j].t<s-4);l.classList.toggle('cur',fin?j>=i:j==i)})};
 step();tm=setInterval(step,250);
}
function route(){const h=location.hash.slice(1),v=VW.some(x=>x[0]==h)?h:'boss';VW.forEach(([i])=>$('v-'+i).hidden=i!=v);document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});
const up=o=>{const op=[...document.querySelectorAll('#sks details')].map(d=>d.open);Object.assign(st,o);save();draw();if(!o.boss)document.querySelectorAll('#sks details').forEach((d,i)=>d.open=!!op[i])},setD=x=>up({dur:{...st.dur,[st.boss]:Math.max(60,Math.min(boss().max,x))}}),go=n=>up({boss:B[(B.indexOf(boss())+n+B.length)%B.length].id,t0:0});
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.ask){const b=e.target.closest('button');navigator.clipboard.writeText(b.previousElementSibling.textContent).then(()=>b.textContent='Copiada',()=>b.textContent='Não deu para copiar').finally(()=>setTimeout(()=>b.textContent='Copiar mensagem',1800))}if(d.jog){st.jog=e.target.closest('button').dataset.jog;save();classes();[...$('js').children].find(x=>x.dataset.jog==st.jog)?.focus({preventScroll:true});if($('jg').getBoundingClientRect().top>innerHeight*.7)$('jg').scrollIntoView()}if(d.spec)up({spec:d.spec});if(d.boss){$('dlg').close();if(d.boss!=st.boss)up({boss:d.boss,t0:0})}});
$('pick').onclick=()=>$('dlg').showModal();$('dx').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target==$('dlg'))$('dlg').close()};$('prev').onclick=()=>go(-1);$('nextb').onclick=()=>go(1);
$('dur').oninput=e=>setD(+e.target.value);$('less').onclick=()=>setD(T()-15);$('more').onclick=()=>setD(T()+15);$('win').oninput=e=>up({win:{...st.win,[st.boss]:+e.target.value}});
$('race').onchange=e=>up({race:e.target.value});$('reck').onchange=e=>up({reck:e.target.checked});$('go').onclick=()=>up({t0:st.t0?0:Date.now()});$('half').onclick=()=>setD(Math.round((Date.now()-st.t0)/500/5)*5);
document.addEventListener('change',e=>{const c=e.target.dataset.c;if(c){st.chk={...st.chk,[c]:e.target.checked};document.querySelectorAll('[data-c]').forEach(x=>{if(x.dataset.c==c)x.checked=e.target.checked});save();count()}});
$('clr').onclick=()=>{st.chk=Object.fromEntries(Object.entries(st.chk).filter(([k])=>/^(up|bis)_/.test(k)));sync();save();count()};
$('copy').onclick=async()=>{const x=`${boss().name}, ${st.spec=='fury'?'Fury':'Arms'}, ${f(T())}\n`+cur.ev.map(e=>(e.g&&e.g[0]!=f(e.t)?`${e.g[0]} (perto de ${f(e.t)})`:f(e.t))+' '+e.n.join(' + ')).join('\n');let ok=1;try{await navigator.clipboard.writeText(x)}catch(e){ok=0}$('copy').textContent=ok?'Copiado':'Não deu para copiar';setTimeout(()=>$('copy').textContent='Copiar plano',1800)};
const sync=()=>document.querySelectorAll('[data-c]').forEach(e=>e.checked=!!has(e.dataset.c));
const start=d=>{try{load(JSON.parse(localStorage.getItem(KEY)))}catch(e){}load(d);if(ULT)classes();sync();route();draw();window.claude?.hot?.snapshot?.(()=>st)};
(async()=>{
 try{RA=esc(await Promise.all((await ler('raids/index.json')).map(n=>ler('raids/'+n)))).sort((a,b)=>b.data.localeCompare(a.data))}catch(e){console.error(e)}
 preparar();montar();
 window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
 if(PHOTO){window.whTooltips={colorLinks:false,iconizeLinks:false,renameLinks:false};document.body.append(Object.assign(document.createElement('script'),{src:'https://wow.zamimg.com/js/tooltips.js'}))}
 else ler('privado.json').then(p=>$('pv').innerHTML=` Explicações completas no <a href="${esc(p.guia)}">guia em texto</a>.`,()=>{}); // só existe na página privada
})();
