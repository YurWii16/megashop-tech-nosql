/**
 * ============================================================================
 * MEGAPSHOP TECH - MONGODB 7.0 SCRIPT 02: POBLADO MASIVO (>= 200 REGISTROS)
 * Bases de Datos no Relacionales | Zegel (Ciclo 2026-II)
 * Rubro: Tienda de Accesorios Tecnológicos (Partes de PC, Telefonía y Periféricos)
 *
 * Volumetría generada (308 documentos BSON en total):
 *   • comercios         :   6 documentos
 *   • proveedores       :  12 documentos
 *   • clientes          :  40 documentos
 *   • productos         : 100 documentos (con garantia embebida + ref proveedor)
 *   • pedidos           : 120 documentos (con items y envio embebidos)
 *   • garantias_rma     :  15 documentos
 *   • traslados_almacen :  15 documentos
 * ============================================================================
 */

db = db.getSiblingDB("megashop_db");

print("\n" + "=".repeat(75));
print("🚀 MEGAPSHOP TECH - INICIANDO POBLADO MASIVO DE DATASET (>= 200 DOCS)");
print("=".repeat(75));

// Limpieza previa en orden referencial seguro
db.traslados_almacen.deleteMany({});
db.garantias_rma.deleteMany({});
db.pedidos.deleteMany({});
db.productos.deleteMany({});
db.clientes.deleteMany({});
db.proveedores.deleteMany({});
db.comercios.deleteMany({});

// ============================================================================
// 1. COMERCIOS TECNOLOGICOS (6 documentos)
// ============================================================================
const comerciosData = [
  { nombre: "CompuPlaza Miraflores", categoria: "Partes de PC", ruc: "20123456789", direccion: { distrito: "Miraflores", ciudad: "Lima", coordenadas: [-12.1215, -77.0305] }, activo: true },
  { nombre: "MobilTech Store", categoria: "Accesorios Moviles", ruc: "20987654321", direccion: { distrito: "San Isidro", ciudad: "Lima", coordenadas: [-12.0975, -77.0360] }, activo: true },
  { nombre: "Perifericos Pro Surco", categoria: "Perifericos", ruc: "20555666777", direccion: { distrito: "Surco", ciudad: "Lima", coordenadas: [-12.1450, -76.9950] }, activo: true },
  { nombre: "CyberLink Hardware", categoria: "Hardware Gaming", ruc: "20888999111", direccion: { distrito: "Miraflores", ciudad: "Lima", coordenadas: [-12.1220, -77.0310] }, activo: true },
  { nombre: "TechHub La Molina", categoria: "Partes de PC", ruc: "20444555666", direccion: { distrito: "La Molina", ciudad: "Lima", coordenadas: [-12.0790, -76.9420] }, activo: true },
  { nombre: "SmartGear San Miguel", categoria: "Redes y Conectividad", ruc: "20333444555", direccion: { distrito: "San Miguel", ciudad: "Lima", coordenadas: [-12.0772, -77.0825] }, activo: true }
];

const resComercios = db.comercios.insertMany(comerciosData);
const comercioIds = Object.values(resComercios.insertedIds);
print(`✅ comercios: ${comercioIds.length} documentos insertados.`);

