import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import PptxGenJS from 'pptxgenjs';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import {
  X, Download, FileText, Presentation, Table, Image as ImageIcon, CheckCircle2,
} from 'lucide-react';
import { formatMetricValue } from '../../../../utils/reportingCalculations';

const EXPORT_SECTIONS = [
  { id: 'overview', label: '1. Vue d’ensemble Exécutive' },
  { id: 'followers', label: '2. Évolution des followers (6 plateformes)' },
  { id: 'orange_fb', label: '3. Orange Cameroun Facebook & Prises de parole' },
  { id: 'benchmark', label: '4. Benchmark Orange / MTN / CAMTEL + Top 3' },
  { id: 'other_platforms', label: '5. Autres plateformes (X, TikTok, LinkedIn, IG)' },
  { id: 'orange_money', label: '6. Orange Money & Benchmark MoMo' },
  { id: 'orange_business', label: '7. Orange Business LinkedIn & X' },
  { id: 'sponsoring', label: '8. Sponsoring & Media Performance (35 campagnes)' },
  { id: 'insights', label: '9. Recommandations & Insights Stratégiques' },
];

export default function ReportExportCenterModal({
  isOpen,
  onClose,
  dataset,
  insightsMap,
  captureRef,
  inlineMode = false,
}) {
  const [format, setFormat] = useState('pdf'); // pdf | pptx | xlsx | png
  const [selectedSections, setSelectedSections] = useState(EXPORT_SECTIONS.map((s) => s.id));
  const [editableSummary, setEditableSummary] = useState(
    insightsMap?.global?.observation ||
      'Rapport hebdomadaire des performances réseaux sociaux Orange Cameroun — Semaine du 16 au 22 novembre 2026.'
  );
  const [editableRecos, setEditableRecos] = useState(
    (insightsMap?.global?.recommendations || []).join('\n')
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState('');

  if (!isOpen && !inlineMode) return null;

  const toggleSection = (id) => {
    setSelectedSections((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleExportPdf = async () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    const paintDarkBg = () => {
      doc.setFillColor(11, 13, 18);
      doc.rect(0, 0, w, h, 'F');
      doc.setFillColor(255, 121, 0);
      doc.rect(0, 0, w, 3, 'F');
    };

    paintDarkBg();
    doc.setTextColor(255, 121, 0);
    doc.setFontSize(12);
    doc.text('MCCANN DOUALA × ORANGE CAMEROUN', 20, 32);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(34);
    doc.text('RAPPORT HEBDOMADAIRE', 20, 56);
    doc.setTextColor(255, 121, 0);
    doc.text('PERFORMANCES RÉSEAUX SOCIAUX', 20, 72);
    doc.setTextColor(200, 210, 225);
    doc.setFontSize(16);
    doc.text(`Période : ${dataset.meta.periodLabel} (vs ${dataset.meta.previousPeriodLabel})`, 20, 92);
    doc.setFontSize(11);
    doc.setTextColor(148, 163, 184);
    const wrappedSummary = doc.splitTextToSize(editableSummary, w - 40);
    doc.text(wrappedSummary, 20, 114);
    doc.text(`Sections incluses : ${selectedSections.length} / ${EXPORT_SECTIONS.length}`, 20, 185);

    if (selectedSections.includes('orange_fb')) {
      doc.addPage();
      paintDarkBg();
      doc.setTextColor(255, 121, 0);
      doc.setFontSize(18);
      doc.text('ORANGE CAMEROUN — PERFORMANCES FACEBOOK', 18, 22);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      let y = 36;
      dataset.orangeFb.metrics.forEach((m) => {
        doc.text(`${m.label} : ${formatMetricValue(m.current)} (vs ${formatMetricValue(m.previous)} en S-1)`, 18, y);
        y += 9;
      });
      y += 6;
      doc.setTextColor(255, 121, 0);
      doc.text('Prises de parole :', 18, y);
      y += 8;
      doc.setTextColor(220, 225, 235);
      dataset.orangeFb.topics.forEach((t) => {
        doc.text(
          `${t.rank}. ${t.name} — ${formatMetricValue(t.engagements)} engag. (${t.sharePct}%) | ${formatMetricValue(t.videoViews)} vues | ER ${t.engagementRate}%`,
          18,
          y
        );
        y += 8;
      });
    }

    if (selectedSections.includes('benchmark')) {
      doc.addPage();
      paintDarkBg();
      doc.setTextColor(255, 121, 0);
      doc.setFontSize(18);
      doc.text('BENCHMARK CONCURRENTIEL FACEBOOK — ORANGE / MTN / CAMTEL', 18, 22);
      let y = 38;
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      dataset.benchmarkFb.operators.forEach((op) => {
        doc.text(
          `${op.name} : ${formatMetricValue(op.engagements)} engag. (${op.engagementsEvo > 0 ? '+' : ''}${op.engagementsEvo}%) | ${formatMetricValue(op.videoViews)} vues | Part ${op.sharePct}%`,
          18,
          y
        );
        y += 10;
      });
    }

    if (selectedSections.includes('orange_money') || selectedSections.includes('orange_business')) {
      doc.addPage();
      paintDarkBg();
      doc.setTextColor(255, 121, 0);
      doc.setFontSize(18);
      doc.text('ORANGE MONEY & ORANGE BUSINESS', 18, 22);
      let y = 38;
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.text(
        `Orange Money Facebook : 10 265 engagements (ER 5,8%) | Part vs MoMo : 97,6% (MoMo : 255 engagements)`,
        18,
        y
      );
      y += 12;
      doc.text(
        `Orange Business LinkedIn : 102 engagements | 6 632 impressions | 5 185 vues vidéo | 7 posts`,
        18,
        y
      );
    }

    if (selectedSections.includes('sponsoring')) {
      doc.addPage();
      paintDarkBg();
      doc.setTextColor(255, 121, 0);
      doc.setFontSize(18);
      doc.text('SPONSORING & MEDIA PERFORMANCE', 18, 22);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.text(
        `TELCO : ${dataset.sponsoring.telcoSummary.budgetHt} € HT | ${dataset.sponsoring.telcoSummary.budgetTtc} € TTC | ${formatMetricValue(dataset.sponsoring.telcoSummary.budgetFcfaTtc)} FCFA TTC | ${dataset.sponsoring.telcoSummary.campaignsCount} campagnes`,
        18,
        38
      );
      doc.text(`Orange Money Sponsoring : 0 € cette semaine (vs 288 € HT S-1)`, 18, 48);
    }

    if (selectedSections.includes('insights')) {
      doc.addPage();
      paintDarkBg();
      doc.setTextColor(255, 121, 0);
      doc.setFontSize(18);
      doc.text('RECOMMANDATIONS STRATÉGIQUES', 18, 22);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      const recLines = doc.splitTextToSize(editableRecos || 'Aucune recommandation saisie.', w - 36);
      doc.text(recLines, 18, 38);
    }

    doc.save(`Rapport_Orange_Cameroun_${dataset.meta.periodId}.pdf`);
  };

  const handleExportPptx = async () => {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = 'McCann Douala × Orange Cameroun';
    pptx.title = `${dataset.meta.title} — ${dataset.meta.periodLabel}`;

    const addDarkSlide = (titleText) => {
      const slide = pptx.addSlide();
      slide.background = { color: '0B0D12' };
      slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.08, fill: { color: 'FF7900' } });
      if (titleText) {
        slide.addText(titleText, {
          x: 0.6,
          y: 0.35,
          w: 12,
          h: 0.5,
          fontSize: 22,
          bold: true,
          color: 'FF7900',
        });
      }
      return slide;
    };

    const s1 = addDarkSlide('');
    s1.addText('MCCANN DOUALA × ORANGE CAMEROUN', { x: 0.8, y: 1.4, w: 10, fontSize: 13, bold: true, color: 'FF7900' });
    s1.addText('RAPPORT HEBDOMADAIRE\nPERFORMANCES RÉSEAUX SOCIAUX', { x: 0.8, y: 2.0, w: 11, fontSize: 38, bold: true, color: 'FFFFFF' });
    s1.addText(dataset.meta.periodLabel, { x: 0.8, y: 4.1, w: 8, fontSize: 20, color: '94A3B8' });
    s1.addText(editableSummary, { x: 0.8, y: 4.9, w: 11, fontSize: 12, color: 'CBD5E1' });

    if (selectedSections.includes('orange_fb')) {
      const s2 = addDarkSlide('ORANGE CAMEROUN — PERFORMANCES FACEBOOK');
      const rows = [
        [{ text: 'Prise de parole', options: { bold: true, fill: '191E2B', color: 'FF7900' } }, { text: 'Engagements', options: { bold: true, fill: '191E2B', color: 'FF7900' } }, { text: 'Part %', options: { bold: true, fill: '191E2B', color: 'FF7900' } }, { text: 'Vues vidéo', options: { bold: true, fill: '191E2B', color: 'FF7900' } }, { text: 'Taux d’eng.', options: { bold: true, fill: '191E2B', color: 'FF7900' } }],
        ...dataset.orangeFb.topics.map((t) => [
          { text: t.name, options: { color: 'FFFFFF', fill: '131722' } },
          { text: formatMetricValue(t.engagements), options: { color: 'FF7900', fill: '131722' } },
          { text: `${t.sharePct} %`, options: { color: 'CBD5E1', fill: '131722' } },
          { text: formatMetricValue(t.videoViews), options: { color: 'CBD5E1', fill: '131722' } },
          { text: `${t.engagementRate} %`, options: { color: '22C55E', fill: '131722' } },
        ]),
      ];
      s2.addTable(rows, { x: 0.6, y: 1.1, w: 12.1, fontSize: 11, border: { pt: 0.5, color: '334155' } });
    }

    if (selectedSections.includes('benchmark')) {
      const s3 = addDarkSlide('BENCHMARK FACEBOOK : ORANGE / MTN / CAMTEL');
      const rows = [
        [{ text: 'Opérateur', options: { bold: true, fill: '191E2B', color: 'FF7900' } }, { text: 'Engagements', options: { bold: true, fill: '191E2B', color: 'FF7900' } }, { text: 'Vues vidéo', options: { bold: true, fill: '191E2B', color: 'FF7900' } }, { text: 'Posts', options: { bold: true, fill: '191E2B', color: 'FF7900' } }, { text: 'Part %', options: { bold: true, fill: '191E2B', color: 'FF7900' } }],
        ...dataset.benchmarkFb.operators.map((op) => [
          { text: op.name, options: { color: 'FFFFFF', bold: true, fill: '131722' } },
          { text: formatMetricValue(op.engagements), options: { color: 'FFFFFF', fill: '131722' } },
          { text: formatMetricValue(op.videoViews), options: { color: 'CBD5E1', fill: '131722' } },
          { text: String(op.posts), options: { color: 'CBD5E1', fill: '131722' } },
          { text: `${op.sharePct} %`, options: { color: 'FF7900', fill: '131722' } },
        ]),
      ];
      s3.addTable(rows, { x: 0.6, y: 1.2, w: 12.1, fontSize: 12, border: { pt: 0.5, color: '334155' } });
    }

    if (selectedSections.includes('sponsoring')) {
      const s4 = addDarkSlide('SPONSORING & MEDIA PERFORMANCE');
      s4.addText(
        `TELCO : ${dataset.sponsoring.telcoSummary.budgetHt} € HT  |  ${dataset.sponsoring.telcoSummary.budgetTtc} € TTC  |  ${formatMetricValue(dataset.sponsoring.telcoSummary.budgetFcfaTtc)} FCFA TTC  |  ${dataset.sponsoring.telcoSummary.campaignsCount} campagnes\nOrange Money : 0 € investi cette semaine (vs 288 € HT S-1)`,
        { x: 0.6, y: 1.2, w: 12, h: 1.4, fontSize: 14, color: 'FFFFFF' }
      );
    }

    if (selectedSections.includes('insights')) {
      const s5 = addDarkSlide('RECOMMANDATIONS STRATÉGIQUES MCCANN');
      s5.addText(editableRecos || 'Aucune recommandation saisie.', { x: 0.6, y: 1.2, w: 12, h: 5, fontSize: 14, color: 'E2E8F0' });
    }

    await pptx.writeFile({ fileName: `Presentation_Orange_Cameroun_${dataset.meta.periodId}.pptx` });
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    if (selectedSections.includes('followers')) {
      const rows = [];
      dataset.followers.forEach((p) => {
        p.rows.forEach((r) => {
          rows.push({
            Plateforme: p.name,
            Rang: r.rank,
            Marque: r.brand,
            Base_S_1: r.base,
            Evolution: r.evol ?? 'Non disponible',
            Total: r.total ?? 'Non disponible',
          });
        });
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Followers');
    }

    if (selectedSections.includes('orange_fb')) {
      const rows = dataset.orangeFb.topics.map((t) => ({
        Rang: t.rank,
        Prise_de_parole: t.name,
        Engagements: t.engagements,
        Part_pct: t.sharePct,
        Portee: t.reach,
        Impressions: t.impressions,
        Vues_video: t.videoViews,
        Taux_engagement_pct: t.engagementRate,
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Orange_FB_Sujets');
    }

    if (selectedSections.includes('benchmark')) {
      const rows = dataset.benchmarkFb.operators.map((op) => ({
        Operateur: op.name,
        Engagements: op.engagements,
        Evo_Eng_pct: op.engagementsEvo,
        Vues_video: op.videoViews,
        Posts: op.posts,
        Eng_par_post: op.engPerPost,
        Part_pct: op.sharePct,
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Benchmark_FB');
    }

    if (selectedSections.includes('sponsoring')) {
      const rows = dataset.sponsoring.campaigns.map((c) => ({
        ID: c.id,
        Jour: c.day,
        Prise_de_parole: c.title,
        Theme: c.theme,
        Objectif: c.objective,
        Duree_jours: c.durationDays,
        Budget_Jour_HT_EUR: c.dailyHt,
        Total_HT_EUR: c.totalHt,
        Total_TTC_EUR: Number((c.totalHt * 1.1925).toFixed(2)),
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Sponsoring_35_Campagnes');
    }

    XLSX.writeFile(wb, `Donnees_Reporting_Orange_${dataset.meta.periodId}.xlsx`);
  };

  const handleExportPng = async () => {
    const target = captureRef?.current;
    if (!target) {
      throw new Error('Zone visuelle introuvable pour la capture.');
    }
    const canvas = await html2canvas(target, {
      backgroundColor: '#F6F7FB',
      scale: 2,
      useCORS: true,
    });
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `Capture_Reporting_Orange_${dataset.meta.periodId}.png`;
    a.click();
  };

  const runExport = async () => {
    setIsExporting(true);
    setExportSuccess('');
    try {
      if (format === 'pdf') await handleExportPdf();
      else if (format === 'pptx') await handleExportPptx();
      else if (format === 'xlsx') handleExportExcel();
      else if (format === 'png') await handleExportPng();
      setExportSuccess(`Fichier ${format.toUpperCase()} généré et téléchargé avec succès.`);
    } catch (err) {
      console.error(err);
      setExportSuccess('Erreur lors de la génération du fichier.');
    } finally {
      setIsExporting(false);
    }
  };

  const content = (
    <div className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden border border-slate-200 shadow-2xl">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7900]">
            Centre d’Exports Multi-Formats · Section 8
          </div>
          <h3 className="rpt-display text-2xl font-extrabold uppercase text-slate-900">
            Exporter le Rapport ({dataset.meta.periodLabel})
          </h3>
        </div>
        {!inlineMode && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
        {/* Sélecteur de format */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { id: 'pdf', label: 'PDF Officiel', icon: FileText, desc: 'Charte Orange' },
            { id: 'pptx', label: 'PowerPoint (.pptx)', icon: Presentation, desc: 'Slides Comité' },
            { id: 'xlsx', label: 'Excel (.xlsx)', icon: Table, desc: 'Onglets structurés' },
            { id: 'png', label: 'Image HD (.png)', icon: ImageIcon, desc: 'Capture vue active' },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = format === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFormat(opt.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#FFF8F2] border-[#FF7900] text-slate-900 ring-1 ring-[#FF7900]'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <Icon size={18} className={active ? 'text-[#FF7900]' : 'text-slate-500'} />
                <div className="text-xs font-bold mt-2">{opt.label}</div>
                <div className="text-[10.5px] text-slate-500">{opt.desc}</div>
              </button>
            );
          })}
        </div>

        {/* Sélection des rubriques */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-slate-700">
              Rubriques à inclure ({selectedSections.length}/{EXPORT_SECTIONS.length})
            </span>
            <button
              type="button"
              onClick={() =>
                setSelectedSections(
                  selectedSections.length === EXPORT_SECTIONS.length ? [] : EXPORT_SECTIONS.map((s) => s.id)
                )
              }
              className="text-[#FF7900] font-bold cursor-pointer"
            >
              {selectedSections.length === EXPORT_SECTIONS.length ? 'Tout désélectionner' : 'Tout sélectionner'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EXPORT_SECTIONS.map((sec) => {
              const checked = selectedSections.includes(sec.id);
              return (
                <label
                  key={sec.id}
                  className={`px-3 py-2 rounded-lg border flex items-center gap-2.5 text-xs cursor-pointer transition-colors ${
                    checked ? 'bg-[#FFF8F2] border-orange-200' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSection(sec.id)}
                    className="accent-[#FF7900]"
                  />
                  <span className={checked ? 'text-slate-900 font-semibold' : 'text-slate-500'}>{sec.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Édition des textes stratégiques avant export */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Synthèse exécutive à imprimer en couverture / introduction
            </label>
            <textarea
              rows={2}
              value={editableSummary}
              onChange={(e) => setEditableSummary(e.target.value)}
              className="rpt-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Recommandations clés intégrées à l’export
            </label>
            <textarea
              rows={3}
              value={editableRecos}
              onChange={(e) => setEditableRecos(e.target.value)}
              className="rpt-input w-full"
            />
          </div>
        </div>

        {exportSuccess && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-600" />
            <span>{exportSuccess}</span>
          </div>
        )}
      </div>

      <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
        <span className="text-[11px] text-slate-500">
          Livrable McCann Douala × Orange Cameroun
        </span>
        <button
          type="button"
          onClick={runExport}
          disabled={isExporting || selectedSections.length === 0}
          className="px-5 py-2.5 rounded-xl bg-[#FF7900] hover:bg-[#e56d00] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Download size={15} />
          <span>{isExporting ? 'Génération...' : `Télécharger (${format.toUpperCase()})`}</span>
        </button>
      </div>
    </div>
  );

  if (inlineMode) {
    return <div className="flex justify-center">{content}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl">
        {content}
      </div>
    </div>
  );
}
