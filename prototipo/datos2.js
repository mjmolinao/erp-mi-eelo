/* Datos de EJEMPLO adicionales: bodega real (estructura de Comercial y Tiendita), serigrafía/DTF, despacho, compras. */
function SEED(){
  const s = SEED0();
  s.materiales.push(
    {id:'M16', nombre:'Manta cruda Z78', cat:'Tela', unidad:'yd', ancho:'70"', costo:14.00, stock:60, min:30, prov:'P1', color:'#efe5d4'},
    {id:'M17', nombre:'Vendeval blanca', cat:'Tela', unidad:'yd', ancho:'60"', costo:7.50, stock:2380, min:500, prov:'P1', color:'#f7f7f5'},
    {id:'M18', nombre:'Vendeval negra', cat:'Tela', unidad:'yd', ancho:'60"', costo:7.50, stock:1650, min:500, prov:'P1', color:'#222'},
    {id:'M19', nombre:'Canva verde', cat:'Tela', unidad:'yd', ancho:'72" doble ancho', costo:16.00, stock:9.5, min:10, prov:'P1', color:'#6d8a62'},
    {id:'M20', nombre:'Tela típica', cat:'Tela', unidad:'yd', ancho:'36"', costo:40.00, stock:18, min:10, prov:'P1', color:'#b4495b'},
    {id:'M21', nombre:'Sábana verde', cat:'Tela', unidad:'yd', ancho:'90"', costo:28.00, stock:61, min:20, prov:'P1', color:'#7c9a7e'},
    {id:'M22', nombre:'Sábana naranja', cat:'Tela', unidad:'yd', ancho:'90"', costo:26.00, stock:33, min:20, prov:'P1', color:'#e0884f'},
    {id:'M23', nombre:'Backbone blanco · P#10000457', cat:'Avíos', unidad:'pza', ancho:'cartón', costo:3.20, stock:410, min:150, prov:'P3', color:'#fff'},
    {id:'M24', nombre:'Backbone gris · P#10000486', cat:'Avíos', unidad:'pza', ancho:'cartón', costo:2.90, stock:120, min:200, prov:'P3', color:'#9a9a9a'},
    {id:'M25', nombre:'Emulsión fotosensible', cat:'Serigrafía', unidad:'kg', ancho:'—', costo:210.00, stock:1.2, min:0.5, prov:'P4', color:'#7d6fb0'},
    {id:'M26', nombre:'Tinta base blanca', cat:'Serigrafía', unidad:'kg', ancho:'—', costo:95.00, stock:3.1, min:1, prov:'P4', color:'#fafafa'},
    {id:'M27', nombre:'Pigmento rojo', cat:'Serigrafía', unidad:'kg', ancho:'—', costo:140.00, stock:0.6, min:0.3, prov:'P4', color:'#c0392b'},
    {id:'M28', nombre:'Pigmento amarillo', cat:'Serigrafía', unidad:'kg', ancho:'—', costo:140.00, stock:0.45, min:0.3, prov:'P4', color:'#e8b923'},
    {id:'M29', nombre:'Pigmento azul', cat:'Serigrafía', unidad:'kg', ancho:'—', costo:140.00, stock:0.7, min:0.3, prov:'P4', color:'#2c4f7c'}
  );
  s.comprasTela = [ // yardas compradas por mes (ejemplo, como la hoja "Tela - mi eelo")
    {mes:'Ene', items:[['M04',600],['M01',180],['M19',15],['M20',25]]},
    {mes:'Feb', items:[['M21',90],['M22',40]]},
    {mes:'Mar', items:[['M01',30]]}, {mes:'Abr', items:[['M03',200]]}, {mes:'May', items:[['M01',250],['M17',2800],['M18',2000]]},
    {mes:'Jun', items:[]}, {mes:'Jul', items:[['M02',300],['M04',120]]}, {mes:'Ago', items:[['M01',400]]},
    {mes:'Sep', items:[['M03',300],['M06',60]]}, {mes:'Oct', items:[['M01',150],['M05',80]]}, {mes:'Nov', items:[['M03',120],['M16',60]]}
  ];
  s.dtf = [ // pedidos de DTF: lo que entra, se usa y sobra
    {id:'DTF-124', fecha:'2026-11-24', op:'OP26-044', arte:'Logo ONG pecho', w:8, h:8, metros:1, recibidas:66, usadas:0, danadas:0},
    {id:'DTF-121', fecha:'2026-11-12', op:'OP26-042', arte:'mi eelo frente', w:20, h:25, metros:12, recibidas:132, usadas:123, danadas:3},
    {id:'DTF-118', fecha:'2026-11-10', op:'OP26-041', arte:'Logo hotel', w:8, h:8, metros:5, recibidas:330, usadas:304, danadas:6},
    {id:'DTF-112', fecha:'2026-10-20', op:'Stock', arte:'Cosmetiquera esquina', w:8, h:8, metros:2, recibidas:132, usadas:95, danadas:2},
    {id:'DTF-109', fecha:'2026-10-02', op:'OM26-012', arte:'Muestras 8M', w:12, h:15, metros:1, recibidas:28, usadas:9, danadas:1}
  ];
  s.colores = [ // codificación de colores de serigrafía · receta por kg de tinta
    {cod:'SER-C01', nombre:'Coral mi eelo', hex:'#E89777', receta:[['M26',620],['M27',230],['M28',150]], gPieza:12, malla:110, usos:['Guatemala Stamp Tote','Tote 25N']},
    {cod:'SER-A02', nombre:'Azul pizarra', hex:'#385568', receta:[['M26',300],['M29',560],['M27',40],['M28',100]], gPieza:11, malla:110, usos:['Bolsa de empaque 25×30']},
    {cod:'SER-V03', nombre:'Verde salvia', hex:'#95ADA8', receta:[['M26',720],['M29',160],['M28',120]], gPieza:12, malla:120, usos:['Colección Madres']},
    {cod:'SER-R04', nombre:'Rosa viejo', hex:'#D2837A', receta:[['M26',700],['M27',220],['M29',30],['M28',50]], gPieza:12, malla:110, usos:['San Valentín']},
    {cod:'SER-B05', nombre:'Blanco cubriente', hex:'#FFFFFF', receta:[['M26',1000]], gPieza:16, malla:90, usos:['Rise Tote (sobre negro)']}
  ];
  s.registroSer = [ // "cómo se hizo un producto"
    {fecha:'2026-11-24', ficha:'F03', op:'OP26-043', tecnica:'Serigrafía', color:'SER-C01', malla:110, pasadas:2, secado:'24 h al aire', temp:'—', resp:'Serigrafía', nota:'Registro con 3 pines; probar 3 pasadas en lona gruesa'},
    {fecha:'2026-11-12', ficha:'F01', op:'OP26-042', tecnica:'DTF', color:'—', malla:'—', pasadas:'—', secado:'retirar en frío', temp:'160 °C · 15 s', resp:'Taller', nota:'Presión media; 3 piezas despegadas por plancha fría al inicio'},
    {fecha:'2026-11-10', ficha:'F06', op:'OP26-041', tecnica:'DTF', color:'—', malla:'—', pasadas:'—', secado:'retirar en frío', temp:'155 °C · 12 s', resp:'Bodega', nota:'Manta delgada: bajar temperatura'}
  ];
  s.consumo = [ // consumo mensual de serigrafía y DTF (ejemplo)
    {mes:'Jul', tinta:1.4, emulsion:0.2, dtfm:9}, {mes:'Ago', tinta:2.1, emulsion:0.3, dtfm:14}, {mes:'Sep', tinta:0.8, emulsion:0.1, dtfm:22},
    {mes:'Oct', tinta:1.6, emulsion:0.25, dtfm:11}, {mes:'Nov', tinta:2.4, emulsion:0.3, dtfm:18}
  ];
  s.tienda = [ // producto terminado · estructura de "Tiendita control"
    {cod:'TT-001', ficha:'F01', nombre:'mamaTote', cat:'Bolsas / Totes', variante:'Natural', inicial:30, entradas:40, vendidas:24, min:10, precios:[285,260,200]},
    {cod:'TT-002', ficha:'F01', nombre:'mamaTote', cat:'Bolsas / Totes', variante:'Negro', inicial:12, entradas:0, vendidas:9, min:8, precios:[285,260,200]},
    {cod:'TT-003', ficha:'F02', nombre:'Rise Tote', cat:'Bolsas / Totes', variante:'Negro', inicial:20, entradas:0, vendidas:8, min:8, precios:[245,220,180]},
    {cod:'TT-004', ficha:'F03', nombre:'Guatemala Stamp Tote', cat:'Bolsas / Totes', variante:'Natural', inicial:15, entradas:0, vendidas:7, min:10, precios:[265,240,190]},
    {cod:'MR-001', ficha:null, nombre:'Morralito de retazos', cat:'Morralitos', variante:'Mixto', inicial:18, entradas:6, vendidas:11, min:6, precios:[120,110,90]},
    {cod:'AC-001', ficha:'F05', nombre:'Cosmetiquera', cat:'Accesorios', variante:'Gris', inicial:25, entradas:10, vendidas:5, min:8, precios:[125,110,85]},
    {cod:'AC-002', ficha:null, nombre:'Llavero de lona', cat:'Accesorios', variante:'Coral', inicial:40, entradas:0, vendidas:33, min:15, precios:[35,30,25]},
    {cod:'RO-001', ficha:null, nombre:'Playera mi eelo', cat:'Ropa', variante:'Negra · M', inicial:10, entradas:0, vendidas:6, min:4, precios:[150,130,100]},
    {cod:'HO-001', ficha:null, nombre:'Individual de mesa', cat:'Hogar', variante:'Sábana verde', inicial:16, entradas:0, vendidas:2, min:6, precios:[95,85,70]}
  ];
  s.ventasTienda = [
    {fecha:'2026-11-25', cod:'AC-002', qty:3, tipo:'Extranjero', metodo:'Efectivo', atendio:'Coordinación'},
    {fecha:'2026-11-25', cod:'TT-001', qty:1, tipo:'Extranjero', metodo:'Tarjeta', atendio:'Coordinación'},
    {fecha:'2026-11-21', cod:'AC-001', qty:3, tipo:'Guatemalteco', metodo:'Transferencia', atendio:'Bodega'},
    {fecha:'2026-11-21', cod:'TT-004', qty:1, tipo:'Personal Creamos', metodo:'Efectivo', atendio:'Bodega'}
  ];
  s.compras = [ // estructura de la hoja "Compras" del Comercial
    {fecha:'2026-11-25', dte:'DTE ···8841', desc:'Manta Z37 120 yd', monto:1140, tipo:'Materiales Taller', ref:'STOCK', pago:'Pagado'},
    {fecha:'2026-11-24', dte:'DTE ···2210', desc:'DTF logo ONG 1 m', monto:85, tipo:'Materiales Taller', ref:'OP26-044', pago:'Pendiente'},
    {fecha:'2026-11-18', dte:'DTE ···7736', desc:'Agujas y aceite máquinas', monto:240, tipo:'Mantenimiento', ref:'—', pago:'Pagado'},
    {fecha:'2026-11-12', dte:'DTE ···5521', desc:'DTF mi eelo frente 12 m', monto:1020, tipo:'Materiales Taller', ref:'OP26-042', pago:'Pagado'},
    {fecha:'2026-11-07', dte:'DTE ···1180', desc:'Cajas de envío (25)', monto:310, tipo:'Compras Operativas', ref:'—', pago:'Pagado'}
  ];
  // despacho por pedido (como columnas de envío del Comercial)
  const env = {
    'PD-0612':{req:true, destino:'Nashville, EE. UU.', status:'Por despachar', encargado:'Cargo expreso', guia:'', fecha:null},
    'PD-0611':{req:true, destino:'Ciudad de Guatemala', status:'En producción', encargado:'mi eelo (entrega propia)', guia:'', fecha:null},
    '#1342':{req:true, destino:'New York, EE. UU.', status:'Por despachar', encargado:'Correo internacional', guia:'', fecha:null},
    '#1341':{req:true, destino:'San Diego, EE. UU.', status:'En ruta', encargado:'Correo internacional', guia:'GT 77 341 ···', fecha:'2026-11-25'},
    '#1340':{req:true, destino:'Melbourne, Australia', status:'Entregado', encargado:'Correo internacional', guia:'GT 77 296 ···', fecha:'2026-11-23'},
    'PD-0605':{req:true, destino:'Antigua Guatemala', status:'Entregado', encargado:'mi eelo (entrega propia)', guia:'—', fecha:'2026-11-04'},
    'PD-0598':{req:true, destino:'Antigua Guatemala', status:'Entregado', encargado:'Cargo expreso', guia:'4119 ···', fecha:'2026-10-09'}
  };
  s.pedidos.forEach(p => { p.envio = env[p.id] || (p.canal==='Tiendita' ? {req:false} : {req:true, destino:'—', status:'Entregado', encargado:'—', guia:'—', fecha:p.fecha}); });
  return s;
}
