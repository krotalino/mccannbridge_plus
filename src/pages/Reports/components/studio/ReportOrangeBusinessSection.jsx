import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { Eye, ThumbsUp, MessageSquare, Share2, Briefcase } from 'lucide-react';
import { SectionHeader, InsightCallout, KpiCard } from './ReportSharedUI';
import { calcEvolutionPct, formatMetricValue } from '../../../../utils/reportingCalculations';

export default function ReportOrangeBusinessSection({ data }) {
  const { topPostComparison } = data;

  return (
    <div className="space-y-5 animate-fade">
      <SectionHeader
        eyebrow="B2B & Entreprises · Pages 17 à 20"
        title="Orange Business — LinkedIn & Benchmark B2B"
        subtitle="Efficacité unitaire sur LinkedIn et comparaison directe face à MTN Business (LinkedIn & X)"
        periodLabel="16 – 22 novembre 2026 vs 9 – 15 novembre 2026"
      />

      {/* Page 18 : 4 KPI Cards LinkedIn Orange Business */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {data.linkedinWeekly.map((m) => (
          <KpiCard
            key={m.id}
            label={`${m.label} (LinkedIn)`}
            value={m.current}
            previousValue={m.previous}
            evolution={calcEvolutionPct(m.current, m.previous)}
            sparkline={[m.previous, Math.round((m.previous + m.current) / 2), m.current]}
            accentColor="#0A66C2"
            categoryLabel="LinkedIn"
            categoryIcon={<Briefcase size={10} />}
            formulaTooltip={`Comparaison semaine 16–22 nov. (${m.current}) vs 9–15 nov. (${m.previous}).`}
          />
        ))}
      </div>

      {/* 4 Graphiques comparatifs + Ratios unitaires */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="rpt-card p-5 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data.linkedinWeekly.map((m) => {
            const chartData = [
              { period: '16–22 nov.', value: m.current, fill: '#FF7900' },
              { period: '9–15 nov.', value: m.previous, fill: '#94A3B8' },
            ];
            return (
              <div key={m.id} className="rpt-subpanel p-3.5 space-y-2">
                <div className="text-xs font-bold uppercase text-slate-700">{m.label}</div>
                <div className="h-28 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                      <XAxis dataKey="period" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#16213E',
                          borderColor: '#FF7900',
                          borderRadius: 8,
                          fontSize: 11,
                          color: '#FFFFFF',
                        }}
                        formatter={(val) => [formatMetricValue(val), m.label]}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={32}>
                        {chartData.map((d, idx) => (
                          <Cell key={idx} fill={d.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rpt-card p-4 grid grid-cols-2 gap-3">
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">Impressions / post</div>
              <div className="rpt-display text-2xl font-extrabold text-[#FF7900] rpt-num">{data.ratios.impressionsPerPost.current}</div>
              <div className="text-[11px] font-semibold text-emerald-600">vs {data.ratios.impressionsPerPost.previous} S-1 (+129 %)</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">Engag. / post</div>
              <div className="rpt-display text-2xl font-extrabold text-slate-900 rpt-num">{data.ratios.engagementsPerPost.current}</div>
              <div className="text-[11px] font-semibold text-emerald-600">vs {data.ratios.engagementsPerPost.previous} S-1 (+53 %)</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">Taux d’engagement</div>
              <div className="rpt-display text-2xl font-extrabold text-slate-900 rpt-num">{data.ratios.engagementRate.current} %</div>
              <div className="text-[11px] text-slate-500">vs {data.ratios.engagementRate.previous} % S-1</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">Vues vidéo / post</div>
              <div className="rpt-display text-2xl font-extrabold text-slate-900 rpt-num">{data.ratios.viewsPerPost.current}</div>
              <div className="text-[11px] font-semibold text-emerald-600">vs {data.ratios.viewsPerPost.previous} S-1</div>
            </div>
          </div>

          <InsightCallout title="Analyse Efficacité B2B" accent="#FF7900">
            {data.analyse}
          </InsightCallout>
        </div>
      </div>

      {/* Page 19 : Benchmark Orange Business vs MTN Business (LinkedIn & X) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rpt-card overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="rpt-display text-lg font-extrabold uppercase text-slate-900">
              LinkedIn · Orange Business vs MTN Business
            </h3>
          </div>
          <table className="rpt-table">
            <thead>
              <tr>
                <th>Métrique</th>
                <th className="text-right text-[#FF7900]">Orange Business</th>
                <th className="text-right text-amber-700">MTN Business</th>
                <th className="text-right">Évol. MTN</th>
              </tr>
            </thead>
            <tbody>
              {data.benchmarkLinkedIn.map((row) => (
                <tr key={row.metric}>
                  <td className="font-semibold text-slate-800">{row.metric}</td>
                  <td className="text-right rpt-num font-bold text-[#FF7900]">{formatMetricValue(row.orange)}</td>
                  <td className="text-right rpt-num font-bold text-amber-700">{formatMetricValue(row.mtn)}</td>
                  <td className="text-right rpt-num text-xs text-slate-600">{row.mtnEvo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rpt-card overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="rpt-display text-lg font-extrabold uppercase text-slate-900">
              X (Twitter) · Orange Business vs MTN Business
            </h3>
          </div>
          <table className="rpt-table">
            <thead>
              <tr>
                <th>Métrique</th>
                <th className="text-right text-[#FF7900]">Orange Business</th>
                <th className="text-right text-amber-700">MTN Business</th>
              </tr>
            </thead>
            <tbody>
              {data.benchmarkX.map((row) => (
                <tr key={row.metric}>
                  <td className="font-semibold text-slate-800">{row.metric}</td>
                  <td className="text-right rpt-num font-bold text-[#FF7900]">
                    {formatMetricValue(row.orange)}{' '}
                    <span className="text-[11px] font-normal text-slate-500">({row.orangeEvo})</span>
                  </td>
                  <td className="text-right rpt-num font-bold text-amber-700">
                    {formatMetricValue(row.mtn)}{' '}
                    <span className="text-[11px] font-normal text-slate-500">({row.mtnEvo})</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Page 20 : Meilleures publications LinkedIn face-à-face */}
      <div className="rpt-card p-5 space-y-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">Duel LinkedIn · Page 20</div>
          <h3 className="rpt-display text-2xl font-extrabold uppercase text-slate-900">
            Comparatif des Meilleures Publications Dirigeants
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rpt-subpanel p-4 space-y-3 border-t-2 border-t-[#FF7900]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase text-[#FF7900]">Orange Business</span>
              <span className="text-slate-500">{topPostComparison.orange.format}</span>
            </div>
            <h4 className="text-base font-bold text-slate-900">{topPostComparison.orange.title}</h4>
            <div className="grid grid-cols-4 gap-2 text-center text-xs rpt-num">
              <div className="p-2 rounded bg-white border border-slate-200">
                <div className="text-[10px] text-slate-500 flex justify-center items-center gap-1"><Eye size={10} /> Vues</div>
                <div className="font-bold text-slate-900 mt-0.5">{formatMetricValue(topPostComparison.orange.views)}</div>
              </div>
              <div className="p-2 rounded bg-white border border-slate-200">
                <div className="text-[10px] text-slate-500 flex justify-center items-center gap-1"><ThumbsUp size={10} /> Réact.</div>
                <div className="font-bold text-slate-900 mt-0.5">{topPostComparison.orange.reactions}</div>
              </div>
              <div className="p-2 rounded bg-white border border-slate-200">
                <div className="text-[10px] text-slate-500 flex justify-center items-center gap-1"><MessageSquare size={10} /> Coms</div>
                <div className="font-bold text-slate-900 mt-0.5">{topPostComparison.orange.comments}</div>
              </div>
              <div className="p-2 rounded bg-white border border-slate-200">
                <div className="text-[10px] text-slate-500 flex justify-center items-center gap-1"><Share2 size={10} /> Part.</div>
                <div className="font-bold text-slate-900 mt-0.5">{topPostComparison.orange.shares}</div>
              </div>
            </div>
            <div className="text-xs font-bold text-[#FF7900] rpt-num">
              Total : {topPostComparison.orange.engagements} engagements · 2 521 vues vidéo
            </div>
          </div>

          <div className="rpt-subpanel p-4 space-y-3 border-t-2 border-t-[#F59E0B]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase text-amber-700">MTN Business</span>
              <span className="text-slate-500">{topPostComparison.mtn.format}</span>
            </div>
            <h4 className="text-base font-bold text-slate-900">{topPostComparison.mtn.title}</h4>
            <div className="grid grid-cols-4 gap-2 text-center text-xs rpt-num">
              <div className="p-2 rounded bg-white border border-slate-200">
                <div className="text-[10px] text-slate-500 flex justify-center items-center gap-1"><Eye size={10} /> Vues</div>
                <div className="font-bold text-slate-400 italic mt-0.5">N/A</div>
              </div>
              <div className="p-2 rounded bg-white border border-slate-200">
                <div className="text-[10px] text-slate-500 flex justify-center items-center gap-1"><ThumbsUp size={10} /> Réact.</div>
                <div className="font-bold text-slate-900 mt-0.5">{topPostComparison.mtn.reactions}</div>
              </div>
              <div className="p-2 rounded bg-white border border-slate-200">
                <div className="text-[10px] text-slate-500 flex justify-center items-center gap-1"><MessageSquare size={10} /> Coms</div>
                <div className="font-bold text-slate-900 mt-0.5">{topPostComparison.mtn.comments}</div>
              </div>
              <div className="p-2 rounded bg-white border border-slate-200">
                <div className="text-[10px] text-slate-500 flex justify-center items-center gap-1"><Share2 size={10} /> Part.</div>
                <div className="font-bold text-slate-900 mt-0.5">{topPostComparison.mtn.shares}</div>
              </div>
            </div>
            <div className="text-xs font-bold text-amber-700 rpt-num">
              Total : {topPostComparison.mtn.engagements} engagements ({topPostComparison.mtn.ratioNote})
            </div>
          </div>
        </div>
      </div>

      <InsightCallout title="À Retenir · Orange Business" accent="#16A34A" items={data.aRetenir} />
    </div>
  );
}
