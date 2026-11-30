/* Pantallas por pasos: cada cosa en su propia pantalla, siguiendo el camino lógico.
   Bodega: entra → se guarda → sale → revisar.   Finanzas: entra dinero → sale dinero → cómo vamos → papeles.
   Basado en: GOV.UK "una cosa por página", NN/g "divulgación progresiva" y "asistentes (wizards)". */

/* ---------- piezas comunes ---------- */
function migas(arr){ return `<nav class="migas no-print">${arr.map(([t,r],i)=> i<arr.length-1?`<a onclick="go('${r}')">${t}</a><span>›</span>`:`<b>${t}</b>`).join('')}</nav>`; }
function hub({titulo, sub, avisos=[], grupos, pie='', arriba=''}){
  return `<div class="hub">
  <h1 class="hub-h">${titulo}</h1><p class="hub-sub">${sub}</p>${arriba}
  ${avisos.length?`<div class="hub-avisos">${avisos.slice(0,3).map(a=>`<div class="hub-aviso ${a.tono||''}"><span>${a.txt}</span>${a.btn?`<button class="btn sm ${a.tono==='rojo'?'pri':''}" onclick="${a.fn}">${a.btn}</button>`:''}</div>`).join('')}</div>`:''}
  <div class="hub-pasos">${grupos.map((g,i)=>`<section class="hub-paso"><div class="hub-n"><i>${i+1}</i><div><b>${g.t}</b><span>${g.d}</span></div></div>
    ${g.items.map(x=>`<button class="hub-btn" onclick="${x.fn}"><em>${x.ic}</em><span><b>${x.t}</b><small>${x.d}</small></span>${x.n?`<i class="hub-badge ${x.tono||''}">${x.n}</i>`:''}<u>›</u></button>`).join('')}
  </section>`).join('<div class="hub-flecha" aria-hidden="true">→</div>')}</div>
  ${pie}</div>`; }
function pantalla(m, titulo, desc, html){ return `<div class="pant">${migas(m)}<div class="row" style="align-items:flex-end;margin-bottom:6px"><div><h1 class="hub-h" style="font-size:26px">${titulo}</h1>${desc?`<p class="hub-sub" style="margin:2px 0 0">${desc}</p>`:''}</div><span class="sp"></span><button class="btn" onclick="go('${m[m.length-2][1]}')">← Regresar</button></div>${html}</div>`; }
function tarjetas(html, ...txt){ const d=document.createElement('div'); d.innerHTML=html;
  return txt.map(t=>{ const c=[...d.querySelectorAll('.card')].find(c=>(c.querySelector('h3,.eti')||{}).textContent?.includes(t)); return c?c.outerHTML:''; }).join(''); }
function verTodo(r){ return `<p class="hub-todo no-print"><a onclick="go('${r}')">Ver todo en una sola página (para quien ya conoce el sistema)</a></p>`; }

/* ---------- BODEGA ---------- */
const _bodTodo = V.bodega;
const BSEC = {
  existencias:['Lo que hay en bodega','Escoge qué parte de la bodega quieres ver.'],
  b1:['B-1 Materia prima','Telas, hilos, avíos, tintas, DTF e insumos de máquinas.'], b2:['B-2 Servicios y manufactura','Implementos del área de servicios.'],
  b3:['B-3 Merma','Sobrantes de tela listos para reusar.'], b4:['B-4 Films y patrones','Con su código y archivo digital de respaldo.'],
  b5:['B-5 Muestras','Muestras con el código del cliente.'], b6:['B-6 Tienda','Producto terminado con costo y precio.'],
  b7:['B-7 Material de clientes','No es nuestro: el cliente solo paga la manufactura.'],
  despacho:['Envíos','Pedidos por despachar y a qué hora pedir cada mensajería.'], mov:['Qué se movió','Todo lo que entró y salió, con quién y para qué OP.'], compras:['Compras','Lo que se pidió a proveedores y si ya llegó.'] };
