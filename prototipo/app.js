/* Prototipo del sistema mi eelo — lógica y pantallas (vanilla JS) */
const KEY = 'eelo-erp-proto-v4';
let S = load();
let rol = localStorage.getItem(KEY + '-rol') || 'majo';

function load(){ try{ const s = JSON.parse(localStorage.getItem(KEY)); if(s && s.fichas) return s; }catch(e){} return SEED(); }
function save(){ localStorage.setItem(KEY, JSON.stringify(S)); }
const $ = s => document.querySelector(s);
const R = () => ROLES[rol];
const can = k => R()[k];

/* ---------- utilidades ---------- */
const Q = n => 'Q ' + (Math.round(n*100)/100).toLocaleString('es-GT',{minimumFractionDigits:2, maximumFractionDigits:2});
const Q0 = n => 'Q ' + Math.round(n).toLocaleString('es-GT');
const num = (n,d=1) => (Math.round(n*10**d)/10**d).toLocaleString('es-GT');
const MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fd = s => { if(!s) return '—'; const [y,m,d]=s.split('-'); return `${+d} ${MES[m-1]}`; };
const dias = s => Math.round((new Date(s) - new Date(HOY))/864e5);
const M = id => S.materiales.find(x=>x.id===id);
const F = id => S.fichas.find(x=>x.id===id);
const C = id => S.clientes.find(x=>x.id===id) || {nombre:'—'};
const P = id => S.proveedores.find(x=>x.id===id) || {nombre:'—'};
const OPx = id => S.ops.find(x=>x.id===id);
const esc = s => String(s??'').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const CANAL = {
  'B2B':{pre:'B2B', tag:'', nombre:'Manufactura B2B', desc:'Empresas que nos encargan producción: private label, packaging, servicios.'},
  'Aliada':{pre:'ALI', tag:'az', nombre:'Tiendas aliadas', desc:'Tiendas que revenden mi eelo: mayoreo o consignación.'},
  'Shopify':{pre:'WEB', tag:'shop', nombre:'Tienda en línea', desc:'Personas que compran en mi-eelo.com (Shopify) o se suscribieron.'},
  'Tienda física':{pre:'TDA', tag:'gi', nombre:'Tienda física', desc:'Tiendita del taller, ferias y visitas.'}
};
const PAIS = {GT:'Guatemala', US:'Estados Unidos', AU:'Australia'};
const SEG_B2B = {1:'Fiel',2:'Frecuente',3:'Recurrente ocasional',4:'Compra única',5:'Prospecto'};
const SEG_CON = {0:'—',1:'Recurrente 3+',2:'Recurrente 2',3:'Compra única',4:'Suscriptor / lead'};
const segNombre = c => (c.canal==='B2B'||c.canal==='Aliada'?SEG_B2B:SEG_CON)[c.seg];
const codigo = c => `${CANAL[c.canal].pre}-${c.pais}-${String(parseInt(c.id.slice(1))).padStart(4,'0')}`;
const meses = ym => { if(!ym) return Infinity; const [y,m]=ym.split('-').map(Number); return (2026-y)*12 + (11-m); };
function estadoC(c){
  if(c.subtipo==='Anónimo') return ['Sin registro',''];
  if(!c.ultima) return c.canal==='Shopify'?['Suscriptor','az']:['Prospecto','az'];
  if(meses(c.desde)<=6) return ['Nuevo','gi'];
  if(meses(c.ultima)<=12) return ['Activo','ok'];
  return ['Inactivo','warn'];
}
const tagCanal = c => `<span class="tag ${CANAL[c]?CANAL[c].tag:c==='Tiendita'?'gi':''}">${CANAL[c]?CANAL[c].nombre:c}</span>`;
function costoMat(f){ return f.materiales.reduce((a,[m,q])=>a + q*M(m).costo, 0); }
function minutos(f){ return f.ops.reduce((a,o)=>a+o[1],0); }
function costoMO(f){ return minutos(f)/60*TARIFA_HORA; }
function costoU(f){ return costoMat(f)+costoMO(f); }
function etapasDe(f){ const out=[]; f.ops.forEach(o=>{ if(!out.includes(o[2])) out.push(o[2]); }); return out; }
function reqOP(op){ const f=F(op.ficha); return f.materiales.map(([m,q])=>{ const tot=q*op.qty*1.05; return {m:M(m), q, tot, falta:Math.max(0, tot - (op.despachado?Infinity:M(m).stock))}; }); }
function avanceOP(op){ const et=etapasDe(F(op.ficha)); const done=et.reduce((a,e)=>a+Math.min(op.avance[e]||0,op.qty),0); return done/(et.length*op.qty); }
function estadoOP(op){
  if(op.cerrada) return ['Cerrada','ok'];
  const fin = (op.avance.Empaque||0) >= op.qty;
  if(fin) return ['Lista para entregar','ok'];
  if(dias(op.entrega) < 0) return ['Atrasada '+(-dias(op.entrega))+' d','bad'];
  if(!op.despachado) return ['Por iniciar','az'];
  if(dias(op.entrega) <= 5) return ['Entrega en '+dias(op.entrega)+' d','warn'];
  return ['En proceso','az'];
}
function totalPedido(p){ return p.items.reduce((a,[f,q,pr])=>a+q*pr,0); }
function estadoStock(m){ if(m.stock<=0) return ['Agotado','bad']; if(m.stock<m.min) return ['Bajo mínimo','warn']; return ['OK','ok']; }

function toast(t){ const el=$('#toast'); el.textContent=t; el.classList.add('on'); clearTimeout(toast._t); toast._t=setTimeout(()=>el.classList.remove('on'),2600); }
function modal(html, onOk){
  $('#modal').innerHTML = html + `<div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" data-ok>Guardar</button></div>`;
  $('#modalBg').classList.add('open');
  $('#modal [data-x]').onclick = closeModal;
  $('#modal [data-ok]').onclick = () => { if(onOk($('#modal'))!==false) closeModal(); };
}
function closeModal(){ $('#modalBg').classList.remove('open'); }
$('#modalBg').addEventListener('click', e=>{ if(e.target.id==='modalBg') closeModal(); });

