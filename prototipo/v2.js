/* v2: bodega B-1…B-7 (estructura de la Matriz de inventario), calendario general, envíos con horarios de corte,
   documentos/facturas, base de clientes solo de ventas, notas UX/UI. Datos de EJEMPLO. */

function extra3(s){
  const pref={Tela:'IN-TEL',Avíos:'IN-TALL',Serigrafía:'IN-SER',DTF:'IN-DTF',Maquinaria:'INMAQ'}; const n={};
  if(!s.materiales.find(m=>m.cat==='Maquinaria')) s.materiales.push(
    {id:'M30', nombre:'Aceite de máquinas (galón)', cat:'Maquinaria', unidad:'gal', ancho:'—', costo:95, stock:0.5, min:1, prov:'P3', color:'#c9b24a'},
    {id:'M31', nombre:'Agua desmineralizada (galón)', cat:'Maquinaria', unidad:'gal', ancho:'—', costo:6, stock:3, min:2, prov:'P3', color:'#cfe3ee'},
    {id:'M32', nombre:'Aguja plana DB×1 11/75', cat:'Maquinaria', unidad:'pza', ancho:'11/75', costo:3.5, stock:40, min:50, prov:'P3', color:'#999'},
    {id:'M33', nombre:'Aglomerado 72×78" (plancha)', cat:'Avíos', unidad:'plancha', ancho:'72×78"', costo:22, stock:19, min:5, prov:'P3', color:'#b08a5a'});
  s.materiales.forEach(m=>{ if(!m.bcode){ const p=pref[m.cat]||'IN'; n[p]=(n[p]||0)+1; m.bcode=`${p}-${String(n[p]).padStart(3,'0')}`; } });
  s.b2 = s.b2 || [
    {code:'B2-001', nombre:'Mostacilla (bolsas nuevas)', qty:6, unidad:'bolsa', nota:'Bisutería'},
    {code:'B2-002', nombre:'Mostacilla en uso', qty:2, unidad:'bolsa', nota:'Bisutería'},
    {code:'B2-003', nombre:'Tubitos de mostacilla', qty:3, unidad:'bolsa', nota:'Bisutería'},
    {code:'B2-004', nombre:'Alicates de punta', qty:8, unidad:'pza', nota:'Herramienta'},
    {code:'B2-005', nombre:'Hilo nylon para pulseras', qty:12, unidad:'rollo', nota:'Bisutería'},
    {code:'B2-006', nombre:'Planchas pequeñas', qty:5, unidad:'pza', nota:'Servicios'}
  ];
  s.merma = s.merma || [
    {code:'B-3 001', nombre:'Caja grande de retazos', tela:'M04', peso:6.5, origen:'OP26-031', uso:'Llaveros / morralitos'},
    {code:'B-3 002', nombre:'Caja grande de retazos', tela:'M03', peso:9.2, origen:'OP26-041', uso:'Bolsitas de muestra'},
    {code:'B-3 003', nombre:'Retazos de lona negra', tela:'M02', peso:2.1, origen:'OP26-038', uso:'Asas / ribetes'},
    {code:'B-3 004', nombre:'Retazos de lona beige', tela:'M01', peso:3.4, origen:'OP26-042', uso:'Llaveros'}
  ];
  s.patrones = s.patrones || [
    {code:'T-REG-001', nombre:'Patrón tote regular 15×15" doble', tipo:'Patrón', qty:1, link:'Drive › Patrones › T-REG-001.pdf', estado:'En bodega'},
    {code:'T-REG-002', nombre:'Patrón tote regular 15×17" doble', tipo:'Patrón', qty:1, link:'Drive › Patrones › T-REG-002.pdf', estado:'Prestado', quien:'Corte', desde:'2026-11-24'},
    {code:'T-REG-003', nombre:'Patrón tote regular 19×15" doble', tipo:'Patrón', qty:1, link:'Drive › Patrones › T-REG-003.pdf', estado:'En bodega'},
    {code:'FIL-014', nombre:'Film serigrafía · Guatemala Stamp', tipo:'Film', qty:1, link:'Drive › Artes › Colecciones › gt-stamp-negro.ai', estado:'Prestado', quien:'Serigrafía', desde:'2026-11-24'},
    {code:'FIL-015', nombre:'Film serigrafía · Logo hotel (ejemplo)', tipo:'Film', qty:1, link:'Drive › Artes › B2B-GT-0001 › logo.ai', estado:'En bodega'}
  ];
  s.muestrasB = s.muestrasB || [
    {cliente:'C01', code:'HOTEL-01', desc:'B.EMPAQUE 25×30 cm C/CORDÓN T.MANTA Z37 DTF LOGO', qty:3, om:'OM26-012', ubic:'Estante M-2'},
    {cliente:'C05', code:'VIAJ-01', desc:'COCO BAG SATCHEL T.LONA NEGRA BOLSILLO FRENTE', qty:1, om:'OM26-015', ubic:'Estante M-1'},
    {cliente:'C02', code:'CAFE-01', desc:'GABACHA T.LONA STEPHANY RIBETE BIES DTF PECHO', qty:2, om:'OM26-009', ubic:'Estante M-3'},
    {cliente:null, code:'EELO-8M-01', desc:'CARTERA 8M T.LONA BEIGE SER. CORAL', qty:1, om:'OM26-017', ubic:'Mesa diseño'}
  ];
  s.transito = s.transito || [
    {code:'B-7 001', desc:'Tela del cliente · cuadriculado celeste (rollo)', cliente:'C04', qty:1, unidad:'rollo', op:'OP26-044', recibido:'2026-11-20', estado:'En bodega'},
    {code:'B-7 002', desc:'Tela del cliente · cuadriculado gris (rollo)', cliente:'C04', qty:1, unidad:'rollo', op:'OP26-044', recibido:'2026-11-20', estado:'En bodega'},
    {code:'B-7 003', desc:'Etiquetas del cliente', cliente:'C01', qty:300, unidad:'pza', op:'OP26-041', recibido:'2026-11-08', estado:'En producción'}
  ];
  s.couriers = s.couriers || [
    {id:'BIRDS', nombre:'Birds', tipo:'Motos · Ciudad de Guatemala', corte:'15:00', transito:0, nota:'Recoge el mismo día si se pide antes de la hora de corte', contacto:'WhatsApp'},
    {id:'CARGO', nombre:'Cargo Expreso', tipo:'Nacional (departamentos)', corte:'16:00', transito:1, nota:'Se lleva a la agencia o pasan a recoger', contacto:'Agencia'},
    {id:'OPUS', nombre:'Opus (Antigua)', tipo:'Internacional · UPS', corte:'10:00', transito:5, nota:'UPS recoge solo en la mañana: el paquete debe quedar listo el día anterior', contacto:'Correo / WhatsApp'},
    {id:'PROPIA', nombre:'Entrega propia', tipo:'mi eelo', corte:'14:00', transito:0, nota:'Entrega del equipo en la ciudad', contacto:'—'}
  ];
  const envOP={ 'OP26-041':['BIRDS','2026-12-04','10:00'], 'OP26-042':['OPUS','2026-11-27','10:00'], 'OP26-044':['CARGO','2026-12-01','12:00'], 'OP26-043':[null,'2026-12-08','09:00'] };
  s.ops.forEach(o=>{ if(!o.envio){ const e=envOP[o.id]; o.envio = e?{courier:e[0], fecha:e[1], hora:e[2], personas:3}:{courier:'BIRDS', fecha:o.entrega, hora:'10:00', personas:3}; } });
  const encMap={'Cargo expreso':'Cargo Expreso','Correo internacional':'Opus (Antigua)','mi eelo (entrega propia)':'Entrega propia'};
  s.pedidos.forEach(p=>{ if(p.envio&&encMap[p.envio.encargado]) p.envio.encargado=encMap[p.envio.encargado]; });
  s.docs = s.docs || [
    {id:'DOC-301', tipo:'emitida', nombre:'Factura FEL Serie A · 1201', de:'mi eelo', para:'S02', monto:285, ref:'#1342', fecha:'2026-11-25', estado:'Enganchado', archivo:'FEL-A-1201.pdf + .xml'},
    {id:'DOC-300', tipo:'emitida', nombre:'Factura FEL Serie A · 1199', de:'mi eelo', para:'S01', monto:530, ref:'#1341', fecha:'2026-11-24', estado:'Enganchado', archivo:'FEL-A-1199.pdf + .xml'},
    {id:'DOC-298', tipo:'proveedor', nombre:'DTE ···8841 · Manta Z37', de:'P1', para:'mi eelo', monto:1140, ref:'Compra STOCK', fecha:'2026-11-25', estado:'Enganchado', archivo:'DTE-8841.pdf'},
    {id:'DOC-297', tipo:'proveedor', nombre:'DTE ···2210 · DTF', de:'P2', para:'mi eelo', monto:85, ref:'—', fecha:'2026-11-24', estado:'Por revisar', sug:'OP26-044 (mismo monto que la compra pendiente)', archivo:'DTE-2210.xml'},
    {id:'DOC-295', tipo:'envio', nombre:'Factura Birds · 3 entregas', de:'BIRDS', para:'mi eelo', monto:105, ref:'PD-0605', fecha:'2026-11-04', estado:'Enganchado', archivo:'birds-nov.pdf'},
    {id:'DOC-294', tipo:'envio', nombre:'Guía Opus/UPS · Melbourne', de:'OPUS', para:'mi eelo', monto:480, ref:'#1340', fecha:'2026-11-23', estado:'Enganchado', archivo:'opus-guia-296.pdf'},
    {id:'DOC-292', tipo:'envio', nombre:'Guía Cargo Expreso', de:'CARGO', para:'mi eelo', monto:50, ref:'PD-0598', fecha:'2026-10-09', estado:'Enganchado', archivo:'cargo-4119.pdf'},
    {id:'DOC-290', tipo:'pago', nombre:'Depósito Hotel Ejemplo', de:'C01', para:'mi eelo', monto:3300, ref:'CB-102', fecha:'2026-11-26', estado:'Por revisar', sug:'Saldo de PD-0611', archivo:'deposito-88213.jpg'}
  ];
  return s;
}
const _SEEDz = SEED; SEED = function(){ return extra3(_SEEDz()); };
extra3(S); save();
if(rol==='donaciones'){ rol='majo'; localStorage.setItem(KEY+'-rol','majo'); }
$('#rol').innerHTML = Object.entries(ROLES).map(([k,r])=>`<option value="${k}" ${k===rol?'selected':''}>${r.nombre}</option>`).join('');

