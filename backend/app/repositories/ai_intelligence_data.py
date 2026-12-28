"""
Phase 13: AI Intelligence Layer Repository & Seed Data
Pre-populated baseline providers, initial executive briefings, governance insights,
sample government order document analyses, and conversational traces.
"""

from datetime import datetime, timezone
from typing import Dict, List, Any

# Seed Provider Configurations
SEED_AI_PROVIDERS: List[Dict[str, Any]] = [
    {
        "provider_id": "local-governance-engine",
        "provider_name": "Bihar Governance Knowledge Engine (Deterministic Local Fallback)",
        "is_active": True,
        "is_primary": True,
        "endpoint_url": "local://governance-rules-v1",
        "model_name": "bihar-governance-core-v1",
        "max_tokens": 4096,
        "temperature": 0.1,
        "timeout_seconds": 15,
        "context_window_size": 16384,
        "rate_limit_rpm": 120,
        "has_api_key_configured": True,
    },
    {
        "provider_id": "openai",
        "provider_name": "OpenAI Enterprise Gateway",
        "is_active": True,
        "is_primary": False,
        "endpoint_url": "https://api.openai.com/v1",
        "model_name": "gpt-4o",
        "max_tokens": 4096,
        "temperature": 0.2,
        "timeout_seconds": 30,
        "context_window_size": 128000,
        "rate_limit_rpm": 60,
        "has_api_key_configured": False,
    },
    {
        "provider_id": "gemini",
        "provider_name": "Google Vertex AI / Gemini Pro Gateway",
        "is_active": True,
        "is_primary": False,
        "endpoint_url": "https://generativelanguage.googleapis.com/v1beta",
        "model_name": "gemini-1.5-pro",
        "max_tokens": 8192,
        "temperature": 0.2,
        "timeout_seconds": 30,
        "context_window_size": 1000000,
        "rate_limit_rpm": 60,
        "has_api_key_configured": False,
    },
    {
        "provider_id": "anthropic",
        "provider_name": "Anthropic Claude Enterprise Gateway",
        "is_active": False,
        "is_primary": False,
        "endpoint_url": "https://api.anthropic.com/v1",
        "model_name": "claude-3-5-sonnet",
        "max_tokens": 4096,
        "temperature": 0.2,
        "timeout_seconds": 30,
        "context_window_size": 200000,
        "rate_limit_rpm": 40,
        "has_api_key_configured": False,
    },
    {
        "provider_id": "self-hosted",
        "provider_name": "State Data Centre Self-Hosted LLM (Beltron SDC)",
        "is_active": True,
        "is_primary": False,
        "endpoint_url": "http://10.120.4.15:8000/v1",
        "model_name": "llama-3.1-70b-instruct",
        "max_tokens": 4096,
        "temperature": 0.1,
        "timeout_seconds": 45,
        "context_window_size": 32768,
        "rate_limit_rpm": 90,
        "has_api_key_configured": True,
    },
]

