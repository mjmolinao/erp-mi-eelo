/* Flujo con conectores lógicos: el proceso real de mi eelo, paso a paso, con lo automático y las decisiones sí/no. */

/* ---------- datos extra ---------- */
function extra(s){
  s.decisiones = s.decisiones || [
    {id:'D1', rol:'majo', tipo:'cotizacion', t:'Aprobar precio de Q26-032', det:'250 × Coco Bag Natural para Viajes Ejemplo Inc. · precio sugerido desde la ficha', ref:'Q26-032', monto:null, estado:'pendiente'},
    {id:'D2', rol:'taller', tipo:'capacidad', t:'¿Aceptamos OP26-044?', det:'40 Gabachas Coco · 15 h de trabajo · entrega 15 dic · 2 personas por 2 días', ref:'OP26-044', monto:null, estado:'pendiente'},
    {id:'D3', rol:'finanzas', tipo:'compra', t:'Compra de DTF para OP26-044', det:'1 m de DTF al Proveedor DTF B', ref:'OP26-044', monto:85, estado:'pendiente'},
    {id:'D4', rol:'finanzas', tipo:'caja', t:'Reponer caja chica', det:'Quedan Q 745 de Q 1,000 · emergencias de la semana', ref:'caja', monto:1000-745, estado:'pendiente'},
    {id:'D5', rol:'finanzas', tipo:'pago', t:'Pagar al Proveedor de telas A', det:'Manta Z37 120 yd · vence 30 nov', ref:'PP-01', monto:1140, estado:'pendiente'},
    {id:'D6', rol:'bodega', tipo:'ajuste', t:'Diferencia en Lona cruda beige', det:'Sistema dice 42 yd · conteo físico 38 yd', ref:'M01', monto:-4, estado:'pendiente'},
    {id:'D7', rol:'majo', tipo:'factura', t:'Pedir factura de PD-0612 (pago contra entrega)', det:'OP26-042 va al 90 % · cliente de EE. UU.: paga el total al recibir (Q 22,800, 15 días)', ref:'PD-0612', monto:22800, estado:'pendiente'}
  ];
  s.porPagar = s.porPagar || [
    {id:'PP-01', prov:'P1', concepto:'Manta Z37 120 yd', monto:1140, vence:'2026-11-30', estado:'Por pagar'},
    {id:'PP-02', prov:'P2', concepto:'DTF mi eelo frente 12 m', monto:1020, vence:'2026-11-20', estado:'Pagado'},
    {id:'PP-03', prov:'P4', concepto:'Tintas y emulsión', monto:780, vence:'2026-12-05', estado:'Por pagar'},
    {id:'PP-04', prov:'P3', concepto:'Zippers y webbing', monto:560, vence:'2026-11-22', estado:'Vencido'}
  ];
  s.cajaLimite = s.cajaLimite || 1000;
  s.fichas.forEach(f => { if(!f.piezas) f.piezas = PIEZAS0[f.id] || [['Cuerpo', f.medidas.ancho+2, f.medidas.alto+2, 2]]; if(!f.tela) f.tela = (f.materiales.find(([m])=>M0(s,m).cat==='Tela')||[])[0]; });
  return s;
}
const PIEZAS0 = {
  F01:[['Frente y espalda',40,44,2],['Base',40,12,1]], F02:[['Frente y espalda',38,42,2]], F03:[['Frente y espalda',40,42,2],['Base',40,10,1]],
  F04:[['Cuerpo',42,30,2],['Fuelles',18,30,2],['Base',42,18,1],['Funda de maleta',30,12,1]], F05:[['Cuerpo',24,34,1]], F06:[['Cuerpo',27,64,1]], F07:[['Cuerpo',72,87,1],['Bolsas',18,18,2]]
};
function M0(s,id){ return s.materiales.find(m=>m.id===id) || {}; }
const _SEEDx = SEED; SEED = function(){ return extra(_SEEDx()); };
extra(S); save();

/* ---------- navegación ---------- */
NAV.splice(NAV.findIndex(n=>n[0]==='mapa'),1);
NAV.unshift(['flujo','Flujo']);
NAV.splice(2,0,['bandeja','Por decidir']);
I.flujo = '<circle cx="5" cy="12" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="M7 11l10-4M7 13l10 4"/>';
I.bandeja = '<path d="M4 13l3-8h10l3 8v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/>';
const misDec = () => S.decisiones.filter(d=>d.estado==='pendiente' && (rol==='admin' || d.rol===rol || (rol==='majo'&&d.rol==='majo')));
const _render = render;
render = function(){ _render(); $('#app').classList.toggle('ancho', (location.hash||'#flujo').startsWith('#flujo')); const n=misDec().length; const a=document.querySelector('nav.mods a[href="#bandeja"]'); if(a && n) a.insertAdjacentHTML('beforeend',`<em class="badge">${n}</em>`); };

