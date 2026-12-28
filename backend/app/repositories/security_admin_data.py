"""Phase 16: Security & Administration Seed Data Repository.

CM Intelligence Watchtower — Shreesarv Governance Intelligence Platform.
Provides authentic initial data for:
- 12 Standard Roles
- 144 Granular Permissions across 16 Modules
- 8 Initial Governance Administrative Users with territorial & departmental scopes
- Active User Sessions
- Access Requests
- Immutable Audit Logs
- Security Alerts
- Data Classifications & Masking Rules
- Administrative System Settings
"""

from typing import List, Dict, Any


# ---------------------------------------------------------------------------
# 1. Standard Roles (12 Roles)
# ---------------------------------------------------------------------------
DEFAULT_ROLES: List[Dict[str, Any]] = [
    {
        "role_id": "ROLE-001",
        "role_name": "Super Administrator",
        "role_code": "SUPER_ADMIN",
        "description": "Full unconstrained administrative access across all governance modules, system configurations, and security policies.",
        "hierarchy_level": 1,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-002",
        "role_name": "System Administrator",
        "role_code": "SYSTEM_ADMIN",
        "description": "Technical operations, audit log review, session revocation, user onboarding, and security monitoring.",
        "hierarchy_level": 2,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-003",
        "role_name": "Chief Minister Office",
        "role_code": "CM_OFFICE",
        "description": "Apex executive authority: statewide synthesis, CM directive mandates, cabinet briefs, high-priority escalations.",
        "hierarchy_level": 3,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-004",
        "role_name": "Senior Executive",
        "role_code": "SENIOR_EXEC",
        "description": "Chief Secretary, Development Commissioner, and Principal Secretaries: statewide performance reviews and sign-offs.",
        "hierarchy_level": 4,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-005",
        "role_name": "Department Secretary",
        "role_code": "DEPT_SECRETARY",
        "description": "Head of line department: scheme execution, budget outlays, departmental directives, and grievance escalations.",
        "hierarchy_level": 5,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-006",
        "role_name": "Department Officer",
        "role_code": "DEPT_OFFICER",
        "description": "Nodal officer within line departments: progress reporting, milestone verification, and directive updates.",
        "hierarchy_level": 6,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-007",
        "role_name": "Divisional Administrator",
        "role_code": "DIV_ADMIN",
        "description": "Divisional Commissioner: supervision across assigned constituent districts and regional inter-department coordination.",
        "hierarchy_level": 7,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-008",
        "role_name": "District Administrator",
        "role_code": "DIST_ADMIN",
        "description": "District Magistrate & Collector: composite district index, block schemes, local grievance redressal, and emergency response.",
        "hierarchy_level": 8,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-009",
        "role_name": "District Officer",
        "role_code": "DIST_OFFICER",
        "description": "Sub-divisional and block officers: field telemetry, ground verification, and local execution.",
        "hierarchy_level": 9,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-010",
        "role_name": "Analyst",
        "role_code": "ANALYST",
        "description": "Policy research and analytical specialists: cross-module correlation, report generation, and data exports.",
        "hierarchy_level": 10,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-011",
        "role_name": "Report Viewer",
        "role_code": "REPORT_VIEWER",
        "description": "Authorized stakeholder with access to approved executive briefing dossiers and dashboards.",
        "hierarchy_level": 11,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "role_id": "ROLE-012",
        "role_name": "Read Only User",
        "role_code": "READ_ONLY",
        "description": "Restricted viewer role with baseline observation rights without export or modification capabilities.",
        "hierarchy_level": 12,
        "is_system_role": True,
        "is_active": True,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    },
]


# ---------------------------------------------------------------------------
# 2. Permissions Registry (16 Modules x 9 Actions = 144 Permissions)
# ---------------------------------------------------------------------------
MODULES_LIST: List[str] = [
    "DASHBOARD",
    "NATIONAL_RANKING",
    "ANNOUNCEMENTS",
    "DISTRICTS",
    "DIVISIONS",
    "DEPARTMENTS",
    "ECONOMIC",
    "GRIEVANCES",
    "MEDIA",
    "EMERGENCY",
    "FINANCIAL",
    "INNOVATION",
    "AI_INTELLIGENCE",
    "CM_DIRECTIVES",
    "REPORTS",
    "SECURITY_ADMIN",
]

