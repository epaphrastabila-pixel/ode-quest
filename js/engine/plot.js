// Canvas plotting: curves, slope fields, points, guide lines.

function niceStep(range, target = 6) {
  const raw = range / target, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag;
}

export function plot(canvas, spec) {
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth || 320, H = canvas.clientHeight || 220;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { xmin, xmax, ymin, ymax } = spec;
  const L = 38, R = 10, T = 10, B = 26;
  const X = (x) => L + ((x - xmin) / (xmax - xmin)) * (W - L - R);
  const Y = (y) => H - B - ((y - ymin) / (ymax - ymin)) * (H - T - B);
  // colours in content were picked for a dark canvas; deepen the pale ones so they read on white
  const TONE = { '#5eead4': '#0d9488', '#fbbf24': '#d97706', '#34d399': '#059669', '#f87171': '#dc2626', '#94a3b8': '#64748b', '#fde68a': '#b45309', '#a78bfa': '#7c3aed', '#f472b6': '#db2777', '#818cf8': '#4f46e5', '#fb923c': '#ea580c', '#eab308': '#b7791f', '#84cc16': '#4d7c0f', '#7c9cff': '#5b4ee8', '#22c55e': '#15803d' };
  const tone = (c) => TONE[c] || c;
  const css = getComputedStyle(document.documentElement);
  const grid = css.getPropertyValue('--plot-grid').trim() || '#2a3350';
  const axis = css.getPropertyValue('--plot-axis').trim() || '#8b95b5';
  const text = css.getPropertyValue('--muted').trim() || '#9aa3c0';

  g.clearRect(0, 0, W, H);
  g.font = '11px system-ui, sans-serif';
  // grid + ticks
  const sx = niceStep(xmax - xmin), sy = niceStep(ymax - ymin);
  g.strokeStyle = grid; g.lineWidth = 1; g.fillStyle = text;
  g.textAlign = 'center';
  for (let x = Math.ceil(xmin / sx) * sx; x <= xmax + 1e-9; x += sx) {
    g.beginPath(); g.moveTo(X(x), T); g.lineTo(X(x), H - B); g.stroke();
    g.fillText(fmt(x, spec.xfmt), X(x), H - B + 15);
  }
  g.textAlign = 'right';
  for (let y = Math.ceil(ymin / sy) * sy; y <= ymax + 1e-9; y += sy) {
    g.beginPath(); g.moveTo(L, Y(y)); g.lineTo(W - R, Y(y)); g.stroke();
    g.fillText(fmt(y), L - 5, Y(y) + 4);
  }
  // axes
  g.strokeStyle = axis; g.lineWidth = 1.4;
  const ax = xmin <= 0 && xmax >= 0 ? X(0) : L, ay = ymin <= 0 && ymax >= 0 ? Y(0) : H - B;
  g.beginPath(); g.moveTo(L, ay); g.lineTo(W - R, ay); g.moveTo(ax, T); g.lineTo(ax, H - B); g.stroke();
  if (spec.xlabel) { g.textAlign = 'right'; g.fillText(spec.xlabel, W - R, ay - 6); }
  if (spec.ylabel) { g.textAlign = 'left'; g.fillText(spec.ylabel, ax + 6, T + 10); }

  g.save(); g.beginPath(); g.rect(L, T, W - L - R, H - T - B); g.clip();
  // slope field
  if (spec.field) {
    g.strokeStyle = spec.fieldColor || 'rgba(140,160,220,.55)'; g.lineWidth = 1.2;
    const nx = 20, ny = 13, len = Math.min((W - L - R) / nx, (H - T - B) / ny) * 0.36;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const x = xmin + ((i + 0.5) / nx) * (xmax - xmin), y = ymin + ((j + 0.5) / ny) * (ymax - ymin);
      const s = spec.field(x, y); if (!Number.isFinite(s)) continue;
      // slope in screen space
      const dx = (W - L - R) / (xmax - xmin), dy = -s * (H - T - B) / (ymax - ymin);
      const n = Math.hypot(dx, dy), ux = (dx / n) * len, uy = (dy / n) * len;
      g.beginPath(); g.moveTo(X(x) - ux, Y(y) - uy); g.lineTo(X(x) + ux, Y(y) + uy); g.stroke();
    }
  }
  // guide lines
  for (const h of spec.hlines || []) {
    g.strokeStyle = tone(h.color) || axis; g.setLineDash([5, 4]); g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(L, Y(h.y)); g.lineTo(W - R, Y(h.y)); g.stroke(); g.setLineDash([]);
    if (h.label) { g.fillStyle = tone(h.color) || text; g.textAlign = 'left'; g.fillText(h.label, L + 4, Y(h.y) - 4); }
  }
  for (const v of spec.vlines || []) {
    g.strokeStyle = tone(v.color) || axis; g.setLineDash([5, 4]); g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(X(v.x), T); g.lineTo(X(v.x), H - B); g.stroke(); g.setLineDash([]);
  }
  // curves
  for (const c of spec.curves || []) {
    g.strokeStyle = tone(c.color || '#5eead4'); g.lineWidth = c.width || 2.4; g.setLineDash(c.dash || []);
    g.beginPath(); let pen = false;
    const N = 400;
    for (let k = 0; k <= N; k++) {
      const x = xmin + (k / N) * (xmax - xmin); const y = c.f(x);
      if (!Number.isFinite(y) || Math.abs(y) > 1e6) { pen = false; continue; }
      if (pen) g.lineTo(X(x), Y(y)); else { g.moveTo(X(x), Y(y)); pen = true; }
    }
    g.stroke(); g.setLineDash([]);
  }
  g.restore();
  // points
  for (const p of spec.points || []) {
    g.fillStyle = tone(p.color || '#fbbf24');
    g.beginPath(); g.arc(X(p.x), Y(p.y), p.r || 6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
    if (p.label) { g.fillStyle = tone(p.color || '#fbbf24'); g.textAlign = 'left'; g.font = 'bold 12px system-ui'; g.fillText(p.label, X(p.x) + 9, Y(p.y) - 8); g.font = '11px system-ui'; }
  }
}

function fmt(v, f) {
  if (f) return f(v);
  const r = Math.round(v * 1000) / 1000;
  return Math.abs(r) >= 1000 ? r.toExponential(0) : String(r);
}

export const piFmt = (v) => {
  const k = Math.round((v / Math.PI) * 4);
  if (Math.abs(v - (k * Math.PI) / 4) > 1e-6) return (Math.round(v * 100) / 100).toString();
  if (k === 0) return '0';
  const map = { 1: 'π/4', 2: 'π/2', 3: '3π/4', 4: 'π', '-4': '-π', '-2': '-π/2', 6: '3π/2', 8: '2π' };
  return map[k] || `${k / 4}π`;
};
