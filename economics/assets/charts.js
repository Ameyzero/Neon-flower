// Reusable chart components for the economics course. Both draw SVG at the
// container's width and redraw on resize. Colours come from course.css.
//
// Series.mount(el, { points: [{ t: 'YYYY-MM', v: number|null }], y: { min, max, step, fmt },
//                    notes: [{ t: 'YYYY-MM', text, dy, anchor }], label })
//   A monthly line chart of real data. null values leave a gap. Notes are
//   labelled dots on the line.
//
// Market.mount(el, { demand: { base, slope }, supply: { base, slope },
//                    controls: [{ id, label, side: 'supply'|'demand', min, max, step, value, per, fmt }],
//                    x: { min, max, label, unit }, y: { min, max, step, label }, onChange })
//   A linear supply-and-demand market with sliders that shift the curves.
//   Quantity demanded = demand.base - demand.slope * P + demand shifts
//   Quantity supplied = supply.base + supply.slope * P + supply shifts
//   A control moves its curve by value * per units of quantity at every price
//   (a negative per moves it left). Shows the original curves faintly, the new
//   equilibrium, and the shortage or surplus at the original price.
{
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = v => '$' + v.toFixed(2);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthName = t => { const [y, m] = t.split('-'); return `${MONTHS[+m - 1]} ${y}`; };

  const style = document.createElement('style');
  style.textContent = `
    .ch-axis { stroke: var(--ink); stroke-width: 1.5 }
    .ch-grid { stroke: var(--rule); stroke-width: 1 }
    .ch-tick { fill: var(--soft); font: 13px var(--body) }
    .ch-lab { fill: var(--ink); font: 600 14px var(--head) }
    .ch-line { fill: none; stroke: var(--sup); stroke-width: 3; stroke-linejoin: round }
    .ch-dot { fill: var(--sup); stroke: var(--bg); stroke-width: 2 }
    .ch-note { fill: var(--ink); font: 600 14px var(--head) }
    .ch-dem { fill: none; stroke: var(--dem); stroke-width: 3 }
    .ch-sup { fill: none; stroke: var(--sup); stroke-width: 3 }
    .ch-old { opacity: .25; stroke-dasharray: 6 5 }
    .ch-guide { stroke: var(--soft); stroke-width: 1; stroke-dasharray: 3 4 }
    .ch-eq { fill: var(--ink); stroke: var(--bg); stroke-width: 2 }
    .ch-gap { stroke: var(--bad); stroke-width: 6; stroke-linecap: round; opacity: .8 }
    .mk-ctrl { display: grid; gap: 4px 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin: 10px 0 }
    .mk-ctrl label { font: 600 15px var(--head); display: flex; justify-content: space-between; gap: 8px }
    .mk-ctrl output { font-weight: 700 }
    .mk-read { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin: 8px 0 0 }
    .mk-read div { border-top: 1px solid var(--ink); padding-top: 6px }
    .mk-read b { display: block; font: 700 28px/1.05 var(--head) }
    .mk-read span { font-size: 13.5px; color: var(--soft) }
  `;
  document.head.appendChild(style);

  const el = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  };

  function frame(host, ratio) {
    const svg = el('svg', { role: 'img' });
    host.appendChild(svg);
    const size = () => {
      const w = Math.max(300, host.clientWidth || 600);
      const h = Math.round(Math.min(Math.max(w * ratio, 260), 440));
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w); svg.setAttribute('height', h);
      svg.replaceChildren();
      return { svg, w, h };
    };
    return size;
  }

  const Series = {
    mount(host, o) {
      const size = frame(host, 0.55);
      const draw = () => {
        const { svg, w, h } = size();
        svg.setAttribute('aria-label', o.label || 'Line chart');
        const m = { l: 48, r: 16, t: 28, b: 34 };
        const n = o.points.length;
        const X = i => m.l + (i / (n - 1)) * (w - m.l - m.r);
        const Y = v => m.t + (1 - (v - o.y.min) / (o.y.max - o.y.min)) * (h - m.t - m.b);
        for (let v = o.y.min; v <= o.y.max + 1e-9; v += o.y.step) {
          svg.appendChild(el('line', { class: 'ch-grid', x1: m.l, x2: w - m.r, y1: Y(v), y2: Y(v) }));
          svg.appendChild(el('text', { class: 'ch-tick', x: m.l - 8, y: Y(v) + 4, 'text-anchor': 'end' }, o.y.fmt ? o.y.fmt(v) : v));
        }
        const skipOdd = w < 520;
        o.points.forEach((p, i) => {
          if (p.t.endsWith('-01')) {
            const yr = p.t.slice(0, 4);
            if (skipOdd && +yr % 2) return;
            svg.appendChild(el('line', { class: 'ch-axis', x1: X(i), x2: X(i), y1: h - m.b, y2: h - m.b + 5 }));
            svg.appendChild(el('text', { class: 'ch-tick', x: X(i), y: h - m.b + 20, 'text-anchor': 'middle' }, yr));
          }
        });
        svg.appendChild(el('line', { class: 'ch-axis', x1: m.l, x2: w - m.r, y1: h - m.b, y2: h - m.b }));
        let d = '', pen = false;
        o.points.forEach((p, i) => {
          if (p.v == null) { pen = false; return; }
          d += `${pen ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`; pen = true;
        });
        svg.appendChild(el('path', { class: 'ch-line', d }));
        (o.notes || []).forEach(nt => {
          const i = o.points.findIndex(p => p.t === nt.t);
          if (i < 0) return;
          const x = X(i), y = Y(o.points[i].v);
          svg.appendChild(el('circle', { class: 'ch-dot', cx: x, cy: y, r: 6 }));
          const anchor = nt.anchor || (x > w * 0.7 ? 'end' : x < w * 0.25 ? 'start' : 'middle');
          const t = el('text', { class: 'ch-note', x: x + (anchor === 'end' ? -10 : anchor === 'start' ? 10 : 0), y: y + (nt.dy ?? -14), 'text-anchor': anchor });
          nt.text.split('\n').forEach((line, k) => t.appendChild(el('tspan', { x: t.getAttribute('x'), dy: k ? 17 : 0 }, line)));
          svg.appendChild(t);
        });
      };
      const ro = new ResizeObserver(draw); ro.observe(host);
      draw();
    }
  };

  const Market = {
    mount(host, o) {
      const state = Object.fromEntries(o.controls.map(c => [c.id, c.value]));
      host.innerHTML = `<div class="mk-ctrl">${o.controls.map(c => `
          <div><label for="${esc(c.id)}">${esc(c.label)} <output id="${esc(c.id)}-out"></output></label>
          <input type="range" id="${esc(c.id)}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></div>`).join('')}</div>
        <figure class="chart"><div class="mk-plot"></div></figure>
        <div class="mk-read" aria-live="polite"></div>`;
      const plot = host.querySelector('.mk-plot'), read = host.querySelector('.mk-read');
      const size = frame(plot, 0.62);

      const shift = side => o.controls.filter(c => c.side === side).reduce((s, c) => s + state[c.id] * c.per, 0);
      const solve = (sd, ss) => {
        const p = (o.demand.base + sd - o.supply.base - ss) / (o.demand.slope + o.supply.slope);
        return { p, q: o.supply.base + ss + o.supply.slope * p };
      };
      const base = solve(0, 0);

      const draw = () => {
        const { svg, w, h } = size();
        svg.setAttribute('aria-label', 'Supply and demand graph: price on the vertical axis, quantity on the horizontal axis');
        const m = { l: 52, r: 24, t: 20, b: 44 };
        const X = q => m.l + (q - o.x.min) / (o.x.max - o.x.min) * (w - m.l - m.r);
        const Y = p => m.t + (1 - (p - o.y.min) / (o.y.max - o.y.min)) * (h - m.t - m.b);
        for (let v = o.y.min; v <= o.y.max + 1e-9; v += o.y.step) {
          svg.appendChild(el('line', { class: 'ch-grid', x1: m.l, x2: w - m.r, y1: Y(v), y2: Y(v) }));
          svg.appendChild(el('text', { class: 'ch-tick', x: m.l - 8, y: Y(v) + 4, 'text-anchor': 'end' }, '$' + v));
        }
        svg.appendChild(el('line', { class: 'ch-axis', x1: m.l, x2: m.l, y1: m.t, y2: h - m.b }));
        svg.appendChild(el('line', { class: 'ch-axis', x1: m.l, x2: w - m.r, y1: h - m.b, y2: h - m.b }));
        svg.appendChild(el('text', { class: 'ch-lab', x: w - m.r, y: h - 10, 'text-anchor': 'end' }, o.x.label));
        svg.appendChild(el('text', { class: 'ch-lab', x: m.l + 6, y: m.t + 4 }, o.y.label));

        const clip = el('clipPath', { id: host.id + '-clip' });
        clip.appendChild(el('rect', { x: m.l, y: m.t, width: w - m.l - m.r, height: h - m.t - m.b }));
        svg.appendChild(clip);
        const g = el('g', { 'clip-path': `url(#${host.id}-clip)` });
        svg.appendChild(g);

        const dLine = sd => { const p = q => (o.demand.base + sd - q) / o.demand.slope; return `M${X(o.x.min)},${Y(p(o.x.min))}L${X(o.x.max)},${Y(p(o.x.max))}`; };
        const sLine = ss => { const p = q => (q - o.supply.base - ss) / o.supply.slope; return `M${X(o.x.min)},${Y(p(o.x.min))}L${X(o.x.max)},${Y(p(o.x.max))}`; };
        const sd = shift('demand'), ss = shift('supply');
        const moved = sd !== 0 || ss !== 0;
        if (moved) {
          g.appendChild(el('path', { class: 'ch-dem ch-old', d: dLine(0) }));
          g.appendChild(el('path', { class: 'ch-sup ch-old', d: sLine(0) }));
        }
        g.appendChild(el('path', { class: 'ch-dem', d: dLine(sd) }));
        g.appendChild(el('path', { class: 'ch-sup', d: sLine(ss) }));

        // Curve labels at the right-hand ends
        const lab = (text, q, p, cls) => {
          const x = Math.min(X(q), w - m.r - 4), y = Math.max(Math.min(Y(p), h - m.b - 6), m.t + 14);
          svg.appendChild(el('text', { class: 'ch-lab', x, y, 'text-anchor': 'end', style: `fill:var(${cls})` }, text));
        };
        const qEdge = o.x.max - (o.x.max - o.x.min) * 0.04;
        lab('Demand', qEdge, (o.demand.base + sd - qEdge) / o.demand.slope - (o.y.max - o.y.min) * 0.04, '--dem');
        const pTop = o.y.max - (o.y.max - o.y.min) * 0.06;
        lab('Supply', Math.min(o.supply.base + ss + o.supply.slope * pTop - 2, qEdge), pTop, '--sup');

        const eq = solve(sd, ss);
        if (moved) {
          // Shortage or surplus at the original price
          const qd = o.demand.base + sd - o.demand.slope * base.p, qs = o.supply.base + ss + o.supply.slope * base.p;
          if (Math.abs(qd - qs) > 0.5) g.appendChild(el('line', { class: 'ch-gap', x1: X(qs), x2: X(qd), y1: Y(base.p), y2: Y(base.p) }));
          g.appendChild(el('circle', { class: 'ch-eq', cx: X(base.q), cy: Y(base.p), r: 5, opacity: .35 }));
        }
        g.appendChild(el('line', { class: 'ch-guide', x1: m.l, x2: X(eq.q), y1: Y(eq.p), y2: Y(eq.p) }));
        g.appendChild(el('line', { class: 'ch-guide', x1: X(eq.q), x2: X(eq.q), y1: Y(eq.p), y2: h - m.b }));
        g.appendChild(el('circle', { class: 'ch-eq', cx: X(eq.q), cy: Y(eq.p), r: 7 }));
        svg.appendChild(el('text', { class: 'ch-lab', x: X(eq.q) + 12, y: Y(eq.p) - 10 }, money(eq.p)));
      };

      const update = () => {
        o.controls.forEach(c => { host.querySelector(`#${c.id}-out`).textContent = c.fmt ? c.fmt(state[c.id]) : state[c.id]; });
        const sd = shift('demand'), ss = shift('supply'), eq = solve(sd, ss);
        const qd = o.demand.base + sd - o.demand.slope * base.p, qs = o.supply.base + ss + o.supply.slope * base.p;
        const gap = qd - qs;
        read.innerHTML = `
          <div><b>${money(eq.p)}</b><span>new equilibrium price (was ${money(base.p)})</span></div>
          <div><b>${eq.q.toFixed(0)}</b><span>${esc(o.x.unit || 'quantity')} (was ${base.q.toFixed(0)})</span></div>
          <div><b>${Math.abs(gap) < 0.5 ? 'None' : Math.abs(gap).toFixed(0)}</b><span>${gap > 0.5 ? 'shortage' : gap < -0.5 ? 'surplus' : 'gap'} if the price stayed at ${money(base.p)}</span></div>`;
        draw();
        o.onChange?.({ ...state, price: eq.p, quantity: eq.q, gap });
      };
      host.addEventListener('input', e => {
        if (e.target.type !== 'range') return;
        state[e.target.id] = +e.target.value;
        update();
      });
      const ro = new ResizeObserver(draw); ro.observe(plot);
      update();
      return {
        set(values) {
          for (const k in values) { state[k] = values[k]; const inp = host.querySelector('#' + k); if (inp) inp.value = values[k]; }
          update();
        }
      };
    }
  };

  window.Series = Series;
  window.Market = Market;
}