/* ---------- el mapa del flujo ---------- */
const LANES = ['Cliente','Ventas','Diseño','Taller','Bodega','Finanzas'];
const NODES = [
  {id:'consulta', c:0, l:0, t:'Llega la consulta', s:'chat · correo · WhatsApp', k:'ini'},
  {id:'lee', c:1, l:1, t:'El asistente la lee', s:'producto · cantidad · fecha', k:'auto'},
  {id:'stock', c:2, l:4, t:'¿Hay en bodega?', s:'revisa solo', k:'dauto'},
  {id:'cotiza', c:3, l:1, t:'Cotización', s:'precio desde la ficha', k:'auto'},
  {id:'acepta', c:4, l:0, t:'¿Acepta y paga 50 %?', s:'anticipo', k:'dec'},
  {id:'arte', c:5, l:2, t:'Arte DTF o serigrafía', s:'vectorizar · metros', k:'tarea'},
  {id:'op', c:6, l:1, t:'OP se arma sola', s:'+ aviso al equipo', k:'auto'},
  {id:'capacidad', c:7, l:3, t:'¿El equipo acepta?', s:'personas y horas', k:'dec'},
  {id:'material', c:8, l:4, t:'¿Alcanza el material?', s:'ficha × cantidad', k:'dauto'},
  {id:'compra', c:9, l:5, t:'¿Se aprueba la compra?', s:'caja chica o banco', k:'dec'},
  {id:'ingreso', c:10, l:4, t:'Ingreso con código', s:'se escanea', k:'tarea'},
  {id:'produccion', c:11, l:3, t:'Producción', s:'corte → impresión → costura', k:'tarea'},
  {id:'factura', c:12, l:5, t:'Factura del 50 % final', s:'aviso al 90 %', k:'auto'},
  {id:'entrega', c:13, l:0, t:'Despacho y cobro', s:'+ encuesta', k:'fin'}
];
const EDGES = [
  ['consulta','lee'],['lee','stock'],['stock','cotiza','no hay'],['stock','entrega','sí hay → se vende de stock','alt'],['cotiza','acepta'],['acepta','arte','sí'],['acepta','cotiza','no → ajustar','back'],
  ['arte','op'],['op','capacidad'],['capacidad','material','sí'],['capacidad','op','no → otra fecha','back'],['material','produccion','sí alcanza','alt2'],['material','compra','falta'],
  ['compra','ingreso','sí'],['ingreso','produccion'],['produccion','factura','al 90 %'],['factura','entrega']
];
const INFO = {
  consulta:{que:'Un cliente escribe por chat, correo o WhatsApp buscando productos.', auto:['Todo mensaje queda en la ficha del cliente (o se crea el cliente con su código).'], decide:null, datos:['Clientes'], ir:'clientes'},
  lee:{que:'El asistente entiende qué piden: producto, cantidad, personalización y fecha.', auto:['Busca el artículo en las fichas técnicas.','Reconoce si el cliente es nuevo o de siempre y qué pidió antes.','Revisa bodega y producto terminado al instante.'], decide:null, datos:['Fichas técnicas','Clientes','Bodega'], ir:'fichas'},
  stock:{que:'Si ya hay producto terminado, se vende de stock. Si no, se cotiza una producción.', auto:['Compara lo pedido con la existencia real (tienda + Shopify).'], decide:null, datos:['Bodega · producto terminado'], ir:'bodega'},
  cotiza:{que:'Se arma la cotización con precios reales en lugar de adivinar.', auto:['Costo = materiales + mano de obra (tiempos de la ficha) + diseño.','Muestra el precio que este cliente pagó antes.','Genera el PDF con el formato de mi eelo.'], decide:'Ventas aprueba el precio antes de enviarla.', datos:['Fichas técnicas','Costos','Historial del cliente'], ir:'cotizador'},
  acepta:{que:'El cliente acepta y paga el 50 % de anticipo.', auto:['Cuando el depósito aparece en el banco, el sistema pregunta: “¿Confirmas este pago de Hotel Ejemplo?”'], decide:'Finanzas confirma el depósito (sí / no).', datos:['Pedidos','Banco'], ir:'ventas'},
  arte:{que:'Diseño decide la técnica y prepara el arte.', auto:['DTF: calcula cuántas piezas caben en el metro (60 cm) y cuántos metros pedir.','Serigrafía: tamaño del positivo (carta / A4) y color codificado con su receta.','Recuerda: todo vectorizado.'], decide:null, datos:['Serigrafía · DTF','Archivos del cliente en Drive'], ir:'serigrafia'},
  op:{que:'La OP se llena sola: nadie vuelve a escribir medidas ni materiales.', auto:['Toma ficha × cantidad: piezas, tela, avíos, DTF, tiempos.','Pone imagen e instrucciones.','Avisa al equipo (correo/WhatsApp en borrador).'], decide:null, datos:['Ficha técnica','Pedido'], ir:'ops'},
  capacidad:{que:'El equipo dice si puede con la producción en el tiempo pedido.', auto:['Calcula horas necesarias con los tiempos estándar.','Mira en taller-nfc cuántas personas vienen y a qué tarifa.','Propone cuántas personas y días, sin inflar la planilla.'], decide:'Taller acepta la producción o propone otra fecha.', datos:['taller-nfc','Fichas técnicas'], ir:'ops'},
  material:{que:'Taller pide materiales; bodega ve si alcanza.', auto:['Lista de materiales calculada sola.','Si falta algo, arma la solicitud de compra con el proveedor de siempre.'], decide:null, datos:['Bodega','Proveedores'], ir:'bodega'},
  compra:{que:'Se decide si se compra y con qué dinero.', auto:['Muestra cuánto hay en caja chica y en banco, y qué pagos vienen.','Si no alcanza la caja chica, pide reposición en el mismo paso.'], decide:'Finanzas aprueba (sí / no) y elige caja chica o transferencia.', datos:['Finanzas','Cartera de proveedores'], ir:'finanzas'},
  ingreso:{que:'Lo que llega se escanea y entra a bodega con su código.', auto:['El código de barras suma a la existencia correcta.','Avisa a Taller que ya está el material.'], decide:null, datos:['Bodega'], ir:'bodega'},
  produccion:{que:'Corte → serigrafía/DTF → costura → calidad → empaque.', auto:['Las entregas por pieza de taller-nfc mueven el avance solas.','Se cuentan piezas buenas y rechazadas, DTF usado y sobrante.','Ventas ve el avance sin preguntar.'], decide:null, datos:['taller-nfc','OP'], ir:'ops'},
  factura:{que:'Al 90 % se pide la factura del saldo.', auto:['Avisa a quien factura en FEL con los datos listos.','Cuando el PDF cae en Drive, se engancha al pedido.'], decide:'Ventas confirma que se envíe al cliente.', datos:['Ventas','Drive · facturas'], ir:'ventas'},
  entrega:{que:'Se despacha, se cobra el 50 % final y se pide opinión.', auto:['Guía y aviso al cliente.','Encuesta de satisfacción al entregar.','El cliente sube de categoría si corresponde.'], decide:null, datos:['Despacho','Clientes'], ir:'bodega'}
};
function conteoNodo(id){
  const op=S.ops.filter(o=>!o.cerrada);
  return ({
    cotiza:S.cotizaciones.filter(c=>c.estado!=='Aprobada').length,
    acepta:S.pedidos.filter(p=>p.pago==='Pendiente').length,
    capacidad:S.decisiones.filter(d=>d.tipo==='capacidad'&&d.estado==='pendiente').length,
    material:op.filter(o=>!o.despachado).length,
    compra:S.decisiones.filter(d=>(d.tipo==='compra'||d.tipo==='caja')&&d.estado==='pendiente').length,
    produccion:op.filter(o=>o.despachado&&avanceOP(o)<1).length,
    factura:S.decisiones.filter(d=>d.tipo==='factura'&&d.estado==='pendiente').length,
    entrega:S.pedidos.filter(p=>p.envio&&p.envio.status==='Por despachar').length
  })[id]||0;
}
const NX = c => 160 + c*140, NY = l => 30 + l*84 + 42, NW=128, NH=60;
function grafo(activo, hecho){
  const N = id => NODES.find(n=>n.id===id);
  let s = `<svg class="grafo" viewBox="0 0 ${NX(13)+90} ${30+LANES.length*84+20}" font-family="Figtree,Arial">
  <defs><marker id="fl" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="#9aa9b3"/></marker><marker id="flg" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="#E89777"/></marker></defs>`;
  LANES.forEach((t,i)=>{ s+=`<rect x="0" y="${30+i*84}" width="${NX(13)+90}" height="84" fill="${i%2?'#fbfaf9':'#fff'}"/><text x="12" y="${30+i*84+46}" font-size="11.5" font-weight="600" fill="#7a7672">${t}</text>`; });
  s += `<line x1="104" y1="30" x2="104" y2="${30+LANES.length*84}" stroke="#eee"/>`;
  EDGES.forEach(([a,b,lbl,k])=>{ const A=N(a),B=N(b); let x1=NX(A.c)+NW/2, y1=NY(A.l), x2=NX(B.c)-NW/2, y2=NY(B.l); let d, lx, ly;
    if(k==='back'){ x1=NX(A.c); y1=NY(A.l)+NH/2; x2=NX(B.c); y2=NY(B.l)+NH/2; const yy=Math.max(y1,y2)+30; d=`M${x1} ${y1} C${x1} ${yy} ${x2} ${yy} ${x2} ${y2}`; lx=(x1+x2)/2; ly=yy-4; }
    else if(k==='alt'){ x1=NX(A.c); y1=NY(A.l)+NH/2; x2=NX(B.c); y2=NY(B.l)+NH/2; const yy=30+LANES.length*84-8; d=`M${x1} ${y1} L${x1} ${yy} L${x2+20} ${yy} L${x2+20} ${y2+6}`; lx=NX(6); ly=yy-5; }
    else if(k==='alt2'){ x1=NX(A.c); y1=NY(A.l)+NH/2; x2=NX(B.c); y2=NY(B.l)+NH/2; const yy=NY(4)+50; d=`M${x1} ${y1} C${x1} ${yy+20} ${x2} ${yy+20} ${x2} ${y2}`; lx=(x1+x2)/2; ly=yy+8; }
    else { const mx=(x1+x2)/2; d=`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`; lx=mx; ly=(y1+y2)/2-6; }
    const on = hecho && hecho.includes(a) && (hecho.includes(b)||b===activo);
    s+=`<path d="${d}" fill="none" stroke="${on?'#E89777':'#c4ced5'}" stroke-width="${on?2.4:1.4}" ${k==='back'||k==='alt'||k==='alt2'?'stroke-dasharray="5 4"':''} marker-end="url(#${on?'flg':'fl'})"/>`;
    if(lbl) s+=`<text x="${lx}" y="${ly}" font-size="10" text-anchor="middle" fill="#8a8580" paint-order="stroke" stroke="#fff" stroke-width="4">${lbl}</text>`; });
  NODES.forEach(n=>{ const x=NX(n.c)-NW/2, y=NY(n.l)-NH/2; const isA=n.id===activo, isH=hecho&&hecho.includes(n.id); const dec=n.k==='dec'||n.k==='dauto';
    const fill = isA?'#385568':isH?'#f1f6f3':n.k==='auto'||n.k==='dauto'?'#f5f8fa':'#fff';
    const stroke = isA?'#385568':dec?'#E89777':n.k==='auto'||n.k==='dauto'?'#9fb3c0':'#d0d0d0';
    s+=`<g class="nodo" data-n="${n.id}" style="cursor:pointer">`;
    s+= dec ? `<rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="${NH/2}" fill="${fill}" stroke="${stroke}" stroke-width="${isA?2:1.4}"/>` : `<rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isA?2:1.2}"/>`;
    s+=`<text x="${NX(n.c)}" y="${NY(n.l)-4}" font-size="12" font-weight="600" text-anchor="middle" fill="${isA?'#fff':'#333'}">${n.t}</text><text x="${NX(n.c)}" y="${NY(n.l)+12}" font-size="9.5" text-anchor="middle" fill="${isA?'#dfe7ec':'#8a8580'}">${n.s}</text>`;
    if(n.k==='auto'||n.k==='dauto') s+=`<text x="${x+NW-8}" y="${y+12}" font-size="10" text-anchor="end" fill="${isA?'#fff':'#5f7a8b'}">⚙</text>`;
    if(n.k==='dec') s+=`<text x="${x+NW-10}" y="${y+13}" font-size="9" text-anchor="end" fill="${isA?'#fff':'#c0683f'}">sí/no</text>`;
    const c=!hecho&&conteoNodo(n.id); if(c) s+=`<circle cx="${x+4}" cy="${y+4}" r="9" fill="#E89777"/><text x="${x+4}" y="${y+7.5}" font-size="10" text-anchor="middle" fill="#fff" font-weight="700">${c}</text>`;
    if(isH && !isA) s+=`<text x="${x+8}" y="${y+13}" font-size="11" fill="#3f7d5c">✓</text>`;
    s+='</g>'; });
  return s+'</svg>';
}
let nodoSel='cotiza';
function panelNodo(id){ const n=NODES.find(x=>x.id===id), i=INFO[id]; const c=conteoNodo(id);
  return `<div class="eti">${LANES[n.l]}</div><h3 style="font-size:18px;margin:4px 0 6px">${n.t}</h3><p style="margin:0 0 10px">${i.que}</p>
  <div class="eti" style="margin-top:10px">Lo hace el sistema solo</div><ul class="lista">${i.auto.map(a=>`<li>⚙ ${a}</li>`).join('')}</ul>
  ${i.decide?`<div class="eti" style="margin-top:10px">Lo decide una persona</div><p class="decide">${i.decide}</p>`:''}
  <div class="eti" style="margin-top:10px">Se conecta con</div><div class="row" style="gap:6px;margin-top:4px">${i.datos.map(d=>`<span class="tag az">${d}</span>`).join('')}</div>
  <div class="row" style="margin-top:14px">${c?`<span class="tag gi">${c} en este paso ahora</span>`:''}<span class="sp"></span><a class="btn sm" href="#${i.ir}">Abrir pantalla →</a></div>`; }