// ============================================================================
// 2. PROVEEDORES / MARCAS (12 documentos)
// ============================================================================
const proveedoresData = [
  { codigo_proveedor: "PROV_001", nombre: "Anker Innovations Peru S.A.C.", marca: "Anker", ruc: "20601112221", pais_origen: "China", contacto: { email: "soporte@ankerperu.pe", telefono: "+51 999-111-221", representante: "Luis Mendoza" }, garantia_proveedor_meses: NumberInt(24), categorias_suministro: ["Accesorios de Telefono", "Energia y Cables"], activo: true },
  { codigo_proveedor: "PROV_002", nombre: "Baseus Tech Distribution", marca: "Baseus", ruc: "20602223332", pais_origen: "China", contacto: { email: "b2b@baseuslatam.com", telefono: "+51 999-222-332", representante: "Andrea Quispe" }, garantia_proveedor_meses: NumberInt(12), categorias_suministro: ["Accesorios de Telefono", "Energia y Cables"], activo: true },
  { codigo_proveedor: "PROV_003", nombre: "Logistics Tech & Logitech Latam", marca: "Logitech", ruc: "20603334443", pais_origen: "Suiza", contacto: { email: "canal@logisticstech.pe", telefono: "+51 999-333-443", representante: "Ricardo Paredes" }, garantia_proveedor_meses: NumberInt(24), categorias_suministro: ["Perifericos"], activo: true },
  { codigo_proveedor: "PROV_004", nombre: "Kingston Technology Wholesale", marca: "Kingston", ruc: "20604445554", pais_origen: "Estados Unidos", contacto: { email: "rma@kingstonperu.pe", telefono: "+51 999-444-554", representante: "Valeria Torres" }, garantia_proveedor_meses: NumberInt(36), categorias_suministro: ["Partes de PC", "Almacenamiento"], activo: true },
  { codigo_proveedor: "PROV_005", nombre: "Corsair Components Andes", marca: "Corsair", ruc: "20605556665", pais_origen: "Estados Unidos", contacto: { email: "ventas@corsairandes.pe", telefono: "+51 999-555-665", representante: "Diego Castro" }, garantia_proveedor_meses: NumberInt(24), categorias_suministro: ["Partes de PC", "Perifericos"], activo: true },
  { codigo_proveedor: "PROV_006", nombre: "ASUS Republic Hardware Peru", marca: "ASUS", ruc: "20606667776", pais_origen: "Taiwan", contacto: { email: "partner@asusperu.pe", telefono: "+51 999-666-776", representante: "Elena Rojas" }, garantia_proveedor_meses: NumberInt(36), categorias_suministro: ["Partes de PC", "Perifericos"], activo: true },
  { codigo_proveedor: "PROV_007", nombre: "UGREEN Official Import", marca: "UGREEN", ruc: "20607778887", pais_origen: "China", contacto: { email: "distribucion@ugreen.pe", telefono: "+51 999-777-887", representante: "Marco Silva" }, garantia_proveedor_meses: NumberInt(18), categorias_suministro: ["Accesorios de Telefono", "Energia y Cables"], activo: true },
  { codigo_proveedor: "PROV_008", nombre: "Redragon Gaming Importaciones", marca: "Redragon", ruc: "20608889998", pais_origen: "China", contacto: { email: "canal@redragon.pe", telefono: "+51 999-888-998", representante: "Sofia Vargas" }, garantia_proveedor_meses: NumberInt(12), categorias_suministro: ["Perifericos"], activo: true },
  { codigo_proveedor: "PROV_009", nombre: "HyperX Audio & Gear", marca: "HyperX", ruc: "20609990009", pais_origen: "Estados Unidos", contacto: { email: "support@hyperx.pe", telefono: "+51 999-999-009", representante: "Javier Leon" }, garantia_proveedor_meses: NumberInt(24), categorias_suministro: ["Perifericos", "Almacenamiento"], activo: true },
  { codigo_proveedor: "PROV_010", nombre: "Western Digital Storage Latam", marca: "WD", ruc: "20601010101", pais_origen: "Estados Unidos", contacto: { email: "storage@wdlatam.com", telefono: "+51 999-101-010", representante: "Claudia Nunez" }, garantia_proveedor_meses: NumberInt(36), categorias_suministro: ["Almacenamiento"], activo: true },
  { codigo_proveedor: "PROV_011", nombre: "Crucial Micron Components", marca: "Crucial", ruc: "20601212121", pais_origen: "Estados Unidos", contacto: { email: "b2b@crucialperu.pe", telefono: "+51 999-121-212", representante: "Fernando Diaz" }, garantia_proveedor_meses: NumberInt(36), categorias_suministro: ["Partes de PC", "Almacenamiento"], activo: true },
  { codigo_proveedor: "PROV_012", nombre: "TP-Link Networking Solutions", marca: "TP-Link", ruc: "20601313131", pais_origen: "China", contacto: { email: "redes@tplink.pe", telefono: "+51 999-131-313", representante: "Natalia Flores" }, garantia_proveedor_meses: NumberInt(24), categorias_suministro: ["Energia y Cables", "Perifericos"], activo: true }
];

const resProvs = db.proveedores.insertMany(proveedoresData);
const provIds = Object.values(resProvs.insertedIds);
print(`✅ proveedores: ${provIds.length} documentos insertados.`);

// ============================================================================
// 3. CLIENTES (40 documentos: CLI-9901 al CLI-9940)
// ============================================================================
const nombres = [
  "Carlos", "Maria", "Luis", "Ana", "Jorge", "Lucia", "Pedro", "Camila",
  "Diego", "Valeria", "Renato", "Fernanda", "Sebastian", "Paula", "Mateo", "Daniela",
  "Gabriel", "Sofia", "Rodrigo", "Valentina"
];
const apellidos = [
  "Sanchez", "Quispe", "Rodriguez", "Torres", "Mendoza", "Paredes", "Vargas", "Rojas",
  "Castro", "Flores", "Salazar", "Diaz", "Leon", "Nunez", "Silva", "Gomez",
  "Chavez", "Morales", "Huaman", "Herrera"
];
const distritos = [
  "Miraflores", "San Isidro", "Surco", "San Borja", "La Molina",
  "Jesus Maria", "Lince", "San Miguel", "Magdalena", "Barranco"
];
const calles = [
  "Av. Larco", "Av. Arequipa", "Av. Benavides", "Calle Berlin", "Av. Javier Prado",
  "Av. Conquistadores", "Av. Brasil", "Av. La Marina", "Av. Salaverry", "Calle Las Begonias"
];
const niveles = ["Bronce", "Plata", "Oro", "Platino"];
const prefsPool = [
  ["Partes de PC", "Almacenamiento"],
  ["Accesorios de Telefono", "Energia y Cables"],
  ["Perifericos", "Hardware Gaming"],
  ["Partes de PC", "Perifericos"]
];