ACTIONS_LIST: List[str] = [
    "VIEW",
    "CREATE",
    "EDIT",
    "DELETE",
    "APPROVE",
    "VERIFY",
    "EXPORT",
    "ASSIGN",
    "MANAGE",
]


def generate_permissions_registry() -> List[Dict[str, Any]]:
    perms: List[Dict[str, Any]] = []
    p_id = 1
    for mod in MODULES_LIST:
        for act in ACTIONS_LIST:
            code = f"{mod.lower()}:{act.lower()}"
            perms.append({
                "permission_id": f"PERM-{p_id:03d}",
                "module": mod,
                "action": act,
                "permission_code": code,
                "description": f"Grants permission to {act.lower()} records in {mod.replace('_', ' ').title()}",
                "created_at": "2026-01-01T00:00:00Z",
            })
            p_id += 1
    return perms


PERMISSIONS_REGISTRY = generate_permissions_registry()


# ---------------------------------------------------------------------------
# 3. Default Role-to-Permission Mappings
# ---------------------------------------------------------------------------
def generate_role_permissions_matrix() -> Dict[str, List[str]]:
    """Maps role_code to permitted permission codes."""
    all_codes = [p["permission_code"] for p in PERMISSIONS_REGISTRY]
    
    # Super Admin gets everything
    super_admin_perms = all_codes.copy()
    
    # System Admin gets all except executive directive approval
    sys_admin_perms = [c for c in all_codes if not c.endswith(":approve") or "security" in c]
    
    # CM Office gets executive powers across all modules
    cm_office_perms = [
        c for c in all_codes 
        if not c.startswith("security_admin:delete") and not c.startswith("security_admin:manage")
    ]
    
    # Senior Exec: View, Approve, Verify, Export, Assign on governance modules
    senior_exec_perms = [
        c for c in all_codes
        if any(c.endswith(f":{a}") for a in ["view", "approve", "verify", "export", "assign", "create", "edit"])
        and not c.startswith("security_admin")
    ]
    
    # Department Secretary: Full manage on DEPARTMENTS, FINANCIAL, CM_DIRECTIVES, GRIEVANCES
    dept_sec_perms = [
        c for c in all_codes
        if any(c.startswith(f"{m.lower()}:") for m in ["departments", "financial", "cm_directives", "grievances", "announcements", "dashboard", "reports"])
        and not c.startswith("security_admin")
    ]
    
    # District Admin: Full on DISTRICTS, EMERGENCY, GRIEVANCES, CM_DIRECTIVES
    dist_admin_perms = [
        c for c in all_codes
        if any(c.startswith(f"{m.lower()}:") for m in ["districts", "emergency", "grievances", "cm_directives", "dashboard", "reports"])
        and not c.startswith("security_admin")
    ]
    
    # Analyst: View & Export across all analytical modules
    analyst_perms = [
        c for c in all_codes
        if any(c.endswith(f":{a}") for a in ["view", "export"])
        and not c.startswith("security_admin")
    ]
    
    # Read Only: View only
    read_only_perms = [
        c for c in all_codes
        if c.endswith(":view") and not c.startswith("security_admin")
    ]

    return {
        "SUPER_ADMIN": super_admin_perms,
        "SYSTEM_ADMIN": sys_admin_perms,
        "CM_OFFICE": cm_office_perms,
        "SENIOR_EXEC": senior_exec_perms,
        "DEPT_SECRETARY": dept_sec_perms,
        "DEPT_OFFICER": [c for c in dept_sec_perms if not c.endswith(":approve")],
        "DIV_ADMIN": [c for c in dist_admin_perms if not c.endswith(":delete")],
        "DIST_ADMIN": dist_admin_perms,
        "DIST_OFFICER": [c for c in dist_admin_perms if any(c.endswith(f":{a}") for a in ["view", "create", "edit", "verify"])],
        "ANALYST": analyst_perms,
        "REPORT_VIEWER": [c for c in all_codes if c.startswith("reports:view") or c.startswith("reports:export") or c == "dashboard:view"],
        "READ_ONLY": read_only_perms,
    }


