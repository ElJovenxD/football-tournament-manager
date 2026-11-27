#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

if [[ -z "${MONGODB_URI:-}" ]]; then
  echo "ERROR: define MONGODB_URI en el archivo .env o en tu entorno." >&2
  exit 1
fi

exec ./mvnw spring-boot:run
