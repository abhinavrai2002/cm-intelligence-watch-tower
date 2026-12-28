"""
Centralized Dashboard Knowledge Base for Bihar CM Governance Watchtower.
This is the single source of truth for the AI Chatbot / Copilot regarding
all pages, sections, buttons, functions, forms, inputs, charts, tables,
filters, settings, workflows, and operations across the entire application.

Designed for natural multi-lingual understanding across English, Hindi, and Hinglish.
Easily extensible as new pages or components are added.
"""

from typing import Dict, List, Any, Optional
import re


# ==============================================================================
# 1. CORE PLATFORM PROFILE & ARCHITECTURE
# ==============================================================================
PLATFORM_METADATA = {
    "name_en": "Chief Minister's Governance Intelligence Watchtower (Bihar)",
    "name_hi": "मुख्यमंत्रित्व बिहार अभिशासन • उच्चस्तरीय राज्य निर्णय प्रणाली",
    "version": "1.0.0-phase13-production",
    "leadership": {
        "chief_minister": "माननीय मुख्यमंत्री श्री सम्राट चौधरी (Shri Samrat Choudhary)",
        "office": "मुख्यमंत्री सचिवालय (Chief Minister's Secretariat), 4 Deshratna Marg / Old Secretariat, Patna",
        "target_audience": "Chief Minister, Chief Secretary, Principal Secretaries, Departmental Heads, and District Magistrates (DMs)",
    },
    "scale_and_scope": {
        "districts_tracked": 38,
        "administrative_divisions": 9,
        "state_secretariat_departments": 44,
        "total_cm_announcements": 512,
        "active_projects": 428,
        "state_budget_outlay": "₹2,76,465 Crore (FY 2026-27)",
        "law_and_order_units": "1479 GPS live patrol vehicles, Bihar Police Headquarters, STF & Dial-112",
        "disaster_monitoring": "Ganga, Kosi, Gandak, Sone river basins, 12 critical flood districts",
    },
    "core_purpose_en": (
        "The Bihar CM Governance Intelligence Watchtower is an executive command, control, and decision-support "
        "platform designed for high-level governance monitoring. It unifies real-time telemetry across 10 strategic "
        "pillars: National Rankings, Law & Order, CM Directives/Announcements, Economy, Finance, District Governance, "
        "Departmental Performance, Public Grievances, Media/Citizen Sentiment, and Other States Innovations."
    ),
    "core_purpose_hi": (
        "मुख्यमंत्रित्व बिहार अभिशासन वॉचटावर माननीय मुख्यमंत्री और शीर्ष प्रशासनिक नेतृत्व हेतु एक उच्चस्तरीय "
        "कमांड एवं निर्णय-समर्थन प्रणाली है। यह 38 जिलों, 44 विभागों, 512 सीएम घोषणाओं, ₹2.76 लाख करोड़ के राज्य बजट, "
        "विधि-व्यवस्था, बाढ़ आपदा प्रबंधन और नागरिक शिकायतों की रियल-टाइम टेलीमेट्री को एक एकीकृत स्क्रीन पर प्रस्तुत करता है।"
    ),
}


