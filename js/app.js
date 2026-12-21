/* feelik treinos: a tela. Depende de fichas.js (P, FASES, DICAS...) e esportes.js (ESP, gerarPlano...). */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>ds(new Date());
const addD=(s,k)=>{const d=pd(s);d.setDate(d.getDate()+k);return ds(d)};
const segOf=s=>addD(s,-((pd(s).getDay()+6)%7));
const fmtD=s=>pd(s).toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'}).replace('.','');
const DIAS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const mmss=s=>Math.floor(s/60)+':'+pad(s%60);
const APP_URL=location.href.split('#')[0];

const ENERGIA=[['puxado','Puxado','Pode ir com tudo hoje: tente subir a carga em um ou dois exercícios.'],['normal','No ritmo',''],['leve','Leve','Hoje é dia leve: mesma quantidade de séries (só os exercícios de 4 séries ficam com 3), com a carga da última vez e 3 ou 4 repetições sobrando. Ainda conta.']];
const ESFORCO=[[2,'Muito leve'],[4,'Leve'],[6,'Moderado'],[8,'Puxado'],[10,'Máximo']];
const RPE_ENERGIA={leve:4,normal:6,puxado:8};
P.perfil1.glic=true;
/* fichas feitas à mão: no app próprio (config semExemplos) ninguém começa com elas */
const BASE=window.FEELIK_CONFIG?.semExemplos?{}:P;

/* ---------- estado ---------- */
let db=null,sess={},cfg={},perfDocs={},atv={},hab={},who='perfil1',tab='hoje',dData=today(),dTr=null,wOff=0,pFase=null,cur=null,pend=null,dirty=false;
try{who=localStorage.getItem('treino.who')||'perfil1'}catch(e){}
let PR={...BASE};
function montarPerfis(){
  PR={};
  for(const k of Object.keys(BASE)){const b=perfDocs[k]?.briefing;PR[k]=b?mesclarPlano(P[k],b):P[k]}
  for(const[id,d] of Object.entries(perfDocs))if(!BASE[id]&&d.briefing)PR[id]=gerarPlano(d.briefing,d.nome);
  if(!PR[who])who=Object.keys(PR)[0]||null;
}
const ordemPerfis=()=>[...Object.keys(BASE),...Object.keys(PR).filter(k=>!BASE[k]).sort((a,b)=>(perfDocs[a].criado||0)-(perfDocs[b].criado||0))];
const brief=(p=who)=>perfDocs[p]?.briefing||null;
{const h=location.hash.slice(1);if(BASE[h])who=h}

const inicio=()=>cfg.inicio||'2026-12-21';
const semNum=d=>Math.round((pd(segOf(d))-pd(segOf(inicio())))/6048e5);
const faseDe=d=>{const w=semNum(d);return w<4?0:w<8?1:2};
const faseTxt=d=>{const w=semNum(d);if(w<0)return 'Começa '+fmtD(inicio());if(w>=12)return 'Ciclo concluído';return FASES[faseDe(d)].curto+' · semana '+(w%4+1)+' de 4'};
const planDia=(p,d)=>PR[p].semana[pd(d).getDay()]||null;
const sid=(p,d,t)=>p+'_'+d+'_'+t;
const mine=()=>Object.values(sess).filter(s=>s.pessoa===who);
const minhasAtv=()=>Object.values(atv).filter(a=>a.pessoa===who);
const fez=s=>s&&(s.concluido||Object.values(s.itens||{}).some(x=>x.feito||(x.sets||0)>0));
const diasFeitos=(p,a,b)=>new Set([...Object.values(sess).filter(s=>s.pessoa===p&&s.data>=a&&s.data<=b&&fez(s)).map(s=>s.data),...Object.values(atv).filter(x=>x.pessoa===p&&x.data>=a&&x.data<=b).map(x=>x.data)]);
const itensDe=(p,t,d)=>PR[p].treinos[t]?.fases[faseDe(d)]||[];
const nSets=it=>{const s=it[2];if(!s)return 0;return cur&&cur.energia==='leve'&&s>3?s-1:s};
const exFeito=it=>{const x=cur.itens[it[0]]||{};return !!x.feito||(nSets(it)>0&&(x.sets||0)>=nSets(it))};
const rotulo=(p,t)=>{if(!t)return '–';if(/^[A-E]$/.test(t))return t;const m={cardio:'Bike',pilates:'Pilates',livre:'Livre'};return m[t]||(PR[p].treinos[t]?.nome||t).split(' ')[0]};

/* dicas: a do próprio exercício, a do mesmo exercício em outra fase, ou a padrão */
const tipCache=new WeakMap();
function tipsDe(p){const pr=PR[p];if(tipCache.has(pr))return tipCache.get(pr);const m={};for(const t of Object.values(pr.treinos))for(const f of t.fases)for(const e of f)if(e[5]&&!m[e[0]])m[e[0]]=e[5];tipCache.set(pr,m);return m}
const dicaDe=(e,p=who)=>e[5]||tipsDe(p)[e[0]]||DICAS[e[0]]||'';

/* ---------- navegação ---------- */
const TABS=['hoje','treino','time','hist','plano'];
function show(t){tab=t;for(const x of TABS){$('v-'+x).hidden=x!==t;$('t-'+x).setAttribute('aria-selected',String(x===t))}draw(true)}
for(const t of TABS)$('t-'+t).onclick=()=>show(t);
function setWho(p){if(!PR[p])return;flush();stopRest();who=p;dTr=null;pFase=null;try{localStorage.setItem('treino.who',p)}catch(e){}history.replaceState(null,'','#'+p);renderWho();draw(true)}
function renderWho(){
  $('whoG').innerHTML=ordemPerfis().map(k=>`<button data-w="${esc(k)}" aria-pressed="${k===who}">${esc(PR[k].nome)}</button>`).join('')+'<button data-novo="1" aria-label="Novo perfil" title="Novo perfil">+</button>';
}
$('whoG').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.novo)abrirBriefing(null);else setWho(b.dataset.w)});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(PR[h]&&h!==who)setWho(h)});

/* ---------- a semente (sistema de crescimento feelik) ---------- */
const LEAF='M0 0 C -22 -10 -28 -52 0 -74 C 28 -52 22 -10 0 0 Z';
const STAGES=[
 {min:0,nome:'Semente',say:'Você começou. Um passo de cada vez já conta.',svg:'<ellipse cx="100" cy="180" rx="27" ry="40" fill="#86C79A" transform="rotate(-10 100 180)"/><path d="M100 150 C 96 138 100 128 108 122 C 108 134 106 144 100 150 Z" fill="#9BD6A7"/>'},
 {min:4,nome:'Broto',say:'Pegando o ritmo. No seu tempo.',svg:`<path d="M100 216 C 99 196 100 184 100 168" stroke="#86C79A" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${LEAF}" transform="translate(100,170) rotate(-34) scale(.8)" fill="#86C79A"/><path d="${LEAF}" transform="translate(100,170) rotate(34) scale(.8)" fill="#9BD6A7"/>`},
 {min:16,nome:'Plantinha',say:'Virou hábito. Isso é seu.',svg:`<path d="M100 216 C 97 180 100 156 100 116" stroke="#86C79A" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${LEAF}" transform="translate(100,116) rotate(-26)" fill="#86C79A"/><path d="${LEAF}" transform="translate(100,116) rotate(26)" fill="#9BD6A7"/><path d="${LEAF}" transform="translate(100,162) rotate(-64) scale(0.7)" fill="#86C79A"/><path d="${LEAF}" transform="translate(100,162) rotate(64) scale(0.7)" fill="#9BD6A7"/>`},
 {min:40,nome:'Árvore',say:'Você floresceu.',svg:'<path d="M100 216 C 98 188 100 172 100 150" stroke="#86C79A" stroke-width="18" fill="none" stroke-linecap="round"/><g fill="#86C79A"><circle cx="100" cy="104" r="46"/><circle cx="66" cy="120" r="30"/><circle cx="134" cy="120" r="30"/></g><g fill="#9BD6A7"><circle cx="86" cy="82" r="26"/><circle cx="118" cy="86" r="22"/></g>'}
];
let lastStage=-1;
function renderHero(){
  const p=PR[who],hj=today(),seg=segOf(hj);
  const total=diasFeitos(who,'0000-00-00','9999-99-99').size;
  let i=0;while(i<STAGES.length-1&&total>=STAGES[i+1].min)i++;
  const st=STAGES[i],nx=STAGES[i+1],pr=nx?(total-st.min)/(nx.min-st.min):1;
  if(i!==lastStage||$('plant').dataset.w!==who){$('plant').innerHTML=`<svg viewBox="0 0 200 240" role="img" aria-label="${st.nome}">${st.svg}</svg>`;lastStage=i;$('plant').dataset.w=who}
  $('ringC').style.strokeDashoffset=String(552.9*(1-Math.max(.02,pr)));
  $('heroE').innerHTML=esc(st.nome)+(nx?` <span>· faltam ${nx.min-total} para ${nx.nome.toLowerCase()}</span>`:'');
  $('heroV').textContent=total+(total===1?' dia ativo':' dias ativos');
  const t=planDia(who,hj),feitoHoje=diasFeitos(who,hj,hj).size;
  $('heroS').textContent=feitoHoje?'Hoje já conta. '+st.say:t&&t!=='livre'&&p.treinos[t]?'Hoje: '+p.treinos[t].nome+'.':!t?'Hoje é descanso. Recuperar também é treino.':st.say;
  const fe=diasFeitos(who,seg,addD(seg,6));
  $('heroWk').innerHTML=Array.from({length:7},(_,k)=>{const d=addD(seg,k);return `<div class="${fe.has(d)?'ok':planDia(who,d)?'pl':''} ${d===hj?'hj':''}"><i></i>${DIAS[pd(d).getDay()].slice(0,1)}</div>`}).join('');
}

/* ---------- registro de atividade (usado no Hoje e no Time) ---------- */
const nomeEsp=k=>ESP[k]?.nome||k;
function formAtv(px,botao,comTexto){return `<div class="card form"><div class="two"><div><label class="lbl" for="${px}Esp">Atividade</label><select id="${px}Esp">${ESP_GRUPOS.map(g=>`<optgroup label="${g}">${Object.entries(ESP).filter(([,e])=>e.g===g).map(([k,e])=>`<option value="${k}"${k===(espHoje()||'musculacao')?' selected':''}>${esc(e.nome)}</option>`).join('')}</optgroup>`).join('')}</select></div>
   <div><label class="lbl" for="${px}Min">Minutos</label><input id="${px}Min" inputmode="numeric" placeholder="60"></div></div>
   <div class="field"><span class="lbl">Esforço</span><div class="chips eff" id="${px}Rpe">${ESFORCO.map(([v,l])=>`<button data-rpe="${v}" aria-pressed="${v===6}">${l}</button>`).join('')}</div></div>
   <div class="two field"><div><label class="lbl" for="${px}Km">Distância (opcional)</label><input id="${px}Km" inputmode="decimal" placeholder="km"></div><div><label class="lbl" for="${px}Nota">${comTexto?'Legenda':'Nota (opcional)'}</label><input id="${px}Nota" placeholder="${comTexto?'Ex.: areia pesada hoje':'Ex.: 3 sets, ganhei 2'}"></div></div>
   <div class="field"><label class="foto" for="${px}Foto"><input type="file" accept="image/*" id="${px}Foto" data-foto="${px}"><span id="${px}FotoL">Adicionar foto (opcional)</span></label><img id="${px}Prev" class="prev" alt="" hidden></div>
   <button class="cta" data-salvar="${px}">${botao}</button><div class="status" id="${px}St" aria-live="polite"></div></div>`}