/* ---------- íconos ---------- */
const I = {
  inicio:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  mapa:'<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7 6h10M6 8l5 8M18 8l-5 8"/>',
  fichas:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  muestras:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="4"/>',
  ops:'<path d="M4 20V9l5 3V9l5 3V9l6 3v8z"/><path d="M4 20h16"/>',
  bodega:'<path d="M3 8l9-5 9 5v12H3z"/><path d="M8 20v-7h8v7"/>',
  ventas:'<path d="M4 4h2l2 12h11l2-8H7"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>',
  donaciones:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
  clientes:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 15c3 0 5 2 5 4"/>',
  cotizador:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h8"/>',
  calendario:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  finanzas:'<rect x="3" y="6" width="18" height="13" rx="1"/><path d="M16 12h2"/><path d="M3 10h18"/>',
  proveedores:'<path d="M3 7h11v10H3zM14 10h4l3 3v4h-7"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/>',
  biblioteca:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M10 9l5 3-5 3z"/>',
  monitor:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  participantes:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',
  interesadxs:'<circle cx="10" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 7-6 2 0 3 .4 4 1M18 14v6M15 17h6"/>',
  manufactura:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><circle cx="12" cy="16" r="3"/>',
  nomina:'<rect x="3" y="6" width="18" height="13" rx="1"/><path d="M16 13h2"/>',
  sheets:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  accesos:'<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
  terminal:'<path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M7 12h10"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', print:'<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>'
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${I[k]||''}</svg>`;

/* ---------- navegación ---------- */
const NAV = [
  ['inicio','Inicio'],['mapa','Mapa del sistema'],['fichas','Fichas técnicas'],['muestras','Muestras · OM'],['ops','Producción · OP'],
  ['bodega','Bodega','bodega'],['serigrafia','Serigrafía · DTF','bodega'],['ventas','Ventas','ventas'],['clientes','Clientes','clientesVer'],['cotizador','Cotizador','ventas'],
  ['calendario','Calendario'],['finanzas','Finanzas','finanzas'],['proveedores','Proveedores','prov'],['biblioteca','Biblioteca']
];
const EXIST = [
  ['monitor','Monitor en vivo'],['participantes','Participantes'],['interesadxs','Interesadxs'],['manufactura','Manufactura'],
  ['nomina','Nómina'],['sheets','Google Sheets'],['accesos','Accesos'],['terminal','Terminal QR']
];
const permite = p => !p || (p==='prov' ? (can('bodega')||can('finanzas')) : p==='clientesVer' ? can('ventas') : p==='docs' ? (can('ventas')||can('bodega')||can('finanzas')) : can(p));

function renderNav(route){
  const base = route.split('/')[0];
  let h = '<span class="navgrp">Nuevo</span>';
  NAV.forEach(([k,t,p]) => { if(permite(p)) h += `<a href="#${k}" class="${base===k||(base==='ficha'&&k==='fichas')||(base==='op'&&k==='ops')||(base==='cliente'&&k==='clientes')?'on':''}">${ic(k)}<span>${t}</span><i class="nuevo"></i></a>`; });
  h += '<span class="navsep"></span><span class="navgrp">Ya existe</span>';
  h += `<a href="#existe" class="ext ${base==='existe'?'on':''}" title="Asistencia, participantes, manufactura, nómina…">${ic('monitor')}<span>taller-nfc (8)</span></a>`;
  $('#nav').innerHTML = h;
}

const IDEAS = {
  inicio:[['Finanzas','Espacio para KPIs'],['Pizarra','Planificación diaria'],['Ventas','Indicadores comerciales']],
  fichas:[['Taller','Dibujos técnicos de cada artículo'],['Taller','Tiempos estándar por operación'],['Serigrafía','Listado de materiales por artículo'],['Diseño','Muestras: tener el paso a paso'],['Serigrafía','Medidas de un color de pintura'],['Serigrafía','Codificación / registro de colores']],
  muestras:[['Coordinación','Registro de nuevos diseños'],['Coordinación','OM con imagen e instrucciones'],['Post-it','Innovación en el desarrollo de nuevos productos']],
  ops:[['Coordinación','OP con imagen e instrucciones'],['Taller','Cantidades producidas por artículo y mes'],['Serigrafía','Calendario de entregas de producciones'],['Bodega','Historial de consumos por producción'],['Ventas','Control de calidad en la línea'],['Post-it','Producciones más fluidas']],
  bodega:[['Bodega','Unificar controles de bodega'],['Bodega','Despacho, devolución sobrante, merma, costo'],['Bodega','Características de materiales'],['Serigrafía','Conteo del DTF que entra y sobra'],['Ventas','Stock para ofertar al instante']],
  ventas:[['Ventas','Formatos centralizados: OP, OM, factura, invoice, envío'],['Coordinación','Producciones entregadas al año por cliente'],['Ventas','Mensajes automáticos a clientes']],
  donaciones:[['Ventas','Base compartida con el equipo de donación'],['Ventas','Dividida por nombre y región']],
  clientes:[['Ventas','Código de cliente · nuevo o de siempre'],['Ventas','Registro de clientes: código, país, contacto'],['Serigrafía','Clientes frecuentes y su pedido'],['Taller','Mapa de ubicación de clientes'],['Taller','Buzón de comentarios de clientes']],
  cotizador:[['Ventas','Calculadora centralizada'],['Ventas','Costos conectados: mano de obra, materia, diseño'],['Diseño','Consumos automáticos de cada artículo']],
  calendario:[['Pizarra','Colecciones: 8M · Día de las Madres · 25N'],['Planificación 2027','Corte → serigrafía → costura, hacia atrás'],['Diseño','Calendario de redes']],
  finanzas:[['Finanzas','Dashboard flujo de dinero'],['Finanzas','Caja chica abierta'],['Finanzas','Espacio para KPIs']],
  proveedores:[['Finanzas','Mapeo de proveedores / BD'],['Finanzas','Data de proveedores']],
  biblioteca:[['Taller','Videos de procedimientos y mantenimiento preventivo'],['Post-it','Conocimiento previo para las actividades']]
};
const ideas = k => (IDEAS[k]||[]).length ? `<details class="ideas-d no-print"><summary>Ideas del equipo · ${IDEAS[k].length}</summary><div class="ideas">${IDEAS[k].map(([q,t])=>`<span class="idea"><b>${q}</b> · ${t}</span>`).join('')}</div></details>` : '';
const head = (eti, t, sub, acciones='') => `<div class="head"><div><div class="eti">${eti}</div><h1>${t}</h1><p class="sub">${sub}</p></div><span class="sp"></span><div class="row">${acciones}</div></div>`;
const sinPermiso = q => `<div class="lock">${ic('lock')} ${q} no se muestra para el perfil “${R().nombre}”.</div>`;

/* ---------- dibujo técnico ---------- */
function plano(f, small){
  const {ancho:a, alto:h, fuelle:g, asa} = f.medidas;
  if(small){
    const s=30/Math.max(a,h); const w=a*s, hh=h*s;
    return `<svg viewBox="0 0 44 44"><rect x="${22-w/2}" y="${40-hh}" width="${w}" height="${hh}" fill="#fff" stroke="#385568" stroke-width="1.3"/>${asa?`<path d="M${22-w/4} ${40-hh} q0 -9 ${w/4} -9 q${w/4} 0 ${w/4} 9" fill="none" stroke="#385568" stroke-width="1.3"/>`:''}</svg>`;
  }
  const s = 210/Math.max(a, h+ (asa?asa*0.18:0)); const W=a*s, H=h*s, G=g*s, x0=40, y0=60+ (asa?Math.min(asa*s*0.25,50):10);
  const hy = y0, hw = W*0.32, hh = Math.min(asa*s*0.25, 50);
  let svg = `<svg viewBox="0 0 ${x0+W+ (G?G+70:40)} ${y0+H+50}" font-family="Figtree,Arial" font-size="11" fill="#3a3a3a">
  <defs><marker id="ar" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L6 3L0 6z" fill="#E89777"/></marker></defs>
  <rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="#fff" stroke="#385568" stroke-width="1.6"/>
  <rect x="${x0+6}" y="${y0+6}" width="${W-12}" height="${H-12}" fill="none" stroke="#385568" stroke-width=".6" stroke-dasharray="3 3"/>`;
  if(asa) svg += `<path d="M${x0+W/2-hw/2} ${hy} C${x0+W/2-hw/2} ${hy-hh} ${x0+W/2+hw/2} ${hy-hh} ${x0+W/2+hw/2} ${hy}" fill="none" stroke="#385568" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
  if(f.tecnica && !/Sin impresión/.test(f.tecnica)) svg += `<rect x="${x0+W*0.27}" y="${y0+H*0.22}" width="${W*0.46}" height="${H*0.38}" fill="#fbe9e0" stroke="#E89777" stroke-dasharray="4 3"/><text x="${x0+W/2}" y="${y0+H*0.42}" text-anchor="middle" fill="#a5532f" font-size="10">${/Serigraf/.test(f.tecnica)?'serigrafía':'DTF'}</text>`;
  svg += `<line x1="${x0}" y1="${y0+H+18}" x2="${x0+W}" y2="${y0+H+18}" stroke="#E89777" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${x0+W/2}" y="${y0+H+34}" text-anchor="middle">${a} cm</text>
  <line x1="${x0-16}" y1="${y0}" x2="${x0-16}" y2="${y0+H}" stroke="#E89777" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${x0-22}" y="${y0+H/2}" text-anchor="middle" transform="rotate(-90 ${x0-22} ${y0+H/2})">${h} cm</text>`;
  if(G){ const sx=x0+W+40; svg += `<rect x="${sx}" y="${y0}" width="${G}" height="${H}" fill="#f5f8fa" stroke="#385568" stroke-width="1.4"/><text x="${sx+G/2}" y="${y0-8}" text-anchor="middle" font-size="10" fill="#7a7672">lateral</text><line x1="${sx}" y1="${y0+H+18}" x2="${sx+G}" y2="${y0+H+18}" stroke="#E89777" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${sx+G/2}" y="${y0+H+34}" text-anchor="middle">${g} cm</text>`; }
  if(asa) svg += `<text x="${x0+W/2}" y="${y0-hh-6}" text-anchor="middle" font-size="10" fill="#7a7672">asa ${asa} cm</text>`;
  return svg + '</svg>';
}

/* ---------- pantallas ---------- */
const V = {};

V.inicio = () => {
  const nov = S.ventasMes[S.ventasMes.length-1], oct = S.ventasMes[S.ventasMes.length-2];
  const tot = o => o.B2B+o.Shopify+o.Tiendita;
  const var_ = Math.round((tot(nov)/tot(oct)-1)*100);
  const abiertas = S.ops.filter(o=>!o.cerrada);
  const semana = abiertas.filter(o=>dias(o.entrega)<=7);
  const bajos = S.materiales.filter(m=>m.stock<m.min);
  const atras = abiertas.filter(o=>dias(o.entrega)<0 && (o.avance.Empaque||0)<o.qty);
  const sinFac = S.pedidos.filter(p=>p.canal!=='Tiendita' && !p.factura && p.pago!=='Pendiente');
  const alertas = [
    ...atras.map(o=>['bad',`${o.id} atrasada ${-dias(o.entrega)} días · ${F(o.ficha).nombre} para ${C(o.cliente).nombre}`,'#op/'+o.id]),
    ...bajos.map(m=>['warn',`${m.nombre}: quedan ${num(m.stock)} ${m.unidad} (mínimo ${m.min})`,'#bodega']),
    ...(can('ventas')? sinFac.map(p=>['warn',`Pedido ${p.id} cobrado sin factura en Drive`,'#ventas']) : []),
    ...(can('ventas')? S.pedidos.filter(p=>p.pago==='Pendiente').map(p=>['az',`${C(p.cliente).nombre}: anticipo pendiente de ${p.id}`,'#ventas']) : [])
  ];
  return head('Resumen','Buenos días, equipo',`Jueves 26 de noviembre · así va mi eelo hoy`, `<button class="btn" onclick="openAsk('¿Qué hacemos hoy en el taller?')">Plan de hoy</button>`) + ideas('inicio') +
  `<div class="kpis">
    ${can('ventas')?`<div class="kpi"><div class="l">Ventas de noviembre</div><div class="v">${Q0(tot(nov))}</div><div class="n"><span class="${var_>=0?'up':'down'}">${var_>=0?'▲':'▼'} ${Math.abs(var_)} %</span> vs. octubre · 3 canales</div></div>`:''}
    <div class="kpi"><div class="l">Producciones abiertas</div><div class="v">${abiertas.length} <small>OP</small></div><div class="n">${abiertas.reduce((a,o)=>a+o.qty,0)} piezas en total</div></div>
    <div class="kpi"><div class="l">Entregas en 7 días</div><div class="v">${semana.length}</div><div class="n">${semana.map(o=>o.id).join(' · ')||'—'}</div></div>
    <div class="kpi"><div class="l">En el taller ahora</div><div class="v">5 <small>personas</small></div><div class="n">dato de taller-nfc</div></div>
  </div>
  <div class="g-2-1" style="margin-top:16px">
    <div class="card">${can('ventas')? `<div class="row"><h3>Ventas por canal</h3><span class="sp"></span><span class="tag">B2B</span><span class="tag shop">Shopify</span><span class="tag gi">Tiendita</span></div>${chartVentas()}` : `<h3>Producción por mes</h3>${sinPermiso('Ventas')}`}</div>
    <div class="card"><h3>Alertas</h3>${alertas.length? alertas.map(([c,t,h])=>`<a href="${h}" style="display:flex;gap:8px;padding:8px 0;border-bottom:1px solid #eee;text-decoration:none;font-size:.88rem"><span class="tag ${c}" style="flex:none">●</span><span>${t}</span></a>`).join('') : '<p class="mut">Todo en orden.</p>'}</div>
  </div>
  <div class="grid2" style="margin-top:16px">
    <div><h2 style="margin-top:6px">Productos más vendidos · noviembre</h2>${tablaTop(5)}</div>
    <div><h2 style="margin-top:6px">Hoy en el taller</h2>${planHoy()}</div>
  </div>`;
};

