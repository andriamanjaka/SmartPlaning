# SmartStudy Planner

Application web full-stack de gestion du temps et de planification d'apprentissage pour etudiants en informatique.

## Prerequis

- Node.js 18+ (recommande: 20+)
- MySQL 8+

## Structure

- `frontend/` : React + Tailwind + Recharts
- `backend/` : Node.js + Express + MySQL + JWT

## Demarrage rapide

### 1) Base de donnees

1. Creer une base MySQL (ex: `smartstudyplanner`).
2. Executer le schema:

```sql
SOURCE backend/sql/schema.sql;
```

### 2) Backend

1. Copier `backend/.env.example` vers `backend/.env` et renseigner les valeurs.
   - Si le frontend tourne sur `127.0.0.1:5173`, garder `FRONTEND_ORIGINS` avec `localhost` et `127.0.0.1`.
2. Installer et lancer:

```powershell
cd backend
npm install
npm run dev
```

Backend: `http://localhost:4000`

### 3) Frontend

1. Copier `frontend/.env.example` vers `frontend/.env` (optionnel).
2. Installer et lancer:

```powershell
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## IA Planner

Par defaut, `POST /ai/generate-plan` utilise une logique interne (sans reseau).

Optionnel: activer un provider externe via `AI_PROVIDER=openai` + `OPENAI_API_KEY=...` (voir `backend/services/openaiPlanner.js`).
