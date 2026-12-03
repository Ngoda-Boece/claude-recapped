// One self-contained HTML file: a story viewer + PNG export. No network calls.
import { esc } from './cards.js';

export function renderHtml(cards, S, { title, lang }) {
  const ui = S.ui;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>
*{box-sizing:border-box;margin:0}
html,body{height:100%;background:#0b0a0a;color:#FBEDE7;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;overflow:hidden}
.stage{height:100%;display:grid;place-items:center;padding:12px}
.story{position:relative;height:min(94vh,calc((100vw - 24px) * 16 / 9));aspect-ratio:9/16;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px #000c;background:#121212;user-select:none;-webkit-user-select:none}
.card{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .35s}
.card.on{opacity:1}
.card svg{width:100%;height:100%;display:block}
.bars{position:absolute;top:12px;left:12px;right:12px;display:flex;gap:5px;z-index:5}
.bars i{flex:1;height:4px;border-radius:2px;background:#ffffff40;overflow:hidden}
.bars i b{display:block;height:100%;width:0;background:#fff}
.bars i.done b{width:100%}
.hit{position:absolute;top:0;bottom:0;width:38%;z-index:4;cursor:pointer}
.hit.l{left:0}.hit.r{right:0;width:62%}
.tools{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);display:flex;gap:8px;z-index:9;flex-wrap:wrap;justify-content:center}
.tools button{font:600 13px/1 'Helvetica Neue',Arial,sans-serif;color:#FBEDE7;background:#1d1a1acc;border:1px solid #ffffff22;border-radius:999px;padding:10px 14px;cursor:pointer;backdrop-filter:blur(8px)}
.tools button:hover{border-color:#F59C8F;color:#F59C8F}
@media (max-width:700px){.tools{bottom:auto;top:auto;position:static;transform:none;margin-top:10px}.stage{grid-template-rows:1fr auto}}
.a{opacity:0}
.card.on .a{animation:rise .8s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,0s)}
.card.on .a.pop{animation-name:pop}
.card.on .a.spin{animation:pop .8s cubic-bezier(.2,.8,.2,1) both,spin 16s linear infinite;animation-delay:var(--d,0s),0s}
.card.on .a.blink{animation:rise .8s both,blink 1.6s 1.8s ease-in-out infinite}
.card.on .holo{animation:drift 9s ease-in-out infinite alternate}
.a,.holo{transform-box:fill-box;transform-origin:center}
.card.on .bar{animation:grow 1.1s cubic-bezier(.2,.8,.2,1) both;animation-delay:inherit;transform-box:fill-box;transform-origin:left}
@keyframes rise{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes pop{0%{opacity:0;transform:scale(.6)}70%{opacity:1;transform:scale(1.04)}100%{opacity:1;transform:none}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes blink{50%{opacity:.35}}
@keyframes grow{from{transform:scaleX(0)}to{transform:none}}
@keyframes drift{from{transform:translate(-30px,-20px) scale(1)}to{transform:translate(30px,25px) scale(1.08)}}
@media (prefers-reduced-motion:reduce){.card.on .a,.card.on .holo,.card.on .bar{animation:none!important;opacity:1}}
</style>
</head>
<body>
<div class="stage">
  <div class="story" id="story" aria-roledescription="carousel">
    <div class="bars">${cards.map(() => '<i><b></b></i>').join('')}</div>
    ${cards.map((c, i) => `<section class="card${i === 0 ? ' on' : ''}" data-id="${c.id}" aria-label="${i + 1}/${cards.length}">${c.svg}</section>`).join('\n    ')}
    <div class="hit l" aria-label="${esc(ui.prev)}"></div><div class="hit r" aria-label="${esc(ui.next)}"></div>
  </div>
  <div class="tools">
    <button id="play">⏸ ${esc(ui.pause)}</button>
    <button id="mask">🙈 ${esc(ui.hide)}</button>
    <button id="png">⬇ ${esc(ui.png)}</button>
    <button id="all">⬇ ${esc(ui.all)}</button>
  </div>
</div>
<script>
(() => {
  const DUR = 7000;
  const cards = [...document.querySelectorAll('.card')];
  const bars = [...document.querySelectorAll('.bars i')];
  let i = 0, t0 = performance.now(), paused = false, pausedAt = 0, masked = false;

  function countUp(card) {
    card.querySelectorAll('[data-final]').forEach((el) => {
      const final = el.dataset.final;
      const digits = final.replace(/\\D/g, '');
      if (!digits) return;
      const target = +digits, start = +el.dataset.count || 0, t = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - t) / 1300), e = 1 - Math.pow(1 - k, 3);
        const v = Math.round(start + (target - start) * e);
        el.textContent = k < 1 ? new Intl.NumberFormat(document.documentElement.lang).format(v) : final;
        if (k < 1 && card.classList.contains('on')) requestAnimationFrame(tick); else el.textContent = final;
      };
      requestAnimationFrame(tick);
    });
  }
  function show(n) {
    i = Math.max(0, Math.min(cards.length - 1, n));
    cards.forEach((c, k) => {
      if (k === i) { c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); } else c.classList.remove('on');
    });
    bars.forEach((b, k) => { b.classList.toggle('done', k < i); b.firstChild.style.width = k < i ? '100%' : '0'; });
    t0 = performance.now(); pausedAt = 0;
    countUp(cards[i]);
  }
  function loop(now) {
    if (!paused) {
      const k = (now - t0) / DUR;
      bars[i].firstChild.style.width = Math.min(100, k * 100) + '%';
      if (k >= 1) { if (i < cards.length - 1) show(i + 1); else setPaused(true); }
    }
    requestAnimationFrame(loop);
  }
  function setPaused(p) {
    if (p && !paused) pausedAt = performance.now();
    if (!p && paused) t0 += performance.now() - pausedAt;
    paused = p;
    document.getElementById('play').textContent = p ? '▶ ${esc(ui.play)}' : '⏸ ${esc(ui.pause)}';
  }
  document.querySelector('.hit.l').onclick = () => show(i - 1);
  document.querySelector('.hit.r').onclick = () => show(i + 1);
  document.getElementById('play').onclick = () => setPaused(!paused);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); show(i + 1); }
    else if (e.key === 'ArrowLeft') show(i - 1);
    else if (e.key === 'p') setPaused(!paused);
  });
  let sx = null;
  const story = document.getElementById('story');
  story.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  story.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) show(i + (e.clientX < sx ? 1 : -1)); sx = null; });

  document.getElementById('mask').onclick = (e) => {
    masked = !masked;
    document.querySelectorAll('.pv,.pvx').forEach((el) => { el.textContent = masked ? el.dataset.mask : el.dataset.real; });
    e.currentTarget.textContent = masked ? '👀 ${esc(ui.show)}' : '🙈 ${esc(ui.hide)}';
  };

  // Export: clone the SVG in its final state and paint it on a 1080×1920 canvas.
  function toPng(card) {
    const svg = card.querySelector('svg').cloneNode(true);
    svg.querySelectorAll('[data-final]').forEach((el) => { el.textContent = el.dataset.final; });
    const xml = new XMLSerializer().serializeToString(svg);
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
        c.getContext('2d').drawImage(img, 0, 0, 1080, 1920);
        c.toBlob((b) => res(b), 'image/png');
      };
      img.onerror = rej; img.src = url;
    });
  }
  async function save(k) {
    const blob = await toPng(cards[k]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'prompt-wrapped-' + String(k + 1).padStart(2, '0') + '-' + cards[k].dataset.id + '.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  document.getElementById('png').onclick = () => save(i);
  document.getElementById('all').onclick = async () => { for (let k = 0; k < cards.length; k++) { await save(k); await new Promise((r) => setTimeout(r, 300)); } };
  window.__wrapped = { show, toPng, count: cards.length };
  show(0);
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
}