# ==============================================================================
# 2. ALL DASHBOARD PAGES & ROUTES REGISTRY
# ==============================================================================
DASHBOARD_PAGES: Dict[str, Dict[str, Any]] = {
    "/": {
        "route": "/",
        "name_en": "Main Executive Command Poster / Home Dashboard",
        "name_hi": "मुख्य कार्यकारी पोस्टर डैशबोर्ड (होम)",
        "module": "Core Command & Control",
        "purpose_en": (
            "The primary unified executive view. Features a dual-mode layout (View 1: Strategic Poster & View 2: Operational Watchtower). "
            "Presents top-level KPIs, CM announcements within 48 hours, departmental performance bars, modern GIS flood/river map, "
            "automated live breaking news, fiscal/growth indicators, and full-height Bihar Police Law & Order watchtower."
        ),
        "purpose_hi": (
            "मुख्य एकीकृत कार्यकारी पृष्ठ। इसमें व्यू 1 (नीतिगत पोस्टर) एवं व्यू 2 (परिचालन वॉचटावर) उपलब्ध हैं। "
            "यह शीर्ष 5 केपीआई कार्ड, 2 दिन की ताज़ा सीएम घोषणाएं, 44 विभागों का व्यय बार, आधुनिक जीआईएस नदी मैप, "
            "ऑटोमेटेड 30s लाइव ब्रेकिंग न्यूज़, राजकोषीय स्थिति और बिहार पुलिस वॉचटावर को एक साथ दिखाता है।"
        ),
        "key_sections": [
            "Top Executive Header (V2TopHeader) with live telemetry badge, language toggle, and kiosk full-screen button",
            "Section A (Left): Left Navigation Sidebar (12 modules + Helpdesk dock), Official CM Portrait (V2LeaderCard), and Recent 48h CM Announcements (V2LatestCmAnnouncementsPanel)",
            "Section B1 (Center Top): 5 Strategic KPI Cards (Announcements, Active, On Schedule, Delayed, Not Started)",
            "Section B2 (Center Middle): 44-Department Budget Utilization Tracker (V2DepartmentPerformance) and Modern GIS River & Flood Map (V2FloodEmergencyPanel & Bihar3DRiversDisasterMap)",
            "Section B3 (Center Lower): Live Desk Switcher with 🔴 Bihar Live Breaking News (V2TrendingTopicsPanel), 📊 Fiscal Status & District Growth (V2FiscalStatusPanel & V2DistrictGrowthPanels), and Split View",
            "Section C (Right Rail): Full-Height Bihar Police & Law and Order Watchtower (V2LawAndOrderRightRailPanel) with 1479 GPS vehicles, Dial-112 metrics, and live incident stream",
            "Lower Section 2.4: Dedicated Bihar Police Headquarters STF & Dial-112 Command Section (LawAndOrderWatchtowerSection)",
            "Lower Section 2.5: Upcoming Bihar Government Events & Programs Spotlight (UpcomingGovtEventsSection) with 8 state-level scheduled programs",
            "Lower Section 3: Bottom Full-Width Multi-Platform Social Media Watchtower Strip (V2SocialMediaWatchtower) tracking X, FB, YT, and IG sentiment",
        ],
    },
    "/national-ranking": {
        "route": "/national-ranking",
        "name_en": "Module 1: National Ranking & NITI Aayog Intelligence",
        "name_hi": "मॉड्यूल 1: राष्ट्रीय रैंकिंग एवं नीति आयोग अभिशासन",
        "module": "Module 1",
        "purpose_en": (
            "Tracks Bihar's standing across national governance indices including NITI Aayog SDG India Index, "
            "Good Governance Index (GGI), Ease of Doing Business, and Aspirational Districts delta rankings. "
            "Displays comparative bar graphs, sector movements, and historical delta trajectories."
        ),
        "purpose_hi": (
            "नीति आयोग सतत विकास लक्ष्य (SDG) सूचकांक, सुशासन सूचकांक (GGI) और आकांक्षी जिला डेल्टा रैंकिंग में बिहार की "
            "स्थिति का विश्लेषण करता है। इसमें राष्ट्रीय तुलनात्मक बार ग्राफ, ऐतिहासिक सुधार और पिछड़े संकेतकों का विवरण है।"
        ),
        "key_sections": [
            "Top Ranking KPI Row (SDG Score, GGI Rank, Aspirational Delta, Sectors Improved)",
            "National Comparative Bar Charts (Bihar vs National Average vs Top States)",
            "Pillar-wise Drilldown (Education #24, Health #25, Industries #23, Digital Governance #18)",
            "Aspirational Districts Delta Scorecard (Araria, Kishanganj, Jamui, Nawada)",
        ],
    },
    "/law-and-order": {
        "route": "/law-and-order",
        "name_en": "Module 2: Bihar Police & Law and Order Watchtower",
        "name_hi": "मॉड्यूल 2: बिहार पुलिस मुख्यालय एवं विधि-व्यवस्था वॉचटावर",
        "module": "Module 2",
        "purpose_en": (
            "Dedicated command console for state law enforcement. Monitors STF anti-crime encounters, IPS/DSP transfers "
            "and postings, departmental suspensions and line-hazir actions, Dial-112 emergency response times (average 12.53m), "
            "and district crime sensitivity heatmaps."
        ),
        "purpose_hi": (
            "राज्य की कानून-व्यवस्था का समर्पित कमांड कंसोल। यह एसटीएफ मुठभेड़, इनामी अपराधियों की गिरफ्तारी, "
            "पुलिस अधिकारियों (आईपीएस/डीएसपी/थानेदार) के तबादले व पदस्थापन, निलंबन की कार्रवाई और डायल-112 आपातकालीन सेवा की लाइव निगरानी करता है।"
        ),
        "key_sections": [
            "Dial-112 Command Telemetry (Calls received, dispatch rate, average response minutes)",
            "Police Operations & Encounters Live Stream (Muzaffarpur, Patna, Gaya, Saran operations)",
            "Official Home Department Notifications & Transfers Tracker",
            "District Crime Sensitivity Matrix (Sensitive, Moderate, Controlled zones)",
            "CCTV Surveillance & Border Checkpoint Telemetry",
        ],
    },
    "/announcements": {
        "route": "/announcements",
        "name_en": "Module 3: CM Directives & Commitments Intelligence Ledger",
        "name_hi": "मॉड्यूल 3: मुख्यमंत्री घोषणाएं एवं निर्देश लेजर",
        "module": "Module 3",
        "purpose_en": (
            "Comprehensive audit ledger tracking all 512 Chief Minister public announcements and administrative directives. "
            "Monitors 428 active projects, on-schedule compliance (329 projects / 76%), delayed commitments (78 projects / 18%), "
            "budget allocation, target completion dates, and inter-departmental bottlenecks."
        ),
        "purpose_hi": (
            "माननीय मुख्यमंत्री की सभी 512 आधिकारिक घोषणाओं और निर्देशों का संपूर्ण ऑडिट लेजर। "
            "428 सक्रिय परियोजनाओं, समय पर चल रहे 329 कार्यों (76%), विलंबित 78 परियोजनाओं (18%), बजट आवंटन और बाधाओं की विस्तृत ट्रैकिंग।"
        ),
        "key_sections": [
            "Announcement KPI Cards (Total 512, Active 428, On Schedule 329, Delayed 78, Not Started 32)",
            "Search and Multi-Filter Bar (Search query, Department filter, Priority, Status, Export CSV)",
            "Master Announcement Table with detailed progress bars, target dates, and assigned department",
            "Directive Detail Modal with milestone timeline and budget drawal verification",
        ],
    },
    "/cm-directives": {
        "route": "/cm-directives",
        "name_en": "CM Directives Execution & Workflow Console",
        "name_hi": "सीएम निर्देश क्रियान्वयन एवं कार्यप्रवाह कंसोल",
        "module": "Module 3 Sub-View",
        "purpose_en": (
            "Operational workflow view for Chief Minister directives. Enables reviewing milestone progress, "
            "registering new administrative directives, tracking departmental compliance SLAs, and flagging escalated bottlenecks."
        ),
        "purpose_hi": (
            "सीएम निर्देशों के क्रियान्वयन का परिचालन दृश्य। यह मील के पत्थर की प्रगति, नए निर्देशों के पंजीकरण, विभागीय अनुपालन और बाधाओं के समाधान की सुविधा देता है।"
        ),
    },
    "/economic": {
        "route": "/economic",
        "name_en": "Module 4: Economic Intelligence & Investment Watch",
        "name_hi": "मॉड्यूल 4: आर्थिक अभिशासन एवं निवेश वॉच",
        "module": "Module 4",
        "purpose_en": (
            "Monitors Bihar's Gross State Domestic Product (GSDP) trajectory, per capita income growth, GST collection trends, "
            "private capital investment grounding rates, BIADA industrial park allotments, and employment creation metrics."
        ),
        "purpose_hi": (
            "बिहार के सकल राज्य घरेलू उत्पाद (GSDP), प्रति व्यक्ति आय, जीएसटी संग्रह, निजी औद्योगिक निवेश, बियाडा (BIADA) औद्योगिक पार्कों और रोजगार सृजन की निगरानी करता है।"
        ),
    },
    "/financial-intelligence": {
        "route": "/financial-intelligence",
        "name_en": "Module 5: Financial & Fiscal Intelligence (CFMS Ledger)",
        "name_hi": "मॉड्यूल 5: वित्तीय एवं राजकोषीय अभिशासन (CFMS लेजर)",
        "module": "Module 5",
        "purpose_en": (
            "Real-time state exchequer telemetry powered by Comprehensive Financial Management System (CFMS). "
            "Tracks the ₹2,76,465 Crore annual budget, YTD expenditure (₹2,34,890 Cr / 84.9%), Revenue Receipts (₹2,12,845 Cr), "
            "Fiscal Deficit (2.8% of GSDP, well within the 3.0% FRBM limit), and departmental fund absorption capacity."
        ),
        "purpose_hi": (
            "व्यापक वित्तीय प्रबंधन प्रणाली (CFMS) द्वारा संचालित राजकोषीय टेलीमेट्री। "
            "₹2,76,465 करोड़ का राज्य बजट, कुल व्यय ₹2,34,890 करोड़ (84.9%), राजस्व प्राप्ति ₹2,12,845 करोड़ और 2.8% राजकोषीय घाटा (FRBM सीमा 3% के भीतर)।"
        ),
    },
    "/districts": {
        "route": "/districts",
        "name_en": "District & Divisional Governance Intelligence",
        "name_hi": "जिला एवं प्रमंडलीय अभिशासन निगरानी (38 जिले)",
        "module": "District Governance",
        "purpose_en": (
            "Deep-dive performance monitoring across all 38 districts of Bihar and 9 administrative divisions. "
            "Features interactive GIS map filtering, 7-pillar governance radar charts, district collector scorecards, "
            "and top growing vs declining district indices."
        ),
        "purpose_hi": (
            "बिहार के सभी 38 जिलों एवं 9 प्रमंडलों की गहन निगरानी। "
            "इंटरैक्टिव जीआईएस मैप, 7-स्तंभ अभिशासन रडार चार्ट, जिला पदाधिकारी (डीएम) स्कोरकार्ड और वृद्धि/गिरावट सूचकांक का विवरण।"
        ),
    },
    "/departments": {
        "route": "/departments",
        "name_en": "Departmental Performance Intelligence (44 Secretariats)",
        "name_hi": "विभागीय कार्यक्षमता अभिशासन (44 सचिवालय)",
        "module": "Departmental Governance",
        "purpose_en": (
            "Real-time tracking of all 44 state government secretariats and departments (Education, Health, Road Construction, "
            "Water Resources, Energy, etc.). Tracks budget absorption capacity, tender lifecycles, and flagship scheme completion rates."
        ),
        "purpose_hi": (
            "बिहार के सभी 44 सरकारी विभागों व सचिवालयों की कार्यक्षमता। बजट व्यय, निविदा चक्र, फ्लैगशिप योजनाओं की प्रगति और सचिवीय समन्वय की लाइव ट्रैकिंग।"
        ),
    },
    "/grievances": {
        "route": "/grievances",
        "name_en": "Module 8: Public Grievance Redressal (Lok Shikayat & Samadhan Yatra)",
        "name_hi": "मॉड्यूल 8: लोक शिकायत निवारण एवं समाधान यात्रा निगरानी",
        "module": "Module 8",
        "purpose_en": (
            "Bihar Public Grievance Redressal Act (BPGRA) telematics. Tracks 2,48,910 complaints received, "
            "86.1% resolution rate, average disposal SLA (24.3 days), chronic recurrence clusters, and Samadhan Yatra petitions."
        ),
        "purpose_hi": (
            "बिहार लोक शिकायत निवारण अधिकार अधिनियम (BPGRA) व समाधान यात्रा की निगरानी। "
            "2.48 लाख से अधिक शिकायतों में 86.1% समाधान दर, औसत 24 दिन का निपटारा समय और विभागों की पेंडेंसी का विश्लेषण।"
        ),
    },
    "/media": {
        "route": "/media",
        "name_en": "Module 9: Media & Narrative Intelligence Monitor",
        "name_hi": "मॉड्यूल 9: मीडिया, जनमत एवं सोशल नैरेटिव मॉनिटर",
        "module": "Module 9",
        "purpose_en": (
            "Cross-platform media surveillance tracking 𝕏 Twitter, Facebook, YouTube, and print press. "
            "Monitors citizen sentiment (68% Positive, 20% Neutral, 12% Negative), viral narrative debunking, and public feedback."
        ),
        "purpose_hi": (
            "सोशल मीडिया और समाचार पत्रों का रियल-टाइम विश्लेषण। जनता का मूड (68% सकारात्मक), वायरल भ्रामक खबरों का खंडन और सरकारी पहलों पर फीडबैक।"
        ),
    },
    "/other-states-intelligence": {
        "route": "/other-states-intelligence",
        "name_en": "Module 10: Other States Governance Innovations & Best Practices",
        "name_hi": "मॉड्यूल 10: अन्य राज्यों के सर्वश्रेष्ठ नवाचार एवं नीतिगत मॉडल",
        "module": "Module 10",
        "purpose_en": (
            "Benchmarking hub analyzing successful governance policies across India (e.g. Odisha Mo Sarkar feedback model, "
            "Tamil Nadu breakfast scheme, Kerala Kudumbashree, Telangana T-Hub). Computes adaptation feasibility scores for Bihar."
        ),
        "purpose_hi": (
            "भारत के अन्य राज्यों के सफल मॉडल्स (ओडिशा मो सरकार, तमिलनाडु नाश्ता योजना, केरल कुटुंबश्री) का अध्ययन और बिहार में उन्हें लागू करने की व्यवहार्यता।"
        ),
    },
    "/upcoming-events": {
        "route": "/upcoming-events",
        "name_en": "Upcoming Bihar Government Events & Executive Calendar",
        "name_hi": "बिहार सरकार के आगामी कार्यक्रम एवं महत्वपूर्ण आयोजन कैलेंडर",
        "module": "State Events Calendar",
        "purpose_en": (
            "Official state events calendar tracking primary government ceremonies, Cabinet meetings, investor summits, "
            "recruitment letter distribution, and festival inaugurations presided over by Chief Minister Shri Samrat Choudhary."
        ),
        "purpose_hi": (
            "माननीय मुख्यमंत्री श्री सम्राट चौधरी की अध्यक्षता में आयोजित होने वाले सभी महत्वपूर्ण राज्यस्तरीय आयोजनों, "
            "कैबिनेट बैठकों, इन्वेस्टर समिट, नियुक्ति पत्र वितरण और महोत्सवों का तिथिवार आधिकारिक कैलेंडर।"
        ),
    },
    "/reports": {
        "route": "/reports",
        "name_en": "Executive Reports & Dossier Generation Suite",
        "name_hi": "कार्यकारी रिपोर्ट एवं कैबिनेट डोजियर निर्माण प्रणाली",
        "module": "Reporting Suite",
        "purpose_en": (
            "Automated generation of executive briefing dossiers, Cabinet review decks, District Collector report cards, "
            "and department audits. Provides customizable wizards, automated scheduling, and PDF/Printable binder views."
        ),
        "purpose_hi": (
            "मुख्यमंत्री व कैबिनेट हेतु आधिकारिक डोजियर, जिला रिपोर्ट कार्ड और विभागीय समीक्षा रिपोर्ट तैयार करने की सुविधा। इसमें पीडीएफ डाउनलोड और प्रिंट-रेडी फॉर्मेट उपलब्ध है।"
        ),
    },
    "/ai-assistant": {
        "route": "/ai-assistant",
        "name_en": "AI Copilot Full-Page Dedicated Workspace",
        "name_hi": "एआई कॉपायलट पूर्ण-पृष्ठ समर्पित कार्यक्षेत्र",
        "module": "AI Intelligence",
        "purpose_en": (
            "Full-screen conversational interface for the CM Intelligence Copilot. Supports multi-turn chats, "
            "governance document upload and extraction, proactive risk analysis, meeting brief generation, and speech synthesis."
        ),
        "purpose_hi": (
            "एआई कॉपायलट का पूर्ण स्क्रीन इंटरफेस। बहु-स्तरीय वार्तालाप, सरकारी दस्तावेजों का विश्लेषण, जोखिम मूल्यांकन और बैठक ब्रीफिंग तैयार करने की सुविधा।"
        ),
    },
    "/security-admin": {
        "route": "/security-admin",
        "name_en": "Security Administration & Role-Based Access Control (RBAC)",
        "name_hi": "सुरक्षा प्रशासन एवं भूमिका-आधारित पहुंच नियंत्रण (RBAC)",
        "module": "Security Admin",
        "purpose_en": (
            "Comprehensive security oversight console managing administrative users, role hierarchies (Super Admin, "
            "Secretaries, DMs), immutable audit trails, active JWT session tokens, and data classification levels."
        ),
        "purpose_hi": (
            "सिस्टम सुरक्षा व उपयोगकर्ता नियंत्रण। अधिकारियों के रोल (सुपर एडमिन, सचिव, डीएम), ऑडिट लॉग्स, सक्रिय सत्र (सेशन्स) और डेटा गोपनीयता का प्रबंधन।"
        ),
    },
    "/settings": {
        "route": "/settings",
        "name_en": "System Settings & Configuration",
        "name_hi": "सिस्टम सेटिंग्स एवं विन्यास",
        "module": "System Settings",
        "purpose_en": (
            "Platform preferences including language preference (Hindi/English), automated telemetry polling intervals (30s, 60s), "
            "audio announcements, high-contrast display modes, and notification sound controls."
        ),
        "purpose_hi": (
            "भाषा चयन (हिन्दी/अंग्रेजी), डेटा रिफ्रेश अंतराल (30s, 60s), ऑडियो अलर्ट, थीम और नोटिफिकेशन सेटिंग्स।"
        ),
    },
    "/language-converter": {
        "route": "/language-converter",
        "name_en": "Official Administrative Language & Translation Hub",
        "name_hi": "राजभाषा एवं आधिकारिक शब्दावली अनुवाद केंद्र",
        "module": "Language Tools",
        "purpose_en": (
            "Official translation workbench powered by standard Bihar Rajbhasha administrative glossaries for translating "
            "cabinet memos, official orders, and policy notifications between English and Hindi."
        ),
        "purpose_hi": (
            "बिहार राजभाषा प्रशासनिक शब्दावली के अनुसार सरकारी आदेशों, कैबिनेट ज्ञापनों और पत्रों का आधिकारिक हिन्दी-अंग्रेजी अनुवाद।"
        ),
    },
}