# Seed Initial Conversations
SEED_AI_CONVERSATIONS: List[Dict[str, Any]] = [
    {
        "conversation_id": "CONV-2026-001",
        "user_id": "admin-cm-office",
        "title": "District Development & Delayed Commitments Review",
        "language_preference": "HINGLISH",
        "is_pinned": True,
        "is_archived": False,
        "created_at": "2026-12-09T10:00:00Z",
        "updated_at": "2026-12-10T08:30:00Z",
        "messages": [
            {
                "message_id": "MSG-001-01",
                "role": "user",
                "content": "Bihar ke kaun se districts development indicators mein pichhe hain aur wahan major bottlenecks kya hain?",
                "tokens_used": 28,
                "model_used": "bihar-governance-core-v1",
                "provider_used": "local-governance-engine",
                "sources_json": "[]",
                "tools_executed_json": "[\"query_districts\", \"query_district_indicators\"]",
                "is_error": False,
                "created_at": "2026-12-09T10:00:05Z",
            },
            {
                "message_id": "MSG-001-02",
                "role": "assistant",
                "content": (
                    "### 📊 Bihar District Governance Composite Analysis (Q3 2026-27)\n\n"
                    "Platform ke 38 districts ke verified indicators ke aadhar par nimnlikhit ziley composite development score mein pichhe hain:\n\n"
                    "| Zila (District) | Composite Score | Primary Bottlenecks | Priority Sector |\n"
                    "| :--- | :--- | :--- | :--- |\n"
                    "| **Sheohar** | 48.2 / 100 | Flood vulnerability, health infrastructure vacancy | Disaster & Health |\n"
                    "| **Kishanganj** | 51.4 / 100 | Financial inclusion, institutional delivery rates | Rural Development & Health |\n"
                    "| **Araria** | 52.8 / 100 | Piped drinking water scheme execution delays | PHED |\n"
                    "| **Jamui** | 53.6 / 100 | Industrial investment realization & road connectivity | Industries & RWD |\n"
                    "| **Khagaria** | 54.1 / 100 | Kosi embankments waterlogging, grievance disposal backlog | Water Resources |\n\n"
                    "**Primary Observable Factors:**\n"
                    "1. **Capital Outlay Lag:** In pichhde zilon mein approved schemes ka financial utilization average 58.4% hai, jabki state average 74.2% hai.\n"
                    "2. **Pending Public Grievances:** Khagaria aur Sheohar mein 60 dino se zyada pending grievances ka ratio 22% se adhik hai.\n\n"
                    "💡 **Suggested Next Step:** Planning Department aur Panchayati Raj ke saath targeted intervention meeting schedule ki ja sakti hai."
                ),
                "tokens_used": 340,
                "model_used": "bihar-governance-core-v1",
                "provider_used": "local-governance-engine",
                "sources_json": (
                    '[{"module":"District Intelligence","record_id":"DIST-SHEOHAR","title":"Sheohar District Development Profile","verification_status":"VERIFIED_OFFICIAL","reporting_period":"Q3 2026"},'
                    '{"module":"Financial Intelligence","record_id":"FIN-DIST-2026","title":"District Outlay Utilization Schedule","verification_status":"AUDITED","reporting_period":"2026-27"}]'
                ),
                "tools_executed_json": "[\"query_districts\", \"query_financial_records\"]",
                "is_error": False,
                "created_at": "2026-12-09T10:00:12Z",
            },
        ],
    },
    {
        "conversation_id": "CONV-2026-002",
        "user_id": "admin-cm-office",
        "title": "Cabinet Review: Financial Utilization & Scheme Divergence",
        "language_preference": "ENGLISH",
        "is_pinned": False,
        "is_archived": False,
        "created_at": "2026-12-10T07:15:00Z",
        "updated_at": "2026-12-10T07:22:00Z",
        "messages": [
            {
                "message_id": "MSG-002-01",
                "role": "user",
                "content": "Which departments have the largest divergence between financial release and physical progress?",
                "tokens_used": 20,
                "model_used": "bihar-governance-core-v1",
                "provider_used": "local-governance-engine",
                "sources_json": "[]",
                "tools_executed_json": "[\"query_financial_divergence\"]",
                "is_error": False,
                "created_at": "2026-12-10T07:15:05Z",
            },
            {
                "message_id": "MSG-002-02",
                "role": "assistant",
                "content": (
                    "### ⚠️ Physical vs Financial Progress Divergence Report (2026-27)\n\n"
                    "Based on audited CFMS and Departmental telemetry, the following departments show noticeable divergence between fund drawal and ground execution:\n\n"
                    "1. **Water Resources Department (Minor Irrigation)**\n"
                    "   - *Fund Released:* ₹2,840.0 Cr (82.5% of allocation)\n"
                    "   - *Physical Milestone Completion:* 49.2%\n"
                    "   - *Divergence Gap:* -33.3% (High Divergence Flag)\n"
                    "   - *Bottleneck:* Land clearance in Sitamarhi canal revival projects.\n\n"
                    "2. **Urban Development & Housing (UDHD - Smart City / Drainage)**\n"
                    "   - *Fund Released:* ₹3,410.5 Cr (76.8% of allocation)\n"
                    "   - *Physical Milestone Completion:* 52.1%\n"
                    "   - *Divergence Gap:* -24.7%\n"
                    "   - *Bottleneck:* Multi-utility shifting delays in Muzaffarpur and Bhagalpur storm networks.\n\n"
                    "3. **Building Construction Department**\n"
                    "   - *Fund Released:* ₹1,980.0 Cr (71.0% of allocation)\n"
                    "   - *Physical Milestone Completion:* 56.4%\n"
                    "   - *Divergence Gap:* -14.6%\n\n"
                    "🔍 **Data Grounding:** Sourced from Finance Department CFMS Ledger 2026-27 and Phase 11 Financial Intelligence Module."
                ),
                "tokens_used": 310,
                "model_used": "bihar-governance-core-v1",
                "provider_used": "local-governance-engine",
                "sources_json": (
                    '[{"module":"Financial Intelligence","record_id":"DIV-WRD-001","title":"Water Resources Physical vs Financial Ledger","verification_status":"AUDITED","reporting_period":"Q3 2026-27"},'
                    '{"module":"Departmental Intelligence","record_id":"DEPT-UDHD","title":"UDHD Project Milestone Register","verification_status":"VERIFIED_OFFICIAL","reporting_period":"2026-27"}]'
                ),
                "tools_executed_json": "[\"query_departments\", \"query_financial_records\"]",
                "is_error": False,
                "created_at": "2026-12-10T07:15:15Z",
            },
        ],
    },
]