function chartVentas(){
  const d=S.ventasMes, max=Math.max(...d.map(o=>o.B2B+o.Shopify+o.Tiendita)); const W=560,H=200,bw=56,gap=(W-40-d.length*bw)/(d.length-1);
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H+30}">`;
  [0,.5,1].forEach(t=>{ const y=H-t*(H-10); s+=`<line x1="40" x2="${W}" y1="${y}" y2="${y}" stroke="#eee"/><text x="34" y="${y+4}" font-size="10" text-anchor="end" fill="#999">${Math.round(max*t/1000)}k</text>`; });
  d.forEach((o,i)=>{ let y=H; const x=40+i*(bw+gap);
    [['B2B','#385568'],['Shopify','#7fa36a'],['Tiendita','#E89777']].forEach(([k,c])=>{ const hh=o[k]/max*(H-10); y-=hh; s+=`<rect x="${x}" y="${y}" width="${bw}" height="${hh}" fill="${c}"><title>${k}: ${Q0(o[k])}</title></rect>`; });
    s+=`<text x="${x+bw/2}" y="${H+18}" font-size="11" text-anchor="middle" fill="#7a7672">${o.mes}</text>`; });
  return s+'</svg>';
}
function topProductos(){
  const m={}; S.pedidos.filter(p=>p.fecha>='2026-11-01').forEach(p=>p.items.forEach(([f,q,pr])=>{ m[f]=m[f]||{u:0,q:0,canales:new Set()}; m[f].u+=q; m[f].q+=q*pr; m[f].canales.add(p.canal); }));
  return Object.entries(m).map(([f,v])=>({f:F(f),...v})).sort((a,b)=>b.q-a.q);
}
function tablaTop(n){
  return `<table class="t"><tr><th>Producto</th><th>Canales</th><th class="num">Unidades</th>${can('ventas')?'<th class="num">Venta</th>':''}</tr>${topProductos().slice(0,n).map(r=>`<tr class="click" onclick="go('ficha/${r.f.id}')"><td>${r.f.nombre}</td><td>${[...r.canales].map(c=>`<span class="tag ${c==='Shopify'?'shop':c==='Tiendita'?'gi':''}">${c}</span>`).join(' ')}</td><td class="num">${r.u}</td>${can('ventas')?`<td class="num">${Q0(r.q)}</td>`:''}</tr>`).join('')}</table>`;
}
function planHoy(){
  const rows=[]; S.ops.filter(o=>!o.cerrada && o.despachado).forEach(o=>{ const f=F(o.ficha); const et=etapasDe(f); const cur=et.find(e=>(o.avance[e]||0)<o.qty); if(!cur) return; const falta=o.qty-(o.avance[cur]||0); const minE=f.ops.filter(x=>x[2]===cur).reduce((a,x)=>a+x[1],0); rows.push({o,f,cur,falta,h:falta*minE/60}); });
  rows.sort((a,b)=>dias(a.o.entrega)-dias(b.o.entrega));
  return `<table class="t"><tr><th>Etapa</th><th>Qué</th><th class="num">Piezas</th><th class="num">Horas</th></tr>${rows.map(r=>`<tr class="click" onclick="go('op/${r.o.id}')"><td><span class="tag az">${r.cur}</span></td><td>${r.f.nombre} <span class="mut">· ${r.o.id}</span></td><td class="num">${r.falta}</td><td class="num">${num(r.h)}</td></tr>`).join('')}</table><p class="note">Las horas salen de los tiempos estándar de cada ficha técnica. Con la asistencia de taller-nfc se compara con las horas reales.</p>`;
}

V.mapa = () => head('Cómo se conecta','Mapa del sistema','Cada pedido recorre el sistema una sola vez. La ficha técnica alimenta todo lo demás.') +
`<div class="flow">
  ${[['clientes','Cliente','registro único con historial'],['cotizador','Cotización','calcula con la ficha: materiales + mano de obra + diseño'],['muestras','OM · muestra','si es diseño nuevo; al aprobarse crea la ficha'],['ops','OP','ficha × cantidad = materiales y tiempos'],['bodega','Bodega','reserva, despacha, recibe sobrante'],['ops','Taller','corte → serigrafía/DTF → costura → calidad'],['ventas','Entrega y cobro','envío, factura FEL desde Drive, pago']].map(([h,t,s],i)=>`${i?'<span class="arrow">→</span>':''}<a class="fstep" href="#${h}"><b>${t}</b><small>${s}</small></a>`).join('')}
</div>
<div class="flow" style="margin-top:6px"><a class="fstep core" href="#fichas" style="flex:3"><b>Ficha técnica · el corazón</b><small>plano, medidas, materiales por pieza, operaciones con tiempo estándar, paso a paso con video, colores de serigrafía y medidas de DTF. La usan la cotización, la OP, la bodega, los costos y el taller.</small></a></div>
<h2>Con qué se conecta</h2>
<div class="grid3">
  <div class="fstep ext"><b>taller-nfc (ya existe)</b><small>Asistencia y horas → planificación diaria y costo real.<br>Categorías y tarifas → mano de obra de la ficha.<br>Entregas por pieza de Manufactura → avance de la OP.</small></div>
  <div class="fstep ext"><b>Shopify</b><small>Pedidos en línea entran solos a Ventas.<br>El stock de producto terminado se sincroniza.<br>Cada producto de Shopify apunta a su ficha técnica.</small></div>
  <div class="fstep ext"><b>Drive · facturas FEL</b><small>La factura se sigue haciendo en FEL y se sube a la carpeta de siempre.<br>El sistema la lee y la engancha a su pedido por NIT y monto.</small></div>
</div>
<h2>Quién ve qué</h2>
<table class="t"><tr><th>Perfil</th><th>Ventas</th><th>Costos</th><th>Bodega</th><th>Finanzas</th><th>Base donaciones</th></tr>${Object.values(ROLES).map(r=>`<tr><td>${r.nombre}</td>${['ventas','costos','bodega','finanzas','donaciones'].map(k=>`<td>${r[k]?'<span class="tag ok">sí</span>':'<span class="tag">no</span>'}</td>`).join('')}</tr>`).join('')}</table>
<p class="note">Cambia el perfil arriba (“Ver como”) para ver cómo cambia cada pantalla.</p>`;

/* fichas */
V.fichas = () => head('Producto','Fichas técnicas','Una ficha por artículo. Todo lo demás se calcula desde aquí.', `<button class="btn" onclick="go('muestras')">Viene de una muestra aprobada</button>`) + ideas('fichas') +
`<table class="t"><tr><th></th><th>Artículo</th><th>Línea</th><th>Versión</th><th class="num">Minutos</th>${can('costos')?'<th class="num">Costo unitario</th>':''}<th>Shopify</th></tr>
${S.fichas.map(f=>`<tr class="click" onclick="go('ficha/${f.id}')"><td style="width:56px"><div class="thumb">${plano(f,true)}</div></td><td><b>${f.nombre}</b><div class="mut" style="font-size:.8rem">${f.id} · ${f.medidas.ancho}×${f.medidas.alto}${f.medidas.fuelle?'×'+f.medidas.fuelle:''} cm</div></td><td>${f.linea}</td><td><span class="tag ok">${f.version} · ${f.estado}</span></td><td class="num">${num(minutos(f))}</td>${can('costos')?`<td class="num">${Q(costoU(f))}</td>`:''}<td>${f.shopify?`<span class="tag shop">${f.shopify.sku}</span>`:'<span class="mut">—</span>'}</td></tr>`).join('')}</table>`;

V.ficha = id => { const f=F(id); if(!f) return '<p>No existe.</p>';
  const usos = S.ops.filter(o=>o.ficha===id);
  return `<a href="#fichas" class="mut no-print" style="font-size:.85rem">← Fichas técnicas</a>` +
  head(f.id+' · '+f.linea, f.nombre, `Versión ${f.version} · ${f.estado} · colores: ${f.colores.join(', ')}`, `<button class="btn" onclick="window.print()">${ic('print')} Imprimir ficha</button>${can('ventas')?`<button class="btn pri" onclick="cot.ficha='${f.id}';go('cotizador')">Cotizar este artículo</button>`:''}`) + ideas('fichas') +
  `<div class="ficha-top"><div class="plano">${plano(f)}</div>
   <div class="card"><h3>Datos técnicos</h3><dl class="kv">
    <dt>Medidas</dt><dd>${f.medidas.ancho} × ${f.medidas.alto} cm${f.medidas.fuelle?` · fuelle ${f.medidas.fuelle} cm`:''}${f.medidas.asa?` · asa ${f.medidas.asa} cm`:''}</dd>
    <dt>Impresión</dt><dd>${f.tecnica}</dd>
    <dt>Tiempo estándar</dt><dd>${num(minutos(f))} min por pieza</dd>
    <dt>Shopify</dt><dd>${f.shopify?`<span class="tag shop">${f.shopify.sku}</span> ${can('ventas')?Q0(f.shopify.precio):''} · ${f.shopify.stock} en stock`:'No se vende en línea'}</dd>
    <dt>Producciones</dt><dd>${usos.length? usos.map(o=>`<a href="#op/${o.id}">${o.id}</a>`).join(' · ') : '—'}</dd>
   </dl>
   ${can('costos')?`<h3 style="margin-top:16px">Costo por pieza</h3><dl class="kv"><dt>Materiales</dt><dd>${Q(costoMat(f))}</dd><dt>Mano de obra</dt><dd>${Q(costoMO(f))} <span class="mut">(${num(minutos(f))} min × ${Q(TARIFA_HORA)}/h)</span></dd><dt><b>Total</b></dt><dd><b>${Q(costoU(f))}</b></dd></dl>`:`<div style="margin-top:14px">${sinPermiso('El costo')}</div>`}
   </div></div>
   <div class="grid2"><div><h2>Materiales por pieza</h2><table class="t"><tr><th>Material</th><th class="num">Cantidad</th><th>Ancho / medida</th>${can('costos')?'<th class="num">Costo</th>':''}</tr>${f.materiales.map(([m,q])=>{const x=M(m);return `<tr><td><span class="swatch" style="background:${x.color}"></span>${x.nombre}</td><td class="num">${num(q,3)} ${x.unidad}</td><td class="mut">${x.ancho}</td>${can('costos')?`<td class="num">${Q(q*x.costo)}</td>`:''}</tr>`;}).join('')}</table></div>
   <div><h2>Operaciones y tiempos</h2><table class="t"><tr><th>Operación</th><th>Etapa</th><th class="num">Min/pieza</th></tr>${f.ops.map(o=>`<tr><td>${o[0]}</td><td><span class="tag az">${o[2]}</span></td><td class="num">${num(o[1])}</td></tr>`).join('')}<tfoot><tr><td colspan="2">Total</td><td class="num">${num(minutos(f))}</td></tr></tfoot></table></div></div>
   <h2>Paso a paso</h2><div class="card"><ol class="pasos">${f.pasos.map((p,i)=>`<li><span>${p}</span><div class="vid">${i%2?'foto':'video'}</div></li>`).join('')}</ol></div>
   <p class="note">Cuando una muestra (OM) se aprueba, se convierte en ficha. Si cambia algo, se crea una versión nueva (v3 → v4) y las OP viejas guardan la versión con la que se hicieron.</p>`;
};