const clientesDocs = [];
for (let i = 1; i <= 40; i++) {
  const codeNum = 9900 + i;
  const nom = i === 1 ? "Carlos" : nombres[(i - 1) % nombres.length];
  const ape = i === 1 ? "Sanchez" : apellidos[(i * 3 - 1) % apellidos.length];
  const dist = i === 1 ? "Miraflores" : distritos[(i - 1) % distritos.length];
  const calle = `${calles[(i - 1) % calles.length]} ${120 + i * 17}`;
  const dni = String(70123400 + i * 137).slice(0, 8);
  const email = `${nom.toLowerCase()}.${ape.toLowerCase()}.${codeNum}@email.com`;
  const daysAgo = 30 + (i * 7);

  clientesDocs.push({
    cliente_id: `CLI-${codeNum}`,
    nombre_completo: `${nom} ${ape}`,
    dni: dni,
    email: email,
    telefono: `+51 9${String(80000000 + i * 123456).slice(0, 8)}`,
    direccion: { distrito: dist, ciudad: "Lima", calle: calle },
    preferencias_tech: prefsPool[(i - 1) % prefsPool.length],
    nivel_fidelidad: niveles[(i - 1) % niveles.length],
    puntos_acumulados: NumberInt(150 + i * 45),
    fecha_registro: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
    activo: true
  });
}

db.clientes.insertMany(clientesDocs);
print(`✅ clientes: ${clientesDocs.length} documentos insertados.`);

