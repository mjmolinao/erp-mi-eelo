# Sistema mi eelo · prototipo

Prototipo clicable de cómo debería funcionar el sistema interno de mi eelo, para construirlo dentro de **taller-nfc**.
No es el sistema final: usa **datos de ejemplo** y no está conectado a taller-nfc ni a Shopify.

> **Confidencial.** Este repositorio es privado. No lo hagas público ni compartas su contenido fuera del equipo.

## Cómo abrirlo

- **Rápido:** descarga el repo y abre `prototipo/index.html` con doble clic en Chrome o Safari.
- **Con servidor local:** desde esta carpeta, `python3 -m http.server 8170` y abre <http://localhost:8170/prototipo/>.

Arriba, en **"Ver como"**, se cambia el área (Administración, Ventas y costos, Bodega, Finanzas, Taller).
**"Reiniciar demo"** regresa los datos al inicio (todo se guarda solo en el navegador).

## Qué hay adentro

| Módulo | Qué muestra |
|---|---|
| Flujos | Primero el tipo de pedido (B2B, Retail, Consignación); el camino cambia con respuestas sí / no y se puede ver por área. El diagrama completo queda en "Ver el diagrama completo" |
| Modo guiado · Tu día | Para quien empieza con la computadora: "Empieza aquí" y una pregunta por pantalla |
| Bodega | Camino del material: Entra → Se guarda → Sale → Revisar · B-1 a B-7 · códigos de barras |
| Entregas | Contar, revisar, fotos y firma de quien recibe · constancias · reclamos contra la constancia |
| Fichas técnicas | Piezas con medidas y curvas, tendido de tela |
| Producción (OP) / Muestras (OM) | Capacidad, avance por etapa, envío vs. hora de corte de la mensajería |
| Artes · DTF / serigrafía | Pliegos de 58 cm, positivos, cadena de pago del DTF |
| Cobros y Finanzas | Anticipos, recordatorios, conciliación con banco, caja proyectada a 90 días, caja chica |
| Documentos | Todas las facturas en un solo lugar |
| **Para Adrián** | Principios, entidades, conectores, integraciones, análisis de usuarios, investigación UX y prioridad |

**Empieza por "Para Adrián"**: ahí está lo que el prototipo quiere decir en términos de sistema.

## Principios de diseño

1. **Celular primero:** Taller y Serigrafía trabajan solo con el celular; casi todo el equipo trabaja desde el celular.
2. **Una cosa por pantalla** para quien está aprendiendo; "Ver todo en una página" para quien ya conoce.
3. **El sistema dirige:** dice qué sigue; las personas responden sí / no.
4. **Nada se paga sin aprobación. Nada sale sin contar y fotografiar. Nada se entrega sin firma.**

## Archivos

```
prototipo/
  index.html     estructura y estilos
  datos.js       datos de ejemplo
  datos2.js      más datos de ejemplo
  app.js         núcleo: navegación, cálculos, vistas base
  modulos.js     búsqueda, "+ Nuevo", serigrafía, clientes
  flujo.js       flujo con conectores, "Por decidir", tendido, códigos de barras
  arte.js        cobros, proyección de caja, artes y pliegos DTF, Para Adrián
  v2.js          bodega B-1…B-7, envíos, calendario, documentos
  guiado.js      modo guiado y asistentes paso a paso
  pasos.js       pantallas por pasos de Bodega y Finanzas
  entregas.js    entregas, constancias y reclamos
  canales.js     flujos por canal con variables sí / no
  produccion.js  Taller textil (por hora) y Manufactura (por pieza): planificar, anotar, revisar, pagar, analizar
```

Cada archivo extiende al anterior, así que el orden de carga en `index.html` importa.