V.bodega = (arg) => { if(!can('bodega')) return _bodTodo();
  if(arg==='todo') return migas([['Bodega','bodega'],['Todo en una página']]) + _bodTodo();
  const B=[['Bodega','bodega']];
  if(arg==='existencias'){ const n={b1:S.materiales.length,b2:S.b2.length,b3:S.merma.length,b4:S.patrones.length,b5:S.muestrasB.length,b6:S.tienda.length,b7:S.transito.filter(x=>x.estado!=='Devuelto al cliente').length};
    const ic={b1:'🧵',b2:'🧰',b3:'✂️',b4:'📐',b5:'🏷️',b6:'🛍️',b7:'📦'};
    return pantalla([...B,['Lo que hay','']], BSEC.existencias[0], BSEC.existencias[1],
      `<div class="hub-grid">${Object.keys(n).map(k=>`<button class="hub-tile" onclick="go('bodega/${k}')"><em>${ic[k]}</em><b>${BSEC[k][0]}</b><small>${BSEC[k][1]}</small><i>${n[k]} ${k==='b1'?'materiales':'registros'}</i></button>`).join('')}</div>`); }
  if(BSEC[arg]){ tabB3=arg; const f={b1, b2, b3, b4, b5, b6:bTienda, b7, despacho:bDespacho, mov:bMov, compras:bCompras}[arg];
    const ruta = /^b\d$/.test(arg) ? [...B,['Lo que hay','bodega/existencias'],[BSEC[arg][0],'']] : [...B,[BSEC[arg][0],'']];
    return pantalla(ruta, BSEC[arg][0], BSEC[arg][1], f()); }
  /* inicio de bodega: el camino del material */
  const bajos=S.materiales.filter(m=>m.stock<m.min); const porDesp=S.pedidos.filter(p=>p.envio&&p.envio.req&&p.envio.status==='Por despachar').length;
  const prest=S.patrones.filter(p=>p.estado==='Prestado').length; const cli=S.transito.filter(x=>x.estado!=='Devuelto al cliente').length;
  const avisos=[];
  if(bajos.length) avisos.push({tono:'rojo', txt:`<b>${bajos.length} materiales</b> están por debajo del mínimo (${bajos.slice(0,2).map(m=>m.nombre).join(', ')}${bajos.length>2?'…':''}).`, btn:'Pedir compra', fn:`pedirDecision('finanzas','compra','Reponer materiales bajo el mínimo','${bajos.map(m=>m.nombre).join(', ')}','STOCK',${Math.round(bajos.reduce((a,m)=>a+(m.min*2-m.stock)*m.costo,0))})`});
  if(porDesp) avisos.push({txt:`<b>${porDesp} pedidos</b> esperan que se pida su envío.`, btn:'Ver envíos', fn:`go('bodega/despacho')`});
  if(prest) avisos.push({txt:`<b>${prest} films o patrones</b> están afuera, en el taller.`, btn:'Ver cuáles', fn:`go('bodega/b4')`});
  return hub({ arriba:`<div class="scan scan-g no-print"><span>📷</span><input placeholder="Escanea el código o escribe lo que buscas" onkeydown="if(event.key==='Enter'){escanear2(this.value);this.value=''}"></div>`,
    titulo:'Bodega', sub:'¿Qué necesitas hacer? Sigue el camino del material: <b>entra</b> → <b>se guarda</b> → <b>sale</b>.', avisos,
    grupos:[
      {t:'Entra', d:'algo llega a la bodega', items:[
        {ic:'📥', t:'Llegó material', d:'de un proveedor, con factura', fn:`wzIniciar('recibir')`},
        {ic:'↩️', t:'Regresó del taller', d:'sobrante o merma de una OP', fn:`wzIniciar('devolver')`},
        {ic:'📦', t:'Material de un cliente', d:'B-7 · solo pagan la manufactura', fn:`go('bodega/b7')`, n:cli}]},
      {t:'Se guarda', d:'saber qué hay y dónde', items:[
        {ic:'🔎', t:'Ver lo que hay', d:'B-1 a B-7', fn:`go('bodega/existencias')`},
        {ic:'🔢', t:'Contar material', d:'cuando el número no cuadra', fn:`wzIniciar('contar')`},
        {ic:'🏷️', t:'Imprimir etiquetas', d:'código de barras', fn:`etiquetas()`}]},
      {t:'Sale', d:'algo se va de la bodega', items:[
        {ic:'✂️', t:'Sacar para producción', d:'el sistema ya sabe qué lleva la OP', fn:`wzIniciar('sacar')`},
        {ic:'🛍️', t:'Vender en la tienda', d:'producto terminado', fn:`wzIniciar('vender')`},
        {ic:'🚚', t:'Pedir un envío', d:'Birds · Cargo Expreso · Opus', fn:`go('bodega/despacho')`, n:porDesp, tono:porDesp?'gi':''}]},
      {t:'Revisar', d:'cuando haga falta', items:[
        {ic:'📋', t:'Qué se movió', d:'entradas y salidas', fn:`go('bodega/mov')`},
        {ic:'🧾', t:'Compras', d:'pedidas y por llegar', fn:`go('bodega/compras')`},
        {ic:'📐', t:'Films y patrones', d:'quién los tiene', fn:`go('bodega/b4')`, n:prest, tono:prest?'gi':''}]}],
    pie: verTodo('bodega/todo') }); };

