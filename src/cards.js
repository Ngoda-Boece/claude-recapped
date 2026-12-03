// Story cards as standalone SVG (1080×1920). Pure strings: no browser, no deps.
// Animations live in the page CSS, so an exported card always shows its final state.
import { fill } from './i18n.js';

export const W = 1080, H = 1920;
const C = {
  bg: '#121212', salmon: '#F59C8F', salmonSoft: '#F7B8AD', cream: '#FBEDE7', muted: '#A69C99',
  green: '#2BDE73', line: '#2A2626',
};
const DISPLAY = "'Arial Black','Helvetica Neue',Helvetica,Arial,sans-serif";
const BODY = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "'JetBrains Mono','SFMono-Regular',Consolas,'Liberation Mono',monospace";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Rough width of a string, good enough to decide when to squeeze it.
function estW(text, size, k) { return [...String(text)].length * size * k; }

function T({ x = W / 2, y, size, text, color = C.cream, weight = 400, family = BODY, anchor = 'middle', max = 960, k, cls = 'a', d = 0, attrs = '', ls = 0 }) {
  const kk = k ?? (family === DISPLAY ? 0.66 : family === MONO ? 0.6 : 0.52);
  const fit = estW(text, size, kk) > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<text class="${cls}" style="--d:${d}s" x="${x}" y="${y}" font-family="${esc(family)}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"${ls ? ` letter-spacing="${ls}"` : ''}${fit} ${attrs}>${esc(text)}</text>`;
}

function wrap(text, size, maxW, k = 0.52) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (estW(next, size, k) > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

function Lines({ y, size, text, gap = 1.25, maxW = 900, ...rest }) {
  const k = rest.family === DISPLAY ? 0.66 : 0.52;
  return wrap(text, size, maxW, k).map((l, i) => T({ y: y + i * size * gap, size, text: l, max: maxW, ...rest })).join('');
}

const PALETTES = [
  ['#FF3D7F', '#FFD23F', '#3DDC97', '#3A86FF', '#8338EC'],
  ['#FF7A59', '#FFC2D1', '#7B61FF', '#00C2FF', '#2BDE73'],
  ['#F59C8F', '#FFB703', '#06D6A0', '#118AB2', '#EF476F'],
  ['#C77DFF', '#FF5D8F', '#FFD166', '#4CC9F0', '#43AA8B'],
];

// Holographic, blurred colour field. `zone` picks where the colour sits.
function holo(id, p, zone) {
  const pal = PALETTES[p % PALETTES.length];
  const blobs = {
    full: [[200, 300, 420], [880, 500, 380], [300, 1100, 460], [860, 1500, 420], [540, 1850, 380]],
    top: [[150, 120, 360], [560, 260, 330], [960, 120, 360], [300, 520, 280], [820, 560, 300]],
    corners: [[60, 80, 340], [1040, 160, 300], [40, 1860, 320], [1060, 1780, 360], [540, -60, 260]],
    edge: [[-80, 700, 360], [1160, 1000, 380], [-60, 1500, 300], [1160, 300, 300], [540, 2000, 300]],
  }[zone];
  const ell = blobs.map(([cx, cy, r], i) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.25}" ry="${r}" fill="${pal[i]}" transform="rotate(${(i * 37) % 90 - 45} ${cx} ${cy})"/>`).join('');
  return `<defs><filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="110"/></filter>
<radialGradient id="${id}r" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="${C.bg}" stop-opacity=".62"/><stop offset="1" stop-color="${C.bg}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg}" stop-opacity="0"/><stop offset="1" stop-color="${C.bg}" stop-opacity=".85"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<g class="holo" filter="url(#${id}b)" opacity="${{ full: 0.85, edge: 0.55, corners: 0.8, top: 0.95 }[zone]}">${ell}</g>
${zone === 'full' ? `<rect width="${W}" height="${H}" fill="url(#${id}r)"/>` : ''}
${zone === 'top' ? `<rect y="420" width="${W}" height="420" fill="url(#${id}v)"/><rect y="840" width="${W}" height="${H - 840}" fill="${C.bg}"/>` : ''}`;
}

