<div align="center">

# 🛒 MegaShop Tech — Plataforma NoSQL Multimodelo para Tienda de Accesorios Tecnológicos

**Repositorio Técnico — Evaluación Parcial (Bloque 1: Semanas 01 a 07)**

| Campo | Detalle |
| :--- | :--- |
| **Asignatura** | Bases de Datos no Relacionales |
| **Institución** | Zegel — Escuela de Tecnología (5to Ciclo, Ciclo 2026-II) |
| **Docente Titular** | Ing. Félix Rafael Contreras Martínez |
| **Rubro Adaptado** | Tienda de Accesorios Tecnológicos (Partes de PC, Telefonía y Periféricos) |
| **Motores NoSQL** | **MongoDB 7.0** (Capa Documental BSON) + **Redis 7.2 Stack** (Capa en Memoria RAM) |
| **Orquestación** | Docker Compose (`docker-compose.yml`) / Podman |

</div>

---

## 📋 1. Descripción del Proyecto

**MegaShop Tech** adapta el proyecto multimodelo MegaShop al comercio electrónico y logística omnicanal de **accesorios tecnológicos** (partes de computadora como SSD NVMe, memorias RAM y fuentes de poder; accesorios móviles como cargadores GaN, hubs USB-C, power banks y audífonos ANC; y periféricos gaming/oficina).

La arquitectura combina dos motores NoSQL complementarios:
- **MongoDB 7.0 (Disco / BSON):** Almacena el catálogo polimórfico, tiendas, proveedores/marcas, clientes, pedidos con tracking de envío, reclamos de garantía (`garantias_rma`) y movimientos de inventario (`traslados_almacen`), aplicando validación `$jsonSchema`, modelo híbrido (embebido + referenciado) e índices compuestos con regla **ESR (Equal, Sort, Range)**.
- **Redis 7.2 (Memoria RAM):** Gestiona operaciones de latencia sub-milisegundo: sesiones con expiración automática (**Strings + TTL**), carritos de compra mutables (**Hashes + `HINCRBY`**), rankings de productos más vendidos en vivo (**Sorted Sets + `ZINCRBY`**) y colas de despacho (**Lists**).

---

## 🚀 2. Guía de Ejecución con `docker-compose up -d`

### 2.1 Levantar la Infraestructura

Ubíquese en la raíz del repositorio y levante los servicios del Bloque 1 (MongoDB y Redis):

```bash
# Levantar los contenedores de MongoDB y Redis en segundo plano
docker compose up -d mongo-megashop redis-megashop

# (Sintaxis clásica equivalente)
docker-compose up -d mongo-megashop redis-megashop

# Verificar que ambos contenedores estén activos y saludables
docker compose ps
```

> **Nota para sistemas con Podman (ej. Fedora/Nobara Linux sin Docker Engine):**
> Los contenedores utilizan las imágenes oficiales `docker.io/library/mongo:7.0` y `docker.io/redis/redis-stack:7.2.0-v9` sobre la red `megashop-net` con los volúmenes `mongo_data` y `redis_data`. Donde se indica `docker exec`, puede ejecutarse de forma equivalente con `podman exec`.

### 2.2 Credenciales y Herramientas de Conexión

| Servicio | Contenedor | Puertos Host | Credenciales | Conexión GUI / CLI |
| :--- | :--- | :--- | :--- | :--- |
| **MongoDB 7.0** | `mongo-megashop` | `27017` | Usuario: `admin` / Clave: `zegel2026` / DB: `megashop_db` | **MongoDB Compass:** `mongodb://admin:zegel2026@localhost:27017/megashop_db?authSource=admin` |
| **Redis 7.2 Stack** | `redis-megashop` | `6379`, `8001` | Password: `redis2026` (dejar Username vacío en GUI) | **RedisInsight Web:** http://localhost:8001 |

### 2.3 Inicializar, Poblar y Probar los Scripts (Paso a Paso)

#### A. Capa Documental MongoDB 7.0 (308 documentos BSON)
```bash
# 1. Crear las 7 colecciones con validación $jsonSchema e índices base
docker exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/01_init_schema_validation.js

# 2. Poblar el dataset masivo (>= 200 registros: 308 documentos BSON en total)
docker exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/02_poblar_mongodb.js

# 3. Ejecutar las 5 consultas requeridas + optimización ESR (.explain('executionStats'))
docker exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/03_consultas_paso4_esr.js

# 4. Ejecutar laboratorio completo de Aggregation Pipelines (opcional / Semana 06)
docker exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/08_laboratorio_aggregation_pipelines.js
```

