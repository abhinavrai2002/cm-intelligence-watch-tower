# CM INTELLIGENCE WATCHTOWER
## Bihar Governance Intelligence Platform — Phase 3 National Ranking Intelligence

> **Notice:** This is a proposed enterprise governance intelligence and executive decision-support platform designed for Bihar State governance monitoring. In Phase 3, all figures, metrics, and activities presented across dashboards and endpoints are simulated demonstrative structures for architecture validation and do not constitute official live government records.

---

## 1. Executive Summary

**CM Intelligence Watchtower** is a high-density, modular governance command centre platform designed to monitor:
- **National Ranking Intelligence (Module 1)**: Multi-index comparative policy benchmarking across NITI Aayog SDG Index, State Health Index, PGI Education, DPIIT EoDB, Jal Jeevan Mission, NeSDA, and central indices with peer state comparisons and rules-based opportunity roadmaps.
- **Executive CM Dashboard (Phase 2)**: 8 Core KPI cards, interactive 38-district spatial telemetry, CM announcement execution, 6-sector development progress, departmental scores, citizen grievance resolution, and fiscal tracking.
- **38 Administrative Districts** across **9 Divisions** with spatial coordinates, progress metrics, and performance indicators.
- **44 State Departments** and their budget utilization trajectories & delivery velocity.
- **State Priority Projects & Infrastructure Milestones** (Patna Metro, Ganga Water Supply, AIIMS Darbhanga).
- **Public Grievance Streams** (BPGRA / Lok Shikayat & CPGRAMS).
- **Executive Directives & Emergency Alerts** (Kosi barrage discharge, land acquisition blockers, feeder outages).
- **State Fiscal Health** (CFMS 2.0 integration, Capex execution, FRBM compliance).

Phase 2 implements the full **Executive CM Dashboard**:
- 8 Executive KPI telemetry cards with trend badges and module links
- Interactive Bihar 38-District geographic visualization & inspector panel
- Announcement Implementation & Directives tracking with Recharts donut distribution and filterable table
- Multi-sector development progress indicators with 6-month trajectory line charts
- Departmental performance overview with sorting, search, and utilization rates
- Public grievance redressal overview with status/priority charts and privacy-compliant case streams
- Executive alerts & priority items across 5 categories with action routes
- State financial & budget execution intelligence with department budget comparisons and flagship projects
- Cross-module chronological intelligence activity feed


---

## 2. Architecture & Tech Stack

```
cm-intelligence-watchtower/
├── frontend/                     # Next.js 14 (App Router, TypeScript, Tailwind)
│   ├── src/
│   │   ├── app/                  # 15 Executive pages & layouts
│   │   ├── components/           # UI primitives, shared layout, KPI cards, charts
│   │   ├── config/               # Central API config & 15-item navigation config
│   │   ├── services/             # Typed API client & domain service layer
│   │   ├── types/                # Shared TypeScript schemas & contracts
│   │   └── lib/                  # Formatting & tailwind utilities
│   ├── .env.example
│   └── package.json
│
├── backend/                      # Python FastAPI (Python 3.12, Uvicorn, Pydantic)
│   ├── app/
│   │   ├── main.py               # Application entrypoint & CORS middleware
│   │   ├── api/v1/endpoints/     # Modular v1 REST endpoints
│   │   ├── core/                 # Config (BaseSettings) & security scaffolding
│   │   ├── db/                   # SQLAlchemy 2.0 async engine & Base
│   │   ├── models/               # SQLAlchemy models (Districts, Depts, Grievances, etc.)
│   │   ├── schemas/              # Pydantic v2 validation contracts
│   │   ├── services/             # Business & aggregation logic
│   │   └── repositories/         # Structured demo repository with explicit disclaimers
│   ├── alembic/                  # Database migration configuration & versions
│   ├── tests/                    # Pytest asynchronous integration test suite
│   ├── .env.example
│   └── requirements.txt
│
├── docs/                         # Architecture documentation & API specs
└── README.md
```

### Technology Highlights
- **Frontend**: Next.js 14.2, React 18, TypeScript 5, Tailwind CSS, shadcn/ui architectural patterns, Lucide icons, Recharts.
- **Backend**: FastAPI, Python 3.12, Pydantic v2 (`BaseSettings`), SQLAlchemy 2.0 (async), Alembic, AsyncPG.
- **API Communication**: Decoupled HTTP REST, centralized `apiClient.ts` with timeout management, explicit CORS configuration, graceful fallback detection.

---

