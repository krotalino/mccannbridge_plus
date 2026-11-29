import React from 'react';
import {
  BarChart3, LayoutDashboard, Users, ThumbsUp, Trophy, Wallet, Megaphone,
  RefreshCw, Download, ShieldCheck, Brain, Briefcase,
} from 'lucide-react';
import { formatMetricValue } from '../../../../utils/reportingCalculations';

export const REPORTING_PERSPECTIVES = [
  {
    id: 'admin_direction',
    role: 'admin',
    label: 'Direction & Gouvernance',
    subtitle: 'Chef d’orchestre McCann',
    icon: LayoutDashboard,
    color: '#FF7900',
    desc: 'Supervision globale des 11 chapitres du reporting hebdomadaire, validation stratégique et pilotage consolidé Orange Cameroun × McCann.',
    suggestedSection: 'overview',
  },
  {
    id: 'marque_orange',
    role: 'client',
    label: 'Direction Marque (Orange)',
    subtitle: 'Équipe Marque & Comms',
    icon: ThumbsUp,
    color: '#FF7900',
    desc: 'Lecture de la performance organique & vidéo des pages Orange Cameroun, benchmark face à MTN/CAMTEL et prise de parole clé.',
    suggestedSection: 'orange_fb',
  },
  {
    id: 'analyste_social',
    role: 'analyste',
    label: 'Analyste Social & Veille',
    subtitle: 'Benchmark & Insights IA',
    icon: Trophy,
    color: '#2563EB',
    desc: 'Comparatif cross-réseaux (X, TikTok, LinkedIn, Instagram), diagnostic Orange Money vs MoMo et rédaction des analyses IA.',
    suggestedSection: 'benchmark',
  },
  {
    id: 'media_sponsoring',
    role: 'analyste',
    label: 'Media Buyer & Sponsoring',
    subtitle: 'Trading Desk HT / TTC',
    icon: Megaphone,
    color: '#D97706',
    desc: 'Audit des 35 campagnes sponsorisées TELCO (641 € HT / 501 409 FCFA TTC), répartition thématique et vigilance 0 € Orange Money.',
    suggestedSection: 'sponsoring',
  },
  {
    id: 'manager_validation',
    role: 'manager',
    label: 'Manager / Validation',
    subtitle: 'Revue & Diffusion Client',
    icon: ShieldCheck,
    color: '#16A34A',
    desc: 'Contrôle qualité des chiffres certifiés, approbation McCann des synthèses stratégiques et génération du livrable Comité.',
    suggestedSection: 'insights',
  },
];

