import React, { useState, useId } from 'react';
import { TrendingUp, TrendingDown, Minus, Info, ArrowUpRight, Sparkles } from 'lucide-react';
import { formatEvolutionBadge, formatMetricValue } from '../../../../utils/reportingCalculations';

export function SectionHeader({ eyebrow, title, subtitle, periodLabel, rightSlot }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200">
      <div>
        {eyebrow && (
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF7900] mb-1">
            {eyebrow}
          </div>
        )}
        <h2 className="rpt-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-900 leading-none">
          {title}
        </h2>
        {(subtitle || periodLabel) && (
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            {subtitle && <span>{subtitle}</span>}
            {subtitle && periodLabel && <span className="text-slate-300">·</span>}
            {periodLabel && <span className="text-slate-700 font-semibold">{periodLabel}</span>}
          </p>
        )}
      </div>
      {rightSlot && <div className="flex items-center gap-2 flex-wrap">{rightSlot}</div>}
    </div>
  );
}

/**
 * Mini Sparkline SVG avec dégradé sous courbe (style Dashboard Analytics)
 */
export function MiniSparkline({ data = [], color = '#FF7900', height = 30, width = 76 }) {
  const uid = useId().replace(/:/g, '');
  if (!Array.isArray(data) || data.length < 2) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pad = 2;
  const h = height - pad * 2;
  const w = width - pad * 2;

  const coords = data.map((val, idx) => {
    const x = pad + (idx / (data.length - 1)) * w;
    const y = pad + h - ((val - min) / range) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const points = coords.join(' ');
  const firstX = coords[0].split(',')[0];
  const lastX = coords[coords.length - 1].split(',')[0];
  const fillArea = `${coords[0]} ${points} ${lastX},${height} ${firstX},${height}`;
  const gradId = `rpt-spark-${uid}`;

  return (
    <div className="inline-flex items-center shrink-0" style={{ width, height }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <polygon points={fillArea} fill={`url(#${gradId})`} />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    </div>
  );
}

/**
 * Carte KPI style Dashboard Analytics : surface blanche, badge catégorie, sparkline à droite et delta S-1 en pied de carte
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
  categoryLabel = '',
  categoryIcon = null,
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

  const deltaColor = isPositive
    ? 'text-emerald-600'
    : isNegative
    ? 'text-rose-600'
    : 'text-slate-500';

  const chipBg = `${accentColor}16`;
  const chipColor =
    accentColor === '#FFCC00' || accentColor === '#F59E0B' ? '#B45309' : accentColor;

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
      className={`rpt-card p-4 relative flex flex-col justify-between gap-2.5 ${
        onClick ? 'rpt-card-interactive cursor-pointer group' : ''
      }`}
    >
      {/* Top row: Label + Info tooltip + Category badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1 min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 truncate">
            {label}
          </span>
          {formulaTooltip && (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTip((v) => !v);
                }}
                onMouseEnter={() => setShowTip(true)}
                onMouseLeave={() => setShowTip(false)}
                className="text-slate-400 hover:text-[#FF7900] transition-colors p-0.5 cursor-pointer"
                title={formulaTooltip}
                aria-label="Formule de calcul"
              >
                <Info size={12} />
              </button>
              {showTip && (
                <div className="absolute left-0 top-5 z-30 w-60 p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-100 shadow-xl leading-snug pointer-events-none">
                  <div className="font-bold text-[#FF9D3D] mb-0.5">Méthode de calcul</div>
                  {formulaTooltip}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {categoryLabel && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold"
              style={{ backgroundColor: chipBg, color: chipColor }}
            >
              {categoryIcon}
              <span>{categoryLabel}</span>
            </span>
          )}
          {onClick && (
            <ArrowUpRight
              size={14}
              className="text-slate-400 group-hover:text-[#FF7900] transition-colors shrink-0"
            />
          )}
        </div>
      </div>

      {/* Middle row: Value + Gradient Sparkline */}
      <div className="flex items-end justify-between gap-2 my-0.5">
        <div className="min-w-0">
          <div className="text-[26px] font-black text-slate-900 rpt-num leading-none tracking-tight">
            {typeof value === 'number' ? formatMetricValue(value) : value}
            {unit && (
              <span className="text-xs font-bold text-slate-500 ml-1">{unit}</span>
            )}
          </div>
          {subLabel && (
            <div className="text-[11px] text-slate-500 mt-1 truncate">{subLabel}</div>
          )}
        </div>

        {sparkline.length >= 2 && (
          <MiniSparkline data={sparkline} color={accentColor} />
        )}
      </div>

      {/* Bottom divider row: Evolution + S-1 */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
        {evolution !== undefined ? (
          <span className={`inline-flex items-center gap-1 font-bold rpt-num ${deltaColor}`}>
            {isPositive ? (
              <TrendingUp size={11} />
            ) : isNegative ? (
              <TrendingDown size={11} />
            ) : (
              <Minus size={11} />
            )}
            <span>{evoText}</span>
          </span>
        ) : (
          <span className="text-slate-400 font-medium">Donnée certifiée</span>
        )}

        {previousValue !== undefined && previousValue !== null && (
          <span className="text-slate-500 rpt-num truncate">
            S-1 :{' '}
            <strong className="text-slate-700 font-semibold">
              {typeof previousValue === 'number'
                ? formatMetricValue(previousValue)
                : previousValue}
            </strong>
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Barre de comparaison horizontale S vs S-1 sur fond clair
 */
export function DualComparisonBar({
  label,
  current,
  previous,
  currentLabel = '16–22 nov.',
  previousLabel = '9–15 nov.',
  evolutionPct,
}) {
  const maxVal = Math.max(current || 0, previous || 0, 1);
  const curWidth = ((current || 0) / maxVal) * 100;
  const prevWidth = ((previous || 0) / maxVal) * 100;
  const isPos = evolutionPct > 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-800">{label}</span>
        <div className="flex items-center gap-2 rpt-num">
          <span className="text-slate-900 font-bold">{formatMetricValue(current)}</span>
          <span className="text-slate-400 text-[11px]">
            vs {formatMetricValue(previous)}
          </span>
          <span
            className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
              isPos
                ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                : 'text-rose-700 bg-rose-50 border border-rose-200'
            }`}
          >
            {evolutionPct > 0 ? '+' : ''}
            {evolutionPct.toLocaleString('fr-FR', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })}{' '}
            %
          </span>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] text-slate-600 font-medium w-16 shrink-0">
            {currentLabel}
          </span>
          <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-[#FF7900] transition-all duration-500"
              style={{ width: `${Math.max(curWidth, 2)}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] text-slate-400 w-16 shrink-0">
            {previousLabel}
          </span>
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-slate-400 transition-all duration-500"
              style={{ width: `${Math.max(prevWidth, 2)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Bloc d'analyse clair inspiré Dashboard Analytics
 */
export function InsightCallout({ title, accent = '#FF7900', children, items, icon }) {
  const headingColor =
    accent === '#FFCC00' || accent === '#F59E0B'
      ? '#B45309'
      : accent === '#22C55E'
      ? '#15803D'
      : accent === '#EF4444'
      ? '#DC2626'
      : accent === '#3B82F6'
      ? '#1D4ED8'
      : accent;

  return (
    <div className="rpt-card p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          {icon}
          <h4
            className="rpt-display text-base font-extrabold uppercase tracking-wide"
            style={{ color: headingColor }}
          >
            {title}
          </h4>
        </div>
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: accent }}
        />
      </div>
      {children && (
        <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">{children}</p>
      )}
      {Array.isArray(items) && items.length > 0 && (
        <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span
                className="font-bold mt-0.5"
                style={{ color: headingColor }}
              >
                •
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Vignette visuelle média (carte miniature sombre contrastée à l'intérieur des cartes blanches)
 */
export function PostVisualThumbnail({
  rank,
  title,
  format,
  accent = '#FF7900',
  brandName = 'Orange Cameroun',
}) {
  const isVideo =
    (format || '').toLowerCase().includes('vidéo') ||
    (format || '').toLowerCase().includes('reel');

  return (
    <div
      className="relative h-28 rounded-xl overflow-hidden border border-slate-200 flex flex-col justify-between p-3 select-none"
      style={{
        background: `radial-gradient(circle at 85% 15%, ${accent}40, transparent 58%), linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)`,
      }}
    >
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
        <span className="px-2 py-0.5 rounded bg-black/45 text-white border border-white/15">
          #{rank} · {brandName}
        </span>
        <span className="text-slate-200 flex items-center gap-1">
          {isVideo ? '▶ Vidéo' : '◼ Social Post'}
        </span>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="text-xs font-bold text-white line-clamp-2 leading-snug">
          {title}
        </div>
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-white/20"
          style={{ backgroundColor: `${accent}30`, color: '#FFFFFF' }}
        >
          <Sparkles size={13} />
        </div>
      </div>
    </div>
  );
}