# ==============================================================================
# 3. INTERACTIVE BUTTONS & ACTIONS CATALOG
# ==============================================================================
DASHBOARD_BUTTONS: Dict[str, Dict[str, Any]] = {
    "toggle_fullscreen": {
        "label_hi": "⛶ फुल स्क्रीन / सामान्य स्क्रीन",
        "label_en": "Fullscreen Toggle (Kiosk Mode)",
        "location": "Top Header action controls (Top right of main dashboard)",
        "purpose_en": "Toggles kiosk fullscreen mode for command centers and wall displays, eliminating browser chrome and maximizing workspace real estate.",
        "purpose_hi": "वॉल डिस्प्ले और वॉचटावर स्क्रीन हेतु फुल-स्क्रीन कियॉस्क मोड ऑन/ऑफ करता है ताकि बिना स्क्रॉल के संपूर्ण डैशबोर्ड सामने दिखे।",
        "workflow": "Click the green '⛶ फुल स्क्रीन' button in the top right. To exit, click the amber 'सामान्य स्क्रीन' button or press Esc.",
    },
    "global_refresh": {
        "label_hi": "डेटा रिफ्रेश (Data Refresh)",
        "label_en": "Global Telemetry Refresh",
        "location": "Top Header action controls (Top right)",
        "purpose_en": "Forces an immediate telemetry refresh from the backend FastAPI engine and broadcasts the 'cm-watchtower-global-refresh' event to rehydrate all panels without page reload.",
        "purpose_hi": "बैकएंड से ताज़ा डेटा तुरंत लाने के लिए री-फेच ट्रिगर करता है। सभी 10 मॉड्यूल्स और कार्ड्स बिना पेज रीलोड किए तुरंत अपडेट हो जाते हैं।",
        "workflow": "Click 'डेटा रिफ्रेश' button. The spinning icon indicates sync in progress.",
    },
    "view_switcher": {
        "label_hi": "व्यू 1: नीति एवं 10 मॉड्यूल vs व्यू 2: परिचालन वॉचटावर",
        "label_en": "View 1 (Strategic Poster) vs View 2 (Operational Watchtower)",
        "location": "Top Header left pill bar",
        "purpose_en": "Switches the entire dashboard between View 1 (high-level executive policy poster) and View 2 (operational real-time watchtower).",
        "purpose_hi": "डैशबोर्ड को व्यू 1 (नीतिगत पोस्टर) और व्यू 2 (परिचालन वॉचटावर) के बीच तुरंत स्विच करता है।",
        "workflow": "Click 'व्यू 1: नीति एवं 10 मॉड्यूल' for the strategic vision layout or 'व्यू 2: परिचालन वॉचटावर' for live telemetry layout.",
    },
    "ai_assistant_nav": {
        "label_hi": "AI असिस्टेंट (AI Copilot)",
        "label_en": "AI Assistant Navigation Button",
        "location": "Top Header action bar & Floating widget at bottom-right",
        "purpose_en": "Opens the conversational AI Copilot (or navigates to /ai-assistant) to ask governance questions in Hindi, English, or Hinglish.",
        "purpose_hi": "एआई कॉपायलट को खोलता है जहां आप डैशबोर्ड, योजनाओं, जिलों और बजट के विषय में बोलकर या लिखकर सवाल पूछ सकते हैं।",
        "workflow": "Click the dark blue 'AI असिस्टेंट' button in the top header, or click the floating Sparkles button at the bottom-right corner.",
    },
    "admin_nav": {
        "label_hi": "एडमिन (Admin Console)",
        "label_en": "Security Admin Link",
        "location": "Top Header action bar",
        "purpose_en": "Navigates directly to the Security Administration & RBAC console (/security-admin).",
        "purpose_hi": "सुरक्षा और रोल-आधारित एक्सेस कंट्रोल एडमिन पैनल (/security-admin) पर ले जाता है।",
        "workflow": "Click the slate 'एडमिन' button in the top header.",
    },
    "breaking_news_tab": {
        "label_hi": "🔴 बिहार लाइव ब्रेकिंग (Live Breaking News Tab)",
        "label_en": "Bihar Live Breaking News View Tab",
        "location": "Section B3 Header Bar",
        "purpose_en": "Expands Section B3 to full width to showcase the automated 30s live breaking news stream, rotating flash bar, and multi-platform news cards.",
        "purpose_hi": "सेक्शन B3 को पूर्ण चौड़ाई में लाइव ब्रेकिंग न्यूज़ में बदलता है, जिसमें 30s ऑटो-सिंक और रोटेटिंग फ्लैश न्यूज़ शामिल है।",
        "workflow": "In Section B3 header, click '🔴 बिहार लाइव ब्रेकिंग'.",
    },
    "fiscal_growth_tab": {
        "label_hi": "📊 वित्तीय स्थिति व जिला ग्रोथ",
        "label_en": "Fiscal Status & District Growth Tab",
        "location": "Section B3 Header Bar",
        "purpose_en": "Switches Section B3 to display the FY 2026-27 State Budget/Expenditure ledger alongside Top 5 Growing and Top 5 Declining districts.",
        "purpose_hi": "सेक्शन B3 में राज्य का कुल बजट (₹2.76 लाख करोड़), व्यय (84.9%) और शीर्ष 5 वृद्धि व गिरावट वाले जिलों का दृश्य दिखाता है।",
        "workflow": "In Section B3 header, click '📊 वित्तीय स्थिति व जिला ग्रोथ'.",
    },
    "split_view_tab": {
        "label_hi": "⚏ स्प्लिट व्यू (Split View)",
        "label_en": "Split View Tab",
        "location": "Section B3 Header Bar",
        "purpose_en": "Divides Section B3 into a 50/50 side-by-side view showing Breaking News on the left and Fiscal/District Growth on the right.",
        "purpose_hi": "सेक्शन B3 को दो बराबर भागों में बांटकर बाईं तरफ लाइव न्यूज़ और दाईं तरफ वित्तीय/जिला ग्रोथ एक साथ दिखाता है।",
        "workflow": "In Section B3 header, click '⚏ स्प्लिट व्यू (Split)'.",
    },
    "flash_carousel_controls": {
        "label_hi": "फ्लैश कैरोसेल कंट्रोल्स (‹ / ⏸ / ▶ / ›)",
        "label_en": "Breaking News Flash Carousel Controls",
        "location": "Section B3 Breaking News header",
        "purpose_en": "Allows manually cycling or pausing/playing the automated 4-second rotating breaking news flash headlines.",
        "purpose_hi": "हर 4 सेकंड में बदलने वाली ब्रेकिंग हेडलाइंस को रोकने (Pause), चलाने (Play) या आगे-पीछे (Next/Prev) करने के लिए।",
        "workflow": "Click '⏸' to freeze the current story; click '▶' to resume rotation; click '‹' or '›' to skip.",
    },
    "news_source_filters": {
        "label_hi": "न्यूज़ सोर्स फिल्टर्स (सभी, 𝕏 ट्रेंड, YouTube/TV, अखबार)",
        "label_en": "Breaking News Platform Filter Chips",
        "location": "Section B3 Breaking News panel",
        "purpose_en": "Filters the 8 breaking news cards by media category: all media, verified social trends, TV broadcasts, or print newspapers.",
        "purpose_hi": "खबरों को मीडिया स्रोत के आधार पर फ़िल्टर करता है—सोशल मीडिया (𝕏), टीवी न्यूज (YouTube/आजतक), या प्रिंट अखबार (प्रभात खबर, दैनिक जागरण, अमर उजाला)।",
        "workflow": "Click any pill: 'सभी लाइव ख़बरें', '𝕏 ट्रेंड', 'YouTube / TV', या 'अखबार (Press)'.",
    },
    "map_layer_toggles": {
        "label_hi": "मैप लेयर बटन (सामान्य, उपग्रह, राडार)",
        "label_en": "Disaster Map Layer Toggles",
        "location": "Section B2 Flood Map panel",
        "purpose_en": "Toggles between vector GIS river map, satellite imagery view, and live weather precipitation radar.",
        "purpose_hi": "नदी और आपदा मानचित्र पर सामान्य जीआईएस, सेटेलाइट उपग्रह चित्र, या मौसम राडार देखने हेतु।",
        "workflow": "Click 'सामान्य' (Default GIS), 'उपग्रह' (Satellite view), or 'राडार' (Radar precipitation).",
    },
    "kpi_card_clicks": {
        "label_hi": "केपीआई कार्ड क्लिक्स (विलंबित, समय पर, शुरू नहीं)",
        "label_en": "Interactive KPI Card Filters",
        "location": "Section B1 & /announcements page",
        "purpose_en": "Clicking any KPI card immediately filters the announcements or directives table to only show projects in that status.",
        "purpose_hi": "किसी भी केपीआई कार्ड (जैसे 'विलंबित 78' या 'समय पर 329') पर क्लिक करने से नीचे की सूची तुरंत उसी स्टेटस में फ़िल्टर हो जाती है।",
        "workflow": "Click on the 'विलंबित (Delayed)' card to view only the 78 delayed commitments.",
    },
    "export_csv": {
        "label_hi": "CSV एक्सपोर्ट (Export CSV)",
        "label_en": "CSV Data Export Button",
        "location": "Available in Announcements, Districts, Departments, and Reports tables",
        "purpose_en": "Generates and triggers an immediate download of the currently filtered dataset in standard comma-separated format (.csv) for Excel analysis.",
        "purpose_hi": "वर्तमान में फ़िल्टर किए गए डेटा को एक्सेल/स्प्रेडशीट में विश्लेषण हेतु .csv फाइल के रूप में डाउनलोड करता है।",
        "workflow": "Apply any desired filters, then click the 'CSV एक्सपोर्ट' button at the top-right of the table.",
    },
    "event_briefing_modal": {
        "label_hi": "ब्रीफिंग देखें > (View Event Briefing)",
        "label_en": "Event Briefing Modal Trigger",
        "location": "Section 2.5 Upcoming Events cards & /upcoming-events",
        "purpose_en": "Opens the official executive event briefing dossier showing venue, schedule, participating ministers, agenda, and background brief.",
        "purpose_hi": "आयोजन का पूरा विवरण (स्थान, समय, उपस्थित माननीय मंत्रीगण, कार्यसूची व आधिकारिक ब्रीफिंग नोट) एक पॉप-अप मोडल में खोलता है।",
        "workflow": "Click 'ब्रीफिंग देखें >' on any of the 8 event cards.",
    },
    "voice_assistant_mic": {
        "label_hi": "माइक / वॉयस इनपुट (Google Assistant Style Voice)",
        "label_en": "Hands-Free Voice Recognition Toggle",
        "location": "AI Copilot panel input bar",
        "purpose_en": "Activates hands-free speech recognition in Hindi or Indian English. Automatically transcribes speech and auto-submits on silence.",
        "purpose_hi": "हिन्दी या अंग्रेजी में बोलकर सवाल पूछने हेतु माइक चालू करता है। बोलते ही टेक्स्ट लिखता है और शांत होने पर स्वतः सबमिट कर देता है।",
        "workflow": "Click the microphone icon in the AI chat bar. Speak your query in Hindi or English.",
    },
    "quick_hotline_dials": {
        "label_hi": "कमांड हेल्पडेस्क (🚨 डायल 112, 📞 1076 CM)",
        "label_en": "Emergency Hotline Quick Dock",
        "location": "Bottom of Left Navigation Sidebar",
        "purpose_en": "Quick visual dispatch dials for emergency police assistance (112) and Chief Minister public helpline (1076).",
        "purpose_hi": "आपातकालीन पुलिस सेवा (112) और मुख्यमंत्री जन-शिकायत हेल्पलाइन (1076) का त्वरित संपर्क संदर्भ।",
    },
}


