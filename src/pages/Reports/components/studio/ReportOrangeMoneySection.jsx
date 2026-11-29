import React, { useState } from 'react';
import { ChevronDown, ChevronRight, AlertCircle, MessageSquare, ThumbsUp, Share2, Eye } from 'lucide-react';
import { SectionHeader, DualComparisonBar, InsightCallout, PostVisualThumbnail } from './ReportSharedUI';
import { calcEvolutionPct, formatMetricValue } from '../../../../utils/reportingCalculations';

export default function ReportOrangeMoneySection({ data }) {
  const [selectedThemeId, setSelectedThemeId] = useState(data.themes[0]?.id || null);

  const selectedTheme = data.themes.find((t) => t.id === selectedThemeId) || null;
  const { orangeMoney: om, momo } = data.benchmarkMoMo;

  return (
    <div className="space-y-6 animate-fade">
      <SectionHeader
        eyebrow="Orange Money · Pages 10 à 16"
        title="Orange Money — Performances & Benchmark MoMo"
        subtitle="Bilan Facebook hebdomadaire, diagnostic d’évolution, performances par thème et duel face à MoMo"
        periodLabel="16 – 22 novembre 2026 vs 9 – 15 novembre 2026"
      />

      {/* Page 11 : Comparatif Orange Money Facebook + Enseignement Global */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="rpt-card p-5 xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="rpt-display text-lg font-bold uppercase text-white">
              Performances Facebook Orange Money
            </h3>
            <span className="text-xs text-emerald-400 font-bold rpt-num">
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
              <div className="text-[10px] uppercase text-slate-400">Likes</div>
              <div className="text-lg font-bold text-white rpt-num mt-0.5">{formatMetricValue(data.ratios.totalLikes)}</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] uppercase text-slate-400">Commentaires</div>
              <div className="text-lg font-bold text-[#FF7900] rpt-num mt-0.5">{formatMetricValue(data.ratios.totalComments)}</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] uppercase text-slate-400">Partages</div>
              <div className="text-lg font-bold text-white rpt-num mt-0.5">{formatMetricValue(data.ratios.totalShares)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Page 12 : Pourquoi les performances ont évolué */}
      <div className="rpt-card overflow-hidden">
        <div className="px-5 py-3 border-b border-white/[0.08] bg-[#10141E] flex items-center gap-2">
          <AlertCircle size={15} className="text-[#FF7900]" />
          <h3 className="rpt-display text-lg font-bold uppercase text-white">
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
                  <td className="font-bold text-white">{row.factor}</td>
                  <td className="text-[#FF7900] font-semibold rpt-num">{row.impact}</td>
                  <td className="text-slate-300">{row.consequence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Page 13 : Performances par Thème (Tableau Interactif Cliquable) */}
      <div className="rpt-card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.08] bg-[#10141E] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
              Segmentation Hashtags · Page 13
            </div>
            <h3 className="rpt-display text-xl font-bold uppercase text-white">
              Les Performances par Thème (Cliquez sur un thème pour afficher les publications)
            </h3>
          </div>
          <span className="text-xs text-slate-400 rpt-num">Total : 26 posts · 10 265 engagements</span>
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
                      isSelected ? 'bg-[#FF7900]/[0.12]' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td>
                      <div className="flex items-center gap-2 font-bold text-white">
                        {isSelected ? <ChevronDown size={14} className="text-[#FF7900]" /> : <ChevronRight size={14} className="text-slate-500" />}
                        <span>{theme.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 pl-6">{theme.hashtags.join(' · ')}</div>
                    </td>
                    <td className="text-right rpt-num font-bold text-slate-200">{theme.postsCount}</td>
                    <td className="text-right rpt-num text-slate-300">
                      {theme.views === null ? (
                        <span className="text-slate-500 italic text-xs">{theme.viewsLabel || 'N/A'}</span>
                      ) : (
                        formatMetricValue(theme.views)
                      )}
                    </td>
                    <td className="text-right rpt-num text-slate-300">{formatMetricValue(theme.likes)}</td>
                    <td className="text-right rpt-num text-slate-300">{formatMetricValue(theme.comments)}</td>
                    <td className="text-right rpt-num font-extrabold text-[#FF7900]">{formatMetricValue(theme.engagements)}</td>
                    <td className="text-right rpt-num text-slate-200">{theme.sharePct.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} %</td>
                    <td className="text-right rpt-num font-bold text-emerald-400">{formatMetricValue(theme.engPerPost)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Publications associées au thème sélectionné */}
        {selectedTheme && (
          <div className="p-5 bg-[#0F131D] border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF7900]">
                Publications du thème : {selectedTheme.name} ({selectedTheme.postsCount} posts au total)
              </h4>
              <span className="text-[11px] text-slate-400">{selectedTheme.hashtags.join(' ')}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {selectedTheme.samplePosts.map((sp) => (
                <div key={sp.id} className="rpt-subpanel p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{sp.date}</span>
                    <span>{sp.format}</span>
                  </div>
                  <div className="text-xs font-bold text-white leading-snug">{sp.title}</div>
                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-300 rpt-num border-t border-white/[0.06]">
                    <span className="flex items-center gap-1"><ThumbsUp size={10} /> {formatMetricValue(sp.likes)}</span>
                    <span className="flex items-center gap-1"><MessageSquare size={10} /> {formatMetricValue(sp.comments)}</span>
                    <span className="flex items-center gap-1"><Share2 size={10} /> {formatMetricValue(sp.shares)}</span>
                    <span className="text-[#FF7900] font-bold">{formatMetricValue(sp.engagements)} eng.</span>
                  </div>
                  {sp.views && (
                    <div className="text-[10.5px] text-slate-400 flex items-center gap-1 rpt-num">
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
            <span className="rpt-display text-2xl font-extrabold text-white rpt-num">{om.sharePct} %</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] text-slate-400">Engagements</div>
              <div className="text-base font-bold text-white rpt-num">{formatMetricValue(om.engagements)}</div>
              <div className="text-[11px] text-rose-400 rpt-num">{om.engagementsEvo} %</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] text-slate-400">Vues vidéo</div>
              <div className="text-base font-bold text-white rpt-num">{formatMetricValue(om.videoViews)}</div>
              <div className="text-[11px] text-rose-400 rpt-num">{om.videoViewsEvo} %</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] text-slate-400">Engag. / post</div>
              <div className="text-base font-bold text-white rpt-num">{formatMetricValue(om.engPerPost)}</div>
              <div className="text-[11px] text-slate-400 rpt-num">{om.posts} posts</div>
            </div>
          </div>
        </div>

        <div className="rpt-card p-5 space-y-3 border-t-2 border-t-[#FFCC00]">
          <div className="flex items-center justify-between">
            <h3 className="rpt-display text-2xl font-extrabold text-[#FFCC00]">MoMo (MTN)</h3>
            <span className="rpt-display text-2xl font-extrabold text-white rpt-num">{momo.sharePct} %</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] text-slate-400">Engagements</div>
              <div className="text-base font-bold text-white rpt-num">{formatMetricValue(momo.engagements)}</div>
              <div className="text-[11px] text-emerald-400 rpt-num">+{momo.engagementsEvo} %</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] text-slate-400">Vues vidéo</div>
              <div className="text-base font-bold text-white rpt-num">{formatMetricValue(momo.videoViews)}</div>
              <div className="text-[11px] text-emerald-400">{momo.videoViewsEvoLabel}</div>
            </div>
            <div className="rpt-subpanel p-3">
              <div className="text-[10px] text-slate-400">Engag. / post</div>
              <div className="text-base font-bold text-white rpt-num">{momo.engPerPost}</div>
              <div className="text-[11px] text-slate-400 rpt-num">{momo.posts} posts (+{momo.postsEvo} %)</div>
            </div>
          </div>
        </div>
      </div>

      <InsightCallout title="Insights Orange Money vs MoMo" accent="#FF7900" items={data.benchmarkMoMo.insights} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rpt-card p-4 space-y-3">
          <h4 className="rpt-display text-lg font-bold uppercase text-[#FF7900]">Top 3 Publications · Orange Money</h4>
          <div className="space-y-2.5">
            {data.topPostsOM.map((p) => (
              <div key={p.rank} className="space-y-1.5">
                <PostVisualThumbnail rank={p.rank} title={p.title} format={p.format} accent="#FF7900" brandName="Orange Money" />
                <div className="flex justify-between text-xs px-1">
                  <span className="text-slate-400">{p.date}</span>
                  <span className="font-bold text-white rpt-num">{formatMetricValue(p.engagements)} engagements</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rpt-card p-4 space-y-3">
          <h4 className="rpt-display text-lg font-bold uppercase text-[#FFCC00]">Top 3 Publications · MoMo</h4>
          <div className="space-y-2.5">
            {data.topPostsMoMo.map((p) => (
              <div key={p.rank} className="space-y-1.5">
                <PostVisualThumbnail rank={p.rank} title={p.title} format={p.format} accent="#FFCC00" brandName="MoMo MTN" />
                <div className="flex justify-between text-xs px-1">
                  <span className="text-slate-400">{p.date}</span>
                  <span className="font-bold text-white rpt-num">{formatMetricValue(p.engagements)} engagements</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
