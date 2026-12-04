/**
 * ============================================================================
 * MEGAPSHOP TECH - MONGODB 7.0 SEED DATASET GENERATOR
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * Rubro: Tienda de Accesorios Tecnológicos (Partes de PC, Telefonía y Periféricos)
 * Pobla las 6 colecciones BSON: comercios, proveedores, productos (con garantia
 * embebida), pedidos (con envio embebido), garantias_rma y traslados_almacen.
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("--- Insertando datos semilla tecnologicos en MegaShop Tech ---");

// Limpiar datos anteriores en orden seguro
db.traslados_almacen.deleteMany({});
db.garantias_rma.deleteMany({});
db.pedidos.deleteMany({});
db.productos.deleteMany({});
db.proveedores.deleteMany({});
db.comercios.deleteMany({});

// ============================================================================
// 1. INSERTAR COMERCIOS (TIENDAS / SUCURSALES TECNOLOGICAS)
// ============================================================================
const r1 = db.comercios.insertOne({
  nombre: "CompuPlaza Miraflores",
  categoria: "Partes de PC",
  ruc: "20123456789",
  direccion: { distrito: "Miraflores", ciudad: "Lima", coordenadas: [-12.1215, -77.0305] },
  activo: true
});

const r2 = db.comercios.insertOne({
  nombre: "MobilTech Store",
  categoria: "Accesorios Moviles",
  ruc: "20987654321",
  direccion: { distrito: "San Isidro", ciudad: "Lima", coordenadas: [-12.0975, -77.0360] },
  activo: true
});

const r3 = db.comercios.insertOne({
  nombre: "Perifericos Pro Surco",
  categoria: "Perifericos",
  ruc: "20555666777",
  direccion: { distrito: "Surco", ciudad: "Lima", coordenadas: [-12.1450, -76.9950] },
  activo: true
});

const r4 = db.comercios.insertOne({
  nombre: "CyberLink Hardware",
  categoria: "Hardware Gaming",
  ruc: "20888999111",
  direccion: { distrito: "Miraflores", ciudad: "Lima", coordenadas: [-12.1220, -77.0310] },
  activo: true
});

const c1_id = r1.insertedId;
const c2_id = r2.insertedId;
const c3_id = r3.insertedId;
const c4_id = r4.insertedId;

print("✅ 4 comercios tecnologicos insertados.");

// ============================================================================
// 2. INSERTAR PROVEEDORES (COLECCION BSON 1: PROVEEDORES / MARCAS)
// ============================================================================
const provDocs = [
  {
    codigo_proveedor: "PROV_001",
    nombre: "Anker Innovations Peru S.A.C.",
    marca: "Anker",
    ruc: "20601112221",
    pais_origen: "China",
    contacto: { email: "soporte@ankerperu.pe", telefono: "+51 999-111-221", representante: "Luis Mendoza" },
    garantia_proveedor_meses: NumberInt(24),
    categorias_suministro: ["Accesorios de Telefono", "Energia y Cables"],
    activo: true
  },
  {
    codigo_proveedor: "PROV_002",
    nombre: "Baseus Tech Distribution",
    marca: "Baseus",
    ruc: "20602223332",
    pais_origen: "China",
    contacto: { email: "b2b@baseuslatam.com", telefono: "+51 999-222-332", representante: "Andrea Quispe" },
    garantia_proveedor_meses: NumberInt(12),
    categorias_suministro: ["Accesorios de Telefono", "Energia y Cables"],
    activo: true
  },
  {
    codigo_proveedor: "PROV_003",
    nombre: "Logistics Tech & Logitech Latam",
    marca: "Logitech",
    ruc: "20603334443",
    pais_origen: "Suiza",
    contacto: { email: "canal@logisticstech.pe", telefono: "+51 999-333-443", representante: "Ricardo Paredes" },
    garantia_proveedor_meses: NumberInt(24),
    categorias_suministro: ["Perifericos"],
    activo: true
  },
  {
    codigo_proveedor: "PROV_004",
    nombre: "Kingston & PC Parts Wholesale",
    marca: "Kingston",
    ruc: "20604445554",
    pais_origen: "Estados Unidos",
    contacto: { email: "rma@kingstonperu.pe", telefono: "+51 999-444-554", representante: "Valeria Torres" },
    garantia_proveedor_meses: NumberInt(36),
    categorias_suministro: ["Partes de PC", "Almacenamiento"],
    activo: true
  }
];

const insertedProvs = db.proveedores.insertMany(provDocs);
const prov_anker = insertedProvs.insertedIds[0];
const prov_baseus = insertedProvs.insertedIds[1];
const prov_logitech = insertedProvs.insertedIds[2];
const prov_kingston = insertedProvs.insertedIds[3];

print(`✅ ${provDocs.length} proveedores insertados.`);

// ============================================================================
// 3. INSERTAR CATALOGO DE PRODUCTOS (CON GARANTIA EMBEBIDA + REF PROVEEDOR)
// ============================================================================
const prodDocs = [
  // Partes de PC & Almacenamiento (CompuPlaza Miraflores - c1)
  {
    comercio_id: c1_id,
    proveedor_id: prov_kingston,
    sku: "PC-SSD-001",
    nombre: "SSD NVMe Kingston KC3000 1TB PCIe 4.0",
    categoria_producto: "Almacenamiento",
    precio: 349.90,
    stock: NumberInt(35),
    especificaciones: { formato: "M.2 2280", interfaz: "PCIe 4.0 NVMe", capacidad_gb: 1000, lectura_mb_s: 7000 },
    garantia: {
      tiempo_meses: NumberInt(36),
      tipo: "Garantía Oficial de Fábrica",
      cobertura: ["Fallas eléctricas", "Defecto de fábrica", "Sectores defectuosos prematuros"],
      exclusiones: ["Daño físico en pines", "Daño por agua", "Desgaste normal por TBW excedido"]
    },
    tags: ["ssd", "nvme", "pc-parts", "almacenamiento", "gaming"]
  },
  {
    comercio_id: c1_id,
    proveedor_id: prov_kingston,
    sku: "PC-RAM-002",
    nombre: "Memoria RAM Kingston Fury Beast 16GB DDR4 3200MHz",
    categoria_producto: "Partes de PC",
    precio: 165.00,
    stock: NumberInt(50),
    especificaciones: { tipo: "DDR4", capacidad_gb: 16, frecuencia_mhz: 3200, latencia: "CL16" },
    garantia: {
      tiempo_meses: NumberInt(36),
      tipo: "Garantía Oficial de Fábrica",
      cobertura: ["Fallas de lectura/escritura", "Defecto de fábrica"],
      exclusiones: ["Overclocking extremo fuera de XMP", "Daño físico", "Humedad"]
    },
    tags: ["ram", "ddr4", "pc-parts", "upgrade"]
  },
  {
    comercio_id: c4_id,
    proveedor_id: prov_kingston,
    sku: "PC-FUE-003",
    nombre: "Fuente de Poder 650W 80 Plus Bronze Modular",
    categoria_producto: "Partes de PC",
    precio: 279.00,
    stock: NumberInt(20),
    especificaciones: { potencia_w: 650, certificacion: "80 Plus Bronze", modularidad: "Semi-Modular" },
    garantia: {
      tiempo_meses: NumberInt(24),
      tipo: "Garantía Técnica Especializada",
      cobertura: ["Fallas eléctricas internas", "Ventilador defectuoso"],
      exclusiones: ["Cortocircuito por instalación incorrecta", "Daño por agua", "Sello roto"]
    },
    tags: ["psu", "fuente-poder", "pc-parts", "hardware"]
  },

  // Accesorios de Telefono & Energia (MobilTech Store - c2)
  {
    comercio_id: c2_id,
    proveedor_id: prov_anker,
    sku: "TEL-CAR-001",
    nombre: "Cargador Anker Nano II 65W GaN USB-C",
    categoria_producto: "Energia y Cables",
    precio: 149.00,
    stock: NumberInt(75),
    especificaciones: { potencia_w: 65, tecnologia: "GaN II", puertos: ["2x USB-C", "1x USB-A"], carga_rapida: "PD 3.0 / PPS" },
    garantia: {
      tiempo_meses: NumberInt(24),
      tipo: "Garantía Oficial de Fábrica",
      cobertura: ["Fallas eléctricas", "Defecto de fábrica", "Pérdida de potencia nominal"],
      exclusiones: ["Daño por agua", "Caídas", "Cables de terceros dañados"]
    },
    tags: ["cargador", "gan", "usb-c", "telefono", "carga-rapida"]
  },
  {
    comercio_id: c2_id,
    proveedor_id: prov_baseus,
    sku: "TEL-HUB-002",
    nombre: "Hub USB-C Baseus 8 en 1 HDMI 4K + RJ45 + PD 100W",
    categoria_producto: "Accesorios de Telefono",
    precio: 135.50,
    stock: NumberInt(45),
    especificaciones: { puertos: ["HDMI 4K@60Hz", "Ethernet 1Gbps", "3x USB 3.0", "SD/TF", "USB-C PD"], material: "Aluminio" },
    garantia: {
      tiempo_meses: NumberInt(12),
      tipo: "Garantía Oficial de Fábrica",
      cobertura: ["Fallas en puertos", "Defecto de fábrica"],
      exclusiones: ["Daño por agua", "Torsión del cable integrado", "Caídas"]
    },
    tags: ["hub", "usb-c", "adaptador", "telefono", "laptop"]
  },
  {
    comercio_id: c2_id,
    proveedor_id: prov_anker,
    sku: "TEL-AUD-003",
    nombre: "Audifonos Inalambricos Anker Soundcore Life P3 ANC",
    categoria_producto: "Accesorios de Telefono",
    precio: 245.00,
    stock: NumberInt(40),
    especificaciones: { bluetooth: "5.2", cancelacion_ruido: "ANC Hibrida", autonomia_horas: 35, resistencia: "IPX5" },
    garantia: {
      tiempo_meses: NumberInt(18),
      tipo: "Garantía Oficial de Fábrica",
      cobertura: ["Fallas de batería", "Defecto de emparejamiento Bluetooth", "Audio unilateral de fábrica"],
      exclusiones: ["Sumersión total en agua", "Pérdida de estuche", "Caídas"]
    },
    tags: ["audifonos", "bluetooth", "anc", "telefono", "audio"]
  },
  {
    comercio_id: c2_id,
    proveedor_id: prov_baseus,
    sku: "TEL-POW-004",
    nombre: "Power Bank Baseus Bipow 20000mAh 20W Display Digital",
    categoria_producto: "Energia y Cables",
    precio: 118.00,
    stock: NumberInt(60),
    especificaciones: { capacidad_mah: 20000, potencia_salida_w: 20, pantalla: "LED Digital" },
    garantia: {
      tiempo_meses: NumberInt(12),
      tipo: "Garantía Oficial de Fábrica",
      cobertura: ["Fallas de celda", "Defecto de circuito de carga"],
      exclusiones: ["Golpes o perforación", "Daño por agua", "Exposición a calor extremo"]
    },
    tags: ["powerbank", "bateria-portatil", "telefono", "viaje"]
  },

  // Perifericos (Perifericos Pro Surco - c3 & CyberLink Hardware - c4)
  {
    comercio_id: c3_id,
    proveedor_id: prov_logitech,
    sku: "PER-MOU-001",
    nombre: "Mouse Inalambrico Logitech G305 Lightspeed",
    categoria_producto: "Perifericos",
    precio: 189.00,
    stock: NumberInt(55),
    especificaciones: { sensor: "HERO 12K", dpi_max: 12000, conectividad: "Wireless 2.4GHz 1ms", peso_g: 99 },
    garantia: {
      tiempo_meses: NumberInt(24),
      tipo: "Garantía Oficial de Fábrica",
      cobertura: ["Fallas de sensor óptico", "Doble clic involuntario de microswitch", "Falla de receptor USB"],
      exclusiones: ["Daño por derrame de líquidos", "Caídas", "Desgaste de glides"]
    },
    tags: ["mouse", "wireless", "perifericos", "gaming"]
  },
  {
    comercio_id: c4_id,
    proveedor_id: prov_logitech,
    sku: "PER-TEC-002",
    nombre: "Teclado Mecanico Logitech G Pro TKL Switches GX",
    categoria_producto: "Perifericos",
    precio: 429.00,
    stock: NumberInt(25),
    especificaciones: { formato: "TKL 80%", switches: "GX Brown Tactiles", iluminacion: "LIGHTSYNC RGB", cable: "Desmontable" },
    garantia: {
      tiempo_meses: NumberInt(24),
      tipo: "Garantía Oficial de Fábrica",
      cobertura: ["Fallas en PCB", "Teclas sin respuesta", "Fallas LED RGB"],
      exclusiones: ["Derrame de líquidos", "Keycaps rotos por mal uso", "Caídas"]
    },
    tags: ["teclado", "mecanico", "rgb", "perifericos", "gaming"]
  }
];

const insertedProds = db.productos.insertMany(prodDocs);
print(`✅ ${prodDocs.length} productos tecnologicos (con garantia embebida) insertados.`);

const p_ssd = insertedProds.insertedIds[0];
const p_ram = insertedProds.insertedIds[1];
const p_psu = insertedProds.insertedIds[2];
const p_car = insertedProds.insertedIds[3];
const p_hub = insertedProds.insertedIds[4];
const p_aud = insertedProds.insertedIds[5];
const p_pow = insertedProds.insertedIds[6];
const p_mou = insertedProds.insertedIds[7];
const p_tec = insertedProds.insertedIds[8];

// ============================================================================
// 4. INSERTAR PEDIDOS (CON SUBDOCUMENTO ENVIO / TRACKING EMBEBIDO)
// ============================================================================
const insertedPedidos = db.pedidos.insertMany([
  {
    numero_orden: "ORD-2026-0001",
    cliente_id: "CLI-9901",
    comercio_id: c1_id,
    ubicacion: { distrito: "Miraflores", ciudad: "Lima", direccion: "Av. Larco 456" },
    items: [
      { producto_id: p_ssd, nombre: "SSD NVMe Kingston KC3000 1TB PCIe 4.0", cantidad: NumberInt(1), precio_unitario: 349.90, subtotal: 349.90 },
      { producto_id: p_ram, nombre: "Memoria RAM Kingston Fury Beast 16GB DDR4 3200MHz", cantidad: NumberInt(2), precio_unitario: 165.00, subtotal: 330.00 }
    ],
    total: 679.90,
    estado: "ENTREGADO",
    metodo_pago: "TARJETA",
    fecha_creacion: new Date("2026-10-10T15:30:00Z"),
    fecha_entrega: new Date("2026-10-10T17:15:00Z"),
    envio: {
      courier: "UrbanExpress",
      numero_guia: "TRACK-9921",
      modalidad: "Express 2h",
      costo_envio: 12.00,
      historial_estados: [
        { estado: "RECOGIDO_EN_TIENDA", fecha: new Date("2026-10-10T15:50:00Z"), ubicacion: "CompuPlaza Miraflores", observacion: "Paquete sellado con cinta de seguridad" },
        { estado: "EN_RUTA", fecha: new Date("2026-10-10T16:25:00Z"), ubicacion: "Av. Jose Pardo - Miraflores", observacion: "Motorizado asignado" },
        { estado: "ENTREGADO", fecha: new Date("2026-10-10T17:15:00Z"), ubicacion: "Av. Larco 456 - Miraflores", observacion: "Recibido con DNI" }
      ]
    }
  },
  {
    numero_orden: "ORD-2026-0002",
    cliente_id: "CLI-9902",
    comercio_id: c2_id,
    ubicacion: { distrito: "Miraflores", ciudad: "Lima", direccion: "Calle Berlin 220" },
    items: [
      { producto_id: p_car, nombre: "Cargador Anker Nano II 65W GaN USB-C", cantidad: NumberInt(1), precio_unitario: 149.00, subtotal: 149.00 },
      { producto_id: p_hub, nombre: "Hub USB-C Baseus 8 en 1 HDMI 4K + RJ45 + PD 100W", cantidad: NumberInt(1), precio_unitario: 135.50, subtotal: 135.50 }
    ],
    total: 284.50,
    estado: "EN_CAMINO",
    metodo_pago: "YAPE_PLIN",
    fecha_creacion: new Date("2026-11-11T13:15:00Z"),
    envio: {
      courier: "UrbanExpress",
      numero_guia: "TRACK-9922",
      modalidad: "Mismo Dia",
      costo_envio: 9.90,
      historial_estados: [
        { estado: "PREPARADO", fecha: new Date("2026-11-11T13:40:00Z"), ubicacion: "MobilTech Store - San Isidro", observacion: "Verificado en despacho" },
        { estado: "EN_RUTA", fecha: new Date("2026-11-11T14:20:00Z"), ubicacion: "Av. Arequipa rumbo a Miraflores", observacion: "En camino al cliente" }
      ]
    }
  },
  {
    numero_orden: "ORD-2026-0003",
    cliente_id: "CLI-9903",
    comercio_id: c4_id,
    ubicacion: { distrito: "Miraflores", ciudad: "Lima", direccion: "Av. Pardo 890" },
    items: [
      { producto_id: p_tec, nombre: "Teclado Mecanico Logitech G Pro TKL Switches GX", cantidad: NumberInt(1), precio_unitario: 429.00, subtotal: 429.00 }
    ],
    total: 429.00,
    estado: "ENTREGADO",
    metodo_pago: "TARJETA",
    fecha_creacion: new Date("2026-11-05T10:00:00Z"),
    fecha_entrega: new Date("2026-11-05T12:10:00Z"),
    envio: {
      courier: "Olva Courier",
      numero_guia: "TRACK-9923",
      modalidad: "Express 2h",
      costo_envio: 15.00,
      historial_estados: [
        { estado: "RECOGIDO_EN_TIENDA", fecha: new Date("2026-11-05T10:30:00Z"), ubicacion: "CyberLink Hardware", observacion: "Caja protectora extra" },
        { estado: "ENTREGADO", fecha: new Date("2026-11-05T12:10:00Z"), ubicacion: "Av. Pardo 890 - Miraflores", observacion: "Entrega conforme" }
      ]
    }
  },
  {
    numero_orden: "ORD-2026-0004",
    cliente_id: "CLI-9904",
    comercio_id: c2_id,
    ubicacion: { distrito: "San Isidro", ciudad: "Lima", direccion: "Av. Conquistadores 780" },
    items: [
      { producto_id: p_aud, nombre: "Audifonos Inalambricos Anker Soundcore Life P3 ANC", cantidad: NumberInt(1), precio_unitario: 245.00, subtotal: 245.00 },
      { producto_id: p_pow, nombre: "Power Bank Baseus Bipow 20000mAh 20W Display Digital", cantidad: NumberInt(1), precio_unitario: 118.00, subtotal: 118.00 }
    ],
    total: 363.00,
    estado: "PENDIENTE",
    metodo_pago: "TARJETA",
    fecha_creacion: new Date("2026-11-18T14:10:00Z"),
    envio: {
      courier: "UrbanExpress",
      numero_guia: "TRACK-9924",
      modalidad: "Programado",
      costo_envio: 8.00,
      historial_estados: [
        { estado: "ETIQUETA_GENERADA", fecha: new Date("2026-11-18T14:15:00Z"), ubicacion: "MobilTech Store - San Isidro", observacion: "Pendiente de recoleccion" }
      ]
    }
  },
  {
    numero_orden: "ORD-2026-0005",
    cliente_id: "CLI-9905",
    comercio_id: c3_id,
    ubicacion: { distrito: "Surco", ciudad: "Lima", direccion: "Av. Benavides 4500" },
    items: [
      { producto_id: p_mou, nombre: "Mouse Inalambrico Logitech G305 Lightspeed", cantidad: NumberInt(2), precio_unitario: 189.00, subtotal: 378.00 }
    ],
    total: 378.00,
    estado: "ENTREGADO",
    metodo_pago: "YAPE_PLIN",
    fecha_creacion: new Date("2026-11-08T10:00:00Z"),
    fecha_entrega: new Date("2026-11-08T14:45:00Z"),
    envio: {
      courier: "Shalom Tech",
      numero_guia: "TRACK-9925",
      modalidad: "Mismo Dia",
      costo_envio: 10.00,
      historial_estados: [
        { estado: "RECOGIDO_EN_TIENDA", fecha: new Date("2026-11-08T11:00:00Z"), ubicacion: "Perifericos Pro Surco", observacion: "2 unidades" },
        { estado: "ENTREGADO", fecha: new Date("2026-11-08T14:45:00Z"), ubicacion: "Av. Benavides 4500 - Surco", observacion: "Entregado en recepcion" }
      ]
    }
  },
  {
    numero_orden: "ORD-2026-0006",
    cliente_id: "CLI-9906",
    comercio_id: c4_id,
    ubicacion: { distrito: "San Isidro", ciudad: "Lima", direccion: "Calle Las Begonias 340" },
    items: [
      { producto_id: p_psu, nombre: "Fuente de Poder 650W 80 Plus Bronze Modular", cantidad: NumberInt(1), precio_unitario: 279.00, subtotal: 279.00 },
      { producto_id: p_mou, nombre: "Mouse Inalambrico Logitech G305 Lightspeed", cantidad: NumberInt(1), precio_unitario: 189.00, subtotal: 189.00 }
    ],
    total: 468.00,
    estado: "ENTREGADO",
    metodo_pago: "TARJETA",
    fecha_creacion: new Date("2026-11-12T12:00:00Z"),
    fecha_entrega: new Date("2026-11-12T13:50:00Z"),
    envio: {
      courier: "UrbanExpress",
      numero_guia: "TRACK-9926",
      modalidad: "Express 2h",
      costo_envio: 12.00,
      historial_estados: [
        { estado: "RECOGIDO_EN_TIENDA", fecha: new Date("2026-11-12T12:20:00Z"), ubicacion: "CyberLink Hardware", observacion: "Prioritario" },
        { estado: "ENTREGADO", fecha: new Date("2026-11-12T13:50:00Z"), ubicacion: "Calle Las Begonias 340 - San Isidro", observacion: "Firmado por cliente" }
      ]
    }
  }
]);

const ord1_id = insertedPedidos.insertedIds[0];
const ord3_id = insertedPedidos.insertedIds[2];
const ord5_id = insertedPedidos.insertedIds[4];

print("✅ 6 pedidos tecnologicos (con envio embebido) insertados.");

// ============================================================================
// 5. INSERTAR GARANTIAS RMA (COLECCION BSON 2: GARANTIAS_RMA)
// ============================================================================
db.garantias_rma.insertMany([
  {
    codigo_rma: "RMA-2026-0001",
    pedido_id: ord5_id,
    producto_id: p_mou,
    proveedor_id: prov_logitech,
    cliente_id: "CLI-9905",
    numero_serie: "SN-LOGI-G305-88412",
    motivo_falla: "Doble clic involuntario en boton izquierdo despues de 2 semanas de uso",
    diagnostico_tecnico: {
      aplica_garantia: true,
      evaluador: "Ing. Marco Vega",
      observaciones: "Microswitch defectuoso de fabrica, sin rastros de humedad ni caidas.",
      fecha_diagnostico: new Date("2026-11-14T16:00:00Z")
    },
    resolucion: "CAMBIO_EQUIPO",
    estado_rma: "APROBADO",
    fecha_solicitud: new Date("2026-11-13T10:30:00Z")
  },
  {
    codigo_rma: "RMA-2026-0002",
    pedido_id: ord3_id,
    producto_id: p_tec,
    proveedor_id: prov_logitech,
    cliente_id: "CLI-9903",
    numero_serie: "SN-LOGI-GPRO-55109",
    motivo_falla: "Teclas Enter y Shift dejaron de responder",
    diagnostico_tecnico: {
      aplica_garantia: false,
      evaluador: "Ing. Marco Vega",
      observaciones: "Se detecto residuo de liquido azucarado en placa PCB (exclusion de garantia).",
      fecha_diagnostico: new Date("2026-11-15T11:20:00Z")
    },
    resolucion: "RECHAZADO_EXCLUSION",
    estado_rma: "RECHAZADO",
    fecha_solicitud: new Date("2026-11-14T18:00:00Z"),
    fecha_cierre: new Date("2026-11-15T12:00:00Z")
  },
  {
    codigo_rma: "RMA-2026-0003",
    pedido_id: ord1_id,
    producto_id: p_ram,
    proveedor_id: prov_kingston,
    cliente_id: "CLI-9901",
    numero_serie: "SN-KNG-DDR4-10933",
    motivo_falla: "Modulo RAM no detectado en segundo slot durante arranque",
    diagnostico_tecnico: {
      aplica_garantia: true,
      evaluador: "Tec. Paola Rios",
      observaciones: "Pendiente prueba final en banco MemTest86.",
      fecha_diagnostico: new Date("2026-11-19T09:30:00Z")
    },
    resolucion: "PENDIENTE",
    estado_rma: "EN_REVISION",
    fecha_solicitud: new Date("2026-11-18T17:15:00Z")
  }
]);

print("✅ 3 solicitudes RMA insertadas en 'garantias_rma'.");

// ============================================================================
// 6. INSERTAR TRASLADOS DE ALMACEN (COLECCION BSON 3: TRASLADOS_ALMACEN)
// ============================================================================
db.traslados_almacen.insertMany([
  {
    codigo_traslado: "TRAS-2026-0001",
    origen: {
      codigo_almacen: "ALM-CENTRAL-LIMA",
      nombre: "Almacen Central MegaShop Tech",
      distrito: "La Victoria"
    },
    destino: {
      codigo_almacen: "TDA-MIRAFLORES-01",
      nombre: "CompuPlaza Miraflores",
      distrito: "Miraflores",
      comercio_id: c1_id
    },
    responsable_logistica: "Jorge Salazar",
    vehiculo_placa: "F4T-812",
    items: [
      { producto_id: p_ssd, sku: "PC-SSD-001", nombre: "SSD NVMe Kingston KC3000 1TB PCIe 4.0", cantidad_enviada: NumberInt(20), cantidad_recibida: NumberInt(20) },
      { producto_id: p_ram, sku: "PC-RAM-002", nombre: "Memoria RAM Kingston Fury Beast 16GB DDR4 3200MHz", cantidad_enviada: NumberInt(30), cantidad_recibida: NumberInt(30) }
    ],
    estado_traslado: "RECIBIDO_COMPLETO",
    fecha_salida: new Date("2026-11-01T08:30:00Z"),
    fecha_recepcion: new Date("2026-11-01T10:15:00Z")
  },
  {
    codigo_traslado: "TRAS-2026-0002",
    origen: {
      codigo_almacen: "ALM-CENTRAL-LIMA",
      nombre: "Almacen Central MegaShop Tech",
      distrito: "La Victoria"
    },
    destino: {
      codigo_almacen: "TDA-SANISIDRO-02",
      nombre: "MobilTech Store",
      distrito: "San Isidro",
      comercio_id: c2_id
    },
    responsable_logistica: "Camila Paredes",
    vehiculo_placa: "B9K-405",
    items: [
      { producto_id: p_car, sku: "TEL-CAR-001", nombre: "Cargador Anker Nano II 65W GaN USB-C", cantidad_enviada: NumberInt(40) },
      { producto_id: p_hub, sku: "TEL-HUB-002", nombre: "Hub USB-C Baseus 8 en 1 HDMI 4K + RJ45 + PD 100W", cantidad_enviada: NumberInt(25) }
    ],
    estado_traslado: "EN_TRANSITO",
    fecha_salida: new Date("2026-11-19T09:00:00Z")
  },
  {
    codigo_traslado: "TRAS-2026-0003",
    origen: {
      codigo_almacen: "TDA-SURCO-03",
      nombre: "Perifericos Pro Surco",
      distrito: "Surco"
    },
    destino: {
      codigo_almacen: "TDA-MIRAFLORES-04",
      nombre: "CyberLink Hardware",
      distrito: "Miraflores",
      comercio_id: c4_id
    },
    responsable_logistica: "Jorge Salazar",
    vehiculo_placa: "F4T-812",
    items: [
      { producto_id: p_mou, sku: "PER-MOU-001", nombre: "Mouse Inalambrico Logitech G305 Lightspeed", cantidad_enviada: NumberInt(15), cantidad_recibida: NumberInt(14) }
    ],
    estado_traslado: "RECIBIDO_OBSERVADO",
    fecha_salida: new Date("2026-11-16T14:00:00Z"),
    fecha_recepcion: new Date("2026-11-16T16:10:00Z")
  }
]);

print("✅ 3 traslados de stock insertados en 'traslados_almacen'.");
print("--- SEED DATASET MEGAPSHOP TECH COMPLETADO CON EXITO ---");
