// HearthLedger charts — hand-drawn canvas charts, no libraries. One job: turn the
// household's numbers into readable pictures, at any screen size.

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = `${heightCss}px`;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w: widthCss, h: heightCss };
}

function font(size, weight = 600) {
  return `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
}

// Donut of spending by category. `slices` is [{name, value, color}].
export function drawDonut(canvas, slices, total) {
  const { ctx, w, h } = setupCanvas(canvas, 220);
  const cx = w / 2;
  const cy = h / 2;
  const rOuter = Math.min(w, h) / 2 - 8;
  const rInner = rOuter * 0.62;
  let start = -Math.PI / 2;
  for (const s of slices) {
    if (s.value <= 0) continue;
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter, start, start + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    start += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#143829';
  ctx.font = font(20, 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`$${Math.round(total).toLocaleString('en-US')}`, cx, cy - 10);
  ctx.fillStyle = '#7d8577';
  ctx.font = font(12, 600);
  ctx.fillText('spent', cx, cy + 12);
}

// Grouped bars: income vs spending per month. `months` is [{label, income, spent}].
export function drawMonthBars(canvas, months) {
  const { ctx, w, h } = setupCanvas(canvas, 240);
  const padL = 46;
  const padB = 26;
  const padT = 12;
  const plotW = w - padL - 8;
  const plotH = h - padT - padB;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent]), 1);
  const nice = Math.ceil(max / 1000) * 1000;
  ctx.font = font(11, 600);
  ctx.fillStyle = '#7d8577';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i += 1) {
    const y = padT + (plotH * i) / 4;
    const value = nice * (1 - i / 4);
    const label = value >= 1000
      ? `$${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`
      : `$${value}`;
    ctx.fillText(label, padL - 8, y);
    ctx.strokeStyle = '#e4dccb';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - 8, y);
    ctx.stroke();
  }
  const groupW = plotW / months.length;
  const barW = Math.min(26, (groupW - 24) / 2);
  months.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const incomeH = (m.income / nice) * plotH;
    const spentH = (m.spent / nice) * plotH;
    ctx.fillStyle = '#1d4d3b';
    ctx.fillRect(gx - barW - 3, padT + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#c65d3b';
    ctx.fillRect(gx + 3, padT + plotH - spentH, barW, spentH);
    ctx.fillStyle = '#4c5a48';
    ctx.font = font(12, 600);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.label, gx, padT + plotH + 8);
  });
}

// Horizontal bars for one list of values. `rows` is [{name, value, color}].
export function drawCategoryBars(canvas, rows, maxValue) {
  const rowH = 30;
  const { ctx, w, h } = setupCanvas(canvas, rows.length * rowH + 8);
  const max = maxValue || Math.max(...rows.map((r) => r.value), 1);
  const labelW = 118;
  const valueW = 64;
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    ctx.fillStyle = '#22301f';
    ctx.font = font(12, 600);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.name.length > 16 ? `${r.name.slice(0, 15)}…` : r.name, 0, y + 10);
    const barX = labelW;
    const barW = w - labelW - valueW;
    ctx.fillStyle = '#eee7d6';
    ctx.fillRect(barX, y, barW, 14);
    ctx.fillStyle = r.color;
    ctx.fillRect(barX, y, Math.max(2, (r.value / max) * barW), 14);
    ctx.fillStyle = '#4c5a48';
    ctx.font = font(12, 600);
    ctx.textAlign = 'right';
    ctx.fillText(`$${Math.round(r.value).toLocaleString('en-US')}`, w, y + 10);
  });
}
