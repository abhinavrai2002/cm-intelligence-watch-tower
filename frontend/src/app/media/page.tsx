"use client";

import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Newspaper,
  MessageCircle,
  Layers,
  MapPin,
  Building2,
  MessageSquareQuote,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Radio,
  Flame,
  ShieldCheck,
  RefreshCw,
  Info,
} from "lucide-react";

import {
  MediaOverviewKpis,
  MediaArticleItem,
  MediaArticleCreateRequest,
  MediaSourceItem,
  MediaSourceCreateRequest,
  PublicIssueItem,
  PublicIssueCreateRequest,
  PublicIssueStatusRequest,
  IssueClusterItem,
  GovernmentResponseItem,
  GovernmentResponseCreateRequest,
  ClaimVerificationItem,
  ClaimVerificationCreateRequest,
  MediaAlertItem,
  DistrictMediaItem,
  DepartmentMediaItem,
  NarrativeThemeItem,
  MediaDetailResponse,
  PublicIssueDetailResponse,
} from "@/types/mediaIntelligence";
import { mediaIntelligenceService } from "@/services/mediaIntelligenceService";

import { MediaOverviewKpiCards } from "@/components/media/MediaOverviewKpiCards";
import { MediaChartsSection } from "@/components/media/MediaChartsSection";
import { ExecutiveMediaSummary } from "@/components/media/ExecutiveMediaSummary";
import { NewsArticleRegisterTable } from "@/components/media/NewsArticleRegisterTable";
import { NewsArticleDetailModal } from "@/components/media/NewsArticleDetailModal";
import { NewsArticleCreateModal } from "@/components/media/NewsArticleCreateModal";
import { MediaSourceManagementPanel } from "@/components/media/MediaSourceManagementPanel";
import { PublicIssueRegisterTable } from "@/components/media/PublicIssueRegisterTable";
import { PublicIssueDetailModal } from "@/components/media/PublicIssueDetailModal";
import { PublicIssueCreateModal } from "@/components/media/PublicIssueCreateModal";
import { IssueClusteringPanel } from "@/components/media/IssueClusteringPanel";
import { EmergingIssueDashboard } from "@/components/media/EmergingIssueDashboard";
import { DistrictMediaPanel } from "@/components/media/DistrictMediaPanel";
import { DepartmentMediaPanel } from "@/components/media/DepartmentMediaPanel";
import { NarrativeSentimentPanel } from "@/components/media/NarrativeSentimentPanel";
import { GovernmentResponseTracker } from "@/components/media/GovernmentResponseTracker";
import { MisinformationVerificationPanel } from "@/components/media/MisinformationVerificationPanel";
import { MediaAlertsPanel } from "@/components/media/MediaAlertsPanel";
import { MediaReportingPanel } from "@/components/media/MediaReportingPanel";

type ActiveTab =
  | "overview"
  | "news"
  | "issues"
  | "clusters"
  | "emerging"
  | "districts"
  | "departments"
  | "narratives"
  | "responses"
  | "verification"
  | "sources"
  | "alerts"
  | "reports";

