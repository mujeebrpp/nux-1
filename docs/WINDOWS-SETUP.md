# Windows Setup

This guide describes a Windows 10/11 setup for the Angular + NestJS + PostgreSQL platform.

## 1. Enable WSL2 (recommended)

Run in an elevated PowerShell:

```powershell
wsl --install
```

Restart Windows, then set WSL2 as the default:

```powershell
wsl --set-default-version 2
```

## 2. Install Ubuntu

From PowerShell (or the Microsoft Store):

```powershell
wsl --install -d Ubuntu
```

## 3. Install Docker Desktop

1. Download and install Docker Desktop from https://www.docker.com/products/docker-desktop.
2. Enable **Use the WSL 2 based engine**.
3. Enable **Windows Subsystem for Linux** integration for your WSL distro.

## 4. Install VS Code

Install VS Code, then add the **Remote - WSL** extension for editing and running inside Ubuntu.

## 5. Open the project inside Ubuntu (preferred)

Move the project to `~/projects/angular-nestjs-platform` (avoid `/mnt/c` for active development because file watching and bind mounts are slower there).

```bash
mkdir -p ~/projects
cd ~/projects
git clone <your-repo> angular-nestjs-platform
cd angular-nestjs-platform
```

Then use the Ubuntu (WSL) terminal.

## 6. Install mkcert (Windows side)

On Windows (PowerShell as Administrator for the CA install):

```powershell
choco install mkcert
mkcert -install
```

Or use `.\scripts\generate-certificates.ps1`.

## 7. Hosts file

The platform requires these entries in the Windows hosts file:

```
127.0.0.1 app.nux.localdev
127.0.0.1 api.nux.localdev
```

Run `.\scripts\setup-hosts.ps1` (it explains the entries and asks before modifying the file). Then flush DNS:

```powershell
ipconfig /flushdns
```

If another program on the machine already holds the IPv4 ports 80/443, the script reports it and maps the domains to the IPv6 loopback `::1` instead, which Docker Desktop keeps free. The platform then still works while the other program keeps its own addresses.

## 8. Build and start

PowerShell:

```powershell
.\scripts\setup-windows.ps1
.\scripts\start.ps1
.\scripts\health-check.ps1
```

WSL:

```bash
./scripts/setup-wsl.sh
./scripts/start.sh
./scripts/health-check.sh
```

## 9. Troubleshooting Windows specifics

- If file watching inside Docker is slow, prefer the Ubuntu filesystem for the project.
- If ports 80/443 are busy, stop IIS or another service using them. If that service must stay, `.\scripts\setup-hosts.ps1` switches the domains to `::1`.
- If the hosts file cannot be edited, run the PowerShell as Administrator.
