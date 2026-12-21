# HTTPS Setup

The platform uses [mkcert](https://github.com/FiloSottile/mkcert) to create a locally trusted CA and certificates for `app.nux.localdev` and `api.nux.localdev`.

## 1. Install mkcert

On Windows (PowerShell, Administrator):

```powershell
choco install mkcert
mkcert -install
```

Or download a release from https://github.com/FiloSottile/mkcert/releases.

## 2. Generate the certificates

Run:

```powershell
.\scripts\generate-certificates.ps1
```

This creates:

- `docker/caddy/certs/local.pem`
- `docker/caddy/certs/local-key.pem`

The script never generates a self-signed certificate when mkcert is available.

## 3. Windows hosts

Add these entries (see `scripts/setup-hosts.ps1`):

```
127.0.0.1 app.nux.localdev
127.0.0.1 api.nux.localdev
```

The setup script uses `::1` instead when another process already holds the IPv4 ports 80/443.

Then flush DNS:

```powershell
ipconfig /flushdns
```

## 4. Caddy configuration

`docker/caddy/Caddyfile` references the explicit certificate files:

```
tls /etc/caddy/certs/local.pem /etc/caddy/certs/local-key.pem
```

Caddy terminates HTTPS on ports 80/443 and reverse-proxies:

- `app.nux.localdev` → `frontend:4260`
- `api.nux.localdev` → `backend:3060`

Caddy automatically upgrades WebSocket connections (Angular HMR).

The Caddy admin endpoint is disabled (`admin off`) so it is not exposed.

## 5. Browser trust

After `mkcert -install`, the local CA is trusted by Windows browsers. Verify:

```powershell
certmgr.msc
```

Look for the mkcert CA under **Personal > Trusted Root Certification Authorities**.

## 6. Certificate renewal

mkcert certificates are valid for 10 years. To renew, delete the files and re-run the generation script.

## 7. Verification

```bash
curl -k -I https://app.nux.localdev
curl -k -I https://api.nux.localdev/api/health
```

A browser should show no certificate warnings for the two domains.