NAV.splice(NAV.findIndex(n=>n[0]==='cobros')+1,0,['documentos','Documentos','docs']);
I.documentos = '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>';
IDEAS.calendario = (IDEAS.calendario||[]).concat([['Ventas','Calendario general para todo el equipo'],['Ventas','Ver a qué hora se entrega cada producción'],['Ventas','El envío sale en la mañana: terminar antes']]);
IDEAS.documentos = [['Ventas','¿Dónde se suben todas las facturas?'],['Ventas','Facturas de proveedores, envíos y FEL en un solo lugar']];
const COUR = id => (S.couriers.find(c=>c.id===id) || {nombre:'—', corte:'—', transito:0, nota:''});
const CLI = id => S.clientes.find(c=>c.id===id);

/* ---------- Clientes: base de ventas, exportable (no hay perfil de donantes) ---------- */
const _cli3 = V.clientes;
V.clientes = () => _cli3().replace('>Vista para compartir<','>Exportar base<');
function vistaCompartida(){
  const base=S.clientes.filter(c=>c.subtipo!=='Anónimo'&&(fPais2==='Todos'||c.pais===fPais2)); const cols=CAMPOS.filter(([k])=>campOn[k]);
  const val=(c,k)=>({codigo:`<span class="mut" style="font-size:.8rem">${codigo(c)}</span>`, nombre:`<b>${c.nombre}</b>`, region:c.region, pais:PAIS[c.pais], canal:tagCanal(c.canal), estado:estadoC(c)[0], seg:c.seg?segNombre(c):'—', correo:c.correos?'<span class="tag ok">Sí</span>':'<span class="tag">No</span>', total:Q0(c.total)})[k];
  return head('Clientes','Exportar base',`Solo ventas maneja la base. Desde aquí se exporta con los campos elegidos para conectarla después con otro sistema (por ejemplo, el de donantes). Nadie de afuera entra a esta plataforma.`, `<button class="btn" onclick="toast('Se descarga clientes-mi-eelo.csv con los campos elegidos')">Descargar CSV</button><button class="btn pri" onclick="toast('Se crea una Google Sheet de solo lectura que se actualiza sola')">Exportar a Google Sheet</button>`) +
  `<div class="card" style="margin-bottom:14px"><h3>Campos que se exportan</h3><div class="row">${CAMPOS.map(([k,t])=>`<label class="chip ${campOn[k]?'on':''}" style="cursor:pointer"><input type="checkbox" ${campOn[k]?'checked':''} style="display:none" onchange="campOn['${k}']=this.checked;render()">${t}</label>`).join('')}</div><p class="mut" style="font-size:.8rem;margin:8px 0 0">Teléfonos, direcciones y NIT nunca salen. La conexión con el sistema de donantes la define el desarrollador más adelante.</p></div>` +
  tbar('tCom','Buscar nombre o región…', ['Todos','GT','US','AU'].map(p=>`<button class="chip ${fPais2===p?'on':''}" onclick="fPais2='${p}';render()">${p==='Todos'?'Todos':PAIS[p]}</button>`).join('')) +
  `<table class="t" id="tCom"><tr>${cols.map(([,t])=>`<th>${t}</th>`).join('')}</tr>${base.sort((a,b)=>(a.pais+a.region).localeCompare(b.pais+b.region)).map(c=>`<tr class="fila">${cols.map(([k])=>`<td>${val(c,k)}</td>`).join('')}</tr>`).join('')}</table>`;
}
IDEAS.clientes = IDEAS.clientes.filter(i=>!/donaci/i.test(i[1]));

