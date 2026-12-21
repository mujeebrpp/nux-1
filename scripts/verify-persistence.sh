#!/usr/bin/env bash
# Proves that data written through the API survives a container restart.
set -euo pipefail

NETWORK="${1:?usage: verify-persistence.sh <docker-network> <caddy-ip> <ca.pem>}"
CADDY_IP="${2:?}"
CA_FILE="${3:?}"

run_curl() {
  docker run --rm --network "$NETWORK" -v "${CA_FILE}:/ca/rootCA.pem:ro" \
    curlimages/curl:latest -s --cacert /ca/rootCA.pem \
    --resolve "api.nux.localdev:443:${CADDY_IP}" --max-time 25 "$@"
}

EMAIL="persist-$(date +%s)@example.com"

echo "1. Creating a user through the API"
run_curl -X POST https://api.nux.localdev/api/users \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"Persistence Probe\",\"email\":\"${EMAIL}\",\"password\":\"password123\"}"
echo

echo "2. Listing users"
run_curl https://api.nux.localdev/api/users
echo

echo "3. Restarting the PostgreSQL container"
docker restart postgres_db >/dev/null
sleep 20

echo "4. Listing users after the restart"
run_curl https://api.nux.localdev/api/users
echo
