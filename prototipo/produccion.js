/* Producción por línea: Taller textil (se paga por hora) y Manufactura (se paga por pieza, a destajo).
   Ciclo: 1 Planificar → 2 Producir y anotar → 3 Controlar → 4 Pagar → 5 Analizar y mejorar.
   Personas solo por código (TX-01, MF-01…): nada de nombres. Las horas vienen de la asistencia de taller-nfc
   y la nómina ya existe allá; lo nuevo es conectar cada hora y cada pieza con su OP, revisar antes de pagar y aprender. */

const LINEAS = {
  TEX:{ic:'🧵', nombre:'Taller textil', pago:'Por hora', d:'Se paga por hora trabajada. Las horas salen de la asistencia con tarjeta (taller-nfc).'},
  MAN:{ic:'🧩', nombre:'Manufactura', pago:'Por pieza (destajo)', d:'Se paga por pieza aprobada. Cada parte del trabajo tiene su precio en la ficha.'}
};
const QUINCENA = {desde:'2026-11-16', hasta:'2026-11-30', t:'16 al 30 de noviembre'};
const MOTIVOS_R = [['costura','🪡','Costura o remate'],['medida','📏','Medida'],['mancha','💧','Mancha o suciedad'],['otro','❔','Otro']];
const areaF = f => f.area || 'TEX';
const tarifaParte = o => o[3] || 0;

/* ---------- datos de ejemplo ---------- */
function habilesEntre(a, b){ const out=[]; const d=new Date(a+'T12:00'), fin=new Date(b+'T12:00'); while(d<=fin){ const w=d.getDay(); if(w>0&&w<6) out.push(d.toISOString().slice(0,10)); d.setDate(d.getDate()+1); } return out; }
function genHoras(){ // reparte el día de cada persona entre las OP activas; lo que sobra va a muestras u otras tareas
  const gente=[['TX-01',7],['TX-02',7],['TX-03',7],['TX-04',4]];
  const plan=[['OP26-042',60,'2026-11-16','2026-11-20'],['OP26-041',37,'2026-11-19','2026-11-26'],['OP26-043',8.5,'2026-11-23','2026-11-26'],['OM',3,'2026-11-16','2026-11-26']];
  const out=[];
  habilesEntre('2026-11-16','2026-11-26').forEach(dia=>{
    const tareas=plan.filter(p=>dia>=p[2]&&dia<=p[3]).map(p=>[p[0], p[0]==='OM'?p[1]:p[1]/habilesEntre(p[2],p[3]).length]);
    const libre=gente.map(g=>[g[0],g[1]]);
    tareas.forEach(([op,h])=>{ let r=h; libre.forEach(l=>{ if(r<=0||l[1]<=0) return; const t=Math.min(r,l[1]); out.push({fecha:dia,persona:l[0],horas:+t.toFixed(2),op}); l[1]-=t; r-=t; }); });
    libre.forEach(l=>{ if(l[1]>0) out.push({fecha:dia,persona:l[0],horas:+l[1].toFixed(2),op:null}); });
  });
  return out; }
function genPiezas(s){ // entregas por pieza ya revisadas, repartidas en la quincena
  const quien={Preparar:'MF-04',Tejido:['MF-01','MF-02'],Acabado:'MF-03',Calidad:'MF-04',Empaque:'MF-04',Corte:'MF-03',DTF:'MF-03',Costura:['MF-01','MF-02']};
  const tasa={'MF-01':.015,'MF-02':.085,'MF-03':.02,'MF-04':.005};
  const dias=habilesEntre('2026-11-16','2026-11-25'); const out=[]; let n=1;
  ['OP26-050','OP26-051'].forEach(id=>{ const op=s.ops.find(o=>o.id===id), f=s.fichas.find(x=>x.id===op.ficha);
    f.ops.forEach((o,pi)=>{ let total=op.avance[o[2]]||0; const ps=[].concat(quien[o[2]]); let k=0;
      while(total>0){ const lote=Math.min(total, 20+((k*7)%15)); const per=ps[k%ps.length]; const rech=Math.round(lote*tasa[per]);
        out.push({id:'PZ-'+String(n++).padStart(3,'0'), fecha:dias[(k*3+pi)%dias.length], persona:per, op:id, parte:pi, piezas:lote+rech, aprobadas:lote, rech, motivo:rech?(per==='MF-02'?'costura':'medida'):'', estado:'Revisado'});
        total-=lote; k++; } }); });
  out.push({id:'PZ-'+String(n++).padStart(3,'0'), fecha:HOY, persona:'MF-01', op:'OP26-050', parte:1, piezas:24, aprobadas:null, rech:0, motivo:'', estado:'Por revisar'});
  out.push({id:'PZ-'+String(n++).padStart(3,'0'), fecha:HOY, persona:'MF-02', op:'OP26-050', parte:1, piezas:18, aprobadas:null, rech:0, motivo:'', estado:'Por revisar'});
  out.push({id:'PZ-'+String(n++).padStart(3,'0'), fecha:HOY, persona:'MF-01', op:'OP26-051', parte:2, piezas:22, aprobadas:null, rech:0, motivo:'', estado:'Por revisar'});
  return out.sort((a,b)=>b.fecha.localeCompare(a.fecha)); }

