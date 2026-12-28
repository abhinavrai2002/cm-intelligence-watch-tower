# CM INTELLIGENCE WATCHTOWER
## Phase 1 Full-Stack Foundation — Architecture Document

### Platform Overview
**CM Intelligence Watchtower (Bihar Governance Intelligence Platform)** is an enterprise-grade decision-support and governance analytics command centre designed for executive monitoring across:
- 38 Administrative Districts of Bihar
- 9 Administrative Divisions (Patna, Tirhut, Saran, Darbhanga, Kosi, Purnia, Bhagalpur, Munger, Magadh)
- 44 Government Departments
- Public Grievances (Bihar Public Grievance Redressal Act - BPGRA)
- Chief Minister Public Commitments & Cabinet Declarations
- River Basin Hydrometeorological Telemetry & Emergency Management
- Capital Expenditure, Treasury Liquidity & Budget Burn Rates

---

### Decoupled Full-Stack Architecture

```
               [ Browser / Executive Client ]
                            │
               HTTP / REST  │  Next.js App Router (Port 3000)
                            ▼
      ┌──────────────────────────────────────────────┐
      │             FRONTEND APPLICATION             │
      │  Next.js 14 • TypeScript • Tailwind CSS       │
      │  shadcn/ui Pattern • Lucide Icons • Recharts  │
      │                                              │
      │  ┌────────────────────────────────────────┐  │
      │  │        API Service Client Layer        │  │
      │  │   NEXT_PUBLIC_API_BASE_URL (Config)    │  │
      │  └────────────────────────────────────────┘  │
      └─────────────────────┬────────────────────────┘
                            │
               HTTP / JSON  │  GET /api/v1/*
                            ▼
      ┌──────────────────────────────────────────────┐
      │              BACKEND API GATEWAY             │
      │          FastAPI (Python 3.12, Port 8000)    │
      │                                              │
      │  ┌──────────────┐          ┌──────────────┐  │
      │  │  Pydantic    │          │  Modular     │  │
      │  │  Schemas     │          │  V1 Routers  │  │
      │  └──────────────┘          └──────────────┘  │
      │  ┌──────────────┐          ┌──────────────┐  │
      │  │  Service     │          │  Demo Data   │  │
      │  │  Layer       │          │  Repository  │  │
      │  └──────────────┘          └──────────────┘  │
      │  ┌────────────────────────────────────────┐  │
      │  │     SQLAlchemy 2.0 / Alembic (Async)   │  │
      │  └────────────────────────────────────────┘  │
      └──────────────────────────────────────────────┘
```

---

### Phase 1 Core Modules

1. **National Ranking Intelligence (`/national-ranking`)**
   NITI Aayog SDG Index, DPIIT Ease of Doing Business, Jal Jeevan Mission benchmarking.
2. **CM Announcement Intelligence (`/announcements`)**
   Lifecycle and execution velocity tracking of Chief Minister pronouncements.
3. **District & Divisional Intelligence (`/districts`)**
   38-district ranking engine, composite scores, and 9-division aggregation.
4. **Departmental Intelligence (`/departments`)**
   44-department budget utilization, active schemes, and delayed projects.
5. **Economic & Investment Intelligence (`/economic`)**
   SIPB approvals, industrial land bank, and GST trajectory analytics.
6. **Public Grievance Intelligence (`/grievances`)**
   Lok Shikayat (BPGRA) and Janta Darbar resolution metrics.
7. **Media & Public Issue Intelligence (`/media`)**
   Social listening, newspaper monitoring, and rumor early warning.
8. **Emergency & Disaster Intelligence (`/emergency`)**
   River barrage discharge telemetry (Kosi, Gandak, Sone) and flood warning.
9. **Financial Intelligence (`/finance`)**
   Treasury cash flows, Capex burn rate, and fiscal deficit sustainability.
10. **Other States Innovation Intelligence (`/innovation`)**
    Cross-state best practice repository and policy transfer sandbox.
11. **AI Intelligence Assistant (`/ai-assistant`)**
    Executive conversational query desk.
12. **CM Directives (`/directives`)**
    Timebound mandates with compliance SLA tracking.
13. **Executive Reports (`/reports`)**
    Cabinet briefing dossiers and exportable reports.
14. **Platform Administration & Settings (`/settings`)**
    API configuration, system health, and RBAC architecture.

---

### Color Palette & Design System
- **Primary**: Deep Navy (`#0E1E3B`, `#132B54`, `#1A3B72`)
- **Secondary**: Slate Blue-Grey (`#475569`, `#334155`, `#64748B`)
- **Accent**: Saffron / Muted Gold (`#D97706`, `#F59E0B`, `#B45309`)
- **Neutral Light**: Grey (`#F8FAFC`, `#F1F5F9`)
- **Cards**: White (`#FFFFFF`) with subtle border (`#E2E8F0`)
- **Typography**: Modern Clean Sans-Serif
