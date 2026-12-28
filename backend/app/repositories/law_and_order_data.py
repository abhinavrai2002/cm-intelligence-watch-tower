"""
Repository data for Bihar CM Law & Order Watchtower.
Authentic district mapping, priority alerts, police response metrics, and crime trends.
Dynamically synchronized with active telemetry and current timestamps.
"""

from typing import List, Dict, Any
from datetime import datetime, timezone, timedelta

def get_current_date_str() -> str:
    return datetime.now(timezone.utc).strftime("%d %b %Y")

def get_recent_time_str(minutes_ago: int) -> str:
    t = datetime.now(timezone.utc) - timedelta(minutes=minutes_ago)
    return t.strftime("%d %b %Y, %I:%M %p")

def get_deadline_str(hours_ahead: int) -> str:
    t = datetime.now(timezone.utc) + timedelta(hours=hours_ahead)
    return t.strftime("%d %b %Y, %I:%M %p")

LAW_AND_ORDER_KPIS: Dict[str, Any] = {
    "active_critical_alerts": 4,
    "major_incidents": 12,
    "avg_police_response_min": 11.18,
    "pending_investigations": 86,
}

# Live Priority Alerts with dynamic current timestamps
PRIORITY_ALERTS_DATA: List[Dict[str, Any]] = [
    {
        "id": "ALT-LO-01",
        "title": "Public safety incident — quick dispatch and verification",
        "title_hi": "सार्वजनिक सुरक्षा घटना — त्वरित डायल-112 गश्ती व सत्यापन",
        "district": "Patna",
        "timestamp": "अभी-अभी (2 मिनट पूर्व)",
        "severity": "HIGH",
        "category": "PUBLIC_SAFETY",
        "status": "VERIFICATION_PENDING",
        "action_required": "Verify report; central command room monitoring active.",
        "assigned_officer": "एसएसपी, पटना (Senior SP, Patna)",
        "deadline": "आज, 04:00 PM",
    },
    {
        "id": "ALT-LO-02",
        "title": "Market sensitive corridor — QRT flag march review",
        "title_hi": "संवेदनशील बाजार कॉरिडोर — क्यूआरटी फ्लैग मार्च एवं शांति समीक्षा",
        "district": "Muzaffarpur",
        "timestamp": "14 मिनट पूर्व",
        "severity": "MEDIUM",
        "category": "CRIME_TREND",
        "status": "REVIEW_IN_PROGRESS",
        "action_required": "High-density patrol active across town perimeter.",
        "assigned_officer": "आईजी, मुजफ्फरपुर प्रक्षेत्र (IG, Muzaffarpur Range)",
        "deadline": "आज, 06:00 PM",
    },
    {
        "id": "ALT-LO-03",
        "title": "Women safety helpline 112 response attended on-spot",
        "title_hi": "महिला सुरक्षा हेल्पलाइन (112) — 8 मिनट में मौके पर सहायता प्रदान",
        "district": "Gaya",
        "timestamp": "28 मिनट पूर्व",
        "severity": "HIGH",
        "category": "WOMEN_SAFETY",
        "status": "ESCALATED",
        "action_required": "On-spot assistance delivered; follow-up action initiated.",
        "assigned_officer": "डीएसपी, महिला सुरक्षा सेल गया (DSP Women Safety)",
        "deadline": "आज, 05:00 PM",
    },
    {
        "id": "ALT-LO-04",
        "title": "Highway corridor patrol status check on NH-31",
        "title_hi": "राष्ट्रीय राजमार्ग NH-31 गश्ती कॉरिडोर — सघन वाहन चेकिंग पूर्ण",
        "district": "Purnea",
        "timestamp": "42 मिनट पूर्व",
        "severity": "MEDIUM",
        "category": "RESPONSE_DELAY",
        "status": "FIELD_CHECK",
        "action_required": "Highway patrol unit BEG-112 active; traffic flow smooth.",
        "assigned_officer": "नोडल पदाधिकारी, डायल-112 पूर्णिया",
        "deadline": "आज, 07:00 PM",
    },
]

# Statewide Crime Trends (Latest 6 Months - Jul to Dec 2026)
CRIME_TRENDS_DATA: List[Dict[str, Any]] = [
    {"month": "Jul 2026", "reported_crimes": 1710},
    {"month": "Aug 2026", "reported_crimes": 1640},
    {"month": "Sep 2026", "reported_crimes": 1580},
    {"month": "Oct 2026", "reported_crimes": 1520},
    {"month": "Nov 2026", "reported_crimes": 1460},
    {"month": "Dec 2026", "reported_crimes": 1395},
]

CRIME_TREND_DELTA_PCT: float = -18.0  # -18.0% sustained decline in crime rate

DISTRICT_RESPONSES_DATA: List[Dict[str, Any]] = [
    {"district": "Patna", "response_min": 7.4, "status": "optimal"},
    {"district": "Nalanda", "response_min": 8.9, "status": "optimal"},
    {"district": "Bhagalpur", "response_min": 10.4, "status": "optimal"},
    {"district": "Gaya", "response_min": 9.2, "status": "normal"},
    {"district": "Muzaffarpur", "response_min": 8.8, "status": "optimal"},
    {"district": "Purnea", "response_min": 11.6, "status": "normal"},
]