/* ---------- Envíos: cuándo tiene que estar listo ---------- */
const HORA_INI=8, HORA_FIN=16.5, HPP=6;   // jornada 8:00–16:30, ~6 h efectivas por persona
function horasRestantes(o){ const f=F(o.ficha); return etapasDe(f).reduce((a,e)=>a+(o.qty-Math.min(o.avance[e]||0,o.qty))*f.ops.filter(x=>x[2]===e).reduce((s,x)=>s+x[1],0),0)/60; }
function sumarHab(fecha, n){ const d=new Date(fecha+'T00:00'); let k=0; while(k<n){ d.setDate(d.getDate()-1); const w=d.getDay(); if(w>0&&w<6) k++; } return d.toISOString().slice(0,10); }
function finEstimado(o){ const h=horasRestantes(o); const porDia=(o.envio.personas||3)*HPP; let d=new Date(HOY+'T08:00'); let rest=h; if(!o.despachado) d.setDate(d.getDate()+1);
  while(rest>porDia){ rest-=porDia; do{ d.setDate(d.getDate()+1); }while(d.getDay()===0||d.getDay()===6); }
  const horaFin=HORA_INI + rest/porDia*(HORA_FIN-HORA_INI); d.setHours(Math.floor(horaFin), Math.round((horaFin%1)*60)); return d; }
function listoAntes(o){ const c=COUR(o.envio.courier); if(!o.envio.courier) return new Date(o.envio.fecha+'T'+o.envio.hora); const sal=c.transito?sumarHab(o.envio.fecha,c.transito):o.envio.fecha; const d=new Date(sal+'T'+(c.corte||'12:00'));
  if(c.id==='OPUS'){ d.setDate(d.getDate()-1); do{}while(false); d.setHours(16,30); } return d; }
