from fastapi import APIRouter
from app.api.v1.endpoints import (
    health,
    system,
    dashboard,
    modules,
    districts,
    departments,
    national_rankings,
    announcements,
    district_intelligence,
    department_intelligence,
    economic_intelligence,
    grievance_intelligence,
    media_intelligence,
    emergency_intelligence,
    financial_intelligence,
    other_states_intelligence,
    ai_intelligence,
    cm_directives,
    reports,
    security_admin,
    translation,
    events,
    law_and_order,
)

api_router = APIRouter()

# Register v1 modular endpoint routers
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(system.router, tags=["System"])
api_router.include_router(dashboard.router, tags=["Dashboard"])
api_router.include_router(modules.router, tags=["Intelligence Modules"])
api_router.include_router(districts.router, tags=["Districts"])
api_router.include_router(departments.router, tags=["Departments"])
api_router.include_router(national_rankings.router, tags=["National Ranking Intelligence"])
api_router.include_router(announcements.router, tags=["CM Announcement Intelligence"])
api_router.include_router(district_intelligence.router, tags=["District & Divisional Intelligence"])
api_router.include_router(department_intelligence.router, tags=["Departmental Intelligence"])
api_router.include_router(economic_intelligence.router, tags=["Economic & Investment Intelligence"])
api_router.include_router(grievance_intelligence.router, tags=["Public Grievance Intelligence"])
api_router.include_router(media_intelligence.router, tags=["Media & Public Issue Intelligence"])
api_router.include_router(emergency_intelligence.router, tags=["Emergency & Disaster Intelligence"])
api_router.include_router(financial_intelligence.router, tags=["Financial Intelligence"])
api_router.include_router(other_states_intelligence.router, tags=["Other States Innovation Intelligence"])
api_router.include_router(ai_intelligence.router, tags=["AI Intelligence Layer"])
api_router.include_router(cm_directives.router, tags=["CM Directives & Workflow Management"])
api_router.include_router(reports.router, tags=["Centralized Reporting Engine"])
api_router.include_router(security_admin.router, tags=["Security & Administration"])
api_router.include_router(translation.router, tags=["Language Converter"])
api_router.include_router(events.router, tags=["Upcoming Government Events"])
api_router.include_router(law_and_order.router, prefix="/law-and-order", tags=["Law & Order Watchtower"])