export default function MediaPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [loading, setLoading] = useState(true);

  // Core datasets
  const [kpis, setKpis] = useState<MediaOverviewKpis | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [articles, setArticles] = useState<MediaArticleItem[]>([]);
  const [articlesTotal, setArticlesTotal] = useState(0);
  const [articlesPage, setArticlesPage] = useState(1);
  const [sources, setSources] = useState<MediaSourceItem[]>([]);
  const [issues, setIssues] = useState<PublicIssueItem[]>([]);
  const [issuesTotal, setIssuesTotal] = useState(0);
  const [issuesPage, setIssuesPage] = useState(1);
  const [clusters, setClusters] = useState<IssueClusterItem[]>([]);
  const [emergingIssues, setEmergingIssues] = useState<PublicIssueItem[]>([]);
  const [emergingRules, setEmergingRules] = useState<any[]>([]);
  const [districts, setDistricts] = useState<DistrictMediaItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentMediaItem[]>([]);
  const [narratives, setNarratives] = useState<NarrativeThemeItem[]>([]);
  const [responses, setResponses] = useState<GovernmentResponseItem[]>([]);
  const [verifications, setVerifications] = useState<ClaimVerificationItem[]>([]);
  const [alerts, setAlerts] = useState<MediaAlertItem[]>([]);
  const [reports, setReports] = useState<any>(null);

  // Modals & inspect state
  const [selectedArticleDetail, setSelectedArticleDetail] = useState<MediaDetailResponse | null>(null);
  const [selectedIssueDetail, setSelectedIssueDetail] = useState<PublicIssueDetailResponse | null>(null);
  const [showArticleCreateModal, setShowArticleCreateModal] = useState(false);
  const [showIssueCreateModal, setShowIssueCreateModal] = useState(false);

  // Filters
  const [filterDistrict, setFilterDistrict] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [
        kpisRes,
        analyticsRes,
        articlesRes,
        sourcesRes,
        issuesRes,
        clustersRes,
        emergingRes,
        rulesRes,
        districtsRes,
        deptsRes,
        narrativesRes,
        responsesRes,
        verifRes,
        alertsRes,
        reportsRes,
      ] = await Promise.all([
        mediaIntelligenceService.getOverview(),
        mediaIntelligenceService.getAnalytics(),
        mediaIntelligenceService.getArticles({
          district: filterDistrict || undefined,
          category: filterCategory || undefined,
          severity: filterSeverity || undefined,
          page: articlesPage,
          page_size: 10,
        }),
        mediaIntelligenceService.getSources(),
        mediaIntelligenceService.getIssues({
          district: filterDistrict || undefined,
          status: filterStatus || undefined,
          page: issuesPage,
          page_size: 10,
        }),
        mediaIntelligenceService.getClusters(),
        mediaIntelligenceService.getEmergingIssues(),
        mediaIntelligenceService.getEmergingRules(),
        mediaIntelligenceService.getDistrictAnalytics(),
        mediaIntelligenceService.getDepartmentAnalytics(),
        mediaIntelligenceService.getNarratives(),
        mediaIntelligenceService.getResponses(),
        mediaIntelligenceService.getVerifications(),
        mediaIntelligenceService.getAlerts(),
        mediaIntelligenceService.getReports(),
      ]);

      setKpis(kpisRes);
      setAnalytics(analyticsRes);
      setArticles(articlesRes.items);
      setArticlesTotal(articlesRes.total);
      setSources(sourcesRes);
      setIssues(issuesRes.items);
      setIssuesTotal(issuesRes.total);
      setClusters(clustersRes);
      setEmergingIssues(emergingRes);
      setEmergingRules(rulesRes);
      setDistricts(districtsRes);
      setDepartments(deptsRes);
      setNarratives(narrativesRes);
      setResponses(responsesRes);
      setVerifications(verifRes);
      setAlerts(alertsRes);
      setReports(reportsRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [articlesPage, issuesPage, filterDistrict, filterCategory, filterSeverity, filterStatus]);

  // Handler: Select Article
  const handleSelectArticle = async (articleId: string) => {
    const detail = await mediaIntelligenceService.getArticle(articleId);
    if (detail) setSelectedArticleDetail(detail);
  };

  // Handler: Select Issue
  const handleSelectIssue = async (issueId: string) => {
    const detail = await mediaIntelligenceService.getIssue(issueId);
    if (detail) setSelectedIssueDetail(detail);
  };

  // Handler: Create Article Submit
  const handleCreateArticleSubmit = async (data: MediaArticleCreateRequest) => {
    const created = await mediaIntelligenceService.createArticle(data);
    if (created) {
      await loadData();
    }
  };

  // Handler: Create Issue Submit
  const handleCreateIssueSubmit = async (data: PublicIssueCreateRequest) => {
    const created = await mediaIntelligenceService.createIssue(data);
    if (created) {
      await loadData();
    }
  };

  // Handler: Update Issue Status
  const handleUpdateIssueStatus = async (issueId: string, status: string, remarks: string) => {
    await mediaIntelligenceService.updateIssueStatus(issueId, { status, remarks });
    if (selectedIssueDetail) {
      const refreshed = await mediaIntelligenceService.getIssue(issueId);
      if (refreshed) setSelectedIssueDetail(refreshed);
    }
    await loadData();
  };

  // Handler: Add Source Submit
  const handleAddSourceSubmit = async (data: MediaSourceCreateRequest) => {
    await mediaIntelligenceService.createSource(data);
    await loadData();
  };

  // Handler: Probe Source
  const handleProbeSource = async (sourceId: string) => {
    await mediaIntelligenceService.collectSource(sourceId);
    await loadData();
  };

  // Handler: Log Government Response
  const handleLogResponseSubmit = async (data: GovernmentResponseCreateRequest) => {
    await mediaIntelligenceService.createResponse(data);
    await loadData();
  };

  // Handler: Submit Verification Claim
  const handleSubmitVerification = async (data: ClaimVerificationCreateRequest) => {
    await mediaIntelligenceService.createVerification(data);
    await loadData();
  };

  // Handler: Update Alert Status
  const handleUpdateAlertStatus = async (alertId: string, status: string, notes?: string) => {
    await mediaIntelligenceService.updateAlertStatus(alertId, status, notes);
    await loadData();
  };

  // Handler: Export CSV
  const handleExportCsv = () => {
    window.open(`${mediaIntelligenceService["baseUrl"]}/media-intelligence/articles/export/csv`, "_blank");
  };

  const navTabs: { id: ActiveTab; label: string; icon: any; count?: number }[] = [
    { id: "overview", label: "Media Overview", icon: LayoutDashboard },
    { id: "news", label: "News Monitoring", icon: Newspaper, count: articlesTotal },
    { id: "issues", label: "Public Issues", icon: MessageCircle, count: issuesTotal },
    { id: "emerging", label: "Emerging Issues", icon: Flame, count: emergingIssues.length },
    { id: "clusters", label: "Clustering & Deduplication", icon: Layers, count: clusters.length },
    { id: "districts", label: "38 Districts", icon: MapPin },
    { id: "departments", label: "Departments", icon: Building2 },
    { id: "narratives", label: "Narratives & Sentiment", icon: MessageSquareQuote },
    { id: "responses", label: "Government Response", icon: CheckCircle2, count: responses.length },
    { id: "verification", label: "Fact-Check Desk", icon: ShieldCheck, count: verifications.length },
    { id: "sources", label: "Media Sources", icon: Radio, count: sources.length },
    { id: "alerts", label: "Early-Warning Alerts", icon: AlertTriangle, count: alerts.length },
    { id: "reports", label: "Executive Briefing", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-6 lg:p-8 space-y-6">
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs font-bold text-primary px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20">
              MODULE 9
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              Information & Public Relations Department (IPRD) Cell
            </span>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs font-semibold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900">
              PROVISIONAL / DEMO DATA
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
            Media & Public Issues
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
            Bihar State Governance Command Center for journalistic surveillance, emerging concern alerts, and proactive administrative response.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={() => loadData()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-foreground transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Sync Feeds
          </button>
        </div>
      </div>

      {/* 2. Top-Level Responsive Tab Navigation Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-border/60 scrollbar-thin">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-card text-muted-foreground hover:text-foreground hover:bg-muted border border-border/60"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Sub-page View Contents */}
      {kpis && activeTab === "overview" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <MediaOverviewKpiCards
            kpis={kpis}
            onFilterChange={(key) => {
              if (key === "emerging_issues") setActiveTab("emerging");
              else if (key === "active_issues") setActiveTab("issues");
              else if (key === "healthy_sources") setActiveTab("sources");
              else setActiveTab("news");
            }}
          />

          <ExecutiveMediaSummary
            emergingIssues={emergingIssues}
            onSelectIssue={handleSelectIssue}
            onNavigateTab={(t) => setActiveTab(t as ActiveTab)}
          />

          <MediaChartsSection analyticsData={analytics} />

          {/* Quick News Sneak Peek */}
          <NewsArticleRegisterTable
            articles={articles.slice(0, 5)}
            total={articlesTotal}
            currentPage={1}
            totalPages={1}
            onPageChange={() => setActiveTab("news")}
            onSelectArticle={handleSelectArticle}
            onOpenCreateModal={() => setShowArticleCreateModal(true)}
            onSearchChange={(q) => {
              setActiveTab("news");
            }}
            onDistrictFilter={(d) => setFilterDistrict(d)}
            onCategoryFilter={(c) => setFilterCategory(c)}
            onSeverityFilter={(s) => setFilterSeverity(s)}
            onExportCsv={handleExportCsv}
          />
        </div>
      )}

      {/* Sub-page 2: News Monitoring */}
      {activeTab === "news" && (
        <div className="animate-in fade-in duration-200">
          <NewsArticleRegisterTable
            articles={articles}
            total={articlesTotal}
            currentPage={articlesPage}
            totalPages={Math.max(1, Math.ceil(articlesTotal / 10))}
            onPageChange={(p) => setArticlesPage(p)}
            onSelectArticle={handleSelectArticle}
            onOpenCreateModal={() => setShowArticleCreateModal(true)}
            onSearchChange={(q) => {
              // search trigger handled in service query
            }}
            onDistrictFilter={(d) => setFilterDistrict(d)}
            onCategoryFilter={(c) => setFilterCategory(c)}
            onSeverityFilter={(s) => setFilterSeverity(s)}
            onExportCsv={handleExportCsv}
            selectedDistrict={filterDistrict}
            selectedCategory={filterCategory}
            selectedSeverity={filterSeverity}
          />
        </div>
      )}

      {/* Sub-page 3: Public Issues */}
      {activeTab === "issues" && (
        <div className="animate-in fade-in duration-200">
          <PublicIssueRegisterTable
            issues={issues}
            total={issuesTotal}
            currentPage={issuesPage}
            totalPages={Math.max(1, Math.ceil(issuesTotal / 10))}
            onPageChange={(p) => setIssuesPage(p)}
            onSelectIssue={handleSelectIssue}
            onOpenCreateModal={() => setShowIssueCreateModal(true)}
            onStatusChangeClick={(iss) => handleSelectIssue(iss.issue_id)}
            onSearchChange={(q) => {}}
            onStatusFilter={(s) => setFilterStatus(s)}
            onSeverityFilter={(sev) => setFilterSeverity(sev)}
            onDistrictFilter={(d) => setFilterDistrict(d)}
            selectedStatus={filterStatus}
            selectedSeverity={filterSeverity}
            selectedDistrict={filterDistrict}
          />
        </div>
      )}

      {/* Sub-page 4: Emerging Issues Radar */}
      {activeTab === "emerging" && (
        <div className="animate-in fade-in duration-200">
          <EmergingIssueDashboard
            emergingIssues={emergingIssues}
            rules={emergingRules}
            onSelectIssue={handleSelectIssue}
          />
        </div>
      )}

      {/* Sub-page 5: Clustering & Deduplication */}
      {activeTab === "clusters" && (
        <div className="animate-in fade-in duration-200">
          <IssueClusteringPanel
            clusters={clusters}
            onAssociateArticle={(cId) => setActiveTab("news")}
          />
        </div>
      )}

      {/* Sub-page 6: 38 Districts */}
      {activeTab === "districts" && (
        <div className="animate-in fade-in duration-200">
          <DistrictMediaPanel
            districts={districts}
            onSelectDistrict={(code) => {
              setFilterDistrict(code);
              setActiveTab("news");
            }}
          />
        </div>
      )}

      {/* Sub-page 7: Departments */}
      {activeTab === "departments" && (
        <div className="animate-in fade-in duration-200">
          <DepartmentMediaPanel
            departments={departments}
            onSelectDepartment={(code) => {
              setActiveTab("news");
            }}
          />
        </div>
      )}

      {/* Sub-page 8: Narratives & Sentiment */}
      {activeTab === "narratives" && (
        <div className="animate-in fade-in duration-200">
          <NarrativeSentimentPanel
            narratives={narratives}
            sentimentData={analytics?.sentiment_summary}
          />
        </div>
      )}

      {/* Sub-page 9: Government Response */}
      {activeTab === "responses" && (
        <div className="animate-in fade-in duration-200">
          <GovernmentResponseTracker
            responses={responses}
            onLogResponseSubmit={handleLogResponseSubmit}
          />
        </div>
      )}

      {/* Sub-page 10: Fact-Check Desk */}
      {activeTab === "verification" && (
        <div className="animate-in fade-in duration-200">
          <MisinformationVerificationPanel
            verifications={verifications}
            onSubmitVerification={handleSubmitVerification}
          />
        </div>
      )}

      {/* Sub-page 11: Media Sources */}
      {activeTab === "sources" && (
        <div className="animate-in fade-in duration-200">
          <MediaSourceManagementPanel
            sources={sources}
            onAddSourceSubmit={handleAddSourceSubmit}
            onProbeSource={handleProbeSource}
          />
        </div>
      )}

      {/* Sub-page 12: Early-Warning Alerts */}
      {activeTab === "alerts" && (
        <div className="animate-in fade-in duration-200">
          <MediaAlertsPanel
            alerts={alerts}
            onUpdateAlertStatus={handleUpdateAlertStatus}
            onSelectIssue={handleSelectIssue}
          />
        </div>
      )}

      {/* Sub-page 13: Executive Media Briefing */}
      {activeTab === "reports" && kpis && (
        <div className="animate-in fade-in duration-200">
          <MediaReportingPanel
            reportData={reports}
            kpis={kpis}
            onExportCsv={handleExportCsv}
          />
        </div>
      )}

      {/* Modals */}
      <NewsArticleDetailModal
        detail={selectedArticleDetail}
        onClose={() => setSelectedArticleDetail(null)}
        onSelectIssue={handleSelectIssue}
      />

      <NewsArticleCreateModal
        isOpen={showArticleCreateModal}
        onClose={() => setShowArticleCreateModal(false)}
        onSubmit={handleCreateArticleSubmit}
      />

      <PublicIssueDetailModal
        detail={selectedIssueDetail}
        onClose={() => setSelectedIssueDetail(null)}
        onUpdateStatusSubmit={handleUpdateIssueStatus}
        onSelectArticle={handleSelectArticle}
      />

      <PublicIssueCreateModal
        isOpen={showIssueCreateModal}
        onClose={() => setShowIssueCreateModal(false)}
        onSubmit={handleCreateIssueSubmit}
      />
    </div>
  );
}