function extra6(s){
  s.fichas.forEach(f=>{ if(!f.area) f.area='TEX'; });
  if(!s.fichas.find(f=>f.id==='F08')) s.fichas.push(
    {id:'F08', nombre:'Pulsera tejida (ejemplo)', linea:'Tienda', area:'MAN', version:'v1', estado:'Aprobada', medidas:{ancho:1,alto:18,fuelle:0,asa:0}, colores:['Coral','Natural'], shopify:{sku:'PUL-COR', precio:45, stock:38},
     materiales:[['M11',0.05],['M12',1]],
     ops:[['Preparar hilos',2,'Preparar',0.50],['Tejer',14,'Tejido',4.00],['Broche y remate',3,'Acabado',1.00],['Revisión',1,'Calidad',0.25],['Empaque',0.5,'Empaque',0.25]],
     tecnica:'Tejido a mano, 6 hilos', pasos:['Medir y cortar 6 hilos de 60 cm','Tejer el patrón de la ficha','Poner broche y rematar','Revisar largo y nudos','Empacar con etiqueta']},
    {id:'F09', nombre:'Llavero de lona (ejemplo)', linea:'Manufactura B2B', area:'MAN', version:'v1', estado:'Aprobada', medidas:{ancho:4,alto:12,fuelle:0,asa:0}, colores:['Natural'], shopify:null,
     materiales:[['M01',0.04],['M08',1],['M11',0.005]],
     ops:[['Corte de lona',1,'Corte',0.20],['Plancha DTF',0.5,'DTF',0.15],['Costura y argolla',4,'Costura',1.10],['Revisión',0.5,'Calidad',0.10],['Empaque',0.3,'Empaque',0.05]],
     tecnica:'DTF 3×3 cm logo del cliente', pasos:['Cortar tira de 4×26 cm','Planchar DTF','Doblar, coser y poner argolla','Revisar','Empacar en grupos de 10']});
  const pzF={F08:['M03',[['Etiqueta de manta',3,2,1]]], F09:['M01',[['Tira de lona',4,26,1]]]};
  Object.entries(pzF).forEach(([id,[t,p]])=>{ const f=s.fichas.find(x=>x.id===id); if(f&&!f.piezas){ f.tela=t; f.piezas=p; } });
  if(!s.ops.find(o=>o.id==='OP26-050')) s.ops.push(
    {id:'OP26-050', pedido:null, cliente:'T00', ficha:'F08', qty:200, entrega:'2026-12-10', resp:'Manufactura', despachado:true,
     avance:{Preparar:200,'Tejido':130,Acabado:96,Calidad:90,Empaque:60}, rechazadas:0, sobrante:null, envio:{courier:'', fecha:'2026-12-10', hora:'10:00', personas:2}},
    {id:'OP26-051', pedido:null, cliente:'C02', ficha:'F09', qty:150, entrega:'2026-12-05', resp:'Manufactura', despachado:true,
     avance:{Corte:150,DTF:150,Costura:118,Calidad:110,Empaque:110}, rechazadas:0, sobrante:null, envio:{courier:'BIRDS', fecha:'2026-12-05', hora:'10:00', personas:2}});
  if(!s.horas) s.horas=genHoras();
  if(!s.piezas){ s.piezas=genPiezas(s); ['OP26-050','OP26-051'].forEach(id=>{ s.ops.find(o=>o.id===id).rechazadas=s.piezas.filter(p=>p.op===id).reduce((a,p)=>a+p.rech,0); }); }
  if(!s.planillas) s.planillas=[];
  return s; }
const _SEEDp = SEED; SEED = function(){ return extra6(_SEEDp()); }; extra6(S); save();

/* ---------- costo de mano de obra: por hora o por pieza ---------- */
costoMO = function(f){ return areaF(f)==='MAN' ? f.ops.reduce((a,o)=>a+tarifaParte(o),0) : minutos(f)/60*TARIFA_HORA; };
const porHora = f => minutos(f)/60*TARIFA_HORA;                     // lo que costaría pagado por hora
const ganaHora = f => costoMO(f)/minutos(f)*60;                     // a destajo: cuánto gana la persona por hora a ritmo de ficha
const opsDe = area => S.ops.filter(o=>!o.cerrada && areaF(F(o.ficha))===area);
const enQuincena = r => r.fecha>=QUINCENA.desde && r.fecha<=QUINCENA.hasta;
const PZ = id => S.piezas.find(p=>p.id===id);
const parteN = p => F(OPx(p.op).ficha).ops[p.parte];
const minHechos = o => { const f=F(o.ficha); return f.ops.reduce((a,x)=>a+x[1]*Math.min(o.avance[x[2]]||0,o.qty),0); };
const minFaltan = o => { const f=F(o.ficha); return f.ops.reduce((a,x)=>a+x[1]*(o.qty-Math.min(o.avance[x[2]]||0,o.qty)),0); };
const horasOP = id => S.horas.filter(h=>h.op===id).reduce((a,h)=>a+h.horas,0);
const personas = area => [...new Set((area==='TEX'?S.horas:S.piezas).map(x=>x.persona))].sort();

/* ---------- planilla de la quincena ---------- */
function planilla(){
  const tex=personas('TEX').map(p=>{ const hs=S.horas.filter(h=>h.persona===p&&enQuincena(h)); const h=hs.reduce((a,x)=>a+x.horas,0); return {p, det:`${num(h)} h × ${Q(TARIFA_HORA)}`, h, monto:h*TARIFA_HORA}; });
  const man=personas('MAN').map(p=>{ const rs=S.piezas.filter(r=>r.persona===p&&enQuincena(r)); const ok=rs.filter(r=>r.estado==='Revisado');
    const monto=ok.reduce((a,r)=>a+r.aprobadas*tarifaParte(parteN(r)),0); const apr=ok.reduce((a,r)=>a+r.aprobadas,0), rech=ok.reduce((a,r)=>a+r.rech,0);
    const pend=rs.filter(r=>r.estado==='Por revisar').reduce((a,r)=>a+r.piezas,0);
    return {p, det:`${num(apr,0)} piezas aprobadas`, apr, rech, pend, monto}; });
  const tT=tex.reduce((a,x)=>a+x.monto,0), tM=man.reduce((a,x)=>a+x.monto,0);
  return {tex, man, tT, tM, total:tT+tM, pend:man.reduce((a,x)=>a+x.pend,0)}; }

