# CM Intelligence Watchtower — Production Deployment Guide
**Platform:** Shreesarv Bihar Governance Intelligence Platform  
**Target Environment:** State Data Centre (SDC) / National Informatics Centre (NIC) / Dedicated Cloud  
**Standard:** CERT-In Cyber Security Directions (2022) & Digital Personal Data Protection (DPDP) Act  

---

## 1. System Architecture Overview

```
                      Internet / State Wide Area Network (SWAN)
                                          │
                                          ▼
                         [ Nginx SSL Reverse Proxy (:443) ]
                                          │
                  ┌───────────────────────┴───────────────────────┐
                  │                                               │
                  ▼                                               ▼
     [ Next.js Frontend (:3000) ]                    [ FastAPI Backend (:8000) ]
       (React 18 / Tailwind / SSR)                      (Python 3.12 / AsyncPG)
                                                                  │
                                                ┌─────────────────┴─────────────────┐
                                                │                                   │
                                                ▼                                   ▼
                                  [ PostgreSQL 16 Cluster ]            [ AI Provider Adapters ]
                                    (118 Models / Async Pool)            (Local + Cloud Fallback)
```

---

## 2. Infrastructure Prerequisites

| Component | Minimum Specification | Recommended Specification |
| :--- | :--- | :--- |
| **CPU** | 4 Cores (x86_64) | 8–16 Cores |
| **RAM** | 8 GB | 16–32 GB |
| **Storage** | 100 GB NVMe SSD | 500 GB NVMe (with automated backup mount) |
| **Operating System** | Ubuntu 22.04 LTS / RHEL 9 | Ubuntu 24.04 LTS / RHEL 9 |
| **Docker Engine** | Docker Engine v24.0+ | Docker Engine v26.0+ with Docker Compose v2.26+ |
| **Network** | Port 80 & 443 open for ingress | Port 80 & 443 public; Port 5432 internal isolated |

---

## 3. Deployment Procedure

### Step 1: Clone & Configure Environment

```bash
git clone https://github.com/shreesarv/cm-intelligence-watchtower.git /opt/watchtower
cd /opt/watchtower

# Generate cryptographically secure secret
SECRET_KEY=$(openssl rand -hex 32)
DB_PASSWORD=$(openssl rand -hex 24)

# Create production environment file from template
cp .env.example .env
sed -i "s/generate-a-secure-random-64-character-hex-string-for-production/$SECRET_KEY/" .env
sed -i "s/CHANGE_ME_DB_PASSWORD/$DB_PASSWORD/" .env
```

### Step 2: Build & Start Containerized Services

```bash
# Build multi-stage containers and bring cluster up in detached mode
docker compose up -d --build

# Verify all containers are healthy
docker compose ps
```

### Step 3: Initialize Database & Run Migrations

```bash
# Verify database connection and apply all Alembic migrations (001 to 014)
docker compose exec backend python scripts/init_db.py --check-only
docker compose exec backend alembic upgrade head
```

### Step 4: Verify Health & Telemetry Probes

```bash
# 1. Liveness Probe (HTTP 200)
curl -f http://localhost/api/v1/health/liveness

# 2. Readiness Probe (HTTP 200)
curl -f http://localhost/api/v1/health/readiness

# 3. Detailed Telemetry Metrics
curl -s http://localhost/api/v1/health/details | jq .
```

---

## 4. HTTPS & SSL Configuration

To bind SSL/TLS certificates via Let's Encrypt or State Government CA:
1. Place certificates in `/etc/ssl/certs/watchtower.crt` and `/etc/ssl/private/watchtower.key`.
2. Uncomment SSL directives in `nginx/conf.d/default.conf`.
3. Reload Nginx without downtime: `docker compose exec nginx nginx -s reload`.

---

## 5. Security Checklist Before Go-Live

- [x] Insecure default `SECRET_KEY` rejected by Pydantic validator in production.
- [x] `DEBUG=false` enforced in production.
- [x] Non-root container users (`watchtower` UID 10001, `nextjs` UID 1001).
- [x] Defense-in-depth security headers (`nosniff`, `DENY`, `HSTS`, `CSP`).
- [x] Rate limiting active (180 req/min general, 20 req/min auth).
- [x] PII data masking active (Aadhaar, phone numbers, bank accounts).
- [x] Centralized append-only audit logging enabled.
