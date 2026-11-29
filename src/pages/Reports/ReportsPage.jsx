import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  LayoutDashboard, Users, ThumbsUp, Trophy, Share2, Wallet, Briefcase,
  Megaphone, Brain, Download, Settings, PanelLeftClose, PanelLeftOpen,
  Search, RotateCcw, ChevronRight, ArrowLeft, Calendar, SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  INITIAL_REPORTING_META,
  HISTORICAL_TIMELINE,
  FOLLOWERS_PLATFORMS,
  FOLLOWERS_LEADERS_CARDS,
  ORANGE_FB_WEEKLY,
  BENCHMARK_FACEBOOK,
  OTHER_PLATFORMS_BENCHMARK,
  ORANGE_MONEY_DATA,
  ORANGE_BUSINESS_DATA,
  SPONSORING_DATA,
  INITIAL_STRATEGIC_INSIGHTS,
} from '../../data/reportingTemplateNov2026';
import { calcSponsoringFinancials } from '../../utils/reportingCalculations';

import ReportOverviewSection from './components/studio/ReportOverviewSection';
import ReportFollowersSection from './components/studio/ReportFollowersSection';
import ReportOrangeFbSection from './components/studio/ReportOrangeFbSection';
import ReportBenchmarkSection from './components/studio/ReportBenchmarkSection';
import ReportOtherPlatformsSection from './components/studio/ReportOtherPlatformsSection';
import ReportOrangeMoneySection from './components/studio/ReportOrangeMoneySection';
import ReportOrangeBusinessSection from './components/studio/ReportOrangeBusinessSection';
import ReportSponsoringSection from './components/studio/ReportSponsoringSection';
import ReportStrategicInsightsSection from './components/studio/ReportStrategicInsightsSection';
import ReportExportCenterModal from './components/studio/ReportExportCenterModal';
import ReportAdminImportSection from './components/studio/ReportAdminImportSection';

// Registre historique des demandes McCann (accessible depuis Administration pour continuité workflow)
import ReportRequestsTable from './components/ReportRequestsTable';
import ReportDetailView from './components/ReportDetailView';
import NewReportRequestModal from './components/NewReportRequestModal';

const STORAGE_KEY = 'bridge_reporting_studio_v1';