ROLE_PERMISSIONS_MAP = generate_role_permissions_matrix()


# ---------------------------------------------------------------------------
# 4. Initial Governance Administrative Users (8 Users)
# ---------------------------------------------------------------------------
INITIAL_USERS: List[Dict[str, Any]] = [
    {
        "user_id": "USR-001",
        "username": "siddhartha.ias",
        "email": "dr.siddhartha@bihar.gov.in",
        "full_name": "Dr. S. Siddhartha, IAS",
        "phone": "+91 94311 00001",
        "designation": "Principal Secretary to Hon'ble Chief Minister",
        "department_id": "DEPT-CABINET",
        "department_name": "Cabinet Secretariat Department",
        "assigned_division_id": None,
        "assigned_district_id": None,
        "assigned_district_name": None,
        "access_scope": "STATEWIDE",
        "account_status": "ACTIVE",
        "failed_login_attempts": 0,
        "is_superadmin": False,
        "roles": [
            {"role_id": "ROLE-003", "role_name": "Chief Minister Office", "role_code": "CM_OFFICE", "hierarchy_level": 3},
            {"role_id": "ROLE-004", "role_name": "Senior Executive", "role_code": "SENIOR_EXEC", "hierarchy_level": 4},
        ],
        "last_login_at": "2026-12-10T08:15:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-12-10T08:15:00Z",
    },
    {
        "user_id": "USR-002",
        "username": "skverma.admin",
        "email": "sk.verma@bihar.gov.in",
        "full_name": "S.K. Verma, ITS",
        "phone": "+91 94311 00002",
        "designation": "State Informatics Officer & Security Chief",
        "department_id": "DEPT-IT",
        "department_name": "Information Technology Department",
        "assigned_division_id": None,
        "assigned_district_id": None,
        "assigned_district_name": None,
        "access_scope": "STATEWIDE",
        "account_status": "ACTIVE",
        "failed_login_attempts": 0,
        "is_superadmin": True,
        "roles": [
            {"role_id": "ROLE-001", "role_name": "Super Administrator", "role_code": "SUPER_ADMIN", "hierarchy_level": 1},
            {"role_id": "ROLE-002", "role_name": "System Administrator", "role_code": "SYSTEM_ADMIN", "hierarchy_level": 2},
        ],
        "last_login_at": "2026-12-10T09:00:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-12-10T09:00:00Z",
    },
    {
        "user_id": "USR-003",
        "username": "dm.patna",
        "email": "dm.patna@bihar.gov.in",
        "full_name": "Dr. Chandrashekhar Singh, IAS",
        "phone": "+91 94311 00003",
        "designation": "District Magistrate & Collector, Patna",
        "department_id": "DEPT-REVENUE",
        "department_name": "Revenue and Land Reforms Department",
        "assigned_division_id": "DIV-PATNA",
        "assigned_district_id": "DIST-PATNA",
        "assigned_district_name": "Patna",
        "access_scope": "DISTRICT",
        "account_status": "ACTIVE",
        "failed_login_attempts": 0,
        "is_superadmin": False,
        "roles": [
            {"role_id": "ROLE-008", "role_name": "District Administrator", "role_code": "DIST_ADMIN", "hierarchy_level": 8},
        ],
        "last_login_at": "2026-12-10T07:45:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-12-10T07:45:00Z",
    },
    {
        "user_id": "USR-004",
        "username": "pratyaya.amrit",
        "email": "pratyaya.amrit@bihar.gov.in",
        "full_name": "Pratyaya Amrit, IAS",
        "phone": "+91 94311 00004",
        "designation": "Additional Chief Secretary, Health & Disaster Management",
        "department_id": "DEPT-HEALTH",
        "department_name": "Health Department",
        "assigned_division_id": None,
        "assigned_district_id": None,
        "assigned_district_name": None,
        "access_scope": "DEPARTMENT",
        "account_status": "ACTIVE",
        "failed_login_attempts": 0,
        "is_superadmin": False,
        "roles": [
            {"role_id": "ROLE-005", "role_name": "Department Secretary", "role_code": "DEPT_SECRETARY", "hierarchy_level": 5},
        ],
        "last_login_at": "2026-12-09T18:20:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-12-09T18:20:00Z",
    },
    {
        "user_id": "USR-005",
        "username": "comm.tirhut",
        "email": "comm.tirhut@bihar.gov.in",
        "full_name": "Rahul Kumar, IAS",
        "phone": "+91 94311 00005",
        "designation": "Divisional Commissioner, Tirhut Division",
        "department_id": "DEPT-GENERAL-ADMIN",
        "department_name": "General Administration Department",
        "assigned_division_id": "DIV-TIRHUT",
        "assigned_district_id": None,
        "assigned_district_name": None,
        "access_scope": "DIVISION",
        "account_status": "ACTIVE",
        "failed_login_attempts": 0,
        "is_superadmin": False,
        "roles": [
            {"role_id": "ROLE-007", "role_name": "Divisional Administrator", "role_code": "DIV_ADMIN", "hierarchy_level": 7},
        ],
        "last_login_at": "2026-12-10T06:30:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-12-10T06:30:00Z",
    },
    {
        "user_id": "USR-006",
        "username": "ananya.analyst",
        "email": "ananya.sen@bvm.bihar.gov.in",
        "full_name": "Ananya Sen",
        "phone": "+91 94311 00006",
        "designation": "Lead Policy Analyst, Bihar Vikas Mission",
        "department_id": "DEPT-PLANNING",
        "department_name": "Planning and Development Department",
        "assigned_division_id": None,
        "assigned_district_id": None,
        "assigned_district_name": None,
        "access_scope": "STATEWIDE",
        "account_status": "ACTIVE",
        "failed_login_attempts": 0,
        "is_superadmin": False,
        "roles": [
            {"role_id": "ROLE-010", "role_name": "Analyst", "role_code": "ANALYST", "hierarchy_level": 10},
        ],
        "last_login_at": "2026-12-10T08:50:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-12-10T08:50:00Z",
    },
    {
        "user_id": "USR-007",
        "username": "nodal.gaya",
        "email": "rp.choudhary@bihar.gov.in",
        "full_name": "R.P. Choudhary, BAS",
        "phone": "+91 94311 00007",
        "designation": "Sub-Divisional Public Grievance Officer, Gaya",
        "department_id": "DEPT-BPGRA",
        "department_name": "Public Grievance Redressal Department",
        "assigned_division_id": "DIV-MAGADH",
        "assigned_district_id": "DIST-GAYA",
        "assigned_district_name": "Gaya",
        "access_scope": "DISTRICT",
        "account_status": "LOCKED",
        "failed_login_attempts": 5,
        "is_superadmin": False,
        "roles": [
            {"role_id": "ROLE-009", "role_name": "District Officer", "role_code": "DIST_OFFICER", "hierarchy_level": 9},
        ],
        "last_login_at": "2026-12-09T14:10:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-12-09T14:30:00Z",
    },
    {
        "user_id": "USR-008",
        "username": "treasury.officer",
        "email": "manoj.sinha@bihar.gov.in",
        "full_name": "Manoj K. Sinha",
        "phone": "+91 94311 00008",
        "designation": "State Treasury Officer, Finance Department",
        "department_id": "DEPT-FINANCE",
        "department_name": "Finance Department",
        "assigned_division_id": None,
        "assigned_district_id": None,
        "assigned_district_name": None,
        "access_scope": "DEPARTMENT",
        "account_status": "INACTIVE",
        "failed_login_attempts": 0,
        "is_superadmin": False,
        "roles": [
            {"role_id": "ROLE-006", "role_name": "Department Officer", "role_code": "DEPT_OFFICER", "hierarchy_level": 6},
        ],
        "last_login_at": "2026-11-25T11:00:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-12-05T10:00:00Z",
    },
]


