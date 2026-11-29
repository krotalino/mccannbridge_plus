import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { AlertTriangle, ThumbsUp, MessageCircle, Share2, Eye, X } from 'lucide-react';
import { SectionHeader, InsightCallout, PostVisualThumbnail } from './ReportSharedUI';
import { formatMetricValue } from '../../../../utils/reportingCalculations';

export default function ReportBenchmarkSection({ data, competitorFilter = 'all' }) {
  const [selectedPost, setSelectedPost] = useState(null);

  const operators = data.operators.filter((op) => {
    if (competitorFilter === 'all') return true;
    return op.id === 'orange' || op.id === competitorFilter;
  });

  const subCharts = [
    { key: 'engagements', title: 'Engagements', suffix: '' },
    { key: 'videoViews', title: 'Vues vidéo', suffix: '' },
    { key: 'posts', title: 'Nombre de posts', suffix: '' },
    { key: 'engPerPost', title: 'Engagements / post', suffix: '' },
    { key: 'viewsPerPost', title: 'Vues vidéo / post', suffix: '' },
    { key: 'sharePct', title: 'Part des engagements (%)', suffix: ' %' },
  ];

  const operatorColumns = [
    { id: 'orange', name: 'Orange Cameroun', color: '#FF7900', posts: data.topPosts.orange },
    { id: 'mtn', name: 'MTN Cameroun', color: '#FFCC00', posts: data.topPosts.mtn },
    { id: 'camtel', name: 'CAMTEL (Blue)', color: '#0084FF', posts: data.topPosts.camtel },
  ].filter((col) => competitorFilter === 'all' || col.id === 'orange' || col.id === competitorFilter);

  return (
    <div className="space-y-6 animate-fade">
      <SectionHeader
        eyebrow="Benchmark Concurrentiel · Pages 5, 6 & 7"
        title="Facebook : Orange vs MTN vs CAMTEL"
        subtitle="Comparaison des volumes, efficacité unitaire et Top 3 des publications par opérateur"
        periodLabel="16 – 22 novembre 2026"
      />

      {/* Page 5 : 3 Cartes Opérateurs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {operators.map((op) => (
          <div key={op.id} className="rpt-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: op.color }} />
                <h3 className="rpt-display text-2xl font-extrabold text-white tracking-wide">
                  {op.name}
                </h3>
              </div>
              <span className="rpt-display text-xl font-extrabold rpt-num" style={{ color: op.color }}>
                {op.sharePct.toLocaleString('fr-FR', { minimumFractionDigits: 1 })} %
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rpt-subpanel p-3">
                <div className="text-[10px] uppercase text-slate-400">Engagements</div>
                <div className="text-lg font-extrabold text-white rpt-num mt-0.5">
                  {formatMetricValue(op.engagements)}
                </div>
                <div className={`text-[11px] font-bold rpt-num ${op.engagementsEvo >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {op.engagementsEvo > 0 ? '+' : ''}{op.engagementsEvo} %
                </div>
              </div>

              <div className="rpt-subpanel p-3">
                <div className="text-[10px] uppercase text-slate-400">Vues vidéo</div>
                <div className="text-lg font-extrabold text-white rpt-num mt-0.5">
                  {formatMetricValue(op.videoViews)}
                </div>
                <div className={`text-[11px] font-bold rpt-num ${op.videoViewsEvo >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {op.videoViewsEvo > 0 ? '+' : ''}{op.videoViewsEvo} %
                </div>
              </div>

              <div className="rpt-subpanel p-3">
                <div className="text-[10px] uppercase text-slate-400">Posts publiés</div>
                <div className="text-base font-bold text-white rpt-num mt-0.5">{op.posts}</div>
                <div className={`text-[11px] font-bold rpt-num ${op.postsEvo >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {op.postsEvo > 0 ? '+' : ''}{op.postsEvo} %
                </div>
              </div>

              <div className="rpt-subpanel p-3">
                <div className="text-[10px] uppercase text-slate-400">Engag. / post</div>
                <div className="text-base font-bold text-white rpt-num mt-0.5">
                  {formatMetricValue(op.engPerPost)}
                </div>
                <div className="text-[11px] text-slate-400 rpt-num">
                  {formatMetricValue(op.viewsPerPost)} vues/post
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 6 Sous-graphiques comparatifs fidèles à la page 5 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {subCharts.map((sc) => (
          <div key={sc.key} className="rpt-card p-4 space-y-2">
            <h4 className="rpt-display text-base font-bold uppercase text-slate-200 tracking-wide">
              {sc.title}
            </h4>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={operators} layout="vertical" margin={{ top: 4, right: 20, left: 6, bottom: 4 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={64}
                    tick={{ fill: '#CBD5E1', fontSize: 11, fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F131D',
                      border: '1px solid rgba(255,255,255,0.14)',
                      borderRadius: 8,
                      fontSize: 12,
                      color: '#F8FAFC',
                    }}
                    formatter={(val) => [`${formatMetricValue(val)}${sc.suffix}`, sc.title]}
                  />
                  <Bar dataKey={sc.key} radius={[0, 6, 6, 0]} barSize={18}>
                    {operators.map((op) => (
                      <Cell key={op.id} fill={op.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      {/* Page 6 : Insights, À Retenir & Point de Vigilance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <InsightCallout title="Insights Benchmark" accent="#FF7900" items={data.insights} />
        <InsightCallout title="À Retenir" accent="#22C55E" items={data.aRetenir} />
        <InsightCallout
          title="Point de Vigilance · ART"
          accent="#EF4444"
          icon={<AlertTriangle size={15} className="text-rose-400" />}
        >
          {data.vigilance}
        </InsightCallout>
      </div>

      {/* Page 7 : Top 3 des Publications par Opérateur */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
              Contenus Phares · Page 7
            </div>
            <h3 className="rpt-display text-2xl font-bold uppercase text-white">
              Top 3 des Publications par Opérateur
            </h3>
          </div>
          <span className="text-xs text-slate-400">Cliquez sur une publication pour inspecter le détail</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {operatorColumns.map((col) => (
            <div key={col.id} className="rpt-card p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <span className="rpt-display text-xl font-extrabold uppercase" style={{ color: col.color }}>
                  {col.name}
                </span>
                <span className="text-[11px] text-slate-400">Top 3 Facebook</span>
              </div>

              <div className="space-y-3">
                {col.posts.map((post) => (
                  <button
                    key={`${col.id}-${post.rank}`}
                    type="button"
                    onClick={() => setSelectedPost({ ...post, operatorName: col.name })}
                    className="w-full text-left rpt-subpanel p-3 hover:border-white/25 transition-all cursor-pointer space-y-2.5"
                  >
                    <PostVisualThumbnail
                      rank={post.rank}
                      title={post.title}
                      format={post.format}
                      accent={post.accent}
                      brandName={col.name}
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">{post.date}</span>
                      <span className="rpt-num font-extrabold text-white">
                        {formatMetricValue(post.engagements)} engag.
                      </span>
                    </div>
                    {post.views && (
                      <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1 rpt-num">
                        <Eye size={12} /> {formatMetricValue(post.views)} vues vidéo
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal inspection Top Post */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="rpt-card max-w-md w-full p-6 space-y-4 border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/10">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: selectedPost.accent }}>
                  #{selectedPost.rank} · {selectedPost.operatorName}
                </div>
                <h3 className="rpt-display text-2xl font-bold text-white mt-0.5">
                  {selectedPost.title}
                </h3>
                <div className="text-xs text-slate-400">{selectedPost.date} · {selectedPost.format}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{selectedPost.summary}</p>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rpt-subpanel p-2.5">
                <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1"><ThumbsUp size={10} /> Likes</div>
                <div className="font-bold text-white rpt-num mt-0.5">{formatMetricValue(selectedPost.likes)}</div>
              </div>
              <div className="rpt-subpanel p-2.5">
                <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1"><MessageCircle size={10} /> Coms</div>
                <div className="font-bold text-white rpt-num mt-0.5">{formatMetricValue(selectedPost.comments)}</div>
              </div>
              <div className="rpt-subpanel p-2.5">
                <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1"><Share2 size={10} /> Partages</div>
                <div className="font-bold text-white rpt-num mt-0.5">{formatMetricValue(selectedPost.shares)}</div>
              </div>
            </div>

            {selectedPost.views && (
              <div className="p-3 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-300">Vues vidéo enregistrées</span>
                <span className="font-bold text-white rpt-num">{formatMetricValue(selectedPost.views)}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