V.flujo = () => { setTimeout(engancharGrafo);
  return head('Cómo trabaja mi eelo','El flujo de un pedido','Desde que llega la consulta hasta el cobro final. ⚙ = lo hace el sistema solo · <span style="color:#c0683f">sí/no</span> = lo decide una persona.', `<button class="btn" onclick="go('bandeja')">Por decidir · ${misDec().length}</button><button class="btn pri" onclick="simIniciar()">▶ Probar con un pedido</button>`) +
  `<div class="flujo-w"><div class="grafo-w" id="grafoW">${grafo()}</div><aside class="card panel" id="panelN">${panelNodo(nodoSel)}</aside></div>
  <div class="grid3" style="margin-top:16px">
    <div class="card"><h3>Lo que hoy cuesta</h3><ul class="lista mut"><li>Revisar bodega tarda y los números no cuadran</li><li>Precios adivinados, sin catálogo escrito</li><li>OP y OM a mano, muy cansado</li><li>Caja chica nunca alcanza en emergencias</li><li>Nadie avisa cuando algo se acaba</li></ul></div>
    <div class="card"><h3>Cómo lo resuelve el flujo</h3><ul class="lista"><li>⚙ Stock y precio salen solos de la ficha</li><li>⚙ La OP se arma con ficha × cantidad</li><li>⚙ Alertas de mínimo y diferencias de conteo</li><li>⚙ Pagos y caja chica con aprobación en un clic</li><li>⚙ Avance del taller desde taller-nfc</li></ul></div>
    <div class="card"><h3>Las personas solo deciden</h3><ul class="lista"><li><b>Ventas</b> · precio y factura final</li><li><b>Taller</b> · si el equipo acepta la producción</li><li><b>Finanzas</b> · depósitos, compras y caja chica</li><li><b>Bodega</b> · diferencias de conteo</li></ul><a class="btn sm" href="#bandeja" style="margin-top:8px">Ver lo pendiente →</a></div>
  </div>`;
};
function engancharGrafo(){ document.querySelectorAll('#grafoW .nodo').forEach(g=>g.onclick=()=>{ if(sim) return; nodoSel=g.dataset.n; $('#grafoW').innerHTML=grafo(nodoSel); $('#panelN').innerHTML=panelNodo(nodoSel); engancharGrafo(); }); }

