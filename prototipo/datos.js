/* Datos de EJEMPLO para el prototipo. Nada aquí es real. */
const HOY = '2026-11-26';
const TARIFA_HORA = 15.00; // promedio de categorías A–D (en el sistema real viene de taller-nfc)

const ROLES = {
  admin:    {nombre:'Administración (todo)', costos:true, ventas:true, finanzas:true, bodega:true, donaciones:true},
  majo:     {nombre:'Ventas y costos', costos:true, ventas:true, finanzas:false, bodega:true, donaciones:true},
  bodega:   {nombre:'Bodega · costos', costos:true, ventas:false, finanzas:false, bodega:true},
  finanzas: {nombre:'Finanzas', costos:true, ventas:true, finanzas:true, bodega:false},
  taller:   {nombre:'Taller · coordinación', costos:false, ventas:false, finanzas:false, bodega:false}
};

function SEED0(){ return {
proveedores:[
  {id:'P1', nombre:'Proveedor de telas A', rubro:'Telas (manta, lona, oxford)', contacto:'WhatsApp', dias:3, nota:'Pedido mínimo 20 yd'},
  {id:'P2', nombre:'Proveedor DTF B', rubro:'Impresión DTF', contacto:'Correo', dias:2, nota:'Cobra por metro lineal de 58 cm'},
  {id:'P3', nombre:'Avíos C', rubro:'Zippers, cinta, etiquetas', contacto:'Tienda', dias:1, nota:''},
  {id:'P4', nombre:'Serigrafía D', rubro:'Tintas y emulsión', contacto:'WhatsApp', dias:4, nota:''}
],
materiales:[
  {id:'M01', nombre:'Lona cruda beige', cat:'Tela', unidad:'yd', ancho:'64"', costo:29.50, stock:42, min:30, prov:'P1', color:'#e6dccb'},
  {id:'M02', nombre:'Lona cruda negra', cat:'Tela', unidad:'yd', ancho:'64"', costo:32.00, stock:24, min:20, prov:'P1', color:'#2c2c2c'},
  {id:'M03', nombre:'Manta cruda Z37', cat:'Tela', unidad:'yd', ancho:'34"', costo:9.50, stock:180, min:60, prov:'P1', color:'#efe7d8'},
  {id:'M04', nombre:'Manta cruda Z80', cat:'Tela', unidad:'yd', ancho:'70"', costo:26.00, stock:14, min:25, prov:'P1', color:'#ece2d0'},
  {id:'M05', nombre:'Oxford', cat:'Tela', unidad:'yd', ancho:'66"', costo:13.00, stock:55, min:20, prov:'P1', color:'#d9d4cc'},
  {id:'M06', nombre:'Lona Stephany', cat:'Tela', unidad:'yd', ancho:'59"', costo:21.78, stock:33, min:15, prov:'P1', color:'#c9b9a3'},
  {id:'M07', nombre:'DTF logo 20×25 cm', cat:'DTF', unidad:'pza', ancho:'20×25 cm', costo:6.50, stock:140, min:100, prov:'P2', color:'#E89777'},
  {id:'M08', nombre:'DTF pequeño 8×8 cm', cat:'DTF', unidad:'pza', ancho:'8×8 cm', costo:2.10, stock:410, min:150, prov:'P2', color:'#E89777'},
  {id:'M09', nombre:'Webbing polipropileno 1.5"', cat:'Avíos', unidad:'yd', ancho:'1.5"', costo:2.75, stock:380, min:150, prov:'P3', color:'#b79b78'},
  {id:'M10', nombre:'Zipper #5', cat:'Avíos', unidad:'pza', ancho:'25 cm', costo:4.00, stock:64, min:50, prov:'P3', color:'#888'},
  {id:'M11', nombre:'Hilo poliéster (cono)', cat:'Avíos', unidad:'cono', ancho:'5000 yd', costo:18.00, stock:21, min:10, prov:'P3', color:'#ddd'},
  {id:'M12', nombre:'Etiqueta tejida mi eelo', cat:'Avíos', unidad:'pza', ancho:'4×2 cm', costo:0.85, stock:860, min:300, prov:'P3', color:'#385568'},
  {id:'M13', nombre:'Cinta bies algodón', cat:'Avíos', unidad:'yd', ancho:'1"', costo:1.20, stock:290, min:100, prov:'P3', color:'#e3d6c9'},
  {id:'M14', nombre:'Tinta serigrafía SER-C01 coral', cat:'Serigrafía', unidad:'kg', ancho:'—', costo:120.00, stock:0.8, min:1, prov:'P4', color:'#E89777'},
  {id:'M15', nombre:'Tinta serigrafía SER-A02 azul', cat:'Serigrafía', unidad:'kg', ancho:'—', costo:120.00, stock:2.4, min:1, prov:'P4', color:'#385568'}
],
fichas:[
  {id:'F01', nombre:'mamaTote', linea:'Tienda', version:'v3', estado:'Aprobada', medidas:{ancho:38,alto:42,fuelle:10,asa:60}, colores:['Natural','Negro'], shopify:{sku:'MT-NAT', precio:285, stock:46},
   materiales:[['M01',0.65],['M09',1.6],['M07',1],['M12',1],['M11',0.02]],
   ops:[['Corte',4,'Corte'],['Plancha DTF',2,'DTF'],['Costura cuerpo y fuelle',16,'Costura'],['Costura de asas',6,'Costura'],['Revisión y remate',3,'Calidad'],['Empaque',1,'Empaque']],
   tecnica:'DTF 20×25 cm centrado, a 9 cm del borde superior', pasos:['Cortar 2 frentes 40×44 cm y 1 base 40×12 cm (patrón PT-01)','Planchar DTF 15 s a 160 °C, retirar en frío','Unir laterales con costura francesa','Pegar fuelle a base y voltear','Coser asas en X reforzada, 4 cm hacia adentro','Revisar hilos, medidas y DTF; empacar']},
  {id:'F02', nombre:'Rise Tote', linea:'Tienda', version:'v2', estado:'Aprobada', medidas:{ancho:36,alto:40,fuelle:0,asa:55}, colores:['Negro'], shopify:{sku:'RISE-NEG', precio:245, stock:12},
   materiales:[['M02',0.55],['M09',1.4],['M07',1],['M12',1],['M11',0.02]],
   ops:[['Corte',3,'Corte'],['Plancha DTF',2,'DTF'],['Costura',14,'Costura'],['Revisión y remate',3,'Calidad'],['Empaque',1,'Empaque']],
   tecnica:'DTF blanco 20×25 cm', pasos:['Cortar 2 piezas 38×42 cm','Planchar DTF','Coser laterales y fondo','Coser asas','Revisar y empacar']},
  {id:'F03', nombre:'Guatemala Stamp Tote', linea:'Tienda', version:'v4', estado:'Aprobada', medidas:{ancho:38,alto:40,fuelle:8,asa:60}, colores:['Natural'], shopify:{sku:'GST-NAT', precio:265, stock:8},
   materiales:[['M04',0.6],['M09',1.6],['M14',0.012],['M12',1],['M11',0.02]],
   ops:[['Corte',4,'Corte'],['Serigrafía 1 tinta',5,'Serigrafía'],['Costura',18,'Costura'],['Revisión y remate',3,'Calidad'],['Empaque',1,'Empaque']],
   tecnica:'Serigrafía 1 tinta SER-C01 coral, malla 110, 2 pasadas', pasos:['Cortar piezas (patrón PT-03)','Imprimir serigrafía, secar 24 h','Coser cuerpo y fuelle','Coser asas','Revisar y empacar']},
  {id:'F04', nombre:'Coco Bag Natural', linea:'Manufactura B2B', version:'v2', estado:'Aprobada', medidas:{ancho:40,alto:28,fuelle:16,asa:110}, colores:['Natural'], shopify:null,
   materiales:[['M01',0.9],['M09',2.4],['M10',1],['M13',2.2],['M12',1],['M11',0.03]],
   ops:[['Corte',7,'Corte'],['Costura cuerpo',26,'Costura'],['Zipper interior',8,'Costura'],['Ribete con bies',10,'Costura'],['Correa y funda de maleta',9,'Costura'],['Revisión',4,'Calidad'],['Empaque',2,'Empaque']],
   tecnica:'Sin impresión; ribete de cinta tejida en todos los bordes', pasos:['Cortar cuerpo, fuelles y funda de maleta','Coser zipper interior','Armar cuerpo con fuelles','Ribetear bordes con bies','Coser correa de webbing','Revisar y empacar']},
  {id:'F05', nombre:'Cosmetiquera', linea:'Tienda', version:'v1', estado:'Aprobada', medidas:{ancho:22,alto:15,fuelle:6,asa:0}, colores:['Gris','Natural'], shopify:{sku:'COS-GRI', precio:125, stock:30},
   materiales:[['M05',0.25],['M10',1],['M08',1],['M12',1],['M11',0.01]],
   ops:[['Corte',2,'Corte'],['Plancha DTF',1,'DTF'],['Zipper y cuerpo',11,'Costura'],['Revisión',2,'Calidad'],['Empaque',1,'Empaque']],
   tecnica:'DTF 8×8 cm esquina inferior', pasos:['Cortar','Planchar DTF','Coser zipper','Cerrar cuerpo y esquinas','Revisar y empacar']},
  {id:'F06', nombre:'Bolsa de empaque 25×30', linea:'Manufactura B2B', version:'v1', estado:'Aprobada', medidas:{ancho:25,alto:30,fuelle:0,asa:0}, colores:['Natural'], shopify:null,
   materiales:[['M03',0.22],['M13',0.8],['M08',1],['M11',0.01]],
   ops:[['Corte',1.5,'Corte'],['Plancha DTF',1,'DTF'],['Costura y jareta',5,'Costura'],['Revisión',1,'Calidad'],['Empaque',0.5,'Empaque']],
   tecnica:'DTF 8×8 cm logo del cliente', pasos:['Cortar 1 pieza 27×64 cm','Planchar DTF','Coser laterales y jareta','Pasar cordón de bies','Revisar']},
  {id:'F07', nombre:'Gabacha Coco', linea:'Manufactura B2B', version:'v2', estado:'Aprobada', medidas:{ancho:70,alto:85,fuelle:0,asa:0}, colores:['Natural'], shopify:null,
   materiales:[['M06',1.1],['M13',4.5],['M08',1],['M11',0.03]],
   ops:[['Corte',5,'Corte'],['Plancha DTF',1,'DTF'],['Ribete y bolsas',24,'Costura'],['Tiras',6,'Costura'],['Revisión',3,'Calidad'],['Empaque',1,'Empaque']],
   tecnica:'DTF 8×8 cm en pecho', pasos:['Cortar cuerpo y bolsas','Planchar DTF','Ribetear contorno','Coser bolsas','Coser tiras','Revisar y empacar']}
],
clientes:[ // canal: B2B (manufactura) · Aliada (tiendas que revenden) · Shopify (tienda en línea) · Tienda física
  {id:'C01', canal:'B2B', nombre:'Hotel Ejemplo', subtipo:'Packaging', pais:'GT', region:'Guatemala', sector:'Hotelería', origen:'Referido', desde:'2023-04', ultima:'2026-11', compras:14, total:61200, seg:1, correos:true},
  {id:'C02', canal:'B2B', nombre:'Café Demo', subtipo:'Private Label', pais:'GT', region:'Sacatepéquez', sector:'Restaurante', origen:'Feria', desde:'2025-03', ultima:'2026-10', compras:4, total:9800, seg:3, correos:true},
  {id:'C03', canal:'B2B', nombre:'Tienda Norte', subtipo:'Private Label', pais:'US', region:'Tennessee', sector:'Retail', origen:'Correo', desde:'2024-02', ultima:'2026-10', compras:9, total:88400, seg:1, correos:true},
  {id:'C04', canal:'B2B', nombre:'ONG Raíces', subtipo:'Production Services', pais:'GT', region:'Quetzaltenango', sector:'ONG', origen:'Referido', desde:'2022-08', ultima:'2026-11', compras:6, total:23500, seg:2, correos:false},
  {id:'C05', canal:'B2B', nombre:'Viajes Ejemplo Inc.', subtipo:'Private Label', pais:'US', region:'California', sector:'Turismo', origen:'LinkedIn', desde:'2026-09', ultima:null, compras:0, total:0, seg:5, correos:true},
  {id:'C06', canal:'B2B', nombre:'Colegio Demo', subtipo:'Private Label', pais:'GT', region:'Guatemala', sector:'Educación', origen:'Instagram', desde:'2024-05', ultima:'2024-05', compras:1, total:4300, seg:4, correos:true},
  {id:'A01', canal:'Aliada', nombre:'Boutique Antigua Demo', subtipo:'Consignación', pais:'GT', region:'Sacatepéquez', sector:'Tienda de diseño', origen:'Visita', desde:'2025-06', ultima:'2026-11', compras:7, total:15600, seg:2, correos:true},
  {id:'A02', canal:'Aliada', nombre:'Fair Trade Shop Ejemplo', subtipo:'Mayoreo', pais:'US', region:'Texas', sector:'Comercio justo', origen:'Feria', desde:'2024-10', ultima:'2026-08', compras:3, total:21900, seg:3, correos:true},
  {id:'A03', canal:'Aliada', nombre:'Tienda Museo Demo', subtipo:'Consignación', pais:'GT', region:'Guatemala', sector:'Museo', origen:'Referido', desde:'2026-10', ultima:'2026-10', compras:1, total:2800, seg:4, correos:false},
  {id:'S01', canal:'Shopify', nombre:'Ana R. (ejemplo)', subtipo:'Consumidor', pais:'US', region:'California', sector:'—', origen:'Instagram', desde:'2024-12', ultima:'2026-11', compras:4, total:1310, seg:1, correos:true},
  {id:'S02', canal:'Shopify', nombre:'Cliente Shopify (ejemplo)', subtipo:'Consumidor', pais:'US', region:'New York', sector:'—', origen:'Google', desde:'2026-11', ultima:'2026-11', compras:1, total:530, seg:3, correos:true},
  {id:'S03', canal:'Shopify', nombre:'Sofía P. (ejemplo)', subtipo:'Consumidor', pais:'GT', region:'Guatemala', sector:'—', origen:'Instagram', desde:'2025-11', ultima:'2026-11', compras:2, total:655, seg:2, correos:false},
  {id:'S04', canal:'Shopify', nombre:'Emma K. (ejemplo)', subtipo:'Consumidor', pais:'AU', region:'Victoria', sector:'—', origen:'Voluntariado', desde:'2026-03', ultima:'2026-11', compras:2, total:815, seg:2, correos:true},
  {id:'S05', canal:'Shopify', nombre:'Suscriptora (ejemplo)', subtipo:'Suscriptor', pais:'US', region:'Tennessee', sector:'—', origen:'Newsletter', desde:'2026-07', ultima:null, compras:0, total:0, seg:4, correos:true},
  {id:'T01', canal:'Tienda física', nombre:'Visitante voluntariado (ejemplo)', subtipo:'Consumidor', pais:'US', region:'Texas', sector:'—', origen:'Visita al taller', desde:'2026-11', ultima:'2026-11', compras:1, total:330, seg:3, correos:true},
  {id:'T02', canal:'Tienda física', nombre:'Personal Creamos (ejemplo)', subtipo:'Consumidor', pais:'GT', region:'Guatemala', sector:'—', origen:'Interno', desde:'2024-03', ultima:'2026-11', compras:6, total:1140, seg:1, correos:false},
  {id:'T00', canal:'Tienda física', nombre:'Consumidor final (sin datos)', subtipo:'Anónimo', pais:'GT', region:'—', sector:'—', origen:'—', desde:'2024-01', ultima:'2026-11', compras:0, total:0, seg:0, correos:false}
],
cotizaciones:[
  {id:'Q26-031', cliente:'C02', fecha:'2026-11-18', ficha:'F07', qty:12, precio:198, estado:'Enviada'},
  {id:'Q26-032', cliente:'C05', fecha:'2026-11-22', ficha:'F04', qty:250, precio:310, estado:'Borrador'}
],
pedidos:[
  {id:'PD-0611', canal:'B2B', cliente:'C01', fecha:'2026-11-05', items:[['F06',300,22]], op:'OP26-041', pago:'Anticipo 50 %', factura:null},
  {id:'PD-0612', canal:'B2B', cliente:'C03', fecha:'2026-10-28', items:[['F01',120,190]], op:'OP26-042', pago:'Pagado', factura:'Serie A · 1187'},
  {id:'PD-0613', canal:'B2B', cliente:'C04', fecha:'2026-11-20', items:[['F07',40,185]], op:'OP26-044', pago:'Pendiente', factura:null},
  {id:'#1342', canal:'Shopify', cliente:'S02', fecha:'2026-11-25', items:[['F01',1,285]], op:null, pago:'Pagado', factura:'Serie A · 1201'},
  {id:'#1341', canal:'Shopify', cliente:'S01', fecha:'2026-11-24', items:[['F03',2,265]], op:null, pago:'Pagado', factura:'Serie A · 1199'},
  {id:'#1340', canal:'Shopify', cliente:'S04', fecha:'2026-11-22', items:[['F05',1,125],['F01',1,285]], op:null, pago:'Pagado', factura:null},
  {id:'#1338', canal:'Shopify', cliente:'S03', fecha:'2026-11-17', items:[['F02',1,245]], op:null, pago:'Pagado', factura:'Serie A · 1190'},
  {id:'#1335', canal:'Shopify', cliente:'S01', fecha:'2026-11-09', items:[['F01',2,285]], op:null, pago:'Pagado', factura:'Serie A · 1182'},
  {id:'TD-221', canal:'Tiendita', cliente:'T01', fecha:'2026-11-21', items:[['F05',3,110],['F03',1,240]], op:null, pago:'Pagado', factura:null},
  {id:'TD-219', canal:'Tiendita', cliente:'T02', fecha:'2026-11-12', items:[['F01',2,260]], op:null, pago:'Pagado', factura:null},
  {id:'PD-0598', canal:'B2B', cliente:'C02', fecha:'2026-10-03', items:[['F07',10,180]], op:'OP26-036', pago:'Pagado', factura:'Serie A · 1150'},
  {id:'PD-0605', canal:'Aliada', cliente:'A01', fecha:'2026-11-03', items:[['F01',12,190],['F05',10,85]], op:null, pago:'Pagado', factura:'Serie A · 1170'},
  {id:'PD-0590', canal:'B2B', cliente:'C01', fecha:'2026-09-15', items:[['F06',500,21]], op:'OP26-031', pago:'Pagado', factura:'Serie A · 1121'}
],
ops:[
  {id:'OP26-041', pedido:'PD-0611', cliente:'C01', ficha:'F06', qty:300, entrega:'2026-12-04', resp:'Coordinación', despachado:true,
   avance:{Corte:300,DTF:300,'Serigrafía':0,Costura:182,Calidad:150,Empaque:120}, rechazadas:4, sobrante:null},
  {id:'OP26-042', pedido:'PD-0612', cliente:'C03', ficha:'F01', qty:120, entrega:'2026-11-24', resp:'Bodega', despachado:true,
   avance:{Corte:120,DTF:120,'Serigrafía':0,Costura:120,Calidad:96,Empaque:80}, rechazadas:3, sobrante:null},
  {id:'OP26-043', pedido:null, cliente:'T00', ficha:'F03', qty:80, entrega:'2026-12-08', resp:'Taller', despachado:true, coleccion:'CREAMOSJOY',
   avance:{Corte:80,DTF:0,'Serigrafía':35,Costura:0,Calidad:0,Empaque:0}, rechazadas:0, sobrante:null},
  {id:'OP26-044', pedido:'PD-0613', cliente:'C04', ficha:'F07', qty:40, entrega:'2026-12-15', resp:'Coordinación', despachado:false,
   avance:{Corte:0,DTF:0,'Serigrafía':0,Costura:0,Calidad:0,Empaque:0}, rechazadas:0, sobrante:null}
],
muestras:[
  {id:'OM26-015', nombre:'Coco Bag Satchel negro', cliente:'C05', etapa:'Revisión cliente', resp:'Ventas', nota:'Bolsillo opción A en frente'},
  {id:'OM26-016', nombre:'Tote colección 25N 2027', cliente:null, etapa:'Diseño', resp:'Diseño', nota:'Paleta naranja'},
  {id:'OM26-017', nombre:'Cartera 8M 2027', cliente:null, etapa:'Muestra en taller', resp:'Taller', nota:'5 años de mi eelo'},
  {id:'OM26-018', nombre:'Llavero de retazos', cliente:null, etapa:'Idea', resp:'Serigrafía', nota:'Aprovechar merma de lona'},
  {id:'OM26-012', nombre:'Bolsa de empaque 25×30', cliente:'C01', etapa:'Aprobada', resp:'Coordinación', nota:'Pasó a ficha F06'}
],
movimientos:[
  {fecha:'2026-11-25', tipo:'Entrada', mat:'M03', qty:120, ref:'Compra · P1', quien:'Bodega'},
  {fecha:'2026-11-24', tipo:'Salida a OP', mat:'M04', qty:50, ref:'OP26-043', quien:'Bodega'},
  {fecha:'2026-11-24', tipo:'Salida a OP', mat:'M14', qty:1.0, ref:'OP26-043', quien:'Bodega'},
  {fecha:'2026-11-20', tipo:'Devolución sobrante', mat:'M01', qty:3.5, ref:'OP26-039', quien:'Taller'},
  {fecha:'2026-11-20', tipo:'Merma', mat:'M01', qty:1.2, ref:'OP26-039', quien:'Taller'},
  {fecha:'2026-11-12', tipo:'Salida a OP', mat:'M01', qty:82, ref:'OP26-042', quien:'Bodega'}
],
caja:[
  {fecha:'2026-11-25', concepto:'Agujas máquina plana', monto:-85, quien:'Taller'},
  {fecha:'2026-11-22', concepto:'Envío a cliente (mensajería)', monto:-50, quien:'Ventas'},
  {fecha:'2026-11-18', concepto:'Reposición caja chica', monto:1000, quien:'Finanzas'},
  {fecha:'2026-11-14', concepto:'Refacción reunión equipo', monto:-120, quien:'Coordinación'}
],
ventasMes:[ // Q, últimos meses por canal (ejemplo)
  {mes:'Jul', B2B:18400, Shopify:6200, Tiendita:1900},
  {mes:'Ago', B2B:22100, Shopify:5400, Tiendita:2300},
  {mes:'Sep', B2B:15800, Shopify:7100, Tiendita:2100},
  {mes:'Oct', B2B:26900, Shopify:8300, Tiendita:2600},
  {mes:'Nov', B2B:29620, Shopify:9850, Tiendita:3240}
],
maquinas:[
  {nombre:'Máquinas planas (6)', ultimo:'2026-10-15', cada:60, video:'Limpieza y aceite de máquina plana'},
  {nombre:'Plancha DTF', ultimo:'2026-11-02', cada:30, video:'Calibrar temperatura de la plancha'},
  {nombre:'Pulpo de serigrafía', ultimo:'2026-08-20', cada:90, video:'Ajuste de registro del pulpo'},
  {nombre:'Cortadora vertical', ultimo:'2026-09-30', cada:45, video:'Afilado y cambio de cuchilla'}
],
videos:[
  {t:'Cómo cortar lona sin desperdicio', cat:'Procedimiento', dur:'4:20'},
  {t:'Planchado DTF: tiempo y temperatura', cat:'Procedimiento', dur:'2:45'},
  {t:'Costura francesa en laterales', cat:'Procedimiento', dur:'6:10'},
  {t:'Revisión de calidad antes de empacar', cat:'Calidad', dur:'3:05'},
  {t:'Limpieza y aceite de máquina plana', cat:'Mantenimiento', dur:'5:30'},
  {t:'Calibrar temperatura de la plancha', cat:'Mantenimiento', dur:'2:10'}
],
coleccion:[ // calendario 2027 (de la planificación y la pizarra)
  {nombre:'San Valentín', venta:[1,2], prod:[12,1], diseno:[11,12], color:'#D2837A'},
  {nombre:'8M · 5 años de mi eelo', venta:[2,3], prod:[1,2], diseno:[12,1], color:'#E89777'},
  {nombre:'Día de las Madres', venta:[4,5], prod:[3,4], diseno:[2,3], color:'#95ADA8'},
  {nombre:'Día del Padre', venta:[6,6], prod:[5,5], diseno:[4,4], color:'#385568'},
  {nombre:'15 de septiembre', venta:[9,9], prod:[8,8], diseno:[7,7], color:'#385568'},
  {nombre:'25N', venta:[10,11], prod:[9,10], diseno:[8,9], color:'#E89777'},
  {nombre:'Black Friday · CREAMOSJOY · Navidad', venta:[11,12], prod:[9,11], diseno:[8,8], color:'#D2837A'}
],
seq:{op:44, pd:613, q:32, om:18}
};}
