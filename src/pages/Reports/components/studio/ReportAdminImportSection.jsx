import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Upload, CheckCircle2, AlertTriangle, Database, Plus, Shield, Users, Plug, FileSpreadsheet,
} from 'lucide-react';
import { SectionHeader } from './ReportSharedUI';
import { API_CONNECTORS_STATUS, USER_ROLES_MATRIX } from '../../../../data/reportingTemplateNov2026';
import { toNumericOrNull, calcSponsoringFinancials } from '../../../../utils/reportingCalculations';

const TARGET_FIELDS = [
  { key: 'day', label: 'Jour / Date' },
  { key: 'title', label: 'Prise de parole / Sujet' },
  { key: 'theme', label: 'Thème / Rubrique' },
  { key: 'objective', label: 'Objectif' },
  { key: 'durationDays', label: 'Durée (jours)' },
  { key: 'dailyHt', label: 'Budget / jour HT (€)' },
  { key: 'totalHt', label: 'Total HT (€)' },
  { key: 'engagements', label: 'Engagements' },
  { key: 'impressions', label: 'Impressions' },
  { key: 'views', label: 'Vues vidéo' },
];

export default function ReportAdminImportSection({
  activeRole,
  onChangeRole,
  onAddSponsoringCampaign,
  onImportBatchRows,
  importHistory = [],
  onOpenLegacyRequests,
}) {
  const [subTab, setSubTab] = useState('import'); // import | manual | connectors | roles
  const [parsedHeaders, setParsedHeaders] = useState([]);
  const [parsedRows, setParsedRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [mapping, setMapping] = useState({});
  const [validationReport, setValidationReport] = useState(null);
  const [importFeedback, setImportFeedback] = useState('');

  // Formulaire saisie manuelle campagne sponsoring
  const [manualForm, setManualForm] = useState({
    day: 'Lun 23 nov.',
    title: '',
    theme: 'End of Year',
    objective: 'Vues vidéo',
    durationDays: 1,
    dailyHt: 20,
    totalHt: 20,
    impressions: '',
    views: '',
    engagements: '',
  });
  const [manualSaved, setManualSaved] = useState('');

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFeedback('');
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const firstSheet = wb.SheetNames[0];
      const sheet = wb.Sheets[firstSheet];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      if (!rows.length) {
        setValidationReport({ errors: ['Le fichier importé est vide ou ne contient aucune ligne exploitable.'], warnings: [], duplicates: 0 });
        return;
      }

      const headers = Object.keys(rows[0]);
      setParsedHeaders(headers);
      setParsedRows(rows);

      // Reconnaissance automatique des colonnes
      const autoMap = {};
      TARGET_FIELDS.forEach((tf) => {
        const match = headers.find((h) => {
          const hl = h.toLowerCase();
          if (tf.key === 'day') return hl.includes('jour') || hl.includes('date') || hl.includes('day');
          if (tf.key === 'title') return hl.includes('prise') || hl.includes('titre') || hl.includes('sujet') || hl.includes('campagne') || hl.includes('title');
          if (tf.key === 'theme') return hl.includes('thème') || hl.includes('theme');
          if (tf.key === 'objective') return hl.includes('objectif') || hl.includes('objective');
          if (tf.key === 'durationDays') return hl.includes('durée') || hl.includes('duree') || hl.includes('duration');
          if (tf.key === 'dailyHt') return hl.includes('jour ht') || hl.includes('daily');
          if (tf.key === 'totalHt') return hl.includes('total ht') || hl.includes('budget');
          if (tf.key === 'engagements') return hl.includes('engag');
          if (tf.key === 'impressions') return hl.includes('impr');
          if (tf.key === 'views') return hl.includes('vue') || hl.includes('view');
          return false;
        });
        if (match) autoMap[tf.key] = match;
      });
      setMapping(autoMap);
      runValidation(rows, autoMap);
    } catch (err) {
      console.error(err);
      setValidationReport({ errors: ['Format Excel/CSV illisible.'], warnings: [], duplicates: 0 });
    }
  };

  const runValidation = (rows, mapObj) => {
    const warnings = [];
    const errors = [];
    const seenKeys = new Set();
    let duplicates = 0;
    let missingCells = 0;

    if (!mapObj.title) errors.push('La colonne « Prise de parole / Sujet » doit être mappée.');
    if (!mapObj.totalHt && !mapObj.engagements) {
      warnings.push('Aucune colonne financière (Total HT) ou d’engagement mappée : vérifiez la correspondance.');
    }

    rows.forEach((r, idx) => {
      const titleVal = mapObj.title ? String(r[mapObj.title] || '').trim() : '';
      const dayVal = mapObj.day ? String(r[mapObj.day] || '').trim() : '';
      const dedupKey = `${dayVal.toLowerCase()}__${titleVal.toLowerCase()}`;
      if (titleVal && seenKeys.has(dedupKey)) duplicates += 1;
      seenKeys.add(dedupKey);

      if (mapObj.totalHt && r[mapObj.totalHt] !== '' && toNumericOrNull(r[mapObj.totalHt]) === null) {
        missingCells += 1;
        warnings.push(`Ligne ${idx + 2} : valeur Total HT non numérique (« ${r[mapObj.totalHt]} »), sera marquée N/A.`);
      }
    });

    if (duplicates > 0) {
      warnings.push(`${duplicates} doublon(s) potentiel(s) détecté(s) (même jour + prise de parole).`);
    }

    setValidationReport({
      errors,
      warnings: warnings.slice(0, 6),
      duplicates,
      missingCells,
      totalRows: rows.length,
    });
  };

  const handleConfirmImport = () => {
    if (!parsedRows.length || (validationReport?.errors?.length || 0) > 0) return;
    const mappedCampaigns = parsedRows.map((r, i) => ({
      id: `IMP-${Date.now().toString(36).toUpperCase()}-${i + 1}`,
      day: mapping.day ? String(r[mapping.day] || 'Importé') : 'Importé',
      pageGroup: 2,
      title: mapping.title ? String(r[mapping.title] || `Ligne importée #${i + 1}`) : `Ligne #${i + 1}`,
      theme: mapping.theme ? String(r[mapping.theme] || 'Import Excel/CSV') : 'Import Excel/CSV',
      objective: mapping.objective ? String(r[mapping.objective] || 'Interactions') : 'Interactions',
      durationDays: toNumericOrNull(r[mapping.durationDays]) || 1,
      dailyHt: toNumericOrNull(r[mapping.dailyHt]) || toNumericOrNull(r[mapping.totalHt]) || 0,
      totalHt: toNumericOrNull(r[mapping.totalHt]) || toNumericOrNull(r[mapping.dailyHt]) || 0,
      impressions: toNumericOrNull(r[mapping.impressions]),
      views: toNumericOrNull(r[mapping.views]),
      engagements: toNumericOrNull(r[mapping.engagements]),
      clicks: null,
    }));

    onImportBatchRows({
      fileName,
      rowsCount: mappedCampaigns.length,
      campaigns: mappedCampaigns,
    });
    setImportFeedback(`${mappedCampaigns.length} ligne(s) importée(s) et ajoutée(s) au jeu de données actif.`);
    setParsedRows([]);
    setParsedHeaders([]);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualForm.title.trim()) return;
    onAddSponsoringCampaign({
      id: `MAN-${Date.now().toString(36).toUpperCase()}`,
      day: manualForm.day,
      pageGroup: 2,
      title: manualForm.title.trim(),
      theme: manualForm.theme,
      objective: manualForm.objective,
      durationDays: Number(manualForm.durationDays) || 1,
      dailyHt: Number(manualForm.dailyHt) || 0,
      totalHt: Number(manualForm.totalHt) || 0,
      impressions: toNumericOrNull(manualForm.impressions),
      views: toNumericOrNull(manualForm.views),
      engagements: toNumericOrNull(manualForm.engagements),
      clicks: null,
    });
    setManualSaved(`Campagne « ${manualForm.title} » ajoutée et calculée avec TVA 19,25 % et FCFA.`);
    setManualForm({ ...manualForm, title: '', impressions: '', views: '', engagements: '' });
  };

  const manualFin = calcSponsoringFinancials(manualForm.totalHt);

  return (
    <div className="space-y-6 animate-fade">
      <SectionHeader
        eyebrow="Alimentation, Connecteurs & Gouvernance · Sections 7 & 9"
        title="Administration & Importation des Données"
        subtitle="Mode 1 : Import Excel/CSV contrôlé · Mode 2 : Saisie manuelle · Mode 3 : État réel des APIs · Habilitations"
        rightSlot={
          onOpenLegacyRequests && (
            <button
              type="button"
              onClick={onOpenLegacyRequests}
              className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              Ouvrir le Registre des Demandes McCann
            </button>
          )
        }
      />

      {/* Sous-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'import', label: 'Mode 1 · Import Excel / CSV', icon: Upload },
          { id: 'manual', label: 'Mode 2 · Saisie manuelle', icon: Plus },
          { id: 'connectors', label: 'Mode 3 · Connecteurs API', icon: Plug },
          { id: 'roles', label: 'Rôles & Permissions', icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border flex items-center gap-2 cursor-pointer transition-colors ${
                subTab === t.id
                  ? 'bg-[#FF7900] border-[#FF7900] text-white'
                  : 'bg-[#131722] border-white/[0.08] text-slate-400 hover:text-white'
              }`}
            >
              <Icon size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* MODE 1 : IMPORT EXCEL / CSV */}
      {subTab === 'import' && (
        <div className="space-y-4">
          <div className="rpt-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="rpt-display text-xl font-bold uppercase text-white flex items-center gap-2">
                  <FileSpreadsheet size={18} className="text-[#FF7900]" />
                  <span>Importer un fichier Excel (.xlsx / .xls) ou CSV</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Reconnaissance automatique des colonnes, mapping personnalisable, détection des doublons et contrôle des valeurs manquantes avant mise en production.
                </p>
              </div>
              <label className="px-4 py-2.5 rounded-xl bg-[#FF7900] hover:bg-[#e56d00] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-2 shrink-0">
                <Upload size={14} />
                <span>Choisir un fichier (.xlsx / .csv)</span>
                <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            {importFeedback && (
              <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 size={15} />
                <span>{importFeedback}</span>
              </div>
            )}

            {parsedHeaders.length > 0 && (
              <div className="space-y-4 pt-3 border-t border-white/10">
                <div className="text-xs font-bold text-white">
                  Fichier chargé : <span className="text-[#FF7900]">{fileName}</span> ({parsedRows.length} lignes)
                </div>

                {/* Mapping interactif */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {TARGET_FIELDS.map((tf) => (
                    <div key={tf.key} className="rpt-subpanel p-3 space-y-1">
                      <label className="block text-[11px] font-bold text-slate-300">{tf.label}</label>
                      <select
                        value={mapping[tf.key] || ''}
                        onChange={(e) => {
                          const next = { ...mapping, [tf.key]: e.target.value };
                          setMapping(next);
                          runValidation(parsedRows, next);
                        }}
                        className="rpt-input w-full"
                      >
                        <option value="">— Non mappé —</option>
                        {parsedHeaders.map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                {/* Contrôles de validation */}
                {validationReport && (
                  <div className="rpt-subpanel p-4 space-y-2 text-xs">
                    <div className="font-bold text-white">Contrôle qualité pré-import</div>
                    {validationReport.errors.map((err, i) => (
                      <div key={i} className="text-rose-400 flex items-center gap-1.5">
                        <AlertTriangle size={13} /> {err}
                      </div>
                    ))}
                    {validationReport.warnings.map((w, i) => (
                      <div key={i} className="text-amber-300 flex items-center gap-1.5">
                        <AlertTriangle size={13} /> {w}
                      </div>
                    ))}
                    {validationReport.errors.length === 0 && (
                      <div className="text-emerald-400">
                        ✓ Format validé ({validationReport.totalRows} lignes prêtes · {validationReport.duplicates} doublon(s) détecté(s)).
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setParsedHeaders([]);
                      setParsedRows([]);
                    }}
                    className="px-4 py-2 rounded-lg bg-white/5 text-xs text-slate-300 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmImport}
                    disabled={(validationReport?.errors?.length || 0) > 0}
                    className="px-5 py-2 rounded-lg bg-[#FF7900] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    Valider et intégrer dans le rapport
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Historique des imports */}
          <div className="rpt-card p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Database size={14} className="text-[#FF7900]" />
              <span>Traçabilité & Historique des Jeux de Données</span>
            </div>
            <div className="space-y-2">
              {importHistory.map((item) => (
                <div key={item.id} className="rpt-subpanel px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-white">{item.label}</span>
                    <span className="text-slate-400 ml-2">· {item.rowsCount} enregistrement(s)</span>
                  </div>
                  <div className="text-[11px] text-slate-400 rpt-mono">
                    {item.date} · {item.source}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2 : SAISIE MANUELLE */}
      {subTab === 'manual' && (
        <form onSubmit={handleManualSubmit} className="rpt-card p-6 space-y-4">
          <h3 className="rpt-display text-xl font-bold uppercase text-white">
            Ajouter une campagne sponsoring ou entrée manuelle
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Jour / Date</label>
              <input
                type="text"
                value={manualForm.day}
                onChange={(e) => setManualForm({ ...manualForm, day: e.target.value })}
                className="rpt-input w-full"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Prise de parole / Titre *</label>
              <input
                type="text"
                required
                value={manualForm.title}
                onChange={(e) => setManualForm({ ...manualForm, title: e.target.value })}
                placeholder="Ex. Fêtes Chargées — Activation Bonus"
                className="rpt-input w-full"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Thème</label>
              <select
                value={manualForm.theme}
                onChange={(e) => setManualForm({ ...manualForm, theme: e.target.value })}
                className="rpt-input w-full"
              >
                <option value="End of Year">End of Year</option>
                <option value="Événements et RSE">Événements et RSE</option>
                <option value="Concerts Fally et Tayc">Concerts Fally et Tayc</option>
                <option value="Lions">Lions</option>
                <option value="Produits et services">Produits et services</option>
                <option value="Marque">Marque</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Objectif</label>
              <select
                value={manualForm.objective}
                onChange={(e) => setManualForm({ ...manualForm, objective: e.target.value })}
                className="rpt-input w-full"
              >
                <option value="Vues vidéo">Vues vidéo</option>
                <option value="Interactions">Interactions</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Total HT (€)</label>
              <input
                type="number"
                step="0.01"
                value={manualForm.totalHt}
                onChange={(e) => setManualForm({ ...manualForm, totalHt: e.target.value, dailyHt: e.target.value })}
                className="rpt-input w-full"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Impressions (optionnel)</label>
              <input
                type="number"
                value={manualForm.impressions}
                onChange={(e) => setManualForm({ ...manualForm, impressions: e.target.value })}
                className="rpt-input w-full"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Vues vidéo (optionnel)</label>
              <input
                type="number"
                value={manualForm.views}
                onChange={(e) => setManualForm({ ...manualForm, views: e.target.value })}
                className="rpt-input w-full"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Engagements (optionnel)</label>
              <input
                type="number"
                value={manualForm.engagements}
                onChange={(e) => setManualForm({ ...manualForm, engagements: e.target.value })}
                className="rpt-input w-full"
              />
            </div>
          </div>

          <div className="rpt-subpanel p-3 text-xs text-slate-300 rpt-num flex flex-wrap gap-4">
            <span>Aperçu calculé → TVA 19,25 % : <strong className="text-white">{manualFin.tax?.toFixed(2)} €</strong></span>
            <span>Total TTC : <strong className="text-[#FF7900]">{manualFin.ttc?.toFixed(2)} €</strong></span>
            <span>Équivalent FCFA TTC : <strong className="text-emerald-400">{manualFin.fcfaTtc?.toLocaleString('fr-FR')} FCFA</strong></span>
          </div>

          {manualSaved && (
            <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300">
              {manualSaved}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#FF7900] hover:bg-[#e56d00] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Plus size={14} />
              <span>Ajouter au tableau Sponsoring</span>
            </button>
          </div>
        </form>
      )}

      {/* MODE 3 : CONNECTEURS API */}
      {subTab === 'connectors' && (
        <div className="rpt-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.08] bg-[#10141E]">
            <h3 className="rpt-display text-lg font-bold uppercase text-white">
              État Réel des Connecteurs & Sources de Données
            </h3>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {API_CONNECTORS_STATUS.map((conn) => {
              const statusColor =
                conn.status === 'operational'
                  ? 'text-emerald-400'
                  : conn.status === 'partial'
                  ? 'text-amber-300'
                  : conn.status === 'to_configure'
                  ? 'text-blue-400'
                  : 'text-rose-400';
              return (
                <div key={conn.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">{conn.name}</div>
                    <div className="text-xs text-slate-400">{conn.scope}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{conn.note}</div>
                  </div>
                  <div className={`text-xs font-bold shrink-0 ${statusColor}`}>{conn.mode}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* RÔLES & HABILITATIONS */}
      {subTab === 'roles' && (
        <div className="rpt-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="rpt-display text-xl font-bold uppercase text-white flex items-center gap-2">
                <Shield size={17} className="text-[#FF7900]" />
                <span>Matrice des Rôles & Aperçu des Permissions</span>
              </h3>
              <p className="text-xs text-slate-400">
                Changez de profil actif pour prévisualiser les droits d’édition, validation et export.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {USER_ROLES_MATRIX.map((r) => {
              const isSel = activeRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onChangeRole(r.id)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                    isSel
                      ? 'bg-[#FF7900]/12 border-[#FF7900]'
                      : 'bg-[#191E2B] border-white/[0.08] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{r.label}</span>
                    {isSel && <span className="text-[11px] font-bold text-[#FF7900]">Profil actif</span>}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{r.permissions}</p>
                  <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-slate-300">
                    <span>Données : <strong>{r.canEditData ? 'Édition' : 'Lecture'}</strong></span>
                    <span>Insights : <strong>{r.canValidateInsights ? 'Validation' : 'Consultation'}</strong></span>
                    <span>Exports : <strong>{r.canExport ? 'Autorisés' : 'Restreints'}</strong></span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
