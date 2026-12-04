/* Flujos por canal: primero se escoge el tipo de pedido, después el camino se arma
   según las respuestas (variables). Cada paso dice quién lo hace y qué hace el sistema solo.
   Los pasos marcados "pizarra" vienen de la pizarra del equipo; los "propuesta" hay que confirmarlos. */

const AREAS_C = {
  Cliente:{c:'#6b7280', bg:'#f0f1f3'}, Ventas:{c:'#385568', bg:'#e6edf1'}, Bodega:{c:'#3f7a52', bg:'#e5f1e8'},
  Taller:{c:'#b4572f', bg:'#fbe9e0'}, Diseño:{c:'#8a6d12', bg:'#fbf3d6'}, Finanzas:{c:'#6a4c93', bg:'#efe9f6'}, Coordinación:{c:'#2f6f73', bg:'#e3f1f1'} };

const CANALES = {
  b2b:{ ic:'🏢', t:'B2B', d:'Una empresa u organización nos encarga producto, casi siempre con su logo.', ej:'Ej. 300 totes con logo para un hotel',
    vars:[
      ['material','¿Hay en bodega y alcanza el material?', true],
      ['capacidad','¿Hay equipo y capacidad para la fecha?', true],
      ['repite','¿Es un producto que ya le hicimos antes?', false],
      ['acepta','¿El cliente acepta la cotización?', true]],
    pasos:[
      {t:'Llega el pedido', a:'Ventas', d:'Por WhatsApp, correo o en persona.', auto:'Busca si el cliente ya existe o le crea su código (B2B-GT-0012).', de:'pizarra'},
      {t:'Entender qué necesita', a:'Ventas', d:'Producto, cantidad, fecha de entrega, logo o arte, dónde se entrega.', auto:'Sugiere la ficha técnica más parecida.', de:'pizarra'},
      {t:'¿Hay en bodega? ¿Alcanza el material?', a:'Bodega', d:'Se revisa con la ficha: cuánta tela, avíos y DTF lleva.', auto:'Calcula el material de toda la orden y lo compara con la bodega.', de:'pizarra', pregunta:'material'},
      {t:'Pedir precio del material que falta', a:'Bodega', d:'Se cotiza con el proveedor y se anota cuánto tarda en llegar.', auto:'Suma los días de entrega del proveedor a la fecha.', de:'propuesta', si:v=>!v.material, motivo:'Se agrega porque no alcanza el material.'},
      {t:'¿Hay equipo y capacidad?', a:'Taller', d:'¿Cuántas personas y cuántos días? ¿Choca con otra producción?', auto:'Calcula las horas con la ficha y las compara con las OP que ya están.', de:'pizarra', pregunta:'capacidad'},
      {t:'Proponer otra fecha o apoyo extra', a:'Coordinación', d:'Mover la fecha con el cliente, o traer apoyo sin subir la planilla fija.', auto:'Muestra la primera fecha posible.', de:'propuesta', si:v=>!v.capacidad, motivo:'Se agrega porque no hay capacidad para la fecha.'},
      {t:'Cotización', a:'Ventas', d:'Se manda al cliente con fecha de entrega y condiciones (50 % de anticipo).', auto:'Precio desde la ficha: material + mano de obra + margen.', de:'pizarra', pregunta:'acepta'},
      {t:'Se cierra: el cliente no acepta', a:'Ventas', d:'Se anota por qué (precio, fecha, otro) para aprender.', auto:'Lo guarda en el historial del cliente.', de:'propuesta', si:v=>!v.acepta, motivo:'Se agrega porque el cliente no aceptó.', fin:true},
      {t:'OM · orden de muestra', a:'Taller', d:'Se hace una muestra y el cliente la aprueba.', auto:'Arma la OM con la ficha y le avisa al taller.', de:'pizarra', si:v=>v.acepta&&!v.repite, salta:'Se salta: el cliente ya conoce el producto.'},
      {t:'Compra + 50 % de anticipo', a:'Finanzas', d:'Se cobra el anticipo y se compra lo que falta.', auto:'La OP queda bloqueada hasta que entra el anticipo.', de:'pizarra', si:v=>v.acepta, compra:v=>!v.material},
      {t:'OP · orden de producción', a:'Taller', d:'Corte, costura, serigrafía o DTF, control de calidad.', auto:'Saca el material de bodega y lleva el avance por etapa.', de:'pizarra', si:v=>v.acepta},
      {t:'Entrega con firma', a:'Bodega', d:'Contar, revisar, fotos y firma de quien recibe.', auto:'Crea la constancia y marca el pedido como entregado.', de:'sistema', si:v=>v.acepta},
      {t:'Cobro del 50 % restante', a:'Finanzas', d:'Factura y cobro final.', auto:'Manda los recordatorios de pago.', de:'sistema', si:v=>v.acepta}
    ]},
  retail:{ ic:'🛍️', t:'Retail', d:'Lo que producimos para vender en nuestra tienda y en Shopify.', ej:'Ej. reponer mamaTote o sacar una colección',
    vars:[
      ['nuevo','¿Es un diseño nuevo?', false],
      ['material','¿Hay en bodega y alcanza el material?', true],
      ['capacidad','¿Hay equipo y capacidad?', true]],
    pasos:[
      {t:'Revisar bodega', a:'Bodega', d:'Qué hay, qué se está vendiendo y qué se acabó.', auto:'Sugiere qué reponer según ventas de la tienda y Shopify.', de:'pizarra'},
      {t:'Presupuesto', a:'Finanzas', d:'Cuánto se puede invertir este mes sin bajar del mínimo de caja.', auto:'Muestra la caja proyectada a 90 días.', de:'pizarra'},
      {t:'Comprar material', a:'Finanzas', d:'Solo lo que falta para esta producción.', auto:'Arma la lista con las fichas.', de:'propuesta', si:v=>!v.material, motivo:'Se agrega porque no alcanza el material.'},
      {t:'Diseño', a:'Diseño', d:'Producto nuevo: ficha técnica, piezas, arte y fotos de referencia.', auto:'Crea la ficha técnica en borrador.', de:'pizarra', si:v=>v.nuevo, salta:'Se salta: es reposición, ya existe la ficha.'},
      {t:'¿Hay equipo y capacidad?', a:'Taller', d:'Retail entra cuando no choca con pedidos B2B.', auto:'Busca huecos entre las OP de clientes.', de:'pizarra', pregunta:'capacidad'},
      {t:'Esperar un hueco en el taller', a:'Coordinación', d:'Los pedidos B2B van primero.', auto:'Avisa cuando se libera capacidad.', de:'propuesta', si:v=>!v.capacidad, motivo:'Se agrega porque el taller está lleno.'},
      {t:'OM · orden de muestra', a:'Taller', d:'Primera pieza para revisar medidas, acabados y foto.', auto:'Arma la OM con la ficha.', de:'pizarra', si:v=>v.nuevo, salta:'Se salta: es reposición.'},
      {t:'OP · orden de producción', a:'Taller', d:'Producción de la cantidad acordada.', auto:'Saca el material de bodega y lleva el avance.', de:'pizarra'},
      {t:'A la tienda y a Shopify', a:'Bodega', d:'Etiquetas con código, precio y a la estantería.', auto:'Suma las existencias en B-6 y en Shopify.', de:'sistema'}
    ]},
  consigna:{ ic:'🤝', t:'Consignación', d:'Dejamos piezas en tiendas aliadas; pagan solo lo que venden.', ej:'Ej. 22 piezas en una tienda de Antigua', propuesta:true,
    vars:[
      ['stock','¿Hay piezas en bodega para mandar?', true],
      ['vendio','¿La tienda vendió algo en este corte?', true],
      ['sobra','¿Quedaron piezas sin vender al final del acuerdo?', false]],
    pasos:[
      {t:'Acuerdo con la tienda', a:'Ventas', d:'Comisión, cada cuánto se hace el corte, plazo y qué pasa con lo que no se vende.', auto:'Guarda el acuerdo y pone los cortes en el calendario.', de:'propuesta'},
      {t:'Revisar bodega', a:'Bodega', d:'¿Hay piezas para mandar?', auto:'Revisa B-6.', de:'propuesta', pregunta:'stock'},
      {t:'Producir lo que falta', a:'Taller', d:'OP corta para completar el pedido de la tienda.', auto:'Crea la OP con lo que falta.', de:'propuesta', si:v=>!v.stock, motivo:'Se agrega porque no hay piezas en bodega.'},
      {t:'Entregar con constancia', a:'Bodega', d:'Se cuenta, se fotografía y la tienda firma. Las piezas siguen siendo nuestras.', auto:'Pasa las piezas a "en consignación" con el nombre de la tienda.', de:'propuesta'},
      {t:'Corte: la tienda reporta lo vendido', a:'Ventas', d:'Cada corte, la tienda dice cuánto vendió.', auto:'Le manda el recordatorio a la tienda el día del corte.', de:'propuesta', pregunta:'vendio'},
      {t:'Facturar y cobrar lo vendido', a:'Finanzas', d:'Factura por lo vendido menos la comisión.', auto:'Calcula el monto y manda recordatorios.', de:'propuesta', si:v=>v.vendio, salta:'Se salta: no hubo ventas en este corte.'},
      {t:'Reponer piezas', a:'Bodega', d:'Mandar lo que se vendió para que la tienda no se quede vacía.', auto:'Sugiere qué reponer según lo vendido.', de:'propuesta', si:v=>v.vendio, salta:'Se salta: no se vendió nada.'},
      {t:'Recoger lo que no se vendió', a:'Bodega', d:'Al terminar el acuerdo, se cuenta y se firma el regreso.', auto:'Regresa las piezas a B-6 con constancia.', de:'propuesta', si:v=>v.sobra, motivo:'Se agrega porque quedaron piezas sin vender.'}
    ]}
};

