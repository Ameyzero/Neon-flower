// Reusable personal score sheet: log a loss, tag its leak, see the tally.
// ScoreSheet.mount(el) — entries stay in this browser (localStorage) only.
{
  const KEY = 'winning-scoresheet-v1';
  const LEAKS = ['Missed pattern', 'Wrong aim', 'Late start', 'Early stop'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let saved = true;
  const load = () => {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
    catch { return []; }
  };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); saved = true; } catch { saved = false; } };

  const verdict = (log, n) => {
    if (log.length < 3) return `${log.length} of 3 logged. Add ${3 - log.length} more to finish the lesson.`;
    const max = Math.max(...n), top = LEAKS.filter((_, i) => n[i] === max);
    const lead = top.length === 1 ? `First hint: <b>${top[0]}</b> comes up most.` : `No single leak leads yet (tied: ${top.join(', ')}).`;
    return log.length < 10
      ? `${lead} With ${log.length} entries this is a guess, so keep logging until you have about 10.`
      : `${lead} You have ${log.length} entries, enough to choose what to work on next.`;
  };

  window.ScoreSheet = {
    mount(el) {
      let log = load();
      el.innerHTML = `<div class="sheet">
        <form class="ss-form">
          <div><label for="ss-what">What didn't work out?</label><input type="text" id="ss-what" required maxlength="160" autocomplete="off"></div>
          <div><label for="ss-when">Where did it turn? The moment it started going wrong.</label><input type="text" id="ss-when" required maxlength="160" autocomplete="off"></div>
          <fieldset><legend>Main leak</legend><div class="ss-leaks">${LEAKS.map((l, i) => `<label><input type="radio" name="ss-leak" value="${i}" required>${l}</label>`).join('')}</div></fieldset>
          <div><button class="primary">Add to my sheet</button></div>
        </form>
        <div class="ss-out"></div></div>`;
      const out = el.querySelector('.ss-out');
      const draw = () => {
        const n = LEAKS.map((_, i) => log.filter(x => x.leak === i).length), max = Math.max(1, ...n);
        out.innerHTML = `<div class="ss-bars">${LEAKS.map((l, i) => `<div class="ss-bar"><span>${l}</span><span><i style="width:${100 * n[i] / max}%"></i></span><span>${n[i]}</span></div>`).join('')}</div>
          <p aria-live="polite">${verdict(log, n)}</p>
          <ol class="ss-log">${log.map((x, i) => `<li><b>${esc(x.what)}</b>: ${esc(x.when)} <span class="hit">${LEAKS[x.leak]}</span><button type="button" data-del="${i}" aria-label="Remove entry ${i + 1}">Remove</button></li>`).join('')}</ol>
          ${log.length ? '<div class="ss-row"><button type="button" data-copy>Copy my sheet</button><span class="ss-msg small" aria-live="polite"></span></div>' : ''}
          ${saved ? '' : '<p class="small">This browser is blocking storage, so copy your sheet before you close the page.</p>'}`;
      };
      el.querySelector('form').addEventListener('submit', e => {
        e.preventDefault();
        const f = e.target, what = f.querySelector('#ss-what').value.trim(), when = f.querySelector('#ss-when').value.trim();
        if (!what || !when) return;
        log.push({ what, when, leak: +f.querySelector('[name=ss-leak]:checked').value });
        save(log); f.reset(); draw(); f.querySelector('#ss-what').focus();
      });
      out.addEventListener('click', async e => {
        if (e.target.dataset.del !== undefined) { log.splice(+e.target.dataset.del, 1); save(log); draw(); }
        if (e.target.dataset.copy !== undefined) {
          const text = log.map((x, i) => `${i + 1}. ${x.what} | turned: ${x.when} | leak: ${LEAKS[x.leak]}`).join('\n');
          const msg = out.querySelector('.ss-msg');
          try { await navigator.clipboard.writeText(text); msg.textContent = 'Copied.'; }
          catch { msg.textContent = 'Copying is blocked here. Select the list above instead.'; }
        }
      });
      draw();
    }
  };
}