/* ---------- asistente: anotar piezas (celular primero) ---------- */
let pw=null;
function pIni(tipo, d={}){ pw={tipo, paso:0, d:{...d}, hecho:null}; go('produccion/paso'); render(); window.scrollTo(0,0); }
function pSet(k,v,av){ pw.d[k]=v; if(av) pSig(); else render(); }
function pSig(){ const ps=PW[pw.tipo].pasos(pw.d); if(pw.paso<ps.length-1) pw.paso++; else { pw.hecho=PW[pw.tipo].fin(pw.d); save(); } render(); window.scrollTo(0,0); }
function pAtras(){ if(pw.paso>0){ pw.paso--; render(); } else go('produccion'); }
const pTiles=(items,k,cols)=>`<div class="g-opts ${cols||'c2'}">${items.map(x=>`<button class="g-opt ${pw.d[k]===x.v?'on':''}" onclick="pSet('${k}','${x.v}',true)">${x.ic?`<span class="g-oic">${x.ic}</span>`:''}<b>${x.t}</b>${x.s?`<small>${x.s}</small>`:''}</button>`).join('')}</div>`;
const PW = {
  destajo:{ titulo:'Anotar piezas · Manufactura', pasos:d=>{ const op=d.op&&OPx(d.op), f=op&&F(op.ficha); return [
    {q:'¿Quién entrega?', h:'Toca el código de la persona.', html:()=>pTiles(personas('MAN').map(p=>({v:p, ic:'🧩', t:p, s:`${S.piezas.filter(r=>r.persona===p&&r.fecha===HOY).reduce((a,r)=>a+r.piezas,0)} piezas hoy`})),'per'), ok:!!d.per},
    {q:'¿De qué orden?', h:'El producto que está haciendo.', html:()=>pTiles(opsDe('MAN').map(o=>({v:o.id, ic:'📋', t:F(o.ficha).nombre.replace(' (ejemplo)',''), s:`${o.id} · entrega ${fd(o.entrega)}`})),'op'), ok:!!d.op},
    {q:'¿Qué parte del trabajo?', h:'Cada parte tiene su precio por pieza.', html:()=>pTiles(f.ops.map((x,i)=>({v:String(i), t:x[0], s:`${Q(tarifaParte(x))} por pieza · faltan ${op.qty-Math.min(op.avance[x[2]]||0,op.qty)}`})),'parte'), ok:d.parte!=null},
    {q:'¿Cuántas piezas entregó?', h:'Cuéntalas una por una.', html:()=>{ const v=d.n??0; return `<div class="g-num"><button onclick="pw.d.n=Math.max(0,${v}-1);render()">−</button><input type="number" inputmode="numeric" value="${v}" oninput="pw.d.n=+this.value||0;document.getElementById('pwOk').disabled=!(pw.d.n>0)"><button onclick="pw.d.n=${v}+1;render()">+</button></div><div class="g-o">${[10,20,30].map(n=>`<button class="btn" onclick="pw.d.n=${n};render()">${n}</button>`).join(' ')}</div>`; }, ok:(d.n||0)>0},
    {q:'Revisa y guarda', h:'', html:()=>{ const x=f.ops[d.parte]; return `<div class="g-resumen"><b>${d.per}</b> entregó <b>${d.n} piezas</b> de <b>${x[0]}</b><br>${f.nombre} · ${op.id}<br><span class="mut">Coordinación las revisa. Solo se pagan las aprobadas (${Q(tarifaParte(x))} c/u).</span></div>`; }, ok:true, boton:'Guardar'}
  ]; },
  fin:d=>{ const id='PZ-'+String(S.piezas.length+1).padStart(3,'0'); S.piezas.unshift({id, fecha:HOY, persona:d.per, op:d.op, parte:+d.parte, piezas:d.n, aprobadas:null, rech:0, motivo:'', estado:'Por revisar'});
    return `Quedaron <b>${d.n} piezas</b> de ${d.per} por revisar. Coordinación las aprueba y ahí suben al avance de ${d.op} y a la planilla.`; }, otra:'Anotar otra entrega' }
};
function vPPaso(){ if(!pw) return V.produccion(); const def=PW[pw.tipo];
  if(pw.hecho) return `<div class="g-wrap"><div class="g-fin"><div class="g-check-big">✓</div><h1 class="g-h1">Listo</h1><p class="g-p">${pw.hecho}</p><div class="g-fin-b"><button class="btn pri g-big" onclick="pIni('${pw.tipo}')">${def.otra}</button><button class="btn g-big" onclick="go('produccion/revisar')">Revisar piezas</button></div></div></div>`;
  const ps=def.pasos(pw.d), p=ps[pw.paso], h=p.html();
  return `<div class="g-wrap"><div class="g-top"><button class="g-x" onclick="go('produccion')">✕ Salir</button><span>${def.titulo}</span></div>
  <div class="g-pasos">${ps.map((_,i)=>`<i class="${i<pw.paso?'ok':i===pw.paso?'on':''}"></i>`).join('')}</div><div class="g-paso">Paso ${pw.paso+1} de ${ps.length}</div>
  <h1 class="g-h1">${p.q}</h1>${p.h?`<p class="g-p">${p.h}</p>`:''}${h}
  <div class="g-nav"><button class="btn g-big" onclick="pAtras()">← Atrás</button>${(p.boton||!/g-opts/.test(h))?`<button id="pwOk" class="btn pri g-big" ${p.ok?'':'disabled'} onclick="pSig()">${p.boton||'Siguiente →'}</button>`:''}</div></div>`; }

