import React, { useState } from 'react';
import {
  Brain, Sparkles, CheckCircle2, Edit3, Save, Send, AlertTriangle, Lightbulb, Compass, ShieldCheck,
} from 'lucide-react';
import { SectionHeader } from './ReportSharedUI';

export default function ReportStrategicInsightsSection({
  insightsMap = {},
  onUpdateInsight,
  onToggleValidateInsight,
  activeRole = 'admin',
  periodLabel = '16 – 22 novembre 2026',
  datasetSnapshot = {},
}) {
  const sectionKeys = Object.keys(insightsMap);
  const [selectedKey, setSelectedKey] = useState(sectionKeys[0] || 'global');
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [customQuestion, setCustomQuestion] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiStatusMsg, setAiStatusMsg] = useState(null);

  const canEdit = activeRole === 'admin' || activeRole === 'analyste' || activeRole === 'manager';
  const canValidate = activeRole === 'admin' || activeRole === 'manager';

  const current = insightsMap[selectedKey] || {};

  const startEdit = () => {
    setDraft({
      observation: current.observation || '',
      evolutions: (current.evolutions || []).join('\n'),
      explanatoryFactors: (current.explanatoryFactors || []).join('\n'),
      vigilanceSignals: (current.vigilanceSignals || []).join('\n'),
      opportunities: (current.opportunities || []).join('\n'),
      recommendations: (current.recommendations || []).join('\n'),
    });
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!draft) return;
    const splitLines = (txt) =>
      txt
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

    onUpdateInsight(selectedKey, {
      ...current,
      observation: draft.observation.trim(),
      evolutions: splitLines(draft.evolutions),
      explanatoryFactors: splitLines(draft.explanatoryFactors),
      vigilanceSignals: splitLines(draft.vigilanceSignals),
      opportunities: splitLines(draft.opportunities),
      recommendations: splitLines(draft.recommendations),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setIsEditing(false);
    setDraft(null);
  };

  const handleAskGemini = async () => {
    setIsGenerating(true);
    setAiStatusMsg(null);
    try {
      const res = await fetch('/api/reports/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionId: selectedKey,
          sectionTitle: current.sectionTitle || selectedKey,
          periodLabel,
          metricsSnapshot: datasetSnapshot,
          customPrompt: customQuestion,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiStatusMsg({ type: 'error', text: json.error || 'Erreur lors de la synthèse IA.' });
        return;
      }
      if (json.insight) {
        onUpdateInsight(selectedKey, {
          ...current,
          ...json.insight,
          status: 'draft',
          author:
            json.mode === 'gemini'
              ? 'Synthèse IA Gemini · À valider par McCann'
              : 'Synthèse structurée (données mesurées)',
          updatedAt: new Date().toISOString().slice(0, 10),
        });
        setAiStatusMsg({
          type: json.mode === 'gemini' ? 'success' : 'warning',
          text:
            json.warning ||
            'Analyse générée côté serveur à partir des données mesurées. Relisez et validez avant export.',
        });
      }
    } catch (e) {
      setAiStatusMsg({ type: 'error', text: 'Impossible de joindre le serveur d’analyse IA.' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade">
      <SectionHeader
        eyebrow="Intelligence & Recommandations · Section 6"
        title="Analyses & Insights Stratégiques"
        subtitle="Synthèses éditables par rubrique, distinction faits / hypothèses / recommandations et assistance Gemini serveur"
        periodLabel={periodLabel}
        rightSlot={
          canEdit && (
            <button
              type="button"
              onClick={handleAskGemini}
              disabled={isGenerating}
              className="px-4 py-2 rounded-lg bg-[#FF7900] hover:bg-[#e56d00] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles size={14} className={isGenerating ? 'animate-spin' : ''} />
              <span>{isGenerating ? 'Analyse en cours...' : 'Générer synthèse IA (Données réelles)'}</span>
            </button>
          )
        }
      />

      {/* Sélecteur de rubrique */}
      <div className="flex flex-wrap gap-2">
        {sectionKeys.map((key) => {
          const item = insightsMap[key];
          const isActive = selectedKey === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSelectedKey(key);
                setIsEditing(false);
                setAiStatusMsg(null);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 ${
                isActive
                  ? 'bg-[#FF7900] border-[#FF7900] text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#FF7900]'
              }`}
            >
              <span>{item.sectionTitle}</span>
              {item.status === 'validated' && (
                <CheckCircle2
                  size={12}
                  className={isActive ? 'text-white shrink-0' : 'text-emerald-600 shrink-0'}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Prompt optionnel pour question ciblée */}
      {canEdit && (
        <div className="rpt-card p-3.5 flex flex-col sm:flex-row gap-2.5 items-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 shrink-0">
            <Brain size={15} className="text-[#FF7900]" />
            <span>Orientation IA :</span>
          </div>
          <input
            type="text"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            placeholder="Optionnel : posez une question analytique sur cette rubrique (ex. impact sponsoring sur portée OM)..."
            className="rpt-input flex-1 w-full"
          />
          <button
            type="button"
            onClick={handleAskGemini}
            disabled={isGenerating}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Send size={13} />
            <span>Analyser</span>
          </button>
        </div>
      )}

      {aiStatusMsg && (
        <div
          className={`p-3 rounded-lg border text-xs font-medium ${
            aiStatusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : aiStatusMsg.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {aiStatusMsg.text}
        </div>
      )}

      {/* Fiche structurée */}
      <div className="rpt-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
              Fiche Analytique · {current.author || 'Équipe McCann Douala'}
            </div>
            <h3 className="rpt-display text-2xl font-extrabold uppercase text-slate-900 mt-0.5">
              {current.sectionTitle}
            </h3>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Dernière mise à jour : {current.updatedAt || '2026-11-23'} · Statut :{' '}
              <span className={current.status === 'validated' ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                {current.status === 'validated' ? 'Validé pour diffusion client' : 'Brouillon en revue'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {canValidate && (
              <button
                type="button"
                onClick={() => onToggleValidateInsight(selectedKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                  current.status === 'validated'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-500'
                }`}
              >
                <ShieldCheck size={14} />
                <span>{current.status === 'validated' ? 'Validé McCann' : 'Valider pour Client'}</span>
              </button>
            )}

            {canEdit && !isEditing && (
              <button
                type="button"
                onClick={startEdit}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 size={13} />
                <span>Modifier le texte</span>
              </button>
            )}
          </div>
        </div>

        {isEditing && draft ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">1. Observation factuelle (Faits mesurés)</label>
              <textarea
                rows={3}
                value={draft.observation}
                onChange={(e) => setDraft({ ...draft, observation: e.target.value })}
                className="rpt-input w-full"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">2. Évolutions notables (1 ligne par point)</label>
                <textarea
                  rows={4}
                  value={draft.evolutions}
                  onChange={(e) => setDraft({ ...draft, evolutions: e.target.value })}
                  className="rpt-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">3. Facteurs explicatifs (Hypothèses)</label>
                <textarea
                  rows={4}
                  value={draft.explanatoryFactors}
                  onChange={(e) => setDraft({ ...draft, explanatoryFactors: e.target.value })}
                  className="rpt-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">4. Signaux de vigilance</label>
                <textarea
                  rows={4}
                  value={draft.vigilanceSignals}
                  onChange={(e) => setDraft({ ...draft, vigilanceSignals: e.target.value })}
                  className="rpt-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">5. Opportunités</label>
                <textarea
                  rows={4}
                  value={draft.opportunities}
                  onChange={(e) => setDraft({ ...draft, opportunities: e.target.value })}
                  className="rpt-input w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#FF7900] mb-1">6. Recommandations opérationnelles</label>
              <textarea
                rows={4}
                value={draft.recommendations}
                onChange={(e) => setDraft({ ...draft, recommendations: e.target.value })}
                className="rpt-input w-full"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setDraft(null);
                }}
                className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-4 py-2 rounded-lg bg-[#FF7900] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Save size={14} />
                <span>Enregistrer les modifications</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rpt-subpanel p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900] mb-1.5">
                1. Observation Factuelle (Données Mesurées)
              </div>
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{current.observation}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rpt-subpanel p-4 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  2. Évolutions Mesurées
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(current.evolutions || []).map((it, i) => (
                    <li key={i} className="flex items-start gap-2"><span className="text-blue-600 font-bold">•</span><span>{it}</span></li>
                  ))}
                </ul>
              </div>

              <div className="rpt-subpanel p-4 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Compass size={13} className="text-slate-500" /> 3. Facteurs Explicatifs (Hypothèses)
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(current.explanatoryFactors || []).map((it, i) => (
                    <li key={i} className="flex items-start gap-2"><span className="text-slate-400 font-bold">•</span><span>{it}</span></li>
                  ))}
                </ul>
              </div>

              <div className="rpt-subpanel p-4 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                  <AlertTriangle size={13} /> 4. Signaux de Vigilance
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(current.vigilanceSignals || []).map((it, i) => (
                    <li key={i} className="flex items-start gap-2"><span className="text-rose-600 font-bold">•</span><span>{it}</span></li>
                  ))}
                </ul>
              </div>

              <div className="rpt-subpanel p-4 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                  <Lightbulb size={13} /> 5. Opportunités Identifiées
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(current.opportunities || []).map((it, i) => (
                    <li key={i} className="flex items-start gap-2"><span className="text-emerald-600 font-bold">•</span><span>{it}</span></li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-xl space-y-2 border border-orange-200 bg-[#FFF8F2]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
                6. Recommandations Opérationnelles McCann
              </div>
              <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-900">
                {(current.recommendations || []).map((it, i) => (
                  <li key={i} className="flex items-start gap-2"><span className="text-[#FF7900] font-bold">→</span><span>{it}</span></li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
