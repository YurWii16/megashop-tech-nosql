/**
 * ============================================================================
 * MEGAPSHOP TECH - MONGODB 7.0: GENERADOR MASIVO PARA BENCHMARK EN VIVO
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * Genera hasta 1,000,000 de documentos de accesorios tecnológicos en
 * 'pedidos_benchmark' para medir COLLSCAN vs IXSCAN y Regla ESR.
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

function generarBenchmark(totalDocs = 1000000) {
  print(`\n======================================================`);
  print(`🚀 INICIANDO GENERACIÓN MASIVA DE ${totalDocs.toLocaleString()} REGISTROS TECH`);
  print(`======================================================`);

  const coll = db.pedidos_benchmark;

  // Limpiar colección previa para mediciones limpias
  coll.drop();

  const distritos = [
    "Miraflores", "San Isidro", "Surco", "San Borja", "Barranco",
    "La Molina", "Jesus Maria", "Lince", "Magdalena", "Pueblo Libre",
    "Los Olivos", "San Miguel", "Independencia", "Comas", "Ate"
  ];

  const estados = ["PENDIENTE", "CONFIRMADO", "EN_CAMINO", "ENTREGADO", "CANCELADO"];
  const couriers = ["UrbanExpress", "Olva Courier", "Shalom Tech"];
  const productosBase = [
    { nombre: "SSD NVMe Kingston KC3000 1TB", precio: 349.90 },
    { nombre: "Memoria RAM Kingston Fury 16GB DDR4", precio: 165.00 },
    { nombre: "Cargador Anker Nano II 65W GaN", precio: 149.00 },
    { nombre: "Hub USB-C Baseus 8 en 1", precio: 135.50 },
    { nombre: "Mouse Logitech G305 Lightspeed", precio: 189.00 },
    { nombre: "Teclado Mecanico Logitech G Pro TKL", precio: 429.00 }
  ];

  const batchSize = 10000;
  const totalBatches = Math.ceil(totalDocs / batchSize);
  const startTime = new Date();

  let globalCount = 0;

  for (let b = 1; b <= totalBatches; b++) {
    const docs = [];
    const currentBatchLimit = Math.min(batchSize, totalDocs - globalCount);

    for (let i = 0; i < currentBatchLimit; i++) {
      globalCount++;
      const dist = distritos[Math.floor(Math.random() * distritos.length)];
      const est = estados[Math.floor(Math.random() * estados.length)];
      const courier = couriers[Math.floor(Math.random() * couriers.length)];
      const prod = productosBase[Math.floor(Math.random() * productosBase.length)];
      const cant = Math.floor(Math.random() * 3) + 1;
      const subtotal = Math.round(prod.precio * cant * 100) / 100;
      const total = Math.round((subtotal + 12.0) * 100) / 100;

      // Fecha aleatoria en los últimos 180 días de 2026
      const randomDaysAgo = Math.floor(Math.random() * 180);
      const fecha = new Date(Date.now() - randomDaysAgo * 24 * 60 * 60 * 1000);

      docs.push({
        numero_orden: `ORD-2026-${String(globalCount).padStart(7, '0')}`,
        cliente_id: `CLI-${Math.floor(1000 + Math.random() * 9000)}`,
        ubicacion: {
          distrito: dist,
          ciudad: "Lima"
        },
        estado: est,
        total: total,
        fecha_creacion: fecha,
        envio: {
          courier: courier,
          numero_guia: `TRACK-${String(globalCount).padStart(7, '0')}`
        },
        items: [
          {
            nombre: prod.nombre,
            cantidad: cant,
            precio_unitario: prod.precio,
            subtotal: subtotal
          }
        ],
        metodo_pago: Math.random() > 0.4 ? "TARJETA" : "YAPE_PLIN"
      });
    }

    coll.insertMany(docs, { ordered: false });
    const percent = Math.round((globalCount / totalDocs) * 100);
    print(`   📦 Lote ${b}/${totalBatches} insertado [${globalCount.toLocaleString()} / ${totalDocs.toLocaleString()}] (${percent}%)`);
  }

  const durationSec = ((new Date() - startTime) / 1000).toFixed(2);
  print(`\n✅ GENERACIÓN COMPLETADA EXITOSAMENTE:`);
  print(`   • Total documentos en 'pedidos_benchmark': ${coll.countDocuments().toLocaleString()}`);
  print(`   • Tiempo transcurrido: ${durationSec} segundos`);
  print(`   • Tamaño en disco/RAM: ${(coll.stats().size / (1024 * 1024)).toFixed(2)} MB`);
  print(`======================================================\n`);
}

var totalArg = typeof TOTAL_DOCS !== 'undefined' ? TOTAL_DOCS : 1000000;
generarBenchmark(totalArg);