/* ---------- 1 · planificar ---------- */
function barra(v, max, tono){ const p=Math.min(100, max?v/max*100:0); return `<div class="pr-bar"><i class="${tono||''}" style="width:${p}%"></i></div>`; }
function vPlanificar(){
  const dias=10, gente=personas('TEX').length, hDia=6, cap=gente*hDia*dias; // 6 h productivas de 7–8
  const tex=opsDe('TEX').map(o=>({o, h:minFaltan(o)/60})).filter(x=>x.h>0); const hT=tex.reduce((a,x)=>a+x.h,0);
  const ritmo={}; personas('MAN').forEach(p=>{ const rs=S.piezas.filter(r=>r.persona===p&&r.estado==='Revisado'); const d=new Set(rs.map(r=>r.fecha)).size||1; ritmo[p]=rs.reduce((a,r)=>a+r.aprobadas*parteN(r)[1],0)/d; }); // minutos de ficha por día
  const minDiaMan=Object.values(ritmo).reduce((a,b)=>a+b,0);
  const man=opsDe('MAN').map(o=>{ const m=minFaltan(o); const d=Math.ceil(m/minDiaMan); const hab=habilesEntre(HOY,o.entrega).length-1; return {o, m, d, hab, ok:d<=hab}; });
  return pantalla([['Producción','produccion'],['Planificar','']], 'Planificar: ¿nos alcanza?', 'Antes de aceptar un pedido, se ve si cada línea tiene capacidad para la fecha.', `
  <div class="pr-dos">
   <div class="card"><div class="pr-lin">${LINEAS.TEX.ic} <b>Taller textil</b> <span class="tag">por hora</span></div>
    <p class="mut">Próximos ${dias} días hábiles · ${gente} personas × ${hDia} h productivas</p>
    <div class="pr-big"><b>${num(hT,0)} h</b> de trabajo pendiente de <b>${num(cap,0)} h</b> disponibles</div>${barra(hT,cap,hT>cap?'rojo':hT>cap*.85?'amar':'')}
    <p>${hT>cap?'⚠️ <b>No alcanza.</b> Mover fechas o traer apoyo.':hT>cap*.85?'⚠️ Muy justo: no aceptar más textil sin mover fechas.':`✅ Alcanza. Quedan <b>${num(cap-hT,0)} h</b> libres para otro pedido.`}</p>
    <table class="pr-t"><tr><th>Orden</th><th>Producto</th><th>Faltan</th><th>Entrega</th></tr>${tex.map(x=>`<tr onclick="go('op/${x.o.id}')"><td>${x.o.id}</td><td>${F(x.o.ficha).nombre}</td><td>${num(x.h)} h</td><td>${fd(x.o.entrega)}</td></tr>`).join('')}</table></div>
   <div class="card"><div class="pr-lin">${LINEAS.MAN.ic} <b>Manufactura</b> <span class="tag gi">por pieza</span></div>
    <p class="mut">Se calcula con el ritmo real de la quincena: ${personas('MAN').length} personas hacen unas <b>${num(minDiaMan/60)} h de ficha</b> al día.</p>
    ${man.map(x=>`<div class="pr-op" onclick="go('op/${x.o.id}')"><div><b>${F(x.o.ficha).nombre}</b><small>${x.o.id} · entrega ${fd(x.o.entrega)} · faltan ${num(x.m/60)} h de trabajo</small></div><span class="tag ${x.ok?'ok':'bad'}">${x.ok?`listo en ${x.d} días`:`faltan ${x.d-x.hab} días`}</span></div>`).join('')}
    <p class="mut" style="margin-top:10px">A destajo el costo por pieza no cambia si van lento; lo que se arriesga es <b>la fecha</b>. Por eso aquí se mira el ritmo.</p></div>
  </div>
  <p class="note">En el sistema real, esto mismo aparece dentro de la cotización: si una línea no alcanza, el sistema propone otra fecha antes de mandarla al cliente.</p>`); }

/* ---------- 2 · horas del taller textil ---------- */
function vHoras(){ const q=S.horas.filter(enQuincena); const ps=personas('TEX'); const dias=[...new Set(q.map(h=>h.fecha))].sort();
  const porOp={}; q.forEach(h=>{ const k=h.op||'otras'; porOp[k]=(porOp[k]||0)+h.horas; }); const tot=q.reduce((a,h)=>a+h.horas,0);
  const nom=k=>k==='OM'?'Muestras (OM)':k==='otras'?'Otras tareas (orden, limpieza, capacitación)':`${k} · ${F(OPx(k).ficha).nombre}`;
  return pantalla([['Producción','produccion'],['Horas del taller','']], 'Horas del taller textil', `Quincena del ${QUINCENA.t}. Salen solas de la asistencia con tarjeta (taller-nfc); aquí solo se dice <b>en qué orden</b> se usaron.`, `
  <div class="card"><h3>¿En qué se fueron las horas?</h3>${Object.entries(porOp).sort((a,b)=>b[1]-a[1]).map(([k,h])=>`<div class="pr-fila"><span>${nom(k)}</span><b>${num(h)} h</b>${barra(h,tot,k==='otras'?'gris':k==='OM'?'amar':'')}</div>`).join('')}
   <p class="mut">Total: <b>${num(tot)} h</b>. Al marcar entrada, la persona elige en qué orden trabaja (un toque en el celular).</p></div>
  <div class="card" style="overflow-x:auto"><h3>Por persona y día</h3><table class="pr-t"><tr><th>Persona</th>${dias.map(d=>`<th>${fd(d)}</th>`).join('')}<th>Total</th></tr>
   ${ps.map(p=>{ const hs=q.filter(h=>h.persona===p); return `<tr><td><b>${p}</b></td>${dias.map(d=>`<td>${num(hs.filter(h=>h.fecha===d).reduce((a,h)=>a+h.horas,0))}</td>`).join('')}<td><b>${num(hs.reduce((a,h)=>a+h.horas,0))}</b></td></tr>`; }).join('')}</table></div>`); }

/* ---------- 3 · controlar: revisar piezas ---------- */
let revR={};
function vRevisar(){ const pend=S.piezas.filter(p=>p.estado==='Por revisar'); const hechas=S.piezas.filter(p=>p.estado==='Revisado').slice(0,8);
  return pantalla([['Producción','produccion'],['Revisar piezas','']], 'Revisar piezas', 'Se cuentan y se revisan las piezas de cada persona. <b>Solo se pagan las aprobadas</b>; las rechazadas se anotan con su motivo para aprender.', `
  ${pend.length?pend.map(p=>{ const x=parteN(p), f=F(OPx(p.op).ficha), r=revR[p.id]; return `<div class="card pr-rev"><div class="pr-rev-h"><span class="pr-per">${p.persona}</span><div><b>${p.piezas} piezas · ${x[0]}</b><small>${f.nombre} · ${p.op} · ${fd(p.fecha)}</small></div></div>
    ${!r?`<div class="pr-rev-b"><button class="btn pri g-big" onclick="aprobarPZ('${p.id}',0)">✓ Todas bien</button><button class="btn g-big" onclick="revR['${p.id}']={rech:1,mot:''};render()">Algunas mal</button></div>`:
    `<p><b>¿Cuántas están mal?</b></p><div class="g-num sm"><button onclick="revR['${p.id}'].rech=Math.max(1,${r.rech}-1);render()">−</button><input type="number" inputmode="numeric" value="${r.rech}" oninput="revR['${p.id}'].rech=Math.min(${p.piezas},Math.max(1,+this.value||1))"><button onclick="revR['${p.id}'].rech=Math.min(${p.piezas},${r.rech}+1);render()">+</button></div>
     <p><b>¿Por qué?</b></p><div class="g-opts c2">${MOTIVOS_R.map(([k,i,t])=>`<button class="g-opt ${r.mot===k?'on':''}" onclick="revR['${p.id}'].mot='${k}';render()"><span class="g-oic">${i}</span><b>${t}</b></button>`).join('')}</div>
     <div class="pr-rev-b"><button class="btn g-big" onclick="delete revR['${p.id}'];render()">Cancelar</button><button class="btn pri g-big" ${r.mot?'':'disabled'} onclick="aprobarPZ('${p.id}',revR['${p.id}'].rech,revR['${p.id}'].mot)">Guardar: ${p.piezas-r.rech} bien, ${r.rech} mal</button></div>`}</div>`; }).join('')
   :`<div class="card"><p>✅ No hay piezas por revisar.</p><button class="btn pri" onclick="pIni('destajo')">Anotar una entrega</button></div>`}
  <h2>Últimas revisadas</h2><div class="card"><table class="pr-t"><tr><th>Fecha</th><th>Persona</th><th>Parte</th><th>Bien</th><th>Mal</th></tr>${hechas.map(p=>`<tr><td>${fd(p.fecha)}</td><td>${p.persona}</td><td>${parteN(p)[0]}</td><td>${p.aprobadas}</td><td>${p.rech?`<span class="tag bad">${p.rech} · ${(MOTIVOS_R.find(m=>m[0]===p.motivo)||['','',''])[2].toLowerCase()}</span>`:'—'}</td></tr>`).join('')}</table></div>`); }
