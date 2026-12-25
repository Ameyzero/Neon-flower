// Reusable practice components, companions to quiz.js.
//
// Flash.mount(el, { a: "TAIDFM...", b: "FBI CIA ...", seconds: 4 })
//   A two-round memory demo: the same letters scrambled, then grouped.
//
// CaseRead.mount(el, { report, steps: [{ name, ask, answer }] })
//   The learner writes an answer for each template step, then compares it with
//   a model answer. Comparing is done by the learner, not scored.
{
  const style = document.createElement('style');
  style.textContent = `
    .fl { border: 2px solid var(--rule); border-radius: 4px; padding: 16px 18px; margin: 1em 0 }
    .fl-screen { min-height: 64px; display: grid; place-items: center; text-align: center; font: 700 clamp(24px, 6vw, 36px)/1.2 var(--head); letter-spacing: .08em; background: var(--panel); margin-bottom: 12px; padding: 8px }
    .fl-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center }
    .fl-row input { flex: 1 1 200px; width: auto; text-transform: uppercase }
    .fl-out { margin: 12px 0 0 }
    .cs-step { margin: 0 0 16px }
    .cs-step label { display: block; margin-bottom: 6px }
    .cs-step label b { font: 700 22px var(--head); margin-right: 6px }
    .cs-step textarea { width: 100%; min-height: 64px; padding: 10px; font: 16px/1.5 var(--body); border: 2px solid var(--rule); border-radius: 4px; background: var(--bg); color: var(--ink); resize: vertical }
    .cs-step textarea:focus-visible { outline: 3px solid var(--tag); outline-offset: 2px }
    .cs-ans { margin: 8px 0 0; padding: 10px 14px; background: var(--panel); border-left: 6px solid var(--tag) }
  `;
  document.head.appendChild(style);

  const Flash = {
    mount(el, { a, b, seconds = 4 }) {
      const rounds = [a, b], scores = [];
      const letters = s => s.toUpperCase().replace(/[^A-Z]/g, '');
      let r = 0;
      el.innerHTML = `<div class="fl"><div class="fl-screen">Round 1 of 2</div>
        <form class="fl-row"><button type="button" class="primary">Show the letters</button>
        <input type="text" id="flash-in" aria-label="Letters you remember, in order" placeholder="Type them in order" autocomplete="off" spellcheck="false" hidden>
        <button type="submit" hidden>Check</button></form><p class="fl-out" aria-live="polite"></p></div>`;
      const screen = el.querySelector('.fl-screen'), [show, check] = el.querySelectorAll('button');
      const inp = el.querySelector('input'), out = el.querySelector('.fl-out');
      show.addEventListener('click', () => {
        if (r > 1) { r = 0; scores.length = 0; }
        out.textContent = ''; show.hidden = true; screen.textContent = rounds[r];
        setTimeout(() => {
          screen.textContent = 'What did you see?';
          inp.value = ''; inp.hidden = check.hidden = false; inp.focus({ preventScroll: true });
        }, seconds * 1000);
      });
      el.querySelector('form').addEventListener('submit', e => {
        e.preventDefault();
        if (inp.hidden) return;
        const want = letters(rounds[r]), got = letters(inp.value);
        scores.push([...want].filter((c, i) => got[i] === c).length);
        screen.textContent = rounds[r]; inp.hidden = check.hidden = true; show.hidden = false; r++;
        if (r === 1) {
          out.textContent = `${scores[0]} of ${want.length} in the right place.`;
          show.textContent = 'Show round 2';
        } else {
          out.textContent = `Round 1: ${scores[0]}. Round 2: ${scores[1]}. Both rounds used the same ${want.length} letters.`;
          show.textContent = 'Try both again';
        }
      });
    }
  };

  const CaseRead = {
    mount(el, { report, steps }) {
      el.innerHTML = `<p class="report">${report}</p><form>` + steps.map((s, i) => `
        <div class="cs-step"><label for="cs-${i}"><b>${s.name}</b>${s.ask}</label>
          <textarea id="cs-${i}"></textarea><div class="cs-ans" hidden>${s.answer}</div></div>`).join('') +
        `<button type="submit" class="primary">Compare with a model answer</button></form>`;
      el.querySelector('form').addEventListener('submit', e => {
        e.preventDefault();
        el.querySelectorAll('.cs-ans').forEach(x => x.hidden = false);
      });
    }
  };

  window.Flash = Flash;
  window.CaseRead = CaseRead;
}
