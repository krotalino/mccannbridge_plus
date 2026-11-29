import React, { useState, useMemo } from 'react';
import { ArrowUpDown, X, Layers, Eye, MessageSquare } from 'lucide-react';
import { SectionHeader, DualComparisonBar, InsightCallout } from './ReportSharedUI';
import {
  calcEvolutionPct,
  aggregateTopicsMetrics,
  formatMetricValue,
} from '../../../../utils/reportingCalculations';

export default function ReportOrangeFbSection({
  data,
  searchQuery = '',
  contentTypeFilter = 'all',
  diffusionFilter = 'all',
}) {
  const [sortBy, setSortBy] = useState('engagements');
  const [sortDir, setSortDir] = useState('desc');
  const [selectedTopic, setSelectedTopic] = useState(null);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = (data.topics || []).filter((t) => {
      if (q && !t.name.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
      if (contentTypeFilter !== 'all' && !t.contentType.toLowerCase().includes(contentTypeFilter.toLowerCase())) return false;
      if (diffusionFilter !== 'all' && !t.diffusion.toLowerCase().includes(diffusionFilter.toLowerCase())) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      const av = a[sortBy] || 0;
      const bv = b[sortBy] || 0;
      return sortDir === 'desc' ? bv - av : av - bv;
    });
  }, [data.topics, searchQuery, contentTypeFilter, diffusionFilter, sortBy, sortDir]);

  const totals = useMemo(() => aggregateTopicsMetrics(filteredTopics), [filteredTopics]);

  const toggleSort = (col) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  return (
    <div className="space-y-5 animate-fade">
      <SectionHeader
        eyebrow="Orange (CM) · Pages 3 & 4"
        title="Orange Cameroun — Performances Facebook"
        subtitle="Bilan comparatif hebdomadaire & répartition par prise de parole"
        periodLabel={`${data.currentPeriod} vs ${data.previousPeriod}`}
      />

      {/* Page 3 : Tableau comparatif + Barres horizontales */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="rpt-card overflow-hidden xl:col-span-6">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="rpt-display text-lg font-extrabold uppercase text-slate-900">
              Tableau Comparatif Facebook
            </h3>
            <span className="text-[11px] font-semibold text-slate-500">68 posts vs 93 S-1</span>
          </div>
          <div className="overflow-x-auto">
            <table className="rpt-table">
              <thead>
                <tr>
                  <th>Indicateur</th>
                  <th className="text-right">{data.currentPeriod}</th>
                  <th className="text-right">{data.previousPeriod}</th>
                  <th className="text-right">Évol. %</th>
                </tr>
              </thead>
              <tbody>
                {data.metrics.map((m) => {
                  const evo = calcEvolutionPct(m.current, m.previous);
                  const pct = evo?.pct ?? 0;
                  const isPos = pct > 0;
                  return (
                    <tr key={m.id}>
                      <td className="font-semibold text-slate-900">{m.label}</td>
                      <td className="text-right rpt-num font-bold text-[#FF7900]">
                        {formatMetricValue(m.current)}
                      </td>
                      <td className="text-right rpt-num text-slate-500">
                        {formatMetricValue(m.previous)}
                      </td>
                      <td
                        className={`text-right rpt-num font-bold ${
                          isPos ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {pct > 0 ? '+' : ''}
                        {pct.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-50/70">
                  <td className="font-semibold text-slate-700">Engagements / post</td>
                  <td className="text-right rpt-num font-bold text-slate-900">
                    {formatMetricValue(data.ratios.engagementsPerPost.current)}
                  </td>
                  <td className="text-right rpt-num text-slate-500">
                    {formatMetricValue(data.ratios.engagementsPerPost.previous)}
                  </td>
                  <td className="text-right rpt-num text-rose-600 font-bold">
                    {calcEvolutionPct(data.ratios.engagementsPerPost.current, data.ratios.engagementsPerPost.previous)?.pct} %
                  </td>
                </tr>
                <tr className="bg-slate-50/70">
                  <td className="font-semibold text-slate-700">Taux d’engagement</td>
                  <td className="text-right rpt-num font-bold text-emerald-600">
                    {data.ratios.engagementRate.current.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} %
                  </td>
                  <td className="text-right rpt-num text-slate-500">
                    {data.ratios.engagementRate.previous.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} %
                  </td>
                  <td className="text-right rpt-num text-slate-500 font-semibold">-0,5 pt</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rpt-card p-5 xl:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="rpt-display text-lg font-extrabold uppercase text-slate-900">
              Comparatif Visuel S47 vs S46
            </h3>
            <span className="text-[11px] text-slate-500">Échelle relative par métrique</span>
          </div>
          <div className="space-y-4">
            {data.metrics.map((m) => {
              const evo = calcEvolutionPct(m.current, m.previous);
              return (
                <DualComparisonBar
                  key={m.id}
                  label={m.label}
                  current={m.current}
                  previous={m.previous}
                  evolutionPct={evo?.pct ?? 0}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* 3 Encarts analytiques Page 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InsightCallout title="Insight Global" accent="#FF7900">
          {data.insightGlobal}
        </InsightCallout>
        <InsightCallout title="Focus Vidéo" accent="#2563EB">
          {data.focus}
        </InsightCallout>
        <InsightCallout title="À Retenir" accent="#16A34A" items={data.aRetenir} />
      </div>

      {/* Page 4 : Nos Prises de Parole */}
      <div className="rpt-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
              Analyse Thématique · Page 4
            </div>
            <h3 className="rpt-display text-2xl font-extrabold uppercase text-slate-900">
              Nos Prises de Parole ({filteredTopics.length} sujets)
            </h3>
          </div>
          <div className="text-xs text-slate-500">
            Cliquez sur une ligne pour consulter le détail complet du sujet
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="rpt-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Prise de parole / Sujet</th>
                <th className="text-right">
                  <button type="button" onClick={() => toggleSort('engagements')} className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                    Engagements <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="text-right">Part %</th>
                <th className="text-right">
                  <button type="button" onClick={() => toggleSort('reach')} className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                    Portée <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" onClick={() => toggleSort('impressions')} className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                    Impressions <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" onClick={() => toggleSort('videoViews')} className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                    Vues vidéo <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="text-right">
                  <button type="button" onClick={() => toggleSort('engagementRate')} className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                    Taux d’eng. <ArrowUpDown size={11} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTopics.map((topic, index) => (
                <tr
                  key={topic.id}
                  onClick={() => setSelectedTopic(topic)}
                  className="cursor-pointer transition-colors"
                >
                  <td className="rpt-num font-bold text-slate-400">{index + 1}</td>
                  <td>
                    <div className="font-bold text-slate-900">{topic.name}</div>
                    <div className="text-[11px] text-slate-500">{topic.contentType} · {topic.diffusion}</div>
                  </td>
                  <td className="text-right rpt-num font-bold text-[#FF7900]">
                    {formatMetricValue(topic.engagements)}
                  </td>
                  <td className="text-right rpt-num text-slate-700">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden hidden sm:block">
                        <div className="h-full bg-[#FF7900] rounded-full" style={{ width: `${Math.min(topic.sharePct * 3, 100)}%` }} />
                      </div>
                      <span>{topic.sharePct.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} %</span>
                    </div>
                  </td>
                  <td className="text-right rpt-num text-slate-700">{formatMetricValue(topic.reach)}</td>
                  <td className="text-right rpt-num text-slate-700">{formatMetricValue(topic.impressions)}</td>
                  <td className="text-right rpt-num text-slate-800 font-medium">{formatMetricValue(topic.videoViews)}</td>
                  <td className="text-right rpt-num font-bold text-emerald-600">
                    {topic.engagementRate.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} %
                  </td>
                </tr>
              ))}
              {/* Ligne Total certifiée */}
              <tr className="bg-[#FFF8F2] font-bold">
                <td></td>
                <td className="text-slate-900 uppercase text-xs tracking-wider">TOTAL CONSOLIDÉ</td>
                <td className="text-right rpt-num text-[#FF7900]">{formatMetricValue(totals.engagements)}</td>
                <td className="text-right rpt-num text-slate-900">100,0 %</td>
                <td className="text-right rpt-num text-slate-900">{formatMetricValue(totals.reach)}</td>
                <td className="text-right rpt-num text-slate-900">{formatMetricValue(totals.impressions)}</td>
                <td className="text-right rpt-num text-slate-900">{formatMetricValue(totals.videoViews)}</td>
                <td className="text-right rpt-num text-emerald-600">4,0 %</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3 Cartes d'analyse pied de Page 4 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.topicsInsights.map((ins) => (
          <InsightCallout key={ins.title} title={ins.title} accent="#FF7900">
            {ins.text}
          </InsightCallout>
        ))}
      </div>

      {/* Modal détail prise de parole (Style clair Dashboard Analytics) */}
      {selectedTopic && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedTopic(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
                  Détail Prise de Parole · Orange Cameroun
                </div>
                <h3 className="rpt-display text-2xl font-extrabold uppercase text-slate-900 mt-0.5">
                  {selectedTopic.name}
                </h3>
                <div className="text-xs text-slate-500 mt-0.5">
                  {selectedTopic.contentType} · {selectedTopic.diffusion}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTopic(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{selectedTopic.description}</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="rpt-subpanel p-3">
                <div className="text-[10px] uppercase text-slate-500 font-bold flex items-center gap-1">
                  <MessageSquare size={11} /> Engagements
                </div>
                <div className="rpt-display text-2xl font-extrabold text-[#FF7900] rpt-num">
                  {formatMetricValue(selectedTopic.engagements)}
                </div>
                <div className="text-[11px] text-slate-500">Part : {selectedTopic.sharePct} % du total</div>
              </div>
              <div className="rpt-subpanel p-3">
                <div className="text-[10px] uppercase text-slate-500 font-bold flex items-center gap-1">
                  <Eye size={11} /> Vues vidéo
                </div>
                <div className="rpt-display text-2xl font-extrabold text-slate-900 rpt-num">
                  {formatMetricValue(selectedTopic.videoViews)}
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold">
                  Taux d’eng. : {selectedTopic.engagementRate} %
                </div>
              </div>
              <div className="rpt-subpanel p-3">
                <div className="text-[10px] uppercase text-slate-500 font-bold flex items-center gap-1">
                  <Layers size={11} /> Portée
                </div>
                <div className="text-lg font-extrabold text-slate-900 rpt-num">
                  {formatMetricValue(selectedTopic.reach)}
                </div>
              </div>
              <div className="rpt-subpanel p-3">
                <div className="text-[10px] uppercase text-slate-500 font-bold">Impressions</div>
                <div className="text-lg font-extrabold text-slate-900 rpt-num">
                  {formatMetricValue(selectedTopic.impressions)}
                </div>
              </div>
            </div>

            {selectedTopic.previousEngagements && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                Comparatif S-1 : <strong>{formatMetricValue(selectedTopic.previousEngagements)}</strong> engagements en S46 (soit {calcEvolutionPct(selectedTopic.engagements, selectedTopic.previousEngagements)?.pct} %).
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