const fdh = d => `${['dom','lun','mar','mié','jue','vie','sáb'][d.getDay()]} ${d.getDate()} ${MES[d.getMonth()]} · ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
function riesgo(o){ if(o.cerrada || (o.avance.Empaque||0)>=o.qty) return ['Listo','ok']; const fin=finEstimado(o), lim=listoAntes(o); const hrs=(lim-fin)/36e5; if(hrs<0) return ['No llega','bad']; if(hrs<20) return ['Justo','warn']; return ['A tiempo','ok']; }

/* OP: bloque de envío */
const _op3 = V.op;
V.op = id => { let h=_op3(id); const o=OPx(id); if(!o) return h; const c=COUR(o.envio.courier); const [t,k]=riesgo(o);
  const card=`<h2>Entrega y envío</h2><div class="kpis"><div class="kpi"><div class="l">Se entrega al cliente</div><div class="v" style="font-size:19px">${fdh(new Date(o.envio.fecha+'T'+o.envio.hora))}</div><div class="n">${c.nombre} · ${c.tipo||''}</div></div><div class="kpi"><div class="l">Tiene que estar empacado</div><div class="v" style="font-size:19px">${fdh(listoAntes(o))}</div><div class="n">${c.nota||''}</div></div><div class="kpi"><div class="l">Terminaría (estimado)</div><div class="v" style="font-size:19px">${fdh(finEstimado(o))}</div><div class="n">${num(horasRestantes(o))} h · ${o.envio.personas} personas</div></div><div class="kpi"><div class="l">¿Llega?</div><div class="v"><span class="tag ${k}" style="font-size:1rem;padding:4px 12px">${t}</span></div><div class="n"><select class="mini" style="width:auto" onchange="OPx('${o.id}').envio.personas=+this.value;save();render()">${[1,2,3,4,5,6,8].map(n=>`<option ${n===o.envio.personas?'selected':''} value="${n}">${n} personas</option>`).join('')}</select></div></div></div>`;
  return h.replace('<h2>Personas y planilla</h2>', card+'<h2>Personas y planilla</h2>'); };

/* ---------- Calendario general ---------- */
let calMes='2026-12', calF={op:true,envio:true,col:true,cobro:true,mant:true,fecha:true};
const CAL_COL={op:'#385568',envio:'#E89777',col:'#95ADA8',cobro:'#b0463c',mant:'#b79b78',fecha:'#7d6fb0'};
const CAL_TXT={op:'Entregas de producción',envio:'Listo para envío',col:'Colecciones',cobro:'Cobros',mant:'Mantenimiento',fecha:'Fechas clave'};
function eventosCal(){ const ev=[]; const add=(f,tipo,t,h)=>ev.push({f,tipo,t,h});
  S.ops.filter(o=>!o.cerrada).forEach(o=>{ add(o.envio.fecha,'op',`${o.id} · ${F(o.ficha).nombre} → ${C(o.cliente).nombre} · ${o.envio.hora}`,'op/'+o.id); const l=listoAntes(o); add(l.toISOString().slice(0,10),'envio',`Empacar ${o.id} antes de ${String(l.getHours()).padStart(2,'0')}:${String(l.getMinutes()).padStart(2,'0')} · ${COUR(o.envio.courier).nombre}`,'op/'+o.id); });
  S.cobros.filter(c=>c.estado!=='Pagado').forEach(c=>add(c.vence,'cobro',`Cobro ${C(c.cliente).nombre} · ${Q0(c.monto)}`,'cobros'));
  S.maquinas.forEach(m=>{ const p=new Date(m.ultimo); p.setDate(p.getDate()+m.cada); add(p.toISOString().slice(0,10),'mant',`Mantenimiento · ${m.nombre}`,'biblioteca'); });
  [['2026-12-01','Inicia CREAMOSJOY (10 %)'],['2026-12-24','Nochebuena · taller cerrado'],['2026-12-25','Navidad'],['2027-01-01','Año nuevo'],['2027-02-14','San Valentín'],['2027-03-08','8M · 5 años de mi eelo'],['2027-05-10','Día de la Madre'],['2027-09-15','Independencia'],['2027-11-25','25N']].forEach(([f,t])=>add(f,'fecha',t,'calendario'));
  S.coleccion.forEach(c=>{ const y=m=>m>=11?2026:2027; [['diseno','Diseño'],['prod','Producción'],['venta','Venta']].forEach(([k,l])=>{ const m=c[k][0]; const yy=(k!=='venta'&&m>=11)?2026:2027; add(`${yy}-${String(m).padStart(2,'0')}-05`,'col',`${l}: ${c.nombre}`,'calendario'); }); });
  return ev; }
function mesGrid(){ const [y,m]=calMes.split('-').map(Number); const ini=new Date(y,m-1,1); const off=(ini.getDay()+6)%7; const diasMes=new Date(y,m,0).getDate(); const ev=eventosCal().filter(e=>calF[e.tipo]);
  let h=`<div class="mes"><div class="mes-h">${['lun','mar','mié','jue','vie','sáb','dom'].map(d=>`<div>${d}</div>`).join('')}</div><div class="mes-g">`;
  for(let i=0;i<off;i++) h+='<div class="dia vacio"></div>';
  for(let d=1; d<=diasMes; d++){ const f=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`; const es=ev.filter(e=>e.f===f); const hoy=f===HOY; const fin=[0,6].includes(new Date(y,m-1,d).getDay());
    h+=`<div class="dia ${hoy?'hoy':''} ${fin?'finde':''}"><b>${d}</b>${es.slice(0,4).map(e=>`<a href="#${e.h}" class="ev" style="--c:${CAL_COL[e.tipo]}" title="${esc(e.t)}">${esc(e.t)}</a>`).join('')}${es.length>4?`<span class="mut" style="font-size:.7rem">+${es.length-4} más</span>`:''}</div>`; }
  return h+'</div></div>'; }
const _cal = V.calendario;
V.calendario = () => { const [y,m]=calMes.split('-').map(Number); const ant=new Date(y,m-2,1), sig=new Date(y,m,1); const k=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
  const ops=S.ops.filter(o=>!o.cerrada).sort((a,b)=>listoAntes(a)-listoAntes(b));
  const base=_cal().replace(/^[\s\S]*?<div class="row" style="margin-bottom:8px;font-size:.8rem">/,'<h2>Colecciones 2027 · hacia atrás</h2><div class="row" style="margin-bottom:8px;font-size:.8rem">').replace(/<h2>Entregas de producción próximas<\/h2>[\s\S]*$/,'');
  return head('Para todo el equipo','Calendario general','Colecciones, producciones, envíos, cobros y mantenimiento en un solo calendario.', `<button class="btn" onclick="toast('Se puede suscribir desde Google Calendar (en el sistema real)')">Ver en Google Calendar</button>`) + ideas('calendario') +
  `<div class="row" style="margin-bottom:10px">${Object.keys(CAL_TXT).map(t=>`<button class="chip ${calF[t]?'on':''}" style="${calF[t]?`background:${CAL_COL[t]};border-color:${CAL_COL[t]}`:''}" onclick="calF.${t}=!calF.${t};render()">${CAL_TXT[t]}</button>`).join('')}<span class="sp"></span><button class="btn sm" onclick="calMes='${k(ant)}';render()">←</button><b style="min-width:130px;text-align:center">${['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'][m-1]} ${y}</b><button class="btn sm" onclick="calMes='${k(sig)}';render()">→</button></div>
  ${mesGrid()}
  <h2>Producciones contra el reloj</h2><p class="sub" style="margin-top:-6px">Cuándo terminaría cada OP con la gente asignada, contra la hora en que tiene que estar empacada para el envío.</p>
  <table class="t"><tr><th>OP</th><th>Para</th><th>Envío</th><th>Empacado antes de</th><th>Terminaría</th><th>Avance</th><th>¿Llega?</th></tr>${ops.map(o=>{ const [t,c]=riesgo(o); const co=COUR(o.envio.courier); return `<tr class="click" onclick="go('op/${o.id}')"><td><b>${o.id}</b><div class="mut" style="font-size:.78rem">${F(o.ficha).nombre} · ${o.qty}</div></td><td>${C(o.cliente).nombre}</td><td>${co.nombre}<div class="mut" style="font-size:.75rem">${co.id==='OPUS'?'UPS recoge en la mañana':co.corte!=='—'?'corte '+co.corte:''}</div></td><td><b>${fdh(listoAntes(o))}</b></td><td>${fdh(finEstimado(o))}</td><td style="min-width:110px"><div class="bar"><i style="width:${avanceOP(o)*100}%"></i></div></td><td><span class="tag ${c}">${t}</span></td></tr>`; }).join('')}</table>` + base; };

