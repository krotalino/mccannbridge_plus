import React, { useState } from 'react';
import { ChevronDown, ChevronRight, AlertCircle, MessageSquare, ThumbsUp, Share2, Eye } from 'lucide-react';
import { SectionHeader, DualComparisonBar, InsightCallout, PostVisualThumbnail } from './ReportSharedUI';
import { calcEvolutionPct, formatMetricValue } from '../../../../utils/reportingCalculations';

export default function ReportOrangeMoneySection({ data }) {
  const [selectedThemeId, setSelectedThemeId] = useState(data.themes[0]?.id || null);

  const selectedTheme = data.themes.find((t) => t.id === selectedThemeId) || null;
  const { orangeMoney: om, momo } = data.benchmarkMoMo;

  return (
    <div className="space-y-5 animate-fade">
      <SectionHeader
        eyebrow="Orange Money · Pages 10 à 16"
        title="Orange Money — Performances & Benchmark MoMo"
        subtitle="Bilan Facebook hebdomadaire, diagnostic d’évolution, performances par thème et duel face à MoMo"
        periodLabel="16 – 22 novembre 2026 vs 9 – 15 novembre 2026"
      />

      {/* Page 11 : Comparatif Orange Money Facebook + Enseignement Global */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="rpt-card p-5 xl:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="rpt-display text-lg font-extrabold uppercase text-slate-900">
              Performances Facebook Orange Money
            </h3>
            <span className="text-xs text-emerald-600 font-bold rpt-num">
              Taux d’engagement : {data.ratios.engagementRate.current.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} % (vs {data.ratios.engagementRate.previous.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} %)
            </span>
          </div>

          <div className="space-y-4">
            {data.weeklyMetrics.map((m) => {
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

        <div className="xl:col-span-5 space-y-4">
          <InsightCallout title="Enseignement Global" accent="#FF7900">
            {data.enseignementGlobal}
          </InsightCallout>

          <div className="rpt-card p-4 grid grid-cols-3 gap-3 text-center">
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">Likes</div>
              <div className="text-lg font-extrabold text-slate-900 rpt-num mt-0.5">{formatMetricValue(data.ratios.totalLikes)}</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">Commentaires</div>
              <div className="text-lg font-extrabold text-[#FF7900] rpt-num mt-0.5">{formatMetricValue(data.ratios.totalComments)}</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">Partages</div>
              <div className="text-lg font-extrabold text-slate-900 rpt-num mt-0.5">{formatMetricValue(data.ratios.totalShares)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Page 12 : Pourquoi les performances ont évolué */}
      <div className="rpt-card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
          <AlertCircle size={15} className="text-[#FF7900]" />
          <h3 className="rpt-display text-lg font-extrabold uppercase text-slate-900">
            Diagnostic : Pourquoi les performances ont évolué (Page 12)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="rpt-table">
            <thead>
              <tr>
                <th>Facteur explicatif</th>
                <th>Impact mesuré</th>
                <th>Conséquence observée</th>
              </tr>
            </thead>
            <tbody>
              {data.diagnosticRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="font-bold text-slate-900">{row.factor}</td>
                  <td className="text-[#FF7900] font-bold rpt-num">{row.impact}</td>
                  <td className="text-slate-700">{row.consequence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Page 13 : Performances par Thème (Tableau Interactif Cliquable) */}
      <div className="rpt-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
              Segmentation Hashtags · Page 13
            </div>
            <h3 className="rpt-display text-xl font-extrabold uppercase text-slate-900">
              Les Performances par Thème (Cliquez sur un thème pour afficher les publications)
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500 rpt-num">Total : 26 posts · 10 265 engagements</span>
        </div>

        <div className="overflow-x-auto">
          <table className="rpt-table">
            <thead>
              <tr>
                <th>Thème / Hashtag</th>
                <th className="text-right">Posts</th>
                <th className="text-right">Vues</th>
                <th className="text-right">Likes</th>
                <th className="text-right">Coms</th>
                <th className="text-right">Engagements</th>
                <th className="text-right">Part %</th>
                <th className="text-right">Engag./post</th>
              </tr>
            </thead>
            <tbody>
              {data.themes.map((theme) => {
                const isSelected = selectedThemeId === theme.id;
                return (
                  <tr
                    key={theme.id}
                    onClick={() => setSelectedThemeId(isSelected ? null : theme.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#FFF8F2]' : ''
                    }`}
                  >
                    <td>
                      <div className="flex items-center gap-2 font-bold text-slate-900">
                        {isSelected ? <ChevronDown size={14} className="text-[#FF7900]" /> : <ChevronRight size={14} className="text-slate-400" />}
                        <span>{theme.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 pl-6">{theme.hashtags.join(' · ')}</div>
                    </td>
                    <td className="text-right rpt-num font-bold text-slate-800">{theme.postsCount}</td>
                    <td className="text-right rpt-num text-slate-700">
                      {theme.views === null ? (
                        <span className="text-slate-400 italic text-xs">{theme.viewsLabel || 'N/A'}</span>
                      ) : (
                        formatMetricValue(theme.views)
                      )}
                    </td>
                    <td className="text-right rpt-num text-slate-700">{formatMetricValue(theme.likes)}</td>
                    <td className="text-right rpt-num text-slate-700">{formatMetricValue(theme.comments)}</td>
                    <td className="text-right rpt-num font-extrabold text-[#FF7900]">{formatMetricValue(theme.engagements)}</td>
                    <td className="text-right rpt-num text-slate-800">{theme.sharePct.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} %</td>
                    <td className="text-right rpt-num font-bold text-emerald-600">{formatMetricValue(theme.engPerPost)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {selectedTheme && (
          <div className="p-5 bg-slate-50 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF7900]">
                Publications du thème : {selectedTheme.name} ({selectedTheme.postsCount} posts au total)
              </h4>
              <span className="text-[11px] text-slate-500">{selectedTheme.hashtags.join(' ')}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {selectedTheme.samplePosts.map((sp) => (
                <div key={sp.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{sp.date}</span>
                    <span>{sp.format}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 leading-snug">{sp.title}</div>
                  <div className="flex items-center justify-between pt-1.5 text-[11px] text-slate-600 rpt-num border-t border-slate-100">
                    <span className="flex items-center gap-1"><ThumbsUp size={10} /> {formatMetricValue(sp.likes)}</span>
                    <span className="flex items-center gap-1"><MessageSquare size={10} /> {formatMetricValue(sp.comments)}</span>
                    <span className="flex items-center gap-1"><Share2 size={10} /> {formatMetricValue(sp.shares)}</span>
                    <span className="text-[#FF7900] font-bold">{formatMetricValue(sp.engagements)} eng.</span>
                  </div>
                  {sp.views && (
                    <div className="text-[10.5px] text-slate-500 flex items-center gap-1 rpt-num">
                      <Eye size={10} /> {formatMetricValue(sp.views)} vues
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pages 14–16 : Benchmark Orange Money vs MoMo + Top 3 Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rpt-card p-5 space-y-3 border-t-2 border-t-[#FF7900]">
          <div className="flex items-center justify-between">
            <h3 className="rpt-display text-2xl font-extrabold text-[#FF7900]">ORANGE MONEY</h3>
            <span className="rpt-display text-2xl font-extrabold text-slate-900 rpt-num">{om.sharePct} %</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold text-slate-500">Engagements</div>
              <div className="text-base font-extrabold text-slate-900 rpt-num">{formatMetricValue(om.engagements)}</div>
              <div className="text-[11px] font-bold text-rose-600 rpt-num">{om.engagementsEvo} %</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold text-slate-500">Vues vidéo</div>
              <div className="text-base font-extrabold text-slate-900 rpt-num">{formatMetricValue(om.videoViews)}</div>
              <div className="text-[11px] font-bold text-rose-600 rpt-num">{om.videoViewsEvo} %</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold text-slate-500">Engag. / post</div>
              <div className="text-base font-extrabold text-slate-900 rpt-num">{formatMetricValue(om.engPerPost)}</div>
              <div className="text-[11px] text-slate-500 rpt-num">{om.posts} posts</div>
            </div>
          </div>
        </div>

        <div className="rpt-card p-5 space-y-3 border-t-2 border-t-[#F59E0B]">
          <div className="flex items-center justify-between">
            <h3 className="rpt-display text-2xl font-extrabold text-amber-700">MoMo (MTN)</h3>
            <span className="rpt-display text-2xl font-extrabold text-slate-900 rpt-num">{momo.sharePct} %</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold text-slate-500">Engagements</div>
              <div className="text-base font-extrabold text-slate-900 rpt-num">{formatMetricValue(momo.engagements)}</div>
              <div className="text-[11px] font-bold text-emerald-600 rpt-num">+{momo.engagementsEvo} %</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold text-slate-500">Vues vidéo</div>
              <div className="text-base font-extrabold text-slate-900 rpt-num">{formatMetricValue(momo.videoViews)}</div>
              <div className="text-[11px] font-bold text-emerald-600">{momo.videoViewsEvoLabel}</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] font-bold text-slate-500">Engag. / post</div>
              <div className="text-base font-extrabold text-slate-900 rpt-num">{momo.engPerPost}</div>
              <div className="text-[11px] text-slate-500 rpt-num">{momo.posts} posts (+{momo.postsEvo} %)</div>
            </div>
          </div>
        </div>
      </div>

      <InsightCallout title="Insights Orange Money vs MoMo" accent="#FF7900" items={data.benchmarkMoMo.insights} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rpt-card p-4 space-y-3">
          <h4 className="rpt-display text-lg font-extrabold uppercase text-[#FF7900]">Top 3 Publications · Orange Money</h4>
          <div className="space-y-2.5">
            {data.topPostsOM.map((p) => (
              <div key={p.rank} className="space-y-1.5">
                <PostVisualThumbnail rank={p.rank} title={p.title} format={p.format} accent="#FF7900" brandName="Orange Money" />
                <div className="flex justify-between text-xs px-1">
                  <span className="text-slate-500">{p.date}</span>
                  <span className="font-bold text-slate-900 rpt-num">{formatMetricValue(p.engagements)} engagements</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rpt-card p-4 space-y-3">
          <h4 className="rpt-display text-lg font-extrabold uppercase text-amber-700">Top 3 Publications · MoMo</h4>
          <div className="space-y-2.5">
            {data.topPostsMoMo.map((p) => (
              <div key={p.rank} className="space-y-1.5">
                <PostVisualThumbnail rank={p.rank} title={p.title} format={p.format} accent="#F59E0B" brandName="MoMo MTN" />
                <div className="flex justify-between text-xs px-1">
                  <span className="text-slate-500">{p.date}</span>
                  <span className="font-bold text-slate-900 rpt-num">{formatMetricValue(p.engagements)} engagements</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