export function ReportingSwitchboardHero({
  activeSection,
  onSelectSection,
  orangeFbEngagements,
  sponsoringFcfaTtc,
  sponsoringCampaignsCount,
  periodLabel,
}) {
  const switchboardNodes = [
    {
      id: 'overview',
      label: 'Cockpit 360°',
      icon: LayoutDashboard,
      metric: 'Vue Globale',
      sub: '11 chapitres croisés',
    },
    {
      id: 'followers',
      label: 'Communautés',
      icon: Users,
      metric: '6 plateformes',
      sub: '+1 060 LinkedIn · +1 014 FB',
    },
    {
      id: 'orange_fb',
      label: 'Orange Cameroun FB',
      icon: ThumbsUp,
      metric: `${formatMetricValue(orangeFbEngagements)} eng.`,
      sub: '68 posts · 7 prises de parole',
    },
    {
      id: 'benchmark',
      label: 'Benchmark FB',
      icon: Trophy,
      metric: '81,5 % part',
      sub: 'Orange vs MTN vs CAMTEL',
    },
    {
      id: 'orange_money',
      label: 'Orange Money',
      icon: Wallet,
      metric: '97,6 % vs MoMo',
      sub: '10 265 engag. · ER 5,8 %',
    },
    {
      id: 'sponsoring',
      label: 'Sponsoring & Média',
      icon: Megaphone,
      metric: `${formatMetricValue(sponsoringFcfaTtc)} FCFA`,
      sub: `${sponsoringCampaignsCount} campagnes · 641 € HT`,
    },
  ];

  return (
    <div
      className="rounded-[14px] p-5 sm:p-6 relative overflow-hidden text-white"
      style={{
        background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)',
        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.16)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {/* Subtle radial accent matching Dashboard Analytics */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(520px 220px at 92% 10%, rgba(255, 121, 0, 0.14), transparent 65%)',
          pointerEvents: 'none',
        }}
      />

      <div className="relative flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-[10px] flex items-center justify-center shrink-0"
            style={{
              background: 'rgba(255, 121, 0, 0.16)',
              border: '1px solid rgba(255, 121, 0, 0.42)',
            }}
          >
            <BarChart3 size={22} className="text-[#FF7900]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[15px] sm:text-base font-extrabold tracking-wide uppercase">
                THE REPORTING SWITCHBOARD
              </span>
              <span
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                style={{
                  background: 'rgba(243, 156, 18, 0.14)',
                  color: '#FBBF24',
                  border: '1px solid rgba(243, 156, 18, 0.55)',
                }}
              >
                Vigilance Concurrence · MTN +123 %
              </span>
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              Tour de Contrôle Social &amp; Média · Consolidation directe{' '}
              <strong className="text-white">Orange Cameroun ⇄ McCann Douala</strong> · {periodLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5 flex-wrap">
          <div className="text-right">
            <div className="text-[11px] text-slate-400">Engagements Orange FB</div>
            <div className="text-base font-extrabold text-[#FF9D3D] rpt-num">
              {formatMetricValue(orangeFbEngagements)} actions
            </div>
          </div>
          <div className="text-right pl-4 border-l border-white/15">
            <div className="text-[11px] text-slate-400">Investissement TELCO TTC</div>
            <div className="text-base font-extrabold text-[#2ECC71] rpt-num">
              {formatMetricValue(sponsoringFcfaTtc)} FCFA
            </div>
          </div>
        </div>
      </div>

      {/* Ribbon Grid */}
      <div
        className="relative rounded-xl p-3.5 sm:p-4"
        style={{
          background: 'rgba(0, 0, 0, 0.34)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-[11px] font-bold text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FF7900]" />
            <span>ORANGE CAMEROUN (Gouvernance, Marque, Money &amp; Business)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>MCCANN DOUALA (Analytics, Veille Concurrentielle &amp; Media Buying)</span>
            <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2">
          {switchboardNodes.map((node) => {
            const Icon = node.icon;
            const isSelected = activeSection === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => onSelectSection(node.id)}
                className="text-left rounded-lg px-3 py-2.5 transition-all cursor-pointer"
                style={{
                  background: isSelected
                    ? 'rgba(255, 121, 0, 0.24)'
                    : 'rgba(255, 255, 255, 0.05)',
                  border: isSelected
                    ? '1px solid #FF7900'
                    : '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Icon
                    size={15}
                    className={isSelected ? 'text-[#FF9D3D]' : 'text-slate-300'}
                  />
                  <span
                    className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full text-white"
                    style={{
                      background: isSelected ? '#FF7900' : 'rgba(255,255,255,0.14)',
                    }}
                  >
                    {isSelected ? 'ACTIF' : 'VOIR'}
                  </span>
                </div>
                <div
                  className="text-[11px] font-bold truncate"
                  style={{ color: isSelected ? '#FF9D3D' : '#FFFFFF' }}
                >
                  {node.label}
                </div>
                <div className="text-[12.5px] font-extrabold text-white mt-0.5 rpt-num truncate">
                  {node.metric}
                </div>
                <div className="text-[10px] text-slate-300/80 mt-0.5 truncate">
                  {node.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ReportingPerspectiveBanner({
  currentPerspectiveId,
  onSelectPerspective,
  onRefresh,
  onOpenExport,
  isClientLocked = false,
}) {
  const activeConfig =
    REPORTING_PERSPECTIVES.find((p) => p.id === currentPerspectiveId) ||
    REPORTING_PERSPECTIVES[0];

  return (
    <div className="rpt-card p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Moteur de Perspectives &amp; Droits Métier
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            Perspective Active
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onRefresh}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw size={13} className="text-slate-500" />
            <span>Actualiser Flux</span>
          </button>
          <button
            type="button"
            onClick={onOpenExport}
            className="px-3.5 py-1.5 rounded-lg bg-[#FF7900] hover:bg-[#e56d00] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download size={13} />
            <span>Exporter Rapport {activeConfig.label.split(' ')[0]}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {REPORTING_PERSPECTIVES.map((p) => {
          const Icon = p.icon;
          const isSelected = currentPerspectiveId === p.id;
          const disabled = isClientLocked && p.role !== 'client';
          return (
            <button
              key={p.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPerspective(p)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-left transition-all ${
                disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
              }`}
              style={{
                border: isSelected ? '2px solid #FF7900' : '1px solid #E5E7EB',
                background: isSelected ? '#FFF8F2' : '#FAFAFA',
              }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  background: isSelected ? 'rgba(255, 121, 0, 0.14)' : '#EEF2F7',
                  color: isSelected ? '#FF7900' : '#475569',
                }}
              >
                <Icon size={16} />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[12.5px] font-bold truncate"
                  style={{ color: isSelected ? '#FF7900' : '#111827' }}
                >
                  {p.label}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{p.subtitle}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between flex-wrap gap-2">
        <div>
          <strong className="text-slate-900">Prisme {activeConfig.label} :</strong>{' '}
          {activeConfig.desc}
        </div>
        <span className="text-[11px] font-semibold text-slate-500 rpt-mono">
          Profil RBAC : {activeConfig.role.toUpperCase()}
        </span>
      </div>
    </div>
  );
}