function espHoje(){const t=planDia(who,today()),tr=t&&PR[who].treinos[t];return tr?.esporte||(tr?'musculacao':null)}
const fotoSel={};
document.addEventListener('change',e=>{const px=e.target.dataset?.foto;if(!px)return;const f=e.target.files?.[0];fotoSel[px]=f||null;const p=$(px+'Prev');
  if(f){p.src=URL.createObjectURL(f);p.hidden=false;$(px+'FotoL').textContent='Trocar foto'}else{p.hidden=true;$(px+'FotoL').textContent='Adicionar foto (opcional)'}});
document.addEventListener('click',async e=>{
  const r=e.target.closest('[data-rpe]');if(r){for(const x of r.parentNode.children)x.setAttribute('aria-pressed',String(x===r));return}
  const sv=e.target.closest('[data-salvar]');if(sv){sv.disabled=true;try{await salvarAtv(sv.dataset.salvar)}finally{sv.disabled=false}}
});
async function salvarAtv(px){
  const st=$(px+'St'),msg=(t,err)=>{const s=$(px+'St');if(s){s.textContent=t;s.className='status'+(err?' err':'')}};
  const min=num($(px+'Min').value);if(!min||min<=0){msg('Diga quantos minutos.',1);return}
  const rpe=+([...$(px+'Rpe').children].find(x=>x.getAttribute('aria-pressed')==='true')?.dataset.rpe||6);
  const id=who+'_'+Date.now().toString(36),a={id,pessoa:who,data:today(),esporte:$(px+'Esp').value,min:Math.round(min),rpe,km:$(px+'Km').value.trim(),nota:$(px+'Nota').value.trim(),criado:Date.now()};
  const f=fotoSel[px];
  if(f){msg('Enviando a foto…');try{const fs=await FK.fotos();if(!fs)throw{code:'sem_permissao'};const u=await fs.upload(f);a.foto={id:u.id,url:u.url}}catch(x){msg('A foto não foi enviada ('+(x.code||x.message||'erro')+'). O registro vai sem ela.',1)}}
  fotoSel[px]=null;atv[id]=a;draw(true);renderHero();
  if(!db){aviso(px+'St');return}
  try{await db.doc('atividades/'+id).set(a);msg('Registrado. Conta para a semana e para o time.');
    FK.conta?.avisarTime?.(PR[who].nome+' treinou',nomeEsp(a.esporte)+' · '+a.min+' min'+(a.nota?' · '+a.nota:''))}
  catch(x){msg('Não salvou ('+(x.code||'erro')+').',1)}
}

/* ---------- time: desafio com meta coletiva, ranking e feed ---------- */
let times={},reacoes={},coments={},timeSel=null,timeNovo=false;
const REACOES=['💪','🔥','👏'];
function minutosDia(p,d){let m=0,ativo=false;for(const s of Object.values(sess))if(s.pessoa===p&&s.data===d&&fez(s)){m+=num(s.min)||50;ativo=true}for(const a of Object.values(atv))if(a.pessoa===p&&a.data===d){m+=a.min;ativo=true}return ativo?m:-1}
function placar(t){const hj=today(),fim=t.fim<hj?t.fim:hj,rows=[];
  for(const p of t.membros||[]){if(!PR[p]&&!perfDocs[p])continue;let pts=0,dias=0,min=0;
    for(let d=t.inicio;d<=fim;d=addD(d,1)){const m=minutosDia(p,d);if(m<0)continue;dias++;min+=m;pts+=1+Math.min(3,Math.floor(m/30))}
    rows.push({p,pts,dias,min})}
  return rows.sort((a,b)=>b.pts-a.pts||b.min-a.min)}
function feedDe(t){const hj=today(),m=new Set(t.membros||[]),it=[];
  for(const s of Object.values(sess))if(m.has(s.pessoa)&&s.data>=t.inicio&&s.data<=t.fim&&s.data<=hj&&fez(s)){const tr=PR[s.pessoa]?.treinos[s.treino];it.push({k:'s_'+s.id,p:s.pessoa,data:s.data,t:s.atualizado||0,tit:(tr?.nome||'Treino')+(s.concluido?'':' (em andamento)'),sub:[s.min?s.min+' min':'',s.nota].filter(Boolean).join(' · ')})}
  for(const a of Object.values(atv))if(m.has(a.pessoa)&&a.data>=t.inicio&&a.data<=t.fim)it.push({k:'a_'+a.id,p:a.pessoa,data:a.data,t:a.criado||0,tit:nomeEsp(a.esporte)+' · '+a.min+' min',sub:[a.km?a.km+' km':'',a.nota].filter(Boolean).join(' · '),foto:a.foto?.url});
  return it.sort((a,b)=>b.data.localeCompare(a.data)||b.t-a.t).slice(0,40)}
const nomeDe=p=>PR[p]?.nome||perfDocs[p]?.nome||'Alguém';
const fotoOk=u=>typeof u==='string'&&(/^https:\/\//.test(u)||u.startsWith('/_blob/')||/^data:image\/(jpeg|png|webp);base64,/.test(u));
function quando(d){const hj=today();return d===hj?'hoje':d===addD(hj,-1)?'ontem':fmtD(d)}
function renderTime(){
  const ts=Object.values(times).filter(t=>t&&t.nome).sort((a,b)=>(b.criado||0)-(a.criado||0));
  if(timeSel&&!times[timeSel])timeSel=null;
  if(!timeSel)timeSel=(ts.find(t=>(t.membros||[]).includes(who))||ts[0])?.id||null;
  let o='';
  if(!ts.length||timeNovo){
    const hj=today();
    o+=`<h2 class="first">${ts.length?'Novo desafio':'Treinar junto rende mais'}</h2><p class="note" style="margin-top:-4px">Um desafio com começo e fim: o time enche uma meta juntos e cada dia ativo vale ponto. Descansar nunca tira ponto.</p>
     <div class="card form"><label class="lbl" for="tNome">Nome do desafio</label><input id="tNome" placeholder="Ex.: Janeiro sem parar">
     <div class="two field"><div><label class="lbl" for="tMeta">Meta do time</label><input id="tMeta" inputmode="numeric" value="40"></div><div><label class="lbl" for="tUn">Contando</label><select id="tUn"><option value="dias">dias ativos</option><option value="min">minutos</option></select></div></div>
     <div class="two field"><div><label class="lbl" for="tIni">Começa</label><input type="date" id="tIni" value="${hj}"></div><div><label class="lbl" for="tFim">Termina</label><input type="date" id="tFim" value="${addD(hj,30)}"></div></div>
     <div class="field"><span class="lbl">Quem participa</span><div class="chips" id="tMem">${ordemPerfis().map(k=>`<button data-mem="${esc(k)}" aria-pressed="true">${esc(PR[k].nome)}</button>`).join('')}</div><p class="note">Para chamar mais gente, crie o perfil da pessoa no + lá em cima${FK.modo==='claude'?' e compartilhe o link deste app com ela':FK.modo==='nuvem'?' ou mande o código do grupo (em Plano)':''}.</p></div>
     <div class="btns"><button class="cta sm" id="tCriar">Criar desafio</button>${ts.length?'<button class="cta sm ghost" id="tCanc">Cancelar</button>':''}</div><div class="status" id="tSt" aria-live="polite"></div></div>`;
    $('v-time').innerHTML=o;return;
  }
  const t=times[timeSel],hj=today(),pl=placar(t),total=t.unidade==='min'?pl.reduce((a,r)=>a+r.min,0):pl.reduce((a,r)=>a+r.dias,0),meta=+t.meta||1;
  const durDias=Math.round((pd(t.fim)-pd(t.inicio))/864e5)+1,dia=Math.min(durDias,Math.max(0,Math.round((pd(hj)-pd(t.inicio))/864e5)+1));
  const fase=hj<t.inicio?'Começa '+fmtD(t.inicio):hj>t.fim?'Terminou '+fmtD(t.fim):'Dia '+dia+' de '+durDias+' · termina '+fmtD(t.fim);
  o+=`<div class="tsel"><div class="chips">${ts.map(x=>`<button data-tsel="${esc(x.id)}" aria-pressed="${x.id===timeSel}">${esc(x.nome)}</button>`).join('')}<button data-tnovo="1">+ Desafio</button></div></div>`;
  o+=`<div class="card hl"><div class="ctop"><b class="big2" style="margin:0">${esc(t.nome)}</b></div><p>${esc(fase)}</p>
    <div class="meta2"><span><b>${total}</b> de ${meta} ${t.unidade==='min'?'minutos':'dias ativos'}</span><span>${Math.min(100,Math.round(total/meta*100))}%</span></div><i class="mt big"><i style="width:${Math.min(100,total/meta*100)}%"></i></i>
    ${total>=meta?'<p style="color:var(--broto)">Meta batida. Vocês floresceram juntos.</p>':''}</div>`;
  o+=`<h2>Ranking</h2><p class="note" style="margin-top:-4px">1 ponto por dia ativo e mais 1 a cada 30 min, até 4 por dia.</p><ol class="rank">${pl.map((r,i)=>`<li class="${r.p===who?'eu':''}"><span class="pos">${i+1}</span><span class="av">${esc(nomeDe(r.p).slice(0,1))}</span><span class="rn"><b>${esc(nomeDe(r.p))}</b><small>${r.dias} ${r.dias===1?'dia':'dias'} · ${r.min} min</small></span><b class="pts">${r.pts}</b></li>`).join('')}</ol>`;
  const souMembro=(t.membros||[]).includes(who);
  o+=`<h2>Check-in</h2>${souMembro?formAtv('tc','Postar check-in',true):`<p class="note">${esc(PR[who].nome)} não está neste desafio.</p><button class="cta sm ghost" data-entrar="1">Entrar no desafio</button>`}`;
  const fd=feedDe(t);
  o+=`<h2>Feed</h2>`+(fd.length?`<ul class="feed">${fd.map(x=>{const rc=reacoes[x.k]||{},cm=Object.values(coments).filter(c=>c.item===x.k).sort((a,b)=>a.criado-b.criado);
    return `<li data-item="${esc(x.k)}"><div class="fh"><span class="av">${esc(nomeDe(x.p).slice(0,1))}</span><span><b>${esc(nomeDe(x.p))}</b><small>${esc(quando(x.data))}</small></span></div>
     <p class="ft1">${esc(x.tit)}</p>${x.sub?`<p class="ft2">${esc(x.sub)}</p>`:''}${x.foto&&fotoOk(x.foto)?`<img class="ffoto" src="${esc(x.foto)}" alt="Foto de ${esc(nomeDe(x.p))}" loading="lazy">`:''}
     <div class="reac">${REACOES.map(em=>{const q=Object.values(rc).filter(v=>v===em).length;return `<button data-reac="${em}" aria-pressed="${rc[who]===em}" aria-label="Reagir com ${em}">${em}${q?` <span>${q}</span>`:''}</button>`}).join('')}</div>
     ${cm.length?`<ul class="cms">${cm.map(c=>`<li><b>${esc(nomeDe(c.pessoa))}</b> ${esc(c.texto)}</li>`).join('')}</ul>`:''}
     <form class="cmf" data-cm="1"><input placeholder="Comentar como ${esc(PR[who].nome)}" aria-label="Comentário" maxlength="200"><button class="lk">Enviar</button></form></li>`}).join('')}</ul>`:'<p class="empty">Ninguém postou ainda. O primeiro check-in puxa o resto.</p>');
  o+=`<div class="btns" style="margin-top:20px"><button class="lk" data-tapagar="1">Apagar este desafio</button></div>`;
  $('v-time').innerHTML=o;
}
$('v-time').addEventListener('click',async e=>{const t=e.target;
  const m=t.closest('[data-mem]');if(m){m.setAttribute('aria-pressed',String(m.getAttribute('aria-pressed')!=='true'));return}
  const s=t.closest('[data-tsel]');if(s){timeSel=s.dataset.tsel;renderTime();return}
  if(t.closest('[data-tnovo]')){timeNovo=true;renderTime();return}
  if(t.id==='tCanc'){timeNovo=false;renderTime();return}
  if(t.id==='tCriar'){const st=$('tSt'),nome=$('tNome').value.trim(),membros=[...$('tMem').children].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.mem);
    const ini=$('tIni').value,fim=$('tFim').value,meta=Math.round(num($('tMeta').value)||0);
    const err=!nome?'Dê um nome ao desafio.':!meta?'Defina a meta.':!ini||!fim||fim<ini?'Confira as datas.':!membros.length?'Escolha quem participa.':'';
    if(err){st.textContent=err;st.className='status err';return}
    const id='t'+Date.now().toString(36),doc={id,nome,meta,unidade:$('tUn').value,inicio:ini,fim,membros,criado:Date.now(),criador:who};
    times[id]=doc;timeSel=id;timeNovo=false;renderTime();if(!db)return;try{await db.doc('times/'+id).set(doc)}catch(x){}return}
  if(t.closest('[data-entrar]')){const tm={...times[timeSel]};tm.membros=[...new Set([...(tm.membros||[]),who])];times[timeSel]=tm;renderTime();if(db)try{await db.doc('times/'+tm.id).set(tm)}catch(x){}return}
  const ap=t.closest('[data-tapagar]');if(ap){if(ap.dataset.ok!=='1'){ap.dataset.ok='1';ap.textContent='Toque de novo para apagar o desafio (os treinos continuam)';return}
    const id=timeSel;delete times[id];timeSel=null;renderTime();if(db)try{await db.doc('times/'+id).delete()}catch(x){}return}
  const rb=t.closest('[data-reac]');if(rb){const k=rb.closest('[data-item]').dataset.item,cur={...(reacoes[k]||{})};cur[who]=cur[who]===rb.dataset.reac?undefined:rb.dataset.reac;
    delete cur.id;for(const x in cur)if(!cur[x])delete cur[x];reacoes[k]=cur;renderTime();if(db)try{await db.doc('reacoes/'+k).set(cur)}catch(x){}return}
});
$('v-time').addEventListener('submit',async e=>{const f=e.target.closest('[data-cm]');if(!f)return;e.preventDefault();const txt=f.querySelector('input').value.trim();if(!txt)return;
  const k=f.closest('[data-item]').dataset.item,id=k+'_'+Date.now().toString(36),c={id,item:k,pessoa:who,texto:txt.slice(0,200),criado:Date.now()};coments[id]=c;renderTime();if(db)try{await db.doc('coments/'+id).set(c)}catch(x){}});