# ---------------------------------------------------------------------------
# 5. Active User Sessions
# ---------------------------------------------------------------------------
INITIAL_SESSIONS: List[Dict[str, Any]] = [
    {
        "session_id": "SESS-001",
        "user_id": "USR-001",
        "username": "siddhartha.ias",
        "full_name": "Dr. S. Siddhartha, IAS",
        "ip_address": "10.15.2.45",
        "device_info": "NIC Secure Terminal / Chrome 124 (macOS)",
        "session_status": "ACTIVE",
        "login_at": "2026-12-10T08:15:00Z",
        "last_active_at": "2026-12-10T09:12:00Z",
        "expires_at": "2026-12-10T16:15:00Z",
        "is_current": True,
    },
    {
        "session_id": "SESS-002",
        "user_id": "USR-002",
        "username": "skverma.admin",
        "full_name": "S.K. Verma, ITS",
        "ip_address": "10.15.1.10",
        "device_info": "State Data Center Ops Console / Firefox 126 (Linux)",
        "session_status": "ACTIVE",
        "login_at": "2026-12-10T09:00:00Z",
        "last_active_at": "2026-12-10T09:14:00Z",
        "expires_at": "2026-12-10T17:00:00Z",
        "is_current": False,
    },
    {
        "session_id": "SESS-003",
        "user_id": "USR-003",
        "username": "dm.patna",
        "full_name": "Dr. Chandrashekhar Singh, IAS",
        "ip_address": "10.22.4.101",
        "device_info": "Collectorate LAN / Chrome 124 (Windows 11)",
        "session_status": "ACTIVE",
        "login_at": "2026-12-10T07:45:00Z",
        "last_active_at": "2026-12-10T09:05:00Z",
        "expires_at": "2026-12-10T15:45:00Z",
        "is_current": False,
    },
    {
        "session_id": "SESS-004",
        "user_id": "USR-006",
        "username": "ananya.analyst",
        "full_name": "Ananya Sen",
        "ip_address": "10.15.3.88",
        "device_info": "BVM Workstation / Safari 17.4 (macOS)",
        "session_status": "ACTIVE",
        "login_at": "2026-12-10T08:50:00Z",
        "last_active_at": "2026-12-10T09:10:00Z",
        "expires_at": "2026-12-10T16:50:00Z",
        "is_current": False,
    },
]


