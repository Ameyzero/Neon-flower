// Reusable component: a string whose parts can be tapped to reveal what each
// one means. Good for passwords, file names, timestamps and log lines.
//
// Decode.mount(el, { label, parts: [{ text, title, note }] })   note may hold HTML
{
  const style = document.createElement('style');
  style.textContent = `
    .dc { background: var(--panel); border-radius: 4px; padding: 20px; margin: 1em 0 }
    .dc-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 14px }
    .dc-row button { font: 700 clamp(22px, 5.4vw, 34px)/1 var(--head); font-variant-numeric: tabular-nums; letter-spacing: .04em; padding: 8px 10px; min-height: 52px }
    .dc-row button[aria-expanded=true] { background: var(--tag); color: var(--tag-ink); border-color: var(--tag) }
    .dc-notes { display: grid; gap: 12px }
    .dc-notes p { margin: 0; font-size: 16px }
    .dc-notes b { font-family: var(--head); font-size: 20px }
  `;
  document.head.appendChild(style);
  window.Decode = {
    mount(el, { label, parts }, id = 'dc') {
      el.innerHTML = `<div class="dc"><span class="small">${label}</span>
        <div class="dc-row">${parts.map((p, i) => `<button type="button" aria-expanded="false" aria-controls="${id}-${i}">${p.text}</button>`).join('')}</div>
        <div class="dc-notes" aria-live="polite">${parts.map((p, i) => `<p id="${id}-${i}" hidden><b>${p.text}: ${p.title}.</b> ${p.note}</p>`).join('')}</div></div>`;
      el.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', open);
        el.querySelector(`#${id}-${i}`).hidden = !open;
      }));
    }
  };
}