/* muestras */
const ETAPAS_OM = ['Idea','Diseño','Muestra en taller','Revisión cliente','Aprobada'];
V.muestras = () => head('Desarrollo de producto','Muestras · OM','Desde la idea hasta la ficha técnica aprobada.', `<button class="btn pri" onclick="nuevaOM()">${ic('plus')} Nueva muestra</button>`) + ideas('muestras') +
`<div class="kanban">${ETAPAS_OM.map(e=>`<div class="col"><h3>${e}</h3>${S.muestras.filter(m=>m.etapa===e).map(m=>`<div class="kcard"><span class="mut" style="font-size:.75rem">${m.id}</span><b>${m.nombre}</b><span class="mut">${m.cliente?C(m.cliente).nombre:'Colección propia'} · ${m.resp}</span><div style="font-size:.8rem;margin-top:4px">${esc(m.nota)}</div>${e!=='Aprobada'?`<button class="btn sm" style="margin-top:8px" onclick="avanzaOM('${m.id}')">Siguiente etapa →</button>`:''}</div>`).join('')}</div>`).join('')}</div>
<p class="note">Al pasar a “Aprobada”, el sistema crea la ficha técnica con lo que se registró en la muestra (medidas, materiales, pasos, fotos), lista para cotizar y producir.</p>`;
function avanzaOM(id){ const m=S.muestras.find(x=>x.id===id); const i=ETAPAS_OM.indexOf(m.etapa); m.etapa=ETAPAS_OM[i+1]; if(m.etapa==='Aprobada'){ m.nota='Pasó a ficha técnica (borrador)'; toast('Muestra aprobada → se crea la ficha técnica en borrador'); } save(); render(); }
function nuevaOM(){ modal(`<h3>Nueva muestra</h3><div class="field"><label>Nombre</label><input id="omN" value="Tote colección 8M"></div><div class="field"><label>Cliente</label><select id="omC"><option value="">Colección propia</option>${S.clientes.filter(c=>c.canal==='B2B'||c.canal==='Aliada').map(c=>`<option value="${c.id}">${c.nombre}</option>`).join('')}</select></div><div class="field"><label>Responsable</label><input id="omR" value="Diseño"></div><div class="field"><label>Nota / referencia</label><textarea id="omT">Foto de referencia en Drive</textarea></div>`, el=>{ S.seq.om++; S.muestras.push({id:'OM26-0'+S.seq.om, nombre:el.querySelector('#omN').value, cliente:el.querySelector('#omC').value||null, etapa:'Idea', resp:el.querySelector('#omR').value, nota:el.querySelector('#omT').value}); save(); render(); toast('Muestra creada'); }); }

/* OP */
V.ops = () => { const abiertas=S.ops.filter(o=>!o.cerrada).sort((a,b)=>a.entrega.localeCompare(b.entrega));
  return head('Producción','Órdenes de producción','Cada OP sale de un pedido o de una colección y hereda todo de su ficha técnica.', can('ventas')?`<button class="btn pri" onclick="go('cotizador')">${ic('plus')} Nueva OP desde cotización</button>`:'') + ideas('ops') +
  `<table class="t"><tr><th>OP</th><th>Artículo</th><th>Para</th><th class="num">Piezas</th><th>Avance</th><th>Entrega</th><th>Estado</th><th>Resp.</th></tr>
  ${abiertas.concat(S.ops.filter(o=>o.cerrada)).map(o=>{ const [t,c]=estadoOP(o); const p=avanceOP(o); return `<tr class="click" onclick="go('op/${o.id}')"><td><b>${o.id}</b></td><td>${F(o.ficha).nombre}</td><td>${C(o.cliente).nombre}${o.coleccion?` <span class="tag gi">${o.coleccion}</span>`:''}</td><td class="num">${o.qty}</td><td style="min-width:120px"><div class="bar"><i style="width:${p*100}%"></i></div><span class="mut" style="font-size:.75rem">${Math.round(p*100)} %</span></td><td>${fd(o.entrega)}</td><td><span class="tag ${c}">${t}</span></td><td>${o.resp}</td></tr>`; }).join('')}</table>
  <h2>Producido por artículo · 2026</h2><div class="card">${chartProducido()}</div>`;
};
function chartProducido(){ const d=[['mamaTote',[0,40,0,60,0,120,0,80,30,0,120]],['Bolsa de empaque',[0,0,200,0,0,300,0,0,500,0,182]],['Gabacha Coco',[10,0,0,0,25,0,0,0,0,10,0]],['Guatemala Stamp',[30,0,0,40,0,0,0,0,0,0,35]]];
  const cols=['#385568','#E89777','#95ADA8','#D2837A']; const W=700,H=160, max=500; let s=`<svg class="chart" viewBox="0 0 ${W} ${H+40}">`;
  for(let i=0;i<11;i++){ const x=40+i*60; s+=`<text x="${x+24}" y="${H+16}" font-size="10" text-anchor="middle" fill="#999">${MES[i]}</text>`; d.forEach(([n,v],j)=>{ const h=v[i]/max*H; if(h) s+=`<rect x="${x+j*12}" y="${H-h}" width="11" height="${h}" fill="${cols[j]}"><title>${n}: ${v[i]}</title></rect>`; }); }
  d.forEach(([n],j)=>{ s+=`<rect x="${40+j*150}" y="${H+28}" width="10" height="10" fill="${cols[j]}"/><text x="${54+j*150}" y="${H+37}" font-size="11" fill="#555">${n}</text>`; });
  return s+'</svg>'; }

V.op = id => { const o=OPx(id); if(!o) return '<p>No existe.</p>'; const f=F(o.ficha); const et=etapasDe(f); const [t,c]=estadoOP(o); const req=reqOP(o);
  const cur=et.find(e=>(o.avance[e]||0)<o.qty);
  const ped=S.pedidos.find(p=>p.id===o.pedido);
  let costos='';
  if(can('costos')){ const cotU = ped? ped.items[0][2] : null; const matReal=req.reduce((a,r)=>a+r.tot*r.m.costo,0)/o.qty*(1+(o.rechazadas||0)/o.qty); const real=matReal+costoMO(f)*(1+(o.rechazadas||0)/o.qty);
    costos=`<div class="card"><h3>Costo de esta OP</h3><dl class="kv"><dt>Costo estándar</dt><dd>${Q(costoU(f))} / pieza</dd><dt>Costo real hasta hoy</dt><dd>${Q(real)} / pieza <span class="mut">(incluye ${o.rechazadas||0} rechazadas y 5 % de merma)</span></dd>${cotU?`<dt>Precio cotizado</dt><dd>${Q(cotU)} / pieza · margen ${Math.round((1-real/cotU)*100)} %</dd>`:''}</dl></div>`; }
  return `<a href="#ops" class="mut no-print" style="font-size:.85rem">← Producción</a>` +
  head(`Orden de producción · ${ped?'Pedido '+ped.id:'Stock / colección'}`, `${o.id} · ${f.nombre}`, `${o.qty} piezas para ${C(o.cliente).nombre} · entrega ${fd(o.entrega)} · responsable ${o.resp}`, `<span class="tag ${c}" style="font-size:.85rem;padding:5px 12px">${t}</span><button class="btn" onclick="window.print()">${ic('print')} Imprimir OP</button>`) +
  `<div class="etapas">${et.map(e=>{ const n=Math.min(o.avance[e]||0,o.qty); return `<div class="etapa ${n>=o.qty?'done':e===cur?'cur':''}"><div class="eti">${e}</div><div class="n">${n}<span class="mut" style="font-size:.9rem;font-weight:400"> / ${o.qty}</span></div><div class="bar ${e===cur?'gi':''}"><i style="width:${n/o.qty*100}%"></i></div>${!o.cerrada&&o.despachado&&n<o.qty?`<button class="btn sm no-print" style="margin-top:8px" onclick="avance('${o.id}','${e}')">+ Registrar</button>`:''}</div>`; }).join('')}</div>
  <p class="note no-print">En el sistema real, <b>Costura</b> y <b>Calidad</b> se llenan solas desde Manufactura de taller-nfc: cuando se anota una entrega por pieza, se elige la OP en lugar del cliente. Las rechazadas (${o.rechazadas||0}) quedan registradas para control de calidad.</p>
  <div class="g-2-1" style="margin-top:6px"><div>
    <h2>Materiales para esta OP</h2>
    <table class="t"><tr><th>Material</th><th class="num">Por pieza</th><th class="num">Total + 5 %</th><th class="num">En bodega</th><th>Estado</th></tr>
    ${req.map(r=>`<tr><td><span class="swatch" style="background:${r.m.color}"></span>${r.m.nombre}</td><td class="num">${num(r.q,3)}</td><td class="num">${num(r.tot,2)} ${r.m.unidad}</td><td class="num">${num(r.m.stock,2)}</td><td>${o.despachado?'<span class="tag ok">Despachado</span>':r.falta>0?`<span class="tag bad">Faltan ${num(r.falta,2)}</span>`:'<span class="tag ok">Alcanza</span>'}</td></tr>`).join('')}</table>
    <div class="row no-print" style="margin-top:10px">${!o.despachado?`<button class="btn pri" onclick="despachar('${o.id}')">Bodega: despachar materiales</button>${req.some(r=>r.falta>0)?`<button class="btn" onclick="toast('Se arma el pedido al proveedor con lo que falta')">Pedir lo que falta</button>`:''}`:''}${o.despachado&&!o.cerrada&&!cur?`<button class="btn pri" onclick="cerrarOP('${o.id}')">Cerrar OP y devolver sobrante</button>`:''}${o.despachado&&!o.cerrada&&cur?`<button class="btn" onclick="cerrarOP('${o.id}')">Devolver sobrante</button>`:''}</div>
    ${o.sobrante?`<p class="note">Sobrante devuelto: ${Object.entries(o.sobrante).map(([m,v])=>`${M(m).nombre} ${num(v.s,2)} (merma ${num(v.m,2)})`).join(' · ')}</p>`:''}
  </div><div>${costos}<div class="card" style="margin-top:${costos?'16px':'0'}"><h3>Instrucciones</h3><div class="plano" style="border:0;padding:0">${plano(f)}</div><p style="font-size:.88rem">${f.tecnica}</p><a href="#ficha/${f.id}">Ver ficha técnica y paso a paso →</a></div></div></div>`;
};
function avance(id,e){ const o=OPx(id); const max=o.qty-(o.avance[e]||0);
  modal(`<h3>${o.id} · ${e}</h3><div class="field"><label>Piezas terminadas en ${e.toLowerCase()} (faltan ${max})</label><input id="avN" type="number" min="1" max="${max}" value="${Math.min(max,20)}"></div>${e==='Calidad'?`<div class="field"><label>Rechazadas</label><input id="avR" type="number" min="0" value="0"></div>`:''}`, el=>{ const n=Math.max(0,Math.min(max,+el.querySelector('#avN').value||0)); o.avance[e]=(o.avance[e]||0)+n; const r=el.querySelector('#avR'); if(r) o.rechazadas=(o.rechazadas||0)+(+r.value||0); save(); render(); toast(`${n} piezas registradas en ${e}`); }); }