# ---------------------------------------------------------------------------
# 6. Access Requests
# ---------------------------------------------------------------------------
INITIAL_ACCESS_REQUESTS: List[Dict[str, Any]] = [
    {
        "request_id": "REQ-2026-001",
        "user_id": "USR-003",
        "username": "dm.patna",
        "full_name": "Dr. Chandrashekhar Singh, IAS",
        "request_type": "TEMPORARY_PERMISSION",
        "requested_role_id": None,
        "requested_role_name": "Temporary Statewide Barrage Telemetry Exporter",
        "requested_scope": {"module": "EMERGENCY", "action": "EXPORT", "duration": "14 days"},
        "reason": "Indrapuri & Birpur barrage catchment discharge reconciliation for Patna flood management committee.",
        "status": "PENDING",
        "reviewed_by": None,
        "reviewed_at": None,
        "review_notes": None,
        "expires_at": "2026-12-24T23:59:59Z",
        "created_at": "2026-12-10T07:50:00Z",
        "updated_at": "2026-12-10T07:50:00Z",
    },
    {
        "request_id": "REQ-2026-002",
        "user_id": "USR-006",
        "username": "ananya.analyst",
        "full_name": "Ananya Sen",
        "request_type": "MODULE_ACCESS",
        "requested_role_id": None,
        "requested_role_name": "CFMS Granular Spend Audit Module",
        "requested_scope": {"module": "FINANCIAL", "action": "VIEW_CONFIDENTIAL"},
        "reason": "Quarterly GSDP vs Capex efficiency correlation modeling for BVM policy advisory dossier.",
        "status": "APPROVED",
        "reviewed_by": "Dr. S. Siddhartha, IAS",
        "reviewed_at": "2026-12-09T16:00:00Z",
        "review_notes": "Granted for Q3 economic review compilation. Read-only verified.",
        "expires_at": "2026-12-31T23:59:59Z",
        "created_at": "2026-12-09T11:20:00Z",
        "updated_at": "2026-12-09T16:00:00Z",
    },
    {
        "request_id": "REQ-2026-003",
        "user_id": "USR-007",
        "username": "nodal.gaya",
        "full_name": "R.P. Choudhary, BAS",
        "request_type": "ROLE_ELEVATION",
        "requested_role_id": "ROLE-008",
        "requested_role_name": "District Administrator",
        "requested_scope": {"district_id": "DIST-GAYA"},
        "reason": "Temporary charge during DM annual leave for statutory BPGRA clearance sign-off.",
        "status": "PENDING",
        "reviewed_by": None,
        "reviewed_at": None,
        "review_notes": None,
        "expires_at": "2026-12-20T23:59:59Z",
        "created_at": "2026-12-09T15:00:00Z",
        "updated_at": "2026-12-09T15:00:00Z",
    },
    {
        "request_id": "REQ-2026-004",
        "user_id": "USR-005",
        "username": "comm.tirhut",
        "full_name": "Rahul Kumar, IAS",
        "request_type": "DISTRICT_ACCESS",
        "requested_role_id": None,
        "requested_role_name": "Adjacent Division Cross-Audit Access",
        "requested_scope": {"division_id": "DIV-SARAN"},
        "reason": "Gandak river basin inter-district embankment coordination across Muzaffarpur and Gopalganj.",
        "status": "PENDING",
        "reviewed_by": None,
        "reviewed_at": None,
        "review_notes": None,
        "expires_at": "2026-12-15T23:59:59Z",
        "created_at": "2026-12-10T08:00:00Z",
        "updated_at": "2026-12-10T08:00:00Z",
    },
]