/* ---------- Bodega B-1 … B-7 ---------- */
let tabB3='b1', fB1='Tela';
const BTABS=[['b1','B-1 Materia prima'],['b2','B-2 Servicios y manufactura'],['b3','B-3 Merma'],['b4','B-4 Films y patrones'],['b5','B-5 Muestras'],['b6','B-6 Tienda'],['b7','B-7 Tránsito'],['despacho','Despacho'],['mov','Movimientos'],['compras','Compras']];
const BDESC={b1:'Toda la materia prima: telas, hilos, avíos, tintas, DTF, insumos de máquinas.',b2:'Implementos del área de servicios y bisutería.',b3:'Piezas de tela y sobrantes, listos para reusar.',b4:'Films y patrones con código y referencia digital (respaldo si se dañan).',b5:'Muestras con código y referencia del cliente.',b6:'Producto terminado con costo y precio de venta.',b7:'Materia prima del cliente que solo paga el servicio de manufactura. No es nuestra: no suma al valor de bodega.'};
function filaMat2(m){ const [t,c]=estadoStock(m); return `<tr class="fila"><td style="font-family:ui-monospace,Menlo,monospace;font-size:.78rem">${m.bcode}</td><td><span class="swatch" style="background:${m.color}"></span><b>${m.nombre}</b></td><td class="mut">${m.ancho}</td><td>${stockCell(m)}</td><td class="num mut">${m.min}</td><td><span class="tag ${c}">${t}</span></td>${can('costos')?`<td class="num">${Q(m.costo)}</td>`:''}<td class="mut">${P(m.prov).nombre}</td><td class="no-print" style="white-space:nowrap"><button class="btn sm" onclick="entradaRapida('${m.id}')">+</button> <button class="btn sm" onclick="salidaRapida('${m.id}')">−</button></td></tr>`; }
function b1(){ const cats=['Tela','Avíos','Serigrafía','DTF','Maquinaria']; const ms=S.materiales.filter(m=>m.cat===fB1);
  const tabla=`<table class="t" id="tB1"><tr><th>Código</th><th>Material</th><th>Ancho / medida</th><th class="num">Existencia</th><th class="num">Mín.</th><th>Estado</th>${can('costos')?'<th class="num">Costo</th>':''}<th>Proveedor</th><th></th></tr>${ms.map(filaMat2).join('')}</table>`;
  const body = tbar('tB1','Buscar por nombre o código (IN-TEL-…)', cats.map(c=>`<button class="chip ${fB1===c?'on':''}" onclick="fB1='${c}';render()">${c} · ${S.materiales.filter(m=>m.cat===c).length}</button>`).join('')) + tabla;
  if(fB1!=='Tela') return body; const t=bTelas(); const card=t.slice(t.indexOf('<div class="card"><h3>Compras de tela'), t.lastIndexOf('</div></div>')); return `<div class="g-2-1"><div>${body}</div>${card}</div></div>`; }