/* ---------- FINANZAS ---------- */
const _finTodo = V.finanzas;
const FSEC = { proyeccion:['Cómo vamos','Lo que hay en banco y cómo se ve la caja en los próximos 90 días.'], pagos:['Pagos por hacer','Nada se paga sin aprobación. Toca “Pagar” para pedirla.'], caja:['Caja chica','Tiene un límite. Si se acaba, se pide reposición.'] };
V.finanzas = (arg) => { if(!can('finanzas')) return _finTodo();
  const B=[['Finanzas','finanzas']];
  if(arg==='todo') return migas([...B,['Todo en una página']]) + _finTodo();
  if(FSEC[arg]){ const todo=_finTodo(); const q={proyeccion:['Resumen de hoy','Caja proyectada'], pagos:['Pagos que vienen'], caja:['Caja chica']}[arg];
    return pantalla([...B,[FSEC[arg][0],'']], FSEC[arg][0], FSEC[arg][1], tarjetas(todo,...q)); }
  const ps=proyeccion(), min=S.reglaMin, corta=ps.find(s=>s.saldo<min);
  const venc=S.cobros.filter(c=>c.estado!=='Pagado'&&dias(c.vence)<0); const pend=S.cobros.filter(c=>c.estado!=='Pagado');
  const porConf=S.banco.filter(b=>b.estado!=='conciliado').length; const pp=S.porPagar.filter(p=>p.estado!=='Pagado');
  const caja=S.caja.reduce((a,c)=>a+c.monto,0); const decs=misDec().length;
  const avisos=[];
  if(corta) avisos.push({tono:'rojo', txt:`La semana del <b>${fd(corta.desde)}</b> el banco bajaría a <b>${Q0(corta.saldo)}</b>, menos de tu mínimo.`, btn:'Ver por qué', fn:`go('finanzas/proyeccion')`});
  if(venc.length) avisos.push({txt:`<b>${venc.length} cobros vencidos</b> por ${Q0(venc.reduce((a,c)=>a+c.monto,0))}.`, btn:'Cobrar', fn:`tabC='pend';go('cobros')`});
  if(decs) avisos.push({txt:`<b>${decs} cosas</b> esperan tu sí o no.`, btn:'Decidir', fn:`go('bandeja')`});
  return hub({ titulo:'Finanzas', sub:`En banco hay <b>${Q0(S.saldoBanco)}</b>. Sigue el camino del dinero: <b>entra</b> → <b>sale</b> → <b>cómo vamos</b>.`, avisos,
    grupos:[
      {t:'Entra dinero', d:'lo que nos deben', items:[
        {ic:'💬', t:'Cobros por recibir', d:'recordatorios listos para mandar', fn:`tabC='pend';go('cobros')`, n:pend.length, tono:venc.length?'rojo':''},
        {ic:'🏦', t:'Confirmar depósitos', d:'unir el banco con cada cobro', fn:`tabC='pend';go('cobros')`, n:porConf}]},
      {t:'Sale dinero', d:'lo que debemos', items:[
        {ic:'🧾', t:'Pagos por hacer', d:'proveedores, DTF, servicios', fn:`go('finanzas/pagos')`, n:pp.length},
        {ic:'👛', t:'Caja chica', d:`${Q0(caja)} de ${Q0(S.cajaLimite)}`, fn:`go('finanzas/caja')`, tono:caja<S.cajaLimite*0.3?'rojo':''}]},
      {t:'Cómo vamos', d:'para decidir', items:[
        {ic:'📈', t:'Próximos 90 días', d:`nunca bajar de ${Q0(min)}`, fn:`go('finanzas/proyeccion')`, n:corta?'!':'', tono:corta?'rojo':''},
        {ic:'✅', t:'Por decidir', d:'aprobar o no', fn:`go('bandeja')`, n:decs}]},
      {t:'Papeles', d:'cuando haga falta', items:[
        {ic:'🗂️', t:'Facturas y documentos', d:'todo en un solo lugar', fn:`go('documentos')`},
        {ic:'🤝', t:'Proveedores', d:'contactos y lo que se les debe', fn:`go('proveedores')`}]}],
    pie: verTodo('finanzas/todo') }); };

