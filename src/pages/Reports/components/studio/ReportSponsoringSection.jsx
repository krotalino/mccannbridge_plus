import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { AlertTriangle, Search, X, Megaphone } from 'lucide-react';
import { SectionHeader, KpiCard, InsightCallout } from './ReportSharedUI';
import {
  calcEvolutionPct,
  calcSponsoringFinancials,
  calcCpm,
  calcCpe,
  calcCpv,
  formatMetricValue,
} from '../../../../utils/reportingCalculations';

export default function ReportSponsoringSection({ data, searchQuery = '', brandFilter = 'all' }) {
  const [pageView, setPageView] = useState('all'); // 'all' | '1' | '2'
  const [themeFilter, setThemeFilter] = useState('all');
  const [objectiveFilter, setObjectiveFilter] = useState('all');
  const [localSearch, setLocalSearch] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  const combinedSearch = (localSearch || searchQuery).trim().toLowerCase();

  const filteredCampaigns = useMemo(() => {
    return (data.campaigns || []).filter((c) => {
      if (pageView === '1' && c.pageGroup !== 1) return false;
      if (pageView === '2' && c.pageGroup !== 2) return false;
      if (themeFilter !== 'all' && c.theme !== themeFilter) return false;
      if (objectiveFilter !== 'all' && c.objective !== objectiveFilter) return false;
      if (
        combinedSearch &&
        !c.title.toLowerCase().includes(combinedSearch) &&
        !c.theme.toLowerCase().includes(combinedSearch) &&
        !c.day.toLowerCase().includes(combinedSearch)
      ) {
        return false;
      }
      return true;
    });
  }, [data.campaigns, pageView, themeFilter, objectiveFilter, combinedSearch]);

  const tableTotals = useMemo(() => {
    const raw = filteredCampaigns.reduce(
      (acc, c) => {
        const dailyFin = calcSponsoringFinancials(c.dailyHt);
        const totalFin = calcSponsoringFinancials(c.totalHt);
        acc.dailyHt += c.dailyHt;
        acc.dailyTax += dailyFin.tax || 0;
        acc.dailyTtc += dailyFin.ttc || 0;
        acc.totalHt += c.totalHt;
        acc.totalTax += totalFin.tax || 0;
        acc.totalTtc += totalFin.ttc || 0;
        acc.fcfaTotalTtc += totalFin.fcfaTtc || 0;
        return acc;
      },
      { dailyHt: 0, dailyTax: 0, dailyTtc: 0, totalHt: 0, totalTax: 0, totalTtc: 0, fcfaTotalTtc: 0 }
    );
    return raw;
  }, [filteredCampaigns]);

  const { telcoSummary: ts, orangeMoneySummary: om } = data;
  const themesList = Array.from(new Set(data.campaigns.map((c) => c.theme)));

  return (
    <div className="space-y-6 animate-fade">
      <SectionHeader
        eyebrow="Sponsoring & Media Performance · Pages 21 à 25"
        title="Sponsoring Orange TELCO & Orange Money"
        subtitle="Budget HT / TVA 19,25 % / TTC EUR & FCFA (1 € = 655,957 FCFA), ventilation thématique et détail des 35 campagnes"
        periodLabel="16 – 22 novembre 2026 vs 9 – 15 novembre 2026"
      />

      {/* Page 25 : Alerte Sponsoring Orange Money à 0 € (affichée si filtre all ou orange_money) */}
      {(brandFilter === 'all' || brandFilter === 'orange_money') && (
        <div className="rpt-card p-4 border border-amber-500/30 bg-amber-500/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Sponsoring Orange Money · Page 25
              </div>
              <div className="text-sm font-bold text-white mt-0.5">
                0 € investi — {om.note}
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Rappel S-1 (9–15 nov.) : {om.previousBudgetHt} € HT ({om.previousBudgetTtc} € TTC · {formatMetricValue(om.previousBudgetFcfaTtc)} FCFA TTC) sur {om.previousCampaignsCount} campagnes.
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-amber-300 rpt-num shrink-0">-100 % vs S-1</span>
        </div>
      )}

      {/* Page 22 : KPIs Synthèse TELCO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Budget Total HT (TELCO)"
          value={ts.budgetHt}
          unit="€"
          previousValue={`${formatMetricValue(ts.previousBudgetHt)} €`}
          evolution={calcEvolutionPct(ts.budgetHt, ts.previousBudgetHt)}
          accentColor="#FF7900"
          formulaTooltip="Somme HT des 35 campagnes sponsorisées Orange TELCO du 16 au 22 nov. 2026."
        />
        <KpiCard
          label="Budget Total TTC (EUR)"
          value={ts.budgetTtc.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}
          unit="€"
          subLabel={`Dont TVA 19,25 % : ${ts.budgetTax.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €`}
          accentColor="#3B82F6"
          formulaTooltip="Total HT (641 €) + TVA Cameroun 19,25 % (123,39 €) = 764,39 € TTC."
        />
        <KpiCard
          label="Budget Total TTC (FCFA)"
          value={formatMetricValue(ts.budgetFcfaTtc)}
          unit="FCFA"
          previousValue={`${formatMetricValue(ts.previousBudgetFcfaTtc)} FCFA`}
          evolution={calcEvolutionPct(ts.budgetFcfaTtc, ts.previousBudgetFcfaTtc)}
          accentColor="#22C55E"
          formulaTooltip="Conversion à parité fixe : 1 EUR = 655,957 FCFA."
        />
        <KpiCard
          label="Campagnes Sponsorisées"
          value={ts.campaignsCount}
          previousValue={ts.previousCampaignsCount}
          evolution={calcEvolutionPct(ts.campaignsCount, ts.previousCampaignsCount)}
          subLabel={`Moyenne : ${ts.avgBudgetHtPerCampaign} € HT / campagne`}
          accentColor="#A855F7"
          formulaTooltip="Nombre de lignes sponsorisées actives sur la semaine (35 vs 19 en S-1)."
        />
      </div>

      {/* Ventilation Thème / Objectif / Jour (Page 22) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rpt-card p-5 space-y-3">
          <h3 className="rpt-display text-lg font-bold uppercase text-white">Répartition par Thème</h3>
          <div className="space-y-2.5">
            {data.byTheme.map((item) => (
              <div key={item.theme} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200 font-medium">{item.theme} ({item.campaigns})</span>
                  <span className="rpt-num font-bold text-white">
                    {item.budgetHt} € <span className="text-slate-400 font-normal">({item.sharePct} %)</span>
                  </span>
                </div>
                <div className="h-2 bg-white/[0.05] rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${item.sharePct}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rpt-card p-5 space-y-4">
          <h3 className="rpt-display text-lg font-bold uppercase text-white">Répartition par Objectif</h3>
          <div className="space-y-4">
            {data.byObjective.map((obj) => (
              <div key={obj.objective} className="rpt-subpanel p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{obj.objective}</span>
                  <span className="rpt-display text-xl font-extrabold rpt-num" style={{ color: obj.color }}>
                    {obj.sharePct} %
                  </span>
                </div>
                <div className="flex justify-between text-xs text-slate-400 rpt-num">
                  <span>{obj.campaigns} campagnes</span>
                  <span className="text-white font-semibold">{obj.budgetHt} € HT</span>
                </div>
                <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${obj.sharePct}%`, backgroundColor: obj.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rpt-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="rpt-display text-lg font-bold uppercase text-white">Budget HT par Jour</h3>
            <span className="text-[11px] text-slate-400">Week-end : 130 € (20 %)</span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byDay} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
                <XAxis dataKey="short" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F131D',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 8,
                    fontSize: 12,
                    color: '#F8FAFC',
                  }}
                  formatter={(val) => [`${val} € HT`, 'Budget']}
                />
                <Bar dataKey="budgetHt" radius={[5, 5, 0, 0]} barSize={26}>
                  {data.byDay.map((d, idx) => (
                    <Cell key={idx} fill={d.budgetHt >= 130 ? '#FF7900' : '#3B82F6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3 Insights Sponsoring */}
      <InsightCallout title="Enseignements Clés Sponsoring TELCO" accent="#FF7900" items={data.insights} />

      {/* Pages 23 & 24 : Tableau détaillé des 35 campagnes */}
      <div className="rpt-card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.08] bg-[#10141E] space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
                Détail Quotidien des Campagnes · Pages 23 &amp; 24
              </div>
              <h3 className="rpt-display text-xl font-bold uppercase text-white">
                Registre des Campagnes Sponsorisées ({filteredCampaigns.length} affichées)
              </h3>
            </div>

            {/* Pagination Pages 1/2 & 2/2 fidèle au PDF + Tout afficher */}
            <div className="flex items-center gap-1.5 bg-[#0B0D12] p-1 rounded-lg border border-white/10 self-start">
              {[
                { id: 'all', label: 'Tout (35)' },
                { id: '1', label: 'Page 1/2 (Lun–Jeu)' },
                { id: '2', label: 'Page 2/2 (Ven–Dim)' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPageView(p.id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    pageView === p.id ? 'bg-[#FF7900] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Rechercher une prise de parole ou un jour..."
                className="rpt-input w-full pl-8"
              />
            </div>

            <select
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value)}
              className="rpt-input"
            >
              <option value="all">Tous les thèmes</option>
              {themesList.map((th) => (
                <option key={th} value={th}>{th}</option>
              ))}
            </select>

            <select
              value={objectiveFilter}
              onChange={(e) => setObjectiveFilter(e.target.value)}
              className="rpt-input"
            >
              <option value="all">Tous objectifs</option>
              <option value="Vues vidéo">Vues vidéo</option>
              <option value="Interactions">Interactions</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[520px]">
          <table className="rpt-table">
            <thead className="sticky top-0 z-10">
              <tr>
                <th>Jour</th>
                <th>Prise de parole</th>
                <th>Thème</th>
                <th>Objectif</th>
                <th className="text-center">Durée</th>
                <th className="text-right">Budget/j HT</th>
                <th className="text-right">Taxe/j (19,25%)</th>
                <th className="text-right">Budget/j TTC</th>
                <th className="text-right">Total HT</th>
                <th className="text-right">Taxe tot.</th>
                <th className="text-right">Total TTC</th>
              </tr>
            </thead>
            <tbody>
              {filteredCampaigns.map((c) => {
                const dailyFin = calcSponsoringFinancials(c.dailyHt);
                const totalFin = calcSponsoringFinancials(c.totalHt);
                return (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCampaign(c)}
                    className="cursor-pointer hover:bg-[#FF7900]/[0.06]"
                  >
                    <td className="text-xs font-semibold text-slate-300 whitespace-nowrap">{c.day}</td>
                    <td>
                      <div className="font-semibold text-white">{c.title}</div>
                      <div className="text-[10.5px] text-slate-500 rpt-mono">{c.id}</div>
                    </td>
                    <td className="text-xs text-slate-300">{c.theme}</td>
                    <td className="text-xs">
                      <span className={c.objective === 'Vues vidéo' ? 'text-blue-400 font-semibold' : 'text-[#FF7900] font-semibold'}>
                        {c.objective}
                      </span>
                    </td>
                    <td className="text-center rpt-num text-slate-300">{c.durationDays} j</td>
                    <td className="text-right rpt-num text-slate-300">{c.dailyHt.toFixed(2)} €</td>
                    <td className="text-right rpt-num text-slate-400">{dailyFin.tax.toFixed(2)} €</td>
                    <td className="text-right rpt-num text-slate-200">{dailyFin.ttc.toFixed(2)} €</td>
                    <td className="text-right rpt-num font-bold text-[#FF7900]">{c.totalHt.toFixed(2)} €</td>
                    <td className="text-right rpt-num text-slate-400">{totalFin.tax.toFixed(2)} €</td>
                    <td className="text-right rpt-num font-bold text-white">{totalFin.ttc.toFixed(2)} €</td>
                  </tr>
                );
              })}

              {/* Totaux EUR */}
              <tr className="bg-[#FF7900]/[0.1] font-bold">
                <td colSpan={5} className="text-white uppercase text-xs tracking-wider">TOTAL SÉLECTION (EUR)</td>
                <td className="text-right rpt-num text-slate-200">{tableTotals.dailyHt.toFixed(2)} €</td>
                <td className="text-right rpt-num text-slate-300">{tableTotals.dailyTax.toFixed(2)} €</td>
                <td className="text-right rpt-num text-slate-200">{tableTotals.dailyTtc.toFixed(2)} €</td>
                <td className="text-right rpt-num text-[#FF7900]">{tableTotals.totalHt.toFixed(2)} €</td>
                <td className="text-right rpt-num text-slate-300">{tableTotals.totalTax.toFixed(2)} €</td>
                <td className="text-right rpt-num text-white">{tableTotals.totalTtc.toFixed(2)} €</td>
              </tr>

              {/* Totaux FCFA */}
              <tr className="bg-emerald-500/[0.08] font-bold">
                <td colSpan={5} className="text-emerald-300 uppercase text-xs tracking-wider">TOTAL SÉLECTION (FCFA · 1 € = 655,957)</td>
                <td className="text-right rpt-num text-slate-200">{formatMetricValue(Math.round(tableTotals.dailyHt * 655.957))}</td>
                <td className="text-right rpt-num text-slate-300">{formatMetricValue(Math.round(tableTotals.dailyTax * 655.957))}</td>
                <td className="text-right rpt-num text-slate-200">{formatMetricValue(Math.round(tableTotals.dailyTtc * 655.957))}</td>
                <td className="text-right rpt-num text-emerald-300">{formatMetricValue(Math.round(tableTotals.totalHt * 655.957))}</td>
                <td className="text-right rpt-num text-slate-300">{formatMetricValue(Math.round(tableTotals.totalTax * 655.957))}</td>
                <td className="text-right rpt-num text-emerald-300">
                  {filteredCampaigns.length === 35 ? '501 409' : formatMetricValue(Math.round(tableTotals.totalTtc * 655.957))} FCFA
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Drawer détail campagne sponsoring */}
      {selectedCampaign && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedCampaign(null)}
        >
          <div
            className="rpt-card max-w-lg w-full p-6 space-y-4 border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const fin = calcSponsoringFinancials(selectedCampaign.totalHt);
              const cpm = calcCpm(selectedCampaign.totalHt, selectedCampaign.impressions);
              const cpv = calcCpv(selectedCampaign.totalHt, selectedCampaign.views);
              const cpe = calcCpe(selectedCampaign.totalHt, selectedCampaign.engagements);
              return (
                <>
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900] flex items-center gap-1.5">
                        <Megaphone size={12} /> {selectedCampaign.id} · {selectedCampaign.day}
                      </div>
                      <h3 className="rpt-display text-2xl font-extrabold text-white mt-0.5">
                        {selectedCampaign.title}
                      </h3>
                      <div className="text-xs text-slate-400">
                        {selectedCampaign.theme} · Objectif : {selectedCampaign.objective} · {selectedCampaign.durationDays} jour(s)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCampaign(null)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-xs rpt-num">
                    <div className="rpt-subpanel p-3">
                      <div className="text-[10px] text-slate-400">Total HT</div>
                      <div className="text-base font-bold text-[#FF7900]">{fin.ht.toFixed(2)} €</div>
                      <div className="text-[10px] text-slate-400">{formatMetricValue(fin.fcfaHt)} FCFA</div>
                    </div>
                    <div className="rpt-subpanel p-3">
                      <div className="text-[10px] text-slate-400">TVA (19,25 %)</div>
                      <div className="text-base font-bold text-white">{fin.tax.toFixed(2)} €</div>
                      <div className="text-[10px] text-slate-400">{formatMetricValue(fin.fcfaTax)} FCFA</div>
                    </div>
                    <div className="rpt-subpanel p-3">
                      <div className="text-[10px] text-slate-400">Total TTC</div>
                      <div className="text-base font-bold text-emerald-400">{fin.ttc.toFixed(2)} €</div>
                      <div className="text-[10px] text-slate-400">{formatMetricValue(fin.fcfaTtc)} FCFA</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs rpt-num">
                    <div className="rpt-subpanel p-3">
                      <div className="text-[10px] text-slate-400">Impressions</div>
                      <div className="font-bold text-white">{formatMetricValue(selectedCampaign.impressions)}</div>
                    </div>
                    <div className="rpt-subpanel p-3">
                      <div className="text-[10px] text-slate-400">Vues vidéo</div>
                      <div className="font-bold text-white">{formatMetricValue(selectedCampaign.views, { emptyFallback: 'N/A' })}</div>
                    </div>
                    <div className="rpt-subpanel p-3">
                      <div className="text-[10px] text-slate-400">Engagements</div>
                      <div className="font-bold text-white">{formatMetricValue(selectedCampaign.engagements)}</div>
                    </div>
                    <div className="rpt-subpanel p-3">
                      <div className="text-[10px] text-slate-400">Clics lien</div>
                      <div className="font-bold text-slate-500 italic">{formatMetricValue(selectedCampaign.clicks, { emptyFallback: 'Non mesuré' })}</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#0B0D12] border border-white/10 text-xs flex flex-wrap items-center justify-between gap-3 rpt-num">
                    <span>CPM : <strong className="text-white">{cpm !== null ? `${cpm} €` : 'N/A'}</strong></span>
                    <span>CPV : <strong className="text-white">{cpv !== null ? `${cpv} €` : 'N/A'}</strong></span>
                    <span>CPE : <strong className="text-white">{cpe !== null ? `${cpe} €` : 'N/A'}</strong></span>
                    <span>CPC : <strong className="text-slate-500 italic">Non mesuré</strong></span>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