// ============================================================================
// 4. PRODUCTOS TECNOLOGICOS (100 documentos con garantia embebida)
// ============================================================================
const productosDocs = [
  // 9 productos base emblemáticos (consistentes con Redis y consultas CRUD)
  {
    comercio_id: comercioIds[0], proveedor_id: provIds[3], sku: "PC-SSD-001",
    nombre: "SSD NVMe Kingston KC3000 1TB PCIe 4.0", categoria_producto: "Almacenamiento",
    precio: 349.90, stock: NumberInt(35),
    especificaciones: { formato: "M.2 2280", interfaz: "PCIe 4.0 NVMe", capacidad_gb: 1000, lectura_mb_s: 7000 },
    garantia: { tiempo_meses: NumberInt(36), tipo: "Garantía Oficial de Fábrica", cobertura: ["Fallas eléctricas", "Defecto de fábrica", "Sectores defectuosos"], exclusiones: ["Daño físico en pines", "Daño por agua"] },
    tags: ["ssd", "nvme", "pc-parts", "almacenamiento", "gaming"]
  },
  {
    comercio_id: comercioIds[0], proveedor_id: provIds[3], sku: "PC-RAM-002",
    nombre: "Memoria RAM Kingston Fury Beast 16GB DDR4 3200MHz", categoria_producto: "Partes de PC",
    precio: 165.00, stock: NumberInt(50),
    especificaciones: { tipo: "DDR4", capacidad_gb: 16, frecuencia_mhz: 3200, latencia: "CL16" },
    garantia: { tiempo_meses: NumberInt(36), tipo: "Garantía Oficial de Fábrica", cobertura: ["Fallas de lectura/escritura", "Defecto de fábrica"], exclusiones: ["Overclocking extremo", "Daño físico", "Humedad"] },
    tags: ["ram", "ddr4", "pc-parts", "upgrade"]
  },
  {
    comercio_id: comercioIds[3], proveedor_id: provIds[4], sku: "PC-FUE-003",
    nombre: "Fuente de Poder Corsair CV650 650W 80 Plus Bronze", categoria_producto: "Partes de PC",
    precio: 279.00, stock: NumberInt(22),
    especificaciones: { potencia_w: 650, certificacion: "80 Plus Bronze", modularidad: "Semi-Modular" },
    garantia: { tiempo_meses: NumberInt(24), tipo: "Garantía Técnica Especializada", cobertura: ["Fallas eléctricas internas", "Ventilador defectuoso"], exclusiones: ["Cortocircuito por mala instalación", "Sello roto"] },
    tags: ["psu", "fuente-poder", "pc-parts", "hardware"]
  },
  {
    comercio_id: comercioIds[1], proveedor_id: provIds[0], sku: "TEL-CAR-001",
    nombre: "Cargador Anker Nano II 65W GaN USB-C", categoria_producto: "Energia y Cables",
    precio: 149.00, stock: NumberInt(75),
    especificaciones: { potencia_w: 65, tecnologia: "GaN II", puertos: ["2x USB-C", "1x USB-A"], carga_rapida: "PD 3.0 / PPS" },
    garantia: { tiempo_meses: NumberInt(24), tipo: "Garantía Oficial de Fábrica", cobertura: ["Fallas eléctricas", "Defecto de fábrica"], exclusiones: ["Daño por agua", "Caídas"] },
    tags: ["cargador", "gan", "usb-c", "telefono", "carga-rapida"]
  },
  {
    comercio_id: comercioIds[1], proveedor_id: provIds[1], sku: "TEL-HUB-002",
    nombre: "Hub USB-C Baseus 8 en 1 HDMI 4K + RJ45 + PD 100W", categoria_producto: "Accesorios de Telefono",
    precio: 135.50, stock: NumberInt(45),
    especificaciones: { puertos: ["HDMI 4K@60Hz", "Ethernet 1Gbps", "3x USB 3.0", "SD/TF"], material: "Aluminio" },
    garantia: { tiempo_meses: NumberInt(12), tipo: "Garantía Oficial de Fábrica", cobertura: ["Fallas en puertos", "Defecto de fábrica"], exclusiones: ["Daño por agua", "Torsión del cable"] },
    tags: ["hub", "usb-c", "adaptador", "telefono", "laptop"]
  },
  {
    comercio_id: comercioIds[1], proveedor_id: provIds[0], sku: "TEL-AUD-003",
    nombre: "Audifonos Inalambricos Anker Soundcore Life P3 ANC", categoria_producto: "Accesorios de Telefono",
    precio: 245.00, stock: NumberInt(40),
    especificaciones: { bluetooth: "5.2", cancelacion_ruido: "ANC Hibrida", autonomia_horas: 35, resistencia: "IPX5" },
    garantia: { tiempo_meses: NumberInt(18), tipo: "Garantía Oficial de Fábrica", cobertura: ["Fallas de batería", "Emparejamiento Bluetooth"], exclusiones: ["Sumersión total", "Caídas"] },
    tags: ["audifonos", "bluetooth", "anc", "telefono", "audio"]
  },
  {
    comercio_id: comercioIds[1], proveedor_id: provIds[1], sku: "TEL-POW-004",
    nombre: "Power Bank Baseus Bipow 20000mAh 20W Display Digital", categoria_producto: "Energia y Cables",
    precio: 118.00, stock: NumberInt(60),
    especificaciones: { capacidad_mah: 20000, potencia_salida_w: 20, pantalla: "LED Digital" },
    garantia: { tiempo_meses: NumberInt(12), tipo: "Garantía Oficial de Fábrica", cobertura: ["Fallas de celda", "Circuito de carga"], exclusiones: ["Golpes o perforación", "Daño por agua"] },
    tags: ["powerbank", "bateria-portatil", "telefono", "viaje"]
  },
  {
    comercio_id: comercioIds[2], proveedor_id: provIds[2], sku: "PER-MOU-001",
    nombre: "Mouse Inalambrico Logitech G305 Lightspeed", categoria_producto: "Perifericos",
    precio: 189.00, stock: NumberInt(55),
    especificaciones: { sensor: "HERO 12K", dpi_max: 12000, conectividad: "Wireless 2.4GHz 1ms", peso_g: 99 },
    garantia: { tiempo_meses: NumberInt(24), tipo: "Garantía Oficial de Fábrica", cobertura: ["Sensor óptico", "Doble clic de microswitch", "Receptor USB"], exclusiones: ["Derrame de líquidos", "Caídas"] },
    tags: ["mouse", "wireless", "perifericos", "gaming"]
  },
  {
    comercio_id: comercioIds[3], proveedor_id: provIds[2], sku: "PER-TEC-002",
    nombre: "Teclado Mecanico Logitech G Pro TKL Switches GX", categoria_producto: "Perifericos",
    precio: 429.00, stock: NumberInt(25),
    especificaciones: { formato: "TKL 80%", switches: "GX Brown Tactiles", iluminacion: "LIGHTSYNC RGB", cable: "Desmontable" },
    garantia: { tiempo_meses: NumberInt(24), tipo: "Garantía Oficial de Fábrica", cobertura: ["Fallas en PCB", "Teclas sin respuesta", "LED RGB"], exclusiones: ["Derrame de líquidos", "Keycaps rotos"] },
    tags: ["teclado", "mecanico", "rgb", "perifericos", "gaming"]
  }
];