# ==============================================================================
# 4. FORMS, INPUT FIELDS & FILTER REGISTRY
# ==============================================================================
DASHBOARD_FORMS_AND_INPUTS: Dict[str, Dict[str, Any]] = {
    "announcements_filter_bar": {
        "page": "/announcements",
        "inputs": [
            {"name": "searchQuery", "type": "Text input", "label": "घोषणा या विभाग खोजें...", "purpose": "Free-text search across 512 announcements, scheme titles, and departments."},
            {"name": "departmentFilter", "type": "Dropdown", "label": "सभी 44 विभाग", "purpose": "Filters announcements belonging strictly to a specific department."},
            {"name": "statusFilter", "type": "Pill / Dropdown", "label": "सभी स्थितियां (ALL, IN_PROGRESS, DELAYED, COMPLETED)", "purpose": "Filters by project execution status."},
            {"name": "priorityFilter", "type": "Dropdown", "label": "प्राथमिकता (HIGH, MEDIUM, LOW)", "purpose": "Filters by administrative priority level."},
        ],
    },
    "district_filter_bar": {
        "page": "/districts",
        "inputs": [
            {"name": "searchQuery", "type": "Text input", "label": "जिला खोजें (Search District)...", "purpose": "Filters 38 districts by English or Hindi name."},
            {"name": "divisionFilter", "type": "Dropdown", "label": "प्रमंडल (Division)", "purpose": "Filters by 9 divisions: Patna, Tirhut, Saran, Darbhanga, Kosi, Purnia, Bhagalpur, Munger, Magadh."},
            {"name": "performanceStatusFilter", "type": "Dropdown", "label": "प्रदर्शन स्थिति", "purpose": "Filters by Top Performing, Moderate, or Priority/Aspirational districts."},
        ],
    },
    "department_filter_bar": {
        "page": "/departments",
        "inputs": [
            {"name": "searchQuery", "type": "Text input", "label": "विभाग का नाम खोजें...", "purpose": "Search among 44 state government departments."},
            {"name": "categoryFilter", "type": "Dropdown", "label": "श्रेणी (Category)", "purpose": "Infrastructure, Social Services, Economic, Agriculture, Home & Administration."},
            {"name": "spendStatusFilter", "type": "Dropdown", "label": "बजट अवशोषण (Absorption)", "purpose": "High (>85%), Moderate (70-85%), Low (<70%)."},
        ],
    },
    "events_filter_bar": {
        "page": "/upcoming-events & Section 2.5",
        "inputs": [
            {"name": "timeframeFilter", "type": "Pill buttons", "label": "सभी आगामी / इस सप्ताह / इस माह", "purpose": "Filters events occurring in the upcoming 7 days, 30 days, or all."},
            {"name": "categoryPills", "type": "Filter Pills", "label": "कैबिनेट, उद्योग, रोजगार, कृषि, संस्कृति, खेल, अवसंरचना", "purpose": "Category-specific event filtering."},
            {"name": "districtFilter", "type": "Dropdown", "label": "जिला (Location)", "purpose": "Filter events by hosting district."},
        ],
    },
    "report_generation_wizard": {
        "page": "/reports",
        "inputs": [
            {"name": "templateSelect", "type": "Card selector", "label": "दैनिक सीएम ब्रीफिंग / कैबिनेट समीक्षा / जिला रिपोर्ट कार्ड", "purpose": "Selects report structural format."},
            {"name": "dateRangePicker", "type": "Date range", "label": "प्रारंभ तिथि एवं समाप्ति तिथि", "purpose": "Sets telemetry reporting timeframe."},
            {"name": "classificationLevel", "type": "Dropdown", "label": "गोपनीयता स्तर (PUBLIC, CONFIDENTIAL, SECRET)", "purpose": "Applies security watermark and access restriction."},
            {"name": "moduleCheckboxes", "type": "Multi-select", "label": "शामिल किए जाने वाले मॉड्यूल्स", "purpose": "Select which of the 10 intelligence modules are embedded in the PDF."},
        ],
    },
    "security_user_form": {
        "page": "/security-admin/users",
        "inputs": [
            {"name": "fullName", "type": "Text input", "label": "अधिकारी का नाम (Full Name)", "purpose": "Official name of the administrative user."},
            {"name": "email", "type": "Email input", "label": "सरकारी ईमेल (gov.in)", "purpose": "Official state email identity."},
            {"name": "role", "type": "Dropdown", "label": "रोल (SUPER_ADMIN, SECRETARY, DM, AUDITOR)", "purpose": "Assigns permission tier and access scope."},
            {"name": "jurisdiction", "type": "Dropdown / Multi-select", "label": "अधिकार क्षेत्र (Department / District)", "purpose": "Restricts data visibility to authorized jurisdiction."},
        ],
    },
}


# ==============================================================================
# 5. CHARTS, GRAPHS & ANALYTICAL GAUGES
# ==============================================================================
DASHBOARD_ANALYTICS: Dict[str, Dict[str, Any]] = {
    "kpi_percentage_gauges": {
        "location": "Section B1 (Center Top)",
        "type": "Numeric cards with percentage indicators",
        "metrics": "512 Total, 428 Active, 329 On Schedule (76%), 78 Delayed (18%), 32 Not Started (6%)",
        "purpose": "Provides instant executive health check on government commitments.",
    },
    "department_budget_progress_bars": {
        "location": "Section B2 (Center Left)",
        "type": "Horizontal stacked comparison bars",
        "metrics": "Tracks budget spent vs total allocation for all 44 departments (e.g. Education 92%, Health 88%, Energy 90%, Roads 81%).",
        "purpose": "Identifies departments with high or low fund absorption velocity.",
    },
    "modern_gis_river_disaster_map": {
        "location": "Section B2 (Center Right)",
        "type": "Interactive vector GIS map with coordinate district nodes and multi-layer river overlays",
        "metrics": "38 districts, 4 river systems (Ganga, Kosi, Gandak, Sone), 12 critical flood alert zones, 486 relief camps, 3.42L families assisted.",
        "purpose": "Real-time flood risk visualization and emergency resource deployment oversight.",
    },
    "district_growth_and_decline_bars": {
        "location": "Section B3 (Center Lower)",
        "type": "Bi-directional comparative growth bars",
        "metrics": "Top 5 Growing: Patna (+12.4%), Gaya (+11.8%), Nalanda (+11.2%), Muzaffarpur (+10.6%), Bhagalpur (+10.1%). Top 5 Declining: Araria (-6.8%), Kishanganj (-6.1%), Siwan (-5.9%), Rohtas (-5.4%), Jamui (-5.2%).",
        "purpose": "Pinpoints regional disparities and highlights aspirational districts needing intervention.",
    },
    "national_ranking_comparative_bars": {
        "location": "/national-ranking",
        "type": "Grouped vertical bar graphs & delta trajectories",
        "metrics": "Bihar score compared against National Average, frontrunners (Kerala, Tamil Nadu), and eastern peers (Odisha, Jharkhand).",
        "purpose": "Monitors multi-year progress across NITI Aayog SDG indices.",
    },
    "district_7_pillar_radar_spider": {
        "location": "/districts (District Detail Modal)",
        "type": "7-Axis Radar / Spider Chart",
        "metrics": "Health, Education, Agriculture, Infrastructure, Law & Order, Social Welfare, e-Governance.",
        "purpose": "Holistic balanced scorecard for district collectors.",
    },
    "social_media_sentiment_distribution": {
        "location": "Section 3 (Bottom strip) & /media",
        "type": "Sentiment Donut & Reach Bar Charts",
        "metrics": "Reach: X (18.6L), FB (12.4L), YT (9.2L), IG (7.8L). Sentiment: 68% Positive, 20% Neutral, 12% Negative.",
        "purpose": "Tracks citizen pulse, public approval, and emerging viral concerns.",
    },
}