function aprobarPZ(id, rech, mot){ const p=PZ(id), op=OPx(p.op), x=parteN(p); p.rech=rech||0; p.aprobadas=p.piezas-p.rech; p.motivo=mot||''; p.estado='Revisado';
  op.avance[x[2]]=Math.min(op.qty,(op.avance[x[2]]||0)+p.aprobadas); op.rechazadas=(op.rechazadas||0)+p.rech; delete revR[id]; save(); render();
  toast(`${p.aprobadas} aprobadas: suben al avance de ${op.id} y a la planilla de ${p.persona}`); }

/* ---------- 4 · pagar ---------- */
function vPagar(){ if(!can('costos')&&!can('finanzas')) return vSinPermiso(); const pl=planilla(); const env=S.planillas.find(x=>x.q===QUINCENA.desde);
  const dec=env&&S.decisiones.find(d=>d.ref===env.id);
  const tabla=(rows,tit,ic,col)=>`<div class="card"><div class="pr-lin">${ic} <b>${tit}</b></div><table class="pr-t"><tr><th>Persona</th><th>${col}</th><th style="text-align:right">A pagar</th></tr>${rows.map(r=>`<tr><td><b>${r.p}</b></td><td>${r.det}${r.rech?` <span class="mut">· ${r.rech} rechazadas no se pagan</span>`:''}${r.pend?` <span class="tag warn">${r.pend} por revisar</span>`:''}</td><td style="text-align:right">${Q(r.monto)}</td></tr>`).join('')}</table></div>`;
  return pantalla([['Producción','produccion'],['Pagar','']], 'Planilla de la quincena', `Del ${QUINCENA.t}. Textil: horas × ${Q(TARIFA_HORA)}. Manufactura: piezas aprobadas × precio de cada parte.`, `
  ${pl.pend?`<div class="hub-aviso"><span>⏳ Hay <b>${pl.pend} piezas por revisar</b>. Si se aprueban antes del cierre, entran en esta planilla.</span><button class="btn sm" onclick="go('produccion/revisar')">Revisar</button></div>`:''}
  <div class="kpis"><div class="kpi"><div class="l">Taller textil</div><div class="v">${Q0(pl.tT)}</div><div class="n">${num(pl.tex.reduce((a,x)=>a+x.h,0))} h</div></div><div class="kpi"><div class="l">Manufactura</div><div class="v">${Q0(pl.tM)}</div><div class="n">${num(pl.man.reduce((a,x)=>a+x.apr,0),0)} piezas aprobadas</div></div><div class="kpi"><div class="l">Total quincena</div><div class="v">${Q0(pl.total)}</div><div class="n">antes de prestaciones</div></div></div>
  <div class="pr-dos">${tabla(pl.tex,'Taller textil · por hora',LINEAS.TEX.ic,'Horas')}${tabla(pl.man,'Manufactura · por pieza',LINEAS.MAN.ic,'Piezas')}</div>
  <div class="card no-print">${dec?`<p>📨 Enviada a Finanzas · <span class="tag ${dec.estado==='aprobada'?'ok':dec.estado==='rechazada'?'bad':'warn'}">${dec.estado==='pendiente'?'por decidir':dec.estado}</span></p>`:
   `<p>Cuando todo esté revisado, se manda a Finanzas para que la apruebe y pague.</p><button class="btn pri" onclick="mandarPlanilla()">Mandar planilla a Finanzas</button>`}</div>
  <p class="note">La nómina ya existe en taller-nfc y se queda allá. Lo nuevo: cada hora y cada pieza está ligada a su orden, así se sabe cuánto costó de verdad cada producto.</p>`); }
function mandarPlanilla(){ const pl=planilla(); const id='PLN-'+QUINCENA.desde.slice(5).replace('-',''); S.planillas.push({id, q:QUINCENA.desde, total:pl.total});
  pedirDecision('finanzas','planilla',`Planilla ${QUINCENA.t}`,`Textil ${Q0(pl.tT)} (por hora) + Manufactura ${Q0(pl.tM)} (por pieza)`,id,pl.total); }
function vSinPermiso(){ return pantalla([['Producción','produccion'],['Sin acceso','']], 'Esto lo ve Finanzas', 'Los montos de pago y costos solo los ven Administración, Ventas y costos, Bodega · costos y Finanzas.', ''); }

