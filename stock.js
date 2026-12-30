// Ajustes de stock: uso interno y cajas abiertas. Usa el buscador, las fotos y la base del panel (index.html).
window.armaStock=({$,E,S,W,idx,norm,hoy,fe,busca,variante,webDe,deWeb,foto,url,toast,tabs,guardar})=>{
const OTRO=['','Otro o varios',''],MED='(?:GRS?|G|KG|MM|CM|ML|L|M|MTS?|H|HJS|HOJAS|YDS?)';
// "BOLIGRAFO BIC OPACO CAJA X 50U" -> 50 unidades y "BOLIGRAFO BIC OPACO"
const CAJA=new RegExp(`(?<!\\d\\s?)\\b((?:CAJA|PACK|TUBO|DISPLAY|BOLSA|BLISTER|PAQUETE|BULTO|POTE|EXHIBIDOR|ESTUCHE|SET)\\s+(?:DE\\s+)?)?(?:X|POR)\\s*(\\d{1,4})(?!\\d)(?!\\s*${MED}\\b)(?!\\s*X)\\s*(?:U|UN|UND|UNI|UNID|UNIDADES)?\\b\\.?`,'i');
const lee=p=>{const m=CAJA.exec(p.nom);return m&&+m[2]>1?{uni:+m[2],base:norm(p.nom.replace(m[0],' ')).replace(/\s+/g,' ').trim()}:null};
const halla=t=>{const s=t.trim();if(!s)return[];if(!idx.b.has(s)){const v=variante(s);if(v)return[v];if(!idx.c.has(s)&&W.p.has(s))return[{p:deWeb(W.p.get(s)),v:null}]}return busca(s).map(p=>({p,v:null}))};
const cols=p=>webDe(p)?.[3]?.filter(v=>v[1])||[];
const hit=({p,v},j)=>`<button type="button" class="hit" data-j="${j}">${foto(v?.[2]||webDe(p)?.[2])}<span><strong>${E(p.nom)}</strong><br><span class="small soft">${v?'Color '+E(v[1]):p.c?'Código '+p.c:'No está en el último Excel de Kiboo'}</span></span><span class="small">${p.s==null?'':'Stock '+p.s}</span></button>`;
const buscador=(q,out,elige)=>{let h=[];const ver=()=>{h=halla(q.value);out.innerHTML=h.map(hit).join('')||(q.value.trim().length>1?'<p style="padding:12px 4px">No lo encontré. Probá con otra palabra o con el código.</p>':'')};
  q.oninput=ver;q.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();ver();if(h.length===1)elige(h[0])};out.onclick=e=>{const b=e.target.closest('.hit');b&&elige(h[+b.dataset.j])};return()=>{q.value='';out.innerHTML=''}};