function despachar(id){ const o=OPx(id); reqOP(o).forEach(r=>{ r.m.stock=Math.max(0, r.m.stock-r.tot); S.movimientos.unshift({fecha:HOY,tipo:'Salida a OP',mat:r.m.id,qty:+r.tot.toFixed(2),ref:o.id,quien:'Bodega'}); }); o.despachado=true; save(); render(); toast('Materiales despachados: bodega se descontó sola'); }
function cerrarOP(id){ const o=OPx(id); const tel=F(o.ficha).materiales.filter(([m])=>['Tela','DTF','Serigrafía'].includes(M(m).cat));
  modal(`<h3>${o.id} · devolver sobrante</h3><p class="mut" style="font-size:.88rem">Lo que regresa a bodega suma al inventario. La merma es lo que se perdió (retazos, errores) y queda registrada.</p>${tel.map(([m])=>`<div class="row"><b style="flex:1;font-size:.9rem">${M(m).nombre}</b><div class="field" style="width:110px"><label>Regresa (${M(m).unidad})</label><input data-s="${m}" type="number" step="0.1" value="${M(m).unidad==='pza'?3:1.5}"></div><div class="field" style="width:110px"><label>Merma</label><input data-m="${m}" type="number" step="0.1" value="${M(m).unidad==='pza'?1:0.8}"></div></div>`).join('')}`, el=>{
    o.sobrante={}; tel.forEach(([m])=>{ const s=+el.querySelector(`[data-s="${m}"]`).value||0, mm=+el.querySelector(`[data-m="${m}"]`).value||0; o.sobrante[m]={s,m:mm}; M(m).stock+=s; if(s) S.movimientos.unshift({fecha:HOY,tipo:'Devolución sobrante',mat:m,qty:s,ref:o.id,quien:'Taller'}); if(mm) S.movimientos.unshift({fecha:HOY,tipo:'Merma',mat:m,qty:mm,ref:o.id,quien:'Taller'}); });
    if(!etapasDe(F(o.ficha)).find(e=>(o.avance[e]||0)<o.qty)) o.cerrada=true; save(); render(); toast('Sobrante devuelto a bodega'); }); }

/* bodega */
let tabB='mat';
V.bodega = () => { if(!can('bodega')) return head('Bodega','Bodega','')+sinPermiso('Bodega');
  return head('Bodega unificada','Bodega','Materia prima, DTF, producto terminado y todos los movimientos en un solo lugar.', `<button class="btn pri" onclick="entrada()">${ic('plus')} Registrar entrada</button>`) + ideas('bodega') +
  `<div class="tabs"><a class="${tabB==='mat'?'on':''}" onclick="tabB='mat';render()">Materia prima</a><a class="${tabB==='pt'?'on':''}" onclick="tabB='pt';render()">Producto terminado</a><a class="${tabB==='mov'?'on':''}" onclick="tabB='mov';render()">Movimientos</a></div>` +
  (tabB==='mat' ? `<table class="t"><tr><th>Código</th><th>Material</th><th>Categoría</th><th>Ancho / medida</th><th class="num">Existencia</th><th class="num">Mínimo</th><th>Estado</th>${can('costos')?'<th class="num">Costo unit.</th><th class="num">Valor</th>':''}<th>Proveedor</th></tr>
    ${S.materiales.map(m=>{const [t,c]=estadoStock(m);return `<tr><td class="mut">${m.id}</td><td><span class="swatch" style="background:${m.color}"></span>${m.nombre}</td><td>${m.cat}</td><td class="mut">${m.ancho}</td><td class="num">${num(m.stock,2)} ${m.unidad}</td><td class="num">${m.min}</td><td><span class="tag ${c}">${t}</span></td>${can('costos')?`<td class="num">${Q(m.costo)}</td><td class="num">${Q0(m.stock*m.costo)}</td>`:''}<td class="mut">${P(m.prov).nombre}</td></tr>`;}).join('')}
    ${can('costos')?`<tfoot><tr><td colspan="7">Valor del inventario</td><td></td><td class="num">${Q0(S.materiales.reduce((a,m)=>a+m.stock*m.costo,0))}</td><td></td></tr></tfoot>`:''}</table>`
  : tabB==='pt' ? `<div class="row" style="margin-bottom:10px"><span class="tag shop">● Shopify conectado</span><span class="mut" style="font-size:.85rem">sincronizado hace 4 min · el mismo stock para tienda en línea y Tiendita</span></div>
    <table class="t"><tr><th>Producto</th><th>SKU</th><th class="num">En stock</th><th class="num">En producción</th><th>Para ofertar ya</th></tr>${S.fichas.filter(f=>f.shopify).map(f=>{ const prod=S.ops.filter(o=>o.ficha===f.id&&!o.cerrada&&!o.pedido).reduce((a,o)=>a+o.qty,0); return `<tr class="click" onclick="go('ficha/${f.id}')"><td>${f.nombre}</td><td><span class="tag shop">${f.shopify.sku}</span></td><td class="num">${f.shopify.stock}</td><td class="num">${prod||'—'}</td><td>${f.shopify.stock>=20?'<span class="tag ok">Sí</span>':'<span class="tag warn">Pocas</span>'}</td></tr>`; }).join('')}</table>`
  : `<table class="t"><tr><th>Fecha</th><th>Movimiento</th><th>Material</th><th class="num">Cantidad</th><th>Referencia</th><th>Quién</th></tr>${S.movimientos.map(v=>`<tr><td>${fd(v.fecha)}</td><td><span class="tag ${v.tipo==='Entrada'?'ok':v.tipo==='Merma'?'bad':v.tipo.startsWith('Dev')?'gi':'az'}">${v.tipo}</span></td><td>${M(v.mat).nombre}</td><td class="num">${v.tipo==='Entrada'||v.tipo.startsWith('Dev')?'+':'−'}${num(v.qty,2)} ${M(v.mat).unidad}</td><td>${v.ref.startsWith('OP')?`<a href="#op/${v.ref}">${v.ref}</a>`:v.ref}</td><td>${v.quien}</td></tr>`).join('')}</table>`);
};
function entrada(){ modal(`<h3>Registrar entrada</h3><div class="field"><label>Material</label><select id="enM">${S.materiales.map(m=>`<option value="${m.id}">${m.nombre} (${m.unidad})</option>`).join('')}</select></div><div class="field"><label>Cantidad</label><input id="enQ" type="number" value="50"></div><div class="field"><label>Proveedor / DTE</label><input id="enR" value="Compra · Proveedor de telas A"></div>`, el=>{ const m=M(el.querySelector('#enM').value), q=+el.querySelector('#enQ').value||0; m.stock+=q; S.movimientos.unshift({fecha:HOY,tipo:'Entrada',mat:m.id,qty:q,ref:el.querySelector('#enR').value,quien:'Bodega'}); save(); render(); toast(`+${q} ${m.unidad} de ${m.nombre}`); }); }

/* ventas */
let filtroCanal='Todos';
V.ventas = () => { if(!can('ventas')) return head('Ventas','Ventas','')+sinPermiso('Ventas');
  const ps=S.pedidos.filter(p=>filtroCanal==='Todos'||p.canal===filtroCanal).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  return head('Ventas','Pedidos','Manufactura B2B, tiendas aliadas, Shopify y tienda física en una sola lista.', `<button class="btn pri" onclick="go('cotizador')">${ic('plus')} Nueva cotización</button>`) + ideas('ventas') +
  `<div class="tabs">${['Todos','B2B','Aliada','Shopify','Tiendita'].map(c=>`<a class="${filtroCanal===c?'on':''}" onclick="filtroCanal='${c}';render()">${c}</a>`).join('')}</div>
  <table class="t"><tr><th>Pedido</th><th>Canal</th><th>Cliente</th><th>Fecha</th><th>Productos</th><th class="num">Total</th><th>Pago</th><th>Factura FEL</th><th>OP</th></tr>
  ${ps.map(p=>`<tr><td><b>${p.id}</b></td><td>${tagCanal(p.canal)}</td><td><a href="#cliente/${p.cliente}">${C(p.cliente).nombre}</a></td><td>${fd(p.fecha)}</td><td>${p.items.map(([f,q])=>`${q}× ${F(f).nombre}`).join(', ')}</td><td class="num">${Q0(totalPedido(p))}</td><td><span class="tag ${p.pago==='Pagado'?'ok':p.pago==='Pendiente'?'bad':'warn'}">${p.pago}</span></td><td>${p.factura?`<span class="tag ok">Drive ✓ ${p.factura}</span>`:p.canal==='Tiendita'?'<span class="mut">—</span>':'<span class="tag warn">Esperando PDF</span>'}</td><td>${p.op?`<a href="#op/${p.op}">${p.op}</a>`:'<span class="mut">stock</span>'}</td></tr>`).join('')}</table>
  <p class="note">Las facturas se siguen haciendo en FEL y se suben a la carpeta de Drive de siempre. El sistema lee cada PDF/XML nuevo y lo engancha al pedido por NIT y monto; si no encuentra pareja, avisa en Alertas.</p>
  <h2>Cotizaciones</h2><table class="t"><tr><th>#</th><th>Cliente</th><th>Fecha</th><th>Artículo</th><th class="num">Piezas</th><th class="num">Precio</th><th>Estado</th></tr>${S.cotizaciones.map(q=>`<tr><td><b>${q.id}</b></td><td>${C(q.cliente).nombre}</td><td>${fd(q.fecha)}</td><td>${F(q.ficha).nombre}</td><td class="num">${q.qty}</td><td class="num">${Q(q.precio)}</td><td><span class="tag ${q.estado==='Aprobada'?'ok':q.estado==='Enviada'?'az':''}">${q.estado}</span></td></tr>`).join('')}</table>`;
};

