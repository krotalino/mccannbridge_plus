/**
 * Moteur de calcul centralisé pour le module Reporting & Insights
 * Conforme aux règles strictes de calcul & gestion des valeurs manquantes (Section 11).
 */

export const TVA_CAMEROUN_RATE = 0.1925; // 19,25 %
export const EUR_TO_FCFA_RATE = 655.957;

export const MISSING_LABELS = new Set([
  'absent',
  'aucune',
  'aucun',
  'non disponible',
  'n/a',
  'na',
  '…',
  '...',
  '',
]);

/**
 * Vérifie si une valeur est présente et numériquement exploitable.
 * Ne confond JAMAIS null / undefined / "Non disponible" / "Absent" / "Aucune" avec 0.
 */
export function isNumericValue(val) {
  if (val === null || val === undefined) return false;
  if (typeof val === 'string') {
    const clean = val.trim().toLowerCase();
    if (MISSING_LABELS.has(clean)) return false;
    const parsed = Number(clean.replace(/\s+/g, '').replace(',', '.'));
    return Number.isFinite(parsed);
  }
  return typeof val === 'number' && Number.isFinite(val);
}

export function toNumericOrNull(val) {
  if (!isNumericValue(val)) return null;
  if (typeof val === 'number') return val;
  return Number(val.trim().replace(/\s+/g, '').replace(',', '.'));
}

/**
 * Évolution (%) = ((actuelle - précédente) / précédente) * 100
 * Retourne null si une valeur est manquante ou si précédente === 0 (division par zéro).
 */
export function calcEvolutionPct(current, previous) {
  const cur = toNumericOrNull(current);
  const prev = toNumericOrNull(previous);
  if (cur === null || prev === null) return null;
  if (prev === 0) {
    return cur > 0 ? { isNew: true, pct: null } : { isNew: false, pct: 0 };
  }
  const pct = ((cur - prev) / Math.abs(prev)) * 100;
  return { isNew: false, pct: Number(pct.toFixed(1)) };
}

/**
 * Engagements par post = engagements / nombre_posts
 */
export function calcEngagementPerPost(engagements, posts) {
  const eng = toNumericOrNull(engagements);
  const p = toNumericOrNull(posts);
  if (eng === null || p === null || p <= 0) return null;
  return Math.round(eng / p);
}

/**
 * Vues vidéo par post = vues / nombre_posts
 */
export function calcViewsPerPost(views, posts) {
  const v = toNumericOrNull(views);
  const p = toNumericOrNull(posts);
  if (v === null || p === null || p <= 0) return null;
  return Math.round(v / p);
}

/**
 * Taux d'engagement = (engagements / portée) * 100
 */
export function calcEngagementRate(engagements, denominator) {
  const eng = toNumericOrNull(engagements);
  const den = toNumericOrNull(denominator);
  if (eng === null || den === null || den <= 0) return null;
  return Number(((eng / den) * 100).toFixed(2));
}

/**
 * Part des engagements = (engagements_marque / total_engagements_concurrents) * 100
 */
export function calcShareOfEngagements(brandEngagements, totalEngagements) {
  const b = toNumericOrNull(brandEngagements);
  const t = toNumericOrNull(totalEngagements);
  if (b === null || t === null || t <= 0) return null;
  return Number(((b / t) * 100).toFixed(1));
}

/**
 * Ratios Paid Media : CPM, CPC, CPV, CPE, CTR
 */
export function calcCpm(budget, impressions) {
  const b = toNumericOrNull(budget);
  const imp = toNumericOrNull(impressions);
  if (b === null || imp === null || imp <= 0) return null;
  return Number(((b / imp) * 1000).toFixed(2));
}

export function calcCpc(budget, clicks) {
  const b = toNumericOrNull(budget);
  const c = toNumericOrNull(clicks);
  if (b === null || c === null || c <= 0) return null;
  return Number((b / c).toFixed(3));
}

export function calcCpv(budget, views) {
  const b = toNumericOrNull(budget);
  const v = toNumericOrNull(views);
  if (b === null || v === null || v <= 0) return null;
  return Number((b / v).toFixed(4));
}

export function calcCpe(budget, engagements) {
  const b = toNumericOrNull(budget);
  const e = toNumericOrNull(engagements);
  if (b === null || e === null || e <= 0) return null;
  return Number((b / e).toFixed(3));
}