#### B. Capa en Memoria RAM Redis 7.2
```bash
# 1. Strings con TTL (sesiones de 30 min y contadores atómicos)
docker exec -i redis-megashop sh -c "redis-cli -a redis2026 < /scripts/redis/01_sesiones_y_tokens.redis"

# 2. Hashes (carritos de compra con HINCRBY y TTL)
docker exec -i redis-megashop sh -c "redis-cli -a redis2026 < /scripts/redis/02_carritos_compra_hashes.redis"

# 3. Sorted Sets (ranking Top Accesorios Más Vendidos y colas FIFO)
docker exec -i redis-megashop sh -c "redis-cli -a redis2026 < /scripts/redis/03_ranking_repartidores_sorted_sets.redis"
```

---

## 🧩 3. Diagramas de Arquitectura y Modelo de Datos

### 3.1 Arquitectura Híbrida Multimodelo

```mermaid
flowchart LR
    CLI["Clientes Web / Mobile / GUI"] -->|"Consultas Sub-ms (RAM)"| REDIS["Redis 7.2 Stack (6379 / 8001)"]
    CLI -->|"Consultas Analíticas y CRUD (Disco)"| MONGO["MongoDB 7.0 (27017)"]

    subgraph RAM["Capa en Memoria RAM - Redis"]
        R1["Strings + TTL (sesion:usr_1001)"]
        R2["Hashes (cart:usr_1001)"]
        R3["Sorted Sets (ranking:top_accesorios)"]
        R4["Lists FIFO (notificaciones:usr_1001)"]
    end

    subgraph BSON["Capa Documental BSON - MongoDB (megashop_db)"]
        M1["comercios (6)"]
        M2["proveedores (12)"]
        M3["clientes (40)"]
        M4["productos (100) + garantia embebida"]
        M5["pedidos (120) + items y envio embebidos"]
        M6["garantias_rma (15)"]
        M7["traslados_almacen (15)"]
    end

    REDIS --- RAM
    MONGO --- BSON
```

### 3.2 Modelo de Datos BSON en MongoDB (`megashop_db`)

El diseño combina **referencias** (para entidades maestras reutilizables mediante `$lookup`) y **subdocumentos embebidos** (para datos ligados al ciclo de vida del documento padre y lecturas en una sola operación I/O):

```mermaid
erDiagram
    COMERCIOS ||--o{ PRODUCTOS : "vende"
    PROVEEDORES ||--o{ PRODUCTOS : "suministra"
    COMERCIOS ||--o{ PEDIDOS : "despacha"
    CLIENTES ||--o{ PEDIDOS : "realiza"
    PEDIDOS ||--o{ GARANTIAS_RMA : "origina"
    PRODUCTOS ||--o{ GARANTIAS_RMA : "evalua"
    PROVEEDORES ||--o{ GARANTIAS_RMA : "respalda"
    COMERCIOS ||--o{ TRASLADOS_ALMACEN : "recibe"
    PRODUCTOS ||--o{ TRASLADOS_ALMACEN : "moviliza"

    COMERCIOS {
        objectId _id
        string nombre
        string categoria
        string ruc
        object direccion
        bool activo
    }

    PROVEEDORES {
        objectId _id
        string codigo_proveedor
        string nombre
        string marca
        string ruc
        string pais_origen
        object contacto
        int garantia_proveedor_meses
    }

    CLIENTES {
        objectId _id
        string cliente_id
        string nombre_completo
        string dni
        string email
        object direccion
        string nivel_fidelidad
        int puntos_acumulados
    }

    PRODUCTOS {
        objectId _id
        objectId comercio_id
        objectId proveedor_id
        string sku
        string nombre
        string categoria_producto
        double precio
        int stock
        object especificaciones_polimorficas
        object garantia_embebida
    }

    PEDIDOS {
        objectId _id
        string numero_orden
        string cliente_id
        objectId comercio_id
        object ubicacion
        array items_embebidos
        double total
        string estado
        date fecha_creacion
        object envio_embebido
    }

    GARANTIAS_RMA {
        objectId _id
        string codigo_rma
        objectId pedido_id
        objectId producto_id
        objectId proveedor_id
        string cliente_id
        string motivo_falla
        object diagnostico_tecnico
        string resolucion
        string estado_rma
    }

    TRASLADOS_ALMACEN {
        objectId _id
        string codigo_traslado
        object origen
        object destino
        array items_traslado
        string estado_traslado
        date fecha_salida
    }
```