# ---------------------------------------------------------------------------
# 7. Immutable Audit Logs
# ---------------------------------------------------------------------------
INITIAL_AUDIT_LOGS: List[Dict[str, Any]] = [
    {
        "log_id": "AUD-2026-1001",
        "actor_id": "USR-001",
        "actor_name": "Dr. S. Siddhartha, IAS",
        "actor_role": "CM_OFFICE",
        "action": "DIRECTIVE_SIGN_OFF",
        "module": "CM_DIRECTIVES",
        "target_id": "DIR-2026-001",
        "target_type": "CMDirective",
        "ip_address": "10.15.2.45",
        "severity": "HIGH",
        "action_result": "SUCCESS",
        "metadata_payload": {"directive_title": "Patna Metro Ph-1 Priority Corridor", "status": "VERIFIED_COMPLETED"},
        "timestamp": "2026-12-10T08:20:00Z",
    },
    {
        "log_id": "AUD-2026-1002",
        "actor_id": "USR-002",
        "actor_name": "S.K. Verma, ITS",
        "actor_role": "SUPER_ADMIN",
        "action": "USER_UPDATE",
        "module": "SECURITY_ADMIN",
        "target_id": "USR-007",
        "target_type": "UserAccount",
        "ip_address": "10.15.1.10",
        "severity": "MEDIUM",
        "action_result": "SUCCESS",
        "metadata_payload": {"field": "account_status", "old": "ACTIVE", "new": "LOCKED", "reason": "Failed login threshold exceeded"},
        "timestamp": "2026-12-09T14:30:00Z",
    },
    {
        "log_id": "AUD-2026-1003",
        "actor_id": "USR-006",
        "actor_name": "Ananya Sen",
        "actor_role": "ANALYST",
        "action": "DATA_EXPORT",
        "module": "REPORTS",
        "target_id": "REP-2026-001",
        "target_type": "ReportDossier",
        "ip_address": "10.15.3.88",
        "severity": "LOW",
        "action_result": "SUCCESS",
        "metadata_payload": {"format": "CSV", "file_name": "REP-2026-001.csv", "rows": 184},
        "timestamp": "2026-12-10T08:55:00Z",
    },
    {
        "log_id": "AUD-2026-1004",
        "actor_id": "USR-007",
        "actor_name": "R.P. Choudhary, BAS",
        "actor_role": "DIST_OFFICER",
        "action": "FAILED_LOGIN",
        "module": "SECURITY_ADMIN",
        "target_id": "USR-007",
        "target_type": "AuthenticationSession",
        "ip_address": "10.45.18.99",
        "severity": "HIGH",
        "action_result": "DENIED",
        "metadata_payload": {"attempts": 5, "lockout_triggered": True},
        "timestamp": "2026-12-09T14:28:00Z",
    },
    {
        "log_id": "AUD-2026-1005",
        "actor_id": "USR-002",
        "actor_name": "S.K. Verma, ITS",
        "actor_role": "SUPER_ADMIN",
        "action": "CONFIG_CHANGE",
        "module": "SECURITY_ADMIN",
        "target_id": "SET-PASS-POLICY",
        "target_type": "SystemSetting",
        "ip_address": "10.15.1.10",
        "severity": "MEDIUM",
        "action_result": "SUCCESS",
        "metadata_payload": {"setting_key": "auth.session_timeout_minutes", "new_value": 30},
        "timestamp": "2026-12-08T11:00:00Z",
    },
]