let fCanal='Todos', fEstado='Todos';
V.clientes = () => { if(!can('ventas')) return head('Ventas','Clientes','')+sinPermiso('Clientes');
  const lista = S.clientes.filter(c=>(fCanal==='Todos'||c.canal===fCanal)&&(fEstado==='Todos'||estadoC(c)[0]===fEstado));
  const porCanal = Object.keys(CANAL).map(k=>{ const cs=S.clientes.filter(c=>c.canal===k&&c.subtipo!=='Anónimo'); return {k, n:cs.length, nuevos:cs.filter(c=>estadoC(c)[0]==='Nuevo').length, activos:cs.filter(c=>['Nuevo','Activo'].includes(estadoC(c)[0])).length}; });
  const segBase = fCanal==='Todos'?S.clientes.filter(c=>c.canal==='B2B'||c.canal==='Aliada'):lista;
  const segs = fCanal==='Shopify'||fCanal==='Tienda física' ? SEG_CON : SEG_B2B;
  const segCount = Object.keys(segs).filter(k=>k!=='0').map(k=>[segs[k], segBase.filter(c=>String(c.seg)===k).length]);
  const regiones = {}; lista.filter(c=>c.region!=='—').forEach(c=>{ const r=`${c.region}, ${PAIS[c.pais]}`; regiones[r]=(regiones[r]||0)+1; });
  const maxSeg=Math.max(1,...segCount.map(x=>x[1])), maxReg=Math.max(1,...Object.values(regiones));
  return head('Ventas','Clientes','Un solo registro para todos. Cada cliente tiene un código que no cambia; su categoría y estado se calculan solos con sus compras.', `${can('donaciones')?`<button class="btn" onclick="go('donaciones')">${ic('donaciones')} Base para donaciones</button>`:''}<button class="btn" onclick="toast('Formulario de cliente nuevo: el código se asigna solo')">${ic('plus')} Cliente nuevo</button>`) + ideas('clientes') +
  `<div class="kpis">${porCanal.map(p=>`<div class="kpi" style="cursor:pointer" onclick="fCanal='${p.k}';render()"><div class="l">${CANAL[p.k].nombre} <span class="mut">· ${CANAL[p.k].pre}</span></div><div class="v">${p.n}</div><div class="n">${p.activos} activos · ${p.nuevos} nuevos</div></div>`).join('')}</div>
  <div class="grid2" style="margin-top:16px">
    <div class="card"><h3>Categoría ${fCanal==='Todos'?'B2B y aliadas':CANAL[fCanal].nombre}</h3>${segCount.map(([n,v],i)=>`<div style="display:grid;grid-template-columns:150px 1fr 30px;gap:10px;align-items:center;margin:7px 0;font-size:.86rem"><span>${i+1}. ${n}</span><div class="bar"><i style="width:${v/maxSeg*100}%;background:${['#385568','#5f7a8b','#95ADA8','#D8C8BE','#E89777'][i]}"></i></div><b style="text-align:right">${v}</b></div>`).join('')}</div>
    <div class="card"><h3>Por región</h3>${Object.entries(regiones).sort((a,b)=>b[1]-a[1]).map(([r,v])=>`<div style="display:grid;grid-template-columns:190px 1fr 30px;gap:10px;align-items:center;margin:7px 0;font-size:.86rem"><span>${r}</span><div class="bar gi"><i style="width:${v/maxReg*100}%"></i></div><b style="text-align:right">${v}</b></div>`).join('')}</div>
  </div>
  <div class="tabs">${['Todos',...Object.keys(CANAL)].map(c=>`<a class="${fCanal===c?'on':''}" onclick="fCanal='${c}';render()">${c==='Todos'?'Todos':CANAL[c].nombre}</a>`).join('')}<span style="flex:1"></span><select onchange="fEstado=this.value;render()" style="border:0;background:none;color:var(--tx2)">${['Todos','Nuevo','Activo','Inactivo','Prospecto','Suscriptor'].map(e=>`<option ${fEstado===e?'selected':''}>${e}</option>`).join('')}</select></div>
  ${CANAL[fCanal]?`<p class="sub" style="margin-top:-4px">${CANAL[fCanal].desc}</p>`:''}
  <table class="t"><tr><th>Código</th><th>Cliente</th><th>Canal</th><th>Región</th><th>Categoría</th><th>Estado</th><th class="num">Compras</th><th class="num">Total</th><th>Última</th><th>Llegó por</th></tr>${lista.map(c=>{ const [e,ec]=estadoC(c); return `<tr class="click" onclick="go('cliente/${c.id}')"><td class="mut" style="font-family:ui-monospace,Menlo,monospace;font-size:.8rem">${codigo(c)}</td><td><b>${c.nombre}</b></td><td>${tagCanal(c.canal)}<div class="mut" style="font-size:.75rem">${c.subtipo}</div></td><td>${c.region}<div class="mut" style="font-size:.75rem">${PAIS[c.pais]}</div></td><td>${c.seg?c.seg+'. '+segNombre(c):'—'}</td><td>${e?`<span class="tag ${ec}">${e}</span>`:''}</td><td class="num">${c.compras}</td><td class="num">${c.total?Q0(c.total):'—'}</td><td>${c.ultima?fdm(c.ultima):'—'}</td><td class="mut">${c.origen}</td></tr>`; }).join('')}</table>
  <div class="grid2" style="margin-top:16px"><div class="note" style="margin:0"><b>Cómo se arma el código:</b> canal · país · número. <code>B2B-GT-0001</code>, <code>ALI-US-0002</code>, <code>WEB-AU-0004</code>, <code>TDA-GT-0002</code>. Se asigna una vez y no cambia, aunque el cliente pase de nuevo a fiel o se mude.</div>
  <div class="note" style="margin:0"><b>Nuevo o de siempre:</b> <i>Nuevo</i> = primera compra hace menos de 6 meses · <i>Activo</i> = compró en los últimos 12 meses · <i>Inactivo</i> = más de 12 meses sin comprar · <i>Prospecto</i> = solo cotizó. La categoría (1 Fiel … 5 Prospecto) usa las mismas reglas del archivo “Estado de Clientes”.</div></div>`;
};
const fdm = ym => { const [y,m]=ym.split('-'); return `${MES[m-1]} ${y}`; };
V.cliente = id => { const c=C(id); const ps=S.pedidos.filter(p=>p.cliente===id); const ops=S.ops.filter(o=>o.cliente===id); const [e,ec]=estadoC(c);
  return `<a href="#clientes" class="mut" style="font-size:.85rem">← Clientes</a>` + head(codigo(c)+' · '+CANAL[c.canal].nombre+' · '+c.subtipo, c.nombre, `${c.sector!=='—'?c.sector+' · ':''}${c.region}, ${PAIS[c.pais]} · cliente desde ${fdm(c.desde)} · llegó por ${c.origen}`, `<span class="tag ${ec}" style="font-size:.85rem;padding:5px 12px">${e}</span><button class="btn" onclick="toast('Borrador de mensaje listo para revisar')">Escribirle (borrador)</button>${c.canal==='B2B'||c.canal==='Aliada'?`<button class="btn pri" onclick="cot.cliente='${id}';go('cotizador')">Cotizar</button>`:''}`) +
  `<div class="kpis"><div class="kpi"><div class="l">Categoría</div><div class="v" style="font-size:20px">${c.seg?c.seg+'. '+segNombre(c):'—'}</div></div><div class="kpi"><div class="l">Compras</div><div class="v">${c.compras}</div></div><div class="kpi"><div class="l">Total comprado</div><div class="v">${Q0(c.total)}</div><div class="n">ticket promedio ${c.compras?Q0(c.total/c.compras):'—'}</div></div><div class="kpi"><div class="l">Acepta correos</div><div class="v" style="font-size:20px">${c.correos?'Sí':'No'}</div><div class="n">${c.correos?'aparece en la base de donaciones':'no se comparte para contacto'}</div></div></div>
  <h2>Historial</h2>${ps.length?`<table class="t"><tr><th>Pedido</th><th>Fecha</th><th>Productos</th><th class="num">Total</th><th>OP</th></tr>${ps.map(p=>`<tr><td>${p.id}</td><td>${fd(p.fecha)}</td><td>${p.items.map(([f,q])=>`${q}× ${F(f).nombre}`).join(', ')}</td><td class="num">${Q0(totalPedido(p))}</td><td>${p.op?`<a href="#op/${p.op}">${p.op}</a>`:'—'}</td></tr>`).join('')}</table>`:'<div class="empty">Sin pedidos en los datos de ejemplo.</div>'}
  ${c.canal==='B2B'||c.canal==='Aliada'?`<h2>Archivos del cliente</h2><div class="grid3">${['Logo_vector.ai','Arte_DTF_aprobado.pdf','Foto_muestra.png'].map(a=>`<div class="card"><b>${a}</b><div class="mut" style="font-size:.8rem">Drive · carpeta del cliente</div></div>`).join('')}</div>`:''}`;
};
let fPais='Todos';
V.donaciones = () => { if(!can('donaciones')) return head('Compartida','Base para donaciones','')+sinPermiso('Esta base');
  const base = S.clientes.filter(c=>c.subtipo!=='Anónimo' && (fPais==='Todos'||c.pais===fPais));
  const grupos={}; base.forEach(c=>{ const k=PAIS[c.pais]; (grupos[k]=grupos[k]||{}); (grupos[k][c.region]=grupos[k][c.region]||[]).push(c); });
  return head('Compartida con el equipo de donación','Base para donaciones','Clientes de todos los canales por nombre y región. Sin montos, teléfonos, direcciones ni NIT.', `<button class="btn pri" onclick="toast('Se actualiza sola una Google Sheet de solo lectura para el equipo de donación')">Compartir como Google Sheet</button>`) + ideas('donaciones') +
  `<div class="tabs">${['Todos','GT','US','AU'].map(p=>`<a class="${fPais===p?'on':''}" onclick="fPais='${p}';render()">${p==='Todos'?'Todos':PAIS[p]}</a>`).join('')}</div>
  ${Object.entries(grupos).map(([pais,regs])=>`<h2>${pais} <span class="mut" style="font-weight:400;font-size:.9rem">· ${Object.values(regs).flat().length}</span></h2>${Object.entries(regs).map(([r,cs])=>`<table class="t" style="margin-bottom:10px"><tr><th colspan="5">${r} · ${cs.length}</th></tr>${cs.map(c=>`<tr><td style="width:150px" class="mut">${codigo(c)}</td><td><b>${c.nombre}</b></td><td>${tagCanal(c.canal)}</td><td>${['Nuevo','Activo'].includes(estadoC(c)[0])?'Cliente activo':estadoC(c)[0]}</td><td>${c.correos?'<span class="tag ok">Se puede contactar</span>':'<span class="tag">No contactar</span>'}</td></tr>`).join('')}</table>`).join('')}`).join('')}
  <p class="note">Esta vista es para el equipo de donación: ve nombre, región, canal y si la persona aceptó recibir correos. No ve cuánto compró ni datos de contacto de quienes no aceptaron. Qué campos exactos se comparten lo decide ventas.</p>`;
};