### 3.3 Estructuras Nativas en Redis 7.2

```mermaid
flowchart TD
    APP["MegaShop Tech RAM Layer"] --> S["String + TTL: sesion:usr_1001 = 'TOKEN_XYZ' (EX 1800s)"]
    APP --> H["Hash: cart:usr_1001 -> prod_audifonos: 3, prod_cargador_gan_65w: 1 (HINCRBY / TTL 1800s)"]
    APP --> Z["Sorted Set: ranking:top_accesorios -> cargador_gan_65w: 210, ssd_nvme_1tb: 185, audifonos_bluetooth: 175"]
    APP --> L["List FIFO: notificaciones:usr_1001 -> LPUSH / RPOP alertas de despacho"]
```

---

## 📦 4. Modelado BSON y Dataset Poblado (Paso 1 y Paso 2)

El script `02_poblar_mongodb.js` inserta **308 documentos BSON** validados por `$jsonSchema`:

| Colección | Registros | Estrategia de Modelado | Descripción |
| :--- | :---: | :--- | :--- |
| `productos` | **100** | Referencia + **Embebido** | Catálogo polimórfico (Partes de PC, Almacenamiento, Telefonía, Energía, Periféricos) con `proveedor_id` y subdocumento **`garantia`**. |
| `pedidos` | **120** | Referencia + **Embebido** | Órdenes de compra con array embebido **`items`** y subdocumento embebido **`envio`** (`courier`, `numero_guia`, `historial_estados`). |
| `clientes` | **40** | Colección Independiente | Clientes (`CLI-9901` al `CLI-9940`) con dirección, preferencias tech y nivel de fidelidad. |
| `proveedores` | **12** | Colección Independiente | Marcas (`PROV_001` a `PROV_012`: Anker, Baseus, Logitech, Kingston, Corsair, ASUS, UGREEN, Redragon, HyperX, WD, Crucial, TP-Link). |
| `garantias_rma` | **15** | Colección Independiente | Solicitudes RMA con número de serie, `diagnostico_tecnico`, resolución y estado. |
| `traslados_almacen` | **15** | Colección Independiente | Movimientos de stock desde `ALM-CENTRAL-LIMA` hacia tiendas físicas por distrito. |
| `comercios` | **6** | Colección Independiente | Tiendas tecnológicas en Miraflores, San Isidro, Surco, La Molina y San Miguel. |

### Ejemplo de Documento BSON Híbrido (`productos` con `garantia` embebida)

```json
{
  "sku": "PC-SSD-001",
  "nombre": "SSD NVMe Kingston KC3000 1TB PCIe 4.0",
  "categoria_producto": "Almacenamiento",
  "precio": 349.90,
  "stock": 35,
  "especificaciones": {
    "formato": "M.2 2280",
    "interfaz": "PCIe 4.0 NVMe",
    "capacidad_gb": 1000,
    "lectura_mb_s": 7000
  },
  "garantia": {
    "tiempo_meses": 36,
    "tipo": "Garantía Oficial de Fábrica",
    "cobertura": ["Fallas eléctricas", "Defecto de fábrica", "Sectores defectuosos"],
    "exclusiones": ["Daño físico en pines", "Daño por agua"]
  }
}
```

---

## ⚡ 5. Capa en Memoria RAM con Redis 7.2 (Paso 3)

Comandos implementados y verificados en `03-redis/`:

```text
# 1. Strings con TTL (30 minutos = 1800 segundos)
SET sesion:usr_1001 "TOKEN_XYZ" EX 1800
GET sesion:usr_1001
TTL sesion:usr_1001

# 2. Hashes (Carritos de Compra + incremento atómico)
HSET cart:usr_1001 "prod_audifonos" 2 "prod_cargador_gan_65w" 1 "prod_ssd_nvme_1tb" 1
EXPIRE cart:usr_1001 1800
HINCRBY cart:usr_1001 "prod_audifonos" 1
HGETALL cart:usr_1001

# 3. Sorted Sets (Ranking en Vivo: Top Accesorios Más Vendidos)
ZADD ranking:top_accesorios 150 "audifonos_bluetooth" 210 "cargador_gan_65w" 185 "ssd_nvme_1tb"
ZINCRBY ranking:top_accesorios 25 "audifonos_bluetooth"
ZREVRANGE ranking:top_accesorios 0 4 WITHSCORES
```