# ---------------------------------------------------------------------------
# 8. Security Alerts
# ---------------------------------------------------------------------------
INITIAL_SECURITY_ALERTS: List[Dict[str, Any]] = [
    {
        "alert_id": "SEC-ALT-001",
        "alert_type": "FAILED_LOGINS_THRESHOLD",
        "severity": "HIGH",
        "alert_status": "OPEN",
        "user_id": "USR-007",
        "username": "nodal.gaya",
        "module": "SECURITY_ADMIN",
        "description": "5 consecutive failed authentication attempts detected from IP 10.45.18.99. Account automatically locked by policy.",
        "incident_data": {"ip": "10.45.18.99", "failed_count": 5, "user_agent": "Mozilla/5.0 Windows NT 10.0"},
        "investigation_notes": "Officer reported forgotten credential after system upgrade. Pending password reset verification by admin.",
        "resolved_by": None,
        "resolved_at": None,
        "created_at": "2026-12-09T14:30:00Z",
        "updated_at": "2026-12-09T14:30:00Z",
    },
    {
        "alert_id": "SEC-ALT-002",
        "alert_type": "UNAUTHORIZED_SCOPE_ACCESS_ATTEMPT",
        "severity": "CRITICAL",
        "alert_status": "INVESTIGATING",
        "user_id": "USR-003",
        "username": "dm.patna",
        "module": "FINANCIAL",
        "description": "Attempt to query unassigned district treasury records (DIST-GAYA, DIST-ROHTAS) without multi-district scope authorization.",
        "incident_data": {"target_districts": ["DIST-GAYA", "DIST-ROHTAS"], "user_scope": "DIST-PATNA"},
        "investigation_notes": "Under review with IT Security Desk. Query originated from automated dashboard prefetch script.",
        "resolved_by": "S.K. Verma, ITS",
        "resolved_at": None,
        "created_at": "2026-12-10T07:48:00Z",
        "updated_at": "2026-12-10T08:10:00Z",
    },
    {
        "alert_id": "SEC-ALT-003",
        "alert_type": "ELEVATED_PRIVILEGE_REQUEST",
        "severity": "MEDIUM",
        "alert_status": "OPEN",
        "user_id": "USR-007",
        "username": "nodal.gaya",
        "module": "SECURITY_ADMIN",
        "description": "User requested role elevation to District Administrator (ROLE-008) while current status is locked.",
        "incident_data": {"requested_role": "ROLE-008", "current_role": "ROLE-009"},
        "investigation_notes": "Requires identity verification prior to review.",
        "resolved_by": None,
        "resolved_at": None,
        "created_at": "2026-12-09T15:02:00Z",
        "updated_at": "2026-12-09T15:02:00Z",
    },
]


