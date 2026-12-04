/**
 * ============================================================================
 * MEGAPSHOP TECH - MONGODB 7.0 SCRIPT 03: CONSULTAS Y MANIPULACIÓN CRUD AVANZADA
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * Rubro: Accesorios Tecnológicos (Partes de PC, Telefonía y Periféricos)
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("--- EJECUTANDO CONSULTAS Y OPERACIONES CRUD EN MEGAPSHOP TECH ---");

// ============================================================================
// 1. OPERACIONES CREATE (Insercion de comercio y accesorio tecnologico con garantia)
// ============================================================================
print("\n[1] Insertando nuevo comercio de redes y webcam profesional...");

const nuevoComercio = db.comercios.insertOne({
  nombre: "NetLink Conectividad",
  categoria: "Redes y Conectividad",
  ruc: "20777888999",
  direccion: { distrito: "San Borja", ciudad: "Lima", coordenadas: [-12.0935, -77.0012] },
  activo: true
});

const provLogitech = db.proveedores.findOne({ codigo_proveedor: "PROV_003" });

db.productos.insertOne({
  comercio_id: nuevoComercio.insertedId,
  proveedor_id: provLogitech._id,
  sku: "PER-CAM-003",
  nombre: "Webcam Logitech C920s Pro HD 1080p",
  categoria_producto: "Perifericos",
  precio: 299.00,
  stock: NumberInt(18),
  especificaciones: { resolucion: "1080p@30fps", microfono: "Estereo Dual", tapa_privacidad: true },
  garantia: {
    tiempo_meses: NumberInt(24),
    tipo: "Garantía Oficial de Fábrica",
    cobertura: ["Fallas de sensor CMOS", "Defecto de fábrica", "Fallas de cable USB"],
    exclusiones: ["Daño por agua", "Caídas", "Golpes en lente"]
  },
  tags: ["webcam", "streaming", "perifericos", "home-office"]
});

// ============================================================================
// 2. OPERACIONES READ: Filtros por Rango, Conjuntos y Subdocumentos
// ============================================================================
print("\n[2] Consultando accesorios con precio > 200.00:");
const productosCaros = db.productos.find(
  { precio: { $gt: 200.00 } },
  { _id: 0, sku: 1, nombre: 1, categoria_producto: 1, precio: 1, "garantia.tiempo_meses": 1 }
).toArray();
printjson(productosCaros);

print("\n[3] Consultando productos con tags 'pc-parts' o 'gaming':");
const productosTags = db.productos.find(
  { tags: { $in: ["pc-parts", "gaming"] } },
  { _id: 0, sku: 1, nombre: 1, tags: 1 }
).toArray();
printjson(productosTags);

print("\n[4] Consultando productos con garantia >= 24 meses (notacion de punto):");
const garantiaExtendida = db.productos.find(
  { "garantia.tiempo_meses": { $gte: 24 } },
  { _id: 0, sku: 1, nombre: 1, "garantia.tiempo_meses": 1, "garantia.tipo": 1 }
).toArray();
printjson(garantiaExtendida);

// ============================================================================
// 3. OPERACIONES EN SUBDOCUMENTOS Y ARRAYS ($elemMatch)
// ============================================================================
print("\n[5] Consultando comercios tecnologicos en Miraflores:");
const comerciosMiraflores = db.comercios.find(
  { "direccion.distrito": "Miraflores" },
  { _id: 0, nombre: 1, categoria: 1, "direccion.distrito": 1 }
).toArray();
printjson(comerciosMiraflores);

print("\n[6] Consulta con $elemMatch: Pedidos con items de precio >= 250 y cantidad >= 1:");
const pedidosGrandes = db.pedidos.find({
  items: {
    $elemMatch: {
      precio_unitario: { $gte: 250.00 },
      cantidad: { $gte: 1 }
    }
  }
}, { _id: 0, numero_orden: 1, total: 1, estado: 1, "envio.courier": 1, "envio.numero_guia": 1 }).toArray();
printjson(pedidosGrandes);

print("\n[7] Consulta con $elemMatch en traslados_almacen (envio de >= 25 unidades):");
const trasladosGrandes = db.traslados_almacen.find({
  items: { $elemMatch: { cantidad_enviada: { $gte: 25 } } }
}, { _id: 0, codigo_traslado: 1, estado_traslado: 1, "destino.nombre": 1, items: 1 }).toArray();
printjson(trasladosGrandes);

// ============================================================================
// 4. OPERACIONES UPDATE: Modificaciones Atomicas ($set, $inc, $push)
// ============================================================================
print("\n[8] Actualizando pedido ORD-2026-0002 a 'ENTREGADO' y agregando evento al historial de envio:");
db.pedidos.updateOne(
  { numero_orden: "ORD-2026-0002" },
  {
    $set: {
      estado: "ENTREGADO",
      fecha_entrega: new Date(),
      calificacion_cliente: 5
    },
    $push: {
      "envio.historial_estados": {
        estado: "ENTREGADO",
        fecha: new Date(),
        ubicacion: "Calle Berlin 220 - Miraflores",
        observacion: "Entregado en porteria"
      }
    }
  }
);

print("\n[9] Incrementando stock de TEL-CAR-001 en +15 unidades con $inc:");
db.productos.updateOne(
  { sku: "TEL-CAR-001" },
  { $inc: { stock: NumberInt(15) } }
);

print("\n[10] Agregando nueva etiqueta a TEL-CAR-001 con $addToSet:");
db.productos.updateOne(
  { sku: "TEL-CAR-001" },
  { $addToSet: { tags: "oferta-semanal" } }
);

print("\n[11] Aprobando solicitud RMA-2026-0003 en garantias_rma:");
db.garantias_rma.updateOne(
  { codigo_rma: "RMA-2026-0003" },
  {
    $set: {
      estado_rma: "APROBADO",
      resolucion: "CAMBIO_EQUIPO",
      "diagnostico_tecnico.observaciones": "Confirmado fallo de modulo en MemTest86; procede cambio directo."
    }
  }
);

// ============================================================================
// 5. OPERACIONES DELETE: Eliminacion Segura
// ============================================================================
print("\n[12] Contando pedidos cancelados antes de limpiar:");
const cancelados = db.pedidos.countDocuments({ estado: "CANCELADO" });
print(`Total pedidos cancelados: ${cancelados}`);

if (cancelados > 0) {
  const result = db.pedidos.deleteMany({ estado: "CANCELADO" });
  print(`Pedidos eliminados: ${result.deletedCount}`);
}

print("\n--- SCRIPT 03 FINALIZADO CON EXITO ---");