/* ---------- integrações: Strava pelo conector do claude.ai ---------- */
const MAPA_STRAVA={Run:'corrida',VirtualRun:'corrida',TrailRun:'trilha',Hike:'trilha',Walk:'caminhada',Elliptical:'caminhada',StairStepper:'caminhada',Ride:'ciclismo',VirtualRide:'ciclismo',MountainBikeRide:'ciclismo',GravelRide:'ciclismo',EBikeRide:'ciclismo',EMountainBikeRide:'ciclismo',Velomobile:'ciclismo',Handcycle:'ciclismo',Swim:'natacao',WeightTraining:'musculacao',Crossfit:'funcional',Workout:'funcional',HighIntensityIntervalTraining:'funcional',Yoga:'yoga',Pilates:'pilates',Tennis:'tenis',Padel:'padel',Pickleball:'tenis',Badminton:'tenis',Squash:'tenis',TableTennis:'tenis',Racquetball:'tenis',Soccer:'futebol',Basketball:'basquete',Volleyball:'volei',RockClimbing:'escalada',Surfing:'surf',Kitesurf:'surf',Windsurf:'surf',StandUpPaddling:'remo',Rowing:'remo',VirtualRow:'remo',Kayaking:'remo',Canoeing:'remo',Skateboard:'skate',InlineSkate:'skate',RollerSki:'skate',Dance:'danca'};
function espDeExterno(tipo,nome){const n=String(nome||'').toLowerCase();
  if(/beach/.test(n))return 'beach';if(/futev/.test(n))return 'futevolei';if(/jiu|bjj/.test(n))return 'jiu';if(/muay|boxe|boxing|kickbox/.test(n))return 'muay';if(/pilates/.test(n))return 'pilates';if(/calist/.test(n))return 'calistenia';
  return MAPA_STRAVA[tipo]||(ESP[tipo]?tipo:'funcional')}
/* acha a lista de atividades em qualquer formato de resposta */
function listaDe(x){if(Array.isArray(x))return x.filter(a=>a&&typeof a==='object');if(x&&typeof x==='object'){for(const v of Object.values(x)){const l=listaDe(v);if(l.length)return l}}return[]}
function normStrava(a){const ini=String(a.start_date_local||a.start_date||a.date||'').slice(0,10);const seg=+(a.moving_time??a.elapsed_time??a.duration??0);
  return{ext:String(a.id??a.activity_id??''),nome:String(a.name||''),tipo:String(a.sport_type||a.type||''),data:/^\d{4}-\d{2}-\d{2}$/.test(ini)?ini:null,min:Math.round(seg/60),km:a.distance?Math.round(+a.distance/100)/10:0}}
let stv={estado:'',itens:[],erro:''};
async function buscarStrava(){
  if(!who||!PR[who])return;
  stv={estado:'buscando',itens:[],erro:''};renderHoje();
  try{
   if(FK.modo==='nuvem'){const sb=await FK.conta.cliente();const{data:r,error}=await sb.functions.invoke('strava',{body:{acao:'atividades'}});if(error)throw{code:'rede'};
    if(r?.erro==='nao_conectado'){stv={estado:'conectar',itens:[],erro:''};renderHoje();return}
    if(r?.erro)throw{code:r.erro};
    const ja=new Set(minhasAtv().map(a=>a.ext).filter(Boolean));
    stv.itens=listaDe(r.atividades).map(normStrava).filter(a=>a.ext&&a.data&&a.min>0).map(a=>({...a,esporte:espDeExterno(a.tipo,a.nome),ja:ja.has('strava:'+a.ext),sel:!ja.has('strava:'+a.ext)}));
    stv.estado='lista';renderHoje();return}
   const m=await window.claude?.use?.('mcp');if(!m)throw{code:'sem_mcp'};
    let input={};try{const d=await m.describeTool?.('Strava','list_activities');const props=d?.inputSchema?.properties||d?.input_schema?.properties||{};if('per_page' in props)input.per_page=30;else if('limit' in props)input.limit=30}catch(x){}
    const r=await m.callTool('Strava','list_activities',input);
    let dados=r?.payload;if(!listaDe(dados).length&&Array.isArray(r?.result?.content||r?.content)){dados=(r.result?.content||r.content).filter(c=>c.type==='text').map(c=>{try{return JSON.parse(c.text)}catch(e){return null}}).filter(Boolean)}
    const ja=new Set(minhasAtv().map(a=>a.ext).filter(Boolean));
    stv.itens=listaDe(dados).map(normStrava).filter(a=>a.ext&&a.data&&a.min>0).map(a=>({...a,esporte:espDeExterno(a.tipo,a.nome),ja:ja.has('strava:'+a.ext),sel:!ja.has('strava:'+a.ext)}));
    stv.estado='lista';
  }catch(x){stv.estado='erro';const c=x?.code||'';stv.erro=c==='server_not_connected'||/not.?connected/i.test(c)?'O Strava não está conectado na sua conta do claude.ai. Conecte em Configurações → Conectores e tente de novo.':c==='sem_mcp'?'Esta visualização não consegue usar conectores. Abra o app pelo claude.ai.':c==='strava_nao_configurado'?'O Strava ainda não foi ligado no servidor deste app (veja SUPABASE.md).':c==='limite_strava'?'O Strava pediu uma pausa. Tente daqui a 15 minutos.':'Não deu para ler o Strava'+(c?' ('+c+')':'')+'.'}
  renderHoje();
}
async function conectarStrava(){try{const sb=await FK.conta.cliente();const{data:r}=await sb.functions.invoke('strava',{body:{acao:'conectar',voltar:location.origin+location.pathname,perfil:who}});
  if(r?.url&&r.url.startsWith('https://www.strava.com/'))location.href=r.url;else throw{code:r?.erro||'erro'}}catch(x){stv={estado:'erro',itens:[],erro:'Não deu para abrir o Strava ('+(x.code||'erro')+').'};renderHoje()}}
/* volta do login do Strava: ?strava=ok */
{const r=new URLSearchParams(location.search).get('strava');if(r){history.replaceState(null,'',location.pathname+location.hash);
  stv=r==='ok'?{estado:'',itens:[],erro:''}:{estado:'erro',itens:[],erro:r==='cancelado'?'Você cancelou no Strava. Pode tentar de novo quando quiser.':r==='sem_permissao'?'Para importar, marque a permissão de ver as atividades.':'O login com o Strava não terminou. Tente de novo.'};
  if(r==='ok')setTimeout(()=>{if(FK.modo==='nuvem')buscarStrava()},1500)}}
async function importarStrava(){const sel=stv.itens.filter(a=>a.sel&&!a.ja);let n=0;
  for(const a of sel){const id=who+'_strava'+a.ext.replace(/\W/g,''),doc={id,pessoa:who,data:a.data,esporte:a.esporte,min:a.min,rpe:ESP[a.esporte]?.rpe||6,km:a.km?String(a.km):'',nota:a.nome.slice(0,80),ext:'strava:'+a.ext,criado:Date.now()};
    atv[id]=doc;a.ja=true;a.sel=false;n++;if(db)try{await db.doc('atividades/'+id).set(doc)}catch(x){}}
  stv.estado='feito';stv.erro=n+(n===1?' atividade importada':' atividades importadas')+' para '+PR[who].nome+'.';renderHoje();renderHero()}