## 3. Initial REST API Endpoints (FastAPI)

All endpoints return a standardized envelope structure:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "metadata": {
    "timestamp": "2026-11-24T16:00:00Z",
    "version": "1.0.0-phase1",
    "environment": "development",
    "data_mode": "DEMO_MODE"
  }
}
```

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/health` | Operational health status & service timestamp |
| `GET` | `/api/v1/system/info` | Platform specifications, capabilities, and active modules |
| `GET` | `/api/v1/dashboard/summary` | Consolidated executive metrics, KPIs, and alerts |
| `GET` | `/api/v1/intelligence/modules` | Catalog of 10 intelligence modules + executive tools |
| `GET` | `/api/v1/intelligence/modules/{id}` | Specific module details & specifications |
| `GET` | `/api/v1/districts` | 38 districts across 9 divisions with composite scores |
| `GET` | `/api/v1/districts/{code}` | Single district scorecard (e.g. `BR-PAT`) |
| `GET` | `/api/v1/departments` | 44 departments with budget allocations and grades |
| `GET` | `/api/v1/departments/{code}` | Single department details (e.g. `DEPT-RCD`) |
| `GET` | `/docs` | Interactive FastAPI Swagger UI documentation |

---

## 4. Frontend Executive Navigation Routes

The platform includes a responsive, collapsible sidebar with 15 active routes:

1. **Overview Dashboard (`/`)** — State KPIs, governance trends, active alerts, activity stream.
2. **National Ranking Intelligence (`/national-ranking`)** — NITI Aayog SDG Index, DPIIT Ease of Doing Business.
3. **CM Announcement Intelligence (`/announcements`)** — Commitment tracking and fulfillment status.
4. **District & Divisional Intelligence (`/districts`)** — 38-District league table, division filters, composite index.
5. **Departmental Intelligence (`/departments`)** — Budget burn rates, active schemes, delayed projects.
6. **Economic & Investment Intelligence (`/economic`)** — SIPB approvals, ethanol projects, GST revenue.
7. **Public Grievance Intelligence (`/grievances`)** — Lok Shikayat (BPGRA) and Janta Darbar resolution metrics.
8. **Media & Public Issue Intelligence (`/media`)** — Social listening, sentiment monitoring, rumor early warning.
9. **Emergency & Disaster Intelligence (`/emergency`)** — Hydrological barrage telemetry (Kosi, Gandak, Sone).
10. **Financial Intelligence (`/finance`)** — State Treasury liquidity, Capex pace, fiscal deficit.
11. **Other States Innovation Intelligence (`/innovation`)** — Cross-state policy models and pilot transfers.
12. **AI Intelligence Assistant (`/ai-assistant`)** — Executive conversational inquiry desk.
13. **CM Directives (`/directives`)** — Mandate register with timebound compliance monitoring.
14. **Reports (`/reports`)** — Weekly Cabinet dossiers, district scorecards, exportable PDFs.
15. **Administration & Settings (`/settings`)** — API connection monitor, RBAC security roles.

---

## 5. Running the Project Locally

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm

### Backend Setup & Execution
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # Linux/macOS:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment:
   ```bash
   cp .env.example .env
   ```
5. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The backend API will be available at:
   - API Root: `http://localhost:8000`
   - Swagger UI: `http://localhost:8000/docs`
   - Health Check: `http://localhost:8000/api/v1/health`

6. Run automated test suite:
   ```bash
   pytest -v tests/test_api_v1.py
   ```

### Frontend Setup & Execution
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment:
   ```bash
   cp .env.example .env.local
   ```
   Ensure `NEXT_PUBLIC_API_BASE_URL` is set to `http://localhost:8000/api/v1`.
4. Run the Next.js development server:
   ```bash
   npm run dev
   ```
   The dashboard will be available at:
   - Application URL: `http://localhost:3000`

---

## 6. Institutional Design System

- **Primary**: Deep Navy (`#0E1E3B`, `#132B54`, `#1A3B72`)
- **Secondary**: Slate / Blue-Grey (`#475569`, `#334155`, `#64748B`)
- **Accent**: Saffron / Muted Gold (`#D97706`, `#F59E0B`, `#B45309`)
- **Background**: Light Neutral Grey (`#F8FAFC`, `#F1F5F9`)
- **Cards**: White (`#FFFFFF`) with subtle border (`#E2E8F0`)
- **Typography**: Modern Clean Sans-Serif (`Inter`, system fallback)
- **High Information Density**: Compact tables, clear status badges, concise metric cards.