// Plantillas para completar exactamente 100 productos variados
const plantillasCatalogo = [
  { cat: "Partes de PC", pref: "PC-MB", base: "Placa Madre B550M Pro", specs: { socket: "AM4", chipset: "B550", formato: "Micro-ATX" }, precio: 480, mes: 36, tags: ["motherboard", "pc-parts", "am4"] },
  { cat: "Partes de PC", pref: "PC-RAM", base: "Kit Memoria RAM DDR5 32GB", specs: { tipo: "DDR5", capacidad_gb: 32, frecuencia_mhz: 5600 }, precio: 420, mes: 36, tags: ["ram", "ddr5", "pc-parts"] },
  { cat: "Partes de PC", pref: "PC-COOL", base: "Cooler CPU Torre ARGB 4 Heatpipes", specs: { tdp_w: 180, ventilador_mm: 120, iluminacion: "ARGB" }, precio: 135, mes: 24, tags: ["cooler", "refrigeracion", "pc-parts"] },
  { cat: "Partes de PC", pref: "PC-CASE", base: "Case Mid-Tower Vidrio Templado Mesh", specs: { factor: "ATX", ventiladores_incluidos: 4, panel: "Templado" }, precio: 265, mes: 12, tags: ["case", "gabinete", "pc-parts", "gaming"] },
  { cat: "Partes de PC", pref: "PC-GPU", base: "Soporte Antigravedad GPU ARGB Aluminio", specs: { material: "Aluminio CNC", conector: "5V 3-Pin ARGB" }, precio: 65, mes: 12, tags: ["gpu", "soporte", "pc-parts"] },
  { cat: "Almacenamiento", pref: "ALM-NVME", base: "SSD NVMe PCIe 4.0 M.2", specs: { interfaz: "NVMe PCIe 4.0", formato: "M.2 2280" }, precio: 290, mes: 36, tags: ["ssd", "nvme", "almacenamiento"] },
  { cat: "Almacenamiento", pref: "ALM-SATA", base: "SSD SATA III 2.5 Pulgadas", specs: { interfaz: "SATA 6Gbps", lectura_mb_s: 550 }, precio: 175, mes: 36, tags: ["ssd", "sata", "almacenamiento"] },
  { cat: "Almacenamiento", pref: "ALM-EXT", base: "Disco Externo Portatil USB 3.2", specs: { interfaz: "USB 3.2 Gen 1", carcasa: "Antishock" }, precio: 240, mes: 24, tags: ["disco-externo", "backup", "almacenamiento"] },
  { cat: "Accesorios de Telefono", pref: "TEL-MAG", base: "Cargador Inalambrico MagSafe 15W", specs: { potencia_w: 15, estandar: "Qi2 / MagSafe", cable_m: 1.5 }, precio: 110, mes: 18, tags: ["magsafe", "inalambrico", "telefono"] },
  { cat: "Accesorios de Telefono", pref: "TEL-SOP", base: "Soporte Magnetico Auto Ventilacion", specs: { iman: "N52 Neodimio", rotacion: "360 grados" }, precio: 59, mes: 12, tags: ["soporte", "auto", "telefono"] },
  { cat: "Accesorios de Telefono", pref: "TEL-CASE", base: "Funda Antigolpes Kevlar Smartphone", specs: { certificacion: "MIL-STD-810G", anillo_magsafe: true }, precio: 75, mes: 12, tags: ["funda", "case", "telefono"] },
  { cat: "Accesorios de Telefono", pref: "TEL-VID", base: "Pack 2 Vidrios Templados 9H Antiespia", specs: { dureza: "9H", grosor_mm: 0.33, kit_instalacion: true }, precio: 42, mes: 6, tags: ["mica", "vidrio-templado", "telefono"] },
  { cat: "Energia y Cables", pref: "ENE-CAB", base: "Cable Trenzado USB-C a USB-C 100W", specs: { potencia_max_w: 100, longitud_m: 2.0, chip: "E-Marker" }, precio: 45, mes: 18, tags: ["cable", "usb-c", "100w", "carga-rapida"] },
  { cat: "Energia y Cables", pref: "ENE-GAN", base: "Cargador Multipuerto GaN Pro 100W", specs: { potencia_w: 100, puertos: ["3x USB-C", "1x USB-A"] }, precio: 215, mes: 24, tags: ["cargador", "gan", "100w"] },
  { cat: "Energia y Cables", pref: "ENE-REG", base: "Regleta Supresor de Picos + USB-C PD", specs: { tomas: 6, proteccion_joules: 1800, puertos_usb: 3 }, precio: 95, mes: 24, tags: ["supresor", "energia", "oficina"] },
  { cat: "Perifericos", pref: "PER-HEAD", base: "Headset Gamer Surround 7.1 Microfono", specs: { driver_mm: 50, conexion: "USB / Jack 3.5mm", peso_g: 285 }, precio: 230, mes: 24, tags: ["headset", "audifonos", "perifericos", "gaming"] },
  { cat: "Perifericos", pref: "PER-PAD", base: "Mousepad XXL Speed Microtejido", specs: { dimensiones_mm: "900x400x4", bordes: "Cosidos" }, precio: 69, mes: 12, tags: ["mousepad", "xxl", "perifericos", "gaming"] },
  { cat: "Perifericos", pref: "PER-MIC", base: "Microfono Condensador USB Streaming", specs: { patron: "Cardioide", muestreo: "24-bit/96kHz", mute_tactil: true }, precio: 285, mes: 24, tags: ["microfono", "streaming", "perifericos"] },
  { cat: "Perifericos", pref: "PER-TEC", base: "Teclado Mecanico Compacto 65% Hot-Swap", specs: { formato: "65%", hot_swap: true, conectividad: "Tri-Mode" }, precio: 260, mes: 18, tags: ["teclado", "mecanico", "perifericos"] },
  { cat: "Perifericos", pref: "PER-MOU", base: "Mouse Ergonomico Vertical Inalambrico", specs: { dpi: 4000, conectividad: "Bluetooth + Dongle", bateria: "Recargable" }, precio: 155, mes: 24, tags: ["mouse", "ergonomico", "perifericos", "home-office"] }
];