function stravaHTML(){
  if(FK.modo==='local')return '';
  let o=`<h2>Trazer do Strava</h2><p class="note" style="margin-top:-4px">Corrida, pedal, natação e o que mais estiver no Strava entra aqui sem digitar. ${FK.modo==='claude'?'Usa o conector do Strava da sua conta do claude.ai e importa':'Importa'} para <b>${esc(PR[who].nome)}</b>.</p><div class="card">`;
  if(stv.estado==='conectar')o+=`<p>Conecte sua conta do Strava uma vez. O feelik só lê as atividades, não publica nada.</p><button class="cta sm" data-stvcon="1">Conectar o Strava</button>`;
  else if(stv.estado==='lista'){
    o+=stv.itens.length?`<ul class="habs imp">${stv.itens.slice(0,30).map((a,i)=>`<li><span class="hn"><b>${esc(nomeEsp(a.esporte))} · ${a.min} min${a.km?' · '+a.km+' km':''}</b><small>${esc(fmtD(a.data))} · ${esc(a.nome)}</small></span>${a.ja?'<span class="tag ok">Já está</span>':`<button class="chk${a.sel?' ok':''}" data-stv="${i}" aria-pressed="${a.sel}" aria-label="Importar ${esc(a.nome)}">${a.sel?'✓':''}</button>`}</li>`).join('')}</ul>
      <button class="cta" data-stvimp="1">Importar ${stv.itens.filter(a=>a.sel&&!a.ja).length} selecionadas</button>`:'<p>Nenhuma atividade recente no Strava.</p>';
  }else o+=`<button class="cta sm ghost" data-stvbusca="1">${stv.estado==='buscando'?'Buscando…':'Ver minhas atividades do Strava'}</button>`;
  if(stv.erro)o+=`<div class="status${stv.estado==='erro'?' err':''}">${esc(stv.erro)}</div>`;
  return o+`</div>`;
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-stvbusca]')&&stv.estado!=='buscando')return buscarStrava();
  const b=e.target.closest('[data-stv]');if(b){const a=stv.itens[+b.dataset.stv];a.sel=!a.sel;renderHoje();return}
  if(e.target.closest('[data-stvimp]'))return importarStrava();
  if(e.target.closest('[data-stvcon]'))return conectarStrava();
});