// Ventana para anotar
let P,V,SU,SV,modo;
const unico=p=>{const c=cols(p);return c.length===1?c[0]:null};
const mismo=(p,v)=>{const c=cols(p);return c.length===1?c[0]:v&&c.find(x=>norm(x[1])===norm(v[1]))||null};
const chips=(el,p,v)=>{const c=cols(p),L=c.length>1?[...c,OTRO]:[];el.parentNode.hidden=!L.length;el.innerHTML=L.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="${!!v&&x[1]===v[1]&&x[0]===v[0]}">${foto(x[2])}${E(x[1])}</button>`).join('')};
const elegir=(p,i)=>{const c=cols(p);return c[i]||OTRO};
function suelto(p,v){SU=p;SV=v||(p?mismo(p,V):null);pinta()}
function pinta(){$('kFoto').innerHTML=foto(V?.[2]||webDe(P)?.[2]);chips($('kCol'),P,V);
  document.querySelectorAll('#kModo button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===modo));$('kUso').hidden=modo!=='uso';$('kCaja').hidden=modo!=='caja';$('kCantT').textContent=modo==='caja'?'Cajas que se abren':'Cantidad que se saca';
  $('kSu').hidden=!SU;$('kBus').hidden=!!SU;if(SU){$('kSuN').innerHTML=`${foto(SV?.[2]||webDe(SU)?.[2])}<span><strong>${E(SU.nom)}</strong><br><span class="small soft">${E([SU.c&&'Código '+SU.c,SV&&'Color '+SV[1]].filter(Boolean).join(' · '))}</span></span><button type="button" class="link" id="kCam">Cambiar</button>`;chips($('kSuC'),SU,SV);if(SV&&SV!==OTRO&&SV===mismo(SU,V))$('kSuC').parentNode.hidden=true}
  resumen()}
const falta=t=>{$('kErr').textContent=t;$('kErr').hidden=false};
function resumen(){$('kErr').hidden=true;const n=+$('kCant').value||0,u=+$('kUni').value||0,c=v=>v?' '+v[1]:'';$('kRes').innerHTML=`<p><span class="pill r">Sacar ${n}</span> ${E(P.nom+c(V))}</p>`+(modo==='caja'?`<p><span class="pill g">Agregar ${n*u}</span> ${SU?E(SU.nom+c(SV)):'elegí el producto suelto'}</p>`:'')}
function abre({p,v}){P=p;V=v||unico(p);const k=lee(p),g=p.c&&S.cajas[p.c];$('kNom').textContent=p.nom;$('kDet').textContent=p.c?`Código ${p.c} · Stock ${p.s} al ${fe(S.fechaProd)}`:'Está en la web, pero no en el último Excel de Kiboo.';
  $('kCant').value=1;$('kNota').value='';$('kMot').selectedIndex=0;$('kUni').value=g?.uni||k?.uni||'';limpia2();SU=g&&idx.c.get(String(g.suelto))?.[0]||null;if(!SU&&k){const m=S.prod.filter(x=>x!==p&&norm(x.nom).replace(/\s+/g,' ')===k.base);if(m.length===1)SU=m[0]}SV=SU?mismo(SU,V):null;modo=SU?'caja':'uso';
  try{$('kQuien').value=localStorage.triskelQuien||''}catch{}pinta();$('dK').showModal();$('kCant').select()}
const limpia1=buscador($('qK'),$('hK'),abre),limpia2=buscador($('qS'),$('hS'),({p,v})=>{limpia2();suelto(p,v)});
$('kModo').onclick=e=>{const b=e.target.closest('button');if(b){modo=b.dataset.m;pinta()}};
$('kCol').onclick=e=>{const b=e.target.closest('button');if(b){V=elegir(P,+b.dataset.i);if(SU)SV=mismo(SU,V);pinta()}};
$('kSuC').onclick=e=>{const b=e.target.closest('button');if(b){SV=elegir(SU,+b.dataset.i);pinta()}};
$('kSuN').onclick=e=>{if(e.target.id==='kCam'){SU=SV=null;pinta();$('qS').focus()}};
$('kCant').oninput=$('kUni').oninput=resumen;
const linea=(p,v,cant)=>({cod:p.c??null,cb:v?.[0]||p.b||'',color:v?.[1]||'',nombre:p.nom,img:url(v?.[2]||webDe(p)?.[2])||'',cant});
$('fK').onsubmit=e=>{e.preventDefault();const n=+$('kCant').value,u=+$('kUni').value,nota=$('kNota').value.trim(),q=$('kQuien').value.trim(),caja=modo==='caja';
  if(cols(P).length>1&&!V)return falta('Elegí el color.');
  if(caja&&!SU)return falta('Elegí el producto suelto que se agrega.');if(caja&&!(u>0))return falta('Poné cuántas unidades trae la caja.');if(caja&&cols(SU).length>1&&!SV)return falta('Elegí el color del producto suelto.');
  if(caja&&(SU===P||SU.c&&SU.c===P.c))return falta('La caja y el producto suelto no pueden ser el mismo.');
  if((V===OTRO||caja&&SV===OTRO||!caja&&$('kMot').value==='Otro')&&!nota){$('kNota').focus();return falta('Aclaralo en la nota.')}
  try{localStorage.triskelQuien=q}catch{}
  const id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  if(caja&&P.c&&SU.c&&(S.cajas[P.c]?.suelto!==SU.c||S.cajas[P.c]?.uni!==u))guardar('cajas',String(P.c),{suelto:SU.c,uni:u});
  S.vS='pend';guardar('mov',id,{tipo:modo,motivo:caja?'':$('kMot').value,sacar:linea(P,V,n),agregar:caja?linea(SU,SV,n*u):null,nota,quien:q,estado:'pend',creado:new Date().toISOString()});
  $('dK').close();limpia1();toast('Anotado');$('qK').focus()};
// Lista
S.vS='pend';const todos=()=>Object.entries(S.mov).map(([id,m])=>({id,...m})),pend=()=>todos().filter(m=>m.estado==='pend');
const dia=t=>{const d=new Date(t);return isNaN(d)?'':d.getDate()+'/'+(d.getMonth()+1)};
const ren=(l,s)=>l?`<div class="mv">${foto(l.img)}<span class="pill ${s?'g':'r'}">${s?'Agregar':'Sacar'} ${+l.cant||0}</span><div><strong>${E(l.nombre)}${l.color?' · '+E(l.color):''}</strong><div class="small soft">${E([l.cod?'Código '+l.cod:'',l.cb?'Barras '+l.cb:''].filter(Boolean).join(' · '))}</div></div></div>`:'';
function pintaS(){const a=todos(),p=a.filter(m=>m.estado==='pend'),h=a.filter(m=>m.estado==='hecho');$('nS').textContent=p.length;$('nS').hidden=!p.length;
  tabs($('tS'),[['pend',`Para pasar a Kiboo (${p.length})`],['hecho',`Ya pasados (${h.length})`]],S.vS,k=>{S.vS=k;pintaS()});$('kTodo').hidden=S.vS!=='pend'||!p.length;
  const r=S.vS==='pend'?p.sort((x,y)=>x.creado<y.creado?-1:1):h.sort((x,y)=>(x.hecho||'')<(y.hecho||'')?1:-1).slice(0,100);
  $('outS').innerHTML=r.map(m=>`<div class="row K" data-id="${E(m.id)}"><div>${ren(m.sacar,0)}${ren(m.agregar,1)}<div class="small soft mvn">${E([m.tipo==='caja'?'Caja abierta':'Uso interno: '+m.motivo,m.nota,'Anotó '+(m.quien||'sin nombre')+' el '+dia(m.creado),m.hecho&&'Pasado a Kiboo el '+dia(m.hecho)].filter(Boolean).join(' · '))}</div></div><div class="acts">${m.estado==='pend'?'<button class="ok" data-a="hecho">Ya lo pasé</button><button class="link" data-a="borra">Borrar</button>':'<button class="link" data-a="pend">Volver a pendiente</button>'}</div></div>`).join('')||`<p class="vacio">${S.vS==='pend'?'No hay nada para pasar a Kiboo.':'Todavía no hay ajustes pasados.'}</p>`}
const pasa=ms=>ms.forEach(({id,...m})=>guardar('mov',id,{...m,estado:'hecho',hecho:new Date().toISOString()})),vuelve=ms=>ms.forEach(({id,...m})=>guardar('mov',id,m));
$('outS').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.closest('.row').dataset.id,m=S.mov[id],a=b.dataset.a;if(!m)return;
  if(a==='hecho'){pasa([{id,...m}]);toast('Pasado a Kiboo',()=>guardar('mov',id,m))}else if(a==='borra'){guardar('mov',id,null);toast('Ajuste borrado',()=>guardar('mov',id,m))}else{const{hecho,...x}=m;guardar('mov',id,{...x,estado:'pend'})}};
$('kTot').onclick=async()=>{const s={},g={};for(const m of pend())for(const[l,o]of[[m.sacar,s],[m.agregar,g]])if(l){const k=(l.cod||l.cb||l.nombre)+'|'+l.color;(o[k]??={...l,cant:0}).cant+=+l.cant||0}
  const f=o=>Object.values(o).sort((a,b)=>a.nombre.localeCompare(b.nombre)).map(l=>`${l.cant} x ${l.nombre}${l.color?' - '+l.color:''}${l.cod?' (código '+l.cod+')':''}`).join('\n');
  try{await navigator.clipboard.writeText('SACAR DE STOCK\n'+(f(s)||'Nada')+'\n\nAGREGAR AL STOCK\n'+(f(g)||'Nada'));toast('Totales copiados. Pegalos donde quieras.')}catch{toast('No se pudo copiar.')}};
$('kPas').onclick=()=>{const p=pend();pasa(p);toast(`${p.length} marcados como pasados`,()=>vuelve(p))};
return pintaS};
