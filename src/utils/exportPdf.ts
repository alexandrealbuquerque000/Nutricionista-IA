// jsPDF/autoTable são carregados sob demanda (import dinâmico) para o site
// abrir rápido: quem só consulta o plano não baixa a biblioteca de PDF.
import type { jsPDF } from 'jspdf';
import { SUBSTITUTION_GROUPS } from '../data/foods';
import type { AppState, EvaluationResult } from '../types/nutrition';
import { formatPtBR } from './formatting';
import { buildWeeklyShoppingData, isFoodAllowedByRestrictions } from './nutritionEngine';

function escapeHtml(str: string | number | null | undefined): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildPlanSummaryText(state: AppState, ev: EvaluationResult): string {
  const lines = [
    `MEU NUTRICIONISTA IA — PLANO ALIMENTAR (${ev.finalMetaKcal} CAL)`,
    state.patientName ? `Paciente: ${state.patientName}` : null,
    `Perfil: ${ev.sexLabel}, ${ev.age} anos, ${formatPtBR(ev.weight, 1)} kg, ${formatPtBR(ev.height, 0)} cm | IMC: ${formatPtBR(ev.bmiDetails.bmi, 1)} kg/m² (${ev.bmiDetails.shortBadge})`,
    `TMB (Harris-Benedict): ${formatPtBR(ev.tmbRounded)} kcal | GET (${ev.activeCategory.name}): ${formatPtBR(ev.activeCategory.getRounded)} kcal`,
    `Objetivo: ${ev.goalConfig.label} | Meta: ${ev.finalMetaKcal} kcal | Hidratação: ${formatPtBR(ev.waterLiters, 2)} L/dia (35 ml/kg)`,
    `Macros Meta: ${ev.macroTargets.proteinG}g Prot (${ev.macroTargets.proteinPct}%) | ${ev.macroTargets.carbsG}g Carb (${ev.macroTargets.carbsPct}%) | ${ev.macroTargets.fatG}g Gord (${ev.macroTargets.fatPct}%)`,
    '',
    'CARDÁPIO DIÁRIO:',
    ...ev.dietPlan.meals.map((m) => {
      const itemsStr = m.items.map((it) => `  - ${it.foodName} — ${it.qty} [Grupo ${it.groupCode}]`).join('\n');
      return `${m.meal}${m.time ? ` (${m.time})` : ''} — ${m.nutrients.kcal} kcal:\n${itemsStr}`;
    }),
    '',
    `TOTAL REALIZADO: ${ev.dietPlan.totals.kcal} kcal (${formatPtBR(ev.dietPlan.totals.p, 1)}g P | ${formatPtBR(ev.dietPlan.totals.c, 1)}g C | ${formatPtBR(ev.dietPlan.totals.f, 1)}g G | ${formatPtBR(ev.dietPlan.totals.fib, 0)}g Fibras)`,
  ].filter((x): x is string => x !== null);

  return lines.join('\n');
}

export function buildShoppingListText(ev: EvaluationResult): string {
  const sectors = buildWeeklyShoppingData(ev);
  const lines = [`LISTA DE COMPRAS SEMANAL (7 DIAS) — ${ev.finalMetaKcal} CAL`, ''];
  sectors.forEach((sec) => {
    lines.push(`[${sec.sectorName.toUpperCase()}]`);
    sec.items.forEach((it) => {
      lines.push(`• ${it.foodName}: ${it.amountText}`);
    });
    lines.push('');
  });
  return lines.join('\n');
}

