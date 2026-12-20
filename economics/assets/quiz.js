// Reusable components for practice: a multiple-choice quiz with instant
// feedback, and a recall drill where the learner types answers from memory.
//
// Quiz.mount(el, [{ q, options: [...], answer: index, why }])
//   Authoring rules: give every option the same number of words (and close
//   to the same length), and move the correct answer around between questions.
//
// Recall.mount(el, [{ prompt, accept: ["answer", "synonym"] }])
//   Checks typed answers, ignoring case and extra spaces.
{
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const style = document.createElement('style');
  style.textContent = `
    .qz { display: grid; gap: 18px; margin: 1em 0 }
    .qz-card { border: 2px solid var(--rule); border-radius: 4px; padding: 16px 18px }
    .qz-card.done { border-color: var(--ink) }
    .qz-n { font: 700 15px var(--head); color: var(--soft) }
    .qz-q { margin: 2px 0 12px; font-size: 18px }
    .qz-opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px }
    .qz-opts button { font: 17px var(--body); text-align: left; padding: 10px 14px; height: auto; border-width: 2px }
    .qz-opts button.right { background: var(--ok); border-color: var(--ok); color: var(--bg) }
    .qz-opts button.wrong { background: var(--bad); border-color: var(--bad); color: var(--bg) }
    .qz-opts button:disabled { cursor: default; opacity: 1 }
    .qz-why { margin: 12px 0 0; font-size: 15px }
    .qz-why b { font-family: var(--head); font-size: 17px }
    .qz-score { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; font: 700 22px var(--head) }
    .rc { display: grid; gap: 10px; margin: 1em 0 }
    .rc-row { display: grid; grid-template-columns: minmax(0, 9em) minmax(0, 1fr) minmax(0, 9em); gap: 10px; align-items: center }
    .rc-row label { font: 700 20px var(--head) }
    .rc-row output { font-size: 15px }
    .rc-row input.right { border-color: var(--ok) }
    .rc-row input.wrong { border-color: var(--bad) }
    .rc-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center }
    @media (max-width: 520px) { .rc-row { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) } .rc-row output { grid-column: 1 / -1 } }
  `;
  document.head.appendChild(style);

  const Quiz = {
    mount(el, qs) {
      let score = 0, answered = 0;
      const draw = () => {
        score = 0; answered = 0;
        el.innerHTML = `<div class="qz">` + qs.map((q, i) => `
          <div class="qz-card" data-i="${i}">
            <div class="qz-n">Question ${i + 1} of ${qs.length}</div>
            <p class="qz-q">${q.q}</p>
            <div class="qz-opts">${q.options.map((o, j) => `<button type="button" data-j="${j}">${esc(o)}</button>`).join('')}</div>
            <p class="qz-why" hidden></p>
          </div>`).join('') +
          `<div class="qz-score" aria-live="polite"></div></div>`;
      };
      el.addEventListener('click', e => {
        const b = e.target.closest('.qz-opts button');
        if (b) {
          const card = b.closest('.qz-card'), q = qs[+card.dataset.i], j = +b.dataset.j;
          const btns = card.querySelectorAll('button');
          btns.forEach(x => x.disabled = true);
          btns[q.answer].classList.add('right');
          const ok = j === q.answer;
          if (!ok) b.classList.add('wrong');
          score += ok; answered++;
          card.classList.add('done');
          const why = card.querySelector('.qz-why');
          why.innerHTML = `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${q.why || ''}`;
          why.hidden = false;
          const s = el.querySelector('.qz-score');
          s.innerHTML = answered < qs.length
            ? `${score} / ${answered} so far`
            : `${score} / ${qs.length}. ${score === qs.length ? 'Clean sweep.' : 'Try it again tomorrow: the misses are the ones worth doing.'} <button type="button" class="qz-again">Start again</button>`;
          return;
        }
        if (e.target.closest('.qz-again')) { draw(); el.scrollIntoView({ block: 'start' }); }
      });
      draw();
    }
  };

  const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const Recall = {
    mount(el, items, id = 'rc') {
      el.innerHTML = `<form class="rc" novalidate>` + items.map((it, i) => `
        <div class="rc-row">
          <label for="${id}-${i}">${esc(it.prompt)}</label>
          <input type="text" id="${id}-${i}" autocomplete="off" autocapitalize="off" spellcheck="false">
          <output for="${id}-${i}"></output>
        </div>`).join('') +
        `<div class="rc-bar"><button type="submit" class="primary">Check my answers</button><span class="rc-sum" aria-live="polite"></span></div></form>`;
      el.querySelector('form').addEventListener('submit', e => {
        e.preventDefault();
        let n = 0;
        items.forEach((it, i) => {
          const inp = el.querySelector(`#${id}-${i}`), out = inp.nextElementSibling;
          const ok = it.accept.map(norm).includes(norm(inp.value));
          n += ok;
          inp.classList.toggle('right', ok); inp.classList.toggle('wrong', !ok);
          out.textContent = ok ? '✓' : `✗ ${it.accept[0]}`;
        });
        el.querySelector('.rc-sum').textContent = `${n} of ${items.length} from memory.`;
      });
    }
  };

  window.Quiz = Quiz;
  window.Recall = Recall;
}