/* ---------- simulación de un pedido ---------- */
let sim=null;
function capacidad(f, qty, entrega, desde){ const horas=minutos(f)*qty/60; let d=new Date(desde||HOY), fin=new Date(entrega), hab=0; while(d<fin){ d.setDate(d.getDate()+1); const w=d.getDay(); if(w>0&&w<6) hab++; } hab=Math.max(1,hab-2); const hpd=6; const disp=8; const nec=Math.ceil(horas/(hab*hpd)); const dias=Math.ceil(horas/(Math.min(nec,disp)*hpd)); return {horas, hab, disp, nec, dias, costo:horas*TARIFA_HORA, ok:nec<=disp}; }
const SIM_PASOS = () => { const f=F('F06'), qty=300, cu=costoU(f), pu=Math.round(cu/(1-.62)*100)/100, tot=pu*qty; const cap=capacidad(f,qty,'2026-12-18');
  const req=f.materiales.map(([m,q])=>({m:M(m),tot:q*qty*1.05})); const falta=req.filter(r=>r.tot>r.m.stock);
  const dtfPorM=Math.floor(58/9)*Math.floor(100/9), dtfM=Math.ceil(qty*1.05/dtfPorM*10)/10;
  return [
  {n:'consulta', txt:`<div class="chat"><b>WhatsApp · Hotel Ejemplo</b><br>“Hola, necesitamos 300 bolsitas de manta como las de septiembre, con el logo nuevo, para el 18 de diciembre. ¿Precio?”</div>`},
  {n:'lee', txt:`⚙ Entendí: <b>300 × Bolsa de empaque 25×30</b> (ficha F06) · logo nuevo → DTF 8×8 · entrega <b>18 dic</b>.<br>⚙ Cliente <b>B2B-GT-0001 · Fiel</b> · último pedido igual: 500 piezas a Q 21.00 (sep).`},
  {n:'stock', txt:`⚙ Producto terminado: <b>0</b> en bodega → hay que producir.`},
  {n:'cotiza', txt:`⚙ Costo por pieza <b>${Q(cu)}</b> (materiales ${Q(costoMat(f))} + mano de obra ${Q(costoMO(f))}).<br>⚙ Precio sugerido <b>${Q(pu)}</b> · total <b>${Q0(tot)}</b> + envío.<br>⚙ PDF listo con el formato de mi eelo.`, q:'¿Ventas aprueba el precio y se envía?', si:'Cotización Q26-033 enviada al cliente.', no:'Ventas ajusta el precio a Q 21.50 → se recalcula el margen y se envía.'},
  {n:'acepta', txt:`Cliente: “¡Perfecto, adelante!” · Banco: depósito de <b>${Q0(tot/2)}</b>.`, q:'¿Finanzas confirma el depósito del 50 %?', si:'Anticipo confirmado. Pedido PD-0614 creado.', no:'Queda en espera hasta ver el depósito; se avisa a Ventas.'},
  {n:'arte', txt:`⚙ Logo del cliente en su carpeta de Drive (vectorizado ✓).<br>⚙ DTF 8×8 cm → caben <b>${dtfPorM} por metro</b> (60 cm) → pedir <b>${num(dtfM)} m</b>.`},
  {n:'op', txt:`⚙ <b>OP26-045</b> armada sola: 300 piezas, materiales, 5 operaciones, imagen e instrucciones.<br>⚙ Aviso al equipo en borrador: “Entró OP26-045 · bolsas Hotel Ejemplo · entrega 18 dic”.`},
  {n:'capacidad', txt:`⚙ Trabajo: <b>${num(cap.horas)} h</b> · ${cap.hab} días hábiles · vienen ~${cap.disp} personas (taller-nfc).<br>⚙ Basta con <b>${cap.nec} persona${cap.nec>1?'s':''}</b> → ${cap.dias} días · planilla estimada <b>${Q0(cap.costo)}</b>.`, q:'¿Taller acepta la producción?', si:'Producción aceptada. Taller asigna 2 personas a corte y costura.', no:'Taller propone entregar el 22 dic → se le pregunta al cliente.'},
  {n:'material', txt:`⚙ Materiales para 300 + 5 %:<br>${req.map(r=>`${r.tot>r.m.stock?'✗':'✓'} ${r.m.nombre}: ${num(r.tot,1)} ${r.m.unidad} (hay ${num(r.m.stock,1)})`).join('<br>')}<br>⚙ Falta: <b>DTF del logo nuevo</b> → solicitud de compra al Proveedor DTF B.`},
  {n:'compra', txt:`⚙ Compra: ${num(dtfM)} m de DTF · <b>${Q0(dtfM*85)}</b>.<br>⚙ Caja chica: Q 745 de Q 1,000 · banco disponible.`, q:'¿Finanzas aprueba la compra?', si:'Aprobada · pago por transferencia al proveedor.', no:'Se paga con caja chica y se pide reposición automáticamente.'},
  {n:'ingreso', txt:`⚙ Llegó el DTF: se escanea <span class="code">DTF-125</span> → <b>330 piezas</b> entran a bodega.<br>⚙ Aviso a Taller: “Ya está todo para OP26-045”.`},
  {n:'produccion', txt:`⚙ Corte 300 ✓ · DTF 300 ✓ · Costura 300 ✓ · Calidad 296 buenas, 4 rechazadas.<br>⚙ El avance llegó solo desde las entregas por pieza de taller-nfc.`},
  {n:'factura', txt:`⚙ OP al 90 % → aviso a facturación: factura FEL del saldo <b>${Q0(tot/2)}</b>.<br>⚙ PDF en Drive enganchado a PD-0614 ✓`, q:'¿Ventas confirma enviar la factura al cliente?', si:'Factura enviada con el aviso de entrega.', no:'Se guarda hasta que el pedido esté empacado.'},
  {n:'entrega', txt:`⚙ Despachado con entrega propia · cliente pagó el 50 % final.<br>⚙ Encuesta enviada · Hotel Ejemplo sigue como <b>Fiel</b> · margen real de la OP: <b>${Math.round((1-cu*1.03/pu)*100)} %</b>.`}
]; };
function simIniciar(){ if(location.hash!=='#flujo'){ go('flujo'); setTimeout(simIniciar,50); return; } sim={i:0, pasos:SIM_PASOS(), hecho:[], log:[]}; simPintar(); }
function simPintar(){ const p=sim.pasos[sim.i]; $('#grafoW').innerHTML=grafo(p.n, sim.hecho);
  const el=document.querySelector(`#grafoW [data-n="${p.n}"]`); if(el){ const w=$('#grafoW'); const bb=el.getBBox(); const sc=w.querySelector('svg').getBoundingClientRect().width/ (NX(13)+90); w.scrollTo({left:Math.max(0,bb.x*sc-200),behavior:'smooth'}); }
  $('#panelN').innerHTML = `<div class="row"><div class="eti">Paso ${sim.i+1} de ${sim.pasos.length} · ${LANES[NODES.find(n=>n.id===p.n).l]}</div><span class="sp"></span><button class="btn sm" onclick="simCerrar()">Salir</button></div><h3 style="font-size:18px;margin:4px 0 8px">${NODES.find(n=>n.id===p.n).t}</h3><div class="simtxt">${p.txt}</div>
  ${p.q?`<div class="pregunta"><b>${p.q}</b><div class="row" style="margin-top:8px"><button class="btn pri" onclick="simResp(true)">Sí</button><button class="btn" onclick="simResp(false)">No</button></div></div>`:`<div class="row" style="margin-top:12px"><span class="sp"></span>${sim.i<sim.pasos.length-1?`<button class="btn pri" onclick="simSig()">Siguiente →</button>`:`<button class="btn pri" onclick="simCerrar()">Terminar</button>`}</div>`}
  ${sim.log.length?`<div class="simlog">${sim.log.slice().reverse().map(l=>`<div>${l}</div>`).join('')}</div>`:''}`; }
