# Dolibarr_Eval

Eval S3 — Dolibarr ERP v23 (ExistingApp) + VueTS NewApp.

## Running Dolibarr v23 locally (Docker)

```bash
docker compose up -d      # start (Dolibarr + MariaDB)
docker compose ps         # status
docker compose logs -f dolibarr   # follow logs
docker compose down       # stop (keeps data)
docker compose down -v    # stop AND wipe all data (full reset)
```

First boot auto-installs the database (~2 min). Then:

| What | Value |
|------|-------|
| App URL | http://localhost:8080 |
| REST API explorer | http://localhost:8080/api/index.php/explorer/ |
| Admin login | `admin` / `admin` |
| DB access | not exposed on host; use `docker compose exec mariadb mysql -udolibarr -pdolibarr dolibarr` |
| Version | Dolibarr 23.0.3 |

## Modules to study (GRH / HR scope)
- **Produit** (Products)
- **Entrepôt** (Warehouse / stock)
- **Congés** (Leave requests)
- **Note de frais** (Expense reports)

Enable them in: **Configuration (Setup) → Modules/Applications**.

## NewApp (VueTS) — to build
- New pages in Vue 3 + TypeScript, talking to Dolibarr's REST API.
- Feature: data reinitialization.
- Feature: file import.