/* ---------- 5 · analizar y mejorar ---------- */
function analisis(){
  const tex=['OP26-041','OP26-042','OP26-043'].map(OPx).filter(Boolean).map(o=>{ const f=F(o.ficha), hs=horasOP(o.id), std=minHechos(o)/60; const eq=std/(minutos(f)/60);
    return {o, f, hs, std, ef:std/hs, ficha:costoMO(f), real:hs*TARIFA_HORA/eq}; });
  const pz=S.piezas.filter(p=>p.estado==='Revisado'); const apr=pz.reduce((a,p)=>a+p.aprobadas,0), rech=pz.reduce((a,p)=>a+p.rech,0);
  const porPer=personas('MAN').map(p=>{ const rs=pz.filter(r=>r.persona===p); const a=rs.reduce((s,r)=>s+r.aprobadas,0), r=rs.reduce((s,x)=>s+x.rech,0); const parte=rs.length?parteN(rs.sort((x,y)=>y.rech-x.rech)[0])[0]:''; return {p, a, r, tasa:r/((a+r)||1), parte}; });
  const matPerdido=pz.reduce((a,p)=>a+p.rech*(p.parte===0?0:costoMat(F(OPx(p.op).ficha))*0.5),0); // a medio camino se pierde ~la mitad del material
  const q=S.horas.filter(enQuincena), tot=q.reduce((a,h)=>a+h.horas,0), enOP=q.filter(h=>h.op&&h.op!=='OM').reduce((a,h)=>a+h.horas,0), enOM=q.filter(h=>h.op==='OM').reduce((a,h)=>a+h.horas,0);
  return {tex, apr, rech, porPer, matPerdido, tot, enOP, enOM}; }
function hallazgos(A){ const h=[];
  A.tex.filter(x=>x.ef<.9).forEach(x=>h.push({tono:'rojo', ic:'⏱️', t:`${x.o.id} (${x.f.nombre}) va ${Math.round((1/x.ef-1)*100)} % más lento que la ficha`, d:`La ficha dice ${num(minutos(x.f))} min por pieza. Con lo real, la mano de obra sale en ${Q(x.real)} y no en ${Q(x.ficha)}. Puede ser la ficha o algo del proceso.`, btn:'Revisar la ficha', fn:`go('ficha/${x.f.id}')`}));
  A.porPer.filter(x=>x.tasa>.05).forEach(x=>h.push({tono:'amar', ic:'🪡', t:`${x.p} tiene ${Math.round(x.tasa*100)} % de piezas rechazadas en “${x.parte}”`, d:'A destajo no se pagan, pero sí se pierde material y tiempo. Conviene acompañar la técnica, no castigar.', btn:'Ver piezas', fn:`go('produccion/revisar')`}));
  if(A.enOM/A.tot>.1) h.push({tono:'amar', ic:'🧪', t:`${Math.round(A.enOM/A.tot*100)} % de las horas del taller se fueron a muestras`, d:`Son ${num(A.enOM,0)} h (${Q0(A.enOM*TARIFA_HORA)}). ¿Se le cobran al cliente o se suman al precio?`, btn:'Ver muestras', fn:`go('muestras')`});
  S.fichas.filter(f=>areaF(f)==='MAN').forEach(f=>{ const g=ganaHora(f); if(g<TARIFA_HORA) h.push({tono:'amar', ic:'⚖️', t:`En ${f.nombre}, a ritmo normal se gana ${Q(g)} por hora`, d:`Es menos que el taller textil (${Q(TARIFA_HORA)}/h). Revisar que el precio por pieza sea justo.`, btn:'Ver ficha', fn:`go('ficha/${f.id}')`}); });
  return h; }
function vAnalizar(){ if(!can('costos')) return vSinPermiso(); const A=analisis(), H=hallazgos(A);
  return pantalla([['Producción','produccion'],['Analizar','']], 'Analizar y mejorar', 'Lo que realmente pasó contra lo que dice la ficha. Cada hallazgo trae qué hacer.', `
  <h2>Lo que hay que mirar</h2>
  ${H.length?H.map(x=>`<div class="pr-hall ${x.tono}"><span class="pr-hic">${x.ic}</span><div><b>${x.t}</b><small>${x.d}</small></div><button class="btn sm" onclick="${x.fn}">${x.btn}</button></div>`).join(''):'<p>✅ Todo dentro de lo normal.</p>'}
  <h2>Cómo va cada línea</h2>
  <div class="pr-dos">
   <div class="card"><div class="pr-lin">${LINEAS.TEX.ic} <b>Taller textil</b> <span class="tag">por hora</span></div>
    <div class="kpis"><div class="kpi"><div class="l">Horas en órdenes</div><div class="v">${Math.round(A.enOP/A.tot*100)} %</div><div class="n">${num(A.enOP,0)} de ${num(A.tot,0)} h</div></div><div class="kpi"><div class="l">Rapidez vs ficha</div><div class="v">${Math.round(A.tex.reduce((a,x)=>a+x.std,0)/A.tex.reduce((a,x)=>a+x.hs,0)*100)} %</div><div class="n">100 % = igual a la ficha</div></div></div>
    <table class="pr-t"><tr><th>Orden</th><th>Rapidez</th><th>MO ficha</th><th>MO real</th></tr>${A.tex.map(x=>`<tr onclick="go('op/${x.o.id}')"><td>${x.o.id}<small class="mut"> ${x.f.nombre}</small></td><td><span class="tag ${x.ef<.9?'bad':x.ef<.97?'warn':'ok'}">${Math.round(x.ef*100)} %</span></td><td>${Q(x.ficha)}</td><td><b>${Q(x.real)}</b></td></tr>`).join('')}</table>
    <p class="mut">Por hora, <b>el costo sube si se va más lento</b>. Lo que se mide: rapidez contra la ficha.</p></div>
   <div class="card"><div class="pr-lin">${LINEAS.MAN.ic} <b>Manufactura</b> <span class="tag gi">por pieza</span></div>
    <div class="kpis"><div class="kpi"><div class="l">Piezas aprobadas</div><div class="v">${num(A.apr,0)}</div><div class="n">esta quincena</div></div><div class="kpi"><div class="l">Rechazo</div><div class="v">${num(A.rech/(A.apr+A.rech)*100)} %</div><div class="n">${A.rech} piezas · ~${Q0(A.matPerdido)} en material</div></div></div>
    <table class="pr-t"><tr><th>Persona</th><th>Aprobadas</th><th>Rechazo</th></tr>${A.porPer.map(x=>`<tr><td><b>${x.p}</b></td><td>${x.a}</td><td><span class="tag ${x.tasa>.05?'warn':'ok'}">${num(x.tasa*100)} %</span></td></tr>`).join('')}</table>
    <p class="mut">Por pieza, <b>el costo no sube si se va lento</b>: lo que se cuida es la calidad y la fecha.</p></div>
  </div>
  <h2>¿Conviene por hora o por pieza?</h2>
  <div class="card" style="overflow-x:auto"><table class="pr-t"><tr><th>Producto</th><th>Lo hace</th><th>Tiempo ficha</th><th>Si fuera por hora</th><th>Por pieza</th><th>La persona gana por hora</th></tr>
   ${S.fichas.map(f=>{ const man=areaF(f)==='MAN'; return `<tr onclick="go('ficha/${f.id}')"><td>${f.nombre}</td><td>${LINEAS[areaF(f)].ic} ${LINEAS[areaF(f)].nombre}</td><td>${num(minutos(f))} min</td><td>${Q(porHora(f))}</td><td>${man?Q(costoMO(f)):'<span class="mut">—</span>'}</td><td>${man?`<span class="tag ${ganaHora(f)<TARIFA_HORA?'warn':'ok'}">${Q(ganaHora(f))}</span>`:`<span class="mut">${Q(TARIFA_HORA)}</span>`}</td></tr>`; }).join('')}</table>
   <p class="mut">Regla para decidir: <b>por pieza</b> cuando el trabajo es repetido y fácil de contar (pulseras, llaveros); <b>por hora</b> cuando hay que cortar, ajustar o cambia mucho de un pedido a otro.</p></div>`); }

