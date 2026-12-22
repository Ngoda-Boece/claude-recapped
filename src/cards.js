// Story cards as standalone SVG (1080×1920). Pure strings: no browser, no deps.
// Animations and sounds live in the page; an exported card always shows its final state.
// Look: editorial paper. Claude's clay + cream, big serif, grain, hand-drawn doodles, stickers.
import { fill } from './i18n.js';

export const W = 1080, H = 1920;
export const P = {
  ivory: '#FAF9F5', cream: '#F0EEE6', ink: '#141413', slate: '#3D3D3A', clay: '#D97757', clayDeep: '#B5563A',
  kraft: '#D4A27F', olive: '#788C5D', sky: '#6A9BCC', heather: '#CBCADB', stone: '#87867F',
};
const THEMES = {
  cream: { bg: P.cream, fg: P.ink, ac: P.clay, mu: '#6B6A64' },
  ink: { bg: P.ink, fg: P.cream, ac: P.clay, mu: '#A3A29B' },
  clay: { bg: P.clay, fg: P.ink, ac: P.ivory, mu: '#5E2A18' },
  kraft: { bg: P.kraft, fg: P.ink, ac: P.ivory, mu: '#5B4330' },
  heather: { bg: P.heather, fg: P.ink, ac: P.clayDeep, mu: '#55546A' },
  olive: { bg: P.olive, fg: P.ivory, ac: P.ink, mu: '#E8EDDF' },
};
const SERIF = "'Tiempos Headline','Iowan Old Style','Palatino Linotype',Palatino,Georgia,'Times New Roman',serif";
const SANS = "'Styrene B','Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "'JetBrains Mono','SFMono-Regular',Consolas,'Liberation Mono',monospace";

// Control characters and broken surrogates are illegal in SVG: the PNG export of the card would fail.
const ILLEGAL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|\p{Surrogate}/gu;
export const esc = (s) => String(s).replace(ILLEGAL, '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const K = { [SERIF]: 0.5, [SANS]: 0.52, [MONO]: 0.6 };
const estW = (text, size, k) => [...String(text)].length * size * k;

// One line of text. Squeezes itself if it would overflow `max`.
function T({ x = 90, y, size, text, color, weight = 400, family = SANS, anchor = 'start', max = 900, k, cls = 'a', d = 0, attrs = '', ls = 0, italic = false, sfx = '' }) {
  const kk = (k ?? K[family] ?? 0.52) * (weight >= 700 ? 1.08 : 1);
  const fit = estW(text, size, kk) > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<text class="${cls}" style="--d:${d}s"${sfx ? ` data-sfx="${sfx}"` : ''} x="${x}" y="${y}" font-family="${esc(family)}" font-size="${size}" font-weight="${weight}"${italic ? ' font-style="italic"' : ''} fill="${color}" text-anchor="${anchor}"${ls ? ` letter-spacing="${ls}"` : ''}${fit} ${attrs}>${esc(text)}</text>`;
}

function wrap(text, size, maxW, k) {
  const lines = [];
  let cur = '';
  for (const w of String(text).split(/\s+/)) {
    const next = cur ? cur + ' ' + w : w;
    if (estW(next, size, k) > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

function Lines({ y, size, text, gap = 1.22, max = 900, family = SANS, ...rest }) {
  return wrap(text, size, max, K[family] ?? 0.52).map((l, i) => T({ y: y + i * size * gap, size, text: l, max, family, ...rest })).join('');
}

// --- decoration -----------------------------------------------------------
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

// Organic paper-cut blob.
function blob(cx, cy, r, color, seed, { cls = 'a float', d = 0, opacity = 1 } = {}) {
  const rand = rng(seed), n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, rr = r * (0.78 + rand() * 0.38);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });
  let dd = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    dd += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return `<path class="${cls}" style="--d:${d}s" d="${dd}Z" fill="${color}" opacity="${opacity}"/>`;
}

// Our spark (not anyone's logo): twelve rounded rays.
function spark(cx, cy, r, color, { cls = 'a pop spin', d = 0, sfx = 'pop' } = {}) {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (i % 2 ? 0.1 : 0);
    const r1 = r * 0.16, r2 = r * (i % 3 === 0 ? 1 : i % 2 ? 0.72 : 0.86);
    rays += `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}"/>`;
  }
  return `<g class="${cls}" style="--d:${d}s"${sfx ? ` data-sfx="${sfx}"` : ''} stroke="${color}" stroke-width="${(r * 0.16).toFixed(1)}" stroke-linecap="round">${rays}</g>`;
}