export function calcCtr(clicks, impressions) {
  const c = toNumericOrNull(clicks);
  const imp = toNumericOrNull(impressions);
  if (c === null || imp === null || imp <= 0) return null;
  return Number(((c / imp) * 100).toFixed(2));
}

/**
 * Calcul Taxe (19,25%) + TTC + Conversion FCFA (1 EUR = 655,957 FCFA)
 */
export function calcSponsoringFinancials(htAmount, taxRate = TVA_CAMEROUN_RATE, rate = EUR_TO_FCFA_RATE) {
  const ht = toNumericOrNull(htAmount);
  if (ht === null) return { ht: null, tax: null, ttc: null, fcfaHt: null, fcfaTax: null, fcfaTtc: null };
  const tax = Number((ht * taxRate).toFixed(2));
  const ttc = Number((ht + tax).toFixed(2));
  return {
    ht: Number(ht.toFixed(2)),
    tax,
    ttc,
    fcfaHt: Math.round(ht * rate),
    fcfaTax: Math.round(tax * rate),
    fcfaTtc: Math.round(ttc * rate),
  };
}

/**
 * Formate une valeur numérique ou une mention explicite d'absence sans jamais remplacer un manque par 0.
 */
export function formatMetricValue(val, { decimals = 0, suffix = '', prefix = '', signed = false, emptyFallback = 'Non disponible' } = {}) {
  if (val === null || val === undefined) return emptyFallback;
  if (typeof val === 'string') {
    const clean = val.trim().toLowerCase();
    if (MISSING_LABELS.has(clean)) {
      return val.trim() === '' || clean === '…' || clean === '...' ? emptyFallback : val.trim();
    }
  }
  const num = toNumericOrNull(val);
  if (num === null) return emptyFallback;

  const formatted = num.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const sign = signed && num > 0 ? '+' : '';
  return `${prefix}${sign}${formatted}${suffix}`;
}

export function formatEvolutionBadge(evoResult, { decimals = 1 } = {}) {
  if (!evoResult) return 'N/A';
  if (typeof evoResult === 'number') {
    const sign = evoResult > 0 ? '+' : '';
    return `${sign}${evoResult.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} %`;
  }
  if (evoResult.isNew) return 'Nouveau';
  if (evoResult.pct === null || evoResult.pct === undefined) return 'N/A';
  const sign = evoResult.pct > 0 ? '+' : '';
  return `${sign}${evoResult.pct.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} %`;
}

/**
 * Agrégation sécurisée d'une liste de prises de parole (topics)
 */
export function aggregateTopicsMetrics(topics = []) {
  return topics.reduce(
    (acc, item) => {
      acc.engagements += toNumericOrNull(item.engagements) || 0;
      acc.reach += toNumericOrNull(item.reach) || 0;
      acc.impressions += toNumericOrNull(item.impressions) || 0;
      acc.videoViews += toNumericOrNull(item.videoViews) || 0;
      acc.posts += toNumericOrNull(item.posts) || 0;
      return acc;
    },
    { engagements: 0, reach: 0, impressions: 0, videoViews: 0, posts: 0 }
  );
}

/**
 * Agrégation sécurisée des campagnes sponsoring
 */
export function aggregateSponsoringCampaigns(campaigns = []) {
  return campaigns.reduce(
    (acc, c) => {
      acc.count += 1;
      acc.dailyHt += toNumericOrNull(c.dailyHt) || 0;
      acc.dailyTax += toNumericOrNull(c.dailyTax) || 0;
      acc.dailyTtc += toNumericOrNull(c.dailyTtc) || 0;
      acc.totalHt += toNumericOrNull(c.totalHt) || 0;
      acc.totalTax += toNumericOrNull(c.totalTax) || 0;
      acc.totalTtc += toNumericOrNull(c.totalTtc) || 0;
      acc.impressions += toNumericOrNull(c.impressions) || 0;
      acc.clicks += toNumericOrNull(c.clicks) || 0;
      acc.views += toNumericOrNull(c.views) || 0;
      acc.engagements += toNumericOrNull(c.engagements) || 0;
      return acc;
    },
    {
      count: 0,
      dailyHt: 0,
      dailyTax: 0,
      dailyTtc: 0,
      totalHt: 0,
      totalTax: 0,
      totalTtc: 0,
      impressions: 0,
      clicks: 0,
      views: 0,
      engagements: 0,
    }
  );
}