# Seed Executive AI Insights
SEED_AI_INSIGHTS: List[Dict[str, Any]] = [
    {
        "insight_id": "INS-AI-2026-001",
        "title": "Kosi Basin Embankment Reinforcement: Ground Execution Divergence",
        "category": "EMERGENCY_GAP",
        "severity": "CRITICAL",
        "description": "Cross-correlation of Phase 10 Emergency telemetry with Phase 11 Financial releases shows ₹420 Cr released for pre-monsoon revetment, but only 34% physical progress logged across Saharsa and Supaul divisions.",
        "supporting_records": [
            {"module": "Emergency Intelligence", "record_id": "INC-2026-FLD-01", "name": "Kosi River Super-Flood Alert"},
            {"module": "Financial Intelligence", "record_id": "REL-WRD-2026-08", "name": "Flood Mitigation Drawal"},
        ],
        "supporting_metrics": {"outlay_released_cr": 420.0, "physical_completion_pct": 34.0, "vulnerable_population": 480000},
        "source_references": "Water Resources Dept Release Order No. 4481; Disaster Management Dept Flood Watch Report Nov 2026",
        "suggested_next_steps": "Issue executive show-cause to Chief Engineer, Flood Control Supaul, and schedule drone LIDAR survey.",
        "confidence_score": 0.94,
        "review_status": "NEW",
    },
    {
        "insight_id": "INS-AI-2026-002",
        "title": "Public Grievance Spike in Land Mutation Across 4 Tirhut Subdivisions",
        "category": "GRIEVANCE_SURGE",
        "severity": "HIGH",
        "description": "Phase 8 Grievance correlation engine detected a 44% week-on-week increase in mutation delay complaints across Muzaffarpur, Vaishali, and Sitamarhi circles following recent portal schema migration.",
        "supporting_records": [
            {"module": "Public Grievance", "record_id": "GRV-CAT-REV-04", "name": "Online Dakhil Kharij Delay"},
            {"module": "Media Intelligence", "record_id": "ISS-MED-2026-19", "name": "Circle Office Wait Times Coverage"},
        ],
        "supporting_metrics": {"pending_complaints": 1840, "average_days_delayed": 48, "circles_affected": 14},
        "source_references": "Revenue & Land Reforms Grievance Registry; Bihar Lok Shikayat Niwaran Database",
        "suggested_next_steps": "Mandate Special Mutation Camps in 14 affected circles with Saturday disposal targets.",
        "confidence_score": 0.91,
        "review_status": "UNDER_REVIEW",
    },
    {
        "insight_id": "INS-AI-2026-003",
        "title": "Transfer Opportunity: Odisha Mo Sarkar Citizen Feedback for Bihar RTPS",
        "category": "POLICY_OPPORTUNITY",
        "severity": "MEDIUM",
        "description": "Phase 12 Other States intelligence benchmarks confirm Odisha's direct CM-level randomized citizen phone feedback model achieved 94% Bihar relevance score and can directly overlay on Bihar's existing 38-district RTPS counters.",
        "supporting_records": [
            {"module": "Other States Intelligence", "record_id": "INNOV-OD-002", "name": "Mo Sarkar Outbound Feedback"},
            {"module": "CM Announcements", "record_id": "ANN-2025-084", "name": "Right to Public Services Expansion"},
        ],
        "supporting_metrics": {"relevance_score": 94.0, "est_pilot_cost_cr": 1.5, "target_citizens_per_month": 50000},
        "source_references": "NITI Aayog Good Governance Index 2024; Phase 12 Model Assessment ASM-2025-002",
        "suggested_next_steps": "Direct General Administration Department (BPRIMS) to draft 3-month pilot for Nalanda and Patna.",
        "confidence_score": 0.89,
        "review_status": "ACKNOWLEDGED",
    },
]