export function buildPrintTwoPageHtml(state: AppState, ev: EvaluationResult): string {
  const includeMetabolic = state.includeMetabolicInPdf !== false;
  const includeShopping = state.includeShoppingInPdf !== false;
  const patientPart = state.patientName
    ? `Paciente: <strong>${escapeHtml(state.patientName)}</strong> &bull; `
    : '';

  const mealCount = ev.dietPlan.meals.length;
  const totalItemsCount = ev.dietPlan.meals.reduce((s, m) => s + m.items.length, 0);
  const isDense = mealCount >= 6 || totalItemsCount >= 22 || includeShopping;
  const dietFontSize = isDense ? '7.1pt' : '7.9pt';
  const dietCellPad = isDense ? '3px 5.5px' : '4px 6.5px';

  const shoppingSectors = includeShopping ? buildWeeklyShoppingData(ev) : [];
  const tot = ev.dietPlan.totals;
  const mt = ev.macroTargets;

  const page1Html = `
    <div class="print-page-sheet" style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; color: #0f172a; font-size: 7.8pt; line-height: 1.25;">
      <div>
        <div style="border-bottom: 1.5pt solid #059669; padding-bottom: 5px; margin-bottom: 7px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
          <div>
            <div style="font-size: 11.5pt; font-weight: 800; color: #064e3b; letter-spacing: -0.01em;">MEU NUTRICIONISTA IA &mdash; PLANO ALIMENTAR PERSONALIZADO</div>
            <div style="font-size: 7.4pt; color: #334155; margin-top: 2px;">
              ${patientPart}Perfil: ${escapeHtml(ev.sexLabel)}, ${ev.age} anos, ${formatPtBR(ev.weight, 1)} kg, ${formatPtBR(ev.height, 0)} cm &bull; Objetivo: ${escapeHtml(ev.goalConfig.label)}${!includeMetabolic ? ` &bull; Água: <strong>${formatPtBR(ev.waterLiters, 2)} L/dia</strong>` : ''}
            </div>
          </div>
          <div style="background: #ecfdf5; border: 0.75pt solid #10b981; border-radius: 4px; padding: 3.5px 10px; text-align: center; white-space: nowrap; flex-shrink: 0;">
            <div style="font-size: 9pt; font-weight: 800; color: #047857; line-height: 1.15;">META: ${ev.finalMetaKcal} CAL</div>
            <div style="font-size: 6.1pt; font-weight: 700; color: #065f46; margin-top: 1px;">${mt.proteinG}g P (${mt.proteinPct}%) &bull; ${mt.carbsG}g C (${mt.carbsPct}%) &bull; ${mt.fatG}g G (${mt.fatPct}%) &bull; ${mt.fiberG}g Fib</div>
          </div>
        </div>

        ${
          includeMetabolic
            ? `
          <div style="border: 0.6pt solid #cbd5e1; background: #f8fafc; border-radius: 4px; padding: 5px 8px; margin-bottom: 7px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
            <div>
              <div style="font-size: 6.4pt; color: #475569;">TMB (Harris-Benedict)</div>
              <div style="font-size: 8.5pt; font-weight: 800; color: #0f172a; margin-top: 1px;">${formatPtBR(ev.tmbRounded)} kcal/dia</div>
            </div>
            <div>
              <div style="font-size: 6.4pt; color: #475569;">Gasto Total (GET)</div>
              <div style="font-size: 8.5pt; font-weight: 800; color: #0f172a; margin-top: 1px;">${formatPtBR(ev.activeCategory.getRounded)} kcal (${escapeHtml(ev.activeCategory.name)})</div>
            </div>
            <div>
              <div style="font-size: 6.4pt; color: #475569;">Hidratação Média (35 ml/kg)</div>
              <div style="font-size: 8.5pt; font-weight: 800; color: #0f172a; margin-top: 1px;">${formatPtBR(ev.waterLiters, 2)} L/dia</div>
            </div>
            <div>
              <div style="font-size: 6.4pt; color: #475569;">IMC Atual (OMS)</div>
              <div style="font-size: 8.5pt; font-weight: 800; color: #0f172a; margin-top: 1px;">${formatPtBR(ev.bmiDetails.bmi, 1)} kg/m² (${escapeHtml(ev.bmiDetails.shortBadge)})</div>
            </div>
          </div>
        `
            : ''
        }

        <table class="print-table" style="font-size: ${dietFontSize}; margin-bottom: 7px;">
          <thead>
            <tr>
              <th style="padding: ${dietCellPad}; width: 17%;">Refeição</th>
              <th style="padding: ${dietCellPad}; width: 64%;">Alimentos e Quantidades</th>
              <th style="padding: ${dietCellPad}; width: 19%; text-align: right; white-space: nowrap;">Aporte Nutricional</th>
            </tr>
          </thead>
          <tbody>
            ${ev.dietPlan.meals
              .map(
                (m) => `
              <tr style="break-inside: avoid; page-break-inside: avoid;">
                <td style="padding: ${dietCellPad};">
                  <strong>${escapeHtml(m.meal)}</strong>${m.time ? `<br /><span style="font-size: 6.5pt; color: #475569; font-weight: 500;">${escapeHtml(m.time)}</span>` : ''}
                </td>
                <td style="padding: ${dietCellPad};">
                  ${m.items
                    .map(
                      (it) => `
                    <div style="display: flex; align-items: baseline; gap: 4px; margin-bottom: 1.5px;">
                      <span style="white-space: nowrap;">&bull; <strong>${escapeHtml(it.foodName)}</strong></span>
                      <span style="font-size: 6pt; font-weight: 700; color: #065f46; background: #ecfdf5; border: 0.4pt solid #a7f3d0; border-radius: 2px; padding: 0 3.5px; white-space: nowrap; flex-shrink: 0;">Grupo ${escapeHtml(it.groupCode)}</span>
                      <span style="flex: 1; border-bottom: 0.6pt dotted #cbd5e1; margin: 0 2px; min-width: 10px;"></span>
                      <span style="white-space: nowrap; color: #1e293b;">${escapeHtml(it.qty)}</span>
                    </div>
                  `,
                    )
                    .join('')}
                </td>
                <td style="padding: ${dietCellPad}; text-align: right; white-space: nowrap;">
                  <strong>${m.nutrients.kcal} kcal</strong><br />
                  <span style="font-size: 6.4pt; color: #475569;">${formatPtBR(m.nutrients.p, 1)}g P &bull; ${formatPtBR(m.nutrients.c, 1)}g C &bull; ${formatPtBR(m.nutrients.f, 1)}g G</span><br />
                  <span style="font-size: 6.2pt; color: #64748b;">Fibras: ${formatPtBR(m.nutrients.fib, 1)}g</span>
                </td>
              </tr>
            `,
              )
              .join('')}
          </tbody>
          <tfoot>
            <tr style="break-inside: avoid; page-break-inside: avoid;">
              <td colspan="2" style="padding: ${dietCellPad}; background: #f8fafc !important; vertical-align: middle;">
                <div style="font-weight: 800; color: #0f172a;">TOTAL REALIZADO NA DIETA</div>
              </td>
              <td style="padding: ${dietCellPad}; text-align: right; white-space: nowrap; background: #f8fafc !important;">
                <strong style="font-size: 7.4pt; color: #0f172a;">${formatPtBR(tot.kcal)} kcal</strong><br />
                <span style="font-size: 6.5pt; font-weight: 600; color: #334155;">${formatPtBR(tot.p, 1)}g P &bull; ${formatPtBR(tot.c, 1)}g C &bull; ${formatPtBR(tot.f, 1)}g G</span><br />
                <span style="font-size: 6.3pt; color: #475569;">Fibras: ${formatPtBR(tot.fib, 1)}g</span>
              </td>
            </tr>
          </tfoot>
        </table>

        ${
          includeShopping && shoppingSectors.length > 0
            ? `
          <div style="border: 0.6pt solid #334155; border-radius: 3px; overflow: hidden; break-inside: avoid; page-break-inside: avoid;">
            <div style="background: #f8fafc; border-bottom: 0.5pt solid #cbd5e1; padding: 3.5px 7px; font-size: 7pt; font-weight: 800; color: #0f172a; text-transform: uppercase;">
              LISTA DE COMPRAS SEMANAL (7 DIAS &mdash; PESO CRU / DE COMPRA CONVERTIDO)
            </div>
            <div style="padding: 5px 7px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px 12px; font-size: 6.4pt; line-height: 1.25;">
              ${shoppingSectors
                .map(
                  (sec) => `
                <div>
                  <strong>${escapeHtml(sec.sectorName)}:</strong>
                  ${sec.items.map((it) => `${escapeHtml(it.foodName)} &mdash; ${escapeHtml(it.amountText)}`).join('; ')}.
                </div>
              `,
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      </div>

      <div style="border-top: 0.5pt solid #cbd5e1; padding-top: 3px; font-size: 6.4pt; color: #64748b; display: flex; justify-content: space-between; white-space: nowrap;">
        <span>Meu Nutricionista IA &bull; Orientação Nutricional Personalizada</span>
        <span>Folha 1 de 2</span>
      </div>
    </div>
  `;

  const page2Html = `
    <div class="print-page-sheet print-page-break-before" style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; color: #0f172a; font-size: 6.8pt; line-height: 1.2;">
      <div>
        <div style="border-bottom: 1.5pt solid #059669; padding-bottom: 4px; margin-bottom: 7px; display: flex; justify-content: space-between; align-items: flex-end; gap: 8px;">
          <div style="font-size: 10.5pt; font-weight: 800; color: #064e3b;">TABELA DE SUBSTITUIÇÕES EQUIVALENTES POR GRUPO ALIMENTAR (A &ndash; I)</div>
          <div style="font-size: 7pt; color: #475569; white-space: nowrap;">Troque 1 porção por outra dentro do mesmo grupo</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; width: 100%;">
          ${SUBSTITUTION_GROUPS.map((grp) => {
            const allowed = grp.items.filter((it) => isFoodAllowedByRestrictions(it, state.restrictions));
            const pool = allowed.length > 0 ? allowed : grp.items;
            return `
              <div style="border: 0.6pt solid #475569; border-radius: 2px; overflow: hidden; min-width: 0; break-inside: avoid; page-break-inside: avoid;">
                <div style="background: #f1f5f9; font-weight: 800; font-size: 6.7pt; color: #0f172a; padding: 2.8px 5.5px; border-bottom: 0.5pt solid #94a3b8;">
                  ${escapeHtml(grp.title)}
                </div>
                <div style="padding: 3px 5.5px; font-size: 5.8pt; line-height: 1.26;">
                  ${pool
                    .map(
                      (it) => `
                    <div style="display: flex; align-items: baseline; gap: 3px; margin-bottom: 1.1px; min-width: 0;">
                      <span style="font-weight: 700; color: #0f172a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(it.food)}</span>
                      <span style="flex: 1; border-bottom: 0.5pt dotted #cbd5e1; min-width: 6px;"></span>
                      <span style="color: #334155; white-space: nowrap; flex-shrink: 0;">${escapeHtml(it.measure)} (${it.kcal} kcal)</span>
                    </div>
                  `,
                    )
                    .join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div style="border-top: 0.5pt solid #cbd5e1; padding-top: 3px; font-size: 6.4pt; color: #64748b; display: flex; justify-content: space-between; white-space: nowrap;">
        <span>Utilize esta tabela para variar o cardápio mantendo calorias e macronutrientes equilibrados.</span>
        <span>Folha 2 de 2</span>
      </div>
    </div>
  `;

  return page1Html + page2Html;
}

export function buildStandalonePrintDocument(state: AppState, ev: EvaluationResult): string {
  const pagesContent = buildPrintTwoPageHtml(state, ev);
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Impressão A4 — Meu Nutricionista IA (${ev.finalMetaKcal} CAL)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 7mm 9mm 7mm 9mm;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      color: #0f172a;
      font-family: 'Plus Jakarta Sans', Arial, sans-serif;
    }
    .screen-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: #0f172a;
      color: #ffffff;
      padding: 10px 18px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    .screen-toolbar-actions { display: flex; gap: 8px; }
    .btn-print {
      background: #059669;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 8px 16px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    .btn-print:hover { background: #047857; }
    .btn-close {
      background: #334155;
      color: #f8fafc;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
    }
    .sheet-wrapper {
      max-width: 210mm;
      margin: 14px auto;
      background: #ffffff;
      padding: 7mm 8mm;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.15);
    }
    .print-page-sheet {
      min-height: 279mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
    }
    .print-table { width: 100%; table-layout: fixed; border-collapse: collapse; }
    .print-table th, .print-table td {
      border: 0.5pt solid #475569;
      text-align: left;
      vertical-align: top;
    }
    .print-table th {
      background-color: #f1f5f9;
      font-weight: 700;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-page-break-before {
      margin-top: 14mm;
      padding-top: 6mm;
      border-top: 1px dashed #94a3b8;
    }
    @media print {
      html, body { background: #ffffff !important; }
      .screen-toolbar { display: none !important; }
      .sheet-wrapper {
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
      }
      .print-page-sheet {
        min-height: 281mm;
        max-height: 283mm;
        overflow: hidden;
      }
      .print-page-break-before {
        margin-top: 0 !important;
        padding-top: 0 !important;
        border-top: none !important;
        break-before: page !important;
        page-break-before: always !important;
      }
    }
  </style>
</head>
<body>
  <div class="screen-toolbar">
    <div style="font-size: 13px;">
      <strong>Visualização de Impressão A4 (2 Folhas)</strong> &mdash; Plano de ${ev.finalMetaKcal} CAL
    </div>
    <div class="screen-toolbar-actions">
      <button type="button" class="btn-print" onclick="window.print()">Imprimir Agora</button>
      <button type="button" class="btn-close" onclick="window.close()">Fechar</button>
    </div>
  </div>
  <div class="sheet-wrapper">${pagesContent}</div>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () {
        try { window.focus(); window.print(); } catch (e) {}
      }, 350);
    });
  </script>
</body>
</html>`;
}

function pdfDrawDottedLeader(doc: jsPDF, x1: number, x2: number, y: number): void {
  if (x2 <= x1 + 2) return;
  doc.setDrawColor(195, 205, 215);
  doc.setLineWidth(0.2);
  if (typeof doc.setLineDashPattern === 'function') {
    doc.setLineDashPattern([0.5, 0.9], 0);
  }
  doc.line(x1, y, x2, y);
  if (typeof doc.setLineDashPattern === 'function') {
    doc.setLineDashPattern([], 0);
  }
}

export async function generateClinicalPDF(state: AppState, ev: EvaluationResult): Promise<boolean> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const includeMetabolic = state.includeMetabolicInPdf !== false;
  const includeShopping = state.includeShoppingInPdf !== false;
  const mealCount = ev.dietPlan.meals.length;
  const totalFoodLines = ev.dietPlan.meals.reduce((s, m) => s + m.items.length, 0);
  const isCompact = mealCount >= 6 || totalFoodLines >= 22 || includeShopping;

  const tot = ev.dietPlan.totals;
  const mt = ev.macroTargets;

  const marginX = 11;
  const contentW = 188;
  const rightX = marginX + contentW;

  doc.setTextColor(6, 78, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.2);
  doc.text('MEU NUTRICIONISTA IA — PLANO ALIMENTAR PERSONALIZADO', marginX, 11);

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  const subtitleText = [
    state.patientName ? `Paciente: ${state.patientName}` : null,
    `Perfil: ${ev.sexLabel}, ${ev.age} anos, ${formatPtBR(ev.weight, 1)} kg, ${formatPtBR(ev.height, 0)} cm`,
    `Objetivo: ${ev.goalConfig.label}`,
    !includeMetabolic ? `Água: ${formatPtBR(ev.waterLiters, 2)} L/dia` : null,
  ]
    .filter(Boolean)
    .join(' • ');
  doc.text(subtitleText, marginX, 15.5);

  const metaBadgeText = `META: ${ev.finalMetaKcal} CAL`;
  const metaMacrosText = `${mt.proteinG}g P (${mt.proteinPct}%) • ${mt.carbsG}g C (${mt.carbsPct}%) • ${mt.fatG}g G (${mt.fatPct}%) • ${mt.fiberG}g Fib`;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  const metaW = doc.getTextWidth(metaBadgeText);
  doc.setFontSize(6.2);
  const macrosW = doc.getTextWidth(metaMacrosText);
  const badgeW = Math.max(40, Math.max(metaW, macrosW) + 8);
  const badgeX = rightX - badgeW;
  const badgeCenterX = badgeX + badgeW / 2;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.3);
  doc.roundedRect(badgeX, 6.2, badgeW, 10.2, 1.3, 1.3, 'FD');
  doc.setTextColor(4, 120, 87);
  doc.setFontSize(8.8);
  doc.text(metaBadgeText, badgeCenterX, 10.6, { align: 'center' });
  doc.setTextColor(6, 95, 70);
  doc.setFontSize(6.2);
  doc.text(metaMacrosText, badgeCenterX, 14.7, { align: 'center' });

  doc.setDrawColor(5, 150, 105);
  doc.setLineWidth(0.55);
  doc.line(marginX, 18.2, rightX, 18.2);

  let curY = 21;

  if (includeMetabolic) {
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.setLineWidth(0.25);
    doc.roundedRect(marginX, curY, contentW, 11.5, 1.3, 1.3, 'FD');

    const cols = [
      { label: 'TMB (Harris-Benedict)', val: `${formatPtBR(ev.tmbRounded)} kcal/dia` },
      { label: 'Gasto Total (GET)', val: `${formatPtBR(ev.activeCategory.getRounded)} kcal (${ev.activeCategory.name})` },
      { label: 'Hidratação Média (35 ml/kg)', val: `${formatPtBR(ev.waterLiters, 2)} L/dia` },
      { label: 'IMC Atual (OMS)', val: `${formatPtBR(ev.bmiDetails.bmi, 1)} kg/m² (${ev.bmiDetails.shortBadge})` },
    ];

    cols.forEach((col, i) => {
      const cx = marginX + 2.8 + i * 46.8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.4);
      doc.setTextColor(71, 85, 105);
      doc.text(col.label, cx, curY + 4.2);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.0);
      doc.setTextColor(15, 23, 42);
      doc.text(col.val, cx, curY + 8.8);
    });

    curY += 14.5;
  }

  const lineH = isCompact ? 3.9 : 4.4;
  const mealRows: Array<Array<string | { content: string; colSpan?: number; styles?: Record<string, unknown> }>> =
    ev.dietPlan.meals.map((m) => [
      `${m.meal}${m.time ? `\n${m.time}` : ''}`,
      m.items.map(() => ' ').join('\n'),
      `${m.nutrients.kcal} kcal\n${formatPtBR(m.nutrients.p, 1)}g P • ${formatPtBR(m.nutrients.c, 1)}g C • ${formatPtBR(m.nutrients.f, 1)}g G\nFibras: ${formatPtBR(m.nutrients.fib, 1)}g`,
    ]);

  mealRows.push([
    {
      content: 'TOTAL REALIZADO NA DIETA',
      colSpan: 2,
      styles: {
        fontStyle: 'bold',
        fillColor: [248, 250, 252],
        fontSize: 7.2,
        textColor: [15, 23, 42],
        valign: 'middle',
      },
    },
    {
      content: `${formatPtBR(tot.kcal)} kcal\n${formatPtBR(tot.p, 1)}g P • ${formatPtBR(tot.c, 1)}g C • ${formatPtBR(tot.f, 1)}g G\nFibras: ${formatPtBR(tot.fib, 1)}g`,
      styles: {
        fontStyle: 'bold',
        halign: 'right',
        fillColor: [248, 250, 252],
        fontSize: 6.7,
        textColor: [15, 23, 42],
      },
    },
  ]);

  autoTable(doc, {
    startY: curY,
    margin: { left: marginX, right: marginX, bottom: 12 },
    tableWidth: contentW,
    head: [['Refeição', 'Alimentos e Quantidades', 'Aporte Nutricional']],
    body: mealRows as never,
    theme: 'grid',
    rowPageBreak: 'avoid',
    styles: {
      font: 'helvetica',
      fontSize: isCompact ? 6.8 : 7.3,
      cellPadding: isCompact ? 1.8 : 2.1,
      overflow: 'linebreak',
      textColor: [15, 23, 42],
      lineColor: [100, 116, 139],
      lineWidth: 0.25,
    },
    headStyles: {
      fillColor: [248, 250, 252],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 7.4,
    },
    columnStyles: {
      0: { cellWidth: 30, fontStyle: 'bold' },
      1: { cellWidth: 121 },
      2: { cellWidth: 37, halign: 'right' },
    },
    didParseCell(data) {
      if (data.section === 'body' && data.row.index < ev.dietPlan.meals.length && data.column.index === 1) {
        data.cell.text = [''];
        const m = ev.dietPlan.meals[data.row.index];
        data.cell.styles.minCellHeight = Math.max(10, m.items.length * lineH + 3.5);
      }
      if (data.section === 'body' && data.row.index < ev.dietPlan.meals.length && data.column.index === 2) {
        data.cell.styles.fontSize = 6.6;
      }
    },
    didDrawCell(data) {
      if (data.section === 'body' && data.row.index < ev.dietPlan.meals.length && data.column.index === 1) {
        const m = ev.dietPlan.meals[data.row.index];
        const padLeft = 2.4;
        const padRight = 2.4;
        const startX = data.cell.x + padLeft;
        const endX = data.cell.x + data.cell.width - padRight;
        let itemY = data.cell.y + 3.9;

        m.items.forEach((it) => {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(isCompact ? 6.8 : 7.2);
          doc.setTextColor(15, 23, 42);
          const foodLabel = `• ${it.foodName}`;
          doc.text(foodLabel, startX, itemY);
          const foodW = doc.getTextWidth(foodLabel);

          const pillText = `Grupo ${it.groupCode}`;
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(5.7);
          const pillW = doc.getTextWidth(pillText) + 2.8;
          const pillX = startX + foodW + 2.0;
          const pillY = itemY - 2.6;
          doc.setFillColor(236, 253, 245);
          doc.setDrawColor(167, 243, 208);
          doc.setLineWidth(0.18);
          doc.roundedRect(pillX, pillY, pillW, 3.3, 0.7, 0.7, 'FD');
          doc.setTextColor(6, 95, 70);
          doc.text(pillText, pillX + 1.4, itemY - 0.15);

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(isCompact ? 6.7 : 7.0);
          doc.setTextColor(30, 41, 59);
          const qtyW = doc.getTextWidth(it.qty);
          const qtyX = endX - qtyW;
          doc.text(it.qty, endX, itemY, { align: 'right' });

          pdfDrawDottedLeader(doc, pillX + pillW + 1.5, qtyX - 1.5, itemY - 0.6);

          itemY += lineH;
        });
      }
    },
  });

  const lastTableY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? curY + 40;
  curY = lastTableY + 4;

  if (includeShopping && curY < 270) {
    const sectors = buildWeeklyShoppingData(ev);
    const colW = 88;
    const leftCol: Array<{ title: string; body: string; full: string }> = [];
    const rightCol: Array<{ title: string; body: string; full: string }> = [];

    sectors.forEach((sec, idx) => {
      const itemsStr = sec.items.map((it) => `${it.foodName}: ${it.amountText}`).join('; ');
      const line = `${sec.sectorName}: ${itemsStr}.`;
      if (idx % 2 === 0) leftCol.push({ title: `${sec.sectorName}: `, body: `${itemsStr}.`, full: line });
      else rightCol.push({ title: `${sec.sectorName}: `, body: `${itemsStr}.`, full: line });
    });

    const shopFontSize = sectors.length >= 6 ? 6.1 : 6.5;
    const shopLineH = sectors.length >= 6 ? 2.75 : 3.0;
    doc.setFontSize(shopFontSize);

    const measureColHeight = (colItems: Array<{ full: string }>) => {
      let h = 0;
      colItems.forEach((entry) => {
        const lines = doc.splitTextToSize(entry.full, colW) as string[];
        h += lines.length * shopLineH + 1.4;
      });
      return h;
    };

    const boxHeaderH = 6.0;
    const boxBodyH = Math.max(measureColHeight(leftCol), measureColHeight(rightCol)) + 3.5;
    const totalBoxH = Math.min(282 - curY, boxHeaderH + boxBodyH);

    if (totalBoxH > 16) {
      doc.setDrawColor(51, 65, 85);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(0.25);
      doc.roundedRect(marginX, curY, contentW, totalBoxH, 1.0, 1.0, 'FD');

      doc.setFillColor(248, 250, 252);
      doc.rect(marginX + 0.15, curY + 0.15, contentW - 0.3, boxHeaderH - 0.2, 'F');
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.2);
      doc.line(marginX, curY + boxHeaderH, rightX, curY + boxHeaderH);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.9);
      doc.setTextColor(15, 23, 42);
      doc.text('LISTA DE COMPRAS SEMANAL (7 DIAS — PESO CRU / DE COMPRA CONVERTIDO)', marginX + 3, curY + 4.1);

      const drawSectorColumn = (colItems: Array<{ title: string; full: string }>, xPos: number) => {
        let yPos = curY + boxHeaderH + 3.6;
        colItems.forEach((entry) => {
          if (yPos > curY + totalBoxH - 2) return;
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(shopFontSize);
          const titleW = doc.getTextWidth(entry.title);
          const lines = doc.splitTextToSize(entry.full, colW) as string[];

          lines.forEach((ln, lIdx) => {
            if (yPos > curY + totalBoxH - 1.5) return;
            if (lIdx === 0 && ln.startsWith(entry.title)) {
              doc.setFont('helvetica', 'bold');
              doc.setTextColor(15, 23, 42);
              doc.text(entry.title, xPos, yPos);
              doc.setFont('helvetica', 'normal');
              doc.setTextColor(51, 65, 85);
              doc.text(ln.slice(entry.title.length), xPos + titleW, yPos);
            } else {
              doc.setFont('helvetica', 'normal');
              doc.setTextColor(51, 65, 85);
              doc.text(ln, xPos, yPos);
            }
            yPos += shopLineH;
          });
          yPos += 1.2;
        });
      };

      drawSectorColumn(leftCol, marginX + 3);
      drawSectorColumn(rightCol, marginX + 95);
    }
  }

  doc.setPage(1);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.2);
  doc.line(marginX, 286.5, rightX, 286.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.6);
  doc.setTextColor(100, 116, 139);
  doc.text('Meu Nutricionista IA • Orientação Nutricional Personalizada', marginX, 290.5);
  doc.text('Folha 1 de 2', rightX, 290.5, { align: 'right' });

  // FOLHA 2
  doc.addPage();
  doc.setTextColor(6, 78, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.4);
  doc.text('TABELA DE SUBSTITUIÇÕES EQUIVALENTES POR GRUPO ALIMENTAR (A – I)', marginX, 11.2);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  doc.text('Troque 1 porção por outra dentro do mesmo grupo', rightX, 11.2, { align: 'right' });

  doc.setDrawColor(5, 150, 105);
  doc.setLineWidth(0.55);
  doc.line(marginX, 13.8, rightX, 13.8);

  let page2Y = 17.5;
  const cardW = 92;
  const cardGapX = 4;
  const cardHeadH = 5.6;
  const itemRowH = 3.55;

  for (let i = 0; i < SUBSTITUTION_GROUPS.length; i += 2) {
    const leftGrp = SUBSTITUTION_GROUPS[i];
    const rightGrp = SUBSTITUTION_GROUPS[i + 1] || null;

    const getPool = (grp: (typeof SUBSTITUTION_GROUPS)[number] | null) => {
      if (!grp) return [];
      const allowed = grp.items.filter((it) => isFoodAllowedByRestrictions(it, state.restrictions));
      return allowed.length > 0 ? allowed : grp.items;
    };

    const leftPool = getPool(leftGrp);
    const rightPool = getPool(rightGrp);
    const maxRows = Math.max(leftPool.length, rightPool.length);
    const cardH = cardHeadH + maxRows * itemRowH + 2.2;

    const drawGroupCard = (
      grp: (typeof SUBSTITUTION_GROUPS)[number] | null,
      pool: typeof leftPool,
      xPos: number,
      yPos: number,
      height: number,
    ) => {
      if (!grp) return;
      doc.setDrawColor(71, 85, 105);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(0.25);
      doc.rect(xPos, yPos, cardW, height, 'FD');

      doc.setFillColor(241, 245, 249);
      doc.rect(xPos + 0.15, yPos + 0.15, cardW - 0.3, cardHeadH - 0.15, 'F');
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.2);
      doc.line(xPos, yPos + cardHeadH, xPos + cardW, yPos + cardHeadH);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.1);
      doc.setTextColor(15, 23, 42);
      doc.text(grp.title, xPos + 2.5, yPos + 3.9);

      let ry = yPos + cardHeadH + 3.4;
      pool.forEach((it) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.0);
        doc.setTextColor(15, 23, 42);
        const fText = it.food;
        doc.text(fText, xPos + 2.5, ry);
        const fW = doc.getTextWidth(fText);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(5.9);
        doc.setTextColor(51, 65, 85);
        const rightText = `${it.measure} (${it.kcal} kcal)`;
        const rW = doc.getTextWidth(rightText);
        doc.text(rightText, xPos + cardW - 2.5, ry, { align: 'right' });

        pdfDrawDottedLeader(doc, xPos + 2.5 + fW + 1.5, xPos + cardW - 2.5 - rW - 1.5, ry - 0.5);
        ry += itemRowH;
      });
    };

    drawGroupCard(leftGrp, leftPool, marginX, page2Y, cardH);
    if (rightGrp) {
      drawGroupCard(rightGrp, rightPool, marginX + cardW + cardGapX, page2Y, cardH);
    }

    page2Y += cardH + 3.2;
  }

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.2);
  doc.line(marginX, 286.5, rightX, 286.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.6);
  doc.setTextColor(100, 116, 139);
  doc.text('Utilize esta tabela para variar o cardápio mantendo calorias e macronutrientes equilibrados.', marginX, 290.5);
  doc.text('Folha 2 de 2', rightX, 290.5, { align: 'right' });

  const safeName = state.patientName
    ? `_${state.patientName.toLowerCase().replace(/[^a-z0-9]+/gi, '_')}`
    : '';
  const filename = `plano_alimentar_${ev.finalMetaKcal}cal${safeName}.pdf`;

  doc.save(filename);

  if (typeof window !== 'undefined' && window.self !== window.top) {
    try {
      const blobUrl = doc.output('bloburl');
      window.open(blobUrl, '_blank', 'noopener');
    } catch {
      // ignore iframe restriction
    }
  }

  return true;
}
