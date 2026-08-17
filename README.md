# Evidence-Backed 3D Project Portfolio

An interactive Three.js portfolio backed by a FastAPI API. The portfolio content is derived from three local repositories rather than fictional biography or employment claims:

- **Konstruk AI** — AI-assisted construction progress, verification, reporting, and milestone invoicing
- **TalentFlow** — multi-tenant contractor operations with guarded AI agents and company-context RAG
- **Alpha LP Dashboard** — multi-chain DeFi ingestion, real-yield scoring, wallet intelligence, simulations, and delivery APIs

## Data policy

Project descriptions, highlights, technology stacks, and repository links are grounded in the implementation, schemas, tests, package manifests, and Git remotes of the source repositories.

Personal identity and contact information are not inferred from code:

- The profile name is `Your Name — Review Required`.
- Email, phone, location, LinkedIn, and website are unset.
- The GitHub profile is inferred from all three repository remotes and is still marked for review.
- Employment and education arrays remain empty until verified details are supplied.
- Skill percentages were removed; every listed capability now includes repository evidence.

Review these fields before publishing.

## Portfolio projects

### Konstruk AI

A Next.js and Supabase construction operations product. It sends field photos through structured Gemini analysis, places results into a supervisor review flow, tracks planned versus actual progress, and generates PDF reports and role-gated milestone invoices.

Implementation evidence includes Gemini model discovery and fallback, Zod response validation, Supabase Auth/Postgres/Storage, RLS policies, progress entries, approval and audit records, Recharts S-curves, and React PDF documents.

### TalentFlow

A multi-tenant freelancer and contractor operations platform spanning projects, contracts, timesheets, invoices, payments, compliance, and company membership roles.

Its agent package adds billing and compliance workflows, provider routing across Gemini/Ollama/mock implementations, approval queues, audit trails, idempotent tool actions, token budgets, and pgvector-backed company-context retrieval.

### Alpha LP Dashboard

An async Python pipeline for DeFi liquidity-pool research. It ingests pool and incentive data, enriches token security, calculates real-yield components, ranks opportunities, persists results, and exposes outputs through FastAPI, scheduled digests, and Telegram.

The repository also implements wallet scanning and clustering, alert and risk modules, impermanent-loss strategies, and LP simulations with fee, gas, IL, Sharpe, and drawdown outputs.

## Portfolio app stack

- Backend: Python 3.11+, FastAPI, Pydantic, Uvicorn
- Frontend: HTML5, CSS3, JavaScript ES modules
- 3D: Three.js r170
- Tests: Pytest and FastAPI TestClient
- Packaging: Docker

## Project structure

```text
3d-glass-cv/
├── backend/
│   ├── app/
│   │   ├── api/routes/cv_routes.py
│   │   ├── models/cv_models.py
│   │   ├── services/cv_service.py
│   │   ├── config.py
│   │   └── main.py
│   ├── tests/test_cv_api.py
│   └── run.py
├── frontend/
│   ├── css/styles.css
│   ├── js/api.js
│   ├── js/app.js
│   ├── js/panels.js
│   ├── js/scene3d.js
│   └── index.html
├── requirements.txt
├── requirements-dev.txt
└── Dockerfile
```

## Run locally

Prerequisites: Python 3.11 or newer.

```powershell
cd D:\Projects\3d-glass-cv
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd backend
python run.py
```

Open `http://localhost:8000`.

The backend serves the API and static frontend from the same origin. Optional environment variables are `ENV`, `HOST`, `PORT`, and `ALLOWED_ORIGINS`.

## API

- `GET /api/cv` — aggregate portfolio payload
- `GET /api/profile` — profile plus review state
- `GET /api/skills` — capabilities with evidence
- `GET /api/projects` — the three source-backed project entries
- `GET /api/contact` — incomplete fields marked for review
- `GET /api/experience` — empty until verified
- `GET /api/education` — empty until verified
- `GET /health` — service health
- `GET /docs` — generated OpenAPI interface

## Tests

```powershell
pip install -r requirements-dev.txt
pytest backend/tests
```

## Docker

```powershell
docker build -t evidence-backed-portfolio .
docker run -p 8000:8000 evidence-backed-portfolio
```
