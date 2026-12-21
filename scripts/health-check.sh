#!/usr/bin/env bash
# Checks the expected URLs and reports pass/fail for each one.
#
# TLS verification is performed WITHOUT -k, so a successful check also proves
# that the local mkcert CA is trusted by the machine running the check.
set -uo pipefail

urls=(
  "https://app.nux.localdev"
  "https://api.nux.localdev"
  "https://api.nux.localdev/docs"
  "https://api.nux.localdev/api/health"
  "https://api.nux.localdev/api/health/database"
)

failed=0

for url in "${urls[@]}"; do
  echo "Checking ${url} ..."
  status="$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "${url}" 2>/dev/null)"
  rc=$?
  if [ $rc -ne 0 ]; then
    echo "  FAIL (curl exit code ${rc} - host unreachable or TLS not trusted)"
    failed=1
  elif [[ "${status}" =~ ^[0-9]{3}$ ]] && [ "${status}" -ge 200 ] && [ "${status}" -lt 400 ]; then
    echo "  PASS (HTTP ${status}, TLS trusted)"
  else
    echo "  FAIL (HTTP ${status})"
    failed=1
  fi
done

echo ""
echo "Container status:"
docker compose ps 2>/dev/null || true

if [ "${failed}" -ne 0 ]; then
  echo ""
  echo "One or more checks failed."
  exit 1
fi

echo ""
echo "All URLs responded over a trusted TLS connection."