// Hand-drawn strokes. pathLength=1 lets the page "draw" them.
const stroke = (d, color, w, delay) => `<path class="a draw" style="--d:${delay}s" data-sfx="scribble" d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`;
function underline(x1, x2, y, color, delay = 0.6, w = 10) {
  const m = (x1 + x2) / 2;
  return stroke(`M${x1},${y + 6} Q${(x1 + m) / 2},${y - 10} ${m},${y + 2} T${x2},${y - 4}`, color, w, delay);
}
function circleDoodle(cx, cy, rx, ry, color, delay = 0.7, w = 8) {
  const p = (a, k = 1) => `${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
  return stroke(`M${p(-2.6, 1.04)} C${p(-1.7, 1.12)} ${p(-0.6, 1.06)} ${p(0.2)} S${p(1.9, 1.05)} ${p(2.8, 0.98)} S${p(-2.2, 0.94)} ${p(-1.2, 1.1)}`, color, w, delay);
}

function sticker(x, y, rot, text, bg, fg, d = 0.9, size = 38) {
  const w = estW(text, size, 0.56) + 70, h = size * 1.9;
  return `<g class="a stamp" style="--d:${d}s" data-sfx="pop" transform="rotate(${rot} ${x} ${y})">
<rect x="${(x - w / 2).toFixed(0)}" y="${(y - h / 2).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="${(h / 2).toFixed(0)}" fill="${bg}" filter="url(#sh)"/>
${T({ x, y: y + size * 0.36, size, text, color: fg, weight: 700, family: SANS, anchor: 'middle', cls: '', max: w - 40 })}</g>`;
}

const DEFS = `<defs>
<filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0 .3"/></feComponentTransfer></filter>
<filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#141413" flood-opacity=".28"/></filter>
</defs>`;

function card(id, theme, i, n, year, inner, { reveal = 0 } = {}) {
  const t = THEMES[theme];
  const chrome = `<g opacity=".78">${spark(108, 112, 22, t.fg, { cls: '', sfx: '' })}
${T({ x: 146, y: 123, size: 30, text: 'claude recapped', color: t.fg, weight: 700, ls: 1, cls: '' })}
${T({ x: 990, y: 123, size: 28, text: `${String(i).padStart(2, '0')} / ${n}`, color: t.fg, family: MONO, anchor: 'end', cls: '' })}
${T({ x: 90, y: 1848, size: 30, text: 'npx claude-recapped', color: t.fg, family: MONO, cls: '' })}
${T({ x: 990, y: 1848, size: 30, text: String(year), color: t.fg, family: MONO, anchor: 'end', cls: '' })}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-card="${id}" data-theme="${theme}" data-bg="${t.bg}"${reveal ? ` data-reveal="${reveal}"` : ''}>${DEFS}
<rect width="${W}" height="${H}" fill="${t.bg}"/>${inner}${chrome}
<rect width="${W}" height="${H}" filter="url(#gr)" opacity=".12" pointer-events="none"/></svg>`;
}

// A number that counts up in the page (final value kept for export).
const count = (final) => `data-final="${esc(final)}"`;

export function buildCards(r, S, { mask = false } = {}) {
  const L = S.locale;
  const int = (x) => new Intl.NumberFormat(L).format(Math.round(x));
  const dec = (x) => new Intl.NumberFormat(L, { maximumFractionDigits: 1 }).format(x);
  const pct = (x) => new Intl.NumberFormat(L, { maximumFractionDigits: x > 0 && x < 0.1 ? 1 : 0 }).format(x * 100);
  const compact = (x) => {
    const steps = [1e3, 1e6, 1e9, 1e12];
    let k = -1;
    while (k + 1 < steps.length && x >= steps[k + 1]) k++;
    if (k < 0) return int(x);
    const v = x / steps[k];
    return new Intl.NumberFormat(L, { maximumFractionDigits: v < 100 ? 2 : 0 }).format(v) + S.compact[k];
  };
  const priv = (name) => `<tspan class="pv" data-real="${esc(name)}" data-mask="${esc(S.ui.hidden)}">${esc(mask ? S.ui.hidden : name)}</tspan>`;
  const year = r.year === 'all' ? '' : r.year;
  const N = 13;
  const cards = [];
  const add = (id, theme, inner, opts) => cards.push({ id, svg: card(id, theme, cards.length + 1, N, year || 'all time', inner, opts) });
  const C = THEMES;

  // 1. Hook: Claude wants to talk.
  {
    const t = C.cream;
    const night = r.dna.night > 0;
    add('hook', 'cream',
      blob(900, 330, 330, P.clay, 3, { d: 0 }) + blob(60, 1800, 200, P.kraft, 8, { d: 0.1 }) +
      spark(250, 420, 120, P.ink, { d: 0.15 }) +
      T({ y: 700, size: 76, text: S.hook.kicker, color: t.ac, family: SERIF, italic: true, d: 0.3 }) +
      T({ y: 900, size: 190, text: S.hook.title[0], color: t.fg, family: SERIF, d: 0.45, max: 920 }) +
      T({ y: 1100, size: 190, text: S.hook.title[1], color: t.fg, family: SERIF, italic: true, d: 0.6, max: 920 }) +
      circleDoodle(400, 1045, 360, 115, t.ac, 1.0) +
      Lines({ y: 1320, size: 50, text: fill(S.hook.sub, { prompts: int(r.totals.prompts) }), color: t.fg, d: 0.8, max: 880 }) +
      Lines({ y: 1480, size: 50, text: night ? S.hook.subNight : S.hook.subDay, color: t.mu, family: SERIF, italic: true, d: 1.0, max: 880 }) +
      sticker(800, 1660, -8, S.hook.sticker, P.ink, P.cream, 1.3));
  }

  // 2. Volume
  {
    const t = C.clay;
    const tier = r.dna.perDay < 10 ? 0 : r.dna.perDay < 30 ? 1 : r.dna.perDay < 60 ? 2 : 3;
    add('volume', 'clay',
      blob(1010, 1720, 230, P.kraft, 12) + blob(80, 260, 180, P.clayDeep, 5, { opacity: 0.6 }) +
      T({ y: 440, size: 58, text: S.volume.kicker, color: t.fg, weight: 700, d: 0.1 }) +
      T({ x: 70, y: 790, size: 360, text: int(r.totals.prompts), color: t.fg, family: SERIF, max: 940, d: 0.25, cls: 'a pop', attrs: count(int(r.totals.prompts)) }) +
      T({ y: 960, size: 150, text: S.volume.unit, color: t.ac, family: SERIF, italic: true, d: 0.45 }) +
      underline(90, 640, 1000, t.ac, 0.9, 12) +
      Lines({ y: 1180, size: 50, text: fill(S.volume.perDay, { perDay: dec(r.dna.perDay), days: int(r.totals.activeDays) }), color: t.fg, d: 0.7, max: 880 }) +
      Lines({ y: 1360, size: 68, text: S.volume.roasts[tier], color: t.ac, family: SERIF, italic: true, d: 1.0, max: 880 }));
  }

  // 3. Top project: an album cover with its vinyl.
  {
    const t = C.ink;
    const p0 = r.projects[0];
    const name = p0 ? p0.name : S.project.none;
    const initials = (name.replace(/[^\p{L}\p{N} _.-]/gu, '').split(/[\s_.-]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2) || '~').toUpperCase();
    let grooves = '';
    for (let g = 0; g < 7; g++) grooves += `<circle cx="760" cy="560" r="${250 - g * 26}" fill="none" stroke="#2C2C2A" stroke-width="3"/>`;
    const others = r.projects.slice(1, 4);
    const nameSize = Math.min(130, Math.floor(920 / Math.max(1, [...name].length) / 0.5));
    add('project', 'ink',
      `<g class="a slide" style="--d:.35s"><g class="spin slow"><circle cx="760" cy="560" r="270" fill="#0A0A0A"/>${grooves}<circle cx="760" cy="560" r="70" fill="${P.clay}"/><circle cx="760" cy="560" r="10" fill="#0A0A0A"/></g></g>` +
      `<g class="a pop" style="--d:.1s" data-sfx="pop" transform="rotate(-4 470 560)"><rect x="200" y="290" width="540" height="540" rx="10" fill="${P.clay}" filter="url(#sh)"/>
<text class="pvx" x="470" y="660" font-family="${esc(SERIF)}" font-size="270" fill="${P.ink}" text-anchor="middle" data-real="${esc(initials)}" data-mask="?">${esc(mask ? '?' : initials)}</text></g>` +
      T({ y: 1010, size: 120, text: S.project.rank, color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.5 }) +
      T({ y: 1080, size: 36, text: S.project.kicker.toUpperCase(), color: t.mu, weight: 700, ls: 4, anchor: 'middle', x: 540, d: 0.55 }) +
      `<text class="a" style="--d:.65s" x="540" y="1230" font-family="${esc(SERIF)}" font-size="${nameSize}" fill="${t.fg}" text-anchor="middle">${p0 ? priv(name) : esc(name)}</text>` +
      (p0 ? T({ y: 1310, size: 44, text: fill(S.project.line, { prompts: int(p0.prompts), days: int(p0.days) }), color: t.fg, anchor: 'middle', x: 540, d: 0.75 }) : '') +
      Lines({ y: 1420, size: 54, text: p0 ? S.project.roast : S.project.noneRoast, color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.95 }) +
      (others.length ? T({ y: 1590, size: 30, text: S.project.others.toUpperCase(), color: t.mu, weight: 700, ls: 4, anchor: 'middle', x: 540, d: 1.1 }) +
        `<text class="a" style="--d:1.2s" x="540" y="1650" font-family="${esc(SANS)}" font-size="38" fill="${t.fg}" text-anchor="middle">${others.map((o, k) => `${k + 2}. ${priv(o.name)}`).join('   ')}</text>` : ''));
  }

  // 4. Top model
  {
    const t = C.cream;
    const m0 = r.models[0] || { name: '—', share: 0 };
    const cols = [P.clay, P.olive, P.sky, P.heather, P.kraft];
    let x = 90;
    const seg = r.models.map((m, k) => {
      const w = Math.max(6, m.share * 900);
      const s = `<rect class="bar" x="${x.toFixed(1)}" y="1170" width="${w.toFixed(1)}" height="64" fill="${cols[k % 5]}"/>`;
      x += w;
      return s;
    }).join('');
    add('model', 'cream',
      blob(540, 470, 300, P.kraft, 21, { opacity: 0.55 }) +
      spark(540, 470, 230, P.clay, { d: 0.1 }) +
      T({ y: 830, size: 74, text: S.model.kicker, color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.3 }) +
      T({ y: 1000, size: 200, text: m0.name, color: t.fg, family: SERIF, anchor: 'middle', x: 540, max: 960, d: 0.45, cls: 'a pop' }) +
      T({ y: 1115, size: 46, text: fill(S.model.share, { share: pct(m0.share) }), color: t.fg, anchor: 'middle', x: 540, d: 0.6 }) +
      `<g class="a" style="--d:.75s"><clipPath id="mclip"><rect x="90" y="1170" width="900" height="64" rx="32"/></clipPath><g clip-path="url(#mclip)">${seg}</g></g>` +
      r.models.slice(0, 4).map((m, k) => `<g class="a" style="--d:${0.85 + k * 0.08}s"><circle cx="${110 + (k % 2) * 450}" cy="${1312 + Math.floor(k / 2) * 66}" r="14" fill="${cols[k]}"/>` +
        T({ x: 140 + (k % 2) * 450, y: 1326 + Math.floor(k / 2) * 66, size: 38, text: `${m.name} · ${pct(m.share)}${S.pct}`, color: t.fg, cls: '', max: 400 }) + '</g>').join('') +
      Lines({ y: 1620, size: 60, text: r.models.length > 1 ? S.model.roast : S.model.roastSolo, color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 1.2, max: 900 }));
  }

  // 5. Top prompts
  {
    const t = C.kraft;
    const ph = r.phrases;
    const isGo = ph[0] && /^(continue|go|ok|okay|yes|oui|vas[- ]?y|next|suite|proceed|do it|ship it|c'est bon)\b/i.test(ph[0].text);
    add('phrases', 'kraft',
      blob(960, 260, 220, P.clay, 31, { opacity: 0.9 }) +
      T({ y: 390, size: 128, text: S.phrases.title[0], color: t.fg, family: SERIF, d: 0.1 }) +
      T({ y: 530, size: 128, text: S.phrases.title[1], color: t.ac, family: SERIF, italic: true, d: 0.2 }) +
      (ph.length ? ph.map((p, k) => {
        const y = 720 + k * 150;
        const label = [...p.text].length > 18 ? [...p.text].slice(0, 17).join('').trimEnd() + '…' : p.text;
        return `<g class="a slide" style="--d:${0.35 + k * 0.14}s" data-sfx="tick">` +
          T({ x: 90, y, size: 96, text: String(k + 1), color: t.ac, family: SERIF, italic: true, cls: '' }) +
          T({ x: 190, y: y - 6, size: 70, text: `“${label}”`, color: t.fg, family: SERIF, cls: '', max: 640 }) +
          `<rect x="860" y="${y - 58}" width="130" height="64" rx="32" fill="${P.ink}"/>` +
          T({ x: 925, y: y - 14, size: 36, text: fill(S.phrases.played, { n: int(p.count) }), color: P.cream, weight: 700, anchor: 'middle', cls: '', max: 110 }) + '</g>';
      }).join('') +
        `<g class="a" style="--d:1.2s"><rect x="70" y="1470" width="940" height="230" rx="24" fill="${P.ivory}" filter="url(#sh)"/>` +
        Lines({ y: 1555, size: 54, text: fill(isGo ? S.phrases.roastGo : S.phrases.roast, { top: ph[0].text, n: int(ph[0].count) }), color: t.fg, family: SERIF, italic: true, x: 120, max: 840, cls: '' }) + '</g>'
        : Lines({ y: 1000, size: 100, text: S.phrases.empty, color: t.fg, family: SERIF, d: 0.4 }) +
        Lines({ y: 1300, size: 56, text: S.phrases.emptySub, color: t.ac, family: SERIF, italic: true, d: 0.6 })));
  }

  // 6. Tools = genres
  {
    const t = C.cream;
    const tmax = Math.max(1, ...r.tools.map((x) => x.count));
    const top = r.tools[0];
    add('tools', 'cream',
      blob(1000, 1720, 260, P.olive, 41, { opacity: 0.85 }) +
      T({ y: 360, size: 128, text: S.tools.title[0], color: t.fg, family: SERIF, d: 0.1 }) +
      T({ y: 500, size: 128, text: S.tools.title[1], color: t.ac, family: SERIF, italic: true, d: 0.2 }) +
      T({ y: 580, size: 42, text: S.tools.sub, color: t.mu, d: 0.3 }) +
      r.tools.map((x, k) => {
        const y = 740 + k * 165, w = Math.max(70, (x.count / tmax) * 900);
        return `<g class="a" style="--d:${0.4 + k * 0.12}s" data-sfx="tick">` +
          T({ y, size: 50, text: x.name, color: t.fg, weight: 700, cls: '' }) +
          `<rect class="bar" x="90" y="${y + 24}" width="${w.toFixed(0)}" height="60" rx="30" fill="${k === 0 ? P.clay : P.ink}"/>` +
          T({ x: w > 260 ? 90 + w - 28 : 90 + w + 20, y: y + 66, size: 34, text: int(x.count), color: w > 260 ? P.cream : t.fg, weight: 700, anchor: w > 260 ? 'end' : 'start', cls: '' }) + '</g>';
      }).join('') +
      (top ? Lines({ y: 1620, size: 54, text: fill(S.tools.roast, { n: int(top.count), tool: top.name }), color: t.ac, family: SERIF, italic: true, d: 1.1, max: 760 }) : ''));
  }

  // 7. Tokens
  {
    const t = C.ink;
    const wp = r.tokens.output / 780000; // War and Peace ≈ 587k words ≈ 780k tokens
    const cache = r.tokens.total ? r.tokens.cacheRead / r.tokens.total : 0;
    const flames = [[150, 1640, 100], [300, 1700, 70], [940, 1620, 110]].map(([x, y, s], k) => blob(x, y, s, k % 2 ? P.kraft : P.clay, 51 + k, { cls: 'a flicker', d: 0.2 + k * 0.1 })).join('');
    add('tokens', 'ink',
      flames +
      T({ y: 560, size: 84, text: S.tokens.kicker, color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.1 }) +
      T({ y: 860, size: 300, text: compact(r.tokens.total), color: t.fg, family: SERIF, anchor: 'middle', x: 540, max: 980, d: 0.25, cls: 'a pop' }) +
      Lines({ y: 1060, size: 50, text: fill(S.tokens.wp, { wp: dec(Math.max(0.1, wp)) }), color: t.fg, anchor: 'middle', x: 540, d: 0.5, max: 900 }) +
      (r.dna.mantra ? Lines({ y: 1250, size: 62, text: fill(S.tokens.mantra, { n: int(r.dna.mantra) }), color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.8, max: 900 }) : '') +
      Lines({ y: r.dna.mantra ? 1460 : 1280, size: 40, text: fill(S.tokens.cache, { cache: pct(cache) }), color: t.mu, anchor: 'middle', x: 540, d: 1.0, max: 860 }) +
      sticker(820, 400, 9, 'hot', P.clay, P.ink, 1.2, 40));
  }

  // 8. Clock
  {
    const t = C.heather;
    const h = r.time.peakHour;
    const slot = h < 5 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'afternoon' : h < 22 ? 'evening' : 'night';
    const hmax = Math.max(1, ...r.time.hours);
    const bars = r.time.hours.map((v, k) => {
      const bh = Math.max(8, (v / hmax) * 300);
      return `<rect class="bar up" x="${(90 + k * 37.5).toFixed(1)}" y="${(1000 - bh).toFixed(1)}" width="28" height="${bh.toFixed(1)}" rx="8" fill="${k === h ? P.clayDeep : P.ink}" opacity="${k === h ? 1 : 0.28}"/>`;
    }).join('');
    const bestDate = r.time.bestDay.day ? new Intl.DateTimeFormat(L, { day: 'numeric', month: 'long' }).format(new Date(r.time.bestDay.day + 'T12:00:00')) : '—';
    const row = (y, label, value, d) => `<g class="a" style="--d:${d}s">` + T({ y, size: 30, text: label.toUpperCase(), color: t.mu, weight: 700, ls: 4, cls: '' }) + T({ y: y + 70, size: 60, text: value, color: t.fg, family: SERIF, cls: '' }) + '</g>';
    add('clock', 'heather',
      T({ y: 340, size: 80, text: S.clock.kicker, color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.1 }) +
      T({ y: 620, size: 270, text: S.hour(h), color: t.fg, family: SERIF, anchor: 'middle', x: 540, d: 0.2, cls: 'a pop', max: 960 }) +
      `<g class="a" style="--d:.35s">${bars}</g>` +
      T({ y: 1050, size: 28, text: '0h', color: t.mu, family: MONO, d: 0.4 }) + T({ x: 990, y: 1050, size: 28, text: '23h', color: t.mu, family: MONO, anchor: 'end', d: 0.4 }) +
      Lines({ y: 1150, size: 54, text: S.clock.roasts[slot], color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.6, max: 900 }) +
      row(1340, S.clock.day, S.weekdays[r.time.peakWeekday], 0.8) +
      row(1490, S.clock.streak, fill(S.clock.streakVal, { n: int(r.time.streak) }), 0.9) +
      row(1640, S.clock.best, fill(S.clock.bestVal, { n: int(r.time.bestDay.prompts), date: bestDate }), 1.0));
  }

  // 9. Drama
  {
    const t = C.clay;
    const blocks = [
      [int(r.dna.interrupts), S.drama.esc, S.drama.escRoast],
      [int(r.dna.longestWords), S.drama.longest, S.drama.longestRoast],
      [int(r.dna.frustration), S.drama.bugs, S.drama.bugsRoast],
      [pct(r.dna.politeRate) + S.pct, S.drama.polite, r.dna.politeRate > 0.15 ? S.drama.politeHigh : S.drama.politeLow],
    ];
    add('drama', 'clay',
      blob(1050, 1760, 150, P.ink, 61, { opacity: 0.9 }) +
      T({ y: 330, size: 116, text: S.drama.title[0], color: t.fg, family: SERIF, d: 0.1, max: 820 }) +
      T({ y: 460, size: 116, text: S.drama.title[1], color: t.ac, family: SERIF, italic: true, d: 0.2, max: 900 }) +
      blocks.map(([v, label, roast], k) => {
        const y = 680 + k * 280;
        return `<g class="a slide" style="--d:${0.35 + k * 0.2}s" data-sfx="pop">` +
          T({ y, size: 130, text: v, color: t.ac, family: SERIF, cls: '', max: 900, attrs: k < 3 ? count(v) : '' }) +
          T({ y: y + 62, size: 38, text: label, color: t.fg, weight: 700, cls: '' }) +
          T({ y: y + 116, size: 40, text: roast, color: t.fg, family: SERIF, italic: true, cls: '', max: 900 }) + '</g>';
      }).join(''));
  }

  // 10. Prompt DNA
  {
    const t = C.cream;
    const rows = [
      [int(r.dna.avgWords), S.dna.avg, Math.min(1, r.dna.avgWords / 80)],
      [pct(r.dna.shortRate) + S.pct, S.dna.short, r.dna.shortRate],
      [pct(r.dna.contextRate) + S.pct, S.dna.context, r.dna.contextRate],
      [pct(r.dna.questionRate) + S.pct, S.dna.questions, r.dna.questionRate],
      [pct(r.dna.goRate) + S.pct, S.dna.go, r.dna.goRate],
      [pct(r.dna.planRate) + S.pct, S.dna.plan, r.dna.planRate],
    ];
    const [, tag] = S.personas[r.persona];
    add('dna', 'cream',
      blob(80, 1720, 200, P.sky, 71, { opacity: 0.7 }) +
      T({ y: 330, size: 128, text: S.dna.title[0], color: t.fg, family: SERIF, d: 0.1 }) +
      T({ y: 470, size: 128, text: S.dna.title[1], color: t.ac, family: SERIF, italic: true, d: 0.2 }) +
      rows.map(([v, label, x], k) => {
        const y = 650 + k * 140;
        return `<g class="a" style="--d:${0.3 + k * 0.1}s" data-sfx="tick">` +
          T({ y, size: 86, text: v, color: t.ac, family: SERIF, cls: '', max: 300 }) +
          T({ x: 420, y: y - 24, size: 38, text: label, color: t.fg, cls: '', max: 570 }) +
          `<rect x="420" y="${y}" width="570" height="14" rx="7" fill="${P.ink}" opacity=".12"/><rect class="bar" x="420" y="${y}" width="${Math.max(14, x * 570).toFixed(0)}" height="14" rx="7" fill="${P.ink}"/></g>`;
      }).join('') +
      `<g class="a" style="--d:1s"><rect x="70" y="1500" width="940" height="230" rx="24" fill="${P.ink}"/>` +
      T({ x: 120, y: 1570, size: 30, text: S.dna.diagnosis.toUpperCase(), color: P.clay, weight: 700, ls: 4, cls: '' }) +
      Lines({ x: 120, y: 1640, size: 46, text: tag, color: P.cream, family: SERIF, italic: true, max: 840, cls: '' }) + '</g>');
  }

  // 11. Persona (drum roll, then reveal)
  {
    const t = C.ink;
    const [pn, tag, reason] = S.personas[r.persona];
    const val = {
      architect: pct(r.dna.planRate), speedrunner: pct(r.dna.shortRate), novelist: int(r.dna.avgWords),
      nightshift: pct(r.dna.nightRate), diplomat: pct(r.dna.politeRate), perfectionist: int(r.dna.interrupts + r.dna.mantra),
      conductor: int(r.dna.agentCalls), explorer: int(r.totals.projects), debugger: pct(r.dna.frustrationRate), builder: int(r.totals.prompts),
    }[r.persona];
    const ev = fill(S.persona.because, { reason: fill(reason, { v: val }) });
    const ew = Math.min(960, estW(ev, 36, 0.52) + 90);
    const R = 1.9;
    const nameLines = wrap(pn, 150, 960, K[SERIF]).length;
    const nameY = nameLines > 1 ? 1150 : 1260, tagY = nameY + (nameLines - 1) * 150 + 140;
    add('persona', 'ink',
      T({ y: 420, size: 66, text: S.persona.kicker, color: t.fg, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.1, max: 960 }) +
      spark(540, 820, 250, P.clay, { cls: 'a pop spin fast', d: 0.2, sfx: '' }) +
      `<g class="a rv" style="--d:${R}s">` +
      Lines({ y: nameY, size: 150, text: pn, color: t.fg, family: SERIF, anchor: 'middle', x: 540, gap: 1.0, max: 960, cls: '' }) + '</g>' +
      `<g class="a rv" style="--d:${R + 0.35}s">` + Lines({ y: tagY, size: 56, text: tag, color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, max: 900, cls: '' }) + '</g>' +
      `<g class="a rv" style="--d:${R + 0.6}s"><rect x="${(540 - ew / 2).toFixed(0)}" y="1610" width="${ew.toFixed(0)}" height="76" rx="38" fill="none" stroke="${P.clay}" stroke-width="3"/>` +
      T({ y: 1660, size: 36, text: ev, color: t.fg, anchor: 'middle', x: 540, cls: '', max: ew - 60 }) + '</g>', { reveal: R });
  }

  // 12. Prompting age (drum roll, then reveal)
  {
    const t = C.olive;
    const tier = r.age < 13 ? 0 : r.age < 18 ? 1 : r.age < 30 ? 2 : r.age < 50 ? 3 : 4;
    const R = 1.7;
    add('age', 'olive',
      blob(1010, 1790, 190, P.kraft, 81, { opacity: 0.9 }) + blob(100, 250, 180, P.ink, 82, { opacity: 0.25 }) +
      T({ y: 480, size: 84, text: S.age.kicker, color: t.fg, family: SERIF, italic: true, anchor: 'middle', x: 540, d: 0.1, max: 960 }) +
      T({ y: 1010, size: 520, text: '?', color: t.fg, family: SERIF, anchor: 'middle', x: 540, cls: 'qm' }) +
      T({ y: 1060, size: 560, text: String(r.age), color: t.fg, family: SERIF, anchor: 'middle', x: 540, d: R, cls: 'a rv', attrs: `${count(String(r.age))} data-from="99"` }) +
      T({ y: 1200, size: 120, text: S.age.unit, color: t.ac, family: SERIF, italic: true, anchor: 'middle', x: 540, d: R + 0.3, cls: 'a rv' }) +
      `<g class="a rv" style="--d:${R + 0.55}s">` + Lines({ y: 1370, size: 54, text: S.age.tiers[tier], color: t.fg, anchor: 'middle', x: 540, max: 900, cls: '' }) + '</g>' +
      Lines({ y: 1610, size: 30, text: S.age.how, color: t.mu, anchor: 'middle', x: 540, max: 820, d: R + 0.8 }), { reveal: R });
  }

  // 13. Receipt: the card people share.
  {
    const items = [
      [S.receipt.prompts, int(r.totals.prompts)], [S.receipt.sessions, int(r.totals.sessions)], [S.receipt.days, int(r.totals.activeDays)],
      [S.receipt.tokens, compact(r.tokens.total)], [S.receipt.model, (r.models[0] || { name: '—' }).name.toUpperCase()],
      [S.receipt.phrase, r.phrases[0] ? `“${[...r.phrases[0].text].slice(0, 14).join('')}”` : '—'],
      [S.receipt.persona, S.personas[r.persona][0].toUpperCase()], [S.receipt.age, String(r.age)],
    ];
    const zig = Array.from({ length: 21 }, (_, k) => `${(930 - k * 39).toFixed(0)},${k % 2 ? 1640 : 1668}`).join(' ');
    const rand = rng(r.totals.prompts + 7);
    let bc = '', bx = 250;
    while (bx < 830) { const w = 3 + Math.floor(rand() * 9); bc += `<rect x="${bx}" y="1400" width="${w}" height="110" fill="${P.ink}"/>`; bx += w + 4 + Math.floor(rand() * 8); }
    const dash = (y) => `<line x1="190" y1="${y}" x2="890" y2="${y}" stroke="${P.ink}" stroke-width="3" stroke-dasharray="12 10"/>`;
    add('receipt', 'kraft',
      `<g class="a print" style="--d:.1s" data-sfx="print" transform="rotate(-2 540 900)">
<polygon points="150,170 930,170 ${zig}" fill="${P.ivory}" filter="url(#sh)"/>
${T({ x: 540, y: 290, size: 62, text: S.receipt.title, color: P.ink, family: MONO, weight: 700, anchor: 'middle', cls: '', max: 700 })}
${T({ x: 540, y: 345, size: 24, text: fill(S.receipt.sub, { year: year || '∞' }), color: P.ink, family: MONO, anchor: 'middle', cls: '', max: 700 })}
${dash(395)}
${items.map(([k, v], n) => T({ x: 190, y: 470 + n * 70, size: 32, text: k, color: P.ink, family: MONO, cls: '', max: 340 }) + T({ x: 890, y: 470 + n * 70, size: 32, text: v, color: P.ink, family: MONO, weight: 700, anchor: 'end', cls: '', max: 340 })).join('')}
${dash(1040)}
${T({ x: 190, y: 1115, size: 44, text: S.receipt.total, color: P.ink, family: MONO, weight: 700, cls: '' })}${T({ x: 890, y: 1115, size: 44, text: S.receipt.totalVal, color: P.ink, family: MONO, weight: 700, anchor: 'end', cls: '', max: 420 })}
${dash(1165)}
${T({ x: 540, y: 1235, size: 26, text: S.receipt.cta, color: P.ink, family: MONO, anchor: 'middle', cls: '', max: 700 })}
<rect x="250" y="1265" width="580" height="88" rx="44" fill="${P.ink}"/>
${T({ x: 540, y: 1322, size: 40, text: 'npx claude-recapped', color: P.cream, family: MONO, anchor: 'middle', cls: '', max: 520 })}
${bc}
${Lines({ x: 540, y: 1570, size: 22, text: S.receipt.note, color: P.ink, family: MONO, anchor: 'middle', max: 700, cls: '' })}</g>` +
      `<g class="a stamp" style="--d:1.5s" data-sfx="stamp" transform="rotate(-14 830 1470)"><circle cx="830" cy="1470" r="120" fill="none" stroke="${P.clayDeep}" stroke-width="8" opacity=".85"/><circle cx="830" cy="1470" r="100" fill="none" stroke="${P.clayDeep}" stroke-width="3" opacity=".85"/>
${T({ x: 830, y: 1462, size: 34, text: 'PAID IN', color: P.clayDeep, family: MONO, weight: 700, anchor: 'middle', cls: '' })}${T({ x: 830, y: 1502, size: 34, text: 'TOKENS', color: P.clayDeep, family: MONO, weight: 700, anchor: 'middle', cls: '' })}</g>`);
  }

  return cards;
}
