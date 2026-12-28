# CM Intelligence Watchtower — Operational Runbook
**Platform:** Shreesarv Bihar Governance Intelligence Platform  
**Operational Standard:** 24x7 High Availability & Incident Response  

---

## 1. Routine Operational Commands

### 1.1 Cluster Management
```bash
# Check service status and health indicators
docker compose ps

# View live application logs with correlation IDs
docker compose logs -f --tail=100 backend
docker compose logs -f --tail=100 frontend
docker compose logs -f --tail=100 nginx

# Graceful restart of specific subsystem
docker compose restart backend
docker compose restart frontend
docker compose restart nginx

# Full graceful shutdown
docker compose down
```

---

## 2. Backup & Recovery Operations

### 2.1 Automated Nightly Backup Cron
Add the following to system crontab (`crontab -e`):
```cron
# Run daily database backup at 02:00 AM UTC (keeping 30 days retention)
0 2 * * * docker compose -f /opt/watchtower/docker-compose.yml exec -T backend python scripts/backup_db.py --retention-days 30 >> /var/log/watchtower_backup.log 2>&1
```

### 2.2 Manual On-Demand Backup
```bash
docker compose exec backend python scripts/backup_db.py --dest-dir backups/
```

### 2.3 Database Restoration Procedure
```bash
# 1. List available backup archives
ls -lh backend/backups/

# 2. Verify SHA-256 integrity hash before restoring
docker compose exec backend python scripts/restore_db.py --backup-file backups/watchtower_backup_production_20261125_020000.json.gz --verify-only

# 3. Execute recovery with operator confirmation
docker compose exec backend python scripts/restore_db.py --backup-file backups/watchtower_backup_production_20261125_020000.json.gz
```

---

## 3. Incident Response & Troubleshooting

### 3.1 Scenario A: 502 Bad Gateway
* **Symptom:** Nginx returns `502 Bad Gateway`.
* **Diagnostics:**
  ```bash
  docker compose ps
  docker compose logs --tail=50 backend
  ```
* **Remediation:** If backend container crashed due to memory or dependency, restart via `docker compose restart backend`. Inspect database connectivity via `curl http://localhost:8000/api/v1/health/readiness`.

### 3.2 Scenario B: Database Connection Timeout
* **Symptom:** Readiness probe returns `status: "not_ready"`, database latency exceeds threshold.
* **Diagnostics:**
  ```bash
  docker compose exec postgres pg_isready -U watchtower_user -d cm_watchtower_prod
  docker compose exec postgres psql -U watchtower_user -d cm_watchtower_prod -c "SELECT count(*), state FROM pg_stat_activity GROUP BY state;"
  ```
* **Remediation:** Check active connection count against `DB_POOL_SIZE` (20) and `DB_MAX_OVERFLOW` (10). If max connections exceeded, restart application or adjust `DB_POOL_SIZE` in `.env`.

### 3.3 Scenario C: Rate Limit False Positives
* **Symptom:** Officers reporting `429 Too Many Requests` on large data tables or batch reporting.
* **Remediation:** Increase `RATE_LIMIT_PER_MINUTE` in `.env` (default 180 req/min) and reload backend configuration:
  ```bash
  docker compose exec backend kill -HUP 1
  ```

---

## 4. Statutory CERT-In Audit Log Retrieval

```bash
# Export full immutable audit log for statutory compliance investigation
curl -s -H "Authorization: Bearer <ADMIN_TOKEN>" \
  "http://localhost:8000/api/v1/security-admin/audit-logs/export/csv?start_date=2026-11-01" \
  -o certin_audit_export_$(date +%Y%m%d).csv
```
