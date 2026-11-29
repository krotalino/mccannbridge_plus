import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  ArrowRight, BarChart3, Users, ThumbsUp, Trophy, Share2,
  Wallet, Briefcase, Megaphone, Brain, Download, ShieldAlert, Calendar,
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
  onNavigate,
  onOpenExport,
}) {
  const fbEng = orangeFb.metrics.find((m) => m.id === 'engagements');
  const fbReach = orangeFb.metrics.find((m) => m.id === 'reach');
  const fbViews = orangeFb.metrics.find((m) => m.id === 'videoViews');
  const omEng = orangeMoney.weeklyMetrics.find((m) => m.id === 'engagements');
  const obImpr = orangeBusiness.linkedinWeekly.find((m) => m.id === 'impressions');

  const kpiCards = [
    {
      label: 'Engagements Orange FB',
      value: fbEng.current,
      previousValue: fbEng.previous,
      evolution: calcEvolutionPct(fbEng.current, fbEng.previous),
      sparkline: timeline.map((w) => w.orangeFbEngagements),
      accentColor: '#FF7900',
      formulaTooltip: 'Somme des réactions, commentaires et partages sur les 68 posts Facebook Orange Cameroun.',
      targetSection: 'orange_fb',
    },
    {
      label: 'Portée Orange FB',
      value: fbReach.current,
      previousValue: fbReach.previous,
      evolution: calcEvolutionPct(fbReach.current, fbReach.previous),
      sparkline: timeline.map((w) => w.orangeFbReach),
      accentColor: '#3B82F6',
      formulaTooltip: 'Nombre total de personnes uniques exposées aux contenus Facebook Orange Cameroun.',
      targetSection: 'orange_fb',
    },
    {
      label: 'Vues vidéo Orange FB',
      value: fbViews.current,
      previousValue: fbViews.previous,
      evolution: calcEvolutionPct(fbViews.current, fbViews.previous),
      sparkline: timeline.map((w) => w.orangeFbViews),
      accentColor: '#22C55E',
      formulaTooltip: 'Total des vues vidéo enregistrées sur la période (Fêtes Chargées 352K, Concerts 281K).',
      targetSection: 'orange_fb',
    },
    {
      label: 'Part des engag. FB',
      value: '81,5',
      unit: '%',
      previousValue: '86,0 %',
      evolution: -4.5,
      sparkline: [88, 87, 89, 86, 81.5],
      accentColor: '#FF7900',
      formulaTooltip: 'Engagements Orange / (Orange + MTN + CAMTEL) × 100 = 81 407 / 99 884.',
      targetSection: 'benchmark',
    },
    {
      label: 'Orange Money FB',
      value: omEng.current,
      previousValue: omEng.previous,
      evolution: calcEvolutionPct(omEng.current, omEng.previous),
      sparkline: timeline.map((w) => w.omFbEngagements),
      accentColor: '#FF7900',
      formulaTooltip: 'Engagements Facebook Orange Money (taux d’engagement 5,8 %, part vs MoMo 97,6 %).',
      targetSection: 'orange_money',
    },
    {
      label: 'Sponsoring TELCO HT',
      value: sponsoring.telcoSummary.budgetHt,
      unit: '€',
      previousValue: `${sponsoring.telcoSummary.previousBudgetHt} €`,
      evolution: calcEvolutionPct(sponsoring.telcoSummary.budgetHt, sponsoring.telcoSummary.previousBudgetHt),
      sparkline: timeline.map((w) => w.sponsoringHt),
      accentColor: '#A855F7',
      subLabel: `${formatMetricValue(sponsoring.telcoSummary.budgetFcfaTtc)} FCFA TTC · ${sponsoring.telcoSummary.campaignsCount} campagnes`,
      formulaTooltip: 'Total HT investi sur 35 campagnes + TVA 19,25 % (764,39 € TTC, 1 € = 655,957 FCFA).',
      targetSection: 'sponsoring',
    },
  ];

  const quickModules = [
    { id: 'followers', label: 'Évolution followers', stat: '6 plateformes', icon: Users, color: '#3B82F6' },
    { id: 'orange_fb', label: 'Orange Cameroun FB', stat: '7 prises de parole', icon: ThumbsUp, color: '#FF7900' },
    { id: 'benchmark', label: 'Benchmark FB & Top 3', stat: 'Orange vs MTN vs CAMTEL', icon: Trophy, color: '#FFCC00' },
    { id: 'other_platforms', label: 'Autres plateformes', stat: 'X, TikTok, LinkedIn, IG', icon: Share2, color: '#E4405F' },
    { id: 'orange_money', label: 'Orange Money', stat: '97,6 % vs MoMo', icon: Wallet, color: '#FF7900' },
    { id: 'orange_business', label: 'Orange Business', stat: `${formatMetricValue(obImpr.current)} impr. LinkedIn`, icon: Briefcase, color: '#0A66C2' },
    { id: 'sponsoring', label: 'Sponsoring & Média', stat: '35 campagnes · 641 € HT', icon: Megaphone, color: '#A855F7' },
    { id: 'insights', label: 'Insights IA & Stratégie', stat: 'Analyse validée McCann', icon: Brain, color: '#22C55E' },
  ];

  return (
    <div className="space-y-6 animate-fade">
      {/* Couverture Hero Executive inspirée de la Page 1 du Template PDF */}
      <div
        className="rpt-card p-6 sm:p-8 relative overflow-hidden"
        style={{
          background:
            'radial-gradient(620px 320px at 95% 10%, rgba(255,121,0,0.18), transparent 65%), radial-gradient(460px 260px at 5% 100%, rgba(0,132,255,0.12), transparent 65%), #131722',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF7900]">
              <span>{meta.agency} × {meta.client}</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300 flex items-center gap-1.5">
                <Calendar size={12} /> Semaine de référence : {meta.periodLabel}
              </span>
            </div>

            <h1 className="rpt-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white leading-[0.95]">
              {meta.title} <span className="text-[#FF7900]">{meta.subtitle}</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              Pilotage consolidé des performances sociales, de la veille concurrentielle (MTN &amp; CAMTEL), des entités Orange Money &amp; Orange Business et des investissements sponsoring.
            </p>

            <div className="text-[11px] text-slate-400 pt-1 flex items-center gap-2">
              <ShieldAlert size={13} className="text-[#FF7900] shrink-0" />
              <span>{meta.disclaimer}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenExport}
              className="px-4 py-2.5 rounded-xl bg-[#FF7900] hover:bg-[#e56d00] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download size={15} />
              <span>Exporter le Rapport (PDF / PPTX / Excel)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('insights')}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Brain size={15} className="text-[#FF7900]" />
              <span>Consulter les Insights Stratégiques</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grille des 6 KPIs Exécutifs Interactifs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpiCards.map((k) => (
          <KpiCard
            key={k.label}
            {...k}
            onClick={() => onNavigate(k.targetSection)}
          />
        ))}
      </div>

      {/* Trajectoire historique 5 semaines + Points Clés */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="rpt-card p-5 xl:col-span-2 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
                Tendance Longitudinale (S43 – S47)
              </div>
              <h3 className="rpt-display text-xl font-bold uppercase text-white">
                Dynamique des engagements Facebook : Orange vs MTN vs Orange Money
              </h3>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#FF7900]" /> Orange FB
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#3B82F6]" /> Orange Money
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#FFCC00]" /> MTN FB
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradOrange" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF7900" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#FF7900" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradOm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="label" stroke="#64748B" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F131D',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 10,
                    fontSize: 12,
                    color: '#F8FAFC',
                  }}
                  formatter={(val, name) => [formatMetricValue(val), name]}
                />
                <Area
                  type="monotone"
                  dataKey="orangeFbEngagements"
                  name="Orange Cameroun FB"
                  stroke="#FF7900"
                  strokeWidth={2.5}
                  fill="url(#gradOrange)"
                />
                <Area
                  type="monotone"
                  dataKey="omFbEngagements"
                  name="Orange Money FB"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#gradOm)"
                />
                <Area
                  type="monotone"
                  dataKey="mtnFbEngagements"
                  name="MTN Cameroun FB"
                  stroke="#FFCC00"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          <InsightCallout title="Faits Marquants S47" accent="#FF7900">
            Après une semaine S46 record portée par Lions4Life (93 272 engagements), Orange Cameroun revient à un régime nominal solide (81 407 engagements, 4,0 % de taux d’engagement) et conserve 81,5 % de part d’engagements Facebook.
          </InsightCallout>

          <InsightCallout
            title="Points de Vigilance & Opportunités"
            accent="#FFCC00"
            items={[
              'MTN Cameroun bondit à 17 921 engagements FB (+123,3 %) et 659 025 vues vidéo (+655,5 %) via « Toc toc toc ».',
              'Orange Money conserve 97,6 % de part de voix face à MoMo malgré 0 € de sponsoring cette semaine.',
              'TikTok Orange recule à 16 engagements (vs 366 pour MTN) : priorité de réactivation.',
            ]}
          />
        </div>
      </div>

      {/* Accès rapide aux 11 chapitres du rapport */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="rpt-display text-lg font-bold uppercase text-white tracking-wide flex items-center gap-2">
            <BarChart3 size={18} className="text-[#FF7900]" />
            <span>Explorer les Sections Analytiques</span>
          </h3>
          <span className="text-xs text-slate-400">Cliquez sur une carte pour ouvrir la vue détaillée</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="rpt-card rpt-card-interactive p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${mod.color}1A`, color: mod.color }}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{mod.label}</div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{mod.stat}</div>
                  </div>
                </div>
                <ArrowRight size={14} className="text-slate-500 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