let cvars = {}, cArea = 'Todas';
function varsDe(k){ if(!cvars[k]) cvars[k]=Object.fromEntries(CANALES[k].vars.map(([id,,def])=>[id,def])); return cvars[k]; }
function setVar(k,id,val){ varsDe(k)[id]=val; render(); }

function caminoDe(k){ const ch=CANALES[k], v=varsDe(k); const out=[]; let cerrado=false;
  ch.pasos.forEach(p=>{ const activo = cerrado ? false : (p.si ? p.si(v) : true);
    if(activo) out.push({...p, estado:'activo'}); else if(p.salta && !cerrado) out.push({...p, estado:'salta'});
    if(activo && p.fin) cerrado=true; });
  return out; }

function vCanales(){
  return `<div class="hub"><h1 class="hub-h">¿Qué tipo de pedido es?</h1><p class="hub-sub">Cada tipo de pedido sigue su propio camino. Escoge uno para verlo paso a paso.</p>
  <div class="cn-tiles">${Object.entries(CANALES).map(([k,c])=>`<button class="cn-tile" onclick="go('flujo/${k}')"><em>${c.ic}</em><b>${c.t}</b><span>${c.d}</span><small>${c.ej}</small>${c.propuesta?'<i class="cn-prop">Propuesta · por confirmar</i>':''}<u>Ver el camino →</u></button>`).join('')}</div>
  <p class="hub-todo no-print"><a onclick="go('flujo/diagrama')">Ver el diagrama completo de todas las áreas (para quien ya conoce el sistema)</a></p></div>`; }

