# Grupo 8 – MegaShop Tech: Arquitectura NoSQL para Tienda de Accesorios Tecnológicos

**Repositorio Técnico — Evaluación Parcial (Bloque 1: Semanas 01 a 07)**

| Campo | Detalle |
| :--- | :--- |
| **Grupo** | Grupo 8 |
| **Asignatura** | Bases de Datos no Relacionales |
| **Institución** | Zegel — Escuela de Tecnología (5to Ciclo, Ciclo 2026-II) |
| **Docente Titular** | Ing. Félix Rafael Contreras Martínez |
| **Rubro Adaptado** | Tienda de Accesorios Tecnológicos (Partes de PC, Telefonía y Periféricos) |
| **Motores NoSQL** | **MongoDB 7.0** (Capa Documental BSON) + **Redis Stack 7.2** (Capa en Memoria RAM) |
| **Orquestación** | Docker Compose (`docker-compose.yml`) / Podman + `iniciar.sh` |

---
[Video Exposición](https://drive.google.com/drive/folders/1fwH2fqYjJnjF-O0iQ65_X8gBhhZEVbGy?usp=sharing)
---
## Integrantes – Grupo 8

| N.º | Apellidos y Nombres | Rol |
| :---: | :--- | :--- |
| 1 | Alvarez Franco, Walter | Integrante |
| 2 | Salas Gonzales, Diego | Integrante |
| 3 | Virrueta Diaz, Victor | Integrante |

---

## Clonar el Repositorio

```bash
git clone -b semana-7 https://gitlab.com/YurWii14/megashop-tech-nosql.git
cd megashop-tech-nosql
```

---

## 1. Descripción del Proyecto y Justificación Técnica

### 1.1 ¿Por qué MegaShop Tech necesitaba esta arquitectura?

Al inicio, **MegaShop** operaba controlando su catálogo, clientes y pedidos de forma manual con hojas de cálculo. Conforme creció la demanda de ventas en línea y retiros en tienda, empezaron a surgir los problemas típicos de un esquema rígido o sin control transaccional: registros duplicados de clientes, precios desactualizados entre sucursales y demoras considerables al consultar el estado de un despacho en tiempo real.

Al trasladar el modelo de negocio al rubro de **accesorios tecnológicos** (partes de computadora, telefonía móvil y periféricos), la limitación de las tablas relacionales tradicionales se volvió todavía más evidente. No resulta práctico encerrar en una sola tabla rígida productos con atributos técnicos completamente distintos: un **cargador GaN** requiere especificar potencia en watts y puertos USB-C; un **SSD NVMe** necesita formato M.2, interfaz PCIe y velocidad de lectura en MB/s; unos **audífonos ANC** dependen de la versión de Bluetooth y autonomía de batería; y una **funda** depende del modelo exacto de teléfono. En SQL, esto obligaría a mantener decenas de columnas llenas de valores `NULL` o a multiplicar tablas EAV con cruces costosos en cada lectura.

Por esta razón elegimos una **arquitectura híbrida multimodelo con dos motores NoSQL especializados**:

1. **MongoDB 7.0 (Disco / BSON) para el núcleo documental:** Nos permite almacenar un catálogo polimórfico dentro de la colección `productos` manteniendo reglas de integridad con `$jsonSchema`. Además, embebemos dentro de cada producto su subdocumento `garantia` y dentro de cada pedido su arreglo de `items` y el tracking de `envio`, logrando recuperar una orden completa en una sola lectura de disco sin depender de múltiples `JOIN`. Para entidades maestras reutilizables (`comercios`, `proveedores`, `clientes`) y flujos postventa (`garantias_rma`, `traslados_almacen`), combinamos referencias mediante `$lookup` e índices compuestos diseñados bajo la regla **ESR (Equal, Sort, Range)**.
2. **Redis Stack 7.2 (Memoria RAM) para operaciones efímeras y de alta frecuencia:** Si guardáramos en disco cada cambio de cantidad en el carrito de compras, cada token de sesión activa o cada visita a un producto estrella, saturaríamos innecesariamente el motor documental. Con Redis en memoria RAM resolvemos estas operaciones en menos de un milisegundo: usamos **Strings con `EX` (TTL)** para que las sesiones caduquen automáticamente a los 30 minutos, **Hashes con `HINCRBY`** para actualizar ítems del carrito de forma atómica sin condiciones de carrera, **Sorted Sets (`ZINCRBY` / `ZREVRANGE`)** para el ranking en vivo de los accesorios más vendidos y **Lists (`LPUSH` / `RPOP`)** para las colas FIFO de notificaciones de despacho.

---

## 2. Guía de Ejecución

### 2.1 Credenciales y Herramientas de Conexión

| Servicio | Contenedor | Puertos Host | Credenciales | Conexión GUI / CLI |
| :--- | :--- | :--- | :--- | :--- |
| **MongoDB 7.0** | `mongo-megashop` | `27017` | Usuario: `admin` / Clave: `zegel2026` / DB: `megashop_db` | **MongoDB Compass:** `mongodb://admin:zegel2026@localhost:27017/megashop_db?authSource=admin` |
| **Redis Stack 7.2** | `redis-megashop` | `6379`, `8001` | Password: `redis2026` (dejar Username vacío en GUI) | **RedisInsight Web:** http://localhost:8001 |

### 2.2 Opción A: Guía de ejecución paso a paso (1 comando por bloque)

Ubíquese en la raíz del repositorio y ejecute cada comando en orden:

1. Levantar los contenedores de MongoDB 7.0 y Redis Stack 7.2:
```bash
docker compose up -d
```

2. Verificar que ambos contenedores estén activos:
```bash
docker compose ps
```

3. Crear las 7 colecciones BSON con validación `$jsonSchema` e índices base en MongoDB:
```bash
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin < ./02-mongodb/01_init_schema_validation.js
```

4. Poblar el dataset masivo (308 documentos BSON en total):
```bash
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin < ./02-mongodb/02_poblar_mongodb.js
```

5. Ejecutar las 5 consultas requeridas y la optimización ESR con `.explain("executionStats")`:
```bash
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin < ./02-mongodb/03_consultas_paso4_esr.js
```

6. Ejecutar el laboratorio de Aggregation Pipelines (analítica multietapa):
```bash
docker exec -i mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin < ./02-mongodb/08_laboratorio_aggregation_pipelines.js
```

7. Cargar sesiones con TTL y contadores atómicos en Redis:
```bash
docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning < ./03-redis/01_sesiones_y_tokens.redis
```

8. Cargar carritos de compra (`Hashes` + `HINCRBY` + `EXPIRE`) en Redis:
```bash
docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning < ./03-redis/02_carritos_compra_hashes.redis
```

9. Cargar ranking en vivo de accesorios (`Sorted Sets`) y cola de notificaciones (`Lists`) en Redis:
```bash
docker exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning < ./03-redis/03_ranking_repartidores_sorted_sets.redis
```

> **Nota para Linux con Podman:** El repositorio incluye compatibilidad con `podman` en lugar de `docker` cuando el daemon de Docker no está activo.

### 2.3 Opción B: Ejecución automatizada en un solo paso (`iniciar.sh`)

Si desea levantar la infraestructura, esperar a que los servicios respondan y ejecutar toda la carga inicial de MongoDB y Redis automáticamente en un solo comando:

```bash
bash iniciar.sh
```

---

## 3. Diagramas de Arquitectura y Modelo de Datos (Interactivos en Mermaid)

### 3.1 Arquitectura Híbrida Multimodelo

```mermaid
flowchart LR
    APP["Aplicación Web / Mobile / CLI<br/>MegaShop Tech"] -->|"Lecturas y escrituras < 1 ms (RAM)"| REDIS[("Redis Stack 7.2<br/>Puertos 6379 / 8001")]
    APP -->|"Catálogo, Pedidos y Analítica (Disco)"| MONGO[("MongoDB 7.0<br/>Puerto 27017")]

    subgraph RAM["Capa en Memoria RAM - Redis 7.2"]
        R1["Strings + TTL (sesion:usr_1001)"]
        R2["Hashes + HINCRBY (cart:usr_1001)"]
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

### 3.3 Flujo de Estructuras Nativas en Redis 7.2

```mermaid
flowchart TD
    APP["Capa en Memoria RAM - MegaShop Tech"] --> S["String + EX 1800s<br/>sesion:usr_1001 y views:prod:PC-SSD-001"]
    APP --> H["Hash + HINCRBY + EXPIRE<br/>cart:usr_1001 (audifonos, cargador GaN, SSD)"]
    APP --> Z["Sorted Set + ZINCRBY<br/>ranking:top_accesorios (Top 5 en vivo)"]
    APP --> L["List FIFO + LPUSH / RPOP<br/>notificaciones:usr_1001 (alertas de courier)"]
```

---

## 4. Modelado BSON y Dataset Poblado (308 Documentos)

El script `02-mongodb/02_poblar_mongodb.js` inserta **308 documentos BSON** validados por `$jsonSchema`:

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

## 5. Consultas en Redis 7.2 (Capa en Memoria RAM)

#### Consulta Redis 1: Gestión de sesiones con TTL y contadores atómicos (`Strings`)
* **Caso de uso:** Mantener activa la sesión de los clientes autenticados (`sesion:usr_1001`) con expiración automática a los 30 minutos (`1800s`) para liberar memoria sin tareas de limpieza manuales, además de contabilizar en tiempo real las visitas al SSD NVMe `PC-SSD-001`.
* **Comando ejecutado:**
```redis
SET sesion:usr_1001 "TOKEN_XYZ" EX 1800
GET sesion:usr_1001
TTL sesion:usr_1001
SET views:prod:PC-SSD-001 100
INCR views:prod:PC-SSD-001
INCRBY views:prod:PC-SSD-001 5
GET views:prod:PC-SSD-001
```
* **Resultado (Captura):**
![Resultado Redis 1 - Sesiones y TTL](docs/img/redis_consulta_1_sesiones_ttl.png)

---

#### Consulta Redis 2: Carrito de compras en memoria (`Hashes + HINCRBY + EXPIRE`)
* **Caso de uso:** Permitir que los usuarios agreguen, incrementen o eliminen accesorios de su carrito (`cart:usr_1001`) en sub-milisegundos sin generar escrituras en disco sobre MongoDB, expirando automáticamente carritos abandonados tras 30 minutos.
* **Comando ejecutado:**
```redis
HSET cart:usr_1001 "prod_audifonos" 2 "prod_cargador_gan_65w" 1 "prod_ssd_nvme_1tb" 1
EXPIRE cart:usr_1001 1800
HINCRBY cart:usr_1001 "prod_audifonos" 1
HGETALL cart:usr_1001
HDEL cart:usr_1001 "prod_ssd_nvme_1tb"
```
* **Resultado (Captura):**
![Resultado Redis 2 - Carrito con Hashes](docs/img/redis_consulta_2_carrito_hashes.png)

---

#### Consulta Redis 3: Ranking en vivo de accesorios y cola de despacho (`Sorted Sets + Lists`)
* **Caso de uso:** Mostrar en la portada de MegaShop Tech el Top 5 de accesorios tecnológicos más vendidos actualizado en vivo con cada compra (`ZINCRBY`) y encolar alertas de despacho de courier en orden FIFO (`LPUSH` / `RPOP`).
* **Comando ejecutado:**
```redis
ZADD ranking:top_accesorios 150 "audifonos_bluetooth" 210 "cargador_gan_65w" 185 "ssd_nvme_1tb"
ZINCRBY ranking:top_accesorios 25 "audifonos_bluetooth"
ZREVRANGE ranking:top_accesorios 0 4 WITHSCORES
LPUSH notificaciones:usr_1001 "Tu courier UrbanExpress guia TRACK-9921 esta en camino"
RPOP notificaciones:usr_1001
```
* **Resultado (Captura):**
![Resultado Redis 3 - Ranking Sorted Sets y Cola FIFO](docs/img/redis_consulta_3_ranking_zset.png)

---

## 6. Consultas en MongoDB 7.0 y Optimización ESR (Paso 4)

Todas las consultas se encuentran automatizadas en [03_consultas_paso4_esr.js](02-mongodb/03_consultas_paso4_esr.js):

#### Consulta MongoDB 1: Filtro avanzado de catálogo por categoría o marca y rango de precios
* **Caso de uso:** Un comprador busca accesorios de `Partes de PC` o `Perifericos` (o productos de marcas específicas como `Logitech` o `Anker`) dentro de un rango de presupuesto de S/ 100 a S/ 400 con stock disponible, ordenados del más económico al más costoso.
* **Comando ejecutado:**
```javascript
db.productos.find({
  $or: [
    { categoria_producto: { $in: ["Partes de PC", "Perifericos"] } },
    { "especificaciones.marca": { $in: ["Logitech", "Anker"] } }
  ],
  precio: { $gte: 100, $lte: 400 },
  stock: { $gt: 0 }
}, {
  _id: 0, sku: 1, nombre: 1, categoria_producto: 1,
  "especificaciones.marca": 1, precio: 1, stock: 1
}).sort({ precio: 1 }).limit(5);
```
* **Resultado (Captura):**
![Resultado MongoDB 1 - Filtro de catálogo](docs/img/mongo_consulta_1_filtro_catalogo.png)

---

#### Consulta MongoDB 2: Búsqueda de pedidos recientes por rango de fechas
* **Caso de uso:** El área de soporte y logística necesita revisar las órdenes emitidas en los últimos 30 días (86 pedidos en el rango evaluado) para validar estados de entrega, verificar el courier asignado o atender solicitudes de garantía.
* **Comando ejecutado:**
```javascript
const hace30Dias = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
db.pedidos.find(
  { fecha_creacion: { $gte: hace30Dias, $lte: new Date() } },
  { _id: 0, numero_orden: 1, cliente_id: 1, estado: 1, total: 1, "envio.courier": 1, fecha_creacion: 1 }
).sort({ fecha_creacion: -1 }).limit(4);
```
* **Resultado (Captura):**
![Resultado MongoDB 2 - Rango de fechas](docs/img/mongo_consulta_2_rango_fechas.png)

---

#### Consulta MongoDB 3: Actualización atómica de stock (`$inc`) y estado de pedido (`$set`)
* **Caso de uso:** Cuando ingresa reposición de inventario al almacén (+5 unidades del SSD NVMe `PC-SSD-001`) o el courier confirma la entrega de un pedido (`ORD-2026-0002`), la plataforma actualiza ambos documentos de forma atómica evitando sobrescribir compras simultáneas.
* **Comando ejecutado:**
```javascript
db.productos.updateOne({ sku: "PC-SSD-001" }, { $inc: { stock: NumberInt(5) } });
db.pedidos.updateOne(
  { numero_orden: "ORD-2026-0002" },
  { $set: { estado: "ENTREGADO", fecha_entrega: new Date() } }
);
```
* **Resultado (Captura):**
![Resultado MongoDB 3 - Actualización atómica](docs/img/mongo_consulta_3_actualizacion_atomica.png)

---

#### Consulta MongoDB 4: Eliminación segura de pedido anulado (`deleteOne`)
* **Caso de uso:** Ante la cancelación definitiva de una orden de prueba o anulación previa al despacho (`ORD-2026-9999`), el sistema exige validar tanto el número de orden como el estado `CANCELADO` antes de ejecutar la eliminación.
* **Comando ejecutado:**
```javascript
db.pedidos.deleteOne({ numero_orden: "ORD-2026-9999", estado: "CANCELADO" });
```
* **Resultado (Captura):**
![Resultado MongoDB 4 - Eliminación segura](docs/img/mongo_consulta_4_eliminacion_segura.png)

---

#### Consulta MongoDB 5: Pipeline de agregación multietapa (`$match` ➔ `$unwind` ➔ `$lookup` ➔ `$group`)
* **Caso de uso:** El equipo comercial requiere obtener el ranking de los 5 clientes con mayor facturación en pedidos `ENTREGADO` durante el último mes, desagregando sus ítems comprados y cruzando la información con la colección `clientes` para campañas de fidelización.
* **Comando ejecutado:**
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
  { $project: { _id: 0, cliente_id: "$_id.cliente_id", cliente: "$_id.nombre", nivel: "$_id.nivel", unidades_compradas: 1, ventas_totales: { $round: ["$ventas_totales", 2] } } },
  { $sort: { ventas_totales: -1 } },
  { $limit: 5 }
]);
```
* **Resultado (Captura):**
![Resultado MongoDB 5 - Agregación de clientes](docs/img/mongo_consulta_5_agregacion_clientes.png)

---

#### Consulta MongoDB 6: Optimización ESR (*Equal, Sort, Range*) con `.explain("executionStats")`
* **Caso de uso:** El panel operativo consulta con frecuencia los pedidos despachados por `UrbanExpress` cuyo monto sea igual o superior a S/ 300, ordenados del más reciente al más antiguo. Sin índice compuesto, MongoDB realiza un barrido completo (`COLLSCAN`) y un ordenamiento en RAM (`SORT`); aplicando la regla **ESR** (`{ "envio.courier": 1, fecha_creacion: -1, total: 1 }`) se elimina la etapa `SORT` y se leen únicamente los 11 documentos coincidentes.
* **Comando ejecutado:**
```javascript
db.pedidos.createIndex(
  { "envio.courier": 1, fecha_creacion: -1, total: 1 },
  { name: "idx_esr_courier_fecha_total" }
);

db.pedidos.find({ "envio.courier": "UrbanExpress", total: { $gte: 300 } })
  .sort({ fecha_creacion: -1 })
  .explain("executionStats");
```
* **Resultado (Captura):**
![Resultado MongoDB 6 - Optimización ESR](docs/img/mongo_consulta_6_optimizacion_esr.png)

| Métrica `.explain("executionStats")` | Antes del Índice ESR | Después del Índice ESR |
| :--- | :--- | :--- |
| **Stage Raíz / Entrada** | `SORT` ➔ `COLLSCAN` | `FETCH` ➔ `IXSCAN` (`idx_esr_courier_fecha_total`) |
| **Ordenamiento en RAM** | Sí (etapa `SORT` bloqueante) | **No** (el índice entrega los datos ya ordenados por `fecha_creacion: -1`) |
| **Documentos Examinados (`totalDocsExamined`)** | `120` (100% de la colección) | **`11`** (exactamente los devueltos) |
| **Documentos Devueltos (`nReturned`)** | `11` | `11` |

---

## 7. Tabla Comparativa: SQL (Relacional) vs NoSQL (MongoDB & Redis)

| Criterio | Bases de Datos SQL (PostgreSQL / MySQL) | NoSQL Documental (MongoDB 7.0) | NoSQL Clave-Valor (Redis 7.2) | Aplicación en MegaShop Tech |
| :--- | :--- | :--- | :--- | :--- |
| **Modelo de Datos** | Tablas rígidas con filas y columnas normalizadas (1FN–3FN). | Documentos **BSON** flexibles (JSON binario) con subdocumentos y arrays. | Estructuras en memoria RAM (`String`, `Hash`, `List`, `Sorted Set`). | `productos` almacena especificaciones polimórficas (RAM vs SSD vs Cargador GaN) sin columnas nulas. |
| **Esquema** | Estático (`DDL`: `ALTER TABLE` costoso en producción). | Dinámico con validación opcional **`$jsonSchema`**. | Sin esquema (*Schemaless*), orientado a prefijos de clave (`cart:*`, `sesion:*`). | `01_init_schema_validation.js` valida campos críticos permitiendo atributos técnicos variables. |
| **Relaciones y Cruces** | Claves foráneas + `JOIN` obligatorios en múltiples tablas. | **Embebido** (1 lectura I/O) + Referencias con **`$lookup`**. | Desnormalización pura o identificadores simples por clave. | `garantia` y `envio` embebidos para lectura rápida; `proveedores` y `clientes` cruzados con `$lookup`. |
| **Escalabilidad** | Vertical (*Scale-Up*: más CPU/RAM en un servidor). | Horizontal nativa (*Sharding* + *Replica Sets*). | Horizontal (*Redis Cluster* / particionamiento por hash slots). | Preparado para millones de pedidos y miles de carritos concurrentes. |
| **Latencia y Almacenamiento** | Disco + buffer pool (milisegundos). | Disco (WiredTiger) + caché + índices **B-Tree** ($O(\log N)$). | **Memoria RAM pura** ($O(1)$ en Hash/String, $O(\log N)$ en ZSET; sub-milisegundo). | Redis responde carritos, sesiones TTL y rankings en < 1 ms; MongoDB persiste el catálogo y órdenes. |
| **Consistencia y Atomicidad** | **ACID** estricto en transacciones multitabla. | Atomicidad a nivel de documento (`$inc`, `$set`, `$push`) + transacciones multi-documento. | Operaciones atómicas monotarea (`HINCRBY`, `ZINCRBY`, `INCR`). | Descuento de stock con `$inc` en MongoDB e incremento de carrito con `HINCRBY` en Redis sin *race conditions*. |
| **Caducidad de Datos** | Requiere jobs/cron manuales (`DELETE WHERE ...`). | Índices TTL automáticos en colecciones de fecha. | **`EX` / `EXPIRE` nativo** en cada clave o estructura. | Sesiones (`sesion:usr_1001`) y carritos (`cart:usr_1001`) expiran automáticamente a los 30 minutos (`1800s`). |

---

## 8. Estructura del Repositorio

```text
megashop-tech-nosql/
├── docker-compose.yml                              # Orquestación limpia: MongoDB 7.0 + Redis Stack 7.2
├── iniciar.sh                                      # Script único para levantar, poblar y verificar todo
├── README.md                                       # Documentación técnica del Grupo 8
├── docs/
│   └── img/                                        # Capturas de ejecución real de consultas MongoDB y Redis
│       ├── mongo_consulta_1_filtro_catalogo.png
│       ├── mongo_consulta_2_rango_fechas.png
│       ├── mongo_consulta_3_actualizacion_atomica.png
│       ├── mongo_consulta_4_eliminacion_segura.png
│       ├── mongo_consulta_5_agregacion_clientes.png
│       ├── mongo_consulta_6_optimizacion_esr.png
│       ├── redis_consulta_1_sesiones_ttl.png
│       ├── redis_consulta_2_carrito_hashes.png
│       └── redis_consulta_3_ranking_zset.png
├── 02-mongodb/
│   ├── 01_init_schema_validation.js                # 7 colecciones con $jsonSchema e índices base
│   ├── 02_poblar_mongodb.js                        # Poblado masivo (308 documentos BSON)
│   ├── 03_consultas_paso4_esr.js                   # 5 consultas requeridas + optimización ESR
│   └── 08_laboratorio_aggregation_pipelines.js     # Pipelines analíticos multietapa ($lookup, $group)
└── 03-redis/
    ├── 01_sesiones_y_tokens.redis                  # Strings con TTL (1800s) y contadores atómicos
    ├── 02_carritos_compra_hashes.redis             # Hashes (carritos tech) + HINCRBY + EXPIRE
    └── 03_ranking_repartidores_sorted_sets.redis   # Sorted Sets (ranking:top_accesorios) + Lists FIFO
```