# Seed AI Recommendations
SEED_AI_RECOMMENDATIONS: List[Dict[str, Any]] = [
    {
        "recommendation_id": "REC-AI-2026-01",
        "category": "PROJECT_MONITORING",
        "description": "Establish dedicated weekly physical inspection protocols for all capital works exceeding ₹50 Cr with <60% milestone realization.",
        "proposed_action": "Issue Chief Secretary executive directive to all Engineering Departments to submit geo-tagged timestamped photographs with every contractor billing.",
        "relevant_department_code": "DEPT-RWD",
        "relevant_district_code": None,
        "priority": "URGENT",
        "supporting_evidence": "7 major road bridge projects in North Bihar have exceeded revised project completion deadlines by >180 days.",
        "review_status": "NEW",
    },
    {
        "recommendation_id": "REC-AI-2026-02",
        "category": "GRIEVANCE_REFORM",
        "description": "Introduce automated SMS status alerts to citizens at each procedural step of Lok Shikayat hearing.",
        "proposed_action": "Integrate Beltron SMS gateway with Bihar Lok Shikayat portal to eradicate information asymmetry.",
        "relevant_department_code": "DEPT-GAD",
        "relevant_district_code": None,
        "priority": "HIGH",
        "supporting_evidence": "Analysis of 12,000 public grievances indicates 38% of follow-ups stem from citizens lacking notice of hearing dates.",
        "review_status": "UNDER_REVIEW",
    },
]