---

## 🔍 6. Consultas MongoDB y Optimización ESR (Paso 4)

Todas las consultas se encuentran listas para ejecutar en `02-mongodb/03_consultas_paso4_esr.js`:

1. **Filtro Avanzado (categoría o marca):**
   ```javascript
   db.productos.find({
     $or: [
       { categoria_producto: { $in: ["Partes de PC", "Perifericos"] } },
       { "especificaciones.marca": { $in: ["Logitech", "Anker"] } }
     ],
     precio: { $gte: 100, $lte: 400 },
     stock: { $gt: 0 }
   }).sort({ precio: 1 });
   ```
2. **Filtro por Rango de Fechas (último mes — 86 pedidos encontrados):**
   ```javascript
   const hace30Dias = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
   db.pedidos.find({ fecha_creacion: { $gte: hace30Dias, $lte: new Date() } }).sort({ fecha_creacion: -1 });
   ```
3. **Actualización Atómica (`$inc` y `$set`):**
   ```javascript
   db.productos.updateOne({ sku: "PC-SSD-001" }, { $inc: { stock: NumberInt(5) } });
   db.pedidos.updateOne({ numero_orden: "ORD-2026-0002" }, { $set: { estado: "ENTREGADO", fecha_entrega: new Date() } });
   ```
4. **Eliminación Segura (`deleteOne`):**
   ```javascript
   db.pedidos.deleteOne({ numero_orden: "ORD-2026-9999", estado: "CANCELADO" });
   ```
5. **Pipeline de Agregación Multietapa (`$match` ➔ `$unwind` ➔ `$lookup` ➔ `$group`):**
   ```javascript
   db.pedidos.aggregate([
     { $match: { estado: "ENTREGADO", fecha_creacion: { $gte: hace30Dias } } },
     { $unwind: "$items" },
     { $lookup: { from: "clientes", localField: "cliente_id", foreignField: "cliente_id", as: "cliente_info" } },
     { $unwind: "$cliente_info" },
     { $group: {
         _id: { cliente_id: "$cliente_id", nombre: "$cliente_info.nombre_completo", nivel: "$cliente_info.nivel_fidelidad" },
         unidades_compradas: { $sum: "$items.cantidad" },
         ventas_totales: { $sum: "$items.subtotal" }
     }},
     { $sort: { ventas_totales: -1 } }
   ]);
   ```
6. **Optimización ESR (*Equal, Sort, Range*) con `.explain('executionStats')`:**
   - Consulta evaluada:
     ```javascript
     db.pedidos.find({ "envio.courier": "UrbanExpress", total: { $gte: 300 } })
       .sort({ fecha_creacion: -1 })
       .explain("executionStats");
     ```
   - Índice compuesto ESR creado:
     ```javascript
     db.pedidos.createIndex(
       { "envio.courier": 1, fecha_creacion: -1, total: 1 },
       { name: "idx_esr_courier_fecha_total" }
     );
     ```
   - **Comparativa real verificada:**

| Métrica `.explain('executionStats')` | Antes del Índice ESR | Después del Índice ESR |
| :--- | :--- | :--- |
| **Stage Raíz / Entrada** | `SORT` ➔ `COLLSCAN` | `FETCH` ➔ `IXSCAN` (`idx_esr_courier_fecha_total`) |
| **Ordenamiento en RAM** | Sí (etapa `SORT` bloqueante) | **No** (el índice ya entrega ordenado por `fecha_creacion: -1`) |
| **Documentos Examinados (`totalDocsExamined`)** | `120` (100% de la colección) | **`11`** (exactamente los devueltos) |
| **Documentos Devueltos (`nReturned`)** | `11` | `11` |

---

## ⚖️ 7. Tabla Comparativa: SQL (Relacional) vs NoSQL (MongoDB & Redis)

