/* feelik treinos: onde os dados moram.
   O app só conversa com window.FK. Três modos, escolhidos sozinhos:
   - claude:   dentro do claude.ai (artifact), usa claude.use('db') e claude.use('assets').
   - nuvem:    app próprio com Supabase configurado em config.js (login, sincronia, time, push).
   - local:    app próprio sem Supabase: tudo fica no aparelho (localStorage).
   Os três expõem a mesma API de banco: doc(path).set/delete/onSnapshot e collection(nome).onSnapshot. */
window.FK=(function(){
 const cfg=window.FEELIK_CONFIG||{};
 const noClaude=!!(window.claude&&window.claude.use)&&!cfg.forcarLocal;

 /* ---------- claude.ai ---------- */
 if(noClaude)return{modo:'claude',
  db:()=>window.claude.use('db'),
  fotos:async()=>{const a=await window.claude.use('assets');if(!a)return null;return{upload:async b=>{const r=await a.upload(b);return{id:r.id,url:r.url||'/_blob/'+r.id}}}},
  conta:null};

 /* ---------- local (no aparelho) ---------- */
 function bancoLocal(){
  const K='fk:',ouv=new Map();
  const ler=p=>{try{const v=localStorage.getItem(K+p);return v?JSON.parse(v):null}catch(e){return null}};
  const col=n=>{const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(K+n+'/'))out.push({id:k.slice(K.length+n.length+1),data:()=>ler(k.slice(K.length))})}return{docs:out}};
  const avisar=p=>{const n=p.split('/')[0];for(const[k,fs] of ouv)if(k===p||k==='col:'+n)for(const f of fs)queueMicrotask(()=>f(k===p?snapDoc(p):col(n)))};
  const snapDoc=p=>{const v=ler(p);return{exists:!!v,data:()=>v}};
  const on=(k,f,ini)=>{if(!ouv.has(k))ouv.set(k,new Set());ouv.get(k).add(f);queueMicrotask(()=>f(ini()));return()=>ouv.get(k).delete(f)};
  addEventListener('storage',e=>{if(e.key&&e.key.startsWith(K))avisar(e.key.slice(K.length))});
  return{
   doc:p=>({set:async d=>{localStorage.setItem(K+p,JSON.stringify(d));avisar(p)},delete:async()=>{localStorage.removeItem(K+p);avisar(p)},onSnapshot:(f)=>on(p,f,()=>snapDoc(p))}),
   collection:n=>({onSnapshot:(f)=>on('col:'+n,f,()=>col(n))})
  };
 }
 /* foto local: reduz e guarda como data URL (cabe no aparelho) */
 const fotoLocal={upload:async b=>({id:'',url:await reduzir(b,900,.72)})};

 if(!cfg.supabaseUrl)return{modo:'local',db:async()=>bancoLocal(),fotos:async()=>fotoLocal,conta:null};

 /* ---------- nuvem (Supabase) ---------- */
 let sb=null,grupo=null;
 const pronto=(async()=>{
  const{createClient}=await import('https://esm.sh/@supabase/supabase-js@2.49.1');
  sb=createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,detectSessionInUrl:true}});
  return sb;
 })();
 async function sessao(){await pronto;const{data}=await sb.auth.getSession();return data.session}
 async function meuGrupo(){await pronto;const{data,error}=await sb.from('membros').select('grupo, grupos(nome, convite)').maybeSingle();if(error)throw error;grupo=data;return data}
 function bancoNuvem(){
  const canal=sb.channel('docs-'+Math.random().toString(36).slice(2));const ouv=[];
  canal.on('postgres_changes',{event:'*',schema:'public',table:'docs'},ch=>{const r=ch.new&&ch.new.path?ch.new:ch.old;for(const o of ouv)o(r)}).subscribe();
  const snapDoc=r=>({exists:!!r,data:()=>r?r.data:null});
  return{
   doc:p=>({
    set:async d=>{const{error}=await sb.from('docs').upsert({path:p,col:p.split('/')[0],data:d,atualizado:new Date().toISOString()},{onConflict:'grupo,path'});if(error)throw Object.assign(new Error(error.message),{code:error.code||'erro'})},
    delete:async()=>{const{error}=await sb.from('docs').delete().eq('path',p);if(error)throw error},
    onSnapshot:(f,fe)=>{const ler=async()=>{const{data,error}=await sb.from('docs').select('data').eq('path',p).maybeSingle();if(error){fe&&fe(error);return}f(snapDoc(data))};ler();ouv.push(r=>{if(r&&r.path===p)ler()})}
   }),
   collection:n=>({onSnapshot:(f,fe)=>{let t=null;const ler=async()=>{const{data,error}=await sb.from('docs').select('path,data').eq('col',n);if(error){fe&&fe(error);return}f({docs:data.map(r=>({id:r.path.slice(n.length+1),data:()=>r.data}))})};
     ler();ouv.push(r=>{if(!r||!r.path||r.path.startsWith(n+'/')){clearTimeout(t);t=setTimeout(ler,150)}})}})
  };
 }
 let resolverDb;const dbPronto=new Promise(r=>resolverDb=r);
 return{modo:'nuvem',cfg,
  db:()=>dbPronto,
  fotos:async()=>({upload:async b=>{await pronto;const f=await reduzir(b,1600,.82,true);const nome=(grupo?.grupo||'sem')+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+'.jpg';
   const{error}=await sb.storage.from('fotos').upload(nome,f,{contentType:'image/jpeg'});if(error)throw error;return{id:nome,url:sb.storage.from('fotos').getPublicUrl(nome).data.publicUrl}}}),
  conta:{
   cliente:async()=>{await pronto;return sb},
   sessao,meuGrupo,
   entrar:async email=>{await pronto;const{error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.href.split('#')[0]}});if(error)throw error},
   sair:async()=>{await pronto;await sb.auth.signOut();location.reload()},
   criarGrupo:async nome=>{await pronto;const{error}=await sb.rpc('criar_grupo',{p_nome:nome});if(error)throw error;return meuGrupo()},
   entrarGrupo:async codigo=>{await pronto;const{error}=await sb.rpc('entrar_grupo',{p_convite:codigo.trim()});if(error)throw error;return meuGrupo()},
   liberar:()=>resolverDb(bancoNuvem()),
   avisarTime:async(titulo,texto)=>{await pronto;try{await sb.functions.invoke('aviso-time',{body:{titulo,texto}})}catch(e){}}
  }};
})();

/* reduz uma foto antes de guardar ou enviar */
async function reduzir(blob,max,q,comoBlob){
 const url=URL.createObjectURL(blob);
 try{const img=await new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=er;i.src=url});
  const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return comoBlob?await new Promise(r=>c.toBlob(r,'image/jpeg',q)):c.toDataURL('image/jpeg',q);
 }finally{URL.revokeObjectURL(url)}
}
