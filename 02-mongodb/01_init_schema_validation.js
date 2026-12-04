/**
 * ============================================================================
 * MEGAPSHOP TECH - MONGODB 7.0 INITIALIZATION & SCHEMA VALIDATION
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * Rubro: Tienda de Accesorios Tecnológicos (Partes de PC, Telefonía y Periféricos)
 * Modelo Híbrido: 7 Colecciones BSON (comercios, proveedores, clientes, productos,
 * pedidos, garantias_rma, traslados_almacen) + Subdocumentos embebidos
 * (garantia en productos, envio en pedidos).
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("--- Reiniciando e inicializando 7 colecciones BSON con $jsonSchema ---");

// Limpieza previa para permitir re-ejecucion idempotente del esquema
db.traslados_almacen.drop();
db.garantias_rma.drop();
db.pedidos.drop();
db.productos.drop();
db.clientes.drop();
db.proveedores.drop();
db.comercios.drop();

// 1. Coleccion: comercios (Tiendas fisicas / Sucursales tecnologicas)
db.createCollection("comercios", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nombre", "categoria", "ruc", "direccion", "activo"],
      properties: {
        nombre: { bsonType: "string", description: "Nombre comercial obligatorio" },
        categoria: {
          enum: ["Partes de PC", "Accesorios Moviles", "Perifericos", "Hardware Gaming", "Redes y Conectividad"],
          description: "Especialidad principal de la tienda"
        },
        ruc: { bsonType: "string", pattern: "^[0-9]{11}$", description: "RUC peruano de 11 digitos" },
        direccion: {
          bsonType: "object",
          required: ["distrito", "ciudad"],
          properties: {
            distrito: { bsonType: "string" },
            ciudad: { bsonType: "string" },
            coordenadas: {
              bsonType: "array",
              minItems: 2,
              maxItems: 2,
              items: { bsonType: "double" }
            }
          }
        },
        activo: { bsonType: "bool" }
      }
    }
  }
});

// 2. Coleccion NUEVA: proveedores (Marcas y distribuidores de hardware/accesorios)
db.createCollection("proveedores", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["codigo_proveedor", "nombre", "marca", "ruc", "pais_origen", "contacto", "garantia_proveedor_meses", "activo"],
      properties: {
        codigo_proveedor: { bsonType: "string", pattern: "^PROV_[0-9]{3}$" },
        nombre: { bsonType: "string" },
        marca: { bsonType: "string" },
        ruc: { bsonType: "string", pattern: "^[0-9]{11}$" },
        pais_origen: { bsonType: "string" },
        contacto: {
          bsonType: "object",
          required: ["email", "telefono", "representante"],
          properties: {
            email: { bsonType: "string" },
            telefono: { bsonType: "string" },
            representante: { bsonType: "string" }
          }
        },
        garantia_proveedor_meses: { bsonType: "int", minimum: 1 },
        categorias_suministro: { bsonType: "array", items: { bsonType: "string" } },
        activo: { bsonType: "bool" }
      }
    }
  }
});

// 2b. Coleccion NUEVA: clientes (Compradores frecuentes de tecnologia)
db.createCollection("clientes", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["cliente_id", "nombre_completo", "email", "telefono", "direccion", "nivel_fidelidad", "fecha_registro", "activo"],
      properties: {
        cliente_id: { bsonType: "string", pattern: "^CLI-[0-9]{4}$" },
        nombre_completo: { bsonType: "string" },
        dni: { bsonType: "string", pattern: "^[0-9]{8}$" },
        email: { bsonType: "string" },
        telefono: { bsonType: "string" },
        direccion: {
          bsonType: "object",
          required: ["distrito", "ciudad", "calle"],
          properties: {
            distrito: { bsonType: "string" },
            ciudad: { bsonType: "string" },
            calle: { bsonType: "string" }
          }
        },
        preferencias_tech: { bsonType: "array", items: { bsonType: "string" } },
        nivel_fidelidad: { enum: ["Bronce", "Plata", "Oro", "Platino"] },
        puntos_acumulados: { bsonType: "int", minimum: 0 },
        fecha_registro: { bsonType: "date" },
        activo: { bsonType: "bool" }
      }
    }
  }
});

// 3. Coleccion: productos (Catalogo Polimorfico + referencia a proveedor + garantia embebida)
db.createCollection("productos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["comercio_id", "proveedor_id", "sku", "nombre", "categoria_producto", "precio", "stock", "garantia"],
      properties: {
        comercio_id: { bsonType: "objectId" },
        proveedor_id: { bsonType: "objectId" },
        sku: { bsonType: "string" },
        nombre: { bsonType: "string" },
        categoria_producto: {
          enum: ["Partes de PC", "Accesorios de Telefono", "Perifericos", "Almacenamiento", "Energia y Cables"]
        },
        precio: { bsonType: "number", minimum: 0 },
        stock: { bsonType: "int", minimum: 0 },
        especificaciones: { bsonType: "object" },
        garantia: {
          bsonType: "object",
          required: ["tiempo_meses", "tipo", "cobertura", "exclusiones"],
          properties: {
            tiempo_meses: { bsonType: "int", minimum: 1 },
            tipo: { bsonType: "string" },
            cobertura: { bsonType: "array", minItems: 1, items: { bsonType: "string" } },
            exclusiones: { bsonType: "array", minItems: 1, items: { bsonType: "string" } }
          }
        },
        tags: { bsonType: "array", items: { bsonType: "string" } }
      }
    }
  }
});

// 4. Coleccion: pedidos (Ordenes + items embebidos + tracking de envio embebido)
db.createCollection("pedidos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["numero_orden", "cliente_id", "comercio_id", "items", "total", "estado", "fecha_creacion", "envio"],
      properties: {
        numero_orden: { bsonType: "string" },
        cliente_id: { bsonType: "string" },
        comercio_id: { bsonType: "objectId" },
        ubicacion: {
          bsonType: "object",
          required: ["distrito", "ciudad"],
          properties: {
            distrito: { bsonType: "string" },
            ciudad: { bsonType: "string" },
            direccion: { bsonType: "string" }
          }
        },
        items: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["producto_id", "nombre", "cantidad", "precio_unitario", "subtotal"],
            properties: {
              producto_id: { bsonType: "objectId" },
              nombre: { bsonType: "string" },
              cantidad: { bsonType: "int", minimum: 1 },
              precio_unitario: { bsonType: "number", minimum: 0 },
              subtotal: { bsonType: "number", minimum: 0 }
            }
          }
        },
        total: { bsonType: "number", minimum: 0 },
        estado: { enum: ["PENDIENTE", "CONFIRMADO", "EN_PREPARACION", "EN_CAMINO", "ENTREGADO", "CANCELADO"] },
        metodo_pago: { bsonType: "string" },
        fecha_creacion: { bsonType: "date" },
        fecha_entrega: { bsonType: "date" },
        envio: {
          bsonType: "object",
          required: ["courier", "numero_guia", "modalidad", "historial_estados"],
          properties: {
            courier: { bsonType: "string" },
            numero_guia: { bsonType: "string" },
            modalidad: { enum: ["Express 2h", "Mismo Dia", "Programado", "Recojo en Tienda"] },
            costo_envio: { bsonType: "number", minimum: 0 },
            historial_estados: {
              bsonType: "array",
              minItems: 1,
              items: {
                bsonType: "object",
                required: ["estado", "fecha", "ubicacion"],
                properties: {
                  estado: { bsonType: "string" },
                  fecha: { bsonType: "date" },
                  ubicacion: { bsonType: "string" },
                  observacion: { bsonType: "string" }
                }
              }
            }
          }
        }
      }
    }
  }
});

// 5. Coleccion NUEVA: garantias_rma (Gestion de reclamos, fallas y cambios RMA)
db.createCollection("garantias_rma", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["codigo_rma", "pedido_id", "producto_id", "cliente_id", "motivo_falla", "estado_rma", "fecha_solicitud"],
      properties: {
        codigo_rma: { bsonType: "string" },
        pedido_id: { bsonType: "objectId" },
        producto_id: { bsonType: "objectId" },
        proveedor_id: { bsonType: "objectId" },
        cliente_id: { bsonType: "string" },
        numero_serie: { bsonType: "string" },
        motivo_falla: { bsonType: "string" },
        diagnostico_tecnico: {
          bsonType: "object",
          required: ["aplica_garantia", "evaluador", "observaciones"],
          properties: {
            aplica_garantia: { bsonType: "bool" },
            evaluador: { bsonType: "string" },
            observaciones: { bsonType: "string" },
            fecha_diagnostico: { bsonType: "date" }
          }
        },
        resolucion: { enum: ["PENDIENTE", "CAMBIO_EQUIPO", "NOTA_CREDITO", "REPARACION", "RECHAZADO_EXCLUSION"] },
        estado_rma: { enum: ["RECIBIDO", "EN_REVISION", "APROBADO", "RECHAZADO", "CERRADO"] },
        fecha_solicitud: { bsonType: "date" },
        fecha_cierre: { bsonType: "date" }
      }
    }
  }
});

// 6. Coleccion NUEVA: traslados_almacen (Movimientos de stock entre almacenes y tiendas)
db.createCollection("traslados_almacen", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["codigo_traslado", "origen", "destino", "items", "estado_traslado", "fecha_salida"],
      properties: {
        codigo_traslado: { bsonType: "string" },
        origen: {
          bsonType: "object",
          required: ["codigo_almacen", "nombre", "distrito"],
          properties: {
            codigo_almacen: { bsonType: "string" },
            nombre: { bsonType: "string" },
            distrito: { bsonType: "string" }
          }
        },
        destino: {
          bsonType: "object",
          required: ["codigo_almacen", "nombre", "distrito"],
          properties: {
            codigo_almacen: { bsonType: "string" },
            nombre: { bsonType: "string" },
            distrito: { bsonType: "string" },
            comercio_id: { bsonType: "objectId" }
          }
        },
        responsable_logistica: { bsonType: "string" },
        vehiculo_placa: { bsonType: "string" },
        items: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["producto_id", "sku", "nombre", "cantidad_enviada"],
            properties: {
              producto_id: { bsonType: "objectId" },
              sku: { bsonType: "string" },
              nombre: { bsonType: "string" },
              cantidad_enviada: { bsonType: "int", minimum: 1 },
              cantidad_recibida: { bsonType: "int", minimum: 0 }
            }
          }
        },
        estado_traslado: { enum: ["PROGRAMADO", "EN_TRANSITO", "RECIBIDO_COMPLETO", "RECIBIDO_OBSERVADO", "CANCELADO"] },
        fecha_salida: { bsonType: "date" },
        fecha_recepcion: { bsonType: "date" }
      }
    }
  }
});

// 7. Indices para optimizacion de consultas en las 6 colecciones
db.comercios.createIndex({ categoria: 1, activo: 1 });

db.proveedores.createIndex({ codigo_proveedor: 1 }, { unique: true });
db.proveedores.createIndex({ marca: 1 });
db.proveedores.createIndex({ pais_origen: 1 });

db.clientes.createIndex({ cliente_id: 1 }, { unique: true });
db.clientes.createIndex({ email: 1 }, { unique: true });
db.clientes.createIndex({ "direccion.distrito": 1 });
db.clientes.createIndex({ nivel_fidelidad: 1 });

db.productos.createIndex({ comercio_id: 1, precio: 1 });
db.productos.createIndex({ proveedor_id: 1 });
db.productos.createIndex({ sku: 1 }, { unique: true });
db.productos.createIndex({ categoria_producto: 1 });

db.pedidos.createIndex({ numero_orden: 1 }, { unique: true });
db.pedidos.createIndex({ cliente_id: 1, fecha_creacion: -1 });
db.pedidos.createIndex({ estado: 1, fecha_creacion: -1 });
db.pedidos.createIndex({ "ubicacion.distrito": 1 });
db.pedidos.createIndex({ "envio.numero_guia": 1 });

db.garantias_rma.createIndex({ codigo_rma: 1 }, { unique: true });
db.garantias_rma.createIndex({ estado_rma: 1, fecha_solicitud: -1 });
db.garantias_rma.createIndex({ producto_id: 1 });
db.garantias_rma.createIndex({ cliente_id: 1 });

db.traslados_almacen.createIndex({ codigo_traslado: 1 }, { unique: true });
db.traslados_almacen.createIndex({ estado_traslado: 1, fecha_salida: -1 });
db.traslados_almacen.createIndex({ "destino.distrito": 1 });

print("✅ 7 colecciones BSON e indices creados exitosamente en megashop_db.");