# ==============================================================================
# 6. HOW-TO WORKFLOWS & USER OPERATIONS
# ==============================================================================
DASHBOARD_WORKFLOWS: Dict[str, Dict[str, Any]] = {
    "how_to_view_delayed_projects": {
        "title_en": "How to view delayed projects and their bottlenecks",
        "title_hi": "विलंबित परियोजनाओं और उनकी बाधाओं को कैसे देखें",
        "steps_en": [
            "1. On the main dashboard, look at Section B1 and click the red 'विलंबित (78)' card.",
            "2. Alternatively, navigate to the Directives page by clicking '3. Directives' in the left sidebar or visiting /announcements.",
            "3. Click on the 'विलंबित (Delayed)' filter tab.",
            "4. In the table, click any delayed project (e.g. Bihta Corridor, Sitamarhi Canal) to view root-cause bottlenecks and departmental remarks.",
        ],
        "steps_hi": [
            "1. मुख्य डैशबोर्ड पर सेक्शन B1 में लाल रंग के 'विलंबित (78)' कार्ड पर क्लिक करें।",
            "2. अथवा बाईं नेविगेशन बार में '3. Directives' पर क्लिक करके /announcements पृष्ठ पर जाएं।",
            "3. वहां 'विलंबित (Delayed)' फ़िल्टर बटन पर क्लिक करें।",
            "4. सूची में किसी भी योजना (जैसे बिहटा कॉरिडोर) पर क्लिक करके देरी का कारण (जैसे भूमि अधिग्रहण) देखें।",
        ],
    },
    "how_to_use_breaking_news": {
        "title_en": "How to use automated Bihar live breaking news",
        "title_hi": "लाइव ब्रेकिंग न्यूज़ और ऑटो-सिंक का उपयोग कैसे करें",
        "steps_en": [
            "1. Look at Section B3 (bottom center) on the home dashboard.",
            "2. Ensure the '🔴 बिहार लाइव ब्रेकिंग' tab is active.",
            "3. Watch the top flash bar rotate through breaking news headlines every 4 seconds. Use ⏸ to pause or ‹ / › to navigate.",
            "4. The countdown timer shows seconds until the next 30-second automated sync cycle.",
            "5. Filter news by platform using chips: 'सभी', '𝕏 ट्रेंड', 'YouTube / TV', or 'अखबार (Press)'.",
        ],
        "steps_hi": [
            "1. मुख्य डैशबोर्ड के सेक्शन B3 (नीचे बीच में) को देखें।",
            "2. सुनिश्चित करें कि '🔴 बिहार लाइव ब्रेकिंग' टैब खुला है।",
            "3. शीर्ष फ्लैश बार हर 4 सेकंड में ताज़ा हेडलाइंस रोटेट करता है। रोकने के लिए ⏸ या बदलने के लिए ‹ / › दबाएं।",
            "4. टाइमर 30 सेकंड का लाइव काउंटडाउन दिखाता है जब बैकएंड से ताज़ा खबरें स्वतः लोड होती हैं।",
            "5. '𝕏 ट्रेंड', 'YouTube / TV' या 'अखबार' बटन दबाकर प्लेटफॉर्म अनुसार खबरें फ़िल्टर करें।",
        ],
    },
    "how_to_switch_to_fiscal_and_district_growth": {
        "title_en": "How to switch from breaking news to fiscal budget and district growth",
        "title_hi": "ब्रेकिंग न्यूज़ से वित्तीय स्थिति व जिला ग्रोथ में कैसे बदलें",
        "steps_en": [
            "1. In Section B3 header, click '📊 वित्तीय स्थिति व जिला ग्रोथ'.",
            "2. The panel will instantly switch to display the State Budget (₹2,76,465 Cr), Expenditure, and Top 5 Growing vs Top 5 Declining districts.",
            "3. To view both breaking news and fiscal metrics side-by-side, click '⚏ स्प्लिट व्यू (Split)'.",
        ],
        "steps_hi": [
            "1. सेक्शन B3 के हेडर में '📊 वित्तीय स्थिति व जिला ग्रोथ' बटन पर क्लिक करें।",
            "2. यह तुरंत राज्य का बजट (₹2.76 लाख करोड़), व्यय और शीर्ष 5 वृद्धि/गिरावट वाले जिले दिखाने लगेगा।",
            "3. दोनों को एक साथ देखने हेतु '⚏ स्प्लिट व्यू (Split)' बटन दबाएं।",
        ],
    },
    "how_to_enter_fullscreen_kiosk_mode": {
        "title_en": "How to toggle fullscreen kiosk display mode",
        "title_hi": "फुल-स्क्रीन कियॉस्क मोड में कैसे देखें",
        "steps_en": [
            "1. In the top-right header action bar, click '⛶ फुल स्क्रीन'.",
            "2. The dashboard will expand to fit 100% of the screen with no browser scrollbars, perfectly formatted for conference room video walls.",
            "3. To exit, click 'सामान्य स्क्रीन' or press the Esc key on your keyboard.",
        ],
        "steps_hi": [
            "1. ऊपर दाईं ओर हेडर में '⛶ फुल स्क्रीन' बटन पर क्लिक करें।",
            "2. डैशबोर्ड पूरी स्क्रीन पर बिना स्क्रॉलबार के फैल जाएगा जो वॉल मॉनिटर्स हेतु सर्वोत्तम है।",
            "3. बाहर निकलने हेतु 'सामान्य स्क्रीन' दबाएं या कीबोर्ड पर Esc बटन दबाएं।",
        ],
    },
    "how_to_export_csv_reports": {
        "title_en": "How to export data to CSV",
        "title_hi": "डेटा को CSV स्प्रेडशीट में कैसे एक्सपोर्ट करें",
        "steps_en": [
            "1. Navigate to the desired module (e.g. /announcements, /districts, or /departments).",
            "2. Apply any search keywords or dropdown filters to narrow down the data.",
            "3. Click the 'CSV एक्सपोर्ट' button at the top-right of the table.",
            "4. Your browser will download an Excel-compatible .csv file immediately.",
        ],
        "steps_hi": [
            "1. जिस मॉड्यूल का डेटा चाहिए (जैसे घोषणाएं, जिले या विभाग) उस पेज पर जाएं।",
            "2. अपनी पसंद के अनुसार सर्च या फ़िल्टर लगाएं।",
            "3. टेबल के ऊपर दिए गए 'CSV एक्सपोर्ट' बटन पर क्लिक करें।",
            "4. आपका ब्राउज़र तुरंत .csv फाइल डाउनलोड कर लेगा जिसे आप एक्सेल में खोल सकते हैं।",
        ],
    },
    "how_to_use_voice_assistant": {
        "title_en": "How to use Google Assistant-style hands-free voice commands",
        "title_hi": "वॉयस असिस्टेंट बोलकर कैसे इस्तेमाल करें",
        "steps_en": [
            "1. Open the AI Assistant panel by clicking the blue 'AI असिस्टेंट' button or the bottom-right floating icon.",
            "2. Click the microphone icon next to the chat input field.",
            "3. Speak your question naturally in Hindi or English (e.g., 'विलंबित योजनाएं दिखाएं' or 'Explain Section B3').",
            "4. The assistant automatically listens, transcribes your speech live, and auto-submits when you pause.",
            "5. If speech audio is enabled, the assistant reads out the response audibly.",
        ],
        "steps_hi": [
            "1. ऊपर 'AI असिस्टेंट' बटन या नीचे दाईं ओर चमकते आइकन पर क्लिक करके कॉपायलट खोलें।",
            "2. चैट बॉक्स के पास माइक (माइक्रोफोन) के निशान पर क्लिक करें।",
            "3. अपनी भाषा (हिन्दी या अंग्रेजी) में बोलें, जैसे: 'इस डैशबोर्ड में क्या-क्या फीचर्स हैं?'",
            "4. असिस्टेंट आपकी आवाज़ को सुनकर लिखेगा और रुकने पर अपने आप सवाल भेज देगा।",
            "5. यदि वॉइस ऑन है, तो वह उत्तर को बोलकर भी सुनाएगा।",
        ],
    },
}