const variantes = ["Edicion Pro", "V2", "Series X", "Compact", "Ultra"];
const capacidades = ["256GB", "500GB", "1TB", "2TB", "Plus"];

for (let idx = productosDocs.length + 1; idx <= 100; idx++) {
  const tpl = plantillasCatalogo[(idx - 10) % plantillasCatalogo.length];
  const varName = variantes[Math.floor((idx - 10) / plantillasCatalogo.length) % variantes.length];
  const capSuffix = tpl.cat === "Almacenamiento" ? ` ${capacidades[idx % capacidades.length]}` : "";
  const provIdx = (idx * 5) % provIds.length;
  const provObj = proveedoresData[provIdx];
  const comIdx = idx % comercioIds.length;
  const precioFinal = Math.round((tpl.precio + ((idx % 7) - 2) * 11.5) * 100) / 100;

  productosDocs.push({
    comercio_id: comercioIds[comIdx],
    proveedor_id: provIds[provIdx],
    sku: `${tpl.pref}-${String(idx).padStart(3, "0")}`,
    nombre: `${tpl.base} ${provObj.marca} ${varName}${capSuffix}`,
    categoria_producto: tpl.cat,
    precio: Math.max(25, precioFinal),
    stock: NumberInt(10 + (idx % 60)),
    especificaciones: Object.assign({}, tpl.specs, { modelo_serie: `MS-${2026 + (idx % 2)}-${idx}`, marca: provObj.marca }),
    garantia: {
      tiempo_meses: NumberInt(tpl.mes),
      tipo: tpl.mes >= 24 ? "Garantía Oficial de Fábrica" : "Garantía Comercial Directa",
      cobertura: ["Fallas eléctricas", "Defecto de fábrica"],
      exclusiones: ["Daño por agua", "Caídas", "Manipulación no autorizada"]
    },
    tags: tpl.tags.concat([provObj.marca.toLowerCase()])
  });
}

const resProds = db.productos.insertMany(productosDocs);
const prodIds = Object.values(resProds.insertedIds);
print(`✅ productos: ${prodIds.length} documentos insertados (con garantia embebida).`);

// ============================================================================
// 5. PEDIDOS (120 documentos con items y envio embebidos)
// ============================================================================
const estadosPedido = ["ENTREGADO", "ENTREGADO", "ENTREGADO", "EN_CAMINO", "CONFIRMADO", "PENDIENTE", "EN_PREPARACION", "CANCELADO"];
const couriers = ["UrbanExpress", "Olva Courier", "Shalom Tech"];
const modalidades = ["Express 2h", "Mismo Dia", "Programado", "Recojo en Tienda"];
const metodosPago = ["TARJETA", "YAPE_PLIN", "TRANSFERENCIA"];