function b2(){ return tbar('tB2','Buscar…', `<span class="sp"></span><button class="btn sm" onclick="toast('Formulario: implemento nuevo (el código se asigna solo)')">+ Implemento</button>`) + `<table class="t" id="tB2"><tr><th>Código</th><th>Implemento</th><th class="num">Cantidad</th><th>Uso</th><th></th></tr>${S.b2.map((x,i)=>`<tr class="fila"><td class="mut" style="font-family:ui-monospace,Menlo,monospace;font-size:.78rem">${x.code}</td><td><b>${x.nombre}</b></td><td class="num">${x.qty} ${x.unidad}</td><td>${x.nota}</td><td style="white-space:nowrap"><button class="btn sm" onclick="S.b2[${i}].qty++;save();render()">+</button> <button class="btn sm" onclick="S.b2[${i}].qty=Math.max(0,S.b2[${i}].qty-1);save();render()">−</button></td></tr>`).join('')}</table>`; }
function b3(){ const tot=S.merma.reduce((a,x)=>a+x.peso,0); return `<div class="kpis" style="margin-bottom:12px"><div class="kpi"><div class="l">Retazos guardados</div><div class="v">${num(tot)} <small>kg</small></div></div><div class="kpi"><div class="l">Merma registrada este mes</div><div class="v">${num(S.movimientos.filter(v=>v.tipo==='Merma').reduce((a,v)=>a+v.qty,0),1)} <small>yd</small></div><div class="n">desde las OP cerradas</div></div></div>` + tbar('tB3','Buscar tela o caja…') + `<table class="t" id="tB3"><tr><th>Código</th><th>Qué es</th><th>Tela</th><th class="num">Peso</th><th>Viene de</th><th>Se puede usar para</th><th></th></tr>${S.merma.map(x=>`<tr class="fila"><td class="mut" style="font-family:ui-monospace,Menlo,monospace;font-size:.78rem">${x.code}</td><td><b>${x.nombre}</b></td><td><span class="swatch" style="background:${M(x.tela).color}"></span>${M(x.tela).nombre}</td><td class="num">${num(x.peso)} kg</td><td><a href="#op/${x.origen}">${x.origen}</a></td><td>${x.uso}</td><td><button class="btn sm" onclick="nuevaOM()">Usar en muestra</button></td></tr>`).join('')}</table>`; }
function b4(){ return tbar('tB4','Buscar patrón o film…', `<span class="sp"></span><button class="btn sm" onclick="toast('Formulario: film o patrón nuevo con su archivo digital')">+ Film / patrón</button>`) + `<table class="t" id="tB4"><tr><th>Código</th><th>Descripción</th><th>Tipo</th><th class="num">Cant.</th><th>Archivo digital</th><th>Dónde está</th><th></th></tr>${S.patrones.map((x,i)=>`<tr class="fila"><td style="font-family:ui-monospace,Menlo,monospace;font-size:.78rem">${x.code}</td><td><b>${x.nombre}</b></td><td><span class="tag ${x.tipo==='Film'?'gi':'az'}">${x.tipo}</span></td><td class="num">${x.qty}</td><td class="mut" style="font-size:.78rem">${x.link}</td><td>${x.estado==='Prestado'?`<span class="tag warn">Entregado a ${x.quien}</span><div class="mut" style="font-size:.75rem">desde ${fd(x.desde)}</div>`:'<span class="tag ok">En bodega</span>'}</td><td>${x.estado==='Prestado'?`<button class="btn sm" onclick="S.patrones[${i}].estado='En bodega';save();render();toast('Recibido de vuelta en bodega')">Recibido</button>`:`<button class="btn sm" onclick="S.patrones[${i}].estado='Prestado';S.patrones[${i}].quien=prompt('¿A quién se entrega?','Corte')||'Taller';S.patrones[${i}].desde=HOY;save();render()">Entregar</button>`}</td></tr>`).join('')}</table>`; }
function b5(){ return tbar('tB5','Buscar cliente, código o descripción…', `<span class="sp"></span><button class="btn sm" onclick="toast('El código se arma con el cliente: HOTEL-02')">+ Muestra</button>`) + `<table class="t" id="tB5"><tr><th>Cliente</th><th>Código</th><th>Descripción</th><th class="num">Cant.</th><th>OM</th><th>Ubicación</th></tr>${S.muestrasB.map(x=>`<tr class="fila"><td>${x.cliente?C(x.cliente).nombre:'mi eelo'}</td><td style="font-family:ui-monospace,Menlo,monospace;font-size:.78rem">${x.code}</td><td style="font-size:.85rem">${x.desc}</td><td class="num">${x.qty}</td><td><a href="#muestras">${x.om}</a></td><td>${x.ubic}</td></tr>`).join('')}</table><p class="mut" style="font-size:.8rem">La descripción sigue el formato de siempre (producto · medida · tela · técnica), pero se llena sola desde la ficha de la muestra.</p>`; }
function b7(){ return tbar('tB7','Buscar cliente u OP…', `<span class="sp"></span><button class="btn sm" onclick="toast('Recepción de material del cliente: se cuenta, se etiqueta y se liga a su OP')">+ Recibir material del cliente</button>`) + `<table class="t" id="tB7"><tr><th>Código</th><th>Material</th><th>Propietario</th><th class="num">Cant.</th><th>Para</th><th>Recibido</th><th>Estado</th></tr>${S.transito.map((x,i)=>`<tr class="fila"><td style="font-family:ui-monospace,Menlo,monospace;font-size:.78rem">${x.code}</td><td><b>${x.desc}</b></td><td>${C(x.cliente).nombre}</td><td class="num">${x.qty} ${x.unidad}</td><td><a href="#op/${x.op}">${x.op}</a></td><td>${fd(x.recibido)}</td><td><select class="mini" style="width:auto" onchange="S.transito[${i}].estado=this.value;save();render()">${['En bodega','En producción','Sobrante por devolver','Devuelto al cliente'].map(e=>`<option ${x.estado===e?'selected':''}>${e}</option>`).join('')}</select></td></tr>`).join('')}</table>`; }
function bDespacho(){ const ps=S.pedidos.filter(p=>p.envio&&p.envio.req).sort((a,b)=>['Por despachar','En producción','En ruta','Entregado'].indexOf(a.envio.status)-['Por despachar','En producción','En ruta','Entregado'].indexOf(b.envio.status));
  const cls={'Por despachar':'warn','En producción':'az','En ruta':'gi','Entregado':'ok'};
  return `<div class="grid3" style="margin-bottom:14px">${S.couriers.filter(c=>c.id!=='PROPIA').map(c=>`<div class="card"><div class="row"><h3 style="margin:0">${c.nombre}</h3><span class="sp"></span><button class="btn sm" onclick="editarCourier('${c.id}')">Editar</button></div><div class="mut" style="font-size:.82rem">${c.tipo}</div><div style="margin-top:6px;font-size:.88rem">Pedir antes de <b>${c.corte}</b> · ${c.transito?c.transito+' días hábiles':'mismo día'}</div><div class="mut" style="font-size:.8rem;margin-top:4px">${c.nota}</div></div>`).join('')}</div>` +
  tbar('tDe','Buscar pedido, destino, guía…') + `<table class="t" id="tDe"><tr><th>Pedido</th><th>Cliente</th><th>Destino</th><th>Productos</th><th>Estado</th><th>Envío</th><th>Guía</th><th>Fecha</th><th></th></tr>${ps.map(p=>{ const e=p.envio; return `<tr class="fila"><td><b>${p.id}</b><div>${tagCanal(p.canal)}</div></td><td>${C(p.cliente).nombre}</td><td>${e.destino}</td><td style="font-size:.85rem">${p.items.map(([f,q])=>`${q}× ${F(f).nombre}`).join(', ')}</td><td><span class="tag ${cls[e.status]}">${e.status}</span></td><td>${e.encargado}</td><td class="mut">${e.guia||'—'}</td><td>${e.fecha?fd(e.fecha):'—'}</td><td class="no-print">${e.status==='Por despachar'?`<button class="btn pri sm" onclick="despachoPed2('${p.id}')">Pedir envío</button>`:e.status==='En ruta'?`<button class="btn sm" onclick="entregado('${p.id}')">Entregado</button>`:e.status==='En producción'&&p.op?`<a class="btn sm" href="#op/${p.op}">Ver OP</a>`:''}</td></tr>`; }).join('')}</table>`; }