/* ---------- tema ---------- */
function temaAtual(){try{return localStorage.getItem('feelik.tema')||'auto'}catch(e){return 'auto'}}
function aplicarTema(t){const r=document.documentElement;if(t==='claro'||t==='escuro')r.dataset.tema=t;else delete r.dataset.tema;
  const claro=t==='claro'||(t!=='escuro'&&matchMedia('(prefers-color-scheme: light)').matches);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',claro?'#F3EDE1':'#0D0F0D');
  document.querySelectorAll('#pTema [data-tema]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tema===t))}
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change',()=>aplicarTema(temaAtual()));
document.addEventListener('click',e=>{const b=e.target.closest('#pTema [data-tema]');if(!b)return;try{localStorage.setItem('feelik.tema',b.dataset.tema)}catch(x){}aplicarTema(b.dataset.tema)});
aplicarTema(temaAtual());
/* ---------- hoje ---------- */
const habDoc=(p=who,d=today())=>hab[p+'_'+d]||{pessoa:p,data:d,feitos:{},agua:0,sono:'',corpo:''};
async function salvarHab(h){const id=h.pessoa+'_'+h.data;hab[id]=h;renderHoje();renderHero();if(!db){aviso('hSt');return}
  try{await db.doc('habitos/'+id).set({...h,atualizado:Date.now()})}catch(e){const s=$('hSt');if(s){s.textContent='Não salvou ('+(e.code||'erro')+').';s.className='status err'}}}
function aviso(id){const s=$(id);if(s){s.textContent='Sem conexão com o banco. Abra a página no claude.ai para salvar.';s.className='status err'}}
const PRONTO={sono:[['mal','Mal',-1],['ok','Ok',0],['bem','Bem',1]],corpo:[['dolorido','Dolorido',-1],['normal','Normal',0],['inteiro','Inteiro',1]]};
function recomendacao(h){if(!h.sono||!h.corpo)return null;const v=PRONTO.sono.find(x=>x[0]===h.sono)[2]+PRONTO.corpo.find(x=>x[0]===h.corpo)[2];
  return v<=-2?['rec','Dia de recuperar','Troque o treino de hoje por 20 a 30 min de caminhada leve e mobilidade. Conta como dia ativo, e amanhã você rende mais.']
   :v===-1?['leve','Treine na versão leve','Mesmas séries, carga da última vez e 3 ou 4 repetições sobrando. Ainda conta.']
   :v>=1?['forte','Dia bom para puxar','Tente subir a carga ou o ritmo em um ou dois exercícios.']:['ok','Siga o plano','Treino normal, no seu ritmo.']}
function metaAgua(b){const p=num(b?.peso);return p?Math.round(p*35/250):10}
function habitosDe(p=who){const b=brief(p);if(!b)return[];const l=Object.keys(HABITOS).filter(k=>(b.habitos||[]).includes(k)).map(k=>({k,...HABITOS[k],hora:k==='creatina'?(b.hCreat||'08:00'):k==='sono'?(b.hSono||'23:00'):''}));
  if(b.extra)l.push({k:'extra',nome:b.extra,txt:'',hora:b.hExtra||''});return l}
function renderHoje(){
  const p=PR[who],hj=today(),b=brief(),h=habDoc(),t=planDia(who,hj),tr=t&&p.treinos[t];
  let o=`<h2 class="first">${esc(pd(hj).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))}</h2>`;
  if(!b)o+=`<div class="card hl"><b>Conte como você treina</b><p>Dois minutos de perguntas: esportes, dias, horário, lesões e o que lembrar todo dia (creatina, água, sono). ${BASE[who]?'Sua ficha atual continua; o briefing soma esportes e liga os lembretes.':'Com isso o app monta seu plano.'}</p><button class="cta" data-bf="1">Fazer o briefing</button></div>`;
  /* prontidão */
  const rec=recomendacao(h);
  o+=`<div class="card"><b>Como você chegou hoje?</b>
   <div class="qrow"><span>Sono</span><div class="chips">${PRONTO.sono.map(([k,l])=>`<button data-pr="sono" data-v="${k}" aria-pressed="${h.sono===k}">${l}</button>`).join('')}</div></div>
   <div class="qrow"><span>Corpo</span><div class="chips">${PRONTO.corpo.map(([k,l])=>`<button data-pr="corpo" data-v="${k}" aria-pressed="${h.corpo===k}">${l}</button>`).join('')}</div></div>
   ${rec?`<div class="rec r-${rec[0]}"><b>${rec[1]}</b><p>${rec[2]}</p></div>`:''}</div>`;
  /* plano do dia */
  const feito=diasFeitos(who,hj,hj).size>0,hora=b?.hora||'';
  o+=`<div class="card"><div class="ctop"><span class="lbl" style="margin:0">Plano de hoje${hora&&tr?' · '+esc(hora):''}</span>${feito?'<span class="tag ok">Feito</span>':''}</div>`;
  o+=tr?`<b class="big2">${esc(tr.nome)}</b><p>${esc(tr.foco)}</p><div class="btns"><button class="cta sm" data-go="${esc(t)}">Abrir a ficha</button>${rec&&rec[0]==='leve'?`<button class="cta sm ghost" data-go="${esc(t)}" data-leve="1">Abrir na versão leve</button>`:''}</div>`
   :`<b class="big2">Descanso</b><p>Recuperar também é treino. Uma caminhada leve ou mobilidade contam como dia ativo.</p>`;
  o+=`</div>`;
  /* hábitos */
  const hs=habitosDe();
  if(hs.length){o+=`<h2>Hábitos do dia</h2><ul class="habs">`+hs.map(x=>{
    if(x.k==='agua'){const m=metaAgua(b),n=h.agua||0;return `<li><span class="hn"><b>Água</b><small>${n} de ${m} copos de 250 ml</small><i class="mt"><i style="width:${Math.min(100,n/m*100)}%"></i></i></span><span class="cnt"><button data-agua="-1" aria-label="Menos um copo">−</button><button data-agua="1" aria-label="Mais um copo">+</button></span></li>`}
    const ok=!!h.feitos[x.k],sub=x.k==='proteina'&&num(b.peso)?'Meta: '+Math.round(num(b.peso)*1.6)+' g no dia':x.k==='creatina'?'3 a 5 g'+(x.hora?' · '+x.hora:''):x.k==='sono'?'7 a 9 h'+(x.hora?' · deitar '+x.hora:''):x.hora||'';
    return `<li><span class="hn"><b>${esc(x.nome)}</b>${sub?`<small>${esc(sub)}</small>`:''}${x.txt?`<details><summary>Por quê</summary><p>${esc(x.txt)}</p></details>`:''}</span><button class="chk${ok?' ok':''}" data-hab="${esc(x.k)}" aria-pressed="${ok}" aria-label="${esc(x.nome)} feito">${ok?'✓':''}</button></li>`}).join('')+`</ul>`}
  o+=`<div class="status" id="hSt" aria-live="polite"></div>`;
  /* atividade livre */
  const hoje=minhasAtv().filter(a=>a.data===hj);
  o+=`<h2>Fez outra atividade?</h2><p class="note" style="margin-top:-4px">Jogo, pedal, aula, trilha: tudo conta para a semente e para a carga da semana.</p>
   ${formAtv('a','Registrar')}`;
  if(hoje.length)o+=`<ul class="rows">${hoje.map(a=>`<li><span class="n">${esc(ESP[a.esporte]?.nome||a.esporte)} · ${esc(a.min)} min</span><span class="m">${esc([ESFORCO.find(e=>e[0]===a.rpe)?.[1],a.km?a.km+' km':'',a.nota].filter(Boolean).join(' · '))}</span><span class="r"><button class="lk" data-del="${esc(a.id)}">Apagar</button></span></li>`).join('')}</ul>`;
  o+=stravaHTML();
  /* lembretes */
  o+=`<h2>Lembretes no celular</h2><p class="note" style="margin-top:-4px">O link não consegue mandar notificação sozinho, então o lembrete vai para a agenda do seu celular, que avisa no horário.</p>
   <div class="card">${lembretesHTML()}</div>`;
  $('v-hoje').innerHTML=o;
}
$('v-hoje').addEventListener('click',async e=>{
  const t=e.target;const h=JSON.parse(JSON.stringify(habDoc()));
  const pr=t.closest('[data-pr]');if(pr){h[pr.dataset.pr]=h[pr.dataset.pr]===pr.dataset.v?'':pr.dataset.v;return salvarHab(h)}
  const hb=t.closest('[data-hab]');if(hb){h.feitos[hb.dataset.hab]=!h.feitos[hb.dataset.hab];return salvarHab(h)}
  const ag=t.closest('[data-agua]');if(ag){h.agua=Math.max(0,(h.agua||0)+(+ag.dataset.agua));return salvarHab(h)}
  const go=t.closest('[data-go]');if(go){abrir(today(),go.dataset.go,!!go.dataset.leve);return}
  if(t.closest('[data-bf]')){abrirBriefing(who);return}
  const del=t.closest('[data-del]');if(del){const id=del.dataset.del;if(del.dataset.ok!=='1'){del.dataset.ok='1';del.textContent='Toque de novo';return}
    delete atv[id];renderHoje();renderHero();if(db)try{await db.doc('atividades/'+id).delete()}catch(x){}return}
  if(t.closest('[data-ics]')){baixarICS();return}
});

/* ---------- lembretes: Google Agenda e arquivo .ics ---------- */
const BYDAY=['SU','MO','TU','WE','TH','FR','SA'];
const ymd=s=>s.replace(/-/g,'');
const prox=dow=>{let d=today();while(pd(d).getDay()!==dow)d=addD(d,1);return d};
function eventos(){
  const p=PR[who],b=brief()||{},hora=b.hora||'18:00',ev=[];
  const fim=ymd(addD(inicio()>today()?inicio():today(),91));
  for(let d=0;d<7;d++){const t=p.semana[d];if(!t||t==='livre'||!p.treinos[t])continue;
    ev.push({id:'treino'+d,titulo:p.treinos[t].nome+' · feelik',desc:p.treinos[t].foco+'. Abra o app e marque o que fez: '+APP_URL,dia:prox(d),hora,dur:60,rrule:'FREQ=WEEKLY;BYDAY='+BYDAY[d]+';UNTIL='+fim,alarme:30,dow:d})}
  for(const x of habitosDe()){if(x.k==='creatina')ev.push({id:'creatina',titulo:'Creatina (3 a 5 g)',desc:'Todo dia, inclusive no descanso.',dia:today(),hora:x.hora,dur:5,rrule:'FREQ=DAILY',alarme:0});
    if(x.k==='sono')ev.push({id:'sono',titulo:'Desligar as telas',desc:'Deitar às '+x.hora+'. De 7 a 9 h de sono.',dia:today(),hora:menos30(x.hora),dur:10,rrule:'FREQ=DAILY',alarme:0});
    if(x.k==='agua')for(const hh of['10:00','14:00','17:00'])ev.push({id:'agua'+hh.slice(0,2),titulo:'Beber água',desc:'Um ou dois copos agora.',dia:today(),hora:hh,dur:5,rrule:'FREQ=DAILY',alarme:0});
    if(x.k==='extra'&&x.hora)ev.push({id:'extra',titulo:x.nome,desc:'',dia:today(),hora:x.hora,dur:5,rrule:'FREQ=DAILY',alarme:0})}
  return ev;
}
function menos30(h){let[a,m]=h.split(':').map(Number);m-=30;if(m<0){m+=60;a=(a+23)%24}return pad(a)+':'+pad(m)}
function hm(dia,hora,somaMin){const[a,m]=hora.split(':').map(Number);const d=pd(dia);d.setHours(a,m+(somaMin||0),0,0);return ymd(ds(d))+'T'+pad(d.getHours())+pad(d.getMinutes())+'00'}
function gLink(titulo,desc,dia,hora,dur,rrule){
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(titulo)+'&dates='+hm(dia,hora)+'/'+hm(dia,hora,dur)+'&details='+encodeURIComponent(desc)+'&recur='+encodeURIComponent('RRULE:'+rrule)+'&ctz='+encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Sao_Paulo')}
function lembretesHTML(){
  const ev=eventos(),tr=ev.filter(e=>e.dow!=null),b=brief();
  if(!ev.length)return '<p>Nenhum treino no plano ainda.</p>';
  const links=[];
  if(tr.length){const d0=tr.map(e=>e.dia).sort()[0],fim=tr[0].rrule.split('UNTIL=')[1];
    links.push(['Treinos da semana',gLink('Treino · feelik','Dias: '+tr.map(e=>DIAS[e.dow]+' '+e.titulo.replace(' · feelik','')).join(', ')+'. Abra o app: '+APP_URL,d0,tr[0].hora,60,'FREQ=WEEKLY;BYDAY='+tr.map(e=>BYDAY[e.dow]).join(',')+';UNTIL='+fim)])}
  for(const e of ev.filter(e=>e.dow==null))links.push([e.id.startsWith('agua')?'Água às '+e.hora.slice(0,2)+'h':e.titulo,gLink(e.titulo,e.desc,e.dia,e.hora,e.dur,e.rrule)]);
  return `<p>Treinos às <b>${esc(b?.hora||'18:00')}</b>, com aviso 30 min antes${habitosDe().length?', e os hábitos no horário de cada um':''}.${b?'':' Faça o briefing para escolher o horário e os hábitos.'}</p>
   <div class="field"><span class="lbl">Google Agenda (Android e quem usa Google)</span><div class="links">${links.map(([n,u])=>`<a class="lkbtn" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}</div></div>
   <div class="field"><span class="lbl">iPhone, Outlook ou qualquer agenda</span><button class="cta sm ghost" data-ics="1">Baixar o calendário (.ics)</button><p class="note">Abra o arquivo no celular e toque em “Adicionar tudo”. São ${ev.length} lembretes que se repetem sozinhos.</p></div><div class="status" id="iSt" aria-live="polite"></div>`;
}
function icsTxt(t){return String(t).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n')}
function dobra(l){const o=[];while(l.length>60){o.push(l.slice(0,60));l=' '+l.slice(60)}o.push(l);return o.join('\r\n')}
function gerarICS(){
  const now=new Date(),stamp=now.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//feelik//treinos//PT','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:feelik · '+icsTxt(PR[who].nome)];
  for(const e of eventos()){L.push('BEGIN:VEVENT','UID:'+who+'-'+e.id+'@feelik','DTSTAMP:'+stamp,'DTSTART:'+hm(e.dia,e.hora),'DURATION:PT'+e.dur+'M','RRULE:'+e.rrule,'SUMMARY:'+icsTxt(e.titulo),'DESCRIPTION:'+icsTxt(e.desc),
    'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT'+e.alarme+'M','DESCRIPTION:'+icsTxt(e.titulo),'END:VALARM','END:VEVENT')}
  L.push('END:VCALENDAR');return L.map(dobra).join('\r\n')+'\r\n';
}
async function baixarICS(){const txt=gerarICS(),nome='feelik-'+(PR[who].nome||'lembretes').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-')+'.ics',st=$('iSt');
  try{const dl=await window.claude?.use?.('downloads');
    if(dl){try{await dl.save({filename:nome,data:txt})}catch(x){if(x?.code&&/cancel|declin|denied/i.test(x.code))throw x;await dl.save({filename:nome,data:new Blob([txt],{type:'text/calendar'})})}if(st){st.textContent='Arquivo pronto. Abra no celular para adicionar.';st.className='status'}return}
  }catch(x){if(st){st.textContent='O download não foi feito'+(x?.code?' ('+x.code+')':'')+'. Tente de novo.';st.className='status err'}return}
  const a=document.createElement('a');a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(txt);a.download=nome;document.body.appendChild(a);a.click();a.remove();
}

/* ---------- ficha do dia ---------- */
function ultimaCarga(exId,antes){const l=mine().filter(s=>s.data<antes&&s.itens?.[exId]?.kg).sort((a,b)=>b.data.localeCompare(a.data))[0];return l?l.itens[exId].kg:null}
function loadCur(){
  const tr=PR[who].treinos;
  if(!dTr||!tr[dTr])dTr=[mine().find(s=>s.data===dData)?.treino,planDia(who,dData)].find(k=>k&&tr[k])||Object.keys(tr)[0];
  const id=sid(who,dData,dTr);
  if(cur&&cur.id===id&&dirty)return;
  const s=sess[id];
  cur=s?JSON.parse(JSON.stringify(s)):{pessoa:who,data:dData,treino:dTr,itens:{},energia:'',nota:'',peso:'',glic1:'',glic2:'',min:'',rpe:0,concluido:false};
  cur.id=id;cur.itens=cur.itens||{};
}
function exHTML(it,k){
  const[id,n,s,r,dsc,,nokg]=it,dica=dicaDe(it),x=cur.itens[id]||{},ns=nSets(it),done=exFeito(it),u=nokg?null:ultimaCarga(id,dData);
  const sets=ns?Array.from({length:ns},(_,j)=>`<button class="set${(x.sets||0)>j?' ok':''}" data-s="${j+1}" aria-label="Série ${j+1} de ${esc(n)}">${j+1}</button>`).join('')+(done?'':`<button class="all" data-all="1">marcar tudo</button>`)
    :`<button class="set one${done?' ok':''}" data-one="1">${done?'Feito':'Marcar feito'}</button>`;
  return `<div class="ex${done?' ok':''}" data-id="${esc(id)}"><div><div class="nm"><em>${k+1}</em><span>${esc(n)}</span></div>
   <div class="rx">${ns?`${ns} × ${esc(r)} <span>· descanso ${dsc} s</span>`:esc(r)}</div>${dica?`<details><summary>Como fazer</summary><p>${esc(dica)}</p></details>`:''}</div>
   ${nokg?'<div></div>':`<label class="kg"><input inputmode="decimal" id="kg-${esc(id)}" value="${esc(x.kg||'')}" placeholder="kg" aria-label="Carga em kg, ${esc(n)}"><small>${u?'antes '+esc(u)+' kg':'carga'}</small></label>`}
   <div class="sets">${sets}</div></div>`;
}
function progRing(){const its=itensDe(who,dTr,dData),nd=its.filter(exFeito).length,pr=its.length?nd/its.length:0,c=150.8;
  return `<div class="ring2" aria-label="${nd} de ${its.length} feitos"><svg width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none" stroke="#1C201C" stroke-width="3"/><circle cx="26" cy="26" r="24" fill="none" stroke="#86C79A" stroke-width="3" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-pr)}" style="transition:stroke-dashoffset .5s"/></svg><b>${nd}/${its.length}</b></div>`}
function renderTreino(){
  loadCur();
  const p=PR[who],tr=p.treinos[dTr],its=itensDe(who,dTr,dData),plan=planDia(who,dData),gym=its.some(i=>i[2]>0);
  $('dData').value=dData;$('dFase').textContent=faseTxt(dData);
  $('dChips').innerHTML=Object.entries(p.treinos).map(([k,t])=>`<button data-t="${esc(k)}" aria-pressed="${k===dTr}">${esc(t.nome.replace('Treino ',''))}${k===plan&&k!==dTr?'<span class="pl" title="planejado para este dia"></span>':''}</button>`).join('');
  const sets=its.reduce((a,i)=>a+nSets(i),0),min=Math.round(its.reduce((a,i)=>a+nSets(i)*(45+i[4]),0)/60)+(its.some(i=>/^(bikefim|cardiofim)$/.test(i[0]))?12:0);
  let h=`<div class="thead rv"><div><h3>${esc(tr.nome)}</h3><p>${esc(tr.foco)}${plan&&plan!==dTr&&p.treinos[plan]?' · o plano para '+DIAS[pd(dData).getDay()].toLowerCase()+' é '+esc(p.treinos[plan].nome):''}${!plan?' · dia livre no plano':''}</p></div><div id="pRing">${progRing()}</div></div>`;
  if(gym)h+=`<div class="meta"><span><b>${its.length}</b> exercícios</span><span><b>${sets}</b> séries</span><span>cerca de <b>${min} min</b></span><span>${esc(FASES[faseDe(dData)].nome.toLowerCase())}</span></div>
   <div class="energy"><span class="lbl">Como você se sente hoje?</span><div class="chips" id="eChips">${ENERGIA.map(([k,l])=>`<button data-e="${k}" aria-pressed="${cur.energia===k}">${l}</button>`).join('')}</div>${(ENERGIA.find(e=>e[0]===cur.energia)||[])[2]?`<p class="note">${esc(ENERGIA.find(e=>e[0]===cur.energia)[2])}</p>`:''}</div>
   <p class="note">${esc(AQ)}</p>`;
  h+=`<div class="list">${its.map(exHTML).join('')}</div>`;
  h+=`<div class="blk">Anotações</div>`;
  h+=`<div class="two field"><div><label class="lbl" for="fMin">Duração (min)</label><input id="fMin" inputmode="numeric" placeholder="${gym?min:60}" value="${esc(cur.min)}"></div><div><label class="lbl" for="fPeso">Peso do corpo (opcional)</label><input id="fPeso" inputmode="decimal" placeholder="kg" value="${esc(cur.peso)}"></div></div>
   <div class="field"><span class="lbl">Esforço do treino</span><div class="chips eff" id="fRpe">${ESFORCO.map(([v,l])=>`<button data-frpe="${v}" aria-pressed="${cur.rpe===v}">${l}</button>`).join('')}</div></div>`;
  if(p.glic)h+=`<div class="two field"><div><label class="lbl" for="fG1">Glicemia antes</label><input id="fG1" inputmode="numeric" placeholder="mg/dL" value="${esc(cur.glic1)}"></div><div><label class="lbl" for="fG2">Glicemia depois</label><input id="fG2" inputmode="numeric" placeholder="mg/dL" value="${esc(cur.glic2)}"></div></div><div id="gWarn"></div>`;
  h+=`<div class="field"><label class="lbl" for="fNota">Como foi</label><textarea id="fNota" placeholder="Ex.: joelho tranquilo, dá para subir o supino">${esc(cur.nota)}</textarea></div>
   <button class="cta${cur.concluido?' done':''}" id="fDone">${cur.concluido?'Treino concluído':'Concluir treino'}</button><div class="status" id="st" aria-live="polite"></div>`;
  $('dBody').innerHTML=h;glicWarn();
}
function glicWarn(){const w=$('gWarn');if(!w)return;const g=num(cur.glic1);
  w.innerHTML=g==null?'':g<100?'<div class="warn">Glicemia abaixo de 100: coma um carboidrato (uma fruta, um pão) antes de começar.</div>':g>250?'<div class="warn">Glicemia acima de 250: hoje, só algo leve. Com mal-estar, não treine e fale com o médico.</div>':''}
function patchEx(id){const it=itensDe(who,dTr,dData).find(i=>i[0]===id),el=[...document.querySelectorAll('.ex')].find(x=>x.dataset.id===id);if(!it||!el)return;
  const k=[...el.parentNode.children].indexOf(el),f=document.activeElement?.id;const t=document.createElement('div');t.innerHTML=exHTML(it,k);
  const nw=t.firstElementChild;const op=el.querySelector('details')?.open;el.replaceWith(nw);if(op)nw.querySelector('details').open=true;if(f&&f.startsWith('kg-'))$(f)?.focus();
  $('pRing').innerHTML=progRing()}
function autoDone(){const its=itensDe(who,dTr,dData);if(its.length&&its.every(exFeito)&&!cur.concluido){cur.concluido=true;const b=$('fDone');b.className='cta done';b.textContent='Treino concluído';flush()}}
function save(){dirty=true;clearTimeout(pend);pend=setTimeout(flush,600)}
async function flush(){clearTimeout(pend);pend=null;if(!dirty||!cur)return;
  const st=$('st');if(!db){if(st){st.textContent='Sem conexão com o banco. Abra a página no claude.ai para salvar.';st.className='status err'}return}
  const c=cur;dirty=false;
  try{await db.doc('sessoes/'+c.id).set({...c,fase:faseDe(c.data),atualizado:Date.now()});if($('st')&&cur===c){$('st').textContent='Salvo.';$('st').className='status'}}
  catch(e){dirty=true;if($('st')){$('st').textContent='Não salvou ('+(e.code||e.message||'erro')+'). Tente de novo.';$('st').className='status err'}}
}
$('dBody').addEventListener('click',e=>{
  const ex=e.target.closest('.ex');
  if(ex){const id=ex.dataset.id,it=itensDe(who,dTr,dData).find(i=>i[0]===id),x=cur.itens[id]=cur.itens[id]||{};
    const s=e.target.closest('[data-s]'),all=e.target.closest('[data-all]'),one=e.target.closest('[data-one]');
    if(s){const n=+s.dataset.s,was=x.sets||0;x.sets=was>=n?n-1:n;x.feito=x.sets>=nSets(it);patchEx(id);save();renderHero();
      if(x.sets>was){if(x.sets<nSets(it))startRest(it[4],it[1],x.sets+1,nSets(it));else{const nx=itensDe(who,dTr,dData).find(i=>!exFeito(i));startRest(it[4],nx?nx[1]:null,0,0)}}autoDone();return}
    if(all){x.sets=nSets(it);x.feito=true;patchEx(id);save();renderHero();autoDone();return}
    if(one){x.feito=!x.feito;patchEx(id);save();renderHero();autoDone();return}
  }
  const en=e.target.closest('[data-e]');if(en){cur.energia=cur.energia===en.dataset.e?'':en.dataset.e;save();renderTreino();return}
  const rp=e.target.closest('[data-frpe]');if(rp){const v=+rp.dataset.frpe;cur.rpe=cur.rpe===v?0:v;for(const b of $('fRpe').children)b.setAttribute('aria-pressed',String(+b.dataset.frpe===cur.rpe));save();return}
  if(e.target.id==='fDone'){cur.concluido=!cur.concluido;e.target.className='cta'+(cur.concluido?' done':'');e.target.textContent=cur.concluido?'Treino concluído':'Concluir treino';save();flush();renderHero()}
});
$('dBody').addEventListener('input',e=>{const t=e.target;
  if(t.id.startsWith('kg-')){const id=t.id.slice(3);(cur.itens[id]=cur.itens[id]||{}).kg=t.value.trim()}
  else if(t.id==='fNota')cur.nota=t.value;else if(t.id==='fPeso')cur.peso=t.value.trim();else if(t.id==='fMin')cur.min=t.value.trim();
  else if(t.id==='fG1'){cur.glic1=t.value.trim();glicWarn()}else if(t.id==='fG2')cur.glic2=t.value.trim();else return;
  save()});
$('dChips').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;flush();stopRest();dTr=b.dataset.t;dirty=false;renderTreino()});
$('dData').addEventListener('change',e=>{if(!e.target.value)return;flush();stopRest();dData=e.target.value;dTr=null;dirty=false;renderTreino()});
function abrir(d,t,leve){flush();stopRest();dData=d;dTr=t;dirty=false;show('treino');if(leve&&cur&&!cur.energia&&itensDe(who,dTr,dData).some(i=>i[2]>0)){cur.energia='leve';save();renderTreino()}scrollTo({top:0})}

/* ---------- timer de descanso ---------- */
let rT=null,rEnd=0,rTot=0,rNext='';
function startRest(sec,nome,serie,tot){if(!sec)return;stopRest();rTot=sec;rEnd=Date.now()+sec*1000;rNext=nome?(serie?`Próxima: série ${serie} de ${tot}`:'Próximo: '+nome):'Último exercício feito';tick();rT=setInterval(tick,250);$('rest').hidden=false}
function stopRest(){clearInterval(rT);rT=null;$('rest').hidden=true}
function tick(){const left=Math.max(0,Math.ceil((rEnd-Date.now())/1000)),r=$('rest');
  r.className='rest'+(left?'':' end');
  r.innerHTML=`<div><b>${left?mmss(left):'Bora'}</b><span>${left?'Descanso · ':''}${esc(rNext)}</span></div><button data-add="15">+15 s</button><button data-skip="1">${left?'Pular':'Fechar'}</button><div class="bar"><i style="width:${left/rTot*100}%"></i></div>`;
  if(!left){clearInterval(rT);rT=null;try{navigator.vibrate?.(200)}catch(e){}setTimeout(()=>{if(!rT)stopRest()},6000)}}
$('rest').addEventListener('click',e=>{if(e.target.closest('[data-skip]'))stopRest();else if(e.target.closest('[data-add]')){rEnd=Math.max(rEnd,Date.now())+15000;rTot+=15;if(!rT){rT=setInterval(tick,250)}tick()}});

/* ---------- semana ---------- */
function renderSemana(){
  const seg=addD(segOf(today()),wOff*7),fim=addD(seg,6),p=PR[who],hj=today();
  const f=d=>pd(d).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}).replace('.','');
  $('wLbl').textContent=wOff===0?'Esta semana':f(seg)+' a '+f(fim);
  $('wList').innerHTML=Array.from({length:7},(_,i)=>{const d=addD(seg,i),t=planDia(who,d),fs=mine().filter(s=>s.data===d&&fez(s))[0],av=minhasAtv().filter(a=>a.data===d);
    const tt=fs&&p.treinos[fs.treino]?fs.treino:t,trn=tt&&p.treinos[tt],nm=trn?trn.nome:'Descanso';
    let tag='';if(fs&&p.treinos[fs.treino]){const its=p.treinos[fs.treino].fases[fs.fase??faseDe(d)]||[],nd=its.filter(x=>{const y=fs.itens?.[x[0]]||{};return y.feito||(x[2]&&(y.sets||0)>=x[2])}).length;tag=`<span class="tag ok">${fs.concluido?'Feito':nd+'/'+its.length}</span>`}
    else if(av.length)tag='<span class="tag ok">Ativo</span>';
    else if(t&&d===hj)tag='<span class="tag">Hoje</span>';else if(t&&d<hj)tag='<span class="tag">Ficou para depois</span>';
    const extra=av.length?' · '+av.map(a=>(ESP[a.esporte]?.nome||a.esporte)+' '+a.min+' min').join(', '):'';
    return `<button class="wd${d===hj?' hoje':''}" data-d="${d}" data-t="${esc(tt||'')}"><span class="dd">${DIAS[pd(d).getDay()]}<b>${pd(d).getDate()}</b></span><span><span class="n">${esc(nm)}</span><small>${trn?esc(trn.foco):'Recuperar também é treino'}${esc(extra)}</small></span>${tag}</button>`}).join('');
}
$('wPrev').onclick=()=>{wOff--;renderSemana()};/* a semana vive no histórico */$('wNext').onclick=()=>{wOff++;renderSemana()};
$('wList').addEventListener('click',e=>{const b=e.target.closest('.wd');if(b)abrir(b.dataset.d,b.dataset.t||null)});