const pedidosDocs = [];
for (let i = 1; i <= 120; i++) {
  const ordenNum = `ORD-2026-${String(i).padStart(4, "0")}`;
  const cli = clientesDocs[(i - 1) % clientesDocs.length];
  const comIdx = (i - 1) % comercioIds.length;
  const comObj = comerciosData[comIdx];

  // Elegir 1 a 3 productos por pedido
  const numItems = i === 1 ? 2 : (i % 3) + 1;
  const itemsArr = [];
  let totalPedido = 0;

  for (let j = 0; j < numItems; j++) {
    const pIdx = (i * 3 + j * 7) % prodIds.length;
    const pDoc = productosDocs[pIdx];
    const cant = NumberInt(((i + j) % 2) + 1);
    const sub = Math.round(pDoc.precio * cant * 100) / 100;
    totalPedido = Math.round((totalPedido + sub) * 100) / 100;

    itemsArr.push({
      producto_id: prodIds[pIdx],
      nombre: pDoc.nombre,
      cantidad: cant,
      precio_unitario: pDoc.precio,
      subtotal: sub
    });
  }

  // Asegurar ORD-2026-0001 ENTREGADO y ORD-2026-0002 EN_CAMINO (para Script 03)
  let estadoPed = estadosPedido[i % estadosPedido.length];
  if (i === 1) estadoPed = "ENTREGADO";
  if (i === 2) estadoPed = "EN_CAMINO";

  const daysAgo = (i % 45) + 1;
  const fechaCreacion = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  const courier = couriers[i % couriers.length];
  const mod = modalidades[i % modalidades.length];
  const costoEnvio = mod === "Recojo en Tienda" ? 0.0 : (mod === "Express 2h" ? 15.0 : 10.0);

  const historial = [
    {
      estado: "PREPARADO",
      fecha: new Date(fechaCreacion.getTime() + 30 * 60000),
      ubicacion: `${comObj.nombre} - ${comObj.direccion.distrito}`,
      observacion: "Empaque antiestatico verificado"
    }
  ];

  if (estadoPed === "EN_CAMINO" || estadoPed === "ENTREGADO") {
    historial.push({
      estado: "EN_RUTA",
      fecha: new Date(fechaCreacion.getTime() + 90 * 60000),
      ubicacion: `En transito hacia ${cli.direccion.distrito}`,
      observacion: "Motorizado en ruta"
    });
  }
  if (estadoPed === "ENTREGADO") {
    historial.push({
      estado: "ENTREGADO",
      fecha: new Date(fechaCreacion.getTime() + 150 * 60000),
      ubicacion: `${cli.direccion.calle} - ${cli.direccion.distrito}`,
      observacion: "Entregado conforme con comprobante"
    });
  }

  const docPedido = {
    numero_orden: ordenNum,
    cliente_id: cli.cliente_id,
    comercio_id: comercioIds[comIdx],
    ubicacion: {
      distrito: cli.direccion.distrito,
      ciudad: "Lima",
      direccion: cli.direccion.calle
    },
    items: itemsArr,
    total: totalPedido,
    estado: estadoPed,
    metodo_pago: metodosPago[i % metodosPago.length],
    fecha_creacion: fechaCreacion,
    envio: {
      courier: courier,
      numero_guia: `TRACK-${9920 + i}`,
      modalidad: mod,
      costo_envio: costoEnvio,
      historial_estados: historial
    }
  };

  if (estadoPed === "ENTREGADO") {
    docPedido.fecha_entrega = new Date(fechaCreacion.getTime() + 150 * 60000);
  }

  pedidosDocs.push(docPedido);
}

const resPedidos = db.pedidos.insertMany(pedidosDocs);
const pedidoIds = Object.values(resPedidos.insertedIds);
print(`✅ pedidos: ${pedidoIds.length} documentos insertados (con items y envio embebidos).`);

// ============================================================================
// 6. GARANTIAS RMA (15 documentos)
// ============================================================================
const motivosRma = [
  "Puerto USB-C dejo de entregar carga rapida 65W",
  "Doble clic involuntario en microswitch izquierdo",
  "Modulo RAM no reconocido en dual channel",
  "Ruido electrico en ventilador de fuente bajo carga",
  "Auricular derecho sin audio tras 10 dias de uso",
  "Teclas mecanicas sin respuesta en fila superior",
  "SSD presenta caidas de velocidad de lectura",
  "Power Bank no retiene carga por encima del 40%"
];
const evaluadores = ["Ing. Marco Vega", "Tec. Paola Rios", "Ing. Diego Salas"];

