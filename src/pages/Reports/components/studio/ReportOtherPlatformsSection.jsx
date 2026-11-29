import React from 'react';
import { SectionHeader, InsightCallout } from './ReportSharedUI';
import { formatMetricValue, isNumericValue } from '../../../../utils/reportingCalculations';

export default function ReportOtherPlatformsSection({ data, platformFilter = 'all' }) {
  const platforms = data.platforms.filter((p) => {
    if (platformFilter === 'all') return true;
    return p.id === platformFilter || (platformFilter === 'twitter' && p.id === 'x');
  });

  const renderCellValue = (val, colorClass = 'text-slate-900') => {
    if (!isNumericValue(val)) {
      return <span className="text-slate-400 italic text-xs">{String(val)}</span>;
    }
    return <span className={`rpt-num font-bold ${colorClass}`}>{formatMetricValue(val)}</span>;
  };

  return (
    <div className="space-y-5 animate-fade">
      <SectionHeader
        eyebrow="Cross-Réseaux Hors Facebook · Pages 8 & 9"
        title="Performances des Autres Plateformes"
        subtitle="Matrice comparative Orange / MTN / CAMTEL sur X, TikTok, LinkedIn et Instagram"
        periodLabel="16 – 22 novembre 2026"
      />

      {/* Page 8 : Matrice 4×4 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {platforms.map((plat) => (
          <div key={plat.id} className="rpt-card overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="rpt-display text-xl font-extrabold uppercase text-slate-900 tracking-wide">
                {plat.name}
              </h3>
              <span className="text-[11px] font-semibold text-slate-500">Comparatif hebdomadaire</span>
            </div>

            <div className="overflow-x-auto">
              <table className="rpt-table">
                <thead>
                  <tr>
                    <th>Indicateur</th>
                    <th className="text-right text-[#FF7900]">Orange</th>
                    <th className="text-right text-amber-700">MTN</th>
                    <th className="text-right text-blue-700">CAMTEL</th>
                  </tr>
                </thead>
                <tbody>
                  {plat.metrics.map((row) => (
                    <tr key={row.label}>
                      <td className="font-semibold text-slate-800">{row.label}</td>
                      <td className="text-right">{renderCellValue(row.orange, 'text-[#FF7900]')}</td>
                      <td className="text-right">{renderCellValue(row.mtn, 'text-amber-700')}</td>
                      <td className="text-right">{renderCellValue(row.camtel, 'text-blue-700')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Page 9 : 4 Analyses par plateforme */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.analyses.map((a) => {
          const titleColor =
            a.accent === '#FFCC00' ? '#B45309' : a.accent === '#E2E8F0' ? '#111827' : a.accent;
          return (
            <div key={a.platform} className="rpt-card p-5 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="rpt-display text-xl font-extrabold uppercase" style={{ color: titleColor }}>
                  {a.platform}
                </h4>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {a.badge}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">{a.text}</p>
            </div>
          );
        })}
      </div>

      {/* À Retenir + 3 Chiffres Clés (-60%, ×2,3, 88%) */}
      <InsightCallout title="À Retenir — Écosystème Hors Facebook" accent="#16A34A" items={data.aRetenir} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.callouts.map((c) => {
          const valColor = c.color === '#FFCC00' ? '#B45309' : c.color;
          return (
            <div key={c.label} className="rpt-card p-5 text-center space-y-1.5">
              <div className="rpt-display text-5xl font-extrabold rpt-num" style={{ color: valColor }}>
                {c.value}
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-900">{c.label}</div>
              <div className="text-[11px] text-slate-500">{c.sub}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
