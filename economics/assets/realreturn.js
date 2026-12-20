// Real-return calculator: does an investment beat inflation?
//
// RealReturn.mount(el, { amount: 100000, nominal: 6.5, inflation: 6.1, years: 1 })
//   Shows the rupee amount you end with, what it is worth in today's rupees,
//   and the real return per year, both the quick estimate (nominal − inflation)
//   and the exact figure ((1 + nominal) ÷ (1 + inflation) − 1).
//   Rupees are grouped the Indian way (1,00,000), via the en-IN locale.
{
  const style = document.createElement('style');
  style.textContent = `
    .rr { border: 2px solid var(--ink); border-radius: 4px; padding: 16px 18px; margin: 1em 0 }
    .rr-in { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px }
    .rr-in label { display: grid; gap: 4px; align-content: end; font: 600 15px var(--head) }
    .rr-in input { font: 500 17px var(--num); min-height: 44px; padding: 0 10px; width: 100%;
      border: 2px solid var(--rule); border-radius: 4px; background: var(--bg); color: var(--ink) }
    .rr-out { margin-top: 16px; display: grid; gap: 6px }
    .rr-row { display: flex; justify-content: space-between; gap: 12px; border-bottom: 1px solid var(--rule); padding: 6px 0; font-size: 16px }
    .rr-row b { font: 500 17px var(--num); white-space: nowrap }
    .rr-verdict { font: 700 20px/1.3 var(--head); margin-top: 8px }
    .rr-bars { display: grid; gap: 6px; margin-top: 10px }
    .rr-bar { display: grid; grid-template-columns: 8.5em 1fr; gap: 8px; align-items: center; font-size: 14px; color: var(--soft) }
    .rr-bar i { display: block; height: 14px; border-radius: 2px; background: var(--soft) }
    .rr-bar.nom i { background: var(--ink) }
    .rr-bar.real i { background: var(--tag) }
    .rr-bar.real.neg i { background: var(--bad) }
  `;
  document.head.appendChild(style);

  const rs = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const pc = n => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(2) + '%';

  const RealReturn = {
    mount(el, d = {}) {
      const v = { amount: 100000, nominal: 6.5, inflation: 6.1, years: 1, ...d };
      const id = el.id || 'rr';
      const field = (k, label, step) =>
        `<label for="${id}-${k}">${label}<input type="number" inputmode="decimal" id="${id}-${k}" data-k="${k}" value="${v[k]}" step="${step}"></label>`;
      el.innerHTML = `<div class="rr">
        <div class="rr-in">
          ${field('amount', 'You invest (₹)', 1000)}
          ${field('nominal', 'Return per year (%)', 0.1)}
          ${field('inflation', 'Inflation per year (%)', 0.1)}
          ${field('years', 'Years', 1)}
        </div>
        <div class="rr-out" aria-live="polite"></div>
      </div>`;
      const out = el.querySelector('.rr-out');
      const draw = () => {
        el.querySelectorAll('input').forEach(i => v[i.dataset.k] = parseFloat(i.value) || 0);
        const n = v.nominal / 100, f = v.inflation / 100, y = Math.max(0, v.years);
        const end = v.amount * (1 + n) ** y;
        const today = end / (1 + f) ** y;
        const exact = ((1 + n) / (1 + f) - 1) * 100;
        const quick = v.nominal - v.inflation;
        const grew = today >= v.amount;
        const max = Math.max(end, v.amount, 1);
        out.innerHTML = `
          <div class="rr-row"><span>Rupees you'll have after ${y} year${y === 1 ? '' : 's'}</span><b>${rs(end)}</b></div>
          <div class="rr-row"><span>…worth this much in today's rupees</span><b class="${grew ? 'gain' : 'loss'}">${rs(today)}</b></div>
          <div class="rr-row"><span>Real return per year, quick estimate</span><b>${pc(quick)}</b></div>
          <div class="rr-row"><span>Real return per year, exact</span><b class="${exact >= 0 ? 'gain' : 'loss'}">${pc(exact)}</b></div>
          <div class="rr-bars" aria-hidden="true">
            <div class="rr-bar"><span>You put in</span><i style="width:${v.amount / max * 100}%"></i></div>
            <div class="rr-bar nom"><span>Rupees at end</span><i style="width:${end / max * 100}%"></i></div>
            <div class="rr-bar real ${grew ? '' : 'neg'}"><span>Buying power</span><i style="width:${today / max * 100}%"></i></div>
          </div>
          <p class="rr-verdict ${grew ? 'gain' : 'loss'}">${grew
            ? `You can buy ${rs(today - v.amount)} more in today's prices. Your money beat inflation.`
            : `You can buy ${rs(v.amount - today)} less in today's prices. Inflation won.`}</p>`;
      };
      el.addEventListener('input', draw);
      draw();
    }
  };
  window.RealReturn = RealReturn;
}