function despachoPed2(id){ const p=S.pedidos.find(x=>x.id===id); modal(`<h3>Pedir envío · ${p.id}</h3><p class="mut">${C(p.cliente).nombre} · ${p.envio.destino}</p><div class="field"><label>Mensajería</label><select id="xC">${S.couriers.map(c=>`<option value="${c.id}" ${p.envio.encargado===c.nombre?'selected':''}>${c.nombre} · pedir antes de ${c.corte}</option>`).join('')}</select></div><div class="row"><div class="field" style="flex:1"><label>No. de guía</label><input id="xG" placeholder="cuando la den"></div><div class="field" style="flex:1"><label>Factura / guía del envío</label><input type="file" disabled title="Se sube aquí y queda en Documentos"></div></div><label style="font-size:.85rem"><input type="checkbox" checked> Avisar al cliente (borrador)</label>`, el=>{ const c=COUR(el.querySelector('#xC').value); Object.assign(p.envio,{status:'En ruta',encargado:c.nombre,guia:el.querySelector('#xG').value||'—',fecha:HOY}); S.docs.unshift({id:'DOC-'+(400+S.docs.length),tipo:'envio',nombre:`Guía ${c.nombre}`,de:c.id,para:'mi eelo',monto:0,ref:p.id,fecha:HOY,estado:'Por revisar',sug:'Falta subir la factura del envío',archivo:'—'}); save(); render(); toast(`${p.id} con ${c.nombre} · la factura del envío queda pendiente en Documentos`); }); }
function editarCourier(id){ const c=S.couriers.find(x=>x.id===id); modal(`<h3>${c.nombre}</h3>${[['tipo','Tipo'],['corte','Pedir antes de (hora)'],['transito','Días hábiles de tránsito'],['nota','Nota'],['contacto','Contacto']].map(([k,t])=>`<div class="field"><label>${t}</label><input data-k="${k}" value="${esc(c[k])}"></div>`).join('')}`, el=>{ el.querySelectorAll('[data-k]').forEach(i=>c[i.dataset.k]=i.dataset.k==='transito'?+i.value:i.value); save(); render(); toast('Mensajería actualizada'); }); }
V.bodega = () => { if(!can('bodega')) return head('Bodega','Bodega','')+sinPermiso('Bodega');
  const bajos=S.materiales.filter(m=>m.stock<m.min); const porDesp=S.pedidos.filter(p=>p.envio&&p.envio.req&&p.envio.status==='Por despachar').length;
  const valor=S.materiales.reduce((a,m)=>a+m.stock*m.costo,0); const prest=S.patrones.filter(p=>p.estado==='Prestado').length;
  const cont={b1:BTABS[0]}; const contenido={b1, b2, b3, b4, b5, b6:bTienda, b7, despacho:bDespacho, mov:bMov, compras:bCompras}[tabB3];
  return head('Bodega','Bodega',`B-1 a B-7, como la matriz de inventario · ${bajos.length} bajo el mínimo · ${porDesp} por despachar`) + ideas('bodega') +
  `<div class="scan no-print"><input placeholder="Escanear o escribir código: IN-TEL-003, TT-001, T-REG-002, OP26-041…" onkeydown="if(event.key==='Enter'){escanear2(this.value);this.value=''}"><button class="btn sm" onclick="etiquetas()">Etiquetas</button><button class="btn sm" onclick="conteoFisico()">Conteo físico</button></div>` +
  (bajos.length?`<div class="alerta-b">${bajos.map(m=>`<span><b>${m.nombre}</b> ${num(m.stock,1)}/${m.min} ${m.unidad}</span>`).join('')}<button class="btn sm pri" onclick="pedirDecision('finanzas','compra','Reponer materiales bajo el mínimo','${bajos.map(m=>m.nombre).join(', ')}','STOCK',${Math.round(bajos.reduce((a,m)=>a+(m.min*2-m.stock)*m.costo,0))})">Pedir compra de todo</button></div>`:'') +
  `<div class="acciones no-print"><button class="acc" onclick="entradaRapida()"><b>+ Entrada</b><span>llegó material</span></button><button class="acc" onclick="salidaRapida()"><b>− Salida a OP</b><span>sale a producción</span></button><button class="acc" onclick="mermaRapida()"><b>↩ Sobrante / merma</b><span>regresa del taller</span></button><button class="acc" onclick="ventaTienda()"><b>Venta en tienda</b><span>B-6</span></button><button class="acc" onclick="tabB3='b7';render()"><b>Material de cliente</b><span>B-7 tránsito</span></button><button class="acc" onclick="tabB3='despacho';render()"><b>Pedir envío</b><span>${porDesp} pendientes</span></button></div>
  <div class="kpis" style="margin-bottom:14px">${can('costos')?`<div class="kpi"><div class="l">Valor en bodega</div><div class="v">${Q0(valor)}</div><div class="n">sin contar B-7 (de clientes)</div></div>`:''}<div class="kpi"><div class="l">Bajo el mínimo</div><div class="v ${bajos.length?'down':''}">${bajos.length}</div></div><div class="kpi"><div class="l">Films y patrones fuera</div><div class="v">${prest}</div><div class="n">entregados al taller</div></div><div class="kpi"><div class="l">Material de clientes</div><div class="v">${S.transito.filter(x=>x.estado!=='Devuelto al cliente').length}</div><div class="n">en B-7</div></div></div>
  <div class="tabs" style="flex-wrap:wrap">${BTABS.map(([k,t])=>`<a class="${tabB3===k?'on':''}" onclick="tabB3='${k}';render()">${t}</a>`).join('')}</div>${BDESC[tabB3]?`<p class="sub" style="margin-top:-4px">${BDESC[tabB3]}</p>`:''}` + contenido(); };
function escanear2(v){ v=v.trim().toUpperCase(); const m=S.materiales.find(x=>x.bcode===v); if(m) return escanear(m.id); const p=S.patrones.find(x=>x.code===v); if(p){ tabB3='b4'; render(); return toast(`${p.code}: ${p.estado==='Prestado'?'entregado a '+p.quien:'en bodega'}`); } return escanear(v); }
const _etq = etiquetas;
etiquetas = function(){ _etq(); $('#modal .etqs').innerHTML = S.materiales.slice(0,8).map(m=>`<div class="etq">${barcode(m.bcode)}<b>${esc(m.nombre)}</b><span class="mut">${m.ancho}</span></div>`).join(''); };

