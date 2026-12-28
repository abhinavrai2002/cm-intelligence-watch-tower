# CM INTELLIGENCE WATCHTOWER
## REST API Specification (Version 1 — Phase 1)

Base URL: `http://localhost:8000/api/v1`
Interactive Docs: `http://localhost:8000/docs`

---

### Standard Response Envelope

#### Success Response
```json
{
  "success": true,
  "message": "string",
  "data": { ... },
  "metadata": {
    "timestamp": "2026-11-24T16:00:00Z",
    "version": "1.0.0-phase1",
    "environment": "development",
    "data_mode": "DEMO_MODE",
    "notice": "Phase 1 Demonstration Architecture..."
  }
}
```

#### Error Response
```json
{
  "success": false,
  "message": "string",
  "error": {
    "code": "STRING_CODE",
    "message": "Detailed description",
    "details": null
  },
  "metadata": {
    "timestamp": "2026-11-24T16:00:00Z",
    "version": "1.0.0-phase1",
    "environment": "development",
    "data_mode": "DEMO_MODE"
  }
}
```

---

### Endpoints Detail

#### 1. System Health Check
`GET /api/v1/health`
- **Response**:
```json
{
  "status": "healthy",
  "service": "CM Intelligence Watchtower",
  "version": "1.0.0-phase1",
  "environment": "development",
  "data_mode": "DEMO_MODE",
  "database_connected": false,
  "timestamp": "2026-11-24T16:00:00Z"
}
```

#### 2. System Specifications & Capabilities
`GET /api/v1/system/info`
- **Response**:
```json
{
  "platform_name": "CM INTELLIGENCE WATCHTOWER",
  "focus_state": "Bihar",
  "system_version": "1.0.0-phase1",
  "api_version": "/api/v1",
  "environment": "development",
  "active_intelligence_modules_count": 10,
  "total_districts": 38,
  "total_departments": 44,
  "data_classification": "CONFIDENTIAL - EXECUTIVE USE ONLY (DEMO STUB)",
  "demo_mode": true,
  "capabilities": [
    "Executive Overview Analytics",
    "Multi-Department Scheme Monitoring",
    "38-District Composite Index Scoring",
    "Public Grievance Escalation Telemetry",
    "CM Directive Compliance Tracking"
  ]
}
```

#### 3. Executive Dashboard Summary
`GET /api/v1/dashboard/summary`
- **Response**: Includes `state_overview`, `kpi_metrics`, `alerts`, `recent_activities`, `quick_access_links`, `high_level_statistics`.

#### 4. Intelligence Modules Catalog
`GET /api/v1/intelligence/modules`
- **Query Params**:
  - `category` (optional, string)
- **Response**: Catalog of 10 intelligence modules with status, icon, route, highlights.

#### 5. District Performance Telemetry
`GET /api/v1/districts`
- **Query Params**:
  - `division` (optional, e.g. "Patna", "Tirhut", "Magadh")
  - `status` (optional, e.g. "EXCELLENT", "NORMAL", "NEEDS_ATTENTION", "CRITICAL")
  - `search` (optional, string)
- **Response**: All 38 districts with composite ranks, KPI scores, and division summaries.

#### 6. Single District Scorecard
`GET /api/v1/districts/{code}`
- **Path Param**: `code` (e.g. `BR-PAT` or `Patna`)

#### 7. Departmental Scorecards
`GET /api/v1/departments`
- **Query Params**:
  - `grade` (optional, e.g. "A+", "A", "B", "C")
  - `search` (optional, string)
- **Response**: 44 departments with budget allocations, expenditures, scheme counts, and performance scores.

#### 8. Single Department Detail
`GET /api/v1/departments/{code}`
- **Path Param**: `code` (e.g. `DEPT-RCD`)