/* ---------- Para Adrián: investigación UX ---------- */
const _adr3 = V.adrian;
V.adrian = () => _adr3().replace('<h2>7 · Prioridad', `<h2>7 · Investigación UX: por qué cada cosa va en su pantalla</h2>
<p class="sub">Lo que dicen guías de diseño reconocidas sobre personas que están aprendiendo a usar la computadora, y cómo se aplica aquí.</p>
<div class="grid2">
<div class="card"><h3>1 · Una cosa por pantalla</h3><p>GOV.UK (servicio digital del gobierno británico) empieza siempre con <b>una pregunta por página</b>: la persona entiende qué se le pide y se concentra en una sola respuesta. Antes de guardar, una pantalla de <b>“revisa tus respuestas”</b> baja los errores.</p><p class="mut" style="font-size:.85rem"><b>Aquí:</b> los asistentes de Bodega (Llegó material, Sacar para producción…) y la frase “Vas a sumar 50 yd de lona beige”.</p></div>
<div class="card"><h3>2 · Mostrar primero lo esencial</h3><p>Nielsen Norman Group lo llama <b>divulgación progresiva</b>: lo básico arriba, lo avanzado en una segunda pantalla. Así se aprende más rápido y hay menos errores. La variante <b>por etapas</b> sirve cuando la tarea tiene pasos claros.</p><p class="mut" style="font-size:.85rem"><b>Aquí:</b> el inicio de Bodega y de Finanzas son un “mapa” de botones; las tablas grandes quedan una pantalla más adentro y “Ver todo en una sola página” queda al final, para quien ya conoce.</p></div>
<div class="card"><h3>3 · Asistentes para tareas poco frecuentes</h3><p>NN/g recomienda los asistentes (<i>wizards</i>) para personas nuevas o tareas que se hacen pocas veces: menos carga mental, solo lo relevante en cada paso. Lo que se pierde es control, así que siempre debe haber <b>Atrás</b> y salida.</p><p class="mut" style="font-size:.85rem"><b>Aquí:</b> “Paso 2 de 5”, botón Atrás y “✕ Salir” en todos los asistentes.</p></div>
<div class="card"><h3>4 · Lista de tareas con estado</h3><p>El patrón <b>“completar varias tareas”</b> de GOV.UK: agrupar tareas relacionadas, mostrar en qué orden van y cuáles ya están hechas.</p><p class="mut" style="font-size:.85rem"><b>Aquí:</b> “Tu día” con “Empieza aquí”, y los 4 grupos numerados (Entra → Se guarda → Sale → Revisar) con un número rojo o naranja cuando algo espera.</p></div>
<div class="card"><h3>5 · Para poca experiencia digital</h3><ul class="lista"><li>Palabras de todos los días, no términos técnicos (“Llegó material”, no “Registrar entrada de inventario”).</li><li>Menús poco profundos: máximo 2–3 niveles.</li><li>Botones grandes y separados para no tocar el equivocado.</li><li>Siempre poder regresar o deshacer.</li><li>Ícono + texto juntos, nunca solo un ícono.</li></ul><p class="mut" style="font-size:.85rem"><b>Aquí:</b> Bodega → Lo que hay → B-1 es el nivel más profundo, con migas de pan (“Bodega › Lo que hay › B-1”) y “← Regresar”.</p></div>
<div class="card"><h3>6 · Las pantallas de administración son distintas</h3><p>GOV.UK aclara que quien usa el sistema todos los días y ya lo domina puede querer <b>varias funciones en una pantalla</b> y usar todo el ancho.</p><p class="mut" style="font-size:.85rem"><b>Aquí:</b> por eso existe el enlace “Ver todo en una sola página”. El mismo sistema sirve para las dos personas: guía para la que empieza y vista completa para la que ya sabe.</p></div>
</div>
<div class="card"><h3>Cómo está ordenado cada módulo</h3><table class="t"><tr><th>Módulo</th><th>Orden lógico (pantalla de inicio)</th><th>Segundo nivel</th></tr>
<tr><td><b>Bodega</b></td><td>1 Entra → 2 Se guarda → 3 Sale → 4 Revisar</td><td>Lo que hay (B-1…B-7), Envíos, Movimientos, Compras</td></tr>
<tr><td><b>Finanzas</b></td><td>1 Entra dinero → 2 Sale dinero → 3 Cómo vamos → 4 Papeles</td><td>Pagos, Caja chica, 90 días, Cobros, Documentos</td></tr>
<tr><td><b>Modo guiado</b></td><td>Tu día → Empieza aquí → una pregunta por pantalla</td><td>—</td></tr></table>
<p class="mut" style="font-size:.82rem;margin:10px 0 0">Fuentes: GOV.UK Design System (“Question pages”, “Check answers”, “Complete multiple tasks”); GOV.UK Design Notes (“One thing per page”, 2015; “Design principles for admin interfaces”, 2015); Nielsen Norman Group (“Progressive Disclosure”, “Wizards: Definition and Design Recommendations”); UX Bulletin (“Designing for Low Digital Literacy Users”, 2025).</p></div>
<h2>8 · Prioridad`);

render();
