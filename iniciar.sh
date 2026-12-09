#!/usr/bin/env bash
set -euo pipefail

# Detectar motor de contenedores disponible (Docker o Podman)
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  CTR="docker"
elif command -v podman >/dev/null 2>&1; then
  CTR="podman"
else
  echo "Error: No se encontró Docker ni Podman en ejecución."
  exit 1
fi

echo "============================================================================"
echo " Grupo 8 - MegaShop Tech: Despliegue y Carga Inicial (MongoDB + Redis)"
echo " Motor detectado: ${CTR}"
echo "============================================================================"

echo "[1/7] Levantando contenedores MongoDB 7.0 y Redis Stack 7.2..."
if [ "${CTR}" = "podman" ]; then
  if podman container exists mongo-megashop && podman container exists redis-megashop; then
    podman start mongo-megashop redis-megashop
  else
    systemctl --user start podman.socket >/dev/null 2>&1 || true
    podman compose up -d
  fi
else
  docker compose up -d
fi

echo "[2/7] Verificando estado de contenedores..."
if [ "${CTR}" = "podman" ]; then
  podman ps --filter "name=megashop"
else
  docker compose ps
fi

echo "[3/7] Esperando a que MongoDB y Redis acepten conexiones..."
until "${CTR}" exec mongo-megashop mongosh -u admin -p zegel2026 --authenticationDatabase admin --quiet --eval "db.adminCommand('ping').ok" >/dev/null 2>&1; do
  sleep 2
done

until "${CTR}" exec redis-megashop redis-cli -a redis2026 --no-auth-warning PING >/dev/null 2>&1; do
  sleep 1
done

echo "[4/7] Creando colecciones con validación \$jsonSchema e índices en MongoDB..."
"${CTR}" exec mongo-megashop mongosh --quiet -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/01_init_schema_validation.js

echo "[5/7] Poblando 308 documentos BSON en MongoDB..."
"${CTR}" exec mongo-megashop mongosh --quiet -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/02_poblar_mongodb.js

echo "[6/7] Ejecutando las 5 consultas MongoDB + optimización ESR..."
"${CTR}" exec mongo-megashop mongosh --quiet -u admin -p zegel2026 --authenticationDatabase admin /scripts/mongodb/03_consultas_paso4_esr.js

echo "[7/7] Cargando y probando estructuras en Redis (Strings TTL, Hashes y Sorted Sets)..."
"${CTR}" exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning < ./03-redis/01_sesiones_y_tokens.redis
"${CTR}" exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning < ./03-redis/02_carritos_compra_hashes.redis
"${CTR}" exec -i redis-megashop redis-cli -a redis2026 --no-auth-warning < ./03-redis/03_ranking_repartidores_sorted_sets.redis

echo "============================================================================"
echo " Todo listo. MongoDB en localhost:27017 | RedisInsight en http://localhost:8001"
echo "============================================================================"
