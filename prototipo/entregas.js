/* Entregas, constancias y reclamos.
   Nada sale sin contar, revisar y fotografiar; nada se entrega sin firma.
   Si el cliente reclama, el sistema compara con la constancia firmada y las fotos.
   Pensado primero para celular: firma con el dedo, fotos con la cámara, botones grandes. */

const PLAZO_RECLAMO = 5; // días hábiles después de la firma
const REVISION = [['conteo','Las piezas están completas','contadas una por una'],['costuras','Costuras y acabados bien','sin hilos sueltos ni hoyos'],['impresion','Impresión / DTF bien','centrado, sin manchas ni despegado'],['medidas','Medidas correctas','según la ficha técnica'],['limpio','Limpio y doblado','sin manchas ni olor'],['empaque','Empacado y rotulado','con el número de pedido afuera']];
function fotoDemo(c, txt){ return 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" fill="${c}"/><rect x="30" y="22" width="60" height="46" rx="3" fill="#c9a27a" stroke="#8a6a48"/><path d="M30 34h60M60 22v12" stroke="#8a6a48"/><text x="60" y="84" font-size="9" text-anchor="middle" fill="#555" font-family="sans-serif">${txt}</text></svg>`); }
function firmaDemo(){ return 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 90"><path d="M20 60c20-40 30-40 35-10s15 20 25-15 20-20 22 5 10 25 30-5 25-20 40 0 30 15 60-10" fill="none" stroke="#223" stroke-width="2.5" stroke-linecap="round"/></svg>`); }

function extra5(s){
  if(!s.entregas){ const fx=[fotoDemo('#eef3f6','paquete'),fotoDemo('#f6efe9','contenido'),fotoDemo('#eef6ef','rótulo')];
    s.entregas=[
      {id:'ENT-031', a:'cliente', quien:'C02', ref:'PD-0598', dir:'sale', items:[{d:'Producto F07',q:10}], rev:Object.fromEntries(REVISION.map(r=>[r[0],true])), fotos:fx, como:'Mensajería', recibe:'Encargada de compras', firma:firmaDemo(), conforme:true, obs:'', fecha:'2026-10-09', estado:'Firmada'},
      {id:'ENT-034', a:'cliente', quien:'A01', ref:'PD-0605', dir:'sale', items:[{d:'Producto F01',q:12},{d:'Producto F05',q:10}], rev:Object.fromEntries(REVISION.map(r=>[r[0],true])), fotos:fx, como:'En persona', recibe:'Dueña de la tienda aliada', firma:firmaDemo(), conforme:true, obs:'', fecha:'2026-11-04', estado:'Firmada'},
      {id:'ENT-036', a:'proveedor', quien:'P4', ref:'OP26-042', dir:'sale', items:[{d:'Totes cortados para serigrafía',q:120}], rev:{conteo:true,limpio:true,empaque:true}, fotos:fx.slice(0,2), como:'En persona', recibe:'Encargado de Serigrafía D', firma:firmaDemo(), conforme:true, obs:'', fecha:'2026-11-18', estado:'Firmada', retorno:{esperado:120, recibido:null}},
      {id:'ENT-038', a:'cliente', quien:'C03', ref:'PD-0612', dir:'sale', items:[{d:'Producto F01',q:120}], rev:{}, fotos:[], estado:'Por preparar'},
      {id:'ENT-039', a:'cliente', quien:'S02', ref:'#1342', dir:'sale', items:[{d:'Producto F01',q:1}], rev:{}, fotos:[], estado:'Por preparar'},
      {id:'ENT-040', a:'proveedor', quien:'P4', ref:'OP26-044', dir:'sale', items:[{d:'Bolsas cortadas para serigrafía',q:40}], rev:{}, fotos:[], estado:'Por preparar', retorno:{esperado:40, recibido:null}}
    ];
    s.entregas.forEach(e=>e.items.forEach(it=>{ const f=(it.d.match(/F0\d/)||[])[0]; if(f && s.fichas.find(x=>x.id===f)) it.d=s.fichas.find(x=>x.id===f).nombre; }));
  }
  s.reclamos = s.reclamos || [{id:'RC-07', ent:'ENT-034', tipo:'faltan', piezas:2, dice:'Dicen que llegaron 20 piezas, no 22.', fecha:'2026-11-06', estado:'Por decidir'}];
  if(s.decisiones && !s.decisiones.find(d=>d.ref==='RC-07')) s.decisiones.push({id:'DRC07',rol:'majo',tipo:'reclamo',t:'Reclamo RC-07: faltan 2 piezas',det:'La constancia ENT-034 está firmada como completa (22 piezas, 3 fotos).',ref:'RC-07',monto:0,estado:'pendiente'});
  return s; }
const _SEEDe = SEED; SEED = function(){ return extra5(_SEEDe()); }; extra5(S); save();

const ENT = id => S.entregas.find(e=>e.id===id);
const quienN = e => e.a==='cliente' ? C(e.quien).nombre : P(e.quien).nombre;
const totalE = e => e.items.reduce((a,i)=>a+i.q,0);
function diasHabiles(desde, hasta){ let n=0; const a=new Date(desde), b=new Date(hasta); while(a<b){ a.setDate(a.getDate()+1); const w=a.getDay(); if(w&&w!==6) n++; } return n; }
const RTIPO = {faltan:['🔢','Faltan piezas'], dano:['🩹','Algo llegó dañado'], arreglo:['🧵','Quieren un arreglo'], devolucion:['↩️','Quieren devolver']};

/* ---------- motor de pasos propio (mismo look que el modo guiado) ---------- */
let ew=null;
function ewIni(tipo, d={}){ ew={tipo, paso:0, d:{...d}, hecho:null}; if(EW[tipo].saltar) EW[tipo].saltar(ew); go('entregas/paso'); render(); window.scrollTo(0,0); }
function ewSet(k,v,av){ ew.d[k]=v; if(av) ewSig(); else render(); }
function ewSig(){ const ps=EW[ew.tipo].pasos(ew.d); if(ew.paso<ps.length-1) ew.paso++; else { ew.hecho=EW[ew.tipo].fin(ew.d); save(); } render(); window.scrollTo(0,0); }
function ewAtras(){ if(ew.paso>0){ ew.paso--; render(); } else go('entregas'); }
const eTiles=(items,k,quieto)=>`<div class="g-opts c2">${items.map(x=>`<button class="g-opt ${ew.d[k]===x.v?'on':''}" onclick="ewSet('${k}','${x.v}',${quieto?'false':'true'})">${x.ic?`<span class="g-oic">${x.ic}</span>`:''}<b>${x.t}</b>${x.s?`<small>${x.s}</small>`:''}</button>`).join('')}</div>`;
function eCheck(e, lista){ return `<div class="g-check">${lista.map(([k,t,s])=>`<button class="${e.rev[k]?'on':''}" onclick="ENT('${e.id}').rev['${k}']=!ENT('${e.id}').rev['${k}'];save();render()"><span class="g-box">${e.rev[k]?'✓':''}</span><span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>`; }
function eFotos(e){ return `<div class="e-fotos">${e.fotos.map((f,i)=>`<div class="e-foto"><img src="${f}" alt="Foto ${i+1}"><button onclick="ENT('${e.id}').fotos.splice(${i},1);save();render()" aria-label="Quitar foto">✕</button></div>`).join('')}
  <label class="e-foto e-mas"><input type="file" accept="image/*" capture="environment" multiple hidden onchange="subirFotos('${e.id}',this.files)"><span>📷</span>Tomar foto</label></div>
  <p class="g-o">Mínimo 2 fotos: el paquete abierto con todo adentro y el paquete cerrado con el rótulo. <button class="g-link" onclick="ENT('${e.id}').fotos.push(fotoDemo('#eef3f6','foto ${e.fotos.length+1}'));save();render()">Usar foto de ejemplo</button></p>`; }
function subirFotos(id, files){ [...files].forEach(f=>{ const r=new FileReader(); r.onload=()=>{ const img=new Image(); img.onload=()=>{ const c=document.createElement('canvas'); const k=Math.min(1,320/img.width); c.width=img.width*k; c.height=img.height*k; c.getContext('2d').drawImage(img,0,0,c.width,c.height); ENT(id).fotos.push(c.toDataURL('image/jpeg',.7)); try{ save(); }catch(e){ toast('El celular ya no tiene espacio para más fotos en la demo'); } render(); }; img.src=r.result; }; r.readAsDataURL(f); }); }
function ePad(){ return `<div class="e-firma"><canvas id="padFirma" width="600" height="220"></canvas><div class="e-firma-l">Firma aquí con el dedo</div></div><div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn sm" onclick="ew.d.firma=null;render()">Borrar firma</button></div>`; }
function initPad(){ const c=document.getElementById('padFirma'); if(!c) return; const x=c.getContext('2d'); x.lineWidth=3; x.lineCap='round'; x.strokeStyle='#223';
  if(ew.d.firma){ const i=new Image(); i.onload=()=>x.drawImage(i,0,0,c.width,c.height); i.src=ew.d.firma; }
  let on=false; const pt=ev=>{ const r=c.getBoundingClientRect(); return [(ev.clientX-r.left)*c.width/r.width,(ev.clientY-r.top)*c.height/r.height]; };
  c.onpointerdown=ev=>{ on=true; c.setPointerCapture(ev.pointerId); x.beginPath(); x.moveTo(...pt(ev)); };
  c.onpointermove=ev=>{ if(!on) return; x.lineTo(...pt(ev)); x.stroke(); };
  c.onpointerup=()=>{ on=false; const had=!!ew.d.firma; ew.d.firma=c.toDataURL('image/png'); if(!had) render(); }; }

const EW = {
  preparar:{ titulo:'Preparar una entrega', saltar:w=>{ if(w.d.ent) w.paso=1; },
    pasos:d=>{ const e=d.ent&&ENT(d.ent); return [
      {q:'¿Qué vas a preparar?', h:'Estas entregas ya tienen pedido. Toca una.', html:()=>eTiles(S.entregas.filter(x=>x.estado==='Por preparar').map(x=>({v:x.id, ic:x.a==='cliente'?'🧍':'🏭', t:`${x.ref} · ${quienN(x)}`, s:`${totalE(x)} piezas · ${x.a==='cliente'?'para cliente':'para proveedor'}`})),'ent'), ok:!!d.ent},
      {q:'Cuenta las piezas', h:'Cuenta una por una. El número tiene que ser igual al del pedido.', html:()=>e.items.map((it,i)=>`<div class="e-item"><b>${it.d}</b><span class="mut">Pedido: ${it.q}</span>${(()=>{ const k='c'+i; const v=d[k]??0; return `<div class="g-num sm"><button onclick="ew.d['${k}']=Math.max(0,${v}-1);render()">−</button><input type="number" inputmode="numeric" value="${v}" onchange="ew.d['${k}']=+this.value||0;render()"><button onclick="ew.d['${k}']=${v}+1;render()">+</button></div><div class="e-cuadra ${v===it.q?'ok':'no'}">${v===it.q?'✓ Cuadra':v<it.q?`Faltan ${it.q-v}`:`Sobran ${v-it.q}`}</div><button class="g-link" onclick="ew.d['${k}']=${it.q};render()">Ya conté: son ${it.q}</button>`; })()}</div>`).join(''), ok:e&&e.items.every((it,i)=>d['c'+i]===it.q)},
      {q:'Revisa la calidad', h:'Toca cada cosa que ya revisaste.', html:()=>eCheck(e, e.a==='cliente'?REVISION:REVISION.filter(r=>['conteo','limpio','empaque'].includes(r[0]))), ok:e&&(e.a==='cliente'?REVISION:REVISION.filter(r=>['conteo','limpio','empaque'].includes(r[0]))).every(r=>e.rev[r[0]])},
      {q:'Toma fotos', h:'Las fotos son la prueba de cómo salió el paquete.', html:()=>eFotos(e), ok:e&&e.fotos.length>=2},
      {q:'Revisa y guarda', h:'', html:()=>`<div class="g-resumen">Vas a dejar lista la entrega <b>${e.id}</b> para <b>${quienN(e)}</b>: ${e.items.map(i=>`${i.q} × ${i.d}`).join(', ')}, revisada y con <b>${e.fotos.length} fotos</b>.</div>`, ok:true, boton:'Dejar lista'}
    ]; },
    fin:d=>{ const e=ENT(d.ent); e.estado='Lista'; return `${e.id} quedó lista. Cuando la entregues, pide la firma de quien recibe.`; }, otra:'Preparar otra', sigue:d=>[`Firmar ahora`,`ewIni('firmar',{ent:'${d.ent}'})`] },
  firmar:{ titulo:'Entregar y firmar', saltar:w=>{ if(w.d.ent) w.paso=1; },
    pasos:d=>{ const e=d.ent&&ENT(d.ent); return [
      {q:'¿Qué vas a entregar?', h:'Solo aparecen las entregas que ya están revisadas y con fotos.', html:()=>{ const l=S.entregas.filter(x=>x.estado==='Lista'); return l.length?eTiles(l.map(x=>({v:x.id, ic:x.a==='cliente'?'🧍':'🏭', t:`${x.ref} · ${quienN(x)}`, s:`${totalE(x)} piezas`})),'ent'):'<div class="g-ok">No hay entregas listas. Primero prepara una.</div>'; }, ok:!!d.ent},
      {q:'¿Cómo se entrega?', h:'', html:()=>eTiles([{v:'En persona',ic:'🤝',t:'En persona',s:'firma aquí, en el celular'},{v:'Mensajería',ic:'🚚',t:'Por mensajería',s:'le llega un enlace para firmar al recibir; la guía queda como respaldo'}],'como'), ok:!!d.como},
      ...(d.como==='Mensajería' ? [
      {q:'No. de guía', h:'Lo da la mensajería. Queda en la constancia.', html:()=>`<input class="g-input" value="${esc(d.guia||'')}" placeholder="Ej. 4119 2287" oninput="ew.d.guia=this.value;document.querySelector('.g-nav .pri').disabled=!this.value.trim()">`, ok:!!d.guia}] : [
      {q:'¿Quién recibe?', h:'Nombre y puesto de la persona que recibe.', html:()=>`<input class="g-input" value="${esc(d.recibe||'')}" placeholder="Nombre y puesto" oninput="ew.d.recibe=this.value;document.querySelector('.g-nav .pri').disabled=!this.value.trim()">`, ok:!!(d.recibe||'').trim()},
      {q:'¿Recibió todo bien?', h:'Que la persona revise antes de firmar.', html:()=>eTiles([{v:'si',ic:'✅',t:'Sí, completo y bien'},{v:'obs',ic:'📝',t:'Con observaciones'}],'conf',true)+(d.conf==='obs'?`<textarea class="g-input" style="margin-top:12px" rows="3" placeholder="¿Qué observó?" oninput="ew.d.obs=this.value;document.querySelector('.g-nav .pri').disabled=!this.value.trim()">${esc(d.obs||'')}</textarea>`:''), ok:d.conf==='si'||(d.conf==='obs'&&(d.obs||'').trim())},
      {q:'Firma de quien recibe', h:`Al firmar acepta que recibió ${e?totalE(e):''} piezas${d.conf==='obs'?' con las observaciones anotadas':' completas y en buen estado'}.`, html:()=>{ setTimeout(initPad,0); return ePad(); }, ok:!!d.firma}]),
      {q:'Revisa y guarda', h:'', html:()=>`<div class="g-resumen">${e.id}: <b>${totalE(e)} piezas</b> para <b>${quienN(e)}</b>, ${d.como==='Mensajería'?`por mensajería (guía ${esc(d.guia)}). Se le manda el enlace para firmar al recibir.`:`entregadas a <b>${esc(d.recibe)}</b>${d.conf==='obs'?', con observaciones':', completas'}.`}<br>Se crea la constancia con ${e.fotos.length} fotos.</div>`, ok:true, boton:'Guardar constancia'}
    ]; },
    fin:d=>{ const e=ENT(d.ent); Object.assign(e,{como:d.como, fecha:HOY, guia:d.guia||'', recibe:d.como==='Mensajería'?'(firma pendiente al recibir)':d.recibe, firma:d.firma||null, conforme:d.conf!=='obs', obs:d.obs||'', estado:d.como==='Mensajería'?'En camino':'Firmada'});
      const p=S.pedidos.find(x=>x.id===e.ref); if(p&&p.envio) p.envio.status=d.como==='Mensajería'?'En ruta':'Entregado';
      return `Constancia ${e.id} guardada.${d.como==='Mensajería'?' Cuando el cliente firme el enlace, se completa sola.':''}`; }, otra:'Entregar otra', sigue:d=>[`Ver constancia`,`go('entregas/c/${d.ent}')`] },
  retorno:{ titulo:'Recibir de vuelta del proveedor', saltar:w=>{ if(w.d.ent) w.paso=1; },
    pasos:d=>{ const e=d.ent&&ENT(d.ent); return [
      {q:'¿Qué regresó?', h:'Cosas que mandamos a un proveedor (serigrafía, maquila…).', html:()=>eTiles(S.entregas.filter(x=>x.retorno&&x.retorno.recibido===null&&x.estado==='Firmada').map(x=>({v:x.id, ic:'🏭', t:`${x.ref} · ${quienN(x)}`, s:`mandamos ${x.retorno.esperado} piezas el ${fd(x.fecha)}`})),'ent'), ok:!!d.ent},
      {q:'¿Cuántas regresaron bien?', h:`Mandamos ${e?e.retorno.esperado:''}. Cuenta solo las que están bien.`, html:()=>{ const v=d.q??0; return `<div class="g-num"><button onclick="ew.d.q=Math.max(0,${v}-1);render()">−</button><input type="number" inputmode="numeric" value="${v}" onchange="ew.d.q=+this.value||0;render()"><button onclick="ew.d.q=${v}+1;render()">+</button></div><div class="g-unidad">piezas buenas</div><div class="g-rapidos"><button onclick="ew.d.q=${e.retorno.esperado};render()">Todas: ${e.retorno.esperado}</button></div>`; }, ok:(d.q??0)>0},
      {q:'Firma de quien trae', h:'La persona del proveedor firma lo que entregó.', html:()=>{ setTimeout(initPad,0); return ePad(); }, ok:!!d.firma},
      {q:'Revisa y guarda', h:'', html:()=>{ const f=e.retorno.esperado-d.q; return `<div class="g-resumen ${f?'warn':''}">Regresaron <b>${d.q} de ${e.retorno.esperado}</b> piezas de ${quienN(e)}.${f?`<br>Faltan o vienen mal <b>${f}</b>: el sistema abre un reclamo al proveedor con esta constancia.`:''}</div>`; }, ok:true, boton:'Guardar'}
    ]; },
    fin:d=>{ const e=ENT(d.ent); e.retorno.recibido=d.q; e.retorno.firma=d.firma; e.retorno.fecha=HOY; const f=e.retorno.esperado-d.q;
      if(f>0){ const id='RC-'+String(8+S.reclamos.length).padStart(2,'0'); S.reclamos.unshift({id, ent:e.id, tipo:'faltan', piezas:f, dice:`El proveedor regresó ${d.q} de ${e.retorno.esperado}.`, fecha:HOY, estado:'Abierto · al proveedor', alProv:true}); return `Recibido. Se abrió el reclamo ${id} a ${quienN(e)} por ${f} piezas.`; }
      return 'Recibido completo. ¡Todo cuadra!'; }, otra:'Recibir otra cosa' },
  reclamo:{ titulo:'Un cliente reclama', saltar:w=>{ if(w.d.ent) w.paso=1; },
    pasos:d=>{ const e=d.ent&&ENT(d.ent); return [
      {q:'¿De qué entrega?', h:'Busca por pedido o cliente.', html:()=>eTiles(S.entregas.filter(x=>x.a==='cliente'&&['Firmada','En camino'].includes(x.estado)).map(x=>({v:x.id, ic:'🧍', t:`${x.ref} · ${quienN(x)}`, s:`entregado el ${fd(x.fecha)} · ${totalE(x)} piezas`})),'ent'), ok:!!d.ent},
      {q:'¿Qué pasó?', h:'', html:()=>eTiles(Object.entries(RTIPO).map(([v,[ic,t]])=>({v,ic,t})),'tipo'), ok:!!d.tipo},
      {q:'¿Cuántas piezas y qué dice el cliente?', h:'Escribe lo que dijo, con sus palabras.', html:()=>{ const v=d.piezas??1; return `<div class="g-num sm"><button onclick="ew.d.piezas=Math.max(1,${v}-1);render()">−</button><input type="number" value="${v}" onchange="ew.d.piezas=+this.value||1;render()"><button onclick="ew.d.piezas=${v}+1;render()">+</button></div><div class="g-unidad">piezas</div><textarea class="g-input" style="margin-top:14px" rows="3" placeholder="Ej. dicen que llegaron 20 y no 22" oninput="ew.d.dice=this.value">${esc(d.dice||'')}</textarea>`; }, ok:true},
      {q:'Lo que dice la constancia', h:'El sistema compara el reclamo con lo que se firmó.', html:()=>{ const dh=diasHabiles(e.fecha,HOY); const enPlazo=dh<=PLAZO_RECLAMO; const firmo=!!e.firma&&e.conforme;
        return `<div class="g-resumen" style="font-size:1.05rem"><div class="e-comp"><span>Se entregaron</span><b>${totalE(e)} piezas</b></div><div class="e-comp"><span>Firmó</span><b>${esc(e.recibe||'—')}</b></div><div class="e-comp"><span>Dijo que recibió</span><b>${e.conforme?'completo y bien':'con observaciones: '+esc(e.obs)}</b></div><div class="e-comp"><span>Fotos al salir</span><b>${e.fotos.length}</b></div><div class="e-comp"><span>Días desde la firma</span><b class="${enPlazo?'':'e-rojo'}">${dh} de ${PLAZO_RECLAMO} hábiles ${enPlazo?'· a tiempo':'· fuera de plazo'}</b></div></div>
        <div class="g-resumen ${firmo&&d.tipo==='faltan'?'warn':''}" style="margin-top:10px;font-size:1rem"><b>Sugerencia del sistema:</b> ${d.tipo==='faltan'&&firmo?'La constancia está firmada como completa y hay fotos. Mostrar la constancia al cliente antes de reponer.':d.tipo==='arreglo'?'Revisar en el taller y cotizar el arreglo si no fue error nuestro.':enPlazo?'Está a tiempo: revisar las piezas y decidir si se repone.':'Está fuera de plazo: se puede atender como cortesía o con costo.'}</div>
        <p class="g-o">Ventas decide qué se hace. Tú solo lo mandas.</p>`; }, ok:true, boton:'Mandar a Ventas'}
    ]; },
    fin:d=>{ const e=ENT(d.ent); const id='RC-'+String(8+S.reclamos.length).padStart(2,'0'); S.reclamos.unshift({id, ent:e.id, tipo:d.tipo, piezas:d.piezas||1, dice:d.dice||'', fecha:HOY, estado:'Por decidir'});
      S.decisiones.push({id:'D'+id, rol:'majo', tipo:'reclamo', t:`Reclamo ${id}: ${RTIPO[d.tipo][1].toLowerCase()} (${d.piezas||1})`, det:`${e.ref} · ${quienN(e)} · constancia ${e.id}`, ref:id, monto:0, estado:'pendiente'});
      return `Reclamo ${id} enviado a Ventas para decidir. Lo puedes seguir en “Reclamos”.`; }, otra:'Anotar otro reclamo' }
};

/* ---------- pantallas ---------- */
function vPaso(){ if(!ew) return V.entregas(); const def=EW[ew.tipo]; const ps=def.pasos(ew.d);
  if(ew.hecho){ const s=def.sigue&&def.sigue(ew.d); return `<div class="g-wrap"><div class="g-fin"><div class="g-check-big">✓</div><h1 class="g-h1">Listo</h1><p class="g-p">${ew.hecho}</p><div class="g-fin-b">${s?`<button class="btn pri g-big" onclick="${s[1]}">${s[0]}</button>`:''}<button class="btn g-big" onclick="ewIni('${ew.tipo}')">${def.otra}</button><button class="btn g-big" onclick="go('entregas')">Volver a entregas</button></div></div></div>`; }
  const p=ps[Math.min(ew.paso,ps.length-1)];
  return `<div class="g-wrap"><div class="g-top"><button class="g-x" onclick="go('entregas')">✕ Salir</button><span>${def.titulo}</span></div>
  <div class="g-pasos">${ps.map((_,i)=>`<i class="${i<ew.paso?'ok':i===ew.paso?'on':''}"></i>`).join('')}</div><div class="g-paso">Paso ${ew.paso+1} de ${ps.length}</div>
  <h1 class="g-h1">${p.q}</h1>${p.h?`<p class="g-p">${p.h}</p>`:''}${p.html()}
  <div class="g-nav"><button class="btn g-big" onclick="ewAtras()">← Atrás</button>${(p.boton||!/g-opts/.test(p.html()))?`<button class="btn pri g-big" ${p.ok?'':'disabled'} onclick="ewSig()">${p.boton||'Siguiente →'}</button>`:''}</div></div>`; }

function vConst(id){ const e=ENT(id); if(!e) return V.entregas();
  const plazo=e.fecha?`El cliente tiene ${PLAZO_RECLAMO} días hábiles desde esta firma para reportar faltantes o daños. Lo que no se reporte en ese plazo se considera recibido conforme. Los faltantes se revisan contra esta constancia y sus fotos.`:'';
  return pantalla([['Entregas','entregas'],['Constancias','entregas/lista'],[e.id,'']], `Constancia ${e.id}`, `${e.a==='cliente'?'Entrega a cliente':'Entrega a proveedor'} · ${e.estado}`,
  `<article class="e-doc"><header><div><b class="e-logo">mi eelo</b><div class="mut">Constancia de entrega</div></div><div class="e-no">${e.id}<small>${e.fecha?fd(e.fecha)+' 2026':'sin fecha'}</small></div></header>
  <div class="e-datos"><div><span>${e.a==='cliente'?'Cliente':'Proveedor'}</span><b>${quienN(e)}</b></div><div><span>${e.a==='cliente'?'Pedido':'Para la OP'}</span><b>${e.ref}</b></div><div><span>Cómo</span><b>${e.como||'—'}${e.guia?' · guía '+esc(e.guia):''}</b></div></div>
  <table class="t"><tr><th>Qué se entrega</th><th class="num">Piezas</th></tr>${e.items.map(i=>`<tr><td>${i.d}</td><td class="num">${i.q}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="num"><b>${totalE(e)}</b></td></tr></table>
  <h4>Revisión antes de salir</h4><ul class="e-rev">${REVISION.filter(r=>r[0] in e.rev).map(([k,t])=>`<li class="${e.rev[k]?'ok':''}">${e.rev[k]?'✓':'—'} ${t}</li>`).join('')||'<li>Sin revisión todavía</li>'}</ul>
  ${e.fotos.length?`<h4>Fotos</h4><div class="e-fotos">${e.fotos.map(f=>`<div class="e-foto"><img src="${f}" alt="Foto de la entrega"></div>`).join('')}</div>`:''}
  <div class="e-pie"><div class="e-firmabox">${e.firma?`<img src="${e.firma}" alt="Firma">`:'<div class="mut" style="padding:24px 0">Firma pendiente</div>'}<div><b>${esc(e.recibe||'')}</b><span>Recibe · ${e.conforme===false?'con observaciones: '+esc(e.obs):'recibí completo y en buen estado'}</span></div></div><p class="e-legal">${plazo}</p></div>
  ${e.retorno?`<div class="g-resumen ${e.retorno.recibido!==null&&e.retorno.recibido<e.retorno.esperado?'warn':''}" style="font-size:1rem;margin-top:12px"><b>Regreso del proveedor:</b> ${e.retorno.recibido===null?`pendiente (${e.retorno.esperado} piezas)`:`${e.retorno.recibido} de ${e.retorno.esperado} el ${fd(e.retorno.fecha)}`}</div>`:''}
  </article>
  <div class="row no-print" style="margin-top:12px;flex-wrap:wrap;gap:8px">${e.estado==='Por preparar'?`<button class="btn pri" onclick="ewIni('preparar',{ent:'${e.id}'})">Preparar ahora</button>`:e.estado==='Lista'?`<button class="btn pri" onclick="ewIni('firmar',{ent:'${e.id}'})">Entregar y firmar</button>`:''}<button class="btn" onclick="toast('Borrador listo: “Hola, te compartimos la constancia ${e.id} de tu pedido ${e.ref}…” (WhatsApp o correo)')">Mandar copia ${e.a==='cliente'?'al cliente':'al proveedor'}</button><button class="btn" onclick="toast('Se guarda en Documentos › Constancias, junto a la factura del pedido')">Guardar en Documentos</button></div>`); }

function vLista(){ const est={'Por preparar':'warn','Lista':'az','En camino':'gi','Firmada':'ok'};
  const fila=e=>`<button class="e-fila" onclick="go('entregas/c/${e.id}')"><span class="g-ic sm">${e.a==='cliente'?'🧍':'🏭'}</span><span><b>${e.ref} · ${quienN(e)}</b><small>${e.id} · ${totalE(e)} piezas${e.fecha?' · '+fd(e.fecha):''}</small></span><span class="tag ${est[e.estado]||''}">${e.estado}</span></button>`;
  return pantalla([['Entregas','entregas'],['Constancias','']], 'Constancias', 'Cada entrega con su revisión, fotos y firma. Toca una para verla.',
   `<h3 class="e-sub">Clientes</h3>${S.entregas.filter(e=>e.a==='cliente').map(fila).join('')}<h3 class="e-sub">Proveedores</h3>${S.entregas.filter(e=>e.a==='proveedor').map(fila).join('')}`); }

function vReclamos(){ const cls={'Por decidir':'warn','Aprobado':'ok','No procede':'bad'};
  return pantalla([['Entregas','entregas'],['Reclamos','']], 'Reclamos', `Se revisan contra la constancia firmada. Plazo: ${PLAZO_RECLAMO} días hábiles.`,
   `<div class="row" style="margin-bottom:12px"><button class="btn pri" onclick="ewIni('reclamo')">+ Anotar un reclamo</button></div>`+
   S.reclamos.map(r=>{ const e=ENT(r.ent); return `<div class="e-rc"><div class="row"><b>${r.id}</b><span class="tag ${cls[r.estado]||'gi'}">${r.estado}</span><span class="sp"></span><span class="mut">${fd(r.fecha)}</span></div><div style="margin:6px 0">${RTIPO[r.tipo][0]} <b>${RTIPO[r.tipo][1]}</b> · ${r.piezas} piezas · ${e.ref} · ${quienN(e)}</div><div class="mut">“${esc(r.dice)}”</div>${r.decision?`<div style="margin-top:6px"><b>Se decidió:</b> ${r.decision}</div>`:''}<div class="row" style="margin-top:8px;gap:8px"><button class="btn sm" onclick="go('entregas/c/${e.id}')">Ver constancia ${e.id}</button>${r.estado==='Por decidir'?`<button class="btn sm" onclick="go('bandeja')">Ir a decidir</button>`:''}</div></div>`; }).join('')); }

V.entregas = (arg) => {
  const parts=(location.hash.slice(1)).split('/');
  if(arg==='paso') return vPaso(); if(arg==='c') return vConst(parts[2]); if(arg==='lista') return vLista(); if(arg==='reclamos') return vReclamos();
  const prep=S.entregas.filter(e=>e.estado==='Por preparar'), lis=S.entregas.filter(e=>e.estado==='Lista'), cam=S.entregas.filter(e=>e.estado==='En camino');
  const ret=S.entregas.filter(e=>e.retorno&&e.retorno.recibido===null&&e.estado==='Firmada'); const rec=S.reclamos.filter(r=>!['Aprobado','No procede'].includes(r.estado));
  const avisos=[]; if(rec.length) avisos.push({tono:'rojo', txt:`<b>${rec.length} reclamo${rec.length>1?'s':''}</b> abierto${rec.length>1?'s':''}.`, btn:'Ver', fn:`go('entregas/reclamos')`});
  if(prep.length) avisos.push({txt:`<b>${prep.length} entregas</b> esperan que las prepares.`, btn:'Empezar', fn:`ewIni('preparar')`});
  if(ret.length) avisos.push({txt:`<b>${ret.reduce((a,e)=>a+e.retorno.esperado,0)} piezas</b> están con proveedores y tienen que regresar.`, btn:'Recibir', fn:`ewIni('retorno')`});
  return hub({ titulo:'Entregas', sub:'Nada sale sin <b>contar, revisar y fotografiar</b>. Nada se entrega sin <b>firma</b>. Así, si hay un reclamo, hay prueba.', avisos,
    grupos:[
      {t:'Antes de que salga', d:'en bodega', items:[{ic:'📦', t:'Preparar una entrega', d:'contar · revisar · fotos', fn:`ewIni('preparar')`, n:prep.length, tono:prep.length?'gi':''}]},
      {t:'Al entregar', d:'con quien recibe', items:[{ic:'✍️', t:'Entregar y firmar', d:'firma con el dedo en el celular', fn:`ewIni('firmar')`, n:lis.length}, {ic:'🚚', t:'En camino', d:'esperando la firma del cliente', fn:`go('entregas/lista')`, n:cam.length}]},
      {t:'Proveedores', d:'lo que mandamos afuera', items:[{ic:'🏭', t:'Recibir de vuelta', d:'serigrafía, maquila…', fn:`ewIni('retorno')`, n:ret.length}]},
      {t:'Papeles y reclamos', d:'cuando haga falta', items:[{ic:'🧾', t:'Constancias', d:'clientes y proveedores', fn:`go('entregas/lista')`}, {ic:'⚠️', t:'Reclamos', d:'faltantes, daños, arreglos', fn:`go('entregas/reclamos')`, n:rec.length, tono:rec.length?'rojo':''}]}] }); };

/* ---------- conectar con lo demás ---------- */
NAV.splice(NAV.findIndex(n=>n[0]==='bodega')+1,0,['entregas','Entregas']);
const _decE = decidir;
decidir = function(id, si){ const d=S.decisiones.find(x=>x.id===id); if(d&&d.tipo==='reclamo'){ const r=S.reclamos.find(x=>x.id===d.ref); if(r){ r.estado=si?'Aprobado':'No procede'; r.decision=si?'Se repone o arregla sin costo.':'No procede: la constancia firmada dice que se recibió completo.'; } } _decE(id, si); };
const _tareasE = tareasHoy;
tareasHoy = function(){ const t=_tareasE();
  if(rol==='bodega'||rol==='admin'){ S.entregas.filter(e=>e.estado==='Por preparar').forEach(e=>t.push({ic:'📦', t:`Preparar la entrega de ${e.ref}`, s:`${quienN(e)} · contar, revisar y tomar fotos`, go:()=>ewIni('preparar',{ent:e.id})}));
    S.entregas.filter(e=>e.estado==='Lista').forEach(e=>t.push({ic:'✍️', t:`Entregar ${e.ref} y pedir firma`, s:quienN(e), go:()=>ewIni('firmar',{ent:e.id})})); }
  return t; };
const _atajosE = atajos;
atajos = function(){ const a=_atajosE(); if(can('bodega')||rol==='taller') a.splice(a.length-1,0,['✍️','Entregar y firmar',"go('entregas')"]); if(can('ventas')) a.splice(a.length-1,0,['⚠️','Un cliente reclama',"ewIni('reclamo')"]); return a; };
/* en Bodega: dentro de "Sale" y "Revisar" */
const _bodE = V.bodega;
V.bodega = (arg) => { let h=_bodE(arg); if(arg||!can('bodega')) return h; const prep=S.entregas.filter(e=>e.estado==='Por preparar').length; const rec=S.reclamos.filter(r=>r.estado==='Por decidir').length;
  h=h.replace(`<button class="hub-btn" onclick="go('bodega/despacho')">`, `<button class="hub-btn" onclick="go('entregas')"><em>✍️</em><span><b>Entregar y firmar</b><small>contar, fotos y firma de quien recibe</small></span>${prep?`<i class="hub-badge gi">${prep}</i>`:''}<u>›</u></button><button class="hub-btn" onclick="go('bodega/despacho')">`);
  return h.replace(`<button class="hub-btn" onclick="go('bodega/compras')">`, `<button class="hub-btn" onclick="go('entregas/reclamos')"><em>⚠️</em><span><b>Reclamos</b><small>se revisan con la constancia</small></span>${rec?`<i class="hub-badge rojo">${rec}</i>`:''}<u>›</u></button><button class="hub-btn" onclick="go('bodega/compras')">`); };

/* Para Adrián */
const _adr4 = V.adrian;
V.adrian = () => _adr4().replace('<h2>8 · Prioridad', `<h2>8 · Entregas, constancias y reclamos</h2>
<div class="grid2"><div class="card"><h3>El problema</h3><p>Clientes que dicen que faltaron piezas o piden arreglos, y no hay cómo demostrar qué salió ni quién lo recibió. Lo mismo con lo que mandamos a proveedores (serigrafía, maquila).</p></div>
<div class="card"><h3>La regla</h3><ul class="lista"><li><b>Nada sale sin:</b> conteo pieza por pieza, revisión de calidad y mínimo 2 fotos. Si no cuadra, no se puede avanzar.</li><li><b>Nada se entrega sin firma:</b> en persona, con el dedo en el celular; por mensajería, el cliente firma un enlace al recibir y la guía queda de respaldo.</li><li><b>Reclamos:</b> ${PLAZO_RECLAMO} días hábiles desde la firma. El sistema compara con la constancia y sugiere; Ventas decide en “Por decidir”.</li><li><b>Proveedores:</b> lo que sale a serigrafía o maquila queda “por regresar”; si regresa menos, se abre un reclamo al proveedor solo.</li></ul></div></div>
<div class="card"><h3>Para construir</h3><table class="t"><tr><th>Pieza</th><th>Cómo</th></tr><tr><td>Entidades</td><td><code>entrega</code> (a cliente/proveedor, ref. a pedido u OP, ítems, revisión, fotos, firma, quién recibe, conforme/observaciones, guía, retorno esperado/recibido) y <code>reclamo</code> (entrega, tipo, piezas, lo que dice el cliente, estado, decisión)</td></tr>
<tr><td>Fotos</td><td><code>&lt;input type="file" accept="image/*" capture="environment"&gt;</code> abre la cámara del celular; reducir a ~1200 px antes de subir a Drive/almacenamiento</td></tr>
<tr><td>Firma</td><td>canvas con pointer events (dedo o mouse), guardar PNG + fecha + hora + usuario que entregó</td></tr>
<tr><td>Firma a distancia</td><td>enlace de un solo uso por WhatsApp/correo; al firmar cambia “En camino” → “Firmada”</td></tr>
<tr><td>Constancia</td><td>PDF generado con folio, ítems, revisión, fotos y firma; se guarda en Documentos junto a la factura del pedido</td></tr>
<tr><td>Conectores</td><td>pedido “Por despachar” → crea entrega “Por preparar”; entrega firmada → pedido “Entregado”; reclamo → decisión de Ventas → si se aprueba, crea OM/OP de reposición</td></tr></table></div>
<h2>9 · Prioridad`);

/* aviso visible: módulo nuevo */
const _renderE = render;
render = function(){ _renderE(); const r=(location.hash||'').slice(1);
  if(!r.startsWith('entregas') && !r.startsWith('flujo') && r!=='adrian' && r!=='guia' && !document.querySelector('#app .e-nuevo')) document.querySelector('#app').insertAdjacentHTML('afterbegin', `<button class="e-nuevo no-print" onclick="go('entregas')"><span>✨ Nuevo</span><b>Entregas, constancias y reclamos</b><small>contar · fotos · firma de quien recibe</small><u>Abrir →</u></button>`);
  document.querySelectorAll('a[href="#entregas"]').forEach(a=>a.classList.add('e-navnuevo')); };
render();