| Criterio | Bases de Datos SQL (PostgreSQL / MySQL) | NoSQL Documental (MongoDB 7.0) | NoSQL Clave-Valor (Redis 7.2) | Aplicación en MegaShop Tech |
| :--- | :--- | :--- | :--- | :--- |
| **Modelo de Datos** | Tablas rígidas con filas y columnas normalizadas (1FN–3FN). | Documentos **BSON** flexibles (JSON binario) con subdocumentos y arrays. | Estructuras en memoria RAM (`String`, `Hash`, `List`, `Sorted Set`). | `productos` almacena especificaciones polimórficas (RAM vs SSD vs Cargador GaN) sin columnas nulas. |
| **Esquema** | Estático (`DDL`: `ALTER TABLE` costoso en producción). | Dinámico con validación opcional **`$jsonSchema`**. | Sin esquema (*Schemaless*), orientado a prefijos de clave (`cart:*`, `sesion:*`). | `01_init_schema_validation.js` valida campos críticos permitiendo atributos técnicos variables. |
| **Relaciones y Cruces** | Claves foráneas + `JOIN` obligatorios en múltiples tablas. | **Embebido** (1 lectura I/O) + Referencias con **`$lookup`**. | Desnormalización pura o identificadores simples por clave. | `garantia` y `envio` embebidos para lectura rápida; `proveedores` y `clientes` cruzados con `$lookup`. |
| **Escalabilidad** | Vertical (*Scale-Up*: más CPU/RAM en un servidor). | Horizontal nativa (*Sharding* + *Replica Sets*). | Horizontal (*Redis Cluster* / particionamiento por hash slots). | Preparado para millones de pedidos (`04_benchmark_1m_pedidos.js`) y miles de carritos concurrentes. |
| **Latencia y Almacenamiento** | Disco + buffer pool (milisegundos). | Disco (WiredTiger) + caché + índices **B-Tree** ($O(\log N)$). | **Memoria RAM pura** ($O(1)$ en Hash/String, $O(\log N)$ en ZSET; sub-milisegundo). | Redis responde carritos, sesiones TTL y rankings en < 1 ms; MongoDB persiste el catálogo y órdenes. |
| **Consistencia y Atomicidad** | **ACID** estricto en transacciones multitabla. | Atomicidad a nivel de documento (`$inc`, `$set`, `$push`) + transacciones multi-documento. | Operaciones atómicas monotarea (`HINCRBY`, `ZINCRBY`, `INCR`). | Descuento de stock con `$inc` en MongoDB e incremento de carrito con `HINCRBY` en Redis sin *race conditions*. |
| **Caducidad de Datos** | Requiere jobs/cron manuales (`DELETE WHERE ...`). | Índices TTL automáticos en colecciones de fecha. | **`EX` / `EXPIRE` nativo** en cada clave o estructura. | Sesiones (`sesion:usr_1001`) y carritos (`cart:usr_1001`) expiran automáticamente a los 30 minutos (`1800s`). |

---

## 📁 8. Estructura del Repositorio (Hasta Semana 07)

```text
bases-de-datos-no-relacionales/
├── 02-mongodb/
│   ├── 01_init_schema_validation.js          # 7 colecciones con $jsonSchema e índices
│   ├── 02_poblar_mongodb.js                  # Script de poblado masivo (308 documentos BSON)
│   ├── 02_seed_catalogo_pedidos.js           # Semilla compacta inicial
│   ├── 03_consultas_paso4_esr.js             # Las 5 consultas + optimización ESR (.explain)
│   ├── 03_consultas_crud_avanzadas.js        # Laboratorio CRUD extendido
│   ├── 04_benchmark_1m_pedidos.js            # Generador de hasta 1,000,000 pedidos tech
│   ├── 05_test_benchmark_collscan_vs_ixscan.js # Demostración COLLSCAN vs IXSCAN y ESR en 1M docs
│   ├── 06_backup_automatico_megashop.sh/.ps1 # Respaldo lógico con mongodump --gzip
│   ├── 07_restaurar_backup_megashop.sh/.ps1  # Restauración con mongorestore --drop
│   ├── 08_laboratorio_aggregation_pipelines.js # 7 pipelines multietapa ($lookup, $group, Big Data)
│   └── backups/                              # Directorio de archivos .gz
│
├── 03-redis/
│   ├── 01_sesiones_y_tokens.redis            # Strings con TTL (1800s) y contadores atómicos
│   ├── 02_carritos_compra_hashes.redis       # Hashes (carritos tech) + HINCRBY + EXPIRE
│   ├── 03_ranking_repartidores_sorted_sets.redis # Sorted Set (ranking:top_accesorios) + Lists FIFO
│   └── 04_cache_aside_y_persistencia.redis   # (Reservado para Semana 08)
│
├── 04-cassandra/                             # (Reservado Bloque 2 - Semanas 12-13)
├── 05-neo4j/                                 # (Reservado Bloque 2 - Semanas 14-15)
├── docker-compose.yml                        # Orquestación de contenedores
└── README.md                                 # Documentación técnica completa del proyecto
```