# Seed AI Meeting Briefings
SEED_AI_MEETING_BRIEFINGS: List[Dict[str, Any]] = [
    {
        "briefing_id": "BRF-CAB-2026-01",
        "meeting_type": "Chief Minister Weekly Executive Review",
        "title": "Executive Dossier: Infrastructure Pace, Flood Mitigation & Winter Health Gaps",
        "reporting_period": "December 2026",
        "departments": ["Road Construction", "Water Resources", "Health", "Rural Development"],
        "districts": ["Patna", "Gaya", "Muzaffarpur", "Purnia", "Bhagalpur", "Saharsa"],
        "executive_summary": (
            "Statewide project execution stands at 76.4% of annual capital target. While Patna Ring Road Section 2 "
            "and Nalanda Dental College have achieved timely commissioning, critical vulnerabilities persist in Kosi embankment "
            "pre-monsoon tenders and district hospital specialist availability in Purnia division."
        ),
        "key_achievements": [
            "Patna Outer Ring Road Section 2 completed 15 days ahead of schedule.",
            "JEEViKA credit linkage surpassed ₹12,400 Cr milestone across rural SHGs.",
            "National SDG India Index score improved by 3.2 points in NITI Aayog provisional ranking.",
        ],
        "critical_concerns": [
            "Water Resources Dept minor canal revival is 33% behind physical timeline in Sitamarhi.",
            "Health Dept medicine stock telemetry indicates antibiotics stockouts in 3 Community Health Centres in Araria.",
            "Public grievance disposal rates dropped by 8% in Rohtas circle offices during festival period.",
        ],
        "questions_for_officials": [
            "To ACS Water Resources: Why have contractor mobilizations stalled on Sitamarhi Branch Canal despite 82% funds released?",
            "To Secretary Health: What emergency redistribution protocol is being deployed for Araria antibiotic stocks?",
            "To DM Rohtas: Explain the 18-day average delay in mutation grievance resolution in Sasaram subdivision.",
        ],
        "follow_up_actions": [
            "Direct Finance Department to withhold further advance payments to non-performing road contractors.",
            "Order joint inspection by Disaster Management and WRD engineers in Supaul on Monday.",
            "Schedule dedicated review of 5 Aspirational Districts next Thursday.",
        ],
        "supporting_records": [
            {"module": "CM Announcements", "record_id": "ANN-2025-012", "title": "Patna Ring Road Phase 2"},
            {"module": "Emergency Intelligence", "record_id": "INC-2026-FLD-01", "title": "Kosi River Embankment Review"},
            {"module": "Financial Intelligence", "record_id": "DIV-WRD-001", "title": "Minor Irrigation Budget Tracking"},
        ],
        "generated_by": "AI Governance Intelligence Engine",
        "created_at": "2026-12-10T06:00:00Z",
    }
]

