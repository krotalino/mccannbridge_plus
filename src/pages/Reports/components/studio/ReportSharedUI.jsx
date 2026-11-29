import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Minus, Info, ArrowUpRight, Sparkles } from 'lucide-react';
import { formatEvolutionBadge, formatMetricValue } from '../../../../utils/reportingCalculations';

export function SectionHeader({ eyebrow, title, subtitle, periodLabel, rightSlot }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-white/[0.08]">
      <div>
        {eyebrow && (
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF7900] mb-1">
            {eyebrow}
          </div>
        )}
        <h2 className="rpt-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
          {title}
        </h2>
        {(subtitle || periodLabel) && (
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            {subtitle && <span>{subtitle}</span>}
            {subtitle && periodLabel && <span className="text-slate-600">·</span>}
            {periodLabel && <span className="text-slate-300 font-medium">{periodLabel}</span>}
          </p>
        )}
      </div>
      {rightSlot && <div className="flex items-center gap-2 flex-wrap">{rightSlot}</div>}
    </div>
  );
}

/**
 * Mini Sparkline SVG (pure, léger, zéro dépendance instable)
 */
export function MiniSparkline({ data = [], color = '#FF7900', height = 28 }) {
  if (!Array.isArray(data) || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 96;
  const pad = 3;
  const points = data
    .map((val, idx) => {
      const x = pad + (idx / (data.length - 1)) * (width - pad * 2);
      const y = height - pad - ((val - min) / range) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible shrink-0" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

/**
 * Carte KPI interactive avec valeur N, valeur N-1, évolution %, sparkline, tooltip formule et drill-down
 */
export function KpiCard({
  label,
  value,
  previousValue,
  evolution,
  unit = '',
  sparkline = [],
  formulaTooltip = '',
  accentColor = '#FF7900',
  onClick,
  subLabel,
}) {
  const [showTip, setShowTip] = useState(false);

  const evoText = formatEvolutionBadge(evolution);
  const isPositive =
    (typeof evolution === 'number' && evolution > 0) ||
    (evolution && !evolution.isNew && evolution.pct > 0) ||
    (evolution && evolution.isNew);
  const isNegative =
    (typeof evolution === 'number' && evolution < 0) ||
    (evolution && !evolution.isNew && evolution.pct < 0);

  const badgeColor = isPositive
    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    : isNegative
    ? 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    : 'text-slate-400 bg-white/5 border-white/10';

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`rpt-card p-4 relative flex flex-col justify-between gap-3 ${
        onClick ? 'rpt-card-interactive cursor-pointer group' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 truncate">
            {label}
          </span>
          {formulaTooltip && (
            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTip((v) => !v);
                }}
                onMouseEnter={() => setShowTip(true)}
                onMouseLeave={() => setShowTip(false)}
                className="text-slate-500 hover:text-[#FF7900] transition-colors p-0.5"
                title={formulaTooltip}
                aria-label="Formule de calcul"
              >
                <Info size={12} />
              </button>
              {showTip && (
                <div className="absolute left-0 top-5 z-30 w-56 p-2.5 rounded-lg bg-[#0A0D14] border border-white/15 text-[11px] text-slate-200 shadow-xl leading-snug pointer-events-none">
                  <div className="font-bold text-[#FF7900] mb-0.5">Méthode de calcul</div>
                  {formulaTooltip}
                </div>
              )}
            </div>
          )}
        </div>

        {onClick && (
          <ArrowUpRight
            size={14}
            className="text-slate-500 group-hover:text-[#FF7900] transition-colors shrink-0"
          />
        )}
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="rpt-display text-3xl sm:text-[32px] font-extrabold text-white rpt-num leading-none">
            {typeof value === 'number' ? formatMetricValue(value) : value}
            {unit && <span className="text-base font-bold text-slate-400 ml-1">{unit}</span>}
          </div>
          {previousValue !== undefined && previousValue !== null && (
            <div className="text-[11px] text-slate-500 mt-1.5 rpt-num">
              S-1 : <span className="text-slate-300 font-medium">{typeof previousValue === 'number' ? formatMetricValue(previousValue) : previousValue}</span>
            </div>
          )}
          {subLabel && <div className="text-[11px] text-slate-400 mt-1">{subLabel}</div>}
        </div>

        <div className="flex flex-col items-end gap-1.5">
          {sparkline.length >= 2 && <MiniSparkline data={sparkline} color={accentColor} />}
          {evolution !== undefined && (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold rpt-num ${badgeColor}`}>
              {isPositive ? <TrendingUp size={11} /> : isNegative ? <TrendingDown size={11} /> : <Minus size={11} />}
              {evoText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Barre de comparaison horizontale S vs S-1 fidèle aux pages 3 et 11 du PDF Template
 */
export function DualComparisonBar({ label, current, previous, currentLabel = '16–22 nov.', previousLabel = '9–15 nov.', evolutionPct }) {
  const maxVal = Math.max(current || 0, previous || 0, 1);
  const curWidth = ((current || 0) / maxVal) * 100;
  const prevWidth = ((previous || 0) / maxVal) * 100;
  const isPos = evolutionPct > 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-200">{label}</span>
        <div className="flex items-center gap-2.5 rpt-num">
          <span className="text-white font-bold">{formatMetricValue(current)}</span>
          <span className="text-slate-500 text-[11px]">vs {formatMetricValue(previous)}</span>
          <span
            className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
              isPos ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'
            }`}
          >
            {evolutionPct > 0 ? '+' : ''}
            {evolutionPct.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %
          </span>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 w-16 shrink-0">{currentLabel}</span>
          <div className="flex-1 h-2.5 bg-white/[0.05] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-[#FF7900] transition-all duration-500"
              style={{ width: `${Math.max(curWidth, 2)}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500 w-16 shrink-0">{previousLabel}</span>
          <div className="flex-1 h-2 bg-white/[0.04] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-slate-500/60 transition-all duration-500"
              style={{ width: `${Math.max(prevWidth, 2)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Bloc d'analyse fidèle aux encarts du PDF (Insight Global, Focus, À Retenir, Vigilance)
 */
export function InsightCallout({ title, accent = '#FF7900', children, items, icon }) {
  return (
    <div className="rpt-card p-4 space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: accent }} />
        {icon}
        <h4 className="rpt-display text-base font-bold uppercase tracking-wide" style={{ color: accent }}>
          {title}
        </h4>
      </div>
      {children && <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">{children}</p>}
      {Array.isArray(items) && items.length > 0 && (
        <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-slate-500 mt-1">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Vignette visuelle SVG/CSS sans aucune URL externe cassable (zéro placeholder cassé)
 */
export function PostVisualThumbnail({ rank, title, format, accent = '#FF7900', brandName = 'Orange Cameroun' }) {
  const isVideo = (format || '').toLowerCase().includes('vidéo') || (format || '').toLowerCase().includes('reel');

  return (
    <div
      className="relative h-28 rounded-xl overflow-hidden border border-white/10 flex flex-col justify-between p-3 select-none"
      style={{
        background: `radial-gradient(circle at 85% 15%, ${accent}33, transparent 58%), linear-gradient(135deg, #161B29 0%, #0D1018 100%)`,
      }}
    >
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
        <span className="px-2 py-0.5 rounded bg-black/50 text-white border border-white/10">
          #{rank} · {brandName}
        </span>
        <span className="text-slate-300 flex items-center gap-1">
          {isVideo ? '▶ Vidéo' : '◼ Social Post'}
        </span>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="text-xs font-bold text-white line-clamp-2 leading-snug">
          {title}
        </div>
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-white/15"
          style={{ backgroundColor: `${accent}22`, color: accent }}
        >
          <Sparkles size={13} />
        </div>
      </div>
    </div>
  );
}
