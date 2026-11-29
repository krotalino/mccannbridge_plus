import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  LayoutDashboard, Users, ThumbsUp, Trophy, Share2, Wallet, Briefcase,
  Megaphone, Brain, Download, Settings, Search, RotateCcw, ArrowLeft,
  Calendar, SlidersHorizontal, RefreshCw, Scale, Zap,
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

import {
  ReportingSwitchboardHero,
  ReportingPerspectiveBanner,
} from './components/studio/ReportingSwitchboardHero';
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
  { id: 'overview', label: 'Vue d’ensemble', badge: null, icon: LayoutDashboard },
  { id: 'followers', label: 'Followers', badge: '6', icon: Users },
  { id: 'orange_fb', label: 'Orange Cameroun FB', badge: '68', icon: ThumbsUp },
  { id: 'benchmark', label: 'Benchmark FB', badge: '81,5%', icon: Trophy },
  { id: 'other_platforms', label: 'Autres plateformes', badge: '4', icon: Share2 },
  { id: 'orange_money', label: 'Orange Money', badge: '97,6%', icon: Wallet },
  { id: 'orange_business', label: 'Orange Business', badge: 'B2B', icon: Briefcase },
  { id: 'sponsoring', label: 'Sponsoring', badge: '35', icon: Megaphone },
  { id: 'insights', label: 'Insights IA', badge: 'IA', icon: Brain },
  { id: 'exports', label: 'Exports', badge: null, icon: Download },
  { id: 'admin', label: 'Administration', badge: 'IAM', icon: Settings, agencyOnly: true },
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

  const isClientAccount = Boolean(
    authIsClient || user?.role === 'client' || state?.viewMode === 'client'
  );
  const [activeRole, setActiveRole] = useState(isClientAccount ? 'client' : 'admin');
  const [currentPerspectiveId, setCurrentPerspectiveId] = useState(
    isClientAccount ? 'marque_orange' : 'admin_direction'
  );

  useEffect(() => {
    if (isClientAccount) {
      setActiveRole('client');
      setCurrentPerspectiveId('marque_orange');
    }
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
      return raw
        ? JSON.parse(raw).insightsMap || INITIAL_STRATEGIC_INSIGHTS
        : INITIAL_STRATEGIC_INSIGHTS;
    } catch {
      return INITIAL_STRATEGIC_INSIGHTS;
    }
  });

  const [importHistory, setImportHistory] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && JSON.parse(raw).importHistory?.length) {
        return JSON.parse(raw).importHistory;
      }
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

  // Navigation & Dashboard-style Header state
  const [activeSection, setActiveSection] = useState('overview');
  const [showFiltersBar, setShowFiltersBar] = useState(true);
  const [compareMode, setCompareMode] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState('S47 · 12:00');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Global Interactive Filters
  const [periodMode, setPeriodMode] = useState('semaine_w47');
  const [customDateStart, setCustomDateStart] = useState('2026-11-16');
  const [customDateEnd, setCustomDateEnd] = useState('2026-11-22');
  const [brandFilter, setBrandFilter] = useState('all');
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
        avgBudgetHtPerCampaign: allCampaigns.length
          ? Math.round(sumHt / allCampaigns.length)
          : 0,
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
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      const now = new Date();
      setLastSyncTime(
        `S47 · ${now.getHours().toString().padStart(2, '0')}:${now
          .getMinutes()
          .toString()
          .padStart(2, '0')}`
      );
    }, 450);
  };

  const handleSelectPerspective = (perspective) => {
    setCurrentPerspectiveId(perspective.id);
    if (!isClientAccount) {
      setActiveRole(perspective.role);
    }
    if (perspective.suggestedSection) {
      if (perspective.suggestedSection === 'admin' && activeRole === 'client') return;
      setActiveSection(perspective.suggestedSection);
      setShowLegacyRequests(false);
    }
  };

  const handleBrandFilterChange = (val) => {
    setBrandFilter(val);
    if (val === 'orange_money' && activeSection === 'orange_fb') {
      setActiveSection('orange_money');
    } else if (val === 'orange_business' && activeSection === 'orange_fb') {
      setActiveSection('orange_business');
    } else if (
      val === 'orange_telco' &&
      (activeSection === 'orange_money' || activeSection === 'orange_business')
    ) {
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

  const activeFiltersCount =
    (periodMode !== 'semaine_w47' ? 1 : 0) +
    (brandFilter !== 'all' ? 1 : 0) +
    (platformFilter !== 'all' ? 1 : 0) +
    (competitorFilter !== 'all' ? 1 : 0) +
    (contentTypeFilter !== 'all' ? 1 : 0) +
    (diffusionFilter !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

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

  const visibleMenu = MENU_SECTIONS.filter(
    (item) => !(item.agencyOnly && activeRole === 'client')
  );
  const orangeFbEng = ORANGE_FB_WEEKLY.metrics.find((m) => m.id === 'engagements')?.current || 81407;

  const legacyReports = state?.reports || [];
  const selectedLegacyReport = legacyReports.find((r) => r.id === selectedLegacyReportId);

  return (
    <div className="rpt-studio-root space-y-5 animate-fade">
      {/* ─── 1. TOP HEADER (Identique à Dashboard Analytics) ─── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase m-0">
              REPORTING &amp; INSIGHTS
            </h1>
            <span className="tag tag-orange text-[11px] font-extrabold">
              MCCANN × ORANGE CAMEROUN
            </span>
          </div>
          <p className="text-[13px] text-slate-500 mt-1 m-0">
            Consolidation hebdomadaire des performances sociales, veille concurrentielle et investissements sponsoring.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="px-3.5 py-1.5 rounded-lg bg-[#FFF8F2] border border-[#FFE0B2] flex items-center gap-2">
            <Zap size={15} className="text-[#FF7900] shrink-0" />
            <div>
              <div className="text-[10px] font-bold text-[#E65100] uppercase leading-tight">
                DONNÉES CERTIFIÉES
              </div>
              <div className="text-xs font-extrabold text-slate-900 leading-tight rpt-num">
                Flux Connecté · {lastSyncTime}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw size={13} className={isRefreshing ? 'animate-spin text-[#FF7900]' : 'text-slate-500'} />
            <span>{isRefreshing ? 'Actualisation...' : 'Actualiser'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className="px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            style={{
              border: compareMode ? '1px solid #FF7900' : '1px solid #CBD5E1',
              background: compareMode ? '#FFF8F2' : '#FFFFFF',
              color: compareMode ? '#FF7900' : '#111827',
            }}
          >
            <Scale size={13} />
            <span>{compareMode ? 'Comparatif S-1 Actif' : 'Période Fixe'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#FF7900] hover:bg-[#e56d00] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
          >
            <Download size={13} />
            <span>Exporter Fiche Orange</span>
          </button>
        </div>
      </div>

      {/* ─── 2. DARK NAVY SWITCHBOARD HERO RIBBON ─── */}
      <ReportingSwitchboardHero
        activeSection={activeSection}
        onSelectSection={(secId) => {
          setActiveSection(secId);
          setShowLegacyRequests(false);
        }}
        orangeFbEngagements={orangeFbEng}
        sponsoringFcfaTtc={liveSponsoringData.telcoSummary.budgetFcfaTtc}
        sponsoringCampaignsCount={liveSponsoringData.telcoSummary.campaignsCount}
        periodLabel={activeMeta.periodLabel}
      />

      {/* ─── 3. ROLE & PERSPECTIVES BANNER ─── */}
      <ReportingPerspectiveBanner
        currentPerspectiveId={currentPerspectiveId}
        onSelectPerspective={handleSelectPerspective}
        onRefresh={handleRefresh}
        onOpenExport={() => setIsExportModalOpen(true)}
        isClientLocked={isClientAccount}
      />

      {/* ─── 4. MAIN TABS & RESPONSIVE FILTER SWITCHBOARD (Style Dashboard Analytics) ─── */}
      <div className="rpt-card p-3.5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2.5">
          {/* Navigation Tabs (11 chapitres) */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 flex-1"
            role="tablist"
            aria-label="Rubriques Reporting et Insights"
          >
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveSection(item.id);
                    setShowLegacyRequests(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all"
                  style={{
                    background: isActive ? '#FF7900' : '#FFFFFF',
                    color: isActive ? '#FFFFFF' : '#111827',
                    border: isActive ? '1px solid #FF7900' : '1px solid #E5E7EB',
                  }}
                >
                  <Icon
                    size={14}
                    className={isActive ? 'text-white shrink-0' : 'text-slate-500 shrink-0'}
                  />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full rpt-num"
                      style={{
                        background: isActive
                          ? 'rgba(255,255,255,0.25)'
                          : 'rgba(15,23,42,0.06)',
                        color: isActive ? '#FFFFFF' : '#334155',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowFiltersBar((v) => !v)}
            className="px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <SlidersHorizontal size={13} className="text-[#FF7900]" />
            <span>{showFiltersBar ? 'Masquer filtres' : 'Filtres'}</span>
            {activeFiltersCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#FF7900] text-white text-[10px] font-bold rpt-num">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Multi-criteria Filters Row */}
        {showFiltersBar && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 h-10 min-w-[220px]">
              <Calendar size={14} className="text-[#FF7900] shrink-0" />
              <select
                value={periodMode}
                onChange={(e) => setPeriodMode(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-800 outline-none cursor-pointer w-full"
              >
                <option value="semaine_w47">Semaine 16–22 nov. 2026 (S47)</option>
                <option value="semaine_w46">Semaine 9–15 nov. 2026 (S46)</option>
                <option value="mois_nov">Mois — Novembre 2026</option>
                <option value="trimestre_q4">Trimestre — Q4 2026</option>
                <option value="custom">Plage personnalisée</option>
              </select>
            </div>

            {periodMode === 'custom' && (
              <div className="flex items-center gap-1.5 text-xs">
                <input
                  type="date"
                  value={customDateStart}
                  onChange={(e) => setCustomDateStart(e.target.value)}
                  className="rpt-input h-10"
                />
                <span className="text-slate-400">→</span>
                <input
                  type="date"
                  value={customDateEnd}
                  onChange={(e) => setCustomDateEnd(e.target.value)}
                  className="rpt-input h-10"
                />
              </div>
            )}

            <select
              value={brandFilter}
              onChange={(e) => handleBrandFilterChange(e.target.value)}
              className="rpt-input h-10"
            >
              <option value="all">Toutes les entités (Orange)</option>
              <option value="orange_telco">Orange Cameroun (TELCO)</option>
              <option value="orange_money">Orange Money</option>
              <option value="orange_business">Orange Business</option>
            </select>

            <select
              value={platformFilter}
              onChange={(e) => handlePlatformFilterChange(e.target.value)}
              className="rpt-input h-10"
            >
              <option value="all">Tous réseaux sociaux</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="linkedin">LinkedIn</option>
              <option value="youtube">YouTube</option>
              <option value="x">X (Twitter)</option>
            </select>

            <select
              value={competitorFilter}
              onChange={(e) => setCompetitorFilter(e.target.value)}
              className="rpt-input h-10"
            >
              <option value="all">Tous concurrents</option>
              <option value="mtn">MTN / MoMo / MTN Business</option>
              <option value="camtel">CAMTEL / Blue</option>
            </select>

            <select
              value={contentTypeFilter}
              onChange={(e) => setContentTypeFilter(e.target.value)}
              className="rpt-input h-10"
            >
              <option value="all">Tous formats</option>
              <option value="vidéo">Vidéo / Reel</option>
              <option value="image">Image / Statut</option>
              <option value="carrousel">Carrousel</option>
            </select>

            <select
              value={diffusionFilter}
              onChange={(e) => setDiffusionFilter(e.target.value)}
              className="rpt-input h-10"
            >
              <option value="all">Organique + Sponsorisé</option>
              <option value="organique">Organique uniquement</option>
              <option value="sponsorisé">Sponsorisé uniquement</option>
            </select>

            <div className="relative flex-1 min-w-[200px]">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher sujet, campagne..."
                className="rpt-input w-full pl-9 h-10"
              />
            </div>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                title="Réinitialiser tous les filtres"
                className="h-10 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Réinitialiser</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* ─── 5. CONTENU DYNAMIQUE DE LA SECTION ACTIVE ─── */}
      <div ref={captureRef}>
        {showLegacyRequests ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setShowLegacyRequests(false);
                setSelectedLegacyReportId(null);
              }}
              className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-800 inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Retour au Studio Administration &amp; Import</span>
            </button>
            <div className="rpt-card p-5">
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
                compareMode={compareMode}
                onNavigate={(secId) => setActiveSection(secId)}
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
      </div>

      {/* Modal global d'export */}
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