// Our own mark: a burst being unwrapped. (Not anyone's logo.)
function burst(cx, cy, r, color = C.salmon, cls = 'a pop', d = 0) {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (i % 2 ? 0.12 : 0);
    const r1 = r * (i % 2 ? 0.28 : 0.2), r2 = r * (i % 3 === 0 ? 1 : 0.78);
    rays += `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}"/>`;
  }
  return `<g class="${cls}" style="--d:${d}s" stroke="${color}" stroke-width="${(r * 0.17).toFixed(1)}" stroke-linecap="round">${rays}</g>`;
}

function footer() {
  return `<g class="a" style="--d:.9s"><circle cx="96" cy="1838" r="34" fill="${C.salmon}"/>${burst(96, 1838, 24, C.bg, '', 0)}
${T({ x: 984, y: 1852, size: 40, text: 'NPX PROMPT-WRAPPED', color: C.salmon, weight: 900, family: DISPLAY, anchor: 'end', max: 700, cls: '', k: 0.68 })}</g>`;
}

function card(id, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-card="${id}">${inner}${footer()}</svg>`;
}

// Counting number: animated by the page, final value kept for export.
const num = (final, start = 0) => `data-final="${esc(final)}" data-count="${start}"`;

export function buildCards(r, S, { mask = false } = {}) {
  const L = S.locale;
  const int = (n) => new Intl.NumberFormat(L).format(Math.round(n));
  const pct = (x) => new Intl.NumberFormat(L, { maximumFractionDigits: x < 0.1 ? 1 : 0 }).format(x * 100);
  const compact = (n) => {
    const steps = [1e3, 1e6, 1e9, 1e12];
    let i = -1;
    while (i + 1 < steps.length && n >= steps[i + 1]) i++;
    if (i < 0) return int(n);
    const v = n / steps[i];
    return new Intl.NumberFormat(L, { maximumFractionDigits: v < 100 ? 2 : 0 }).format(v) + S.compact[i];
  };
  const priv = (name) => `<tspan class="pv" data-real="${esc(name)}" data-mask="${esc(S.ui.hidden)} ▇▇▇">${esc(name)}</tspan>`;
  const year = r.year === 'all' ? '' : r.year;
  const cards = [];

  // 1. Intro
  cards.push(['intro', card('intro', holo('c1', 0, 'full') +
    burst(540, 560, 190, C.cream, 'a pop spin', 0.1) +
    T({ y: 900, size: 96, text: fill(S.intro.kicker, { year }), color: C.salmon, weight: 900, family: DISPLAY, d: 0.25 }) +
    T({ y: 1060, size: 112, text: S.intro.title[0], weight: 900, family: DISPLAY, d: 0.4 }) +
    T({ y: 1190, size: 150, text: S.intro.title[1], weight: 900, family: DISPLAY, d: 0.55 }) +
    Lines({ y: 1370, size: 48, text: fill(S.intro.sub, { prompts: int(r.totals.prompts), sessions: int(r.totals.sessions) }), color: C.cream, d: 0.75 }) +
    T({ y: 1640, size: 34, text: S.intro.tap, color: C.muted, cls: 'a blink', d: 1.1 }))]);

  // 2. Volume
  cards.push(['volume', card('volume', holo('c2', 1, 'corners') +
    T({ y: 560, size: 84, text: S.volume.kicker, weight: 900, family: DISPLAY, d: 0.1 }) +
    T({ y: 900, size: 330, text: int(r.totals.prompts), color: C.salmon, weight: 900, family: DISPLAY, max: 980, d: 0.25, cls: 'a pop', attrs: num(int(r.totals.prompts)) }) +
    T({ y: 1040, size: 110, text: S.volume.unit, color: C.salmon, weight: 900, family: DISPLAY, d: 0.4 }) +
    Lines({ y: 1220, size: 54, text: fill(S.volume.line, { sessions: int(r.totals.sessions), days: int(r.totals.activeDays) }), d: 0.6 }) +
    Lines({ y: 1460, size: 40, text: fill(S.volume.foot, { tools: int(r.totals.toolCalls) }), color: C.muted, d: 0.8 }))]);

  // 3. Top project (album-cover style)
  const p0 = r.projects[0];
  const pName = p0 ? p0.name : S.project.none;
  const initials = (pName.replace(/[^\p{L}\p{N} _-]/gu, '').split(/[\s_-]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2) || '~').toUpperCase();
  const others = r.projects.slice(1, 4);
  cards.push(['project', card('project', holo('c3', 2, 'top') +
    `<g class="a pop" style="--d:.1s"><rect x="290" y="150" width="500" height="500" rx="28" fill="#1C1A1A" stroke="#ffffff22" stroke-width="2"/>
<text class="pvx" x="540" y="480" font-family="${esc(DISPLAY)}" font-size="230" font-weight="900" fill="${C.salmon}" text-anchor="middle" data-real="${esc(initials)}" data-mask="?">${esc(initials)}</text></g>` +
    T({ y: 820, size: 110, text: S.project.rank, color: C.salmon, weight: 900, family: DISPLAY, d: 0.25 }) +
    T({ y: 930, size: 66, text: S.project.kicker, color: C.salmon, weight: 900, family: DISPLAY, d: 0.35 }) +
    `<text class="a" style="--d:.5s" x="540" y="1080" font-family="${esc(DISPLAY)}" font-size="${Math.min(120, Math.floor(980 / Math.max(1, [...pName].length) / 0.66))}" font-weight="900" fill="${C.cream}" text-anchor="middle">${p0 ? priv(pName) : esc(pName)}</text>` +
    (p0 ? T({ y: 1170, size: 50, text: fill(S.project.line, { prompts: int(p0.prompts), days: int(p0.days) }), color: C.salmonSoft, d: 0.6 }) : '') +
    (others.length ? T({ y: 1360, size: 38, text: S.project.others.toUpperCase(), color: C.muted, weight: 700, ls: 4, d: 0.75 }) +
      others.map((o, i) => `<text class="a" style="--d:${0.85 + i * 0.1}s" x="540" y="${1440 + i * 70}" font-family="${esc(BODY)}" font-size="46" font-weight="700" fill="${C.cream}" text-anchor="middle">${i + 2}. ${priv(o.name)} <tspan fill="${C.muted}" font-weight="400">· ${int(o.prompts)}</tspan></text>`).join('') : ''))]);

  // 4. Top model
  const m0 = r.models[0] || { name: '—', tokens: 0, share: 0 };
  cards.push(['model', card('model', holo('c4', 3, 'top') +
    `<g class="a pop" style="--d:.1s"><rect x="290" y="150" width="500" height="500" rx="28" fill="#EDE6E3"/><rect x="380" y="240" width="320" height="320" rx="60" fill="#1C1A1A"/></g>` +
    burst(540, 400, 120, C.salmon, 'a pop spin', 0.3) +
    T({ y: 820, size: 76, text: S.model.kicker, color: C.salmon, weight: 900, family: DISPLAY, d: 0.35 }) +
    T({ y: 990, size: 170, text: m0.name.toUpperCase(), color: C.salmon, weight: 900, family: DISPLAY, max: 980, d: 0.5 }) +
    T({ y: 1090, size: 50, text: fill(S.model.share, { share: pct(m0.share) }), color: C.salmonSoft, d: 0.6 }) +
    T({ y: 1270, size: 56, text: S.model.label, color: C.salmon, weight: 700, d: 0.7 }) +
    T({ y: 1420, size: 150, text: compact(r.tokens.total), color: C.salmon, weight: 900, family: DISPLAY, d: 0.8, cls: 'a pop' }) +
    r.models.slice(1, 4).map((m, i) => T({ y: 1560 + i * 56, size: 38, text: `${i + 2}. ${m.name} · ${pct(m.share)}${L.startsWith('fr') ? ' %' : '%'}`, color: C.muted, d: 0.9 + i * 0.08 })).join(''))]);

  // 5. Top prompts = top songs
  const ph = r.phrases;
  cards.push(['phrases', card('phrases', holo('c5', 0, 'top') +
    T({ x: 90, y: 560, size: 96, text: S.phrases.title, color: C.salmon, weight: 900, family: DISPLAY, anchor: 'start', d: 0.1 }) +
    (ph.length ? ph.map((p, i) => {
      const y = 740 + i * 200;
      const label = [...p.text].length > 20 ? [...p.text].slice(0, 19).join('').trimEnd() + '…' : p.text;
      return `<g class="a" style="--d:${0.25 + i * 0.12}s">` +
        T({ x: 90, y, size: 80, text: String(i + 1), color: C.salmon, weight: 900, family: DISPLAY, anchor: 'start', cls: '' }) +
        T({ x: 200, y, size: 76, text: `“${label}”`, color: C.salmon, weight: 900, family: BODY, anchor: 'start', max: 800, k: 0.56, cls: '' }) +
        T({ x: 200, y: y + 62, size: 44, text: fill(S.phrases.played, { n: int(p.count) }), color: C.salmonSoft, anchor: 'start', cls: '' }) + '</g>';
    }).join('') :
      Lines({ y: 1000, size: 90, text: S.phrases.empty, color: C.cream, weight: 900, family: DISPLAY, d: 0.3 }) +
      Lines({ y: 1300, size: 50, text: S.phrases.emptySub, color: C.salmonSoft, d: 0.5 })))]);

  // 6. Tools = top genres
  const tmax = Math.max(1, ...r.tools.map((t) => t.count));
  cards.push(['tools', card('tools', holo('c6', 1, 'edge') +
    T({ x: 90, y: 420, size: 96, text: S.tools.title, color: C.salmon, weight: 900, family: DISPLAY, anchor: 'start', max: 900, d: 0.1 }) +
    T({ x: 90, y: 500, size: 44, text: S.tools.sub, color: C.muted, anchor: 'start', d: 0.2 }) +
    r.tools.map((t, i) => {
      const y = 680 + i * 220, w = Math.max(40, (t.count / tmax) * 900);
      return `<g class="a" style="--d:${0.3 + i * 0.12}s">` +
        T({ x: 90, y, size: 60, text: t.name, color: C.cream, weight: 900, family: BODY, anchor: 'start', max: 900, cls: '' }) +
        `<rect class="bar" x="90" y="${y + 30}" width="${w.toFixed(0)}" height="56" rx="28" fill="${i === 0 ? C.salmon : '#3A3332'}"/>` +
        T({ x: 90 + w - 24, y: y + 72, size: 34, text: fill(S.tools.calls, { n: int(t.count) }), color: i === 0 ? C.bg : C.cream, weight: 700, anchor: w > 300 ? 'end' : 'start', cls: '', attrs: w > 300 ? '' : `dx="48"` }) + '</g>';
    }).join(''))]);

  // 7. Tokens
  const novels = r.tokens.output / 120000;
  const cacheShare = r.tokens.total ? r.tokens.cacheRead / r.tokens.total : 0;
  cards.push(['tokens', card('tokens', holo('c7', 2, 'corners') +
    T({ y: 620, size: 96, text: S.tokens.kicker, color: C.salmon, weight: 900, family: DISPLAY, d: 0.1 }) +
    T({ y: 900, size: 290, text: compact(r.tokens.total), color: C.salmon, weight: 900, family: DISPLAY, max: 1000, d: 0.25, cls: 'a pop' }) +
    (r.dna.mantra ? Lines({ y: 1140, size: 58, text: fill(S.tokens.mantra, { n: int(r.dna.mantra) }), color: C.salmonSoft, d: 0.5 }) : '') +
    Lines({ y: r.dna.mantra ? 1380 : 1160, size: 50, text: fill(S.tokens.novels, { novels: int(Math.max(1, novels)) }), color: C.cream, d: 0.65 }) +
    Lines({ y: r.dna.mantra ? 1560 : 1340, size: 40, text: fill(S.tokens.cache, { cache: pct(cacheShare) }), color: C.muted, d: 0.8 }))]);

  // 8. Clock
  const hmax = Math.max(1, ...r.time.hours);
  const bars = r.time.hours.map((v, h) => {
    const bh = Math.max(6, (v / hmax) * 260);
    return `<rect x="${90 + h * 37.5}" y="${1060 - bh}" width="28" height="${bh.toFixed(0)}" rx="6" fill="${h === r.time.peakHour ? C.salmon : '#3A3332'}"/>`;
  }).join('');
  const bestDate = r.time.bestDay.day ? new Intl.DateTimeFormat(L, { day: 'numeric', month: 'long' }).format(new Date(r.time.bestDay.day + 'T12:00:00')) : '—';
  const row = (y, label, value, d) => `<g class="a" style="--d:${d}s">` +
    T({ x: 90, y, size: 38, text: label.toUpperCase(), color: C.muted, weight: 700, anchor: 'start', ls: 3, cls: '' }) +
    T({ x: 90, y: y + 76, size: 62, text: value, color: C.cream, weight: 900, family: BODY, anchor: 'start', max: 900, cls: '' }) + '</g>';
  cards.push(['clock', card('clock', holo('c8', 3, 'edge') +
    T({ y: 330, size: 84, text: S.clock.kicker, color: C.salmon, weight: 900, family: DISPLAY, d: 0.1 }) +
    T({ y: 650, size: 280, text: S.hour(r.time.peakHour), color: C.salmon, weight: 900, family: DISPLAY, d: 0.2, cls: 'a pop' }) +
    `<g class="a" style="--d:.35s">${bars}</g>` +
    T({ x: 90, y: 1110, size: 30, text: '0', color: C.muted, anchor: 'start', cls: 'a', d: 0.4 }) +
    T({ x: 990, y: 1110, size: 30, text: '23', color: C.muted, anchor: 'end', cls: 'a', d: 0.4 }) +
    row(1260, S.clock.day, S.weekdays[r.time.peakWeekday], 0.5) +
    row(1440, S.clock.streak, fill(S.clock.streakVal, { n: int(r.time.streak) }), 0.6) +
    row(1620, S.clock.best, fill(S.clock.bestVal, { n: int(r.time.bestDay.prompts), date: bestDate }), 0.7))]);

  // 9. Prompt DNA
  const pc = L.startsWith('fr') ? ' %' : '%';
  const dnaRows = [
    [new Intl.NumberFormat(L, { maximumFractionDigits: 0 }).format(r.dna.avgWords), S.dna.avg, Math.min(1, r.dna.avgWords / 80)],
    [pct(r.dna.contextRate) + pc, S.dna.context, r.dna.contextRate],
    [pct(r.dna.questionRate) + pc, S.dna.questions, r.dna.questionRate],
    [pct(r.dna.goRate) + pc, S.dna.go, r.dna.goRate],
    [pct(r.dna.politeRate) + pc, S.dna.polite, r.dna.politeRate],
    [pct(r.dna.planRate) + pc, S.dna.plan, r.dna.planRate],
    [int(r.dna.interrupts), S.dna.interrupts, Math.min(1, r.dna.interruptRate * 5)],
  ];
  cards.push(['dna', card('dna', holo('c9', 0, 'edge') +
    T({ x: 90, y: 330, size: 92, text: S.dna.title, color: C.salmon, weight: 900, family: DISPLAY, anchor: 'start', max: 900, d: 0.1 }) +
    dnaRows.map(([v, label, x], i) => {
      const y = 520 + i * 182;
      return `<g class="a" style="--d:${0.2 + i * 0.09}s">` +
        T({ x: 90, y, size: 88, text: v, color: C.salmon, weight: 900, family: DISPLAY, anchor: 'start', max: 330, cls: '' }) +
        T({ x: 440, y: y - 20, size: 40, text: label, color: C.cream, anchor: 'start', max: 560, cls: '' }) +
        `<rect x="440" y="${y + 4}" width="550" height="12" rx="6" fill="#3A3332"/><rect class="bar" x="440" y="${y + 4}" width="${Math.max(12, x * 550).toFixed(0)}" height="12" rx="6" fill="${C.salmon}"/></g>`;
    }).join(''))]);

  // 10. Persona
  const [pn, tag, reason] = S.personas[r.persona];
  const reasonVal = {
    architect: pct(r.dna.planRate), speedrunner: pct(r.dna.shortRate), novelist: int(r.dna.avgWords),
    nightshift: pct(r.dna.nightRate), diplomat: pct(r.dna.politeRate), perfectionist: int(r.dna.interrupts + r.dna.mantra),
    conductor: int(r.dna.agentCalls), explorer: int(r.totals.projects), debugger: pct(r.dna.frustrationRate), builder: int(r.totals.prompts),
  }[r.persona];
  const reasonText = fill(S.persona.because, { reason: fill(reason, { v: reasonVal }) });
  const rw = Math.min(980, estW(reasonText, 38, 0.52) + 80);
  cards.push(['persona', card('persona', holo('c10', 1, 'full') +
    T({ y: 560, size: 60, text: S.persona.kicker, color: C.cream, weight: 700, d: 0.1 }) +
    burst(540, 800, 150, C.cream, 'a pop spin', 0.2) +
    Lines({ y: 1150, size: 150, text: pn, color: C.cream, weight: 900, family: DISPLAY, maxW: 980, gap: 1.05, d: 0.35, cls: 'a pop' }) +
    Lines({ y: 1430, size: 58, text: tag, color: C.cream, weight: 700, d: 0.55 }) +
    `<g class="a" style="--d:.75s"><rect x="${(540 - rw / 2).toFixed(0)}" y="1600" width="${rw.toFixed(0)}" height="80" rx="40" fill="${C.bg}" fill-opacity=".7"/>` +
    T({ y: 1653, size: 38, text: reasonText, color: C.salmonSoft, cls: '', max: rw - 60 }) + '</g>')]);

  // 11. Prompting age
  const tier = r.age < 13 ? 0 : r.age < 18 ? 1 : r.age < 30 ? 2 : r.age < 50 ? 3 : 4;
  cards.push(['age', card('age', holo('c11', 2, 'top') +
    T({ y: 620, size: 92, text: S.age.kicker, color: C.salmon, weight: 900, family: DISPLAY, max: 980, d: 0.1 }) +
    T({ y: 1080, size: 520, text: String(r.age), color: C.green, weight: 900, family: DISPLAY, d: 0.3, cls: 'a pop', attrs: num(String(r.age), 99) }) +
    T({ y: 1220, size: 110, text: S.age.unit, color: C.green, weight: 900, family: DISPLAY, d: 0.45 }) +
    Lines({ y: 1400, size: 56, text: S.age.tiers[tier], color: C.salmonSoft, d: 0.6 }) +
    Lines({ y: 1650, size: 32, text: S.age.how, color: C.muted, d: 0.8, maxW: 860 }))]);

  // 12. Outro: the one card people share
  const tiles = [
    [S.outro.prompts, int(r.totals.prompts)], [S.outro.days, int(r.totals.activeDays)],
    [S.outro.tokens, compact(r.tokens.total)], [S.outro.model, m0.name],
    [S.outro.persona, pn], [S.outro.age, `${r.age}`],
  ];
  cards.push(['outro', card('outro', holo('c12', 3, 'full') +
    `<rect x="60" y="180" width="960" height="1560" rx="48" fill="${C.bg}" fill-opacity=".82"/>` +
    burst(540, 330, 70, C.salmon, 'a pop spin', 0.1) +
    T({ y: 500, size: 84, text: fill(S.outro.title, { year }).trim(), color: C.salmon, weight: 900, family: DISPLAY, max: 880, d: 0.2 }) +
    tiles.map(([label, value], i) => {
      const x = i % 2 ? 580 : 130, y = 640 + Math.floor(i / 2) * 250;
      return `<g class="a" style="--d:${0.3 + i * 0.08}s">` +
        T({ x, y, size: 32, text: label.toUpperCase(), color: C.muted, weight: 700, anchor: 'start', ls: 3, max: 380, cls: '' }) +
        T({ x, y: y + 90, size: 70, text: value, color: C.cream, weight: 900, family: DISPLAY, anchor: 'start', max: 380, cls: '' }) + '</g>';
    }).join('') +
    T({ y: 1440, size: 36, text: S.outro.cta.toUpperCase(), color: C.salmon, weight: 700, ls: 4, d: 0.8 }) +
    `<g class="a" style="--d:.9s"><rect x="190" y="1480" width="700" height="110" rx="55" fill="${C.salmon}"/>` +
    T({ y: 1553, size: 50, text: 'npx prompt-wrapped', color: C.bg, weight: 700, family: MONO, cls: '' }) + '</g>' +
    Lines({ y: 1660, size: 26, text: S.outro.note, color: C.muted, d: 1, maxW: 820 }))]);

  return cards.map(([id, svg]) => ({ id, svg }));
}