/* cotizador */
const cot = {cliente:'C02', ficha:'F01', qty:50, diseno:250, margen:45, envio:50};
V.cotizador = () => { if(!can('ventas')) return head('Ventas','Cotizador','')+sinPermiso('El cotizador');
  return head('Ventas','Cotizador','Elige el artículo y la cantidad: el costo sale de la ficha técnica, sin copiar nada.') + ideas('cotizador') +
  `<div class="grid2"><div class="card">
    <div class="field"><label>Cliente</label><select oninput="cot.cliente=this.value;calc()">${S.clientes.filter(c=>c.canal==='B2B'||c.canal==='Aliada').map(c=>`<option value="${c.id}" ${cot.cliente===c.id?'selected':''}>${codigo(c)} · ${c.nombre}</option>`).join('')}</select></div>
    <div class="field"><label>Artículo (ficha técnica)</label><select oninput="cot.ficha=this.value;calc()">${S.fichas.map(f=>`<option value="${f.id}" ${cot.ficha===f.id?'selected':''}>${f.nombre} · ${f.id}</option>`).join('')}</select></div>
    <div class="row"><div class="field" style="flex:1"><label>Piezas</label><input type="number" min="1" value="${cot.qty}" oninput="cot.qty=+this.value||1;calc()"></div><div class="field" style="flex:1"><label>Diseño / arte (Q, una vez)</label><input type="number" value="${cot.diseno}" oninput="cot.diseno=+this.value||0;calc()"></div><div class="field" style="flex:1"><label>Envío (Q)</label><input type="number" value="${cot.envio}" oninput="cot.envio=+this.value||0;calc()"></div></div>
    ${can('costos')?`<div class="field"><label>Margen: <b id="mgv">${cot.margen} %</b></label><input type="range" min="15" max="70" value="${cot.margen}" oninput="cot.margen=+this.value;$('#mgv').textContent=this.value+' %';calc()"></div>`:''}
  </div><div id="cotRes"></div></div>`;
};
function calcCot(){ const f=F(cot.ficha); const cu=costoU(f); const pu=cu/(1-cot.margen/100) + cot.diseno/cot.qty; const sub=pu*cot.qty; return {f,cu,pu,sub,total:sub+cot.envio,horas:minutos(f)*cot.qty/60}; }
function calc(){ const el=$('#cotRes'); if(!el) return; const r=calcCot();
  const req=r.f.materiales.map(([m,q])=>({m:M(m),tot:q*cot.qty*1.05})); const falta=req.filter(x=>x.tot>x.m.stock);
  el.innerHTML = `<div class="card"><div class="eti">Cotización para ${C(cot.cliente).nombre}</div><h3 style="font-size:20px;margin:6px 0">${cot.qty} × ${r.f.nombre}</h3>
  <dl class="kv">${can('costos')?`<dt>Materiales</dt><dd>${Q(costoMat(r.f))} / pieza</dd><dt>Mano de obra</dt><dd>${Q(costoMO(r.f))} / pieza</dd><dt>Costo</dt><dd>${Q(r.cu)} / pieza</dd>`:''}
  <dt>Diseño</dt><dd>${Q(cot.diseno)} (${Q(cot.diseno/cot.qty)} / pieza)</dd><dt><b>Precio unitario</b></dt><dd><b>${Q(r.pu)}</b></dd><dt>Subtotal</dt><dd>${Q(r.sub)}</dd><dt>Envío</dt><dd>${Q(cot.envio)}</dd><dt><b>Total</b></dt><dd><b style="font-size:1.15rem">${Q(r.total)}</b></dd></dl>
  <h3 style="margin-top:14px">Qué implica para el taller</h3><p style="font-size:.88rem;margin:0">${num(r.horas)} horas de trabajo · ${falta.length?`<span class="tag warn">falta material: ${falta.map(x=>x.m.nombre).join(', ')}</span>`:'<span class="tag ok">hay material en bodega</span>'}</p>
  <div class="row" style="margin-top:14px"><button class="btn" onclick="guardarCot()">Guardar y generar PDF</button><button class="btn pri" onclick="aprobarCot()">Cliente aprobó → pedido + OP</button></div></div>`; }
function guardarCot(){ const r=calcCot(); S.seq.q++; S.cotizaciones.unshift({id:'Q26-0'+S.seq.q,cliente:cot.cliente,fecha:HOY,ficha:cot.ficha,qty:cot.qty,precio:+r.pu.toFixed(2),estado:'Enviada'}); save(); toast(`Cotización Q26-0${S.seq.q} guardada (el PDF usa el formato de mi eelo)`); }
function aprobarCot(){ const r=calcCot(); S.seq.q++; S.seq.pd++; S.seq.op++; const qid='Q26-0'+S.seq.q, pid='PD-0'+S.seq.pd, oid='OP26-0'+S.seq.op;
  S.cotizaciones.unshift({id:qid,cliente:cot.cliente,fecha:HOY,ficha:cot.ficha,qty:cot.qty,precio:+r.pu.toFixed(2),estado:'Aprobada'});
  S.pedidos.unshift({id:pid,canal:'B2B',cliente:cot.cliente,fecha:HOY,items:[[cot.ficha,cot.qty,+r.pu.toFixed(2)]],op:oid,pago:'Pendiente',factura:null});
  const ent=new Date(HOY); ent.setDate(ent.getDate()+21);
  S.ops.push({id:oid,pedido:pid,cliente:cot.cliente,ficha:cot.ficha,qty:cot.qty,entrega:ent.toISOString().slice(0,10),resp:'Por asignar',despachado:false,avance:{Corte:0,DTF:0,'Serigrafía':0,Costura:0,Calidad:0,Empaque:0},rechazadas:0,sobrante:null});
  save(); toast(`${qid} aprobada → pedido ${pid} y ${oid} creados`); go('op/'+oid); }

/* calendario */
V.calendario = () => { const meses=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const seg=(r,c,lbl,op)=>{ if(!r) return ''; let [a,b]=r; if(a>b){ return seg([a,12],c,lbl,op)+seg([1,b],c,'',op); } const l=(a-1)/12*100, w=(b-a+1)/12*100; return `<div class="seg" style="left:calc(200px + (100% - 200px)*${l/100});width:calc((100% - 200px)*${w/100} - 4px);background:${c};opacity:${op}">${lbl}</div>`; };
  return head('Planificación','Calendario 2027','Para cada fecha de venta se marca hacia atrás: diseño → muestra → producción (corte → serigrafía → costura).') + ideas('calendario') +
  `<div class="row" style="margin-bottom:8px;font-size:.8rem"><span><span class="swatch" style="background:#999;opacity:.35"></span>Diseño y muestra</span><span><span class="swatch" style="background:#999;opacity:.65"></span>Producción</span><span><span class="swatch" style="background:#999"></span>Venta</span></div>
  <div class="cal"><div class="cal-row h"><div>Colección</div>${meses.map(m=>`<div>${m}</div>`).join('')}</div>
  ${S.coleccion.map(c=>`<div class="cal-row" style="position:relative"><div><b>${c.nombre}</b></div>${meses.map(()=>'<div></div>').join('')}${seg(c.diseno,c.color,'diseño',.35)}${seg(c.prod,c.color,'producción',.65)}${seg(c.venta,c.color,'venta',1)}</div>`).join('')}</div>
  <h2>Entregas de producción próximas</h2><table class="t"><tr><th>Fecha</th><th>OP</th><th>Para</th><th>Estado</th></tr>${S.ops.filter(o=>!o.cerrada).sort((a,b)=>a.entrega.localeCompare(b.entrega)).map(o=>{const [t,c]=estadoOP(o);return `<tr class="click" onclick="go('op/${o.id}')"><td>${fd(o.entrega)}</td><td>${o.id} · ${F(o.ficha).nombre}</td><td>${C(o.cliente).nombre}</td><td><span class="tag ${c}">${t}</span></td></tr>`;}).join('')}</table>`;
};

/* finanzas */
V.finanzas = () => { if(!can('finanzas')) return head('Finanzas','Flujo de dinero','')+sinPermiso('Finanzas');
  const cobrado=S.pedidos.filter(p=>p.pago==='Pagado'&&p.fecha>='2026-11-01').reduce((a,p)=>a+totalPedido(p),0);
  const porCobrar=S.pedidos.filter(p=>p.pago!=='Pagado').reduce((a,p)=>a+totalPedido(p)*(p.pago.startsWith('Anticipo')?.5:1),0);
  const compras=S.movimientos.filter(v=>v.tipo==='Entrada'&&v.fecha>='2026-11-01').reduce((a,v)=>a+v.qty*M(v.mat).costo,0);
  const caja=S.caja.reduce((a,c)=>a+c.monto,0);
  return head('Finanzas','Flujo de dinero','Cobros, compras, nómina y caja chica de noviembre.') + ideas('finanzas') +
  `<div class="kpis"><div class="kpi"><div class="l">Cobrado en noviembre</div><div class="v">${Q0(cobrado)}</div></div><div class="kpi"><div class="l">Por cobrar</div><div class="v">${Q0(porCobrar)}</div><div class="n">anticipos y saldos</div></div><div class="kpi"><div class="l">Compras de material</div><div class="v">${Q0(compras)}</div></div><div class="kpi"><div class="l">Nómina quincena</div><div class="v">${Q0(8257.5+6930)}</div><div class="n">dato de taller-nfc</div></div><div class="kpi"><div class="l">Caja chica</div><div class="v">${Q(caja)}</div></div></div>
  <div class="grid2" style="margin-top:16px"><div><h2 style="margin-top:0">Caja chica</h2><table class="t"><tr><th>Fecha</th><th>Concepto</th><th>Quién</th><th class="num">Monto</th></tr>${S.caja.map(c=>`<tr><td>${fd(c.fecha)}</td><td>${c.concepto}</td><td>${c.quien}</td><td class="num ${c.monto<0?'down':'up'}">${Q(c.monto)}</td></tr>`).join('')}</table></div>
  <div><h2 style="margin-top:0">Indicadores</h2><table class="t"><tr><th>KPI</th><th class="num">Nov</th><th class="num">Meta</th></tr>
  <tr><td>Entregas a tiempo</td><td class="num">75 %</td><td class="num">90 %</td></tr><tr><td>Piezas rechazadas</td><td class="num">1.6 %</td><td class="num">&lt; 2 %</td></tr><tr><td>Merma de tela</td><td class="num">4.1 %</td><td class="num">&lt; 5 %</td></tr><tr><td>Margen promedio B2B</td><td class="num">41 %</td><td class="num">45 %</td></tr><tr><td>Días promedio de cobro</td><td class="num">18</td><td class="num">15</td></tr></table></div></div>`;
};

V.proveedores = () => { if(!(can('bodega')||can('finanzas'))) return head('Compras','Proveedores','')+sinPermiso('Proveedores');
  return head('Compras','Proveedores','Quién nos vende qué, en cuánto tiempo y a qué costo.', `<button class="btn" onclick="toast('Formulario de proveedor nuevo')">${ic('plus')} Proveedor nuevo</button>`) + ideas('proveedores') +
  `<table class="t"><tr><th>Proveedor</th><th>Rubro</th><th>Contacto</th><th class="num">Días de entrega</th><th>Materiales</th><th>Nota</th></tr>${S.proveedores.map(p=>`<tr><td><b>${p.nombre}</b></td><td>${p.rubro}</td><td>${p.contacto}</td><td class="num">${p.dias}</td><td>${S.materiales.filter(m=>m.prov===p.id).length}</td><td class="mut">${p.nota}</td></tr>`).join('')}</table>`;
};