# ---------------------------------------------------------------------------
# 9. Data Classifications & Privacy Controls
# ---------------------------------------------------------------------------
INITIAL_DATA_CLASSIFICATIONS: List[Dict[str, Any]] = [
    {
        "classification_id": "CLS-001",
        "module": "GRIEVANCES",
        "entity_type": "PublicGrievanceRecord",
        "field_or_record_identifier": "complainant_mobile_and_aadhaar",
        "classification_level": "CONFIDENTIAL",
        "masking_rule": "MASK_PARTIAL",
        "export_restricted": True,
        "description": "Citizen PII (phone number masked as XXXXXX1234, Aadhaar masked as XXXX-XXXX-9876) protected per DPDP Act.",
        "updated_by": "System Administrator",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "classification_id": "CLS-002",
        "module": "FINANCIAL",
        "entity_type": "TreasuryAccount",
        "field_or_record_identifier": "sna_bank_account_number",
        "classification_level": "RESTRICTED",
        "masking_rule": "MASK_FULL",
        "export_restricted": True,
        "description": "Single Nodal Account (SNA) commercial bank account details masked except for verified Finance Department secretaries.",
        "updated_by": "System Administrator",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "classification_id": "CLS-003",
        "module": "CM_DIRECTIVES",
        "entity_type": "CMDirective",
        "field_or_record_identifier": "confidential_cabinet_action_minutes",
        "classification_level": "RESTRICTED",
        "masking_rule": "NONE",
        "export_restricted": True,
        "description": "In-camera Cabinet discussion notes restricted to CM_OFFICE and SENIOR_EXEC roles.",
        "updated_by": "System Administrator",
        "updated_at": "2026-01-01T00:00:00Z",
    },
    {
        "classification_id": "CLS-004",
        "module": "NATIONAL_RANKING",
        "entity_type": "IndexData",
        "field_or_record_identifier": "state_composite_score",
        "classification_level": "PUBLIC",
        "masking_rule": "NONE",
        "export_restricted": False,
        "description": "NITI Aayog published state ranks and SDG indicators accessible for open public reporting.",
        "updated_by": "System Administrator",
        "updated_at": "2026-01-01T00:00:00Z",
    },
]


# ---------------------------------------------------------------------------
# 10. System Administration Settings
# ---------------------------------------------------------------------------
INITIAL_SYSTEM_SETTINGS: List[Dict[str, Any]] = [
    {
        "setting_id": "SET-001",
        "category": "SECURITY",
        "setting_key": "security.session_timeout_minutes",
        "setting_value": 30,
        "description": "Inactivity threshold in minutes before executive user session token is revoked.",
        "is_sensitive": False,
        "updated_by": "S.K. Verma, ITS",
        "updated_at": "2026-12-05T00:00:00Z",
    },
    {
        "setting_id": "SET-002",
        "category": "SECURITY",
        "setting_key": "security.max_failed_logins",
        "setting_value": 5,
        "description": "Maximum failed login attempts before account enters LOCKED status.",
        "is_sensitive": False,
        "updated_by": "S.K. Verma, ITS",
        "updated_at": "2026-12-05T00:00:00Z",
    },
    {
        "setting_id": "SET-003",
        "category": "AUTHENTICATION",
        "setting_key": "auth.require_mfa_for_roles",
        "setting_value": ["SUPER_ADMIN", "SYSTEM_ADMIN", "CM_OFFICE"],
        "description": "Mandatory Two-Factor Authentication (SMS OTP / Authenticator) for high-privilege roles.",
        "is_sensitive": False,
        "updated_by": "S.K. Verma, ITS",
        "updated_at": "2026-12-05T00:00:00Z",
    },
    {
        "setting_id": "SET-004",
        "category": "PASSWORD_POLICY",
        "setting_key": "password.policy_rules",
        "setting_value": {
            "min_length": 12,
            "require_digits": True,
            "require_special": True,
            "require_uppercase": True,
            "max_age_days": 90,
            "prevent_last_passwords": 5
        },
        "description": "Official NIC / CERT-In compliant password complexity rules.",
        "is_sensitive": False,
        "updated_by": "S.K. Verma, ITS",
        "updated_at": "2026-12-05T00:00:00Z",
    },
    {
        "setting_id": "SET-005",
        "category": "AUDIT_POLICY",
        "setting_key": "audit.immutable_retention_years",
        "setting_value": 7,
        "description": "Statutory audit trail retention requirement in years before archiving.",
        "is_sensitive": False,
        "updated_by": "S.K. Verma, ITS",
        "updated_at": "2026-12-05T00:00:00Z",
    },
    {
        "setting_id": "SET-006",
        "category": "GOVERNANCE",
        "setting_key": "governance.default_state_name",
        "setting_value": "Bihar",
        "description": "State territorial identifier for multi-module intelligence collation.",
        "is_sensitive": False,
        "updated_by": "S.K. Verma, ITS",
        "updated_at": "2026-12-05T00:00:00Z",
    },
]