/* ---------- histórico ---------- */
function cargaSemana(p,seg){const fim=addD(seg,6);let c=0,m=0;
  for(const s of Object.values(sess))if(s.pessoa===p&&s.data>=seg&&s.data<=fim&&fez(s)){const mi=num(s.min)||50,r=s.rpe||RPE_ENERGIA[s.energia]||6;c+=mi*r;m+=mi}
  for(const a of Object.values(atv))if(a.pessoa===p&&a.data>=seg&&a.data<=fim){c+=a.min*(a.rpe||6);m+=a.min}
  return{c,m}}
function renderHist(){
  const hj=today(),ini=addD(segOf(hj),-28),fe=diasFeitos(who,ini,hj),p=PR[who];
  $('hCal').innerHTML=['S','T','Q','Q','S','S','D'].map(x=>`<span class="h">${x}</span>`).join('')+Array.from({length:35},(_,i)=>{const d=addD(ini,i);return `<span class="${d>hj?'fut':fe.has(d)?'ok':''}" title="${d}">${pd(d).getDate()}</span>`}).join('');
  /* carga semanal: minutos × esforço */
  const sems=Array.from({length:6},(_,i)=>addD(segOf(hj),-(5-i)*7)),cs=sems.map(s=>cargaSemana(who,s)),mx=Math.max(1,...cs.map(x=>x.c));
  const atual=cs[5].c,ant=cs.slice(1,5).map(x=>x.c),media=ant.reduce((a,b)=>a+b,0)/4,ratio=media?atual/media:null;
  const f=d=>pd(d).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
  $('hLoad').innerHTML=`<div class="bars" role="list">${cs.map((x,i)=>`<div class="bc${i===5?' cur':''}" role="listitem" title="Semana de ${f(sems[i])}: ${x.m} min, carga ${x.c}"><b>${x.m?x.m+' min':''}</b><i style="height:${Math.max(x.c?4:0,x.c/mx*100)}%"></i><span>${i===5?'Esta':f(sems[i])}</span></div>`).join('')}</div>
   <p class="note">${!media?'A comparação aparece depois de algumas semanas registradas. Carga = minutos × esforço.':ratio>1.5?'<span class="wtx">Esta semana já passou de 1,5× a média das últimas 4. Subir rápido demais é o que mais causa lesão: segure um pouco.</span>':ratio<0.6&&hj>=addD(segOf(hj),4)?'Semana mais leve que a média. Se foi de propósito, ótimo: recuperar também é treino.':'Carga dentro do ritmo das últimas semanas. Carga = minutos × esforço.'}</p>`;
  const ls=mine().filter(fez).map(s=>({tipo:'s',data:s.data,t:s.atualizado||0,s})).concat(minhasAtv().map(a=>({tipo:'a',data:a.data,t:a.criado||0,a}))).sort((a,b)=>b.data.localeCompare(a.data)||b.t-a.t);
  $('hList').innerHTML=ls.length?ls.slice(0,60).map(x=>{
    if(x.tipo==='a'){const a=x.a;return `<li><span class="n">${esc(fmtD(a.data))} · ${esc(ESP[a.esporte]?.nome||a.esporte)}</span><span class="m">${esc([a.min+' min',ESFORCO.find(e=>e[0]===a.rpe)?.[1],a.km?a.km+' km':'',a.nota].filter(Boolean).join(' · '))}</span><span class="r"><b>${esc(a.min)}′</b></span></li>`}
    const s=x.s,t=p.treinos[s.treino];if(!t)return'';const its=t.fases[s.fase??faseDe(s.data)]||[],nd=its.filter(x=>{const y=s.itens?.[x[0]]||{};return y.feito||(x[2]&&(y.sets||0)>=x[2])}).length;
    const extra=[s.min?s.min+' min':'',s.peso?s.peso+' kg':'',s.glic1?'glicemia '+s.glic1+(s.glic2?' → '+s.glic2:''):'',s.nota||''].filter(Boolean).join(' · ');
    return `<li><span class="n">${esc(fmtD(s.data))} · ${esc(t.nome)}</span><span class="m">${esc(extra||t.foco)}</span><span class="r"><b>${nd}/${its.length}</b><button class="lk" data-d="${esc(s.data)}" data-t="${esc(s.treino)}">Abrir</button></span></li>`}).join(''):'<li class="empty" style="display:block">Nada marcado ainda. A semente está esperando, sem pressa.</li>';
  const ev={};for(const s of mine().slice().sort((a,b)=>a.data.localeCompare(b.data)))for(const[id,x]of Object.entries(s.itens||{})){const k=num(x.kg);if(k==null)continue;(ev[id]=ev[id]||{p:k,u:k,n:0}).u=k;ev[id].n++}
  const nomes={};for(const t of Object.values(p.treinos))for(const f of t.fases)for(const i of f)nomes[i[0]]=nomes[i[0]]||i[1];
  const top=Object.entries(ev).filter(([,v])=>v.n>1).sort((a,b)=>(b[1].u-b[1].p)-(a[1].u-a[1].p)).slice(0,6);
  $('hEvo').innerHTML=top.length?top.map(([id,v])=>`<li><span class="n">${esc(nomes[id]||id)}</span><span class="m">${v.n} treinos com carga anotada</span><span class="r"><b class="${v.u>v.p?'up':''}">${v.p} → ${v.u} kg</b></span></li>`).join(''):'<li class="empty" style="display:block;padding:10px 0">Aparece depois de anotar a carga em dois treinos.</li>';
  /* hábitos nos últimos 30 dias */
  const hs=habitosDe().filter(x=>x.k!=='agua');
  $('hHab').innerHTML=hs.length?hs.map(x=>{let n=0;for(let i=0;i<30;i++){if(habDoc(who,addD(hj,-i)).feitos[x.k])n++}return `<li><span class="n">${esc(x.nome)}</span><span class="m">nos últimos 30 dias</span><span class="r"><b>${n} ${n===1?'dia':'dias'}</b></span></li>`}).join(''):'<li class="empty" style="display:block;padding:10px 0">Escolha os hábitos no briefing para acompanhar aqui.</li>';
}
$('hList').addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(b)abrir(b.dataset.d,b.dataset.t)});