/* ---------- Documentos: dónde caen todas las facturas ---------- */
let tabD='todos';
const DTIPO={emitida:['Facturas emitidas (FEL)','az'], proveedor:['Facturas de proveedores','gi'], envio:['Envíos (Birds, Cargo, Opus)','warn'], pago:['Comprobantes de pago','ok']};
V.documentos = () => { if(!(can('ventas')||can('bodega')||can('finanzas'))) return head('Documentos','Documentos','')+sinPermiso('Documentos');
  const ds=S.docs.filter(d=>tabD==='todos'||d.tipo===tabD); const rev=S.docs.filter(d=>d.estado==='Por revisar');
  const quien=d=>d.tipo==='envio'?COUR(d.de).nombre:d.de==='mi eelo'?'mi eelo':(S.proveedores.find(p=>p.id===d.de)||CLI(d.de)||{nombre:d.de}).nombre;
  return head('Un solo lugar','Documentos','Todas las facturas y comprobantes: se suben aquí (o caen en Drive) y el sistema los lee y los engancha a su pedido, OP o compra.') + ideas('documentos') +
  `<label class="drop no-print" id="drop"><input type="file" multiple style="display:none" onchange="subirDocs(this.files)"><b>Arrastra aquí facturas, guías o comprobantes</b><span>PDF, XML o foto · el sistema lee NIT, monto y fecha, y propone a qué pedido pertenece</span></label>
  ${rev.length?`<h2>Por revisar · ${rev.length}</h2><div class="decs">${rev.map(d=>`<div class="dec"><div><span class="tag ${DTIPO[d.tipo][1]}">${DTIPO[d.tipo][0]}</span><h3 style="margin:8px 0 2px">${d.nombre}</h3><div class="mut" style="font-size:.88rem">${quien(d)} · ${d.monto?Q0(d.monto)+' · ':''}${fd(d.fecha)} · ${d.archivo}${d.sug?`<br>¿Corresponde a <b>${d.sug}</b>?`:''}</div></div><div class="row"><span class="sp"></span><button class="btn" onclick="docOk('${d.id}',false)">Elegir otro</button><button class="btn pri" onclick="docOk('${d.id}',true)">Sí, enganchar</button></div></div>`).join('')}</div>`:''}
  <div class="tabs" style="margin-top:20px"><a class="${tabD==='todos'?'on':''}" onclick="tabD='todos';render()">Todos</a>${Object.entries(DTIPO).map(([k,[t]])=>`<a class="${tabD===k?'on':''}" onclick="tabD='${k}';render()">${t}</a>`).join('')}</div>
  <div class="g-2-1"><div>${tbar('tDoc','Buscar número, proveedor, pedido…')}<table class="t" id="tDoc"><tr><th>Documento</th><th>De</th><th>Fecha</th>${can('costos')||can('finanzas')?'<th class="num">Monto</th>':''}<th>Enganchado a</th><th>Estado</th></tr>${ds.map(d=>`<tr class="fila"><td><b>${d.nombre}</b><div class="mut" style="font-size:.75rem">${d.archivo}</div></td><td>${quien(d)}</td><td>${fd(d.fecha)}</td>${can('costos')||can('finanzas')?`<td class="num">${d.monto?Q0(d.monto):'—'}</td>`:''}<td>${d.ref}</td><td><span class="tag ${d.estado==='Enganchado'?'ok':'warn'}">${d.estado}</span></td></tr>`).join('')}</table></div>
  <div class="card"><h3>Dónde quedan en Drive</h3><div class="arbol">Drive › mi eelo › <b>Documentos</b><div>› Facturas emitidas (FEL) › 2026 › 11</div><div>› Facturas de proveedores › 2026 › 11</div><div>› Envíos › Birds · Cargo Expreso · Opus</div><div>› Comprobantes de pago › 2026 › 11</div></div><p class="mut" style="font-size:.8rem">El nombre del archivo se arma solo: <code class="code">2026-11-25_DTE-8841_ProveedorTelasA_Q1140.pdf</code>. La persona que factura en FEL sigue subiendo a su carpeta de siempre: esa carpeta se vigila y lo nuevo aparece aquí.</p></div></div>`; };
function subirDocs(files){ [...files].forEach((f,i)=>{ S.docs.unshift({id:'DOC-'+(500+S.docs.length),tipo:/xml/i.test(f.name)?'proveedor':'envio',nombre:f.name,de:'P2',para:'mi eelo',monto:0,ref:'—',fecha:HOY,estado:'Por revisar',sug:'OP26-044 (por monto y proveedor)',archivo:f.name}); }); save(); render(); toast(`${files.length} documento(s) recibidos · revisa a qué pertenecen`); }
function docOk(id, si){ const d=S.docs.find(x=>x.id===id); if(si){ d.estado='Enganchado'; d.ref=(d.sug||'').split(' ')[0]||d.ref; save(); render(); toast('Documento enganchado y archivado en Drive'); } else { const r=prompt('¿A qué pedido, OP o compra pertenece?','OP26-044'); if(r){ d.ref=r; d.estado='Enganchado'; save(); render(); } } }
document.addEventListener('dragover',e=>{ if(e.target.closest&&e.target.closest('#drop')){ e.preventDefault(); } });
document.addEventListener('drop',e=>{ if(e.target.closest&&e.target.closest('#drop')){ e.preventDefault(); subirDocs(e.dataTransfer.files); } });

/* ---------- Para Adrián: UX/UI ---------- */
const _adr = V.adrian;
V.adrian = () => _adr().replace('<h2>5 · Prioridad', `<h2>5 · Diseño UX/UI</h2>
<div class="grid2">
<div class="card"><h3>Con qué se conecta</h3><ul class="lista"><li>Es una herramienta interna del equipo. Se conecta con la tienda en Shopify (tema “Posible 2026”): pedidos, productos, inventario y clientes en línea fluyen solos entre los dos.</li><li>La base de clientes la maneja ventas; si más adelante se conecta con el sistema de donantes, es una exportación o integración, no un acceso.</li><li>Perfiles por <b>área</b> (ventas, bodega, finanzas, taller, diseño), nunca con nombres de personas: las personas cambian, las áreas se quedan.</li></ul></div>
<div class="card"><h3>Pantallas</h3><ul class="lista"><li>Una acción principal por pantalla (botón azul) y acciones rápidas arriba.</li><li>Buscador global siempre visible (atajo /) y buscador en cada tabla.</li><li>Los códigos (IN-TEL-003, OP26-041, B2B-GT-0001) se ven en todos lados y se pueden escanear.</li><li>Listas desplegables en lugar de texto libre donde haya opciones conocidas (clientes, materiales, mensajerías).</li><li>Estados con el mismo color en todo el sistema: verde ok · amarillo atención · rojo vencido/no llega · azul en proceso · coral = decisión.</li></ul></div>
<div class="card"><h3>Taller y bodega</h3><ul class="lista"><li>Pensado para celular o tablet: botones grandes, poco texto, escaneo.</li><li>Fotos y videos en el paso a paso; nada de párrafos largos.</li><li>Registrar avance en 2 toques: OP → etapa → cantidad.</li></ul></div>
<div class="card"><h3>Escritorio (ventas, finanzas)</h3><ul class="lista"><li>Tablas densas con filtros por pestañas y chips.</li><li>“Por decidir” como bandeja única: sí / no, con el dato que hace falta para decidir a la vista.</li><li>Todo mensaje a clientes o proveedores sale como borrador editable.</li><li>Guardado automático; deshacer en lugar de “¿estás seguro?”.</li></ul></div>
</div>
<p class="mut" style="font-size:.85rem">Visual: misma tipografía (Figtree), colores y menú de taller-nfc, para que se sienta una sola app. Textos en español, cortos y en segunda persona.</p>
<h2>6 · Prioridad`);

render();
