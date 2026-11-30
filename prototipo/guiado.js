/* Modo guiado: el sistema dice qué hacer primero y lleva paso a paso.
   Pensado para personas que usan una computadora por primera vez (bodega, taller). */

const GKEY = KEY + '-guiado';
let guiado = localStorage.getItem(GKEY);
guiado = guiado===null ? ['bodega','taller'].includes(rol) : guiado==='1';
document.querySelector('.demo .sp').insertAdjacentHTML('afterend', `<label style="cursor:pointer;font-weight:600"><input type="checkbox" id="guiadoChk" ${guiado?'checked':''}> Modo guiado</label>`);
$('#guiadoChk').onchange = e => { guiado=e.target.checked; localStorage.setItem(GKEY, guiado?'1':'0'); go(guiado?'hoy':'flujo'); render(); };
$('#rol').addEventListener('change', () => { guiado=['bodega','taller'].includes(rol); localStorage.setItem(GKEY, guiado?'1':'0'); $('#guiadoChk').checked=guiado; go(guiado?'hoy':'flujo'); render(); });

const AREA = {admin:'Administración', majo:'Ventas', bodega:'Bodega', finanzas:'Finanzas', taller:'Taller'};
const saludo = () => { const h=new Date().getHours(); return h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches'; };

/* ---------- tareas del día, en orden ---------- */
function tareasHoy(){ const t=[];
  if(rol==='bodega'||rol==='admin'){
    S.ops.filter(o=>!o.cerrada && !o.despachado && !S.cobros?.find(c=>c.bloquea===o.id&&c.estado!=='Pagado')).forEach(o=>t.push({ic:'📦', t:`Preparar el material de ${o.id}`, s:`${o.qty} ${F(o.ficha).nombre} · el taller lo pidió`, go:()=>wzIniciar('sacar',{op:o.id})}));
    S.pedidos.filter(p=>p.envio&&p.envio.status==='Por despachar').forEach(p=>t.push({ic:'🚚', t:`Pedir el envío de ${p.id}`, s:`${C(p.cliente).nombre} · ${p.envio.destino}`, go:()=>wzIniciar('envio',{ped:p.id})}));
    S.decisiones.filter(d=>d.tipo==='ajuste'&&d.estado==='pendiente').forEach(d=>t.push({ic:'🔢', t:`Volver a contar ${M(d.ref).nombre}`, s:'el número no cuadra con el sistema', go:()=>wzIniciar('contar',{mat:d.ref})}));
    S.dtf.filter(d=>d.recibidas>0 && d.usadas===0 && d.danadas===0 && d.op!=='Stock').slice(0,1).forEach(d=>t.push({ic:'🖨️', t:`Contar el DTF ${d.id} que llegó`, s:`${d.arte} · ${d.recibidas} piezas`, go:()=>{ tabS='dtf'; go('serigrafia'); }}));
  }
  if(rol==='taller'){
    S.ops.filter(o=>!o.cerrada && o.despachado && avanceOP(o)<1).sort((a,b)=>listoAntes(a)-listoAntes(b)).forEach(o=>{ const et=etapasDe(F(o.ficha)).find(e=>(o.avance[e]||0)<o.qty); t.push({ic:'🧵', t:`${o.id}: anotar lo de ${et.toLowerCase()}`, s:`${F(o.ficha).nombre} · faltan ${o.qty-(o.avance[et]||0)} · empacar antes de ${fdh(listoAntes(o))}`, go:()=>wzIniciar('avance',{op:o.id, etapa:et})}); });
  }
  if(can('ventas') || can('finanzas')){
    misDec().forEach(d=>t.push({ic:'✅', t:d.t, s:'te toca decir sí o no', go:()=>go('bandeja')}));
    if(can('ventas')) S.cobros.filter(c=>c.estado!=='Pagado'&&dias(c.vence)<0).forEach(c=>t.push({ic:'💬', t:`Recordarle el pago a ${C(c.cliente).nombre}`, s:`${Q0(c.monto)} · venció el ${fd(c.vence)}`, go:()=>{ go('cobros'); setTimeout(()=>aviso(c.id),80); }}));
  }
  return t; }
function atajos(){ const a=[];
  if(rol==='taller') a.push(['🧵','Anotar avance',"wzIniciar('avance')"],['📖','Ver cómo se hace',"go('fichas')"],['↩️','Devolver sobrante',"wzIniciar('devolver')"]);
  else if(can('bodega')) a.push(['📥','Llegó material',"wzIniciar('recibir')"],['📤','Sacar material para producción',"wzIniciar('sacar')"],['↩️','Regresó material del taller',"wzIniciar('devolver')"],['🛍️','Vender en la tienda',"wzIniciar('vender')"],['🔢','Contar material',"wzIniciar('contar')"],['🚚','Pedir un envío',"wzIniciar('envio')"]);
  if(can('ventas')) a.push(['🧮','Hacer una cotización',"go('cotizador')"],['💰','Cobros',"go('cobros')"]);
  if(can('finanzas')) a.push(['✅','Por decidir',"go('bandeja')"],['📊','Dinero',"go('finanzas')"]);
  a.push(['🔎','Buscar algo',"buscarGrande()"]);
  return a; }
V.hoy = () => { const ts=tareasHoy(); const [p,...resto]=ts; window._tareas=ts;
  return `<div class="g-wrap"><div class="g-hola">${saludo()} · ${AREA[rol]}</div><h1 class="g-h1">${ts.length?`Hoy tienes ${ts.length} ${ts.length===1?'cosa':'cosas'} por hacer`:'Todo al día'}</h1>
  ${p?`<div class="g-eti">Empieza aquí</div><button class="g-prim" onclick="_tareas[0].go()"><span class="g-ic">${p.ic}</span><span><b>${p.t}</b><small>${p.s}</small></span><span class="g-flecha">→</span></button>`:'<div class="g-ok">✓ No hay nada pendiente. Si llega algo, usa los botones de abajo.</div>'}
  ${resto.length?`<div class="g-eti">Después</div>${resto.map((x,i)=>`<button class="g-tarea" onclick="_tareas[${i+1}].go()"><span class="g-ic sm">${x.ic}</span><span><b>${x.t}</b><small>${x.s}</small></span><span class="g-flecha">→</span></button>`).join('')}`:''}
  <div class="g-eti" style="margin-top:28px">¿Qué más necesitas hacer?</div><div class="g-tiles">${atajos().map(([i,t,f])=>`<button class="g-tile" onclick="${f}"><span>${i}</span>${t}</button>`).join('')}</div></div>`; };
function buscarGrande(){ document.body.classList.add('g-busca'); $('#q').focus(); }

/* ---------- motor de asistentes paso a paso ---------- */
let wz=null;
function wzIniciar(tipo, data={}){ wz={tipo, paso:0, d:{...data}, hecho:null}; const def=WZ[tipo]; if(def.saltar) def.saltar(wz); go('guia'); render(); }
function wzSet(k,v,avanzar){ wz.d[k]=v; if(avanzar) wzSig(); else render(); }
function wzSig(){ const pasos=WZ[wz.tipo].pasos(wz.d); if(wz.paso<pasos.length-1){ wz.paso++; } else { wz.hecho=WZ[wz.tipo].fin(wz.d); save(); } render(); window.scrollTo(0,0); }
function wzAtras(){ if(wz.paso>0){ wz.paso--; render(); } else { go(guiado?'hoy':'bodega'); } }
const tiles = (items, k, cols) => `<div class="g-opts ${cols||''}">${items.map(x=>`<button class="g-opt ${wz.d[k]===x.v?'on':''}" onclick="wzSet('${k}','${x.v}',true)">${x.sw?`<span class="g-sw" style="background:${x.sw}"></span>`:x.ic?`<span class="g-oic">${x.ic}</span>`:''}<b>${x.t}</b>${x.s?`<small>${x.s}</small>`:''}</button>`).join('')}</div>`;
function numero(k, unidad, pasos=[1,10,50]){ const v=wz.d[k]??0; return `<div class="g-num"><button onclick="wz.d['${k}']=Math.max(0,+(${v}-1).toFixed(2));render()">−</button><input type="number" inputmode="decimal" value="${v}" onchange="wz.d['${k}']=+this.value||0;render()"><button onclick="wz.d['${k}']=+(${v}+1).toFixed(2);render()">+</button></div><div class="g-unidad">${unidad}</div><div class="g-rapidos">${pasos.map(p=>`<button onclick="wz.d['${k}']=+(${v}+${p}).toFixed(2);render()">+${p}</button>`).join('')}<button onclick="wz.d['${k}']=0;render()">Borrar</button></div>`; }
const catIc = {Tela:'🧶', DTF:'🖨️', Avíos:'🪡', Serigrafía:'🎨', Maquinaria:'⚙️'};
const WZ = {
  recibir:{ titulo:'Llegó material', pasos:d=>[
      {q:'¿Qué llegó?', h:'Toca el tipo de material.', html:()=>tiles(Object.keys(catIc).map(c=>({v:c, ic:catIc[c], t:c})),'cat') + `<div class="g-o">o <button class="g-link" onclick="wzCodigo()">tengo el código</button></div>`, ok:!!d.cat},
      {q:'¿Cuál es?', h:'Busca el que se parece.', html:()=>tiles(S.materiales.filter(m=>m.cat===d.cat).map(m=>({v:m.id, sw:m.color, t:m.nombre, s:`hay ${num(m.stock,1)} ${m.unidad}`})),'mat','c3'), ok:!!d.mat},
      {q:`¿Cuánto llegó?`, h:d.mat?`Cuéntalo o míralo en la factura. Se mide en ${M(d.mat).unidad}.`:'', html:()=>numero('qty', d.mat?M(d.mat).unidad:''), ok:(d.qty||0)>0},
      {q:'¿Tienes la factura?', h:'Si la tienes, tómale foto. Si no, puede llegar después.', html:()=>tiles([{v:'foto',ic:'📷',t:'Sí, tomar foto',s:'queda en Documentos'},{v:'despues',ic:'⏳',t:'Llega después',s:'te lo recuerdo'}],'fac'), ok:!!d.fac},
      {q:'Revisa y guarda', h:'', html:()=>`<div class="g-resumen">Vas a sumar <b>${num(d.qty,2)} ${M(d.mat).unidad}</b> de <b>${M(d.mat).nombre}</b>.<br>Ahora hay ${num(M(d.mat).stock,2)}; quedarán <b>${num(M(d.mat).stock+d.qty,2)}</b>.</div>`, ok:true, boton:'Guardar'}
    ], fin:d=>{ const m=M(d.mat); m.stock+=d.qty; S.movimientos.unshift({fecha:HOY,tipo:'Entrada',mat:m.id,qty:d.qty,ref:'Recepción',quien:'Bodega'}); if(d.fac==='foto') S.docs.unshift({id:'DOC-'+(600+S.docs.length),tipo:'proveedor',nombre:'Foto de factura · '+m.nombre,de:m.prov,para:'mi eelo',monto:0,ref:'—',fecha:HOY,estado:'Por revisar',sug:'Compra de '+m.nombre,archivo:'foto.jpg'}); return `Ahora hay <b>${num(m.stock,2)} ${m.unidad}</b> de ${m.nombre}.${d.fac==='despues'?' Te recordaré pedir la factura.':''}`; }, otra:'Recibir otra cosa' },
  sacar:{ titulo:'Sacar material para producción', saltar:w=>{ if(w.d.op) w.paso=1; }, pasos:d=>[
      {q:'¿Para qué producción?', h:'Toca la orden de producción (OP).', html:()=>tiles(S.ops.filter(o=>!o.cerrada&&!o.despachado).map(o=>({v:o.id, ic:'🧵', t:`${o.id} · ${F(o.ficha).nombre}`, s:`${o.qty} piezas · ${C(o.cliente).nombre}`})),'op','c2') || '<div class="g-ok">No hay producciones esperando material.</div>', ok:!!d.op},
      {q:'Entrega esto', h:'Toca cada cosa cuando ya la entregaste.', html:()=>{ const o=OPx(d.op); d.chk=d.chk||{}; return `<div class="g-check">${reqOP(o).map(r=>`<button class="${d.chk[r.m.id]?'on':''}" onclick="wz.d.chk['${r.m.id}']=!wz.d.chk['${r.m.id}'];render()"><span class="g-box">${d.chk[r.m.id]?'✓':''}</span><span class="g-sw" style="background:${r.m.color}"></span><span><b>${num(r.tot,1)} ${r.m.unidad}</b> de ${r.m.nombre}<small>${r.m.bcode} · hay ${num(r.m.stock,1)}${r.tot>r.m.stock?' · <span style="color:var(--bad)">no alcanza</span>':''}</small></span></button>`).join('')}</div>`; }, ok:d.op&&reqOP(OPx(d.op)).every(r=>d.chk&&d.chk[r.m.id]), nota:'Marca todo para seguir. Si falta algo, avísale a finanzas desde la pantalla de bodega.'},
      {q:'¿Todo listo?', h:'', html:()=>`<div class="g-resumen">Entregaste el material de <b>${d.op}</b> al taller.<br>El sistema lo resta de bodega.</div>`, ok:true, boton:'Sí, ya lo entregué'}
    ], fin:d=>{ despachar(d.op); return `El material de ${d.op} quedó entregado. El taller ya puede empezar.`; }, otra:'Preparar otra producción' },
  devolver:{ titulo:'Regresó material del taller', pasos:d=>[
      {q:'¿De qué producción viene?', h:'', html:()=>tiles(S.ops.filter(o=>o.despachado).map(o=>({v:o.id, ic:'🧵', t:`${o.id} · ${F(o.ficha).nombre}`, s:C(o.cliente).nombre})),'op','c2'), ok:!!d.op},
      {q:'¿Qué regresó?', h:'', html:()=>tiles(F(OPx(d.op).ficha).materiales.map(([m])=>M(m)).filter(m=>['Tela','DTF','Avíos'].includes(m.cat)).map(m=>({v:m.id, sw:m.color, t:m.nombre})),'mat','c3'), ok:!!d.mat},
      {q:'¿Cuánto regresó para guardar?', h:'Lo que todavía se puede usar.', html:()=>numero('qty', M(d.mat).unidad, [0.5,1,5]), ok:true},
      {q:'¿Se perdió algo?', h:'Retazos que ya no sirven o piezas dañadas. Si no, deja 0.', html:()=>numero('merma', M(d.mat).unidad, [0.5,1]), ok:true},
      {q:'Revisa y guarda', h:'', html:()=>`<div class="g-resumen">Regresan <b>${num(d.qty||0,2)} ${M(d.mat).unidad}</b> de ${M(d.mat).nombre} a bodega${d.merma?` y se anotan <b>${num(d.merma,2)}</b> como merma`:''}.</div>`, ok:true, boton:'Guardar'}
    ], fin:d=>{ const m=M(d.mat); if(d.qty){ m.stock+=d.qty; S.movimientos.unshift({fecha:HOY,tipo:'Devolución sobrante',mat:m.id,qty:d.qty,ref:d.op,quien:'Taller'}); } if(d.merma) S.movimientos.unshift({fecha:HOY,tipo:'Merma',mat:m.id,qty:d.merma,ref:d.op,quien:'Taller'}); return `Guardado. ${m.nombre}: ahora hay ${num(m.stock,2)} ${m.unidad}.`; }, otra:'Devolver otra cosa' },
  vender:{ titulo:'Vender en la tienda', pasos:d=>{ const tipos=['Extranjero','Guatemalteco','Personal Creamos']; const t=d.cod&&T(d.cod); return [
      {q:'¿Qué se vendió?', h:'', html:()=>tiles(S.tienda.map(x=>({v:x.cod, ic:'🛍️', t:`${x.nombre}`, s:`${x.variante} · hay ${existTienda(x)}`})),'cod','c3'), ok:!!d.cod},
      {q:'¿Cuántos?', h:'', html:()=>numero('qty','piezas',[1,2,5]), ok:(d.qty||0)>0},
      {q:'¿Quién compra?', h:'El precio cambia según quién compra.', html:()=>tiles(tipos.map((x,i)=>({v:x, ic:['🌎','🇬🇹','💛'][i], t:x, s:Q0(t.precios[i])})),'tipo'), ok:!!d.tipo},
      {q:'¿Cómo paga?', h:'', html:()=>tiles([['Efectivo','💵'],['Tarjeta','💳'],['Transferencia','🏦'],['Link de pago','🔗']].map(([v,i])=>({v,ic:i,t:v})),'met'), ok:!!d.met},
      {q:'Cobra', h:'', html:()=>`<div class="g-total">${Q(d.qty*t.precios[tipos.indexOf(d.tipo)])}</div><div class="g-resumen">${d.qty} × ${t.nombre} ${t.variante} · ${d.tipo} · ${d.met}</div>`, ok:true, boton:'Ya cobré'}
    ]; }, fin:d=>{ const t=T(d.cod); t.vendidas+=d.qty; S.ventasTienda.unshift({fecha:HOY,cod:t.cod,qty:d.qty,tipo:d.tipo,metodo:d.met,atendio:'Tienda'}); return `Venta guardada. Quedan ${existTienda(t)} de ${t.nombre}.${existTienda(t)<=t.min?' Ya toca hacer más: le aviso a producción.':''}`; }, otra:'Otra venta' },
  contar:{ titulo:'Contar material', pasos:d=>[
      {q:'¿Qué vas a contar?', h:'', html:()=>tiles(S.materiales.filter(m=>m.cat==='Tela'||d.todo).map(m=>({v:m.id, sw:m.color, t:m.nombre, s:m.bcode})),'mat','c3') + (d.todo?'':`<div class="g-o"><button class="g-link" onclick="wz.d.todo=1;render()">ver todos los materiales</button></div>`), ok:!!d.mat},
      {q:'¿Cuánto hay?', h:d.mat?`Cuenta lo que ves en ${M(d.mat).unidad}. No mires el sistema antes.`:'', html:()=>numero('qty', d.mat?M(d.mat).unidad:''), ok:true},
      {q:'Revisa', h:'', html:()=>{ const m=M(d.mat); const dif=+(d.qty-m.stock).toFixed(2); const ok=Math.abs(dif)<=m.stock*0.05; return ok?`<div class="g-resumen">✓ Cuadra con el sistema (${num(m.stock,2)} ${m.unidad}).</div>`:`<div class="g-resumen warn">No cuadra: el sistema dice <b>${num(m.stock,2)}</b> y contaste <b>${num(d.qty,2)}</b>.<br>Si ya contaste dos veces, guarda y se le avisa a quien revisa bodega.</div>`; }, ok:true, boton:'Guardar conteo'}
    ], fin:d=>{ const m=M(d.mat); const dif=+(d.qty-m.stock).toFixed(2); if(Math.abs(dif)<=m.stock*0.05){ m.stock=d.qty; S.movimientos.unshift({fecha:HOY,tipo:'Ajuste de conteo',mat:m.id,qty:dif,ref:'Conteo',quien:'Bodega'}); S.decisiones.filter(x=>x.ref===m.id&&x.estado==='pendiente').forEach(x=>x.estado='aprobada'); return 'Conteo guardado. ¡Gracias!'; } S.decisiones.push({id:'D'+Date.now()%100000,rol:'bodega',tipo:'ajuste',t:`Diferencia en ${m.nombre}`,det:`Sistema ${num(m.stock,2)} ${m.unidad} · conteo ${d.qty}`,ref:m.id,monto:dif,estado:'pendiente'}); return 'Conteo guardado. Se avisó para revisarlo.'; }, otra:'Contar otra cosa' },
  envio:{ titulo:'Pedir un envío', saltar:w=>{ if(w.d.ped) w.paso=1; }, pasos:d=>[
      {q:'¿Qué pedido sale?', h:'', html:()=>tiles(S.pedidos.filter(p=>p.envio&&p.envio.status==='Por despachar').map(p=>({v:p.id, ic:'📦', t:`${p.id} · ${C(p.cliente).nombre}`, s:p.envio.destino})),'ped','c2') || '<div class="g-ok">No hay pedidos por despachar.</div>', ok:!!d.ped},
      {q:'¿Con quién se manda?', h:'Fíjate en la hora: después de esa hora sale hasta mañana.', html:()=>{ const ahora=new Date(); const hm=ahora.getHours()+ahora.getMinutes()/60; return tiles(S.couriers.map(c=>{ const [h,mi]=c.corte.split(':').map(Number); const tarde=hm>h+mi/60; return {v:c.id, ic:{BIRDS:'🛵',CARGO:'🚛',OPUS:'✈️',PROPIA:'🚶'}[c.id], t:c.nombre, s:`${c.tipo} · pedir antes de ${c.corte}${tarde?' · hoy ya es tarde':''}`}; }),'cou','c2'); }, ok:!!d.cou},
      {q:'¿Te dieron número de guía?', h:'Si todavía no, déjalo vacío.', html:()=>`<input class="g-input" placeholder="Número de guía" value="${esc(d.guia||'')}" onchange="wz.d.guia=this.value"><div class="g-o"><button class="g-opt" style="display:inline-flex;max-width:280px" onclick="toast('En el sistema real se abre la cámara')"><span class="g-oic">📷</span><b>Foto de la guía o factura</b></button></div>`, ok:true},
      {q:'Revisa y guarda', h:'', html:()=>`<div class="g-resumen"><b>${d.ped}</b> sale con <b>${COUR(d.cou).nombre}</b>.<br>Se le avisa al cliente (el mensaje queda listo para revisar).</div>`, ok:true, boton:'Listo, ya salió'}
    ], fin:d=>{ const p=S.pedidos.find(x=>x.id===d.ped); Object.assign(p.envio,{status:'En ruta',encargado:COUR(d.cou).nombre,guia:d.guia||'—',fecha:HOY}); return `${p.id} va en camino con ${COUR(d.cou).nombre}.`; }, otra:'Otro envío' },
  avance:{ titulo:'Anotar avance', saltar:w=>{ if(w.d.op) w.paso=w.d.etapa?2:1; }, pasos:d=>[
      {q:'¿En qué producción trabajaste?', h:'', html:()=>tiles(S.ops.filter(o=>!o.cerrada&&o.despachado&&avanceOP(o)<1).map(o=>({v:o.id, ic:'🧵', t:`${o.id} · ${F(o.ficha).nombre}`, s:`${Math.round(avanceOP(o)*100)} % listo`})),'op','c2'), ok:!!d.op},
      {q:'¿Qué hiciste?', h:'', html:()=>{ const o=OPx(d.op); return tiles(etapasDe(F(o.ficha)).map(e=>({v:e, ic:{Corte:'✂️',DTF:'🖨️','Serigrafía':'🎨',Costura:'🧵',Calidad:'🔍',Empaque:'📦'}[e], t:e, s:`${Math.min(o.avance[e]||0,o.qty)} de ${o.qty}`})),'etapa','c3'); }, ok:!!d.etapa},
      {q:'¿Cuántas piezas quedaron bien?', h:'', html:()=>numero('qty','piezas buenas',[1,10,20]), ok:(d.qty||0)>0},
      {q:'¿Alguna salió mal?', h:'Si todas salieron bien, deja 0.', html:()=>numero('rech','piezas con problema',[1,2,5]), ok:true},
      {q:'Revisa y guarda', h:'', html:()=>`<div class="g-resumen"><b>${d.op}</b> · ${d.etapa}: <b>${d.qty}</b> buenas${d.rech?`, ${d.rech} con problema`:''}.</div>`, ok:true, boton:'Guardar'}
    ], fin:d=>{ const o=OPx(d.op); o.avance[d.etapa]=Math.min(o.qty,(o.avance[d.etapa]||0)+d.qty); if(d.rech) o.rechazadas=(o.rechazadas||0)+d.rech; return `${d.op} va al ${Math.round(avanceOP(o)*100)} %. ¡Buen trabajo!`; }, otra:'Anotar otra cosa' }
};
function wzCodigo(){ const v=prompt('Escanea o escribe el código'); if(!v) return; const m=S.materiales.find(x=>x.bcode===v.trim().toUpperCase()||x.id===v.trim().toUpperCase()); if(!m) return toast('No encontré ese código'); wz.d.cat=m.cat; wz.d.mat=m.id; wz.paso=2; render(); }
V.guia = () => { if(!wz) return V.hoy(); const def=WZ[wz.tipo]; const pasos=def.pasos(wz.d);
  if(wz.hecho) return `<div class="g-wrap"><div class="g-fin"><div class="g-check-big">✓</div><h1 class="g-h1">Listo</h1><p class="g-p">${wz.hecho}</p><div class="g-fin-b"><button class="btn pri g-big" onclick="wzIniciar('${wz.tipo}')">${def.otra}</button><button class="btn g-big" onclick="go('${guiado?'hoy':'bodega'}')">Volver ${guiado?'a tu día':'a bodega'}</button></div></div></div>`;
  const p=pasos[wz.paso];
  return `<div class="g-wrap"><div class="g-top"><button class="g-x" onclick="go('${guiado?'hoy':'bodega'}')">✕ Salir</button><span>${def.titulo}</span></div>
  <div class="g-pasos">${pasos.map((_,i)=>`<i class="${i<wz.paso?'ok':i===wz.paso?'on':''}"></i>`).join('')}</div><div class="g-paso">Paso ${wz.paso+1} de ${pasos.length}</div>
  <h1 class="g-h1">${p.q}</h1>${p.h?`<p class="g-p">${p.h}</p>`:''}${p.html()}
  ${p.nota&&!p.ok?`<p class="g-p" style="font-size:.95rem">${p.nota}</p>`:''}
  <div class="g-nav"><button class="btn g-big" onclick="wzAtras()">← Atrás</button>${(p.boton||!/g-opts/.test(p.html()))?`<button class="btn pri g-big" ${p.ok?'':'disabled'} onclick="wzSig()">${p.boton||'Siguiente →'}</button>`:''}</div></div>`; };

/* ---------- conectar el modo guiado ---------- */
const _render2 = render;
render = function(){ const r=(location.hash||'').slice(1);
  if(guiado && !r) { location.hash='hoy'; return; }
  _render2();
  document.body.classList.toggle('guiado', guiado);
  document.body.classList.toggle('en-guia', r==='guia'||r==='hoy');
  if(guiado && r!=='hoy' && r!=='guia' && !document.querySelector('#app .g-volver')) $('#app').insertAdjacentHTML('afterbegin','<button class="g-volver no-print" onclick="go(\'hoy\')">← Volver a tu día</button>');
};
/* atajos desde la bodega en modo completo */
const _bod4 = V.bodega;
V.bodega = () => _bod4().replace('<div class="acciones no-print">', `<div class="row no-print" style="margin:0 0 10px"><span class="mut" style="font-size:.85rem">¿Primera vez? Usa el modo paso a paso:</span>${[['recibir','Llegó material'],['sacar','Sacar para producción'],['devolver','Regresó del taller'],['vender','Vender'],['contar','Contar'],['envio','Pedir envío']].map(([k,t])=>`<button class="chip" onclick="wzIniciar('${k}')">${t}</button>`).join('')}</div><div class="acciones no-print">`);

/* ---------- DTF: pliego → factura → pago → recibido → contado ---------- */
function extra4(s){ s.pliegos = s.pliegos || [
  {id:'PLG-011', fecha:'2026-11-10', artes:['ART-031'], metros:5, monto:425, estado:'Contado', dtf:'DTF-118'},
  {id:'PLG-012', fecha:'2026-11-24', artes:['ART-032'], metros:1, monto:85, estado:'Factura recibida', doc:'DOC-297'}
 ]; return s; }
const _SEEDw = SEED; SEED = function(){ return extra4(_SEEDw()); }; extra4(S); save();
const PL_EST = ['Enviado al proveedor','Factura recibida','Pagado','Recibido','Contado'];
function plSync(){ S.decisiones.filter(d=>/^PLG/.test(d.ref)).forEach(d=>{ if(!S.pliegos.find(p=>p.id===d.ref)) S.pliegos.unshift({id:d.ref, fecha:HOY, artes:S.artes.filter(a=>a.estado==='Enviado al proveedor').map(a=>a.id), metros:+(d.monto/85).toFixed(1), monto:d.monto, estado:'Enviado al proveedor'}); }); }
function plPago(p){ const d=S.decisiones.find(x=>x.ref===p.id); return d ? d.estado : (['Pagado','Recibido','Contado'].includes(p.estado)?'aprobada':'sin pedir'); }
function aPliegos(){ plSync(); return `<p class="sub" style="margin-top:0">Cada pliego avanza en orden. El sistema no deja marcar “Recibido” si no está pagado, ni “Pagado” sin la factura.</p>` + S.pliegos.map(p=>{ const i=PL_EST.indexOf(p.estado); const pago=plPago(p); const sig=PL_EST[i+1];
  let accion=''; if(sig==='Factura recibida') accion=`<button class="btn sm" onclick="plAvanza('${p.id}')">Subir factura del proveedor</button>`;
  else if(sig==='Pagado') accion = pago==='aprobada'?`<button class="btn sm" onclick="plAvanza('${p.id}')">Marcar pagado</button>`:pago==='pendiente'?`<a class="btn sm" href="#bandeja">Esperando que finanzas apruebe</a>`:`<button class="btn sm" onclick="pedirDecision('finanzas','compra','Pago del pliego ${p.id} (DTF)','${p.metros} m de DTF','${p.id}',${p.monto})">Pedir el pago a finanzas</button>`;
  else if(sig==='Recibido') accion=`<button class="btn sm" onclick="plAvanza('${p.id}')">Llegó el DTF</button>`;
  else if(sig==='Contado') accion=`<button class="btn sm" onclick="tabS='dtf';go('serigrafia')">Contar piezas</button> <button class="btn sm" onclick="plAvanza('${p.id}')">Ya se contó</button>`;
  return `<div class="card" style="margin-bottom:10px"><div class="row"><b>${p.id}</b><span class="mut">${fd(p.fecha)} · ${p.metros} m · ${p.artes.map(a=>(S.artes.find(x=>x.id===a)||{nombre:a}).nombre).join(', ')}</span><span class="sp"></span>${can('costos')?`<b>${Q0(p.monto)}</b>`:''}</div>
  <div class="pl-pasos">${PL_EST.map((e,j)=>`<div class="${j<=i?'ok':''} ${j===i+1?'sig':''}"><i>${j<=i?'✓':j+1}</i>${e}</div>`).join('')}</div><div class="row" style="margin-top:8px"><span class="sp"></span>${accion}</div></div>`; }).join(''); }
function plAvanza(id){ const p=S.pliegos.find(x=>x.id===id); const i=PL_EST.indexOf(p.estado); const sig=PL_EST[i+1];
  if(sig==='Factura recibida') S.docs.unshift({id:'DOC-'+(700+S.docs.length),tipo:'proveedor',nombre:`Factura DTF · ${p.id}`,de:'P2',para:'mi eelo',monto:p.monto,ref:p.id,fecha:HOY,estado:'Enganchado',archivo:`DTE-${p.id}.pdf`});
  if(sig==='Recibido'){ const n='DTF-'+(130+S.dtf.length); const a=S.artes.find(x=>x.id===p.artes[0])||{nombre:'Pliego',w:8,h:8,ref:'Stock'}; S.dtf.unshift({id:n,fecha:HOY,op:a.ref,arte:a.nombre,w:a.w,h:a.h,metros:p.metros,recibidas:Math.round(p.metros*66),usadas:0,danadas:0}); p.dtf=n; p.artes.forEach(x=>{ const ar=S.artes.find(y=>y.id===x); if(ar) ar.estado='Recibido y contado'; }); }
  p.estado=sig; save(); render(); toast(`${p.id}: ${sig}`); }
const _art2 = V.artes;
V.artes = () => { if(tabA!=='pliegos') return _art2().replace('Positivos de serigrafía</a>','Positivos de serigrafía</a><a onclick="tabA=\'pliegos\';render()">Pliegos y pagos</a>');
  tabA='todas'; let h=_art2(); tabA='pliegos';
  h=h.replace('class="on" onclick="tabA=\'todas\'','onclick="tabA=\'todas\'').replace('Positivos de serigrafía</a>','Positivos de serigrafía</a><a class="on">Pliegos y pagos</a>');
  return h.slice(0, h.indexOf('<div class="tbar">')) + aPliegos(); };

/* ---------- Para Adrián: análisis de usuarios ---------- */
const _adr2 = V.adrian;
V.adrian = () => _adr2().replace('<h2>6 · Prioridad', `<h2>6 · Análisis de usuarios</h2>
<p class="sub">Varias personas del equipo están usando una computadora por primera vez. El sistema tiene que <b>dirigir</b>: al entrar, decir qué hacer primero y llevar paso a paso.</p>
<table class="t"><tr><th>Área</th><th>Experiencia con computadora</th><th>Dispositivo</th><th>Lo que más hace</th><th>Cómo debe verse</th></tr>
<tr><td><b>Bodega</b></td><td>Primera vez</td><td>Tablet o celular + lector de código</td><td>Recibir, sacar para OP, contar, despachar</td><td><b>Modo guiado:</b> una pregunta por pantalla, tarjetas con color y foto, números grandes con + y −, casi sin teclado</td></tr>
<tr><td><b>Taller</b></td><td>Poca</td><td><b>Solo celular</b></td><td>Anotar avance, ver cómo se hace, firmar entregas</td><td>Modo guiado, videos cortos, 4 toques máximo</td></tr>
<tr><td><b>Serigrafía</b></td><td>Media</td><td><b>Solo celular</b></td><td>Contar DTF, recetas de color, registrar tiradas</td><td>Modo guiado en celular, fotos con la cámara</td></tr>
<tr><td><b>Ventas</b></td><td>Alta</td><td>Laptop + celular</td><td>Cotizar, clientes, cobros</td><td>Modo completo: tablas, búsqueda, atajos</td></tr>
<tr><td><b>Finanzas</b></td><td>Media</td><td>Laptop + celular</td><td>Aprobar, pagar, revisar caja</td><td>Bandeja “Por decidir” y resumen del día</td></tr>
<tr><td><b>Diseño</b></td><td>Alta</td><td>Laptop + celular</td><td>Artes, pliegos, positivos</td><td>Modo completo</td></tr></table>
<div class="card" style="margin-top:14px;border-left:4px solid var(--giro)"><h3>Celular primero</h3><p>Taller y Serigrafía trabajan <b>solo con el celular</b>, y la mayoría del equipo trabaja todo el día desde el celular aunque tenga laptop. Por eso cada pantalla se diseña primero para un celular (≈ 390 px de ancho) y después se acomoda a la laptop: un dedo, una columna, botones de 56 px o más, sin tablas anchas (en celular se vuelven tarjetas), la cámara para fotos y códigos, firma con el dedo y que funcione con señal débil (guardar y subir cuando vuelva el internet). Ideal: que se pueda instalar como app en la pantalla de inicio (PWA).</p></div>
<div class="grid2" style="margin-top:14px">
<div class="card"><h3>Reglas para el modo guiado</h3><ul class="lista"><li>Al entrar: <b>“Hoy tienes N cosas”</b> y un solo botón grande de <b>“Empieza aquí”</b>.</li><li>Una pregunta por pantalla, con la respuesta en tarjetas grandes; tocar una tarjeta ya avanza.</li><li>Máximo 4–5 pasos; siempre se ve “Paso 2 de 4” y se puede volver atrás.</li><li>Antes de guardar, una frase en lenguaje normal: “Vas a sumar 50 yd de lona beige”.</li><li>Al terminar: “Listo ✓” y qué sigue (hacer otra / volver a tu día).</li><li>Nunca una pantalla sin salida: siempre hay “Volver a tu día”.</li></ul></div>
<div class="card"><h3>Evitar errores sin regañar</h3><ul class="lista"><li>Íconos + color + texto (nunca solo texto).</li><li>Letra de 18 px o más y botones de al menos 56 px de alto.</li><li>No pedir datos que el sistema ya sabe (la OP ya sabe qué material lleva).</li><li>Si algo no cuadra, avisar con calma y mandar la duda a quien revisa, sin bloquear a la persona.</li><li>Capacitación dentro del sistema: un video de 1 minuto en cada tarea.</li></ul></div></div>
<h2>7 · Prioridad`);

if(guiado && (!location.hash || location.hash==='#flujo')) location.hash='hoy';
render();