/* ---------- plano ---------- */
function renderPlano(){
  const p=PR[who],fa=pFase??Math.min(2,Math.max(0,faseDe(today()))),b=brief();
  $('pSched').innerHTML=ORD.map(d=>{const t=p.semana[d],gym=/^[A-E]$/.test(t||'');return `<div class="${gym?'g':''}">${DIAS[d]}<b>${esc(rotulo(who,t))}</b></div>`}).join('');
  $('pWhy').textContent=p.why;
  $('pSeg').innerHTML=FASES.map((f,i)=>`<button data-f="${i}" aria-pressed="${i===fa}">${f.curto}<small>${f.nome}</small></button>`).join('');
  $('pPhase').innerHTML=`<b>${FASES[fa].curto} · ${FASES[fa].nome}</b><p>${esc(FASES[fa].txt)}</p>`;
  $('pTips').innerHTML=p.cuidados.map(c=>`<li>${esc(c)}</li>`).join('');
  $('pFichas').innerHTML=Object.values(p.treinos).map((t,k)=>`<div class="ficha"${k===0?' style="margin-top:0"':''}><h3>${esc(t.nome)} <span>${esc(t.foco)}</span></h3><table class="ft"><thead><tr><th>Exercício · ${FASES[fa].curto.toLowerCase()}</th><th>Séries</th><th>Reps</th><th>Desc.</th></tr></thead><tbody>${t.fases[fa].map(i=>`<tr><td>${esc(i[1])}</td><td>${i[2]||'–'}</td><td>${esc(i[3])}</td><td>${i[4]?i[4]+' s':'–'}</td></tr>`).join('')}</tbody></table></div>`).join('');
  const resumo=b?[(b.esportes||[]).map(k=>ESP[k]?.nome).filter(Boolean).join(', '),(b.dias||[]).length+' dias · '+(b.dur||45)+' min · '+(b.hora||'18:00'),[...(b.saude||[])].map(k=>(LIMITES.find(l=>l[0]===k)||CONDICOES.find(c=>c[0]===k)||[,k])[1]).join(', ')].filter(Boolean):[];
  $('pBrief').innerHTML=(b?`<ul class="tips">${resumo.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p class="note">${BASE[who]?'A ficha deste perfil foi feita à mão. O briefing soma esportes nos dias livres e liga os lembretes.':''}</p>`)+
    `<div class="btns"><button class="cta sm ghost" data-rebf="1">${b?'Refazer o briefing':'Fazer o briefing'}</button>${BASE[who]?'':'<button class="lk" data-apagar="1">Apagar este perfil</button>'}</div><div class="status" id="pSt" aria-live="polite"></div>`;
  if(document.activeElement!==$('cIni'))$('cIni').value=inicio();
}
$('pSeg').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;pFase=+b.dataset.f;renderPlano()});
$('pBrief').addEventListener('click',async e=>{
  if(e.target.closest('[data-rebf]'))return abrirBriefing(who);
  const ap=e.target.closest('[data-apagar]');if(!ap)return;
  if(ap.dataset.ok!=='1'){ap.dataset.ok='1';ap.textContent='Toque de novo para apagar o perfil (os registros ficam guardados)';return}
  const id=who;delete perfDocs[id];montarPerfis();setWho(ordemPerfis()[0]);
  if(db)try{await db.doc('perfis/'+id).delete()}catch(x){}
});
$('cIni').addEventListener('change',async e=>{const v=e.target.value,st=$('cSt');if(!v)return;if(!db){st.textContent='Sem conexão com o banco.';st.className='status err';return}
  try{await db.doc('config/geral').set({...cfg,inicio:v});st.textContent='Data salva.';st.className='status'}catch(x){st.textContent='Não salvou ('+(x.code||'erro')+').';st.className='status err'}});

/* ---------- briefing ---------- */
let bf=null,bfStep=0,bfFor=null,bfAuto=false;
const PREFILL=window.FEELIK_CONFIG?.semExemplos?{}:{
 perfil1:{objetivos:['saude','massa'],esportes:['musculacao'],equip:['academia'],nivel:'0',dias:[1,2,3,4,5],dur:60,hora:'18:00',saude:['joelho','diabetes'],habitos:['creatina','agua','sono']},
 perfil2:{objetivos:['saude','postura'],esportes:['musculacao','pilates'],equip:['academia'],nivel:'0',dias:[1,2,3,4,5],dur:45,hora:'18:00',saude:[],habitos:['agua','sono']}
};
const outrosEsp=b=>(b.esportes||[]).filter(k=>ESP[k]&&ESP[k].tipo!=='forca');
const BF=[
 {k:'nome',t:'Como você se chama?',s:'O nome aparece no topo do app.',when:()=>!BASE[bfFor]},
 {k:'objetivos',t:'O que você quer com o treino?',s:'Escolha até 2.'},
 {k:'esportes',t:'O que você pratica ou quer praticar?',s:'Pode marcar vários. A força entra no plano de todo mundo, mesmo sem marcar.'},
 {k:'principal',t:'Qual é o principal?',s:'Ele ganha prioridade e os melhores dias da semana.',when:b=>outrosEsp(b).length>1},
 {k:'equip',t:'Onde e com o quê você treina?',s:'Marque tudo a que você tem acesso. Isso decide os exercícios.'},
 {k:'nivel',t:'Como você está hoje?',s:'Sem julgamento: é só para acertar o ponto de partida.'},
 {k:'dias',t:'Quais dias você consegue treinar?',s:'Conte os dias de esporte também. Os outros ficam para descansar.'},
 {k:'hora',t:'Que horas você costuma treinar?',s:'É o horário dos lembretes no celular.'},
 {k:'saude',t:'Alguma lesão ou condição de saúde?',s:'O plano troca os exercícios que pioram cada caso. Quem tem acesso a este app vê estas respostas.'},
 {k:'corpo',t:'Peso e idade',s:'Opcional. Serve para calcular a meta de água e de proteína.'},
 {k:'habitos',t:'O que você quer lembrar todo dia?',s:'Vira uma lista no Hoje e lembretes na agenda do celular.'},
 {k:'resumo',t:'Seu plano',s:''}
];
const passos=()=>BF.filter(s=>!s.when||s.when(bf));
function abrirBriefing(p){bfFor=p;const base=p&&perfDocs[p]?.briefing||PREFILL[p]||{objetivos:[],esportes:[],equip:[],nivel:'1',dias:[1,3,5],dur:60,hora:'18:00',saude:[],habitos:['agua','sono']};
  bf=JSON.parse(JSON.stringify(base));bf.nomeP=p&&!BASE[p]?perfDocs[p]?.nome||'':'';bfStep=0;$('bf').hidden=false;document.body.style.overflow='hidden';renderBF();$('bf').focus()}