function vCanal(k){ const ch=CANALES[k], v=varsDe(k), cam=caminoDe(k);
  const act=cam.filter(p=>p.estado==='activo'); const nAuto=act.filter(p=>p.auto).length; const nPreg=act.filter(p=>p.pregunta).length;
  const areas=['Todas',...new Set(ch.pasos.map(p=>p.a))];
  let n=0;
  const paso=p=>{ const A=AREAS_C[p.a]; const mio = cArea==='Todas' || cArea===p.a;
    if(p.estado==='salta') return `<li class="cn-paso salta"><span class="cn-num">–</span><div class="cn-card"><div class="cn-top"><b>${p.t}</b></div><div class="cn-mot">${p.salta}</div></div></li>`;
    n++;
    return `<li class="cn-paso ${mio?'':'atenuado'} ${p.motivo?'extra':''}"><span class="cn-num" style="background:${A.c}">${n}</span><div class="cn-card">
      <div class="cn-top"><span class="cn-area" style="color:${A.c};background:${A.bg}">${p.a}</span>${p.de==='propuesta'?'<span class="cn-tag">propuesta</span>':p.de==='sistema'?'<span class="cn-tag ok">ya en el sistema</span>':''}</div>
      <b class="cn-t">${p.t}</b><p>${p.d}</p>
      ${p.auto?`<div class="cn-auto"><span>⚙</span>${p.auto}</div>`:''}
      ${p.compra&&p.compra(v)?`<div class="cn-mot">Incluye comprar el material que falta.</div>`:''}
      ${p.motivo?`<div class="cn-mot nuevo">${p.motivo}</div>`:''}
      ${p.pregunta?`<div class="cn-preg">Aquí se decide: <b>${ch.vars.find(x=>x[0]===p.pregunta)[1]}</b> ${v[p.pregunta]?'<span class="tag ok">Sí</span>':'<span class="tag warn">No</span>'}</div>`:''}
    </div></li>`; };
  return pantalla([['Flujos','flujo'],[ch.t,'']], `${ch.ic} ${ch.t}`, ch.d+(ch.propuesta?' <b>Este camino es una propuesta: no estaba en la pizarra, hay que confirmarlo.</b>':''),
  `<section class="cn-vars"><h3>Cambia las respuestas y mira cómo cambia el camino</h3>
    ${ch.vars.map(([id,txt])=>`<div class="cn-var"><span>${txt}</span><div class="cn-sn" role="group" aria-label="${txt}"><button class="${v[id]?'on':''}" onclick="setVar('${k}','${id}',true)">Sí</button><button class="${!v[id]?'on no':''}" onclick="setVar('${k}','${id}',false)">No</button></div></div>`).join('')}
  </section>
  <div class="cn-resumen"><b>${act.length} pasos</b><span>⚙ ${nAuto} con ayuda del sistema</span><span>${nPreg} preguntas sí / no</span></div>
  <div class="cn-filtro no-print"><span>Ver lo que le toca a:</span>${areas.map(a=>`<button class="chip ${cArea===a?'on':''}" onclick="cArea='${a}';render()">${a}</button>`).join('')}</div>
  <ol class="cn-camino">${cam.map(paso).join('')}</ol>
  <div class="cn-otros no-print"><span>Otros caminos:</span>${Object.entries(CANALES).filter(([x])=>x!==k).map(([x,c])=>`<button class="btn" onclick="go('flujo/${x}')">${c.ic} ${c.t}</button>`).join('')}</div>`); }

