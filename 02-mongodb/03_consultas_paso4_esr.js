/**
 * ============================================================================
 * MEGAPSHOP TECH - PASO 4: 5 CONSULTAS MONGODB + OPTIMIZACIÓN ESR
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * Ejecutar tras 01_init_schema_validation.js y 02_poblar_mongodb.js
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("\n" + "=".repeat(75));
print("🔎 PASO 4: 5 CONSULTAS MONGODB + OPTIMIZACIÓN CON ÍNDICE ESR");
print("=".repeat(75));

// ============================================================================
// 1. FILTRO AVANZADO: Búsqueda por categoría de accesorio o marca
// ============================================================================
print("\n[1] FILTRO AVANZADO: Categoría 'Partes de PC' / 'Perifericos' o marca 'Logitech' / 'Anker' (precio S/100 - S/400):");
const q1 = db.productos.find(
  {
    $or: [
      { categoria_producto: { $in: ["Partes de PC", "Perifericos"] } },
      { "especificaciones.marca": { $in: ["Logitech", "Anker"] } }
    ],
    precio: { $gte: 100, $lte: 400 },
    stock: { $gt: 0 }
  },
  {
    _id: 0,
    sku: 1,
    nombre: 1,
    categoria_producto: 1,
    "especificaciones.marca": 1,
    precio: 1,
    stock: 1,
    "garantia.tiempo_meses": 1
  }
).sort({ precio: 1 }).limit(8).toArray();
printjson(q1);

// ============================================================================
// 2. FILTRO POR RANGO DE FECHAS: Pedidos realizados en el último mes (30 días)
// ============================================================================
const ahora = new Date();
const hace30Dias = new Date(ahora.getTime() - 30 * 24 * 60 * 60 * 1000);

print(`\n[2] RANGO DE FECHAS: Pedidos entre ${hace30Dias.toISOString().slice(0, 10)} y ${ahora.toISOString().slice(0, 10)}:`);
const totalUltimoMes = db.pedidos.countDocuments({
  fecha_creacion: { $gte: hace30Dias, $lte: ahora }
});
const muestraUltimoMes = db.pedidos.find(
  { fecha_creacion: { $gte: hace30Dias, $lte: ahora } },
  { _id: 0, numero_orden: 1, cliente_id: 1, estado: 1, total: 1, fecha_creacion: 1, "envio.courier": 1 }
).sort({ fecha_creacion: -1 }).limit(5).toArray();
print(`Total pedidos del último mes: ${totalUltimoMes}`);
printjson(muestraUltimoMes);

// ============================================================================
// 3. ACTUALIZACIÓN ATÓMICA: Actualizar stock ($inc) y estado de pedido ($set)
// ============================================================================
print("\n[3] ACTUALIZACIÓN ATÓMICA ($inc en stock y $set en estado de pedido):");
const prodAntes = db.productos.findOne({ sku: "PC-SSD-001" }, { _id: 0, sku: 1, stock: 1 });
const resStock = db.productos.updateOne(
  { sku: "PC-SSD-001" },
  { $inc: { stock: NumberInt(5) } }
);
const prodDespues = db.productos.findOne({ sku: "PC-SSD-001" }, { _id: 0, sku: 1, stock: 1 });
print(`Stock PC-SSD-001 -> antes: ${prodAntes.stock}, después (+5): ${prodDespues.stock} (modifiedCount: ${resStock.modifiedCount})`);

const resPedido = db.pedidos.updateOne(
  { numero_orden: "ORD-2026-0002" },
  {
    $set: {
      estado: "ENTREGADO",
      fecha_entrega: new Date()
    },
    $push: {
      "envio.historial_estados": {
        estado: "ENTREGADO",
        fecha: new Date(),
        ubicacion: "San Isidro - Lima",
        observacion: "Actualización atómica de entrega confirmada"
      }
    }
  }
);
print(`Pedido ORD-2026-0002 actualizado a ENTREGADO (modifiedCount: ${resPedido.modifiedCount})`);

// ============================================================================
// 4. ELIMINACIÓN: Borrado seguro de pedido de prueba / anulación
// ============================================================================
print("\n[4] ELIMINACIÓN: Insertando pedido anulado temporal ORD-2026-9999 y eliminándolo con deleteOne:");
const prodEjemplo = db.productos.findOne({ sku: "TEL-CAR-001" });
const comEjemplo = db.comercios.findOne({});
db.pedidos.deleteOne({ numero_orden: "ORD-2026-9999" });

db.pedidos.insertOne({
  numero_orden: "ORD-2026-9999",
  cliente_id: "CLI-9901",
  comercio_id: comEjemplo._id,
  ubicacion: { distrito: "Miraflores", ciudad: "Lima", direccion: "Av. Larco 100" },
  items: [
    {
      producto_id: prodEjemplo._id,
      nombre: prodEjemplo.nombre,
      cantidad: NumberInt(1),
      precio_unitario: prodEjemplo.precio,
      subtotal: prodEjemplo.precio
    }
  ],
  total: prodEjemplo.precio,
  estado: "CANCELADO",
  metodo_pago: "TARJETA",
  fecha_creacion: new Date(),
  envio: {
    courier: "UrbanExpress",
    numero_guia: "TRACK-9999",
    modalidad: "Express 2h",
    costo_envio: 12.0,
    historial_estados: [
      { estado: "CANCELADO_POR_CLIENTE", fecha: new Date(), ubicacion: "Miraflores", observacion: "Anulación antes de despacho" }
    ]
  }
});

const resDelete = db.pedidos.deleteOne({ numero_orden: "ORD-2026-9999", estado: "CANCELADO" });
printjson(resDelete);

// ============================================================================
// 5. PIPELINE DE AGREGACIÓN MULTIETAPA ($match -> $unwind -> $lookup -> $group)
// ============================================================================
print("\n[5] PIPELINE MULTIETAPA: Top clientes por ventas totales en pedidos ENTREGADOS ($match + $unwind + $lookup + $group):");
const p5 = db.pedidos.aggregate([
  { $match: { estado: "ENTREGADO", fecha_creacion: { $gte: hace30Dias } } },
  { $unwind: "$items" },
  {
    $lookup: {
      from: "clientes",
      localField: "cliente_id",
      foreignField: "cliente_id",
      as: "cliente_info"
    }
  },
  { $unwind: "$cliente_info" },
  {
    $group: {
      _id: {
        cliente_id: "$cliente_id",
        nombre: "$cliente_info.nombre_completo",
        nivel: "$cliente_info.nivel_fidelidad",
        distrito: "$cliente_info.direccion.distrito"
      },
      unidades_compradas: { $sum: "$items.cantidad" },
      ventas_totales: { $sum: "$items.subtotal" },
      ordenes: { $addToSet: "$numero_orden" }
    }
  },
  {
    $project: {
      _id: 0,
      cliente_id: "$_id.cliente_id",
      cliente: "$_id.nombre",
      nivel_fidelidad: "$_id.nivel",
      distrito: "$_id.distrito",
      cantidad_ordenes: { $size: "$ordenes" },
      unidades_compradas: 1,
      ventas_totales: { $round: ["$ventas_totales", 2] }
    }
  },
  { $sort: { ventas_totales: -1 } },
  { $limit: 5 }
]).toArray();
printjson(p5);

// ============================================================================
// 6. OPTIMIZACIÓN ESR (EQUAL, SORT, RANGE) CON .explain('executionStats')
// ============================================================================
print("\n[6] OPTIMIZACIÓN ESR: Consulta { 'envio.courier': 'UrbanExpress', total: { $gte: 300 } }.sort({ fecha_creacion: -1 })");

// Eliminar índice ESR previo si existiera para demostrar el antes (COLLSCAN)
try {
  db.pedidos.dropIndex("idx_esr_courier_fecha_total");
} catch (e) {}

const explainAntes = db.pedidos.find({
  "envio.courier": "UrbanExpress",
  total: { $gte: 300 }
}).sort({ fecha_creacion: -1 }).explain("executionStats");

print("\n--- ANTES DEL ÍNDICE ESR ---");
print(`  • Stage raíz       : ${explainAntes.executionStats.executionStages.stage}`);
print(`  • Input stage      : ${explainAntes.executionStats.executionStages.inputStage ? explainAntes.executionStats.executionStages.inputStage.stage : "N/A"}`);
print(`  • Docs examinados  : ${explainAntes.executionStats.totalDocsExamined}`);
print(`  • Docs devueltos   : ${explainAntes.executionStats.nReturned}`);
print(`  • Tiempo ejecución : ${explainAntes.executionStats.executionTimeMillis} ms`);

// Crear índice compuesto aplicando la regla ESR:
// E (Equal): "envio.courier" | S (Sort): fecha_creacion | R (Range): total
db.pedidos.createIndex(
  { "envio.courier": 1, fecha_creacion: -1, total: 1 },
  { name: "idx_esr_courier_fecha_total" }
);

const explainDespues = db.pedidos.find({
  "envio.courier": "UrbanExpress",
  total: { $gte: 300 }
}).sort({ fecha_creacion: -1 }).explain("executionStats");

const stageDespues = explainDespues.executionStats.executionStages;
const ixStage = stageDespues.inputStage || stageDespues;

print("\n--- DESPUÉS DEL ÍNDICE ESR { 'envio.courier': 1, fecha_creacion: -1, total: 1 } ---");
print(`  • Stage raíz       : ${stageDespues.stage}`);
print(`  • Input stage      : ${ixStage.stage}`);
print(`  • Índice usado     : ${ixStage.indexName || "N/A"}`);
print(`  • Claves examinadas: ${explainDespues.executionStats.totalKeysExamined}`);
print(`  • Docs examinados  : ${explainDespues.executionStats.totalDocsExamined}`);
print(`  • Docs devueltos   : ${explainDespues.executionStats.nReturned}`);
print(`  • Tiempo ejecución : ${explainDespues.executionStats.executionTimeMillis} ms`);

print("\n" + "=".repeat(75));
print("✅ PASO 4 COMPLETADO Y VERIFICADO CON ÉXITO");
print("=".repeat(75) + "\n");
