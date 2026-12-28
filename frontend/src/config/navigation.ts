export interface NavItem {
  id: string;
  title: string;
  hindiTitle?: string;
  href: string;
  iconName: string;
  category: "OVERVIEW" | "CORE_MODULES" | "EXECUTIVE_TOOLS" | "SYSTEM";
  badge?: string;
  badgeVariant?: "default" | "secondary" | "warning" | "accent";
  description?: string;
}

export const NAVIGATION_CONFIG: NavItem[] = [
  // 1. Overview Dashboard
  {
    id: "nav-overview",
    title: "Dashboard",
    hindiTitle: "डैशबोर्ड",
    href: "/",
    iconName: "LayoutDashboard",
    category: "OVERVIEW",
    description: "Consolidated state metrics, alerts, and high-level governance status",
  },
  // 1st Core Module: National Ranking
  {
    id: "nav-national-ranking",
    title: "National Ranking",
    hindiTitle: "राष्ट्रीय रैंकिंग",
    href: "/national-ranking",
    iconName: "Trophy",
    category: "CORE_MODULES",
    badge: "Module 1",
    description: "Benchmark Bihar against all states across NITI Aayog & central indices",
  },
  // 2nd Core Module: Law & Order Watchtower
  {
    id: "nav-law-and-order",
    title: "Law & Order",
    hindiTitle: "कानून एवं व्यवस्था",
    href: "/law-and-order",
    iconName: "ShieldAlert",
    category: "CORE_MODULES",
    badge: "Module 2",
    description: "District alert mapping, police response SLA, crime trends and CM action workflow",
  },
  // Disaster Management
  {
    id: "nav-emergency",
    title: "Disaster Management",
    hindiTitle: "आपदा प्रबंधन",
    href: "/emergency",
    iconName: "AlertTriangle",
    category: "CORE_MODULES",
    badge: "Disaster",
    description: "Barrage water levels, flood forecast, and disaster response staging",
  },
  // 3rd Core Module: CM Announcements
  {
    id: "nav-announcements",
    title: "CM Announcements",
    hindiTitle: "मुख्यमंत्री घोषणाएं",
    href: "/announcements",
    iconName: "Megaphone",
    category: "CORE_MODULES",
    badge: "Module 3",
    description: "Commitment lifecycle and execution velocity tracking",
  },
  // 4th Core Module: Economic & Investment
  {
    id: "nav-economic",
    title: "Economic & Investment",
    hindiTitle: "आर्थिक एवं निवेश",
    href: "/economic",
    iconName: "TrendingUp",
    category: "CORE_MODULES",
    badge: "Module 4",
    description: "Industrial investments, SIPB approvals, and GST revenue trends",
  },
  // 5th Core Module: Financial Progress
  {
    id: "nav-finance",
    title: "Financial Progress",
    hindiTitle: "वित्तीय प्रगति",
    href: "/financial-intelligence",
    iconName: "Landmark",
    category: "CORE_MODULES",
    badge: "Module 5",
    description: "Budget allocations, expenditure velocity, and fund release tracking",
  },
  // 6th Core Module: District Performance
  {
    id: "nav-districts",
    title: "District Performance",
    hindiTitle: "जिला प्रदर्शन",
    href: "/districts",
    iconName: "MapPin",
    category: "CORE_MODULES",
    badge: "38 Districts",
    description: "Spatial analytics, composite district rank, and division performance",
  },
  // 7th Core Module: Department Performance
  {
    id: "nav-departments",
    title: "Department Performance",
    hindiTitle: "विभागीय प्रदर्शन",
    href: "/departments",
    iconName: "Building2",
    category: "CORE_MODULES",
    badge: "44 Depts",
    description: "Scheme expenditure, budget utilization, and delayed projects",
  },
  // 8th Core Module: Public Grievance
  {
    id: "nav-grievances",
    title: "Public Grievance",
    hindiTitle: "जन शिकायत",
    href: "/grievances",
    iconName: "MessageSquareWarning",
    category: "CORE_MODULES",
    badge: "Module 8",
    description: "Lok Shikayat Nivaran and Janta Darbar resolution metrics",
  },
  // 9th Core Module: Media & Public Issues
  {
    id: "nav-media",
    title: "Media & Public Issues",
    hindiTitle: "मीडिया एवं जन मुद्दे",
    href: "/media",
    iconName: "Radio",
    category: "CORE_MODULES",
    badge: "Module 9",
    description: "Public perception, sentiment analysis, and emerging narrative tracking",
  },
  // 10th Core Module: Other States Innovation
  {
    id: "nav-innovation",
    title: "Other States Innovation",
    hindiTitle: "अन्य राज्य नवाचार",
    href: "/other-states-intelligence",
    iconName: "Lightbulb",
    category: "CORE_MODULES",
    badge: "Module 10",
    description: "Inter-state best practices, policy playbooks, and pilot transfers",
  },
  // Executive Tool: AI Assistant
  {
    id: "nav-ai-assistant",
    title: "AI Assistant",
    hindiTitle: "AI सहायक",
    href: "/ai-assistant",
    iconName: "Sparkles",
    category: "EXECUTIVE_TOOLS",
    badge: "AI Copilot",
    badgeVariant: "accent",
    description: "Conversational synthesis, correlation mining, and forecasting",
  },
  // Executive Tool: Language Converter
  {
    id: "nav-language-converter",
    title: "Language Converter",
    hindiTitle: "भाषा परिवर्तक (अनुवादक)",
    href: "/language-converter",
    iconName: "Languages",
    category: "EXECUTIVE_TOOLS",
    badge: "Bilingual",
    badgeVariant: "accent",
    description: "Bidirectional English <-> Hindi translation with governance glossary",
  },
  // Executive Tool: Upcoming Govt Events
  {
    id: "nav-upcoming-events",
    title: "Upcoming Govt Events",
    hindiTitle: "आगामी सरकारी कार्यक्रम",
    href: "/upcoming-events",
    iconName: "CalendarDays",
    category: "EXECUTIVE_TOOLS",
    badge: "Events",
    badgeVariant: "accent",
    description: "High-priority state programs, cabinet meets, conclaves & leadership itinerary",
  },
  // 13. CM Directives
  {
    id: "nav-directives",
    title: "CM Directives",
    hindiTitle: "CM निर्देश",
    href: "/cm-directives",
    iconName: "FileText",
    category: "EXECUTIVE_TOOLS",
    badge: "Module 14",
    badgeVariant: "secondary",
    description: "Timebound executive mandates, departmental matrix and verification",
  },
  // 14. Reports (Central Reporting Engine)
  {
    id: "nav-reports",
    title: "Reports",
    hindiTitle: "रिपोर्ट डिलीवरी",
    href: "/reports",
    iconName: "BarChart3",
    category: "EXECUTIVE_TOOLS",
    badge: "Module 15",
    badgeVariant: "accent",
    description: "Centralized governance intelligence reports, briefing books & scheduler",
  },
  // 15. Security & Administration
  {
    id: "nav-security-admin",
    title: "Security & Administration",
    hindiTitle: "सुरक्षा एवं प्रशासन",
    href: "/security-admin",
    iconName: "ShieldCheck",
    category: "SYSTEM",
    badge: "Module 16",
    badgeVariant: "accent",
    description: "User directory, RBAC matrix, access requests, audit trail & session security",
  },
  // 16. Platform Configuration
  {
    id: "nav-settings",
    title: "Platform Configuration",
    hindiTitle: "सिस्टम विन्यास",
    href: "/settings",
    iconName: "Settings",
    category: "SYSTEM",
    description: "Data sync pipelines, API adapters, and system diagnostics",
  },
];