V.biblioteca = () => head('Conocimiento','Biblioteca','Videos de procedimientos y mantenimiento preventivo de máquinas.') + ideas('biblioteca') +
`<div class="grid3">${S.videos.map(v=>`<div class="card"><div class="vid" style="height:110px">▶ ${v.dur}</div><b style="display:block;margin-top:8px">${v.t}</b><span class="tag ${v.cat==='Mantenimiento'?'gi':'az'}">${v.cat}</span></div>`).join('')}</div>
<h2>Mantenimiento preventivo</h2><table class="t"><tr><th>Máquina</th><th>Último</th><th>Cada</th><th>Próximo</th><th>Estado</th><th>Video</th></tr>${S.maquinas.map(m=>{ const p=new Date(m.ultimo); p.setDate(p.getDate()+m.cada); const ps=p.toISOString().slice(0,10); const d=dias(ps); return `<tr><td>${m.nombre}</td><td>${fd(m.ultimo)}</td><td>${m.cada} días</td><td>${fd(ps)}</td><td><span class="tag ${d<0?'bad':d<10?'warn':'ok'}">${d<0?'Vencido':d<10?'En '+d+' d':'Al día'}</span></td><td class="mut">${m.video}</td></tr>`; }).join('')}</table>`;

const EXT = {
  monitor:['Monitor en vivo','Quién está en el taller y desde qué hora.','Las horas reales alimentan la planificación diaria y el costo real de cada OP.'],
  participantes:['Participantes','Perfiles, categorías A–D y tarifas.','La tarifa por categoría da el costo de mano de obra de cada ficha técnica.'],
  interesadxs:['Interesadxs','Personas que quieren entrar (desde Kobo).','Se queda igual; no cambia nada.'],
  manufactura:['Manufactura · entregas por pieza','Se anota quién entrega, qué producto, piezas buenas y rechazadas.','Al anotar una entrega se elige la OP (en vez de solo el cliente) → el avance de Costura y Calidad de la OP se llena solo. El catálogo de precios por pieza pasa a vivir en la ficha técnica.'],
  nomina:['Nómina quincenal','Textil por horas y manufactura por pieza.','Se queda igual; Finanzas ve el total por quincena en su tablero.'],
  sheets:['Google Sheets','Al cerrar quincena se envía a pagos, cheques y RRHH.','Se queda igual.'],
  accesos:['Perfiles y permisos','Superadmin, Administrador, Textil, Manufactura, Terminal.','Se agregan perfiles: Ventas, Bodega, Finanzas, Diseño. Costos solo para ventas y bodega; Finanzas para su responsable.'],
  terminal:['Terminal QR / NFC','Marcaje de entrada y salida en la puerta del taller.','Se queda igual.']
};
V.existe = k => { if(!k) return head('Ya existe en taller-nfc','Lo que ya funciona','Estas pantallas ya existen en la app del taller y no se tocan. Así se conectan con lo nuevo.') + `<table class="t"><tr><th>Pantalla</th><th>Qué hace hoy</th><th>Cómo se conecta</th></tr>${EXIST.map(([k])=>`<tr><td><b>${EXT[k][0]}</b></td><td>${EXT[k][1]}</td><td>${EXT[k][2]}</td></tr>`).join('')}</table>`;
  const [t,d,c]=EXT[k]||['','','']; return head('Ya existe en taller-nfc', t, d) +
  `<div class="card" style="max-width:720px"><span class="tag">Ya funciona · no se toca</span><h3 style="margin-top:12px">Cómo se conecta con el sistema nuevo</h3><p>${c}</p></div>
  <p class="note" style="max-width:720px">Este prototipo no muestra datos de taller-nfc. Las pantallas grises del menú existen hoy en la app del taller; las de punto coral son las nuevas.</p>`; };

/* ---------- asistente simulado ---------- */
const SUGS = ['¿Clientes nuevos este semestre?','¿Top 10 productos de noviembre?','¿Qué OP van atrasadas?','¿Cuánta tela nos queda?','¿Qué hacemos hoy en el taller?','¿Costo real vs. cotizado?','¿Qué pedidos no tienen factura?','¿Mejores clientes del año?'];
function openAsk(q){ $('#drawer').classList.add('open'); if(!$('#msgs').children.length) bot('Hola. Pregúntame lo que quieras del taller: ventas, producción, bodega, clientes. Respondo con los datos del sistema.'); if(q) ask(q); setTimeout(()=>$('#askIn').focus(),200); }
function bot(h){ $('#msgs').insertAdjacentHTML('beforeend',`<div class="msg b">${h}</div>`); $('#msgs').scrollTop=1e9; }
function ask(q){ $('#msgs').insertAdjacentHTML('beforeend',`<div class="msg u">${esc(q)}</div>`); setTimeout(()=>bot(responde(q)),350); }
function tbl(rows){ return `<table>${rows.map(r=>`<tr>${r.map((c,i)=>`<td class="${i&&typeof c==='number'||/^Q /.test(c)?'num':''}">${c}</td>`).join('')}</tr>`).join('')}</table>`; }
function responde(q){ const t=q.toLowerCase();
  if(/top|más vend|mas vend|mejores productos/.test(t)){ if(!can('ventas')) return 'Ese dato es de Ventas y tu perfil no lo ve.'; const top=topProductos(); return `Los productos que más vendieron en noviembre (todos los canales):`+tbl(top.slice(0,10).map((r,i)=>[`${i+1}. ${r.f.nombre}`,r.u+' u',Q0(r.q)]))+`<br>El ${top[0].f.nombre} lidera; ${top.filter(r=>r.canales.has('Shopify')).length} de ellos se venden también en Shopify.`; }
  if(/atras|tarde|retras/.test(t)){ const a=S.ops.filter(o=>!o.cerrada&&dias(o.entrega)<0&&(o.avance.Empaque||0)<o.qty); return a.length? `${a.length} OP atrasada(s):`+tbl(a.map(o=>[o.id,F(o.ficha).nombre,(-dias(o.entrega))+' días',o.resp]))+`<br>A ${a[0].id} le faltan ${a[0].qty-(a[0].avance.Empaque||0)} piezas por empacar.` : 'Ninguna OP va atrasada.'; }
  if(/tela|lona|manta|oxford|queda|stock|material|bodega/.test(t)){ const tel=S.materiales.filter(m=>m.cat==='Tela'); return 'Tela en bodega ahora:'+tbl(tel.map(m=>[m.nombre,num(m.stock,1)+' '+m.unidad,m.stock<m.min?'⚠ bajo mínimo':'ok']))+`<br>Ojo: la ${S.materiales.filter(m=>m.cat==='Tela'&&m.stock<m.min).map(m=>m.nombre).join(' y ')||'—'} está bajo el mínimo.`; }
  if(/hoy|planific|día|dia/.test(t)) return 'Plan sugerido para hoy, por fecha de entrega:'+planHoy().replace(/<p class="note">.*<\/p>/,'').replace(/class="t"/,'').replace(/onclick="[^"]*"/g,'');
  if(/costo|margen|cotiz/.test(t)){ if(!can('costos')) return 'Los costos no son visibles para tu perfil.'; return 'Costo real vs. precio en las OP con pedido:'+tbl(S.ops.filter(o=>o.pedido).map(o=>{ const p=S.pedidos.find(x=>x.id===o.pedido); const f=F(o.ficha); const real=costoU(f)*(1+(o.rechazadas||0)/o.qty)*1.05; return [o.id,f.nombre,Q(real),Q(p.items[0][2]),Math.round((1-real/p.items[0][2])*100)+' %']; })); }
  if(/factura|fel/.test(t)){ if(!can('ventas')) return 'Ese dato es de Ventas.'; const s=S.pedidos.filter(p=>p.canal!=='Tiendita'&&!p.factura); return `${s.length} pedidos sin factura en Drive:`+tbl(s.map(p=>[p.id,C(p.cliente).nombre,Q0(totalPedido(p)),p.pago])); }
  if(/nuevo/.test(t)&&/client/.test(t)){ if(!can('ventas')) return 'Ese dato es de Ventas.'; const n=S.clientes.filter(c=>estadoC(c)[0]==='Nuevo'); return `${n.length} clientes nuevos (primera compra en los últimos 6 meses):`+tbl(n.map(c=>[codigo(c),c.nombre,CANAL[c.canal].nombre,c.origen])); }
  if(/client/.test(t)){ if(!can('ventas')) return 'Ese dato es de Ventas.'; const r=S.clientes.filter(c=>c.total).sort((a,b)=>b.total-a.total).slice(0,8); return 'Clientes por total comprado:'+tbl(r.map(c=>[codigo(c),c.nombre,Q0(c.total)]))+`<br>${S.clientes.filter(c=>estadoC(c)[0]==='Nuevo').length} clientes nuevos en los últimos 6 meses.`; }
  return 'En el prototipo solo respondo algunas preguntas de ejemplo (usa las sugerencias). En el sistema real, el asistente usa IA con todos los datos del taller y puede responder cualquier pregunta como esta.';
}
$('#sugs').innerHTML = SUGS.map(s=>`<button class="sug">${s}</button>`).join('');
$('#sugs').onclick = e => { if(e.target.classList.contains('sug')) ask(e.target.textContent); };
$('#askOpen').onclick = () => openAsk();
$('#askClose').onclick = () => $('#drawer').classList.remove('open');
$('#askForm').onsubmit = e => { e.preventDefault(); const v=$('#askIn').value.trim(); if(v){ ask(v); $('#askIn').value=''; } };

/* ---------- router ---------- */
function go(r){ location.hash = r; }
function render(){
  const route = location.hash.slice(1) || 'inicio'; const [base,arg] = route.split('/');
  renderNav(route);
  $('#app').innerHTML = (V[base] ? V[base](arg) : V.inicio());
  if(base==='cotizador') calc();
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0,0); });
$('#rol').innerHTML = Object.entries(ROLES).map(([k,r])=>`<option value="${k}" ${k===rol?'selected':''}>${r.nombre}</option>`).join('');
$('#rol').onchange = e => { rol=e.target.value; localStorage.setItem(KEY+'-rol',rol); render(); toast('Viendo como: '+R().nombre); };
$('#reset').onclick = () => { localStorage.removeItem(KEY); S=SEED(); render(); toast('Demo reiniciada'); };
render();