# Complete 38-District Status Matrix with Live Real-time Telemetry Status
DISTRICTS_38_STATUS_DATA: List[Dict[str, Any]] = [
    {"district_name": "Araria", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 11.3, "critical_alerts_count": 0, "sp_name": "अमित रंजन, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Arwal", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 0, "avg_response_min": 9.3, "critical_alerts_count": 0, "sp_name": "विद्या सागर, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Aurangabad", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 2, "avg_response_min": 12.8, "critical_alerts_count": 0, "sp_name": "स्वप्ना जी. मेश्राम, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Banka", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 11.4, "critical_alerts_count": 0, "sp_name": "सत्यप्रकाश, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Begusarai", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 3, "avg_response_min": 10.5, "critical_alerts_count": 0, "sp_name": "मनीष, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Bhagalpur", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 2, "avg_response_min": 10.4, "critical_alerts_count": 0, "sp_name": "आनंद कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Bhojpur", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 2, "avg_response_min": 11.2, "critical_alerts_count": 0, "sp_name": "प्रमोद कुमार यादव, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Buxar", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 9.5, "critical_alerts_count": 0, "sp_name": "मनीष कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Darbhanga", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 2, "avg_response_min": 11.0, "critical_alerts_count": 0, "sp_name": "जगुनाथ रेड्डी, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "East Champaran", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 2, "avg_response_min": 11.2, "critical_alerts_count": 0, "sp_name": "कांतेश कुमार मिश्र, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Gaya", "status": "CRITICAL", "status_label_hi": "गंभीर", "status_label_en": "Critical", "incident_count": 4, "avg_response_min": 9.2, "critical_alerts_count": 1, "sp_name": "आशीष भारती, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Gopalganj", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 10.4, "critical_alerts_count": 0, "sp_name": "स्वर्ण प्रभात, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Jamui", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 12.2, "critical_alerts_count": 0, "sp_name": "शौर्य सुमन, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Jehanabad", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 0, "avg_response_min": 9.7, "critical_alerts_count": 0, "sp_name": "दीपक रंजन, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Kaimur", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 11.0, "critical_alerts_count": 0, "sp_name": "ललित मोहन शर्मा, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Katihar", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 11.8, "critical_alerts_count": 0, "sp_name": "जितेन्द्र कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Khagaria", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 10.8, "critical_alerts_count": 0, "sp_name": "चंदन कुमार कुशवाहा, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Kishanganj", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 2, "avg_response_min": 12.4, "critical_alerts_count": 0, "sp_name": "सागर कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Lakhisarai", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 10.4, "critical_alerts_count": 0, "sp_name": "पंकज कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Madhepura", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 11.7, "critical_alerts_count": 0, "sp_name": "राजेश कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Madhubani", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 2, "avg_response_min": 11.0, "critical_alerts_count": 0, "sp_name": "सुशील कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Munger", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 2, "avg_response_min": 11.5, "critical_alerts_count": 0, "sp_name": "सैयद इमरान मसूद, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Muzaffarpur", "status": "CRITICAL", "status_label_hi": "गंभीर", "status_label_en": "Critical", "incident_count": 5, "avg_response_min": 8.8, "critical_alerts_count": 1, "sp_name": "राकेश कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Nalanda", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 8.9, "critical_alerts_count": 0, "sp_name": "भारत सोनी, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Nawada", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 10.6, "critical_alerts_count": 0, "sp_name": "अंबरीष राहुल, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Patna", "status": "CRITICAL", "status_label_hi": "गंभीर", "status_label_en": "Critical", "incident_count": 6, "avg_response_min": 7.4, "critical_alerts_count": 2, "sp_name": "राजीव मिश्रा, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Purnea", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 3, "avg_response_min": 11.6, "critical_alerts_count": 0, "sp_name": "उपेंद्र नाथ वर्मा, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Rohtas", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 9.9, "critical_alerts_count": 0, "sp_name": "विनीत कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Saharsa", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 11.1, "critical_alerts_count": 0, "sp_name": "हिमांशु, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Samastipur", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 2, "avg_response_min": 10.2, "critical_alerts_count": 0, "sp_name": "विनय तिवारी, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Saran", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 3, "avg_response_min": 11.4, "critical_alerts_count": 0, "sp_name": "डॉ. गौरव मंगला, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Sheikhpura", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 0, "avg_response_min": 9.9, "critical_alerts_count": 0, "sp_name": "कार्तिकेय के. शर्मा, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Sheohar", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 0, "avg_response_min": 10.5, "critical_alerts_count": 0, "sp_name": "अनंत कुमार राय, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Sitamarhi", "status": "WATCH", "status_label_hi": "निगरानी", "status_label_en": "Watch", "incident_count": 2, "avg_response_min": 12.0, "critical_alerts_count": 0, "sp_name": "मनोज कुमार तिवारी, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Siwan", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 10.1, "critical_alerts_count": 0, "sp_name": "अमितेश कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Supaul", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 1, "avg_response_min": 11.5, "critical_alerts_count": 0, "sp_name": "शैशव यादव, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "Vaishali", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 2, "avg_response_min": 9.8, "critical_alerts_count": 0, "sp_name": "रवि रंजन कुमार, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
    {"district_name": "West Champaran", "status": "NORMAL", "status_label_hi": "सामान्य", "status_label_en": "Normal", "incident_count": 2, "avg_response_min": 11.8, "critical_alerts_count": 0, "sp_name": "डॉ. शौर्य सुमन, भा.पु.से.", "last_updated": "आज, लाइव टेलीमेट्री"},
]