function simSig(){ sim.hecho.push(sim.pasos[sim.i].n); sim.i++; simPintar(); }
function simResp(si){ const p=sim.pasos[sim.i]; sim.log.push(`${si?'✓':'↺'} ${si?p.si:p.no}`); simSig(); }
function simCerrar(){ sim=null; render(); }

/* ---------- bandeja: por decidir ---------- */
const ROL_DEC = {majo:'Ventas', taller:'Taller', finanzas:'Finanzas', bodega:'Bodega'};
V.bandeja = () => { const pend=misDec(); const hechas=S.decisiones.filter(d=>d.estado!=='pendiente');
  return head('Bandeja','Por decidir', pend.length?`${pend.length} cosas esperan un sí o un no.`:'Nada pendiente para este perfil.') +
  (pend.length?`<div class="decs">${pend.map(d=>`<div class="dec"><div><span class="tag ${d.tipo==='compra'||d.tipo==='pago'||d.tipo==='caja'?'gi':d.tipo==='ajuste'?'warn':'az'}">${ROL_DEC[d.rol]}</span><h3 style="margin:8px 0 2px">${d.t}</h3><div class="mut" style="font-size:.88rem">${d.det}</div></div><div class="row">${d.monto!=null&&can('costos')&&d.tipo!=='ajuste'?`<b style="font-size:1.1rem">${Q0(d.monto)}</b>`:''}<span class="sp"></span>${d.tipo==='compra'||d.tipo==='pago'?`<select class="mini" style="width:auto" id="m_${d.id}"><option>Transferencia</option><option>Caja chica</option><option>Cheque</option></select>`:''}<button class="btn" onclick="decidir('${d.id}',false)">No</button><button class="btn pri" onclick="decidir('${d.id}',true)">Sí</button></div></div>`).join('')}</div>`:'<div class="empty">Todo al día ✓</div>') +
  (hechas.length?`<h2>Decidido</h2><table class="t">${hechas.map(d=>`<tr><td><span class="tag ${d.estado==='aprobada'?'ok':'bad'}">${d.estado==='aprobada'?'Sí':'No'}</span></td><td>${d.t}</td><td class="mut">${ROL_DEC[d.rol]} · ${d.nota||''}</td></tr>`).join('')}</table>`:'');
};
function decidir(id, si){ const d=S.decisiones.find(x=>x.id===id); const sel=document.getElementById('m_'+id); const medio=sel?sel.value:''; d.estado=si?'aprobada':'rechazada'; d.nota=medio;
  if(si){ if(d.tipo==='ajuste'){ const m=M(d.ref); m.stock+=d.monto; S.movimientos.unshift({fecha:HOY,tipo:'Ajuste de conteo',mat:m.id,qty:d.monto,ref:'Conteo físico',quien:'Bodega'}); }
    if(d.tipo==='caja'){ S.caja.unshift({fecha:HOY,concepto:'Reposición caja chica',monto:d.monto,quien:'Finanzas'}); }
    if(d.tipo==='pago'){ const pp=S.porPagar.find(p=>p.id===d.ref); if(pp) pp.estado='Pagado'; if(medio==='Caja chica') S.caja.unshift({fecha:HOY,concepto:d.t,monto:-d.monto,quien:'Finanzas'}); }
    if(d.tipo==='compra'){ S.compras.unshift({fecha:HOY,dte:'—',desc:d.det,monto:d.monto,tipo:'Materiales Taller',ref:d.ref,pago:'Pagado'}); if(medio==='Caja chica') S.caja.unshift({fecha:HOY,concepto:d.t,monto:-d.monto,quien:'Finanzas'}); }
    if(d.tipo==='cotizacion'){ const q=S.cotizaciones.find(c=>c.id===d.ref); if(q) q.estado='Enviada'; }
    if(d.tipo==='capacidad'){ const o=OPx(d.ref); if(o) o.resp='Taller · 2 personas'; }
    if(d.tipo==='factura'){ const p=S.pedidos.find(x=>x.id===d.ref); if(p) p.factura='Serie A · 1205'; }
  }
  save(); render(); toast(si?`Sí · ${d.t}${medio?' · '+medio:''}`:`No · ${d.t}`); }