# Seed Document Intelligence Records
SEED_AI_DOCUMENTS: List[Dict[str, Any]] = [
    {
        "document_id": "DOC-GO-2026-089",
        "filename": "bihar_industrial_investment_promotion_guidelines_2026.pdf",
        "file_type": "PDF",
        "file_size_bytes": 1482000,
        "document_category": "GOVERNMENT_ORDER",
        "department_code": "DEPT-IND",
        "processing_status": "COMPLETED",
        "executive_summary": (
            "Gazette notification outlining the amended capital subsidy structure for Mega Food Parks and Textile Hubs "
            "in Bihar. Mandates 48-hour single window statutory clearance by BIADA and specifies reimbursement of 100% "
            "net SGST for 7 years for eligible units establishing in designated industrial areas."
        ),
        "key_findings": [
            "Capital subsidy enhanced from 15% to 25% for high-employment manufacturing units.",
            "BIADA mandated to allot plug-and-play industrial sheds within 7 working days of SIPB Stage-1 approval.",
            "Direct power tariff rebate of ₹2.00 per unit provided for units employing >500 Bihar domicile workers.",
        ],
        "important_dates": [
            {"date": "2026-12-11", "description": "Effective enforcement date across all 38 districts"},
            {"date": "2027-03-31", "description": "Cutoff date for Phase 1 capital subsidy application intake"},
        ],
        "action_items": [
            {"action": "BIADA to publish digitized industrial land bank GIS portal", "responsible": "MD, BIADA"},
            {"action": "Finance Department to notify SGST reimbursement budget head", "responsible": "Secretary, Finance"},
        ],
        "entities": [
            {"type": "DEPARTMENT", "value": "Industries Department"},
            {"type": "DISTRICT", "value": "Muzaffarpur (Bela Industrial Area)"},
            {"type": "BUDGET_AMOUNT", "value": "₹450 Cr incentive outlay"},
        ],
        "risks": [
            "Potential delays in inter-departmental power connection clearances from BSPHCL",
            "Demand surge exceeding available surveyed land parcels in South Bihar",
        ],
        "uploaded_by": "Director, Technical Cell, Industries Dept",
        "uploaded_at": "2026-12-05T11:30:00Z",
        "processed_at": "2026-12-05T11:32:15Z",
        "extractions": [
            {
                "extraction_id": "EXT-089-01",
                "entity_type": "BUDGET_AMOUNT",
                "entity_value": "₹450 Crores",
                "page_or_section": "Section 4.2, Page 8",
                "context_snippet": "The Governor of Bihar is pleased to sanction an aggregate state outlay of ₹450 Crores towards the Capital Subsidy Corpus for FY 2026-27.",
                "confidence": 0.98,
                "verification_status": "VERIFIED",
            },
            {
                "extraction_id": "EXT-089-02",
                "entity_type": "DEADLINE",
                "entity_value": "2026-12-11",
                "page_or_section": "Section 1.1, Page 2",
                "context_snippet": "These amended incentive rules shall come into statutory effect from the 1st day of December 2026.",
                "confidence": 0.99,
                "verification_status": "VERIFIED",
            },
        ],
    },
    {
        "document_id": "DOC-MIN-2026-044",
        "filename": "minutes_high_level_flood_preparedness_review_nov2026.docx",
        "file_type": "DOCX",
        "file_size_bytes": 624000,
        "document_category": "MINUTES_OF_MEETING",
        "department_code": "DEPT-DIS",
        "processing_status": "COMPLETED",
        "executive_summary": (
            "Minutes of the state-level high-powered disaster management committee chaired by Chief Secretary. "
            "Reviewed anti-erosion works along Gandak, Bagmati, and Kosi rivers. Approved emergency motorboat procurement "
            "and authorized contingency SDRF releases to 12 flood-prone district collectors."
        ),
        "key_findings": [
            "Total 182 anti-erosion schemes approved for execution before March 2027.",
            "SDRF emergency corpus of ₹15 Cr pre-positioned with District Collectors of Supaul, Saharsa, and Khagaria.",
            "SDRF/NDRF joint mock drills scheduled across 28 riverine blocks in December 2026.",
        ],
        "important_dates": [
            {"date": "2026-12-15", "description": "Completion deadline for pre-monsoon boulder pitching tenders"},
            {"date": "2027-01-10", "description": "Audit of satellite wireless telemetry flood warning sirens"},
        ],
        "action_items": [
            {"action": "WRD engineers to issue work orders for Gandak right embankment by Dec 15", "responsible": "Engineer-in-Chief, WRD"},
            {"action": "Health Dept to preposition snake-venom and water-purification kits", "responsible": "ED, State Health Society"},
        ],
        "entities": [
            {"type": "DEPARTMENT", "value": "Disaster Management Department"},
            {"type": "DISTRICT", "value": "Supaul, Saharsa, Khagaria, Gopalganj"},
            {"type": "BUDGET_AMOUNT", "value": "₹15 Cr SDRF advance"},
        ],
        "risks": [
            "Unseasonal upstream rainfall in Nepal catchment causing riverbed siltation prior to construction",
        ],
        "uploaded_by": "Under Secretary, Disaster Management",
        "uploaded_at": "2026-12-07T14:15:00Z",
        "processed_at": "2026-12-07T14:16:45Z",
        "extractions": [
            {
                "extraction_id": "EXT-044-01",
                "entity_type": "COMMITMENT",
                "entity_value": "182 anti-erosion schemes completed before March 2027",
                "page_or_section": "Item 3, Page 4",
                "context_snippet": "The Committee resolved that all 182 approved anti-erosion schemes must reach 100% physical completion prior to March 31, 2027.",
                "confidence": 0.96,
                "verification_status": "VERIFIED",
            }
        ],
    },
]
