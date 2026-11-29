import React, { useState } from 'react';
import {
  AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import {
  ArrowRight, BarChart3, Users, ThumbsUp, Trophy, Share2,
  Wallet, Briefcase, Megaphone, Brain, ShieldAlert, Eye, Layers,
} from 'lucide-react';
import { KpiCard, InsightCallout } from './ReportSharedUI';
import { calcEvolutionPct, formatMetricValue } from '../../../../utils/reportingCalculations';

export default function ReportOverviewSection({
  meta,
  timeline = [],
  orangeFb,
  orangeMoney,
  orangeBusiness,
  sponsoring,
  benchmarkFb,
  compareMode = true,
  onNavigate,
}) {
  const [chartMode, setChartMode] = useState('engagements'); // 'engagements' | 'reach_views'

  const fbEng = orangeFb.metrics.find((m) => m.id === 'engagements');
  const fbReach = orangeFb.metrics.find((m) => m.id === 'reach');
  const fbViews = orangeFb.metrics.find((m) => m.id === 'videoViews');
  const omEng = orangeMoney.weeklyMetrics.find((m) => m.id === 'engagements');
  const obImpr = orangeBusiness.linkedinWeekly.find((m) => m.id === 'impressions');

  const kpiCards = [
    {
      label: 'Engagements Orange FB',
      value: fbEng.current,
      previousValue: compareMode ? fbEng.previous : undefined,
      evolution: compareMode ? calcEvolutionPct(fbEng.current, fbEng.previous) : undefined,
      sparkline: timeline.map((w) => w.orangeFbEngagements),
      accentColor: '#FF7900',
      categoryLabel: 'Social',
      categoryIcon: <ThumbsUp size={10} />,
      formulaTooltip:
        'Somme des réactions, commentaires et partages sur les 68 posts Facebook Orange Cameroun.',
      targetSection: 'orange_fb',
    },
    {
      label: 'Portée Orange FB',
      value: fbReach.current,
      previousValue: compareMode ? fbReach.previous : undefined,
      evolution: compareMode ? calcEvolutionPct(fbReach.current, fbReach.previous) : undefined,
      sparkline: timeline.map((w) => w.orangeFbReach),
      accentColor: '#2563EB',
      categoryLabel: 'Portée',
      categoryIcon: <Layers size={10} />,
      formulaTooltip:
        'Nombre total de personnes uniques exposées aux contenus Facebook Orange Cameroun.',
      targetSection: 'orange_fb',
    },
    {
      label: 'Vues vidéo Orange FB',
      value: fbViews.current,
      previousValue: compareMode ? fbViews.previous : undefined,
      evolution: compareMode ? calcEvolutionPct(fbViews.current, fbViews.previous) : undefined,
      sparkline: timeline.map((w) => w.orangeFbViews),
      accentColor: '#16A34A',
      categoryLabel: 'Vidéo',
      categoryIcon: <Eye size={10} />,
      formulaTooltip:
        'Total des vues vidéo enregistrées sur la période (Fêtes Chargées 352K, Concerts 281K).',
      targetSection: 'orange_fb',
    },
    {
      label: 'Part des engag. FB',
      value: '81,5',
      unit: '%',
      previousValue: compareMode ? '86,0 %' : undefined,
      evolution: compareMode ? -4.5 : undefined,
      sparkline: [88, 87, 89, 86, 81.5],
      accentColor: '#D97706',
      categoryLabel: 'Benchmark',
      categoryIcon: <Trophy size={10} />,
      formulaTooltip:
        'Engagements Orange / (Orange + MTN + CAMTEL) × 100 = 81 407 / 99 884.',
      targetSection: 'benchmark',
    },
    {
      label: 'Orange Money FB',
      value: omEng.current,
      previousValue: compareMode ? omEng.previous : undefined,
      evolution: compareMode ? calcEvolutionPct(omEng.current, omEng.previous) : undefined,
      sparkline: timeline.map((w) => w.omFbEngagements),
      accentColor: '#FF7900',
      categoryLabel: 'FinTech',
      categoryIcon: <Wallet size={10} />,
      formulaTooltip:
        'Engagements Facebook Orange Money (taux d’engagement 5,8 %, part vs MoMo 97,6 %).',
      targetSection: 'orange_money',
    },
    {
      label: 'Sponsoring TELCO HT',
      value: sponsoring.telcoSummary.budgetHt,
      unit: '€',
      previousValue: compareMode ? `${sponsoring.telcoSummary.previousBudgetHt} €` : undefined,
      evolution: compareMode
        ? calcEvolutionPct(
            sponsoring.telcoSummary.budgetHt,
            sponsoring.telcoSummary.previousBudgetHt
          )
        : undefined,
      sparkline: timeline.map((w) => w.sponsoringHt),
      accentColor: '#7C3AED',
      categoryLabel: 'Média',
      categoryIcon: <Megaphone size={10} />,
      subLabel: `${formatMetricValue(sponsoring.telcoSummary.budgetFcfaTtc)} FCFA TTC · ${sponsoring.telcoSummary.campaignsCount} campagnes`,
      formulaTooltip:
        'Total HT investi sur 35 campagnes + TVA 19,25 % (764,39 € TTC, 1 € = 655,957 FCFA).',
      targetSection: 'sponsoring',
    },
  ];

  // Donut data matching Dashboard Analytics right-hand card
  const donutData = (benchmarkFb?.operators || []).map((op) => ({
    name: op.name,
    value: op.engagements,
    sharePct: op.sharePct,
    color: op.id === 'mtn' ? '#F59E0B' : op.color,
  }));

  const quickModules = [
    { id: 'followers', label: 'Évolution followers', stat: '6 plateformes · +1 060 LinkedIn', icon: Users, color: '#2563EB' },
    { id: 'orange_fb', label: 'Orange Cameroun FB', stat: '68 posts · 7 prises de parole', icon: ThumbsUp, color: '#FF7900' },
    { id: 'benchmark', label: 'Benchmark FB & Top 3', stat: 'Orange 81,5 % vs MTN 17,9 %', icon: Trophy, color: '#D97706' },
    { id: 'other_platforms', label: 'Autres plateformes', stat: 'X, TikTok, LinkedIn, Instagram', icon: Share2, color: '#E11D48' },
    { id: 'orange_money', label: 'Orange Money', stat: '97,6 % de part vs MoMo', icon: Wallet, color: '#FF7900' },
    { id: 'orange_business', label: 'Orange Business', stat: `${formatMetricValue(obImpr.current)} impr. LinkedIn`, icon: Briefcase, color: '#0A66C2' },
    { id: 'sponsoring', label: 'Sponsoring & Média', stat: `${sponsoring.telcoSummary.campaignsCount} campagnes · ${sponsoring.telcoSummary.budgetHt} € HT`, icon: Megaphone, color: '#7C3AED' },
    { id: 'insights', label: 'Insights IA & Stratégie', stat: 'Synthèse validée McCann', icon: Brain, color: '#16A34A' },
  ];

  return (
    <div className="space-y-5 animate-fade">
      {/* ─── 1. GRILLE DE 6 CARTES KPI STYLE DASHBOARD ANALYTICS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpiCards.map((k) => (
          <KpiCard
            key={k.label}
            {...k}
            onClick={() => onNavigate(k.targetSection)}
          />
        ))}
      </div>

      {/* ─── 2. GRAPHIQUE CENTRAL AREA + DONUT PART DE VOIX (Style Dashboard Analytics) ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="rpt-card p-5 xl:col-span-2 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-[15px] font-extrabold text-slate-900 m-0 flex items-center gap-2">
                <BarChart3 size={17} className="text-[#FF7900]" />
                <span>Évolution Temporelle Hebdomadaire (S43 — S47)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-0">
                Trajectoire comparative des engagements, portée et vues vidéo — {meta.periodLabel}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setChartMode('engagements')}
                className="px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-all"
                style={{
                  background: chartMode === 'engagements' ? '#FF7900' : '#FFFFFF',
                  color: chartMode === 'engagements' ? '#FFFFFF' : '#111827',
                  border: chartMode === 'engagements' ? '1px solid #FF7900' : '1px solid #E5E7EB',
                }}
              >
                Engagements FB
              </button>
              <button
                type="button"
                onClick={() => setChartMode('reach_views')}
                className="px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-all"
                style={{
                  background: chartMode === 'reach_views' ? '#FF7900' : '#FFFFFF',
                  color: chartMode === 'reach_views' ? '#FFFFFF' : '#111827',
                  border: chartMode === 'reach_views' ? '1px solid #FF7900' : '1px solid #E5E7EB',
                }}
              >
                Portée &amp; Vues Vidéo
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'engagements' ? (
                <AreaChart data={timeline} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rptGradOrange" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF7900" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#FF7900" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="rptGradOm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16A34A" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#16A34A" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="rptGradMtn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#16213E',
                      borderColor: '#FF7900',
                      borderRadius: 8,
                      color: '#FFFFFF',
                      fontSize: 12,
                    }}
                    formatter={(val, name) => [formatMetricValue(val), name]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Area
                    type="monotone"
                    dataKey="orangeFbEngagements"
                    name="Orange Cameroun FB"
                    stroke="#FF7900"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#rptGradOrange)"
                  />
                  <Area
                    type="monotone"
                    dataKey="omFbEngagements"
                    name="Orange Money FB"
                    stroke="#16A34A"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#rptGradOm)"
                  />
                  <Area
                    type="monotone"
                    dataKey="mtnFbEngagements"
                    name="MTN Cameroun FB"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#rptGradMtn)"
                  />
                </AreaChart>
              ) : (
                <AreaChart data={timeline} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rptGradReach" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="rptGradViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16A34A" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#16A34A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#16213E',
                      borderColor: '#FF7900',
                      borderRadius: 8,
                      color: '#FFFFFF',
                      fontSize: 12,
                    }}
                    formatter={(val, name) => [formatMetricValue(val), name]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Area
                    type="monotone"
                    dataKey="orangeFbReach"
                    name="Portée Orange FB"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#rptGradReach)"
                  />
                  <Area
                    type="monotone"
                    dataKey="orangeFbViews"
                    name="Vues Vidéo Orange FB"
                    stroke="#16A34A"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#rptGradViews)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Camembert Donut : Part des Engagements Facebook par Opérateur (style Dashboard Analytics) */}
        <div className="rpt-card p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-[15px] font-extrabold text-slate-900 m-0 flex items-center gap-2">
              <Trophy size={16} className="text-[#FF7900]" />
              <span>Part des Engagements Facebook</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-3">
              Répartition concurrentielle sur 99 884 interactions totales
            </p>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={74}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                  >
                    {donutData.map((entry, idx) => (
                      <Cell key={`donut-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#16213E',
                      borderColor: '#FF7900',
                      borderRadius: 8,
                      color: '#FFFFFF',
                      fontSize: 12,
                    }}
                    formatter={(val, name) => [`${formatMetricValue(val)} engagements`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {donutData.map((op) => (
              <div key={op.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: op.color }}
                  />
                  <span className="font-semibold text-slate-800">{op.name}</span>
                </div>
                <div className="rpt-num font-bold text-slate-900">
                  {formatMetricValue(op.value)}{' '}
                  <span className="text-slate-500 font-semibold">({op.sharePct} %)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 3. FAITS MARQUANTS & VIGILANCES + DISCLAIMER ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <InsightCallout title="Faits Marquants S47 — Orange Cameroun" accent="#FF7900">
          {meta.disclaimer && (
            <span className="block text-[11px] text-slate-500 mb-2 flex items-center gap-1.5">
              <ShieldAlert size={12} className="text-[#FF7900] shrink-0" />
              <span>{meta.disclaimer}</span>
            </span>
          )}
          Après une semaine S46 record portée par Lions4Life (93 272 engagements), Orange Cameroun revient à un régime nominal solide (81 407 engagements, 4,0 % de taux d’engagement) et conserve 81,5 % de part d’engagements Facebook.
        </InsightCallout>

        <InsightCallout
          title="Points de Vigilance & Opportunités"
          accent="#F59E0B"
          items={[
            'MTN Cameroun bondit à 17 921 engagements FB (+123,3 %) et 659 025 vues vidéo (+655,5 %) via « Toc toc toc ».',
            'Orange Money conserve 97,6 % de part de voix face à MoMo malgré 0 € de sponsoring cette semaine.',
            'TikTok Orange recule à 16 engagements (vs 366 pour MTN) : priorité de réactivation.',
          ]}
        />
      </div>

      {/* ─── 4. ACCÈS RAPIDE AUX CHAPITRES ANALYTIQUES ─── */}
      <div className="rpt-card p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-extrabold text-slate-900 m-0 flex items-center gap-2">
              <BarChart3 size={16} className="text-[#FF7900]" />
              <span>Diagnostics &amp; Sections Analytiques Rapides</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-0">
              Accéder directement aux sous-tableaux de bord certifiés du Template Dynamique V1
            </p>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            Données S47 Certifiées
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="p-3.5 rounded-xl bg-slate-50 hover:bg-[#FFF8F2] border border-slate-200 hover:border-[#FF7900] text-left flex items-center justify-between gap-3 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${mod.color}16`, color: mod.color }}
                  >
                    <Icon size={17} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{mod.label}</div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">{mod.stat}</div>
                  </div>
                </div>
                <ArrowRight size={14} className="text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