function fecharBriefing(){if(!ordemPerfis().length)return;bfAuto=false;$('bf').hidden=true;document.body.style.overflow='';bf=null}
const chip=(v,l,on,d,attr='data-v')=>`<button ${attr}="${esc(v)}" aria-pressed="${!!on}">${esc(l)}${d?`<small>${esc(d)}</small>`:''}</button>`;
function renderBF(){
  const ps=passos(),st=ps[Math.min(bfStep,ps.length-1)],b=bf,k=st.k;let c='';
  if(k==='nome')c=`<input id="bfNome" value="${esc(b.nomeP)}" placeholder="Seu nome" autocomplete="given-name">`;
  if(k==='objetivos')c=`<div class="chips big">${OBJETIVOS.map(([v,l])=>chip(v,l,b.objetivos.includes(v))).join('')}</div>`;
  if(k==='esportes')c=ESP_GRUPOS.map(g=>`<div class="grp"><span class="lbl">${g}</span><div class="chips">${Object.entries(ESP).filter(([,e])=>e.g===g).map(([v,e])=>chip(v,e.nome,b.esportes.includes(v))).join('')}</div></div>`).join('');
  if(k==='principal')c=`<div class="chips big">${outrosEsp(b).map(v=>chip(v,ESP[v].nome,b.principal===v)).join('')}</div>`;
  if(k==='equip')c=`<div class="chips big col">${EQUIP.map(([v,l,d])=>chip(v,l,b.equip.includes(v),d)).join('')}</div>`;
  if(k==='nivel')c=`<div class="chips big col">${NIVEIS.map(([v,l,d])=>chip(v,l,b.nivel===v,d)).join('')}</div>`;
  if(k==='dias')c=`<div class="days">${ORD.map(d=>chip(d,DIAS[d],b.dias.includes(d))).join('')}</div><p class="note">${b.dias.length} ${b.dias.length===1?'dia':'dias'} por semana${b.dias.length>=6?'. Bastante! Um dia vai ser leve, para recuperar.':''}</p>
    <span class="lbl" style="margin-top:20px">Quanto tempo por sessão?</span><div class="chips">${[20,30,45,60,90].map(m=>chip(m,m+' min',+b.dur===m,'','data-dur')).join('')}</div>`;
  if(k==='hora')c=`<div class="chips">${['06:00','07:00','12:00','17:00','18:00','19:00','20:00'].map(h=>chip(h,h,b.hora===h)).join('')}</div><label class="lbl" for="bfHora" style="margin-top:16px">Outro horário</label><input type="time" id="bfHora" value="${esc(b.hora)}" style="max-width:160px">`;
  if(k==='saude')c=`<div class="grp"><span class="lbl">Lesão ou dor</span><div class="chips">${LIMITES.map(([v,l])=>chip(v,l,b.saude.includes(v))).join('')}</div></div><div class="grp"><span class="lbl">Condição de saúde</span><div class="chips">${CONDICOES.map(([v,l])=>chip(v,l,b.saude.includes(v))).join('')}</div></div><div class="chips" style="margin-top:14px">${chip('nada','Nenhuma',!b.saude.length)}</div>`;
  if(k==='corpo')c=`<div class="two"><div><label class="lbl" for="bfPeso">Peso (kg)</label><input id="bfPeso" inputmode="decimal" value="${esc(b.peso||'')}" placeholder="70"></div><div><label class="lbl" for="bfIdade">Idade</label><input id="bfIdade" inputmode="numeric" value="${esc(b.idade||'')}" placeholder="35"></div></div>`;
  if(k==='habitos')c=`<div class="chips big col">${Object.entries(HABITOS).map(([v,h])=>chip(v,h.nome,b.habitos.includes(v),h.txt.split('. ')[0]+'.')).join('')}</div>
    ${b.habitos.includes('creatina')?`<div class="two field"><div><label class="lbl" for="bfHC">Hora da creatina</label><input type="time" id="bfHC" value="${esc(b.hCreat||'08:00')}"></div><div></div></div>${(b.saude||[]).includes('diabetes')?'<p class="note">Com diabetes, a creatina é segura para a maioria, mas vale confirmar com o médico se houver qualquer alteração nos rins.</p>':''}`:''}
    ${b.habitos.includes('sono')?`<div class="two field"><div><label class="lbl" for="bfHS">Hora de deitar</label><input type="time" id="bfHS" value="${esc(b.hSono||'23:00')}"></div><div></div></div>`:''}
    <div class="two field"><div><label class="lbl" for="bfEx">Outro lembrete (opcional)</label><input id="bfEx" value="${esc(b.extra||'')}" placeholder="Ex.: remédio, vitamina"></div><div><label class="lbl" for="bfHE">Hora</label><input type="time" id="bfHE" value="${esc(b.hExtra||'')}"></div></div>`;
  if(k==='resumo'){const pl=BASE[bfFor]?mesclarPlano(P[bfFor],b):gerarPlano(b,b.nomeP);
    c=`<div class="sched">${ORD.map(d=>{const t=pl.semana[d];return `<div class="${/^[A-E]$/.test(t||'')?'g':''}">${DIAS[d]}<b>${esc(t?(/^[A-E]$/.test(t)?t:({cardio:'Bike',pilates:'Pilates',livre:'Livre'})[t]||pl.treinos[t]?.nome.split(' ')[0]||t):'–')}</b></div>`}).join('')}</div>
     <p style="margin:14px 0 0;font-size:15px">${esc(pl.why)}</p>
     <ul class="rows" style="margin-top:12px">${Object.values(pl.treinos).map(t=>`<li><span class="n">${esc(t.nome)}</span><span class="m">${esc(t.foco)} · ${t.fases[0].length} itens</span></li>`).join('')}</ul>
     ${BASE[bfFor]?'<p class="note">A ficha feita à mão continua igual. O briefing soma os esportes novos nos dias livres e liga hábitos e lembretes.</p>':''}
     <div class="status" id="bfSt" aria-live="polite"></div>`}
  const last=st.k==='resumo';
  $('bfIn').innerHTML=`<div class="bfbar"><i style="width:${(ps.indexOf(st)+1)/ps.length*100}%"></i></div>
   <div class="bfhead"><span class="mut">${ps.indexOf(st)+1} de ${ps.length}</span>${ordemPerfis().length?'<button class="lk" data-x="1">Fechar</button>':''}</div>
   <h2 class="bft" id="bfT">${esc(st.t)}</h2>${st.s?`<p class="note bfs">${esc(st.s)}</p>`:''}<div class="bfc">${c}</div>
   <div class="bfnav">${bfStep?'<button class="cta ghost" data-back="1">Voltar</button>':'<span></span>'}<button class="cta" data-next="1">${last?'Salvar e começar':'Continuar'}</button></div><div class="status err" id="bfErr" aria-live="polite"></div>`;
  $('bf').scrollTop=0;
}
function lerCampos(){const v=id=>$(id)?.value?.trim();
  if($('bfNome'))bf.nomeP=v('bfNome');if($('bfHora')&&v('bfHora'))bf.hora=v('bfHora');if($('bfPeso'))bf.peso=v('bfPeso');if($('bfIdade'))bf.idade=v('bfIdade');
  if($('bfHC'))bf.hCreat=v('bfHC');if($('bfHS'))bf.hSono=v('bfHS');if($('bfEx'))bf.extra=v('bfEx');if($('bfHE'))bf.hExtra=v('bfHE')}
$('bf').addEventListener('click',async e=>{const t=e.target;if(!bf)return;
  const ps=passos(),st=ps[Math.min(bfStep,ps.length-1)];
  if(t.closest('[data-x]'))return fecharBriefing();
  const ch=t.closest('[data-v]'),du=t.closest('[data-dur]');
  if(du){lerCampos();bf.dur=+du.dataset.dur;return renderBF()}
  if(ch){lerCampos();const v=ch.dataset.v,k=st.k;
    if(k==='objetivos'){const a=bf.objetivos;if(a.includes(v))a.splice(a.indexOf(v),1);else{a.push(v);if(a.length>2)a.shift()}}
    else if(['esportes','equip','habitos'].includes(k)){const a=bf[k];a.includes(v)?a.splice(a.indexOf(v),1):a.push(v)}
    else if(k==='dias'){const d=+v,a=bf.dias;a.includes(d)?a.splice(a.indexOf(d),1):a.push(d)}
    else if(k==='saude'){if(v==='nada')bf.saude=[];else{const a=bf.saude;a.includes(v)?a.splice(a.indexOf(v),1):a.push(v)}}
    else if(k==='hora')bf.hora=v;else bf[k]=v;
    return renderBF()}
  if(t.closest('[data-back]')){lerCampos();bfStep=Math.max(0,bfStep-1);return renderBF()}
  if(t.closest('[data-next]')){lerCampos();const err=$('bfErr');
    const falta=st.k==='nome'&&!bf.nomeP?'Diga seu nome.':st.k==='esportes'&&!bf.esportes.length?'Marque pelo menos uma atividade.':st.k==='dias'&&!bf.dias.length?'Escolha pelo menos um dia.':st.k==='equip'&&!bf.equip.length?'Marque pelo menos uma opção (pode ser “Só o peso do corpo”).':'';
    if(falta){err.textContent=falta;return}
    if(st.k!=='resumo'){bfStep++;return renderBF()}
    /* salvar */
    const id=bfFor||'p'+Date.now().toString(36),{nomeP,...b}=bf;
    if(b.principal&&!outrosEsp(b).includes(b.principal))delete b.principal;
    const doc={nome:BASE[id]?BASE[id].nome:nomeP,briefing:b,criado:perfDocs[id]?.criado||Date.now(),atualizado:Date.now()};
    perfDocs[id]=doc;montarPerfis();fecharBriefing();renderWho();setWho(id);show('hoje');
    if(!db){aviso('hSt');return}
    try{await db.doc('perfis/'+id).set(doc)}catch(x){const s=$('hSt');if(s){s.textContent='O briefing não salvou ('+(x.code||'erro')+'). Tente de novo.';s.className='status err'}}
  }
});
$('bf').addEventListener('keydown',e=>{if(e.key==='Escape')fecharBriefing();if(e.key==='Enter'&&e.target.matches('input'))$('bf').querySelector('[data-next]')?.click()});

/* ---------- desenho ---------- */
function draw(force){
  if(!who||!PR[who]){if(!bf){abrirBriefing(null);bfAuto=true}return}
  renderHero();
  if(tab==='hoje'){const a=document.activeElement;if(force||!($('v-hoje').contains(a)&&a.matches('input,textarea,select')))renderHoje()}
  if(tab==='treino'){const a=document.activeElement;if(force||!(dirty||($('dBody').contains(a)&&a.matches('input,textarea'))))renderTreino()}
  if(tab==='time'){const a=document.activeElement;if(force||!($('v-time').contains(a)&&a.matches('input,textarea,select')))renderTime()}
  if(tab==='hist'){renderSemana();renderHist()}
  if(tab==='plano')renderPlano();
}
montarPerfis();renderWho();show('hoje');
/* para o app próprio (pwa.js): lembretes do perfil atual */
window.FKAPP={perfil:()=>who,nome:()=>PR[who]?.nome||'',eventos:()=>who&&PR[who]?eventos():[]};
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});

Promise.resolve(window.FK?FK.db():null).then(d=>{
  db=d;if(!db)return;
  const col=(nome,cb)=>db.collection(nome).onSnapshot(s=>{cb(Object.fromEntries(s.docs.map(x=>[x.id,{...x.data(),id:x.id}])));draw()},()=>{});
  db.collection('sessoes').onSnapshot(s=>{sess=Object.fromEntries(s.docs.map(x=>[x.id,{...x.data(),id:x.id}]));draw()},e=>{const s=$('st');if(s){s.textContent='Não foi possível ler os treinos ('+(e.code||'erro')+').';s.className='status err'}});
  col('perfis',m=>{perfDocs=m;const w=who;montarPerfis();if(bfAuto&&who&&bfStep===0)fecharBriefing();renderWho();if(w!==who)history.replaceState(null,'','#'+who);{const h=location.hash.slice(1);if(PR[h]&&h!==who){who=h;renderWho()}}});
  col('atividades',m=>{atv=m});
  col('habitos',m=>{hab=m});
  col('times',m=>{times=m});col('reacoes',m=>{reacoes=m});col('coments',m=>{coments=m});
  db.doc('config/geral').onSnapshot(s=>{cfg=s.exists?{...s.data()}:{};draw()},()=>{});
}).catch(()=>{});
}