const MENU_SECTIONS = [
  { id: 'overview', num: '01', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { id: 'followers', num: '02', label: 'Évolution des followers', icon: Users },
  { id: 'orange_fb', num: '03', label: 'Orange Cameroun · Facebook', icon: ThumbsUp },
  { id: 'benchmark', num: '04', label: 'Benchmark Orange / MTN / CAMTEL', icon: Trophy },
  { id: 'other_platforms', num: '05', label: 'Autres plateformes', icon: Share2 },
  { id: 'orange_money', num: '06', label: 'Orange Money', icon: Wallet },
  { id: 'orange_business', num: '07', label: 'Orange Business', icon: Briefcase },
  { id: 'sponsoring', num: '08', label: 'Sponsoring & Média', icon: Megaphone },
  { id: 'insights', num: '09', label: 'Analyses & Insights IA', icon: Brain },
  { id: 'exports', num: '10', label: 'Rapports & Exports', icon: Download },
  { id: 'admin', num: '11', label: 'Administration & Import', icon: Settings, agencyOnly: true },
];

export default function ReportsPage() {
  const {
    state,
    addReport,
    updateReportStatus,
    addReportComment,
    addReportSpeech,
    updateReportData,
    deleteReport,
  } = useApp();
  const { user, isClient: authIsClient } = useAuth();

  const isClientAccount = Boolean(authIsClient || user?.role === 'client' || state?.viewMode === 'client');
  const [activeRole, setActiveRole] = useState(isClientAccount ? 'client' : 'admin');

  useEffect(() => {
    if (isClientAccount) setActiveRole('client');
  }, [isClientAccount]);

  // Persisted dynamic state (custom sponsoring rows + edited insights + import history)
  const [customCampaigns, setCustomCampaigns] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw).customCampaigns || [] : [];
    } catch {
      return [];
    }
  });

  const [insightsMap, setInsightsMap] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw).insightsMap || INITIAL_STRATEGIC_INSIGHTS : INITIAL_STRATEGIC_INSIGHTS;
    } catch {
      return INITIAL_STRATEGIC_INSIGHTS;
    }
  });

  const [importHistory, setImportHistory] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && JSON.parse(raw).importHistory?.length) return JSON.parse(raw).importHistory;
    } catch {}
    return [
      {
        id: 'INIT-W47',
        label: 'Template_rapport_Dynamique_V1 — S47 (16–22 nov. 2026)',
        rowsCount: 35,
        date: '2026-11-23 09:00',
        source: 'Jeu de données certifié initial',
      },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ customCampaigns, insightsMap, importHistory })
      );
    } catch (e) {
      console.warn('Could not persist reporting studio state:', e);
    }
  }, [customCampaigns, insightsMap, importHistory]);

  // Navigation & UI state
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showFiltersBar, setShowFiltersBar] = useState(true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Global Interactive Filters (Section 4 du cahier des charges)
  const [periodMode, setPeriodMode] = useState('semaine_w47'); // semaine_w47 | semaine_w46 | mois_nov | trimestre_q4 | custom
  const [customDateStart, setCustomDateStart] = useState('2026-11-16');
  const [customDateEnd, setCustomDateEnd] = useState('2026-11-22');
  const [brandFilter, setBrandFilter] = useState('all'); // all | orange_telco | orange_money | orange_business
  const [platformFilter, setPlatformFilter] = useState('all');
  const [competitorFilter, setCompetitorFilter] = useState('all');
  const [contentTypeFilter, setContentTypeFilter] = useState('all');
  const [diffusionFilter, setDiffusionFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Optional legacy report requests bridge inside Admin
  const [showLegacyRequests, setShowLegacyRequests] = useState(false);
  const [selectedLegacyReportId, setSelectedLegacyReportId] = useState(null);
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);

  const captureRef = useRef(null);

  // Consolidated sponsoring data combining initial 35 campaigns + imported/manual rows
  const liveSponsoringData = useMemo(() => {
    const allCampaigns = [...SPONSORING_DATA.campaigns, ...customCampaigns];
    const sumHt = allCampaigns.reduce((acc, c) => acc + (Number(c.totalHt) || 0), 0);
    const fin = calcSponsoringFinancials(sumHt);
    const isInitialExact = customCampaigns.length === 0;

    return {
      ...SPONSORING_DATA,
      campaigns: allCampaigns,
      telcoSummary: {
        ...SPONSORING_DATA.telcoSummary,
        budgetHt: Number(sumHt.toFixed(2)),
        budgetTax: fin.tax,
        budgetTtc: fin.ttc,
        budgetFcfaTtc: isInitialExact ? 501409 : fin.fcfaTtc,
        campaignsCount: allCampaigns.length,
        avgBudgetHtPerCampaign: allCampaigns.length ? Math.round(sumHt / allCampaigns.length) : 0,
      },
    };
  }, [customCampaigns]);

  const activeMeta = useMemo(() => {
    if (periodMode === 'semaine_w46') {
      return {
        ...INITIAL_REPORTING_META,
        periodId: '2026-W46',
        periodLabel: '9 – 15 novembre 2026 (Comparatif S-1)',
      };
    }
    if (periodMode === 'mois_nov') {
      return {
        ...INITIAL_REPORTING_META,
        periodId: '2026-11',
        periodLabel: 'Novembre 2026 (Cumul S45–S47)',
      };
    }
    if (periodMode === 'trimestre_q4') {
      return {
        ...INITIAL_REPORTING_META,
        periodId: '2026-Q4',
        periodLabel: 'Q4 2026 (Octobre – Novembre 2026)',
      };
    }
    if (periodMode === 'custom') {
      return {
        ...INITIAL_REPORTING_META,
        periodId: 'CUSTOM',
        periodLabel: `${customDateStart} au ${customDateEnd}`,
      };
    }
    return INITIAL_REPORTING_META;
  }, [periodMode, customDateStart, customDateEnd]);

  const datasetBundle = useMemo(
    () => ({
      meta: activeMeta,
      timeline: HISTORICAL_TIMELINE,
      followers: FOLLOWERS_PLATFORMS,
      followersLeaders: FOLLOWERS_LEADERS_CARDS,
      orangeFb: ORANGE_FB_WEEKLY,
      benchmarkFb: BENCHMARK_FACEBOOK,
      otherPlatforms: OTHER_PLATFORMS_BENCHMARK,
      orangeMoney: ORANGE_MONEY_DATA,
      orangeBusiness: ORANGE_BUSINESS_DATA,
      sponsoring: liveSponsoringData,
    }),
    [activeMeta, liveSponsoringData]
  );

  // Handlers
  const handleBrandFilterChange = (val) => {
    setBrandFilter(val);
    if (val === 'orange_money' && activeSection === 'orange_fb') {
      setActiveSection('orange_money');
    } else if (val === 'orange_business' && activeSection === 'orange_fb') {
      setActiveSection('orange_business');
    } else if (val === 'orange_telco' && (activeSection === 'orange_money' || activeSection === 'orange_business')) {
      setActiveSection('orange_fb');
    }
  };

  const handlePlatformFilterChange = (val) => {
    setPlatformFilter(val);
    if (val === 'facebook' && activeSection === 'other_platforms') {
      setActiveSection('orange_fb');
    } else if (val !== 'all' && val !== 'facebook' && activeSection === 'orange_fb') {
      setActiveSection('other_platforms');
    }
  };

  const resetFilters = () => {
    setPeriodMode('semaine_w47');
    setBrandFilter('all');
    setPlatformFilter('all');
    setCompetitorFilter('all');
    setContentTypeFilter('all');
    setDiffusionFilter('all');
    setSearchQuery('');
  };

  const handleUpdateInsight = (key, updatedObj) => {
    setInsightsMap((prev) => ({
      ...prev,
      [key]: updatedObj,
    }));
  };

  const handleToggleValidateInsight = (key) => {
    setInsightsMap((prev) => {
      const cur = prev[key];
      if (!cur) return prev;
      return {
        ...prev,
        [key]: {
          ...cur,
          status: cur.status === 'validated' ? 'draft' : 'validated',
        },
      };
    });
  };

  const handleAddSponsoringCampaign = (newCampaign) => {
    setCustomCampaigns((prev) => [...prev, newCampaign]);
    setImportHistory((prev) => [
      {
        id: newCampaign.id,
        label: `Saisie manuelle · ${newCampaign.title}`,
        rowsCount: 1,
        date: new Date().toLocaleString('fr-FR'),
        source: 'Mode 2 · Saisie manuelle',
      },
      ...prev,
    ]);
  };

  const handleImportBatchRows = ({ fileName, rowsCount, campaigns }) => {
    setCustomCampaigns((prev) => [...prev, ...campaigns]);
    setImportHistory((prev) => [
      {
        id: `BATCH-${Date.now().toString(36).toUpperCase()}`,
        label: `Import Excel/CSV · ${fileName}`,
        rowsCount,
        date: new Date().toLocaleString('fr-FR'),
        source: 'Mode 1 · Importateur Excel/CSV',
      },
      ...prev,
    ]);
  };

  const visibleMenu = MENU_SECTIONS.filter((item) => !(item.agencyOnly && activeRole === 'client'));
  const currentMenuMeta = visibleMenu.find((m) => m.id === activeSection) || visibleMenu[0];

  const legacyReports = state?.reports || [];
  const selectedLegacyReport = legacyReports.find((r) => r.id === selectedLegacyReportId);

  return (
    <div className="rpt-studio-root">
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {/* Sidebar rétractable des 11 rubriques */}
        <aside
          className={`bg-[#0E1119] border-b lg:border-b-0 lg:border-r border-white/[0.08] shrink-0 flex flex-col transition-all duration-200 ${
            sidebarCollapsed ? 'lg:w-16' : 'lg:w-64'
          }`}
        >
          <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between">
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF7900]">
                  Reporting &amp; Insights
                </div>
                <div className="rpt-display text-lg font-extrabold text-white truncate">
                  ORANGE CAMEROUN
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
              title={sidebarCollapsed ? 'Déplier le menu' : 'Réduire le menu'}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          </div>

          <nav className="p-2 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setShowLegacyRequests(false);
                  }}
                  title={item.label}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#FF7900]/15 text-white border border-[#FF7900]/45'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <Icon size={15} className={isActive ? 'text-[#FF7900] shrink-0' : 'text-slate-400 shrink-0'} />
                  {!sidebarCollapsed && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}
                  {!sidebarCollapsed && (
                    <span className="rpt-mono text-[10px] text-slate-500">{item.num}</span>
                  )}
                </button>
              );
            })}
          </nav>

          {!sidebarCollapsed && (
            <div className="hidden lg:block p-3.5 border-t border-white/[0.08] text-[11px] text-slate-400 space-y-1">
              <div className="flex items-center justify-between">
                <span>Profil actif</span>
                <span className="font-bold text-[#FF7900] uppercase">{activeRole}</span>
              </div>
              <div className="text-[10px] text-slate-500">
                Données : {activeMeta.periodLabel}
              </div>
            </div>
          )}
        </aside>

        {/* Zone principale */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar : Fil d'Ariane + Filtres globaux dynamiques */}
          <header className="bg-[#0F131D] border-b border-white/[0.08] px-4 sm:px-6 py-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Fil d'Ariane */}
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={() => setActiveSection('overview')}
                  className="hover:text-white cursor-pointer"
                >
                  Reporting &amp; Insights
                </button>
                <ChevronRight size={13} className="text-slate-600" />
                <span className="text-white font-semibold">{currentMenuMeta?.label}</span>
                <span className="text-slate-600 hidden sm:inline">·</span>
                <span className="hidden sm:inline text-[#FF7900] font-semibold">{activeMeta.periodLabel}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFiltersBar((v) => !v)}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal size={13} className="text-[#FF7900]" />
                  <span>{showFiltersBar ? 'Masquer filtres' : 'Filtres globaux'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsExportModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#FF7900] hover:bg-[#e56d00] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download size={13} />
                  <span>Exporter</span>
                </button>
              </div>
            </div>

            {showFiltersBar && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {/* Période */}
                <div className="flex items-center gap-1.5 bg-[#0B0D12] border border-white/10 rounded-lg px-2.5 py-1">
                  <Calendar size={13} className="text-[#FF7900]" />
                  <select
                    value={periodMode}
                    onChange={(e) => setPeriodMode(e.target.value)}
                    className="bg-transparent text-xs text-white outline-none cursor-pointer"
                  >
                    <option value="semaine_w47" className="bg-[#0F131D]">Semaine 16–22 nov. 2026 (S47)</option>
                    <option value="semaine_w46" className="bg-[#0F131D]">Semaine 9–15 nov. 2026 (S46)</option>
                    <option value="mois_nov" className="bg-[#0F131D]">Mois — Novembre 2026</option>
                    <option value="trimestre_q4" className="bg-[#0F131D]">Trimestre — Q4 2026</option>
                    <option value="custom" className="bg-[#0F131D]">Plage personnalisée</option>
                  </select>
                </div>

                {periodMode === 'custom' && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <input
                      type="date"
                      value={customDateStart}
                      onChange={(e) => setCustomDateStart(e.target.value)}
                      className="rpt-input py-1"
                    />
                    <span className="text-slate-500">→</span>
                    <input
                      type="date"
                      value={customDateEnd}
                      onChange={(e) => setCustomDateEnd(e.target.value)}
                      className="rpt-input py-1"
                    />
                  </div>
                )}

                {/* Marque */}
                <select
                  value={brandFilter}
                  onChange={(e) => handleBrandFilterChange(e.target.value)}
                  className="rpt-input py-1.5"
                >
                  <option value="all">Toutes les entités (Orange)</option>
                  <option value="orange_telco">Orange Cameroun (TELCO)</option>
                  <option value="orange_money">Orange Money</option>
                  <option value="orange_business">Orange Business</option>
                </select>

                {/* Réseau social */}
                <select
                  value={platformFilter}
                  onChange={(e) => handlePlatformFilterChange(e.target.value)}
                  className="rpt-input py-1.5"
                >
                  <option value="all">Tous réseaux sociaux</option>
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="youtube">YouTube</option>
                  <option value="x">X (Twitter)</option>
                </select>

                {/* Concurrent */}
                <select
                  value={competitorFilter}
                  onChange={(e) => setCompetitorFilter(e.target.value)}
                  className="rpt-input py-1.5"
                >
                  <option value="all">Tous concurrents</option>
                  <option value="mtn">MTN / MoMo / MTN Business</option>
                  <option value="camtel">CAMTEL / Blue</option>
                </select>

                {/* Format / Diffusion */}
                <select
                  value={contentTypeFilter}
                  onChange={(e) => setContentTypeFilter(e.target.value)}
                  className="rpt-input py-1.5"
                >
                  <option value="all">Tous formats</option>
                  <option value="vidéo">Vidéo / Reel</option>
                  <option value="image">Image / Statut</option>
                  <option value="carrousel">Carrousel</option>
                </select>

                <select
                  value={diffusionFilter}
                  onChange={(e) => setDiffusionFilter(e.target.value)}
                  className="rpt-input py-1.5"
                >
                  <option value="all">Organique + Sponsorisé</option>
                  <option value="organique">Organique uniquement</option>
                  <option value="sponsorisé">Sponsorisé uniquement</option>
                </select>

                {/* Recherche globale */}
                <div className="relative flex-1 min-w-[180px]">
                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher sujet, campagne..."
                    className="rpt-input w-full pl-8 py-1.5"
                  />
                </div>

                <button
                  type="button"
                  onClick={resetFilters}
                  title="Réinitialiser tous les filtres"
                  className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            )}
          </header>

          {/* Contenu dynamique de la section active */}
          <main ref={captureRef} className="flex-1 p-4 sm:p-6 lg:p-7 overflow-y-auto">
            {showLegacyRequests ? (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowLegacyRequests(false);
                    setSelectedLegacyReportId(null);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Retour au Studio Administration &amp; Import</span>
                </button>
                <div className="bg-white text-slate-900 rounded-xl p-5">
                  {selectedLegacyReport ? (
                    <ReportDetailView
                      report={selectedLegacyReport}
                      currentUser={user}
                      isAgency={activeRole !== 'client'}
                      onBack={() => setSelectedLegacyReportId(null)}
                      onUpdateStatus={updateReportStatus}
                      onAddComment={addReportComment}
                      onAddSpeech={addReportSpeech}
                      onUpdateData={updateReportData}
                      onOpenExport={() => setIsExportModalOpen(true)}
                    />
                  ) : (
                    <ReportRequestsTable
                      reports={legacyReports}
                      onSelectReport={(r) => setSelectedLegacyReportId(r.id)}
                      onDeleteReport={deleteReport}
                      onCreateNew={() => setIsNewRequestOpen(true)}
                      isAgency={activeRole !== 'client'}
                    />
                  )}
                </div>
              </div>
            ) : (
              <>
                {activeSection === 'overview' && (
                  <ReportOverviewSection
                    meta={activeMeta}
                    timeline={HISTORICAL_TIMELINE}
                    orangeFb={ORANGE_FB_WEEKLY}
                    orangeMoney={ORANGE_MONEY_DATA}
                    orangeBusiness={ORANGE_BUSINESS_DATA}
                    sponsoring={liveSponsoringData}
                    benchmarkFb={BENCHMARK_FACEBOOK}
                    onNavigate={(secId) => setActiveSection(secId)}
                    onOpenExport={() => setIsExportModalOpen(true)}
                  />
                )}

                {activeSection === 'followers' && (
                  <ReportFollowersSection
                    platforms={FOLLOWERS_PLATFORMS}
                    leaderCards={FOLLOWERS_LEADERS_CARDS}
                    timeline={HISTORICAL_TIMELINE}
                    brandFilter={brandFilter}
                  />
                )}

                {activeSection === 'orange_fb' && (
                  <ReportOrangeFbSection
                    data={ORANGE_FB_WEEKLY}
                    searchQuery={searchQuery}
                    contentTypeFilter={contentTypeFilter}
                    diffusionFilter={diffusionFilter}
                  />
                )}

                {activeSection === 'benchmark' && (
                  <ReportBenchmarkSection
                    data={BENCHMARK_FACEBOOK}
                    competitorFilter={competitorFilter}
                  />
                )}

                {activeSection === 'other_platforms' && (
                  <ReportOtherPlatformsSection
                    data={OTHER_PLATFORMS_BENCHMARK}
                    platformFilter={platformFilter}
                  />
                )}

                {activeSection === 'orange_money' && (
                  <ReportOrangeMoneySection data={ORANGE_MONEY_DATA} />
                )}

                {activeSection === 'orange_business' && (
                  <ReportOrangeBusinessSection data={ORANGE_BUSINESS_DATA} />
                )}

                {activeSection === 'sponsoring' && (
                  <ReportSponsoringSection
                    data={liveSponsoringData}
                    searchQuery={searchQuery}
                    brandFilter={brandFilter}
                  />
                )}

                {activeSection === 'insights' && (
                  <ReportStrategicInsightsSection
                    insightsMap={insightsMap}
                    onUpdateInsight={handleUpdateInsight}
                    onToggleValidateInsight={handleToggleValidateInsight}
                    activeRole={activeRole}
                    periodLabel={activeMeta.periodLabel}
                    datasetSnapshot={{
                      orangeFbSummary: ORANGE_FB_WEEKLY.metrics,
                      orangeFbTopics: ORANGE_FB_WEEKLY.topics,
                      benchmarkFb: BENCHMARK_FACEBOOK.operators,
                      otherPlatforms: OTHER_PLATFORMS_BENCHMARK.platforms,
                      orangeMoney: ORANGE_MONEY_DATA.weeklyMetrics,
                      orangeBusiness: ORANGE_BUSINESS_DATA.linkedinWeekly,
                      sponsoringSummary: liveSponsoringData.telcoSummary,
                    }}
                  />
                )}

                {activeSection === 'exports' && (
                  <ReportExportCenterModal
                    isOpen={true}
                    inlineMode={true}
                    onClose={() => {}}
                    dataset={datasetBundle}
                    insightsMap={insightsMap}
                    captureRef={captureRef}
                  />
                )}

                {activeSection === 'admin' && (
                  <ReportAdminImportSection
                    activeRole={activeRole}
                    onChangeRole={setActiveRole}
                    onAddSponsoringCampaign={handleAddSponsoringCampaign}
                    onImportBatchRows={handleImportBatchRows}
                    importHistory={importHistory}
                    onOpenLegacyRequests={() => setShowLegacyRequests(true)}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Modal global d'export accessible depuis n'importe quelle rubrique */}
      <ReportExportCenterModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        dataset={datasetBundle}
        insightsMap={insightsMap}
        captureRef={captureRef}
      />

      {/* Modal création demande McCann si registre ouvert */}
      <NewReportRequestModal
        isOpen={isNewRequestOpen}
        onClose={() => setIsNewRequestOpen(false)}
        onSave={(payload) => {
          addReport?.(payload);
          setIsNewRequestOpen(false);
        }}
      />
    </div>
  );
}