# ==============================================================================
# 7. CENTRAL QUERY RESOLUTION & SEARCH ENGINE
# ==============================================================================
class DashboardKnowledgeBaseEngine:
    """
    Intelligent knowledge retrieval engine for the AI Chatbot.
    Matches queries in English, Hindi, and Hinglish to ground chatbot answers
    in authentic project code, routes, buttons, and workflows.
    """

    def __init__(self):
        self.pages = DASHBOARD_PAGES
        self.buttons = DASHBOARD_BUTTONS
        self.forms = DASHBOARD_FORMS_AND_INPUTS
        self.analytics = DASHBOARD_ANALYTICS
        self.workflows = DASHBOARD_WORKFLOWS
        self.metadata = PLATFORM_METADATA

    def is_dashboard_query(self, query: str) -> bool:
        """Determines if the query is asking about the dashboard, its features, or governance modules."""
        q = query.lower()
        dashboard_keywords = [
            "dashboard", "watchtower", "feature", "button", "page", "section", "kya hai", "kaise",
            "option", "batao", "bataiye", "explain", "kahan", "kaam aata", "kis kaam", "use kaise",
            "screen", "refresh", "fullscreen", "tab", "filter", "export", "csv", "breaking news",
            "flood", "river", "map", "police", "law and order", "stf", "encounter", "cm", "samrat",
            "announcement", "ghoshna", "budget", "finance", "district", "zila", "department",
            "vibhag", "event", "karyakram", "report", "voice", "assistant", "what is", "how do i",
            "where can i", "purpose", "workflow", "overview", "kpi", "icon", "sidebar", "nav",
            "header", "view 1", "view 2", "kiosk", "dial 112", "helpline", "1076", "patna"
        ]
        return any(k in q for k in dashboard_keywords)

    def search_knowledge(self, query: str) -> Dict[str, Any]:
        """
        Extracts matched pages, buttons, forms, charts, and workflows
        based on the user's natural query.
        """
        q = query.lower()
        matched_pages = []
        matched_buttons = []
        matched_forms = []
        matched_analytics = []
        matched_workflows = []

        # 1. Match Pages
        for route, p in self.pages.items():
            if (
                route in q
                or p["name_en"].lower() in q
                or p["module"].lower() in q
                or any(k in q for k in p["name_en"].lower().split())
            ):
                matched_pages.append(p)

        # Special keywords to page mapping
        if any(w in q for w in ["home", "main", "poster", "mukhya", "front"]):
            if self.pages["/"] not in matched_pages:
                matched_pages.insert(0, self.pages["/"])
        if any(w in q for w in ["police", "encounter", "law", "order", "stf", "thana", "transfer", "vidhi"]):
            if self.pages["/law-and-order"] not in matched_pages:
                matched_pages.append(self.pages["/law-and-order"])
        if any(w in q for w in ["ghoshna", "announcement", "directive", "nirdesh", "yojna", "project"]):
            if self.pages["/announcements"] not in matched_pages:
                matched_pages.append(self.pages["/announcements"])
        if any(w in q for w in ["budget", "finance", "vitt", "kharch", "expenditure", "revenue", "cfms"]):
            if self.pages["/financial-intelligence"] not in matched_pages:
                matched_pages.append(self.pages["/financial-intelligence"])
        if any(w in q for w in ["zila", "zile", "district", "pramandal", "division"]):
            if self.pages["/districts"] not in matched_pages:
                matched_pages.append(self.pages["/districts"])
        if any(w in q for w in ["vibhag", "department", "secretariat", "sachivalaya"]):
            if self.pages["/departments"] not in matched_pages:
                matched_pages.append(self.pages["/departments"])
        if any(w in q for w in ["ranking", "niti aayog", "sdg", "national"]):
            if self.pages["/national-ranking"] not in matched_pages:
                matched_pages.append(self.pages["/national-ranking"])
        if any(w in q for w in ["event", "karyakram", "aayojan", "calendar"]):
            if self.pages["/upcoming-events"] not in matched_pages:
                matched_pages.append(self.pages["/upcoming-events"])
        if any(w in q for w in ["report", "dossier", "pdf", "print"]):
            if self.pages["/reports"] not in matched_pages:
                matched_pages.append(self.pages["/reports"])
        if any(w in q for w in ["admin", "security", "rbac", "user", "role", "audit"]):
            if self.pages["/security-admin"] not in matched_pages:
                matched_pages.append(self.pages["/security-admin"])

        # 2. Match Buttons
        for b_id, b in self.buttons.items():
            if (
                any(k in q for k in b["label_en"].lower().split())
                or any(k in q for k in b_id.split("_"))
                or any(k in q for k in b["label_hi"].lower().split())
            ):
                matched_buttons.append(b)

        # Keyword boosts for buttons
        if any(w in q for w in ["fullscreen", "full screen", "kiosk", "pura screen"]):
            if self.buttons["toggle_fullscreen"] not in matched_buttons:
                matched_buttons.insert(0, self.buttons["toggle_fullscreen"])
        if any(w in q for w in ["refresh", "sync", "taza data", "update data"]):
            if self.buttons["global_refresh"] not in matched_buttons:
                matched_buttons.insert(0, self.buttons["global_refresh"])
        if any(w in q for w in ["view 1", "view 2", "switch view", "badal"]):
            if self.buttons["view_switcher"] not in matched_buttons:
                matched_buttons.insert(0, self.buttons["view_switcher"])
        if any(w in q for w in ["split", "split view"]):
            if self.buttons["split_view_tab"] not in matched_buttons:
                matched_buttons.insert(0, self.buttons["split_view_tab"])
        if any(w in q for w in ["breaking news", "live desk", "taaza khabar", "news tab"]):
            if self.buttons["breaking_news_tab"] not in matched_buttons:
                matched_buttons.insert(0, self.buttons["breaking_news_tab"])
        if any(w in q for w in ["csv", "excel", "download data", "export"]):
            if self.buttons["export_csv"] not in matched_buttons:
                matched_buttons.insert(0, self.buttons["export_csv"])
        if any(w in q for w in ["voice", "mic", "bolkar", "speech", "assistant"]):
            if self.buttons["voice_assistant_mic"] not in matched_buttons:
                matched_buttons.insert(0, self.buttons["voice_assistant_mic"])

        # 3. Match Workflows
        for w_id, w in self.workflows.items():
            if any(k in q for k in w["title_en"].lower().split()) or any(k in q for k in w["title_hi"].lower().split()):
                matched_workflows.append(w)

        return {
            "query": query,
            "matched_pages": matched_pages[:3],
            "matched_buttons": matched_buttons[:4],
            "matched_workflows": matched_workflows[:2],
            "matched_analytics": matched_analytics[:2],
        }

    def generate_grounded_answer(
        self,
        query: str,
        language: str = "HINDI_ENGLISH",
        page_context: Optional[Dict[str, Any]] = None,
    ) -> Optional[Dict[str, Any]]:
        """
        Generates an authoritative, 100% project-grounded answer for any dashboard question.
        Returns None if the query is not related to the dashboard so other engines can handle policy.
        """
        q = query.lower()
        is_hindi = (
            any(w in q for w in ["kya", "kaun", "kahan", "kitna", "hai", "hain", "kaise", "batao", "bataiye", "ye", "yeh", "kis kaam"])
            or language == "HINDI"
        )

        # Check for unrelated topics and provide honest, zero-hallucination refusal
        unrelated_triggers = ["movie", "ticket", "cricket match score", "food order", "zomato", "swiggy", "flight booking", "crypto trading", "bitcoin"]
        if any(u in q for u in unrelated_triggers):
            if is_hindi:
                return {
                    "content": (
                        "⚠️ **यह सुविधा इस डैशबोर्ड में उपलब्ध नहीं है।**\n\n"
                        "मुख्यमंत्रित्व बिहार अभिशासन वॉचटावर केवल बिहार सरकार की प्रशासनिक निगरानी, "
                        "सीएम घोषणाओं, 38 जिलों के विकास, 44 विभागों के बजट और कानून-व्यवस्था के लिए अधिकृत है। "
                        "यह व्यक्तिगत या व्यावसायिक सेवाओं (जैसे टिकट, फूड डिलीवरी या ट्रेडिंग) का समर्थन नहीं करता है।"
                    ),
                    "sources": [],
                    "tools": [],
                }
            else:
                return {
                    "content": (
                        "⚠️ **This feature is not part of this dashboard.**\n\n"
                        "The Chief Minister's Governance Intelligence Watchtower is dedicated strictly to high-level state governance, "
                        "monitoring 38 districts, 44 secretariats, 512 announcements, state budget, and law & order. "
                        "It does not support commercial or personal consumer services."
                    ),
                    "sources": [],
                    "tools": [],
                }

        # 1. Question: What is this dashboard? / Is dashboard mein kya-kya hai? / Explain dashboard features
        if any(w in q for w in ["what is this dashboard", "dashboard kya hai", "kya-kya features", "features kya hain", "explain all features", "explain dashboard", "ye dashboard kis"]):
            if is_hindi:
                content = (
                    "### 🏛️ मुख्यमंत्रित्व बिहार अभिशासन वॉचटावर (Executive Overview)\n\n"
                    "यह **माननीय मुख्यमंत्री श्री सम्राट चौधरी** और शीर्ष प्रशासनिक नेतृत्व हेतु एक उच्चस्तरीय "
                    "कमांड, कंट्रोल एवं निर्णय-समर्थन प्रणाली है। यह पूरे बिहार के शासन-प्रशासन को 10 मुख्य रणनीतिक स्तंभों में जोड़ता है:\n\n"
                    "#### 🌟 मुख्य सेक्शन्स एवं विशेषताएं:\n"
                    "1. **शीर्ष केपीआई रो (Section B1):** 512 कुल सीएम घोषणाएं, 428 सक्रिय योजनाएं, 329 समय पर (76%), 78 विलंबित (18%) और 32 शुरू नहीं (6%)।\n"
                    "2. **सीएम ताज़ा घोषणाएं (Section A):** माननीय मुख्यमंत्री जी द्वारा विगत 48 घंटे में लिए गए 27 बड़े कैबिनेट फैसले व नई योजनाएं।\n"
                    "3. **विभागीय प्रदर्शन एवं बजट (Section B2):** सभी 44 विभागों का व्यय बार चार्ट (शिक्षा 92%, ऊर्जा 90%, स्वास्थ्य 88%, पथ निर्माण 81%)।\n"
                    "4. **आधुनिक 3D जीआईएस नदी व आपदा मैप (Section B2):** 38 जिलों में गंगा, कोसी, गंडक, सोन नदियों का जलस्तर, बाढ़ चेतावनी और 486 राहत शिविर।\n"
                    "5. **लाइव ब्रेकिंग न्यूज़ (Section B3):** 30-सेकंड ऑटो-सिंक, रोटेटिंग फ्लैश न्यूज़ कैरोसेल और मल्टी-प्लेटफॉर्म (𝕏, टीवी, अखबार) खबरें।\n"
                    "6. **राजकोषीय स्थिति एवं जिला ग्रोथ (Section B3):** ₹2,76,465 करोड़ का बजट, 84.9% व्यय, और शीर्ष 5 वृद्धि (पटना +12.4%) बनाम गिरावट वाले जिले।\n"
                    "7. **बिहार पुलिस व विधि-व्यवस्था वॉचटावर (Section C):** 1479 जीपीएस गश्ती वाहन, डायल-112 (12.53m रिस्पॉन्स), एसटीएफ मुठभेड़ और तबादला ट्रैकर।\n"
                    "8. **आगामी सरकारी कार्यक्रम (Section 2.5):** मुख्यमंत्री जी की उपस्थिति में 8 महत्वपूर्ण राज्यस्तरीय प्राथमिक आयोजनों का कैलेंडर।\n"
                    "9. **सोशल मीडिया वॉचटावर (Section 3):** 𝕏 (Twitter), FB, YouTube, IG पर जनमत व भ्रामक खबरों का खंडन।\n\n"
                    "**कंट्रोल्स:** ऊपर हेडर में '⛶ फुल स्क्रीन' (कियॉस्क मोड), 'डेटा रिफ्रेश' (लाइव सिंक), और 'व्यू 1 / व्यू 2' स्विचर उपलब्ध हैं।"
                )
            else:
                content = (
                    "### 🏛️ Chief Minister's Governance Intelligence Watchtower (Overview)\n\n"
                    "This is the official unified executive command, control, and decision-support watchtower built for "
                    "**Hon'ble Chief Minister Shri Samrat Choudhary** and state administrative leadership. It unifies real-time "
                    "telemetry across 38 districts, 44 secretariats, 512 announcements, and the ₹2.76 Lakh Cr state budget.\n\n"
                    "#### 🌟 Core Sections & Capabilities:\n"
                    "1. **Strategic KPI Row (Section B1):** 512 Total Announcements, 428 Active, 329 On Schedule (76%), 78 Delayed (18%), 32 Not Started (6%).\n"
                    "2. **Recent CM Announcements (Section A):** Displays official directives and cabinet approvals made within the last 48 hours.\n"
                    "3. **Departmental Budget Absorption (Section B2):** Live expenditure progress bars across all 44 secretariats.\n"
                    "4. **Modern GIS River & Disaster Map (Section B2):** Live water levels for Ganga, Kosi, Gandak, Sone across 38 districts with 12 flood alert zones.\n"
                    "5. **Automated Live Breaking News (Section B3):** 30-second continuous countdown, 4-second rotating flash story carousel, and multi-platform media feeds.\n"
                    "6. **Fiscal & District Growth (Section B3):** ₹2,76,465 Cr budget ledger alongside Top 5 Growing (Patna +12.4%) vs Top 5 Declining districts.\n"
                    "7. **Full-Height Law & Order Watchtower (Section C):** 1479 GPS live patrol fleet, Dial-112 average response (12.53m), STF encounters, and transfer orders.\n"
                    "8. **Upcoming State Events (Section 2.5):** 8 primary government ceremonies and Cabinet meetings with days-remaining countdowns.\n"
                    "9. **Social Media Watchtower (Section 3):** Citizen sentiment analytics across 𝕏, Facebook, YouTube, and Instagram.\n\n"
                    "**Key Controls:** '⛶ Fullscreen' (kiosk mode for video walls), 'Data Refresh' (live re-sync), and 'View 1 vs View 2' mode switchers."
                )
            return {
                "content": content,
                "sources": [
                    {"module": "Platform Architecture", "record_id": "SYS-WATCHTOWER-V2", "title": "Bihar CM Governance Watchtower Specification", "verification_status": "VERIFIED_OFFICIAL", "snippet": "Core executive command grid with Sections A, B1, B2, B3, C, 2.4, 2.5, 3."}
                ],
                "tools": ["query_dashboard_architecture"],
            }

        # 2. Question: What does this button do? / Button functions / Specific button query
        if any(w in q for w in ["what does this button do", "button kya karta", "button kis kaam", "yeh option kis", "ye option kis", "button function", "button explain"]):
            if "fullscreen" in q or "full screen" in q or "फुल स्क्रीन" in q:
                b = self.buttons["toggle_fullscreen"]
            elif "refresh" in q or "रिफ्रेश" in q or "sync" in q:
                b = self.buttons["global_refresh"]
            elif "view 1" in q or "view 2" in q or "व्यू" in q:
                b = self.buttons["view_switcher"]
            elif "split" in q or "स्प्लिट" in q:
                b = self.buttons["split_view_tab"]
            elif "breaking news" in q or "लाइव ब्रेकिंग" in q:
                b = self.buttons["breaking_news_tab"]
            elif "fiscal" in q or "वित्तीय स्थिति" in q:
                b = self.buttons["fiscal_growth_tab"]
            elif "csv" in q or "export" in q or "एक्सपोर्ट" in q:
                b = self.buttons["export_csv"]
            elif "mic" in q or "voice" in q or "माइक" in q:
                b = self.buttons["voice_assistant_mic"]
            else:
                b = None

            if b:
                if is_hindi:
                    content = (
                        f"### 🔘 बटन विवरण: {b['label_hi']}\n\n"
                        f"- **स्थान (Location):** {b['location']}\n"
                        f"- **कार्य (Function & Purpose):** {b['purpose_hi']}\n"
                        f"- **उपयोग का तरीका (Workflow):** {b.get('workflow', 'इस बटन पर क्लिक करके सीधे इसे सक्रिय किया जा सकता है।')}"
                    )
                else:
                    content = (
                        f"### 🔘 Button Feature: {b['label_en']}\n\n"
                        f"- **Location:** {b['location']}\n"
                        f"- **Function & Purpose:** {b['purpose_en']}\n"
                        f"- **Workflow:** {b.get('workflow', 'Click the button to trigger this action directly.')}"
                    )
            else:
                if is_hindi:
                    content = (
                        "### 🔘 डैशबोर्ड के प्रमुख बटन्स एवं उनके कार्य:\n\n"
                        "| बटन का नाम | स्थान | मुख्य कार्य |\n"
                        "| :--- | :--- | :--- |\n"
                        "| **⛶ फुल स्क्रीन** | टॉप हेडर (दाईं ओर) | वीडियो वॉल व मॉनिटर्स हेतु कियॉस्क मोड ऑन/ऑफ करता है (बिना स्क्रॉलबार)। |\n"
                        "| **डेटा रिफ्रेश** | टॉप हेडर (दाईं ओर) | बैकएंड से ताज़ा डेटा तुरंत मंगाकर सभी 10 मॉड्यूल्स को रिफ्रेश करता है। |\n"
                        "| **व्यू 1 / व्यू 2** | टॉप हेडर (बाईं ओर) | व्यू 1 (नीतिगत पोस्टर) और व्यू 2 (लाइव परिचालन वॉचटावर) के बीच बदलता है। |\n"
                        "| **🔴 बिहार लाइव ब्रेकिंग** | सेक्शन B3 हेडर | नीचे के बड़े फील्ड में 30s ऑटो-सिंक लाइव न्यूज़ स्ट्रीम दिखाता है। |\n"
                        "| **📊 वित्तीय स्थिति व जिला ग्रोथ** | सेक्शन B3 हेडर | राज्य का कुल बजट (₹2.76L Cr) और शीर्ष 5 वृद्धि/गिरावट वाले जिले दिखाता है। |\n"
                        "| **⚏ स्प्लिट व्यू** | सेक्शन B3 हेडर | ब्रेकिंग न्यूज़ और वित्तीय स्थिति दोनों को आमने-सामने (Split) दिखाता है। |\n"
                        "| **⏸ / ▶ / ‹ / ›** | ब्रेकिंग न्यूज़ फ्लैश बार | हर 4 सेकंड में बदलने वाली ताज़ा हेडलाइंस को रोकता या आगे-पीछे करता है। |\n"
                        "| **CSV एक्सपोर्ट** | टेबल्स के ऊपर | वर्तमान फ़िल्टर किए गए डेटा को एक्सेल (.csv) में डाउनलोड करता है। |\n"
                        "| **माइक (Mic)** | AI कॉपायलट बार | बोलकर सवाल पूछने हेतु हैंड्स-फ्री वॉयस रिकॉग्निशन सक्रिय करता है। |\n\n"
                        "आप किसी विशेष बटन (जैसे 'फुल स्क्रीन बटन क्या करता है?') के बारे में भी पूछ सकते हैं।"
                    )
                else:
                    content = (
                        "### 🔘 Key Dashboard Buttons & Their Functions:\n\n"
                        "| Button Label | Location | Function & Purpose |\n"
                        "| :--- | :--- | :--- |\n"
                        "| **⛶ Full Screen** | Top Header (Right) | Toggles kiosk mode for conference room displays with no scrollbars. |\n"
                        "| **Data Refresh** | Top Header (Right) | Forces instant re-fetch from FastAPI backend across all widgets without page reload. |\n"
                        "| **View 1 / View 2** | Top Header (Left) | Toggles between Policy Poster (View 1) and Real-time Watchtower (View 2). |\n"
                        "| **🔴 Bihar Live Breaking** | Section B3 Header | Activates the expanded 30s automated live breaking news console. |\n"
                        "| **📊 Fiscal & District Growth** | Section B3 Header | Displays the ₹2.76L Cr budget ledger and Top 5 Growing/Declining districts. |\n"
                        "| **⚏ Split View** | Section B3 Header | Shows both Breaking News and Fiscal/Growth side-by-side in Section B3. |\n"
                        "| **⏸ / ▶ / ‹ / ›** | Breaking News Flash Bar | Pauses, resumes, or steps through rotating breaking news headlines. |\n"
                        "| **Export CSV** | Above tables | Downloads filtered datasets into standard .csv spreadsheets. |\n"
                        "| **Mic Button** | AI Copilot input bar | Activates hands-free speech input in Hindi or English with auto-submit. |\n\n"
                        "You can also ask about any specific button (e.g. 'What does the Fullscreen button do?')."
                    )

            return {
                "content": content,
                "sources": [
                    {"module": "Dashboard Controls", "record_id": "UI-CONTROLS-CATALOG", "title": "Interactive Controls & Buttons Registry", "verification_status": "VERIFIED_OFFICIAL", "snippet": "Catalog of all header, section B3, and action bar controls."}
                ],
                "tools": ["query_ui_controls"],
            }

        # 3. Question: Where can I find X? / How to use Y? / How does this functionality work? / Workflow
        if any(w in q for w in [
            "where can i find", "kahan milega", "kahan milegi", "kahan dikhta", "kahan hai",
            "kahan pe hai", "kahan par", "kahan se", "how can i use", "how do i use",
            "kaise use karein", "kaise dekhein", "kaise karein", "how does this functionality work",
            "functionality work", "ye kaise kaam karta", "kaise kaam karta", "kahan par hai"
        ]):
            # Check helpline / Dial-112 specific location
            if any(w in q for w in ["112", "helpline", "hotline", "emergency number"]):
                if is_hindi:
                    content = (
                        "### 🚨 डायल 112 एवं आपातकालीन हेल्पलाइन (Location & Access):\n\n"
                        "- **डायल 112 (बिहार पुलिस आपातकाल):** मुख्य डैशबोर्ड की बाईं नेविगेशन साइडबार के सबसे नीचे **'कमांड हेल्पडेस्क LIVE'** डॉक में स्थित है (`🚨 डायल 112`)। इसके अलावा दाईं रेल (Section C) और निचले सेक्शन 2.4 में डायल-112 की लाइव टेलीमेट्री (8,777 कॉल्स, 12.53m औसत रिस्पॉन्स टाइम) लगातार प्रदर्शित होती है।\n"
                        "- **सीएम हेल्पलाइन 1076:** बाईं साइडबार के निचले डॉक में `📞 1076 CM` बटन के रूप में उपलब्ध है।"
                    )
                else:
                    content = (
                        "### 🚨 Dial-112 & Emergency Helplines (Location & Access):\n\n"
                        "- **Dial-112 (Bihar Police Emergency):** Located in the **'Command Helpdesk LIVE'** dock at the bottom of the Left Navigation Sidebar (`🚨 डायल 112`). In addition, real-time Dial-112 telematics (8,777 calls received, 12.53m average response time) are monitored on Section C (Right Rail) and Section 2.4.\n"
                        "- **CM Helpline 1076:** Available in the bottom dock of the Left Navigation Sidebar under `📞 1076 CM`."
                    )
                return {
                    "content": content,
                    "sources": [{"module": "Command Helpdesk", "record_id": "HELPDESK-112", "title": "Emergency Helpdesk Dock", "verification_status": "VERIFIED_OFFICIAL", "snippet": "Dial-112 and CM Helpline 1076 location."}],
                    "tools": ["query_helpdesk"],
                }

            # Check specific workflow matches
            if any(w in q for w in ["delayed", "vilambit", "late"]):
                wf = self.workflows["how_to_view_delayed_projects"]
            elif any(w in q for w in ["breaking news", "live news", "khabar"]):
                wf = self.workflows["how_to_use_breaking_news"]
            elif any(w in q for w in ["budget", "fiscal", "growth", "declining", "vitt", "kharch"]):
                wf = self.workflows["how_to_switch_to_fiscal_and_district_growth"]
            elif any(w in q for w in ["fullscreen", "full screen", "kiosk"]):
                wf = self.workflows["how_to_enter_fullscreen_kiosk_mode"]
            elif any(w in q for w in ["csv", "export", "excel", "download"]):
                wf = self.workflows["how_to_export_csv_reports"]
            elif any(w in q for w in ["voice", "bolkar", "speak", "mic"]):
                wf = self.workflows["how_to_use_voice_assistant"]
            else:
                wf = None

            if wf:
                steps = wf["steps_hi"] if is_hindi else wf["steps_en"]
                title = wf["title_hi"] if is_hindi else wf["title_en"]
                content = f"### 🧭 {title}\n\n" + "\n".join(steps)
            elif any(w in q for w in ["where can i find", "kahan milega", "kahan milegi", "kahan dikhta", "kahan hai", "kahan pe hai", "kahan par", "kahan se"]):
                if is_hindi:
                    content = (
                        "### 📍 डैशबोर्ड के प्रमुख ऑप्शन्स और उनका स्थान (Navigation Directory):\n\n"
                        "| विकल्प / फीचर | कहाँ मिलेगा (Location & Route) | कैसे पहुंचे |\n"
                        "| :--- | :--- | :--- |\n"
                        "| **सीएम घोषणाएं व निर्देश (512)** | बाईं साइडबार `3. Directives` या `/announcements` | साइडबार में क्लिक करें या Section B1 कार्ड दबाएं |\n"
                        "| **बिहार पुलिस, STF व अपराध** | दाईं रेल (Section C) या साइडबार `2. Law/Order` | सीधे मुख्य पृष्ठ पर दाईं ओर देखें या `/law-and-order` खोलें |\n"
                        "| **राज्य बजट व वित्तीय स्थिति** | सेक्शन B3 `📊 वित्तीय स्थिति` टैब या `/financial-intelligence` | सेक्शन B3 हेडर में टैब बदलें |\n"
                        "| **38 जिलों का प्रदर्शन व मैप** | बाईं साइडबार `Districts` या `/districts` | साइडबार में 'Districts' पर क्लिक करें |\n"
                        "| **44 विभागों का बजट व्यय** | सेक्शन B2 (मध्य) या बाईं साइडबार `Depts` (`/departments`) | मुख्य पृष्ठ के बीच में बार ग्राफ देखें |\n"
                        "| **बाढ़ एवं नदी चेतावनी (गंगा/कोसी)** | सेक्शन B2 का आधुनिक जीआईएस मैप या `/emergency` | मुख्य पृष्ठ के बीच में मैप पर जिले देखें |\n"
                        "| **लाइव ब्रेकिंग न्यूज़ (30s)** | सेक्शन B3 (निचला मध्य भाग) | '🔴 बिहार लाइव ब्रेकिंग' टैब सक्रिय करें |\n"
                        "| **आगामी सरकारी कार्यक्रम (8)** | सेक्शन 2.5 (नीचे) या `/upcoming-events` | मुख्य पृष्ठ पर नीचे स्क्रॉल करें |\n"
                        "| **फुल-स्क्रीन कियॉस्क मोड** | शीर्ष हेडर (दाईं ओर) | '⛶ फुल स्क्रीन' बटन दबाएं |\n"
                        "| **एआई कॉपायलट व वॉयस** | नीचे दाईं ओर फ्लोटिंग बटन या `/ai-assistant` | चैट आइकन या हेडर में 'AI असिस्टेंट' दबाएं |\n"
                        "| **सुरक्षा व यूजर एडमिन** | शीर्ष हेडर 'एडमिन' या `/security-admin` | हेडर में 'एडमिन' बटन पर क्लिक करें |\n\n"
                        "आप किसी विशेष विकल्प के बारे में भी पूछ सकते हैं (जैसे: 'बाढ़ का मैप कहाँ मिलेगा?')."
                    )
                else:
                    content = (
                        "### 📍 Dashboard Navigation Directory (Where to Find Key Options):\n\n"
                        "| Option / Feature | Location & Route | How to Access |\n"
                        "| :--- | :--- | :--- |\n"
                        "| **CM Directives & Announcements (512)** | Left sidebar `3. Directives` or `/announcements` | Click in sidebar or click Section B1 KPI card |\n"
                        "| **Bihar Police, STF & Law/Order** | Right Rail (Section C) or sidebar `2. Law/Order` (`/law-and-order`) | Direct view on right rail or click sidebar |\n"
                        "| **State Budget & Fiscal (₹2.76L Cr)** | Section B3 `📊 Fiscal Status` tab or `/financial-intelligence` | Click Fiscal tab in Section B3 header |\n"
                        "| **38 Districts Performance & Radar** | Left sidebar `Districts` or `/districts` | Click 'Districts' in sidebar |\n"
                        "| **44 Secretariats Budget Spend** | Section B2 (Center) or left sidebar `Depts` (`/departments`) | View bar graph on home page or open module |\n"
                        "| **Flood & River Warning (Ganga/Kosi)** | Section B2 Modern GIS Map or `/emergency` | Interactive vector map on home page |\n"
                        "| **Live Breaking News (30s sync)** | Section B3 (Center Lower) | Select '🔴 Bihar Live Breaking' tab in Section B3 |\n"
                        "| **Upcoming State Events (8)** | Section 2.5 (Lower) or `/upcoming-events` | Scroll to Section 2.5 on main dashboard |\n"
                        "| **Kiosk Fullscreen Display** | Top Header (Top Right) | Click '⛶ Full Screen' green button |\n"
                        "| **AI Copilot & Hands-Free Voice** | Floating button (Bottom Right) or `/ai-assistant` | Click Sparkles icon or 'AI Assistant' in header |\n"
                        "| **Security & User Management** | Top Header 'Admin' or `/security-admin` | Click 'Admin' in top header |\n\n"
                        "You can also ask about any specific option (e.g. 'Where can I find delayed projects?')."
                    )
            else:
                # General functionality explanation
                if is_hindi:
                    content = (
                        "### ⚙️ इस डैशबोर्ड की कार्यप्रणाली (How Dashboard Functionality Works):\n\n"
                        "यह डैशबोर्ड निम्नलिखित 6 मुख्य परिचालन तंत्रों (Core Mechanisms) पर कार्य करता है:\n\n"
                        "1. **इंटरैक्टिव केपीआई फ़िल्टरिंग:** सेक्शन B1 के किसी भी कार्ड (जैसे 'विलंबित 78') पर क्लिक करने से संबंधित परियोजनाओं की सूची तुरंत फ़िल्टर हो जाती है।\n"
                        "2. **मल्टी-मोड व्यू स्विचिंग:** सेक्शन B3 में '🔴 बिहार लाइव ब्रेकिंग' (30s न्यूज़), '📊 वित्तीय स्थिति व जिला ग्रोथ', और '⚏ स्प्लिट व्यू' के बीच 1-क्लिक में दृश्य बदला जा सकता है।\n"
                        "3. **ऑटोमेटेड लाइव टेलीमेट्री:** बैकएंड हर 30-60 सेकंड में पुलिस गश्ती (1479 GPS वाहन) और ब्रेकिंग न्यूज़ को स्वतः अपडेट करता है। तुरंत डेटा हेतु ऊपर 'डेटा रिफ्रेश' दबाएं।\n"
                        "4. **जीआईएस मल्टी-लेयर मैप:** सेक्शन B2 में 'सामान्य', 'उपग्रह (Satellite)' और 'राडार (Radar)' लेयर्स बदल सकते हैं और 38 जिलों पर होवर करके बाढ़ अलर्ट देख सकते हैं।\n"
                        "5. **सर्च, फ़िल्टर एवं सीएसवी एक्सपोर्ट:** किसी भी मॉड्यूल में सर्च बार और ड्रॉपडाउन से डेटा फ़िल्टर कर सकते हैं और 'CSV एक्सपोर्ट' बटन से एक्सेल फाइल डाउनलोड कर सकते हैं।\n"
                        "6. **हैंड्स-फ्री वॉयस असिस्टेंट:** AI कॉपायलट में माइक आइकन दबाकर हिन्दी या अंग्रेजी में सीधे बोलकर सवाल पूछ सकते हैं।"
                    )
                else:
                    content = (
                        "### ⚙️ How Dashboard Functionality Works:\n\n"
                        "The watchtower operates through 6 core interactive mechanisms:\n\n"
                        "1. **Interactive KPI Filtering:** Clicking any Section B1 metric card (e.g. 'Delayed 78') immediately filters announcements to that status.\n"
                        "2. **Multi-Mode View Switching:** Section B3 allows 1-click toggling between Live Breaking News, Fiscal Status & District Growth, and Split View.\n"
                        "3. **Automated Live Telemetry Sync:** Background workers autonomously poll police telemetry (1479 GPS vehicles) and news every 30-60s. Click 'Data Refresh' for manual instant sync.\n"
                        "4. **GIS Multi-Layer Disaster Map:** Section B2 lets you switch between Vector GIS, Satellite, and Weather Radar layers, with interactive district nodes.\n"
                        "5. **Search, Filter & CSV Export:** Filter datasets using dropdowns and search bars, then click 'Export CSV' to download spreadsheet files.\n"
                        "6. **Hands-Free Voice AI:** Click the microphone in the AI Copilot to ask questions or command the dashboard in Hindi or English."
                    )

            return {
                "content": content,
                "sources": [
                    {"module": "Dashboard Workflows", "record_id": "SYS-WORKFLOW-GUIDE", "title": "Standard Operating Workflows", "verification_status": "VERIFIED_OFFICIAL", "snippet": "Step-by-step user workflows for dashboard operations."}
                ],
                "tools": ["query_dashboard_workflows"],
            }

        # 4. Question: Purpose of Section X? / What is Section A/B/C? / What is this section?
        if any(w in q for w in ["purpose of this section", "section ka purpose", "kis section mein", "section a", "section b", "section c", "section b3", "section b2", "section b1"]):
            if "section a" in q or "left section" in q or "baayein" in q:
                sec_desc_hi = "**सेक्शन A (बाईं ओर):** इसमें 12 मॉड्यूल्स का नेविगेशन साइडबार, कमांड हेल्पडेस्क डॉक (डायल 112, 1076), माननीय मुख्यमंत्री जी का आधिकारिक पोर्ट्रेट कार्ड और विगत 48 घंटे में ली गई 5 प्रमुख ताज़ा घोषणाएं (DA वृद्धि, फ्री कोचिंग आदि) शामिल हैं।"
                sec_desc_en = "**Section A (Left Rail):** Houses the 12-module navigation rail, emergency helpdesk dock (112, 1076), Hon'ble CM Shri Samrat Choudhary portrait card, and recent 48-hour CM announcements panel."
            elif "section b3" in q or "lower field" in q or "breaking" in q:
                sec_desc_hi = "**सेक्शन B3 (मध्य निचला हिस्सा):** यह लाइव डेस्क है जिसमें 🔴 बिहार लाइव ब्रेकिंग न्यूज़ (30s काउंटडाउन, रोटेटिंग फ्लैश बार, मल्टी-प्लेटफॉर्म फीड), 📊 वित्तीय स्थिति व जिला ग्रोथ, और ⚏ स्प्लिट व्यू के टैब्स हैं।"
                sec_desc_en = "**Section B3 (Center Lower):** The Live Desk hosting the 🔴 Bihar Live Breaking News console (30s countdown, rotating flash bar), 📊 Fiscal Status & District Growth (₹2.76L Cr budget + Top 5 growing/declining districts), and Split View."
            elif "section b2" in q or "middle" in q or "map" in q:
                sec_desc_hi = "**सेक्शन B2 (मध्य भाग):** इसमें बाईं ओर 44 विभागों का बजट व्यय बार चार्ट और दाईं ओर आधुनिक 3D जीआईएस नदी व आपदा मानचित्र (गंगा, कोसी, गंडक, सोन) तथा बाढ़ टेलीमेट्री है।"
                sec_desc_en = "**Section B2 (Center Middle):** Houses the 44-department expenditure tracker on the left and the modern 3D GIS river & flood disaster map on the right."
            elif "section b1" in q or "kpi" in q or "cards" in q:
                sec_desc_hi = "**सेक्शन B1 (मध्य शीर्ष):** इसमें 5 मुख्य रणनीतिक केपीआई कार्ड्स हैं: 512 कुल घोषणाएं, 428 सक्रिय योजनाएं, 329 समय पर (76%), 78 विलंबित (18%) और 32 शुरू नहीं (6%)।"
                sec_desc_en = "**Section B1 (Center Top):** Displays the 5 executive KPI cards: 512 Announcements, 428 Active, 329 On Schedule, 78 Delayed, and 32 Not Started."
            elif "section c" in q or "right" in q or "right rail" in q or "law and order" in q:
                sec_desc_hi = "**सेक्शन C (दाईं रेल - पूर्ण ऊंचाई):** बिहार पुलिस व विधि-व्यवस्था वॉचटावर, जिसमें 1479 जीपीएस लाइव गश्ती वाहन, डायल-112 (12.53m रिस्पॉन्स), एसटीएफ मुठभेड़, निलंबन और अधिकारियों के तबादलों की लाइव फीड है।"
                sec_desc_en = "**Section C (Right Rail - Full Height):** The dedicated Bihar Police & Law and Order watchtower with 1479 GPS vehicles, Dial-112 metrics, STF encounters, and transfer orders."
            else:
                sec_desc_hi = "मुख्य पृष्ठ 3 मुख्य सेक्शन्स (A, B1-B3, C) और 3 निचले सेक्शन्स (2.4, 2.5, 3) में विभाजित है जो मिलकर सम्पूर्ण बिहार अभिशासन की 360-डिग्री तस्वीर प्रस्तुत करते हैं।"
                sec_desc_en = "The dashboard is organized into 3 primary columns (A, B1-B3, C) and 3 lower command sections (2.4, 2.5, 3) providing a complete 360-degree governance view."

            content = (
                f"### 📐 डैशबोर्ड सेक्शन्स की संरचना एवं उद्देश्य:\n\n{sec_desc_hi}\n\n"
                "- **सेक्शन A:** नेविगेशन, सीएम पोर्ट्रेट एवं 48h ताज़ा घोषणाएं\n"
                "- **सेक्शन B1:** 5 मुख्य केपीआई कार्ड्स (घोषणाएं व योजनाएं)\n"
                "- **सेक्शन B2:** 44 विभागों की प्रगति व आधुनिक जीआईएस बाढ़/नदी मैप\n"
                "- **सेक्शन B3:** लाइव ब्रेकिंग न्यूज़, वित्तीय बजट व जिला ग्रोथ\n"
                "- **सेक्शन C:** बिहार पुलिस व विधि-व्यवस्था वॉचटावर (फुल हाइट)\n"
                "- **सेक्शन 2.4:** विशेष कार्य बल (STF) व पुलिस मुख्यालय कमांड\n"
                "- **सेक्शन 2.5:** 8 आगामी सरकारी कार्यक्रमों का आधिकारिक कैलेंडर\n"
                "- **सेक्शन 3:** सोशल मीडिया व नागरिक जनमत मॉनिटर"
                if is_hindi else
                f"### 📐 Dashboard Structure & Section Purpose:\n\n{sec_desc_en}\n\n"
                "- **Section A:** Left Navigation Rail, CM Leader Card & 48h Recent Announcements\n"
                "- **Section B1:** 5 Top KPI Cards (Announcements, Active, On Schedule, Delayed)\n"
                "- **Section B2:** 44 Departmental Progress & Modern GIS River/Flood Map\n"
                "- **Section B3:** Live Breaking News, Fiscal Budget & District Growth\n"
                "- **Section C:** Full-Height Bihar Police & Law and Order Watchtower\n"
                "- **Section 2.4:** Dedicated Police Headquarters STF Command\n"
                "- **Section 2.5:** 8 Upcoming State Government Scheduled Programs\n"
                "- **Section 3:** Full-Width Multi-Platform Social Media Watchtower"
            )

            return {
                "content": content,
                "sources": [
                    {"module": "Dashboard Layout", "record_id": "SYS-LAYOUT-SPEC", "title": "Dashboard Sectional Architecture", "verification_status": "VERIFIED_OFFICIAL", "snippet": "Sections A, B1, B2, B3, C, 2.4, 2.5, 3 specification."}
                ],
                "tools": ["query_dashboard_sections"],
            }

        return None


# Global Singleton Instance
dashboard_knowledge_base = DashboardKnowledgeBaseEngine()
