/**
 * ============================================================================
 * MEGAPSHOP TECH - MONGODB 7.0 SCRIPT 08: LABORATORIO AGGREGATION FRAMEWORK
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * Sesión 06: Pipelines multietapa adaptados a accesorios tecnológicos y
 * las nuevas colecciones BSON (proveedores, garantias_rma, traslados_almacen).
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("\n" + "=".repeat(75));
print("📊 MEGAPSHOP TECH - LABORATORIO DE AGREGACIÓN ANALÍTICA (SESIÓN 06)");
print("=".repeat(75));

// ============================================================================
// PIPELINE 1: FILTRADO TEMPRANO Y PROYECCIÓN LIMPIA ($match + $project)
// ============================================================================
print("\n--- [PIPELINE 1] Auditoría de Despacho: Pedidos Entregados en Miraflores y San Isidro ---");
const p1Result = db.pedidos.aggregate([
  {
    $match: {
      "ubicacion.distrito": { $in: ["Miraflores", "San Isidro"] },
      "estado": "ENTREGADO"
    }
  },
  {
    $project: {
      _id: 0,
      orden: "$numero_orden",
      cliente: "$cliente_id",
      distrito: "$ubicacion.distrito",
      courier: "$envio.courier",
      guia: "$envio.numero_guia",
      total_pagado: "$total",
      cantidad_items: { $size: "$items" }
    }
  }
]).toArray();
printjson(p1Result);

// ============================================================================
// PIPELINE 2: TABLERO DE CONTROL DE VENTAS POR DISTRITO ($group + $sort)
// ============================================================================
print("\n--- [PIPELINE 2] Tablero de Control: Facturación y Ticket Promedio por Distrito ---");
const p2Result = db.pedidos.aggregate([
  {
    $group: {
      _id: "$ubicacion.distrito",
      total_facturado: { $sum: "$total" },
      ticket_promedio: { $avg: "$total" },
      cantidad_pedidos: { $sum: 1 },
      metodos_pago: { $addToSet: "$metodo_pago" }
    }
  },
  {
    $sort: { total_facturado: -1 }
  }
]).toArray();
printjson(p2Result);

// ============================================================================
// PIPELINE 3: TOP ACCESORIOS VENDIDOS CON CRUCE DE COMERCIO ($unwind + $lookup)
// ============================================================================
print("\n--- [PIPELINE 3] Ranking Top Accesorios con Datos de la Tienda ($lookup) ---");
const p3Result = db.pedidos.aggregate([
  { $match: { estado: "ENTREGADO" } },
  { $unwind: "$items" },
  {
    $lookup: {
      from: "comercios",
      localField: "comercio_id",
      foreignField: "_id",
      as: "comercio_info"
    }
  },
  { $unwind: "$comercio_info" },
  {
    $group: {
      _id: "$items.nombre",
      comercio: { $first: "$comercio_info.nombre" },
      categoria: { $first: "$comercio_info.categoria" },
      unidades_vendidas: { $sum: "$items.cantidad" },
      ingresos_totales: { $sum: "$items.subtotal" }
    }
  },
  { $sort: { ingresos_totales: -1 } },
  { $limit: 5 }
]).toArray();
printjson(p3Result);

// ============================================================================
// PIPELINE 4: CRUCE PRODUCTOS + PROVEEDORES Y GARANTÍAS ($lookup + $group)
// ============================================================================
print("\n--- [PIPELINE 4] Valorización de Inventario y Garantía Promedio por Marca ($lookup proveedores) ---");
const p4Proveedores = db.productos.aggregate([
  {
    $lookup: {
      from: "proveedores",
      localField: "proveedor_id",
      foreignField: "_id",
      as: "proveedor_info"
    }
  },
  { $unwind: "$proveedor_info" },
  {
    $group: {
      _id: { marca: "$proveedor_info.marca", pais: "$proveedor_info.pais_origen" },
      skus_activos: { $sum: 1 },
      stock_total_unidades: { $sum: "$stock" },
      valor_inventario: { $sum: { $multiply: ["$precio", "$stock"] } },
      garantia_promedio_meses: { $avg: "$garantia.tiempo_meses" }
    }
  },
  { $sort: { valor_inventario: -1 } }
]).toArray();
printjson(p4Proveedores);

// ============================================================================
// PIPELINE 5: AUDITORÍA DE GARANTÍAS RMA Y TRASLADOS DE STOCK
// ============================================================================
print("\n--- [PIPELINE 5] Reporte de Reclamos RMA con Producto y Marca ($lookup) ---");
const p5Rma = db.garantias_rma.aggregate([
  {
    $lookup: {
      from: "productos",
      localField: "producto_id",
      foreignField: "_id",
      as: "producto_info"
    }
  },
  { $unwind: "$producto_info" },
  {
    $lookup: {
      from: "proveedores",
      localField: "proveedor_id",
      foreignField: "_id",
      as: "proveedor_info"
    }
  },
  { $unwind: "$proveedor_info" },
  {
    $project: {
      _id: 0,
      codigo_rma: 1,
      estado_rma: 1,
      resolucion: 1,
      producto: "$producto_info.nombre",
      marca: "$proveedor_info.marca",
      garantia_producto_meses: "$producto_info.garantia.tiempo_meses",
      aplica_garantia: "$diagnostico_tecnico.aplica_garantia"
    }
  }
]).toArray();
printjson(p5Rma);

print("\n--- [PIPELINE 6] Resumen de Movimientos de Stock en traslados_almacen ---");
const p6Traslados = db.traslados_almacen.aggregate([
  { $unwind: "$items" },
  {
    $group: {
      _id: { codigo: "$codigo_traslado", estado: "$estado_traslado", destino: "$destino.nombre" },
      total_enviado: { $sum: "$items.cantidad_enviada" },
      total_recibido: { $sum: { $ifNull: ["$items.cantidad_recibida", 0] } }
    }
  },
  { $sort: { "_id.codigo": 1 } }
]).toArray();
printjson(p6Traslados);

// ============================================================================
// PIPELINE 7: AGREGACIÓN BIG DATA SOBRE 1,000,000 REGISTROS (pedidos_benchmark)
// ============================================================================
const benchmarkCount = db.pedidos_benchmark.countDocuments();
if (benchmarkCount > 0) {
  print("\n--- [PIPELINE 7] Big Data Analytics sobre " + benchmarkCount.toLocaleString() + " Pedidos ---");
  const t0 = new Date();
  const p7Result = db.pedidos_benchmark.aggregate([
    { $match: { estado: "ENTREGADO" } },
    {
      $group: {
        _id: { distrito: "$ubicacion.distrito", metodo_pago: "$metodo_pago" },
        facturacion_total: { $sum: "$total" },
        ticket_promedio: { $avg: "$total" },
        total_ordenes: { $sum: 1 }
      }
    },
    { $sort: { facturacion_total: -1 } },
    { $limit: 5 }
  ], { allowDiskUse: true }).toArray();
  const duracion = new Date() - t0;

  printjson(p7Result);
  print(`⚡ Procesamiento analítico completado en: ${duracion} ms con { allowDiskUse: true }`);
} else {
  print("\n💡 Para probar Pipeline 7 con Big Data, ejecute antes: load('/scripts/mongodb/04_benchmark_1m_pedidos.js')");
}

print("\n" + "=".repeat(75));
print("✅ LABORATORIO DE AGREGACIÓN FINALIZADO CON ÉXITO");
print("=".repeat(75) + "\n");