/* ---------- hub ---------- */
V.produccion = (arg) => {
  if(arg==='paso') return vPPaso(); if(arg==='planificar') return vPlanificar(); if(arg==='horas') return vHoras();
  if(arg==='revisar') return vRevisar(); if(arg==='pagar') return vPagar(); if(arg==='analizar') return vAnalizar();
  const pend=S.piezas.filter(p=>p.estado==='Por revisar'); const pl=can('costos')||can('finanzas'); const H=can('costos')?hallazgos(analisis()):[];
  const env=S.planillas.find(x=>x.q===QUINCENA.desde);
  const grupos=[
    {t:'Planificar', d:'¿Nos alcanza para la fecha?', items:[{ic:'📅', t:'Capacidad por línea', d:'textil en horas, manufactura por ritmo', fn:`go('produccion/planificar')`}]},
    {t:'Producir y anotar', d:'Lo que se hizo, el mismo día', items:[{ic:'🧩', t:'Anotar piezas', d:'manufactura · quién, qué parte, cuántas', fn:`pIni('destajo')`},{ic:'⏱️', t:'Horas del taller', d:'textil · salen de la asistencia', fn:`go('produccion/horas')`}]},
    {t:'Controlar', d:'Nada se paga sin revisar', items:[{ic:'🔍', t:'Revisar piezas', d:'aprobar o rechazar con motivo', fn:`go('produccion/revisar')`, n:pend.length||'', tono:pend.length?'rojo':''}]}];
  if(pl) grupos.push({t:'Pagar', d:'Planilla de la quincena', items:[{ic:'💵', t:'Planilla', d:env?'enviada a Finanzas':'horas × tarifa · piezas × precio', fn:`go('produccion/pagar')`}]});
  if(can('costos')) grupos.push({t:'Analizar y mejorar', d:'Real contra ficha', items:[{ic:'📈', t:'Qué aprendimos', d:'tiempos, rechazos, costo real', fn:`go('produccion/analizar')`, n:H.length||'', tono:H.length?'gi':''}]});
  const lineas=`<div class="pr-lineas">${Object.entries(LINEAS).map(([k,l])=>`<div class="pr-lcard"><span>${l.ic}</span><div><b>${l.nombre}</b> <span class="tag ${k==='MAN'?'gi':''}">${l.pago}</span><small>${l.d}</small><small class="mut">${opsDe(k).length} órdenes abiertas · ${personas(k).length} personas (${personas(k).join(', ')})</small></div></div>`).join('')}</div>`;
  return hub({titulo:'Producción: textil y manufactura', sub:'Cada línea se paga distinto, pero las dos siguen el mismo camino: planificar → hacer y anotar → revisar → pagar → aprender.', arriba:lineas,
    avisos:[pend.length&&{tono:'rojo', txt:`🔍 Hay <b>${pend.length} entregas de piezas</b> esperando revisión.`, btn:'Revisar', fn:`go('produccion/revisar')`}, H[0]&&{txt:`${H[0].ic} ${H[0].t}`, btn:'Ver', fn:`go('produccion/analizar')`}].filter(Boolean),
    grupos}).replace('<div class="hub-pasos">', `<div class="hub-pasos p${grupos.length}">`); };

/* ---------- conectar con el resto ---------- */
NAV.splice(NAV.findIndex(n=>n[0]==='ops')+1, 0, ['produccion','Textil y Manufactura']);
const _fichaP = V.ficha;
V.ficha = id => { let h=_fichaP(id); const f=F(id); if(!f) return h; const man=areaF(f)==='MAN';
  if(man) h=h.replace(/\([\d.,]+ min × Q [\d.,]+\/h\)/, '(pago por pieza, suma de las partes)');
  const tabla=`<h2>Lo hace: ${LINEAS[areaF(f)].ic} ${LINEAS[areaF(f)].nombre} · ${LINEAS[areaF(f)].pago.toLowerCase()}</h2>${man&&(can('costos')||rol==='taller')?`<table class="pr-t"><tr><th>Parte del trabajo</th><th>Tiempo</th><th>Se paga por pieza</th></tr>${f.ops.map(o=>`<tr><td>${o[0]}</td><td>${num(o[1])} min</td><td>${Q(tarifaParte(o))}</td></tr>`).join('')}<tr><td><b>Total</b></td><td>${num(minutos(f))} min</td><td><b>${Q(costoMO(f))}</b></td></tr></table><p class="mut">A ritmo de ficha la persona gana ${Q(ganaHora(f))} por hora.</p>`:`<p class="mut">${LINEAS[areaF(f)].d}</p>`}`;
  return h.replace('<h2>Paso a paso</h2>', tabla+'<h2>Paso a paso</h2>'); };
