/* feelik treinos: o que só existe no app próprio (fora do claude.ai):
   instalar na tela inicial, entrar com e-mail, grupo, notificações push e backup. */
(function(){
 if(!window.FK||FK.modo==='claude')return;
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const cfg=window.FEELIK_CONFIG||{};
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 const instalado=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 let pedido=null,reg=null,conta=null,msg='';

 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').then(r=>{reg=r;render();sincronizarLembretes()}).catch(()=>{});
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e;render()});
 addEventListener('appinstalled',()=>{pedido=null;render()});

 /* ---------- tela "Este app" (em Plano) ---------- */
 function render(){
  const box=$('pApp');if(!box)return;let o='';
  o+=`<div class="card"><b>Na tela inicial</b>`;
  if(instalado())o+=`<p>Instalado. Abre como app, em tela cheia.</p>`;
  else if(pedido)o+=`<p>Instale para abrir como app, sem a barra do navegador.</p><button class="cta sm" id="pwInst">Instalar o feelik</button>`;
  else if(ios)o+=`<p>No iPhone: toque em <b>Compartilhar</b> (o quadrado com a seta) e depois em <b>Adicionar à Tela de Início</b>. No iPhone, a notificação só funciona com o app instalado assim.</p>`;
  else o+=`<p>No menu do navegador, escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p>`;
  o+=`</div>`;
  o+=`<div class="card"><b>Notificações</b>`;
  const perm=('Notification' in window)?Notification.permission:'indisponivel';
  if(FK.modo!=='nuvem')o+=`<p>Para o celular avisar do treino com o app fechado, o feelik precisa da nuvem (Supabase), que ainda não foi ligada neste endereço. Enquanto isso, use os lembretes da agenda, na aba Hoje.</p>`;
  else if(!('PushManager' in window))o+=`<p>${ios&&!instalado()?'Instale o app na tela inicial primeiro (veja acima) e abra por lá.':'Este navegador não recebe notificações.'}</p>`;
  else if(perm==='denied')o+=`<p>As notificações estão bloqueadas para este site. Libere nas configurações do navegador e volte aqui.</p>`;
  else o+=`<p>${estado.push?'Ativadas neste aparelho para '+esc(FKAPP.nome())+'. Os horários seguem o seu plano e se atualizam sozinhos.':'O celular avisa do treino 30 min antes, dos hábitos no horário e quando alguém do time treina.'}</p>
    <div class="btns"><button class="cta sm${estado.push?' ghost':''}" id="pwPush">${estado.push?'Desativar neste aparelho':'Ativar notificações'}</button>${estado.push?'<button class="lk" id="pwTeste">Mandar um teste</button>':''}</div>`;
  o+=`</div>`;
  if(FK.modo==='nuvem'&&conta)o+=`<div class="card"><b>Conta e grupo</b><p>${esc(conta.email)}${conta.grupo?' · grupo <b>'+esc(conta.grupo.grupos?.nome||'')+'</b>':''}</p>${conta.grupo?`<p>Código para chamar alguém: <b class="code">${esc(conta.grupo.grupos?.convite||'')}</b></p>`:''}<div class="btns"><button class="lk" id="pwSair">Sair</button></div></div>`;
  if(FK.modo==='nuvem'&&conta?.grupo){
   o+=`<div class="card"><b>Strava</b>`+(integ.strava==null?'<p>Verificando…</p>':integ.strava?`<p>Conectado. Importe as atividades na aba Hoje.</p><div class="btns"><button class="lk" id="pwStvSair">Desconectar o Strava</button></div>`:`<p>Não conectado. Conecte na aba Hoje, em Trazer do Strava.</p>`)+`</div>`;
   o+=`<div class="card"><b>Apple Saúde (iPhone)</b>`;
   if(integ.codigo)o+=`<p>Seu código para o Atalho. Ele aparece só agora: copie e cole no Atalho.</p><p><b class="code" style="font-size:13px;word-break:break-all;letter-spacing:0">${esc(integ.codigo)}</b></p><div class="btns"><button class="cta sm ghost" id="pwCopiar">Copiar código</button></div>
     <p class="note">Endereço do Atalho:<br><b style="word-break:break-all">${esc(cfg.supabaseUrl)}/functions/v1/saude</b></p>`;
   else o+=`<p>${integ.saude?'Atalho ligado para '+esc(FKAPP.nome())+'. Último envio ou criação: '+esc(new Date(integ.saude).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}))+'.':'Um Atalho do iPhone manda os treinos do Apple Saúde (e do Apple Watch) para '+esc(FKAPP.nome())+' todo dia, sozinho.'}</p>`;
   o+=`<ol class="tips passos"><li>Toque em <b>Gerar código</b> e copie.</li><li>No app Atalhos, crie o atalho seguindo o guia (link abaixo). São 5 ações.</li><li>Em Automação, faça ele rodar todo dia às 21h.</li></ol>
     <div class="btns"><button class="cta sm${integ.saude?' ghost':''}" id="pwSaude">${integ.saude?'Gerar código novo':'Gerar código'}</button>${integ.saude?'<button class="lk" id="pwSaudeSair">Desligar</button>':''}</div>
     <p class="note"><a href="${esc(cfg.guiaAtalho||'https://github.com/perfil2-bechis/feelik-treinos/blob/main/ATALHO-SAUDE.md')}" target="_blank" rel="noopener">Guia do Atalho, passo a passo</a>. Gerar um código novo desliga o anterior.</p></div>`;
  }
  if(FK.modo==='local')o+=`<div class="card"><b>Seus dados</b><p>Ficam só neste aparelho. Faça um backup de vez em quando.</p><div class="btns"><button class="cta sm ghost" id="pwExp">Baixar backup</button><label class="cta sm ghost lblbtn">Restaurar backup<input type="file" accept="application/json" id="pwImp" hidden></label></div></div>`;
  if(msg)o+=`<div class="status">${esc(msg)}</div>`;
  box.innerHTML=o;
 }
 document.addEventListener('click',async e=>{
  const t=e.target;if(!t.closest('#pApp'))return;
  if(t.id==='pwInst'&&pedido){pedido.prompt();await pedido.userChoice.catch(()=>{});pedido=null;render()}
  if(t.id==='pwPush'){msg='';try{estado.push?await desativarPush():await ativarPush()}catch(x){msg='Não deu certo: '+(x.message||x)}render()}
  if(t.id==='pwTeste'){const sb=await FK.conta.cliente();await sb.functions.invoke('aviso-time',{body:{titulo:'feelik',texto:'Teste: as notificações estão funcionando.',so_eu:true}});msg='Teste enviado.';render()}
  if(t.id==='pwSair')FK.conta.sair();
  if(t.id==='pwExp'){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('fk:'))d[k]=localStorage.getItem(k)}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='feelik-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()}
 });
 document.addEventListener('click',async e=>{const t=e.target;if(!t.closest('#pApp'))return;
  try{const sb=()=>FK.conta.cliente();
   if(t.id==='pwSaude'){const{data,error}=await (await sb()).rpc('gerar_token_saude',{p_perfil:FKAPP.perfil(),p_tz:Intl.DateTimeFormat().resolvedOptions().timeZone});if(error)throw error;integ.codigo=data;integ.saude=Date.now();msg=''}
   if(t.id==='pwSaudeSair'){await (await sb()).rpc('apagar_token_saude',{p_perfil:FKAPP.perfil()});integ.saude=null;integ.codigo=null;msg='Atalho desligado. Pode apagar o atalho do iPhone.'}
   if(t.id==='pwCopiar'){await navigator.clipboard.writeText(integ.codigo);msg='Código copiado.'}
   if(t.id==='pwStvSair'){await (await sb()).functions.invoke('strava',{body:{acao:'desconectar'}});integ.strava=false;msg='Strava desconectado.'}
  }catch(x){msg='Não deu certo: '+(x.message||x)}
  if(['pwSaude','pwSaudeSair','pwCopiar','pwStvSair'].includes(t.id))render()});
 const integ={strava:null,saude:null,codigo:null};let integPerfil=null;
 async function lerInteg(){if(FK.modo!=='nuvem'||!conta?.grupo||!window.FKAPP?.perfil())return;const p=FKAPP.perfil();if(p!==integPerfil){integPerfil=p;integ.codigo=null}
  try{const sb=await FK.conta.cliente();const[a,b]=await Promise.all([sb.functions.invoke('strava',{body:{acao:'status'}}),sb.rpc('status_saude',{p_perfil:p})]);integ.strava=!!a.data?.conectado;integ.saude=b.data||null}catch(x){integ.strava=false}render()}
 document.addEventListener('click',e=>{if(e.target.closest('#t-plano')||e.target.closest('#whoG'))setTimeout(lerInteg,300)});
 document.addEventListener('change',async e=>{if(e.target.id!=='pwImp')return;const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());let n=0;for(const[k,v] of Object.entries(d))if(k.startsWith('fk:')&&typeof v==='string'){localStorage.setItem(k,v);n++}msg=n+' registros restaurados. Recarregando…';render();setTimeout(()=>location.reload(),800)}catch(x){msg='Arquivo inválido.';render()}});

 /* ---------- push ---------- */
 const estado={push:false};
 const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
 function lembretes(){/* o servidor só compara dia e hora: o aviso de 30 min já vem descontado */
  return (window.FKAPP?.eventos()||[]).map(e=>{const[h,m]=e.hora.split(':').map(Number);let t=h*60+m-(e.alarme||0),dia=e.dow;if(t<0){t+=1440;if(dia!=null)dia=(dia+6)%7}
   return{titulo:e.titulo.replace(' · feelik',''),texto:e.alarme?'Daqui a '+e.alarme+' min · '+e.desc.split('. Abra')[0]:e.desc,hora:String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'),dia}});
 }
 async function assinatura(){if(!reg)reg=await navigator.serviceWorker.ready;return reg.pushManager.getSubscription()}
 async function ativarPush(){
  if(!cfg.vapidPublicKey)throw new Error('falta a chave VAPID em config.js');
  const p=await Notification.requestPermission();if(p!=='granted')throw new Error('permissão negada');
  if(!reg)reg=await navigator.serviceWorker.ready;
  const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(cfg.vapidPublicKey)});
  await salvarSub(sub);estado.push=true;msg='Pronto. Este aparelho vai avisar.';
 }
 async function salvarSub(sub){const sb=await FK.conta.cliente();const j=sub.toJSON();
  const{error}=await sb.from('push_subs').upsert({endpoint:j.endpoint,sub:j,perfil:FKAPP.perfil(),lembretes:lembretes(),tz:Intl.DateTimeFormat().resolvedOptions().timeZone,atualizado:new Date().toISOString()},{onConflict:'endpoint'});
  if(error)throw error}
 async function desativarPush(){const sub=await assinatura();if(sub){const sb=await FK.conta.cliente();await sb.from('push_subs').delete().eq('endpoint',sub.endpoint);await sub.unsubscribe()}estado.push=false;msg='Notificações desligadas neste aparelho.'}
 /* a cada abertura, os horários do plano atual vão para o servidor */
 async function sincronizarLembretes(){if(FK.modo!=='nuvem'||!('PushManager' in window)||!reg)return;try{const sub=await reg.pushManager.getSubscription();estado.push=!!sub&&Notification.permission==='granted';if(estado.push&&conta?.grupo)await salvarSub(sub)}catch(x){}render()}
 document.addEventListener('click',e=>{if(e.target.closest('#whoG')||e.target.closest('[data-next]'))setTimeout(sincronizarLembretes,800)});

 /* ---------- entrada (nuvem): e-mail → grupo → app ---------- */
 async function portao(){
  const g=document.createElement('div');g.className='gate';g.innerHTML='<div id="gtIn"></div>';document.body.appendChild(g);
  const tela=h=>{$('gtIn').innerHTML=`<div class="wm" style="margin-bottom:40px">feelik</div>`+h};
  const s=await FK.conta.sessao();
  if(!s){tela(`<h2 class="bft">Entrar</h2><p class="note bfs">Mandamos um link para o seu e-mail. Sem senha.</p><div class="field"><label class="lbl" for="gtMail">E-mail</label><input id="gtMail" type="email" autocomplete="email" inputmode="email"></div><button class="cta" id="gtGo">Receber o link</button><div class="status" id="gtSt"></div>`);
   $('gtGo').onclick=async()=>{const m=$('gtMail').value.trim(),st=$('gtSt');if(!/.+@.+\..+/.test(m)){st.textContent='Confira o e-mail.';st.className='status err';return}
    try{await FK.conta.entrar(m);st.textContent='Pronto: abra o link que chegou no seu e-mail, neste aparelho.';st.className='status'}catch(x){st.textContent='Não deu certo ('+(x.message||'erro')+').';st.className='status err'}};return}
  let gr=await FK.conta.meuGrupo().catch(()=>null);
  const fim=()=>{conta={email:s.user.email,grupo:gr};g.remove();FK.conta.liberar();render();sincronizarLembretes();setTimeout(lerInteg,1500)};
  if(gr)return fim();
  tela(`<h2 class="bft">Seu grupo</h2><p class="note bfs">Quem está no mesmo grupo vê os treinos, o time e o feed uns dos outros. Pode ser a família, o casal ou a turma do beach tennis.</p>
   <div class="card"><b>Criar um grupo</b><div class="field"><input id="gtNome" placeholder="Ex.: Casa, Turma da areia"></div><button class="cta" id="gtCriar">Criar</button></div>
   <div class="card"><b>Entrar com um código</b><div class="field"><input id="gtCod" placeholder="Código de 6 letras" autocapitalize="off"></div><button class="cta ghost" id="gtEntrar">Entrar no grupo</button></div><div class="status err" id="gtSt"></div>`);
  $('gtCriar').onclick=async()=>{try{gr=await FK.conta.criarGrupo($('gtNome').value.trim()||'Meu grupo');fim()}catch(x){$('gtSt').textContent='Não deu certo ('+(x.message||'erro')+').'}};
  $('gtEntrar').onclick=async()=>{try{gr=await FK.conta.entrarGrupo($('gtCod').value);if(!gr)throw new Error('código não encontrado');fim()}catch(x){$('gtSt').textContent='Não deu certo ('+(x.message||'erro')+').'}};
 }
 if(FK.modo==='nuvem')portao();
 render();
})();
