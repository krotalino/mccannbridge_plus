import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { Award, TrendingUp, TrendingDown } from 'lucide-react';
import { SectionHeader, InsightCallout } from './ReportSharedUI';
import { formatMetricValue } from '../../../../utils/reportingCalculations';

export default function ReportFollowersSection({
  platforms = [],
  leaderCards = [],
  timeline = [],
  brandFilter = 'all',
}) {
  const [selectedPlatformHistory, setSelectedPlatformHistory] = useState('facebook');

  const matchesBrand = (brandName) => {
    if (brandFilter === 'all') return true;
    const b = brandName.toLowerCase();
    if (brandFilter === 'orange_telco') return b.includes('orange cameroun');
    if (brandFilter === 'orange_money') {
      return b.includes('orange money') || b.includes('momo') || b.includes('wave');
    }
    if (brandFilter === 'orange_business') return b.includes('business');
    return true;
  };

  const chartSeriesConfig = {
    facebook: {
      title: 'Historique Facebook (S43 – S47)',
      lines: [
        { key: 'followersOrangeFb', name: 'Orange Cameroun', color: '#FF7900' },
        { key: 'followersMtnFb', name: 'MTN Cameroun', color: '#F59E0B' },
      ],
    },
    instagram: {
      title: 'Historique Instagram Orange Cameroun (S43 – S47)',
      lines: [{ key: 'followersOrangeIg', name: 'Orange Cameroun IG', color: '#E11D48' }],
    },
    linkedin: {
      title: 'Historique LinkedIn Orange Cameroun (S43 – S47)',
      lines: [{ key: 'followersOrangeLi', name: 'Orange Cameroun LinkedIn', color: '#0A66C2' }],
    },
  };

  const activeChart = chartSeriesConfig[selectedPlatformHistory];

  return (
    <div className="space-y-5 animate-fade">
      <SectionHeader
        eyebrow="Communautés & Parts d’audience · Page 2"
        title="Évolution des Followers par Plateforme"
        subtitle="Comparatif hebdomadaire Base / Évolution nette / Total consolidé"
        periodLabel="16 – 22 novembre 2026"
      />

      {/* 4 Leader Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {leaderCards.map((card) => {
          const textAccent =
            card.accent === '#FFCC00' || card.accent === '#F59E0B' ? '#B45309' : card.accent;
          return (
            <div key={card.platform} className="rpt-card p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Leader {card.platform}
                </span>
                <Award size={15} style={{ color: textAccent }} />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 rpt-num">
                  {formatMetricValue(card.followers)}
                </div>
                <div className="text-xs font-bold mt-0.5" style={{ color: textAccent }}>
                  {card.leader}
                </div>
              </div>
              <div className="text-[11px] text-slate-500 leading-snug">{card.note}</div>
            </div>
          );
        })}
      </div>

      {/* 6 Blocs Plateformes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {platforms.map((plat) => {
          const filteredRows = plat.rows.filter((r) => matchesBrand(r.brand));
          return (
            <div key={plat.id} className="rpt-card overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: plat.color }}
                  />
                  <h3 className="rpt-display text-lg font-extrabold uppercase text-slate-900 tracking-wide">
                    {plat.name}
                  </h3>
                </div>
                <span className="text-[11px] text-slate-500">
                  Leader : <strong className="text-slate-800">{plat.leader}</strong>
                </span>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="rpt-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Marque / Page</th>
                      <th className="text-right">Base S-1</th>
                      <th className="text-right">Évol.</th>
                      <th className="text-right">Total S47</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => {
                      const hasEvol = row.evol !== null && row.evol !== undefined;
                      const isPos = hasEvol && row.evol > 0;
                      const isNeg = hasEvol && row.evol < 0;
                      const brandDotColor = row.family?.includes('MTN')
                        ? '#F59E0B'
                        : row.family?.includes('CAMTEL')
                        ? '#0066CC'
                        : row.family?.includes('Orange')
                        ? '#FF7900'
                        : '#94A3B8';

                      return (
                        <tr
                          key={row.brand}
                          className={row.highlight ? 'bg-[#FFF8F2]' : ''}
                        >
                          <td className="rpt-num text-slate-400 font-bold w-8">{row.rank}</td>
                          <td>
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: brandDotColor }}
                              />
                              <span
                                className={
                                  row.highlight
                                    ? 'font-bold text-slate-900'
                                    : 'text-slate-700 font-medium'
                                }
                              >
                                {row.brand}
                              </span>
                            </div>
                          </td>
                          <td className="text-right rpt-num text-slate-600">
                            {formatMetricValue(row.base)}
                          </td>
                          <td className="text-right rpt-num">
                            {!hasEvol ? (
                              <span className="text-slate-400 italic text-[11px]">
                                {row.missingLabel || 'Non disponible'}
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1 font-bold ${
                                  isPos
                                    ? 'text-emerald-600'
                                    : isNeg
                                    ? 'text-rose-600'
                                    : 'text-slate-500'
                                }`}
                              >
                                {isPos && <TrendingUp size={11} />}
                                {isNeg && <TrendingDown size={11} />}
                                {formatMetricValue(row.evol, { signed: true })}
                              </span>
                            )}
                          </td>
                          <td className="text-right rpt-num font-bold text-slate-900">
                            {row.total === null || row.total === undefined ? (
                              <span className="text-slate-400 italic font-normal text-[11px]">
                                {row.missingLabel || 'Non disponible'}
                              </span>
                            ) : (
                              formatMetricValue(row.total)
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {plat.note && (
                <div className="px-4 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-100">
                  {plat.note}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Graphique d'évolution historique interactif */}
      <div className="rpt-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
              Courbe Historique de Croissance
            </div>
            <h3 className="rpt-display text-xl font-extrabold uppercase text-slate-900">
              {activeChart.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
            {[
              { id: 'facebook', label: 'Facebook' },
              { id: 'instagram', label: 'Instagram' },
              { id: 'linkedin', label: 'LinkedIn' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedPlatformHistory(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  selectedPlatformHistory === tab.id
                    ? 'bg-[#FF7900] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timeline} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fill: '#64748B', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => formatMetricValue(v)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#16213E',
                  borderColor: '#FF7900',
                  borderRadius: 8,
                  fontSize: 12,
                  color: '#FFFFFF',
                }}
                formatter={(val, name) => [formatMetricValue(val), name]}
              />
              {activeChart.lines.map((l) => (
                <Line
                  key={l.key}
                  type="monotone"
                  dataKey={l.key}
                  name={l.name}
                  stroke={l.color}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: l.color }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <InsightCallout title="Enseignements Clés Communautés" accent="#FF7900">
        Orange Cameroun réalise la meilleure dynamique de recrutement organique de la semaine sur LinkedIn (+1 060 abonnés) et Facebook (+1 014 abonnés), tandis qu’Orange Money gagne +335 abonnés Facebook (vs -138 pour MoMo). Instagram reste un fief Orange avec 113 357 abonnés.
      </InsightCallout>
    </div>
  );
}
