// Reusable body figure: an anterior (front) view in anatomical position,
// palms forward, with optional lettered evidence markers and labelled arrows.
//
// Usage:
//   <div class="fig" data-figure='{"markers":[{"id":"A","x":44,"y":250}],
//                                  "arrows":[{"x1":0,"y1":0,"x2":0,"y2":100,"a":"superior","b":"inferior"}]}'></div>
//   <script src="../assets/figure.js"></script>
//
// Trunk close-up with shaded surface zones: {"crop":"trunk","zones":true}
//   Optional "zoneLabels": false hides the names, for practice figures.
//   Zones are the heart box plus the four abdominal quadrants.
//
// Coordinates use the figure's own space (viewBox -70 0 380 450).
// The body's RIGHT side is on the viewer's LEFT (x < 120); the midline is x = 120.
{
  const LANDMARKS = {
    midline: 120,
    head: [120, 42],
    rHand: [44, 252], lHand: [196, 252],
    rElbow: [62, 160], lElbow: [178, 160],
    rWrist: [48, 228], lWrist: [192, 228],
    rKnee: [100, 300], lKnee: [140, 300],
  };

  const limb = (pts, w) => {
    const d = 'M' + pts.map(p => p.join(',')).join(' L');
    return `<path d="${d}" fill="none" stroke="var(--skin-edge)" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/>` +
           `<path d="${d}" fill="none" stroke="var(--skin)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  };

  const body = () => [
    // legs (drawn first so the torso overlaps the hips)
    limb([[104, 196], [100, 300], [98, 388]], 24),
    limb([[136, 196], [140, 300], [142, 388]], 24),
    `<ellipse cx="94" cy="400" rx="14" ry="7" fill="var(--skin)" stroke="var(--skin-edge)" stroke-width="1.5"/>`,
    `<ellipse cx="146" cy="400" rx="14" ry="7" fill="var(--skin)" stroke="var(--skin-edge)" stroke-width="1.5"/>`,
    // arms, slightly away from the body
    limb([[84, 92], [62, 160], [48, 228]], 16),
    limb([[156, 92], [178, 160], [192, 228]], 16),
    // hands, palms forward: thumbs point AWAY from the body (lateral)
    `<ellipse cx="44" cy="250" rx="9" ry="15" fill="var(--skin)" stroke="var(--skin-edge)" stroke-width="1.5"/>`,
    `<path d="M38 238 L29 252" stroke="var(--skin-edge)" stroke-width="7" stroke-linecap="round"/><path d="M38 238 L29 252" stroke="var(--skin)" stroke-width="4.5" stroke-linecap="round"/>`,
    `<ellipse cx="196" cy="250" rx="9" ry="15" fill="var(--skin)" stroke="var(--skin-edge)" stroke-width="1.5"/>`,
    `<path d="M202 238 L211 252" stroke="var(--skin-edge)" stroke-width="7" stroke-linecap="round"/><path d="M202 238 L211 252" stroke="var(--skin)" stroke-width="4.5" stroke-linecap="round"/>`,
    // torso
    `<path d="M88 82 L152 82 Q162 84 159 98 L150 202 Q120 212 90 202 L81 98 Q78 84 88 82 Z" fill="var(--skin)" stroke="var(--skin-edge)" stroke-width="1.5"/>`,
    // neck and head
    `<rect x="112" y="60" width="16" height="26" rx="4" fill="var(--skin)" stroke="var(--skin-edge)" stroke-width="1.5"/>`,
    `<circle cx="120" cy="40" r="24" fill="var(--skin)" stroke="var(--skin-edge)" stroke-width="1.5"/>`,
    // navel, a landmark on the midline
    `<circle cx="120" cy="170" r="2" fill="var(--skin-edge)"/>`,
  ].join('');

  const sides = () =>
    `<line x1="120" y1="8" x2="120" y2="418" stroke="var(--soft)" stroke-width="1" stroke-dasharray="3 5"/>` +
    `<text x="120" y="434" text-anchor="middle" font-size="12" fill="var(--soft)" font-style="italic">midline</text>` +
    `<text x="46" y="434" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)" font-family="var(--head)">body's RIGHT</text>` +
    `<text x="194" y="434" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)" font-family="var(--head)">body's LEFT</text>`;

  const marker = m =>
    `<g><rect x="${m.x - 9}" y="${m.y - 9}" width="18" height="18" rx="3" fill="var(--tag)" stroke="#16181b" stroke-width="1.5"/>` +
    `<text x="${m.x}" y="${m.y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#16181b" font-family="var(--head)">${m.id}</text></g>`;

  // Double-headed arrow with a label at each end.
  const arrow = a => {
    const dx = a.x2 - a.x1, dy = a.y2 - a.y1, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, h = 8;
    const head = (x, y, sx, sy) =>
      `<path d="M${x} ${y} L${x - sx * h - sy * h * .6} ${y - sy * h + sx * h * .6} M${x} ${y} L${x - sx * h + sy * h * .6} ${y - sy * h - sx * h * .6}" stroke="var(--ink)" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const lab = (x, y, t, anchor) =>
      `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="15" font-weight="700" fill="var(--ink)" font-family="var(--head)">${t}</text>`;
    return `<line x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}" stroke="var(--ink)" stroke-width="2"/>` +
      head(a.x2, a.y2, ux, uy) + head(a.x1, a.y1, -ux, -uy) +
      lab(a.ax ?? a.x1, a.ay ?? a.y1 - 8, a.a, a.anchorA ?? 'middle') +
      lab(a.bx ?? a.x2, a.by ?? a.y2 + 18, a.b, a.anchorB ?? 'middle');
  };

  // Surface zones of the trunk. Schematic: real borders vary between people.
  const ZONES = [
    { id: 'heart', name: 'HEART BOX', x: 103, y: 86, w: 34, h: 44 },
    { id: 'ruq', name: 'RUQ', x: 78, y: 133, w: 42, h: 37 },
    { id: 'luq', name: 'LUQ', x: 120, y: 133, w: 42, h: 37 },
    { id: 'rlq', name: 'RLQ', x: 78, y: 170, w: 42, h: 40 },
    { id: 'llq', name: 'LLQ', x: 120, y: 170, w: 42, h: 40 },
  ];
  let clipN = 0;
  const zones = (labels = true) => {
    const id = 'trunk-clip-' + (++clipN);
    return `<clipPath id="${id}"><path d="M88 82 L152 82 Q162 84 159 98 L150 202 Q120 212 90 202 L81 98 Q78 84 88 82 Z"/></clipPath><g clip-path="url(#${id})">` +
      ZONES.map(z => `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="var(--tag)" fill-opacity="${z.id === 'heart' ? .55 : .22}" stroke="var(--ink)" stroke-width=".8"/>`).join('') + `</g>` +
      (labels ? ZONES.map(z => `<text x="${z.id === 'heart' ? 120 : z.x < 100 ? 103 : 137}" y="${z.y + z.h / 2 + 2.5}" text-anchor="middle" font-size="${z.id === 'heart' ? 6.5 : 9}" font-weight="700" fill="var(--ink)" font-family="var(--head)">${z.name}</text>`).join('') : '');
  };
  const trunkSides = () => [['RIGHT', 60], ['LEFT', 180]].map(([t, x]) =>
    `<text x="${x}" y="216" text-anchor="middle" font-size="6.5" font-weight="700" fill="var(--ink)" font-family="var(--head)">body's ${t}</text>`).join('');
  const smallMarker = m =>
    `<g><rect x="${m.x - 5}" y="${m.y - 5}" width="10" height="10" rx="1.5" fill="var(--tag)" stroke="#16181b" stroke-width=".8"/>` +
    `<text x="${m.x}" y="${m.y + 2.8}" text-anchor="middle" font-size="8" font-weight="700" fill="#16181b" font-family="var(--head)">${m.id}</text></g>`;

  const render = (el, opts = {}) => {
    if (opts.crop === 'trunk') {
      el.innerHTML = `<svg viewBox="40 74 160 146" role="img" aria-label="${opts.label || 'Front view of the trunk'}">` +
        body() + (opts.zones ? zones(opts.zoneLabels !== false) : '') + trunkSides() +
        (opts.markers || []).map(smallMarker).join('') + `</svg>`;
      return;
    }
    const markers = (opts.markers || []).map(marker).join('');
    const arrows = (opts.arrows || []).map(arrow).join('');
    el.innerHTML =
      `<svg viewBox="-70 0 380 450" role="img" aria-label="${opts.label || 'Front view of a body in anatomical position'}">` +
      sides() + body() + arrows + markers + `</svg>`;
  };

  window.BodyFigure = { render, LANDMARKS };
  for (const el of document.querySelectorAll('[data-figure]')) {
    try { render(el, JSON.parse(el.dataset.figure || '{}')); } catch (e) { el.textContent = 'Figure failed to load.'; }
  }
}
