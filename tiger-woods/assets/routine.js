// Reusable routine builder + stopwatch test.
//
// Butch Harmon's claim about Tiger: put a stopwatch on him on the first green
// and the last and he takes the same time doing the same things. This
// component lets the learner write a routine, rehearse it under a stopwatch,
// and see how steady their timing is: instant, automatic feedback.
//
// Usage:
//   <div id="rt"></div>
//   <script src="../assets/routine.js"></script>
//   <script>Routine.mount(document.getElementById('rt'), { key: 'tw-routine-1' })</script>
//
// The routine and the run times are saved in localStorage under `key`, so a
// later lesson can call Routine.load(key) to bring back what was built.
{
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const style = document.createElement('style');
  style.textContent = `
    .rt { display: grid; gap: 14px; margin: 1em 0 }
    .rt label { font: 600 17px var(--head); display: block; margin-bottom: 4px }
    .rt .hint { font-size: 14px; color: var(--soft); margin: 2px 0 0 }
    .rt-steps { display: grid; gap: 10px }
    .rt-steps .row { display: grid; grid-template-columns: 2.4em minmax(0, 1fr); gap: 10px; align-items: center }
    .rt-steps .row span { font: 800 26px/1 var(--head); color: var(--tag); text-align: center }
    .rt-run { border: 2px solid var(--ink); border-radius: 4px; padding: 18px 20px; background: var(--panel) }
    .rt-clock { font: 500 44px/1 var(--mono); margin: 4px 0 12px }
    .rt-cue { font: 600 22px var(--head); min-height: 1.4em; margin: 0 0 12px }
    .rt-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center }
    .rt-times { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 0; padding: 0; list-style: none }
    .rt-times li { font: 500 14px var(--mono); border: 1px solid var(--rule); border-radius: 3px; padding: 4px 8px; background: var(--bg) }
    .rt-verdict { margin: 12px 0 0; font-size: 16px }
    .rt-verdict b { font-family: var(--head); font-size: 19px }
    .rt-meter { height: 10px; border-radius: 5px; background: var(--rule); overflow: hidden; margin-top: 8px; max-width: 360px }
    .rt-meter i { display: block; height: 100%; background: var(--green) }
  `;
  document.head.appendChild(style);

  const load = key => { try { return JSON.parse(localStorage.getItem(key)) || null } catch { return null } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)) } catch {} };

  const mount = (el, opts = {}) => {
    const key = opts.key || 'routine';
    const placeholders = opts.placeholders || [
      'Picture it: see the result you want, in detail',
      'Prepare: one physical cue, e.g. a slow breath out',
      'Commit: a trigger word, then go without re-checking',
    ];
    const st = Object.assign({ moment: '', steps: ['', '', ''], times: [] }, load(key) || {});

    el.innerHTML = `
      <div class="rt">
        <div>
          <label for="${key}-m">My pressure moment</label>
          <input type="text" id="${key}-m" placeholder="e.g. the first minute of a presentation" value="${esc(st.moment)}">
        </div>
        <div>
          <label>My three steps</label>
          <div class="rt-steps">${[0, 1, 2].map(i => `
            <div class="row"><span>${i + 1}</span>
              <input type="text" data-s="${i}" aria-label="Step ${i + 1}" placeholder="${esc(placeholders[i])}" value="${esc(st.steps[i] || '')}"></div>`).join('')}
          </div>
          <p class="hint">Saved in this browser as you type.</p>
        </div>
        <div class="rt-run" aria-live="polite">
          <label>Stopwatch test</label>
          <p class="hint">Press <b>Start</b> and do the routine for real, saying or doing each step. Press <b>Next</b> as you finish each step. Do it five times.</p>
          <div class="rt-clock">0.0 s</div>
          <p class="rt-cue"></p>
          <div class="rt-bar">
            <button type="button" class="primary" data-a="go">Start</button>
            <button type="button" data-a="reset">Clear times</button>
          </div>
          <ul class="rt-times"></ul>
          <div class="rt-verdict"></div>
        </div>
      </div>`;

    const $ = s => el.querySelector(s);
    const clock = $('.rt-clock'), cue = $('.rt-cue'), go = $('[data-a=go]');
    let t0 = 0, step = -1, raf = 0;

    const persist = () => save(key, st);
    $(`#${key}-m`).addEventListener('input', e => { st.moment = e.target.value; persist(); });
    el.querySelectorAll('[data-s]').forEach(inp => inp.addEventListener('input', e => { st.steps[+e.target.dataset.s] = e.target.value; persist(); }));

    const stepText = i => st.steps[i] || placeholders[i];
    const tick = () => { clock.textContent = ((performance.now() - t0) / 1000).toFixed(1) + ' s'; raf = requestAnimationFrame(tick); };

    const verdict = () => {
      const ts = st.times;
      $('.rt-times').innerHTML = ts.map((t, i) => `<li>#${i + 1} ${t.toFixed(1)} s</li>`).join('');
      const v = $('.rt-verdict');
      if (ts.length < 3) { v.innerHTML = ts.length ? `<span class="small">${3 - ts.length} more run${ts.length === 2 ? '' : 's'} before you get a verdict.</span>` : ''; return; }
      const recent = ts.slice(-5);
      const mean = recent.reduce((a, b) => a + b, 0) / recent.length;
      const spread = Math.max(...recent) - Math.min(...recent);
      const pct = mean ? spread / mean * 100 : 0;
      const steady = Math.max(0, Math.min(100, 100 - pct * 2));
      const msg = pct <= 10
        ? `<b>Steady.</b> Your last ${recent.length} runs vary by ${spread.toFixed(1)} s, about ${pct.toFixed(0)}% of your ${mean.toFixed(1)} s average. That's the sameness Harmon timed in Tiger.`
        : pct <= 25
        ? `<b>Getting there.</b> Your last ${recent.length} runs vary by ${spread.toFixed(1)} s, about ${pct.toFixed(0)}% of your ${mean.toFixed(1)} s average. Find the step that stretches or shrinks, and fix how you do it.`
        : `<b>Still wobbly.</b> Your last ${recent.length} runs vary by ${spread.toFixed(1)} s, about ${pct.toFixed(0)}% of your ${mean.toFixed(1)} s average. Simplify one step so it takes the same effort every time.`;
      v.innerHTML = msg + `<div class="rt-meter" role="img" aria-label="Steadiness ${steady.toFixed(0)} out of 100"><i style="width:${steady}%"></i></div>` +
        `<p class="small" style="margin-top:6px">Course target, not a research number: within 10% of your average.</p>`;
    };

    go.addEventListener('click', () => {
      if (step === -1) {
        step = 0; t0 = performance.now(); tick();
        cue.textContent = '1 · ' + stepText(0); go.textContent = 'Next';
      } else if (step < 2) {
        step++; cue.textContent = `${step + 1} · ` + stepText(step);
        if (step === 2) go.textContent = 'Done';
      } else {
        cancelAnimationFrame(raf);
        const t = (performance.now() - t0) / 1000;
        clock.textContent = t.toFixed(1) + ' s';
        st.times.push(t); persist();
        step = -1; cue.textContent = ''; go.textContent = 'Start';
        verdict();
      }
    });
    $('[data-a=reset]').addEventListener('click', () => { st.times = []; persist(); verdict(); clock.textContent = '0.0 s'; });
    verdict();
  };

  window.Routine = { mount, load };
}