function pedirDecision(rol,tipo,t,det,ref,monto){ S.decisiones.push({id:'D'+(S.decisiones.length+1)+Date.now()%1000,rol,tipo,t,det,ref,monto,estado:'pendiente'}); save(); render(); toast('Enviado a “Por decidir” de '+ROL_DEC[rol]); }

/* ---------- inicio: decisiones arriba ---------- */
const _inicio = V.inicio;
V.inicio = () => { const n=misDec().length; return (n?`<a href="#bandeja" class="aviso-dec"><b>${n} decisiones esperan tu sí o no</b><span>${misDec().slice(0,3).map(d=>d.t).join(' · ')}</span><span class="sp"></span><span class="btn sm">Revisar →</span></a>`:'') + _inicio(); };

/* ---------- ficha: piezas con medidas exactas y tendido ---------- */
const anchoCm = m => { const n=parseFloat(String(m.ancho).replace(',','.')); return isNaN(n)?150:n*2.54; };
function tendido(f, n){ const tela=M(f.tela)||S.materiales.find(m=>m.cat==='Tela'); const W=anchoCm(tela)-2; const ps=[]; f.piezas.forEach(([nm,w,h,c],pi)=>{ for(let k=0;k<c*n;k++){ let a=+w, b=+h; if(a>W && b<=W){ [a,b]=[b,a]; } ps.push({nm,w:a,h:b,pi}); } });
  ps.sort((p,q)=>q.h-p.h); let x=0,y=0,rowH=0; const out=[]; ps.forEach(p=>{ if(x+p.w>W){ x=0; y+=rowH+0.5; rowH=0; } out.push({...p,x,y}); x+=p.w+0.5; rowH=Math.max(rowH,p.h); });
  const largo=y+rowH; return {tela, W, largo, piezas:out, ydUnidad:largo/91.44/n}; }
const COLP=['#c9d6de','#f3cdb9','#d5e3d8','#e7d4e8','#f1e3b5','#d8d0c8'];
let tendN=10;
function seccionPiezas(f){ const t=tendido(f,tendN); const sc=Math.min(1.6, 640/t.W); const ac=f.materiales.find(([m])=>m===f.tela);
  return `<h2>Piezas y tendido de tela</h2><div class="grid2"><div class="card">
  <div class="row" style="margin-bottom:8px"><h3 style="margin:0">Piezas del patrón</h3><span class="sp"></span><button class="btn sm" onclick="pzAdd('${f.id}')">+ Pieza</button></div>
  <table class="t"><tr><th>Pieza</th><th class="num">Ancho cm</th><th class="num">Alto cm</th><th class="num">Por producto</th><th></th></tr>${f.piezas.map((p,i)=>`<tr><td><span class="swatch" style="background:${COLP[i%6]}"></span><input class="mini" style="width:140px" value="${esc(p[0])}" onchange="pzSet('${f.id}',${i},0,this.value)"></td>${[1,2,3].map(j=>`<td class="num"><input class="mini" type="number" step="0.5" value="${p[j]}" onchange="pzSet('${f.id}',${i},${j},+this.value)"></td>`).join('')}<td><button class="btn sm" onclick="pzDel('${f.id}',${i})">×</button></td></tr>`).join('')}</table>
  <div class="pzs">${f.piezas.map((p,i)=>{ const s=70/Math.max(p[1],p[2]); return `<div><svg width="${p[1]*s+30}" height="${p[2]*s+26}"><rect x="22" y="4" width="${p[1]*s}" height="${p[2]*s}" fill="${COLP[i%6]}" stroke="#385568"/><text x="${22+p[1]*s/2}" y="${p[2]*s+20}" font-size="10" text-anchor="middle">${p[1]} cm</text><text x="14" y="${4+p[2]*s/2}" font-size="10" text-anchor="middle" transform="rotate(-90 14 ${4+p[2]*s/2})">${p[2]}</text></svg><div class="mut" style="font-size:.75rem">${esc(p[0])} ×${p[3]}</div></div>`; }).join('')}</div></div>
  <div class="card"><div class="row"><h3 style="margin:0">Tendido</h3><span class="sp"></span><select class="mini" style="width:auto" onchange="F('${f.id}').tela=this.value;save();render()">${S.materiales.filter(m=>m.cat==='Tela').map(m=>`<option value="${m.id}" ${m.id===f.tela?'selected':''}>${m.nombre} · ${m.ancho}</option>`).join('')}</select><select class="mini" style="width:auto" onchange="tendN=+this.value;render()">${[1,10,50].map(n=>`<option ${n===tendN?'selected':''} value="${n}">${n} productos</option>`).join('')}</select></div>
  <div class="tend"><svg viewBox="0 0 ${t.largo+4} ${t.W+16}"><rect x="1" y="1" width="${t.largo}" height="${t.W}" fill="${t.tela.color}" opacity=".35" stroke="#bbb"/>${t.piezas.map(p=>`<rect x="${1+p.y}" y="${1+p.x}" width="${p.h}" height="${p.w}" fill="${COLP[p.pi%6]}" stroke="#385568" stroke-width="${Math.max(.4,t.largo/600)}"/>`).join('')}<text x="2" y="${t.W+13}" font-size="${Math.max(8,t.largo/45)}" fill="#7a7672">← ${num(t.largo/91.44,2)} yd de largo · ancho ${num(t.W,0)} cm →</text></svg></div>
  <div class="kpis"><div class="kpi"><div class="l">Largo del tendido</div><div class="v">${num(t.largo/91.44,2)} <small>yd</small></div><div class="n">ancho útil ${num(t.W,0)} cm</div></div><div class="kpi"><div class="l">Tela por producto</div><div class="v">${num(t.ydUnidad,3)} <small>yd</small></div><div class="n">en la ficha: ${ac?num(ac[1],3):'—'} yd</div></div></div>
  <button class="btn pri sm" style="margin-top:10px" onclick="pzAplicar('${f.id}')">Usar ${num(t.ydUnidad*1.08,3)} yd (+8 %) en la ficha</button></div></div>`; }