const rmaDocs = [];
for (let i = 1; i <= 15; i++) {
  const pedIdx = (i * 7) % pedidoIds.length;
  const pedObj = pedidosDocs[pedIdx];
  const itemRef = pedObj.items[i % pedObj.items.length];
  const prodIdx = prodIds.findIndex(id => id.equals(itemRef.producto_id));
  const prodObj = productosDocs[prodIdx >= 0 ? prodIdx : 0];

  let estadoRma = i === 3 ? "EN_REVISION" : (i % 4 === 0 ? "RECHAZADO" : (i % 2 === 0 ? "APROBADO" : "CERRADO"));
  let aplica = estadoRma !== "RECHAZADO";
  let resolucion = estadoRma === "EN_REVISION" ? "PENDIENTE" : (aplica ? (i % 3 === 0 ? "NOTA_CREDITO" : "CAMBIO_EQUIPO") : "RECHAZADO_EXCLUSION");
  const fechaSol = new Date(Date.now() - (i * 2) * 24 * 60 * 60 * 1000);

  const rmaDoc = {
    codigo_rma: `RMA-2026-${String(i).padStart(4, "0")}`,
    pedido_id: pedidoIds[pedIdx],
    producto_id: itemRef.producto_id,
    proveedor_id: prodObj.proveedor_id,
    cliente_id: pedObj.cliente_id,
    numero_serie: `SN-TECH-${2026000 + i * 73}`,
    motivo_falla: motivosRma[(i - 1) % motivosRma.length],
    diagnostico_tecnico: {
      aplica_garantia: aplica,
      evaluador: evaluadores[i % evaluadores.length],
      observaciones: aplica
        ? "Defecto de fabrica verificado en laboratorio tecnico sin dano fisico."
        : "Evidencia de humedad o caida fuera de cobertura de garantia.",
      fecha_diagnostico: new Date(fechaSol.getTime() + 24 * 60 * 60 * 1000)
    },
    resolucion: resolucion,
    estado_rma: estadoRma,
    fecha_solicitud: fechaSol
  };

  if (estadoRma === "CERRADO" || estadoRma === "RECHAZADO") {
    rmaDoc.fecha_cierre = new Date(fechaSol.getTime() + 48 * 60 * 60 * 1000);
  }

  rmaDocs.push(rmaDoc);
}

db.garantias_rma.insertMany(rmaDocs);
print(`✅ garantias_rma: ${rmaDocs.length} documentos insertados.`);

// ============================================================================
// 7. TRASLADOS DE ALMACEN (15 documentos)
// ============================================================================
const estadosTraslado = ["RECIBIDO_COMPLETO", "RECIBIDO_COMPLETO", "EN_TRANSITO", "PROGRAMADO", "RECIBIDO_OBSERVADO"];
const choferes = ["Jorge Salazar", "Camila Paredes", "Luis Huaman", "Roberto Quispe"];
const placas = ["F4T-812", "B9K-405", "A2M-774", "C7P-319"];

const trasladosDocs = [];
for (let i = 1; i <= 15; i++) {
  const destIdx = (i - 1) % comercioIds.length;
  const destCom = comerciosData[destIdx];
  const estTras = estadosTraslado[i % estadosTraslado.length];
  const fechaSal = new Date(Date.now() - (i * 3) * 24 * 60 * 60 * 1000);

  const itemsTras = [];
  const cantItems = (i % 2) + 1;
  for (let k = 0; k < cantItems; k++) {
    const pIdx = (i * 5 + k * 9) % prodIds.length;
    const pObj = productosDocs[pIdx];
    const env = 15 + ((i + k) % 25);
    const itemObj = {
      producto_id: prodIds[pIdx],
      sku: pObj.sku,
      nombre: pObj.nombre,
      cantidad_enviada: NumberInt(env)
    };
    if (estTras === "RECIBIDO_COMPLETO") {
      itemObj.cantidad_recibida = NumberInt(env);
    } else if (estTras === "RECIBIDO_OBSERVADO") {
      itemObj.cantidad_recibida = NumberInt(env - 1);
    }
    itemsTras.push(itemObj);
  }

  const trasDoc = {
    codigo_traslado: `TRAS-2026-${String(i).padStart(4, "0")}`,
    origen: {
      codigo_almacen: "ALM-CENTRAL-LIMA",
      nombre: "Almacen Central MegaShop Tech",
      distrito: "La Victoria"
    },
    destino: {
      codigo_almacen: `TDA-${destCom.direccion.distrito.toUpperCase().replace(/\s+/g, "")}-0${destIdx + 1}`,
      nombre: destCom.nombre,
      distrito: destCom.direccion.distrito,
      comercio_id: comercioIds[destIdx]
    },
    responsable_logistica: choferes[i % choferes.length],
    vehiculo_placa: placas[i % placas.length],
    items: itemsTras,
    estado_traslado: estTras,
    fecha_salida: fechaSal
  };

  if (estTras === "RECIBIDO_COMPLETO" || estTras === "RECIBIDO_OBSERVADO") {
    trasDoc.fecha_recepcion = new Date(fechaSal.getTime() + 3 * 60 * 60 * 1000);
  }

  trasladosDocs.push(trasDoc);
}

db.traslados_almacen.insertMany(trasladosDocs);
print(`✅ traslados_almacen: ${trasladosDocs.length} documentos insertados.`);

const totalGeneral =
  db.comercios.countDocuments() +
  db.proveedores.countDocuments() +
  db.clientes.countDocuments() +
  db.productos.countDocuments() +
  db.pedidos.countDocuments() +
  db.garantias_rma.countDocuments() +
  db.traslados_almacen.countDocuments();

print("\n" + "=".repeat(75));
print(`🎉 POBLADO COMPLETADO: ${totalGeneral} DOCUMENTOS BSON EN 'megashop_db'`);
print("=".repeat(75) + "\n");