const _flujoDiag = V.flujo;
V.flujo = (arg) => { if(arg==='diagrama') return migas([['Flujos','flujo'],['Diagrama completo','']]) + _flujoDiag(); if(CANALES[arg]) return vCanal(arg); return vCanales(); };
const _navF = NAV.find(n=>n[0]==='flujo'); if(_navF) _navF[1]='Flujos';

/* Para Adrián */
const _adr5 = V.adrian;
V.adrian = () => _adr5().replace('<h2>9 · Prioridad', `<h2>9 · Flujos por canal</h2>
<p class="sub">El diagrama de carriles no lo entendía nadie. Ahora el flujo empieza por el tipo de pedido y se arma según las respuestas.</p>
<div class="grid2"><div class="card"><h3>Cómo se piensa</h3><ul class="lista"><li><b>Canal primero:</b> B2B, Retail, Consignación (y los que vengan: Shopify, tienda física, aliadas). Cada uno tiene su propio camino.</li><li><b>Variables:</b> preguntas sí / no (¿alcanza el material?, ¿hay capacidad?, ¿diseño nuevo?, ¿el cliente acepta?). Cada respuesta agrega, salta o cierra pasos.</li><li><b>Por perfil:</b> cada paso tiene un área dueña; cada persona ve solo lo que le toca (en su "Tu día").</li><li><b>Siempre visible por qué:</b> "Se agrega porque…" / "Se salta porque…".</li></ul></div>
<div class="card"><h3>Para construir</h3><ul class="lista"><li>Un flujo = lista de pasos guardada como <b>datos</b>, no como código: <code>{canal, orden, título, área, qué hace el sistema, condición}</code>.</li><li>La condición es una regla simple sobre las variables del pedido (<code>material = no</code> → agrega "Pedir precio del material").</li><li>Las variables se llenan solas cuando se puede (bodega dice si alcanza; el taller dice si hay capacidad) y solo se pregunta lo que el sistema no sabe.</li><li>Que Coordinación pueda <b>editar los pasos</b> desde una pantalla, sin programar, mientras se terminan de definir los perfiles.</li></ul></div></div>
<h2>10 · Prioridad`);

render();