function pzSet(id,i,j,v){ F(id).piezas[i][j]=v; save(); render(); }
function pzAdd(id){ F(id).piezas.push(['Pieza nueva',20,20,1]); save(); render(); }
function pzDel(id,i){ F(id).piezas.splice(i,1); save(); render(); }
function pzAplicar(id){ const f=F(id); const t=tendido(f,10); const v=+(t.ydUnidad*1.08).toFixed(3); const r=f.materiales.find(([m])=>M(m).cat==='Tela'); if(r){ r[0]=f.tela; r[1]=v; } else f.materiales.unshift([f.tela,v]); save(); render(); toast(`Ficha actualizada: ${v} yd de ${M(f.tela).nombre} por pieza · costos y OP se recalculan solos`); }
const _ficha = V.ficha;
V.ficha = id => { let h=_ficha(id); const f=F(id); if(!f) return h; return h.replace('<h2>Paso a paso</h2>', seccionPiezas(f)+'<h2>Paso a paso</h2>'); };

/* ---------- OP: capacidad de personas ---------- */
const _op = V.op;
V.op = id => { let h=_op(id); const o=OPx(id); if(!o) return h; const f=F(o.ficha); const et=etapasDe(f); const resto=et.reduce((a,e)=>a+(o.qty-Math.min(o.avance[e]||0,o.qty))*f.ops.filter(x=>x[2]===e).reduce((s,x)=>s+x[1],0),0)/60;
  const c=capacidad(f,o.qty,o.entrega); const hab=c.hab; const nec=Math.ceil(resto/(hab*6))||0;
  const card=`<h2>Personas y planilla</h2><div class="kpis"><div class="kpi"><div class="l">Trabajo que falta</div><div class="v">${num(resto)} <small>h</small></div><div class="n">según tiempos estándar</div></div><div class="kpi"><div class="l">Días hábiles</div><div class="v">${hab}</div><div class="n">hasta ${fd(o.entrega)}, con 2 de margen</div></div><div class="kpi"><div class="l">Personas necesarias</div><div class="v ${nec>c.disp?'down':''}">${nec}</div><div class="n">vienen ~${c.disp} por día (taller-nfc)</div></div>${can('costos')?`<div class="kpi"><div class="l">Planilla estimada</div><div class="v">${Q0(resto*TARIFA_HORA)}</div><div class="n">${Q(TARIFA_HORA)}/h promedio</div></div>`:''}</div>
  ${nec>c.disp?`<p class="lock" style="margin-top:8px">No alcanza con la gente que viene: se sugiere mover la fecha o sumar personas.</p>`:''}`;
  return h + card; };

/* ---------- códigos de barras (Code 128) y escáner ---------- */
const C128=['212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112'];
function barcode(txt, h=46){ const v=[...txt].map(ch=>ch.charCodeAt(0)-32); let sum=104; v.forEach((x,i)=>sum+=x*(i+1)); const codes=[104,...v,sum%103,106]; let x=10, bars=''; codes.forEach(c=>{ [...C128[c]].forEach((w,i)=>{ w=+w; if(i%2===0) bars+=`<rect x="${x}" y="0" width="${w}" height="${h}"/>`; x+=w; }); });
  return `<svg viewBox="0 0 ${x+10} ${h+14}" width="${(x+10)*1.4}" height="${(h+14)*1.4}"><g fill="#000">${bars}</g><text x="${(x+10)/2}" y="${h+11}" font-size="9" text-anchor="middle" font-family="ui-monospace,Menlo,monospace">${txt}</text></svg>`; }
function etiquetas(){ const items=[...S.materiales.map(m=>[m.id,m.nombre,m.ancho]), ...S.tienda.map(t=>[t.cod,t.nombre+' '+t.variante,Q0(t.precios[0])])];
  modal(`<h3>Etiquetas con código de barras</h3><p class="mut" style="font-size:.85rem">Para rollos, cajas de avíos y producto de la tienda. Un lector de código de barras USB escribe el código en el buscador de bodega.</p><div class="etqs">${items.slice(0,8).map(([c,n,x])=>`<div class="etq">${barcode(c)}<b>${esc(n)}</b><span class="mut">${x}</span></div>`).join('')}</div>`, ()=>{ const w=window.open('','_blank'); w.document.write(`<title>Etiquetas mi eelo</title><style>body{font-family:Arial;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.etq{border:1px dashed #aaa;padding:8px;text-align:center;font-size:11px}b{display:block}</style>${items.map(([c,n,x])=>`<div class="etq">${barcode(c)}<b>${esc(n)}</b>${x}</div>`).join('')}<script>print()<\/script>`); w.document.close(); return true; });
  $('#modal [data-ok]').textContent='Imprimir todas'; }
function escanear(v){ v=v.trim().toUpperCase(); if(!v) return; const m=S.materiales.find(x=>x.id===v); const t=S.tienda.find(x=>x.cod===v); const d=S.dtf.find(x=>x.id===v); const o=S.ops.find(x=>x.id===v);
  if(m) modal(`<h3>${m.nombre}</h3><p class="mut">${m.id} · hay ${num(m.stock,2)} ${m.unidad} · mínimo ${m.min}</p><div class="row"><button class="btn" onclick="closeModal();entradaRapida('${m.id}')">+ Entrada</button><button class="btn" onclick="closeModal();salidaRapida('${m.id}')">− Salida a OP</button><button class="btn" onclick="closeModal();conteoFisico('${m.id}')">Conteo físico</button></div>`, ()=>true);
  else if(t) ventaTienda(t.cod); else if(d) usoDTF(d.id); else if(o) go('op/'+o.id); else toast('Código no encontrado: '+v); }
