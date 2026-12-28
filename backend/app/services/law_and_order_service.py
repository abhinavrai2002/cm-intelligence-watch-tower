"""
Service for Bihar CM Law & Order Watchtower.
"""

from typing import List, Dict, Any, Optional
from datetime import datetime
from app.repositories.law_and_order_data import (
    LAW_AND_ORDER_KPIS,
    PRIORITY_ALERTS_DATA,
    CRIME_TRENDS_DATA,
    CRIME_TREND_DELTA_PCT,
    DISTRICT_RESPONSES_DATA,
    DISTRICTS_38_STATUS_DATA,
)
from app.schemas.law_and_order import (
    LawAndOrderKpis,
    DistrictStatusItem,
    PriorityAlertItem,
    CrimeTrendMonth,
    DistrictResponseTime,
    LawAndOrderSummaryResponse,
    LawAndOrderActionRequest,
    LawAndOrderActionResponse,
)


class LawAndOrderService:
    def __init__(self):
        self._alerts = [dict(a) for a in PRIORITY_ALERTS_DATA]
        self._districts = [dict(d) for d in DISTRICTS_38_STATUS_DATA]
        self._kpis = dict(LAW_AND_ORDER_KPIS)

    def get_summary(self) -> LawAndOrderSummaryResponse:
        critical_count = sum(1 for d in self._districts if d["status"] == "CRITICAL")
        watch_count = sum(1 for d in self._districts if d["status"] == "WATCH")
        normal_count = sum(1 for d in self._districts if d["status"] == "NORMAL")

        return LawAndOrderSummaryResponse(
            kpis=LawAndOrderKpis(**self._kpis),
            district_statuses=[DistrictStatusItem(**d) for d in self._districts],
            priority_alerts=[PriorityAlertItem(**a) for a in self._alerts],
            crime_trends=[CrimeTrendMonth(**c) for c in CRIME_TRENDS_DATA],
            crime_trend_delta_pct=CRIME_TREND_DELTA_PCT,
            district_responses=[DistrictResponseTime(**r) for r in DISTRICT_RESPONSES_DATA],
            total_districts=len(self._districts),
            critical_districts_count=critical_count,
            watch_districts_count=watch_count,
            normal_districts_count=normal_count,
            last_synced=datetime.utcnow().isoformat() + "Z",
        )

    def get_districts(self, status: Optional[str] = None) -> List[DistrictStatusItem]:
        results = self._districts
        if status and status.upper() != "ALL":
            results = [d for d in results if d["status"] == status.upper()]
        return [DistrictStatusItem(**d) for d in results]

    def get_alerts(
        self,
        district: Optional[str] = None,
        severity: Optional[str] = None,
    ) -> List[PriorityAlertItem]:
        results = self._alerts
        if district and district.upper() != "ALL":
            results = [a for a in results if a["district"].lower() == district.lower()]
        if severity and severity.upper() != "ALL":
            results = [a for a in results if a["severity"].upper() == severity.upper()]
        return [PriorityAlertItem(**a) for a in results]

    def execute_cm_action(self, action: LawAndOrderActionRequest) -> LawAndOrderActionResponse:
        target_alert = None
        for a in self._alerts:
            if a["id"] == action.alert_id:
                target_alert = a
                break

        if not target_alert:
            return LawAndOrderActionResponse(
                success=False,
                message=f"Alert with id {action.alert_id} not found.",
                alert_id=action.alert_id,
                updated_status="UNKNOWN",
                assigned_officer=None,
                deadline=None,
            )

        if action.action_type == "ASSIGN_OFFICER" and action.assigned_officer:
            target_alert["assigned_officer"] = action.assigned_officer
            target_alert["status"] = "OFFICER_ASSIGNED"
            msg = f"Assigned officer '{action.assigned_officer}' to alert {action.alert_id}."
        elif action.action_type == "SET_DEADLINE" and action.deadline:
            target_alert["deadline"] = action.deadline
            target_alert["status"] = "DEADLINE_SCHEDULED"
            msg = f"Set resolution deadline '{action.deadline}' for alert {action.alert_id}."
        elif action.action_type == "REVIEW_STATUS":
            target_alert["status"] = "CM_REVIEWED"
            msg = f"Alert {action.alert_id} marked as CM Reviewed."
        else:
            target_alert["status"] = "ACTION_RECORDED"
            msg = f"Action {action.action_type} recorded for alert {action.alert_id}."

        return LawAndOrderActionResponse(
            success=True,
            message=msg,
            alert_id=action.alert_id,
            updated_status=target_alert["status"],
            assigned_officer=target_alert.get("assigned_officer"),
            deadline=target_alert.get("deadline"),
        )


law_and_order_service = LawAndOrderService()
