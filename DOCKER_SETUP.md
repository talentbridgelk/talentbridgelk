# TalentBridgeLK — Team Docker Setup Guide

Run both the **React frontend (`Client/`)** and **Express API backend (`Server/`)** with Docker Compose.

## 1. Prerequisites
- Install and start **Docker Desktop**
- Clone the repo and pull the latest branch:
  ```powershell
  git pull origin qa
  ```

## 2. Create Environment Files (Required Once)
> **Never commit `.env` files to Git.** Ask the Project Manager for the real credentials privately in team chat.

### Backend (`Server/.env`)
Copy `Server/.env.example` to `Server/.env` and fill in `MONGO_URI` (and optional Supabase / SMTP keys):
```powershell
Copy-Item Server\.env.example Server\.env
```

### Frontend (`Client/.env`)
Copy `Client/.env.example` to `Client/.env` and fill in the Supabase **URL** and **anon public key** (for Google OAuth):
```powershell
Copy-Item Client\.env.example Client\.env
```

## 3. Build and Run Both Services
From the **repository root** (`talentbridgelk/`):
```powershell
docker compose up --build -d
```

Check logs:
```powershell
docker compose logs -f
```

Open in your browser:
- **Frontend:** http://localhost:5173/
- **Backend Health:** http://localhost:5000/api/health

## 4. Seed Sample Data (Optional — Only Run Once)
```powershell
docker exec server-dev npm run seed
```

## 5. Stop / Clean Rebuild (When `package.json` or `Dockerfile` Changes)
```powershell
docker compose down -v
docker compose up --build -d
```

## 6. Daily Development
Because both `Client/` and `Server/` are bind-mounted into the containers, code edits hot-reload automatically. You only need to rebuild when a teammate updates `package.json`, `package-lock.json`, or a `Dockerfile`.