function conteoFisico(mid){ modal(`<h3>Conteo físico</h3><div class="field"><label>Material</label><select id="cfM">${optMat(null,mid)}</select></div><div class="field"><label>Cantidad contada</label><input id="cfQ" type="number" step="0.1"></div><p class="mut" style="font-size:.85rem">Si la diferencia es mayor a 5 %, va a “Por decidir” de bodega antes de ajustar.</p>`, el=>{ const m=M(el.querySelector('#cfM').value), q=+el.querySelector('#cfQ').value; if(isNaN(q)) return false; const dif=+(q-m.stock).toFixed(2); if(Math.abs(dif)<=m.stock*0.05){ m.stock=q; S.movimientos.unshift({fecha:HOY,tipo:'Ajuste de conteo',mat:m.id,qty:dif,ref:'Conteo físico',quien:'Bodega'}); save(); render(); toast(`Ajustado: ${dif>0?'+':''}${dif} ${m.unidad}`); } else { pedirDecision('bodega','ajuste',`Diferencia en ${m.nombre}`,`Sistema ${num(m.stock,2)} ${m.unidad} · conteo ${q}`,m.id,dif); } }); }
function bMov(){ const tipos=['Todos','Entrada','Salida a OP','Devolución sobrante','Merma','Ajuste de conteo']; const vs=S.movimientos.filter(v=>fMov==='Todos'||v.tipo===fMov); const sig=v=>v.tipo==='Ajuste de conteo'?(v.qty>=0?'+':'−'):(v.tipo==='Entrada'||v.tipo.startsWith('Dev')?'+':'−');
  return tbar('tMo','Buscar material, OP, proveedor…', tipos.map(c=>`<button class="chip ${fMov===c?'on':''}" onclick="fMov='${c}';render()">${c}</button>`).join('')) + `<table class="t" id="tMo"><tr><th>Fecha</th><th>Movimiento</th><th>Material</th><th class="num">Cantidad</th><th>Referencia</th><th>Quién</th></tr>${vs.map(v=>`<tr class="fila"><td>${fd(v.fecha)}</td><td><span class="tag ${v.tipo==='Entrada'?'ok':v.tipo==='Merma'?'bad':v.tipo.startsWith('Dev')?'gi':v.tipo.startsWith('Ajuste')?'warn':'az'}">${v.tipo}</span></td><td>${M(v.mat).nombre}</td><td class="num">${sig(v)}${num(Math.abs(v.qty),2)} ${M(v.mat).unidad}</td><td>${/^OP/.test(v.ref)?`<a href="#op/${v.ref}">${v.ref}</a>`:esc(v.ref)}</td><td>${v.quien}</td></tr>`).join('')}</table>`; }
const _bodega = V.bodega;
V.bodega = () => { let h=_bodega(); if(!can('bodega')) return h;
  const bajos=S.materiales.filter(m=>m.stock<m.min);
  const scan=`<div class="scan no-print"><input placeholder="Escanear o escribir código: M03, TT-001, DTF-118, OP26-041…" onkeydown="if(event.key==='Enter'){escanear(this.value);this.value=''}"><button class="btn sm" onclick="etiquetas()">Etiquetas</button><button class="btn sm" onclick="conteoFisico()">Conteo físico</button></div>`;
  const alerta = bajos.length?`<div class="alerta-b">${bajos.map(m=>`<span><b>${m.nombre}</b> ${num(m.stock,1)}/${m.min} ${m.unidad}</span>`).join('')}<button class="btn sm pri" onclick="pedirDecision('finanzas','compra','Reponer materiales bajo el mínimo','${bajos.map(m=>m.nombre).join(', ')}','STOCK',${Math.round(bajos.reduce((a,m)=>a+(m.min*2-m.stock)*m.costo,0))})">Pedir compra de todo</button></div>`:'';
  return h.replace('<div class="acciones no-print">', scan+alerta+'<div class="acciones no-print">'); };

/* ---------- finanzas: caja chica con límite, pagos, cartera de proveedores ---------- */
const _fin = V.finanzas;
V.finanzas = () => { if(!can('finanzas')) return _fin(); const caja=S.caja.reduce((a,c)=>a+c.monto,0); const lim=S.cajaLimite; const pp=S.porPagar.filter(p=>p.estado!=='Pagado');
  const top=`<div class="grid2" style="margin-bottom:16px"><div class="card"><h3>Caja chica</h3><div class="row"><b style="font-size:24px">${Q(caja)}</b><span class="mut">de ${Q0(lim)}</span><span class="sp"></span><button class="btn sm" onclick="pedirDecision('finanzas','caja','Reponer caja chica','Reposición hasta el límite','caja',${Math.max(0,lim-caja)})">Pedir reposición</button></div><div class="bar ${caja<lim*0.3?'gi':''}" style="margin-top:8px;height:10px"><i style="width:${Math.min(100,caja/lim*100)}%"></i></div><p class="mut" style="font-size:.8rem;margin:8px 0 0">Si una emergencia supera lo que hay, la solicitud va directo a “Por decidir” con opción de pagar por transferencia.</p></div>
  <div class="card"><h3>Pagos que vienen</h3>${pp.map(p=>`<div class="row" style="padding:6px 0;border-bottom:1px solid #eee;font-size:.88rem"><span class="tag ${p.estado==='Vencido'?'bad':dias(p.vence)<=5?'warn':''}">${p.estado==='Vencido'?'Vencido':fd(p.vence)}</span><span>${P(p.prov).nombre} · ${p.concepto}</span><span class="sp"></span><b>${Q0(p.monto)}</b><button class="btn sm" onclick="pedirDecision('finanzas','pago','Pagar a ${P(p.prov).nombre}','${p.concepto}','${p.id}',${p.monto})">Pagar</button></div>`).join('')}</div></div>`;
  return _fin().replace('<div class="kpis">', top+'<div class="kpis">'); };
const _prov = V.proveedores;
V.proveedores = () => { let h=_prov(); if(!(can('bodega')||can('finanzas'))) return h;
  return h + `<h2>Cartera de proveedores</h2><table class="t"><tr><th>#</th><th>Proveedor</th><th>Concepto</th><th>Vence</th>${can('costos')?'<th class="num">Monto</th>':''}<th>Estado</th></tr>${S.porPagar.map(p=>`<tr><td class="mut">${p.id}</td><td>${P(p.prov).nombre}</td><td>${p.concepto}</td><td>${fd(p.vence)}</td>${can('costos')?`<td class="num">${Q0(p.monto)}</td>`:''}<td><span class="tag ${p.estado==='Pagado'?'ok':p.estado==='Vencido'?'bad':'warn'}">${p.estado}</span></td></tr>`).join('')}</table>`; };

if(!location.hash) location.hash='flujo';
render();
