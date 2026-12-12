export function formatPtBR(num: number, decimals = 0): string {
  const val = Number(num);
  if (Number.isNaN(val)) return '0';
  return val.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatQuarterFraction(portions: number): string {
  const p = Math.round((Number(portions) || 1) * 4) / 4;
  if (p === 0.25) return '1/4';
  if (p === 0.5) return '1/2';
  if (p === 0.75) return '3/4';
  const whole = Math.floor(p);
  const frac = p - whole;
  if (frac === 0) return String(whole);
  if (frac === 0.25) return `${whole} 1/4`;
  if (frac === 0.5) return `${whole},5`;
  if (frac === 0.75) return `${whole} 3/4`;
  return String(p).replace('.', ',');
}

export function scaleMeasureText(measureStr: string, multiplier: number): string {
  if (!measureStr) return '';
  const mult = Number(multiplier) || 1;
  if (Math.abs(mult - 1) < 0.01) return measureStr;

  let scaled = measureStr.replace(/\((\d+(?:[.,]\d+)?)\s*(g|ml)\)/gi, (_, numStr: string, unit: string) => {
    const baseVal = parseFloat(numStr.replace(',', '.'));
    const newVal = Math.max(5, Math.round((baseVal * mult) / 5) * 5);
    return `(${newVal}${unit.toLowerCase()})`;
  });

  scaled = scaled.replace(/^(\d+(?:[.,]\d+)?|1\/2)\s+/, (_, qtyToken: string) => {
    const baseQty = qtyToken === '1/2' ? 0.5 : parseFloat(qtyToken.replace(',', '.'));
    const newQty = Math.max(0.25, Math.round(baseQty * mult * 4) / 4);
    return `${formatQuarterFraction(newQty)} `;
  });

  return scaled;
}

export function normalizeSearchStr(str: string): string {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function formatMassOrVolume(amount: number, isLiquid = false): string {
  if (isLiquid) {
    const ml = Math.max(5, Math.round(amount / 5) * 5);
    return ml >= 1000 ? `${formatPtBR(ml / 1000, 2)} L` : `${formatPtBR(ml)} ml`;
  }
  const g = Math.max(5, Math.round(amount / 5) * 5);
  return g >= 1000 ? `${formatPtBR(g / 1000, 2)} kg` : `${formatPtBR(g)} g`;
}