const _tareasP = tareasHoy;
tareasHoy = function(){ const t=_tareasP(); const n=S.piezas.filter(p=>p.estado==='Por revisar').length;
  if(rol==='taller'&&n) t.unshift({ic:'🔍', t:`Revisar ${n} entregas de piezas`, s:'manufactura · solo se pagan las aprobadas', go:()=>go('produccion/revisar')});
  if(can('finanzas')&&!S.planillas.find(x=>x.q===QUINCENA.desde)) t.push({ic:'💵', t:'Planilla de la quincena', s:`${QUINCENA.t} · textil por hora y manufactura por pieza`, go:()=>go('produccion/pagar')});
  return t; };
const _atajosP = atajos;
atajos = function(){ const a=_atajosP(); if(rol==='taller') a.splice(1,0,['🧩','Anotar piezas',"pIni('destajo')"],['🔍','Revisar piezas',"go('produccion/revisar')"]); return a; };

/* flujos por canal: ¿lo hace Manufactura? */
AREAS_C.Manufactura = {c:'#7a4f8c', bg:'#f3e9f6'};
['b2b','retail'].forEach(k=>{ const ch=CANALES[k]; if(ch.vars.find(x=>x[0]==='manuf')) return;
  ch.vars.splice(ch.vars.findIndex(x=>x[0]==='capacidad')+1, 0, ['manuf','¿Lo hace Manufactura (se paga por pieza)?', false]);
  const ok = k==='b2b' ? v=>v.acepta : ()=>true;
  const i=ch.pasos.findIndex(p=>p.t.startsWith('OP ·'));
  ch.pasos.splice(i+1, 0,
    {t:'Repartir el trabajo por pieza', a:'Manufactura', d:'Cada persona sabe qué parte hace y cuánto se le paga por pieza.', auto:'Toma el precio de cada parte de la ficha.', de:'propuesta', si:v=>ok(v)&&v.manuf, motivo:'Se agrega porque lo hace Manufactura (pago por pieza).'},
    {t:'Las horas se ligan a la orden', a:'Taller', d:'Al marcar entrada con la tarjeta, se elige en qué orden se trabaja.', auto:'Compara las horas reales con el tiempo de la ficha.', de:'propuesta', si:v=>ok(v)&&!v.manuf, salta:'Se salta: lo hace Manufactura, se paga por pieza.'},
    {t:'Revisar y aprobar piezas', a:'Coordinación', d:'Se cuentan y revisan las piezas de cada persona. Solo se pagan las aprobadas.', auto:'Las aprobadas suben al avance de la OP y a la planilla.', de:'propuesta', si:v=>ok(v)&&v.manuf, motivo:'Se agrega porque a destajo se paga por pieza aprobada.'});
  ch.pasos.push({t:'¿Cuánto costó de verdad?', a:'Finanzas', d:'Costo real (horas o piezas pagadas, material, rechazos) contra la ficha.', auto:'Si la diferencia es grande, sugiere actualizar la ficha o el precio.', de:'propuesta', si:ok});
});
const _capP = capacidad; // para manufactura la capacidad es por ritmo, no por horas de planilla
capacidad = function(f, qty, entrega, desde){ const c=_capP(f,qty,entrega,desde); if(areaF(f)==='MAN') c.costo=costoMO(f)*qty; return c; };

/* Para Adrián */
const _adr6 = V.adrian;
V.adrian = () => _adr6().replace('<h2>10 · Prioridad', `<h2>10 · Líneas de producción y forma de pago</h2>
<div class="card"><p><b>Qué ya existe en taller-nfc:</b> asistencia con tarjeta (horas), Manufactura · entregas por pieza (buenas y rechazadas) y la nómina quincenal (textil por hora, manufactura por pieza). <b>No se rehace nada de eso.</b></p>
<p><b>Lo nuevo:</b></p><ol>
<li><b>Ficha con línea:</b> campo <code>area</code> = <code>TEX</code> (por hora) o <code>MAN</code> (por pieza). En MAN, cada parte del trabajo (<code>ops</code>) lleva su precio por pieza: <code>[parte, minutos, etapa, Q_por_pieza]</code>. Así el costo de mano de obra de la ficha es: TEX = minutos/60 × tarifa; MAN = suma de precios por pieza.</li>
<li><b>Horas ligadas a una orden:</b> al marcar entrada (o al cambiar de tarea) la persona elige la OP, una muestra (OM) u "otras tareas". Un toque en el celular.</li>
<li><b>Entregas por pieza ligadas a OP + parte</b>, con estado <code>Por revisar → Revisado</code>. Solo al revisar suben al avance de la OP y a la nómina. Rechazadas con motivo (costura, medida, mancha, otro).</li>
<li><b>Planilla → Finanzas:</b> el total de la quincena se manda como decisión a Finanzas (como las demás aprobaciones).</li>
<li><b>Análisis:</b> TEX = rapidez real contra la ficha (horas reales vs minutos estándar de lo avanzado) y % de horas en órdenes vs muestras. MAN = % de rechazo por persona y parte, material perdido, y cuánto gana por hora a ritmo de ficha (para revisar que el precio por pieza sea justo).</li>
<li><b>Personas solo por código</b> (TX-01, MF-01) en todas las pantallas de análisis.</li></ol>
<p class="mut">Prototipo: pantallas en <code>#produccion</code>. Datos de ejemplo; las fichas F08 y F09 son inventadas para mostrar manufactura.</p></div>
<h2>11 · Prioridad`);

/* lo nuevo ahora es Producción */
const _renderP = render;
render = function(){ _renderP(); const r=(location.hash||'').slice(1); const b=document.querySelector('#app .e-nuevo');
  if(b){ if(r.startsWith('produccion')) b.remove(); else { b.setAttribute('onclick',"go('produccion')"); b.innerHTML='<span>✨ Nuevo</span><b>Textil y Manufactura</b><small>por hora y por pieza · revisar antes de pagar · qué aprendimos</small><u>Abrir →</u>'; } }
  document.querySelectorAll('a.e-navnuevo').forEach(a=>a.classList.remove('e-navnuevo'));
  document.querySelectorAll('a[href="#produccion"]').forEach(a=>a.classList.add('e-navnuevo')); };
render();
