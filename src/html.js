// One self-contained HTML file: splash, terminal boot, story viewer, synthesized sound,
// confetti, PNG export and share. No network calls, no audio files: every sound is made
// with the Web Audio API at runtime.
import { esc } from './cards.js';
import { fill } from './i18n.js';

export function renderHtml(cards, S, { title, lang, boot }) {
  const ui = S.ui;
  const bootLines = [
    ui.boot[0],
    fill(ui.boot[1], { sessions: boot.sessions }),
    fill(ui.boot[2], { prompts: boot.prompts }),
    boot.phrase ? fill(ui.boot[3], { n: boot.phraseCount, phrase: boot.phrase }) : ui.bootNoPhrase,
    ui.boot[4],
  ];
  const J = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#141413">
<title>${esc(title)}</title>
<style>
:root{--ink:#141413;--cream:#F0EEE6;--ivory:#FAF9F5;--clay:#D97757;--amb:#F0EEE6;--serif:'Tiempos Headline','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;--sans:'Styrene B','Helvetica Neue',Helvetica,Arial,sans-serif;--mono:'JetBrains Mono','SFMono-Regular',Consolas,monospace;--ease:cubic-bezier(.2,.8,.2,1);--spring:cubic-bezier(.34,1.56,.64,1)}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}
html,body{height:100%;background:var(--ink);color:var(--cream);font-family:var(--sans);overflow:hidden;overscroll-behavior:none}
body::before{content:"";position:fixed;inset:-20%;background:radial-gradient(60% 50% at 50% 40%,var(--amb),transparent 70%);opacity:.38;transition:background 1s var(--ease);filter:blur(40px);pointer-events:none}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
:focus-visible{outline:3px solid var(--clay);outline-offset:3px;border-radius:12px}

/* splash + boot */
.screen{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:24px;transition:opacity .6s var(--ease),visibility .6s}
.screen.gone{opacity:0;visibility:hidden}
#splash{background:var(--cream);color:var(--ink)}
.sp-in{display:flex;flex-direction:column;align-items:center;gap:clamp(14px,3vh,28px);text-align:center;max-width:760px}
.sp-spark{width:clamp(80px,14vw,130px);animation:spin 14s linear infinite}
.sp-title{font-family:var(--serif);font-weight:400;font-size:clamp(44px,8.5vw,104px);line-height:.98;letter-spacing:-.02em}
.sp-title em{color:var(--clay)}
.sp-title span{display:inline-block;opacity:0;transform:translateY(.4em) rotate(4deg);filter:blur(6px);animation:word .9s var(--ease) forwards}
.sp-sub{font-size:clamp(16px,2.2vw,20px);color:#5f5e58;max-width:460px}
.go{position:relative;display:inline-flex;align-items:center;gap:12px;background:var(--ink);color:var(--cream);font-weight:700;font-size:clamp(17px,2.4vw,21px);padding:18px 30px;border-radius:999px;transition:transform .25s var(--spring),box-shadow .25s;box-shadow:0 10px 0 -2px #00000030}
.go:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 16px 30px -8px #00000055}
.go:active{transform:scale(.95)}
.go::after{content:"";position:absolute;inset:-6px;border-radius:inherit;border:2px solid var(--clay);opacity:0;animation:ring 2s 1.4s var(--ease) infinite}
.sp-hint{font-family:var(--mono);font-size:13px;color:#7b7a73;display:flex;gap:8px;align-items:center}
.eq{display:inline-flex;gap:2px;align-items:flex-end;height:14px}.eq i{width:3px;background:var(--clay);animation:eq .9s ease-in-out infinite}.eq i:nth-child(2){animation-delay:.2s}.eq i:nth-child(3){animation-delay:.4s}
#boot{background:var(--ink);font-family:var(--mono);color:var(--cream)}
.term{width:min(640px,100%);font-size:clamp(15px,2.6vw,19px);line-height:1.9}
.term p{white-space:pre-wrap;min-height:1.9em}
.term p.ok::before{content:"› ";color:var(--clay)}
.term .cur{display:inline-block;width:.6em;height:1.1em;background:var(--clay);vertical-align:-.2em;animation:blink 1s steps(1) infinite}

/* stage */
.stage{position:fixed;inset:0;display:grid;grid-template-columns:1fr auto 1fr;grid-template-rows:minmax(0,1fr);align-items:center;gap:clamp(8px,3vw,48px);padding:max(16px,env(safe-area-inset-top)) 16px 88px}
.wrap{grid-column:2;perspective:1400px;height:100%;display:grid;place-items:center}
.story{position:relative;height:min(100%,calc((100vw - 32px)*16/9));aspect-ratio:9/16;border-radius:26px;overflow:hidden;background:var(--amb);transition:background .5s,transform .25s ease-out;box-shadow:0 40px 90px -20px #000c,0 0 0 1px #ffffff14;transform-style:preserve-3d;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.story::after{content:"";position:absolute;inset:0;background:radial-gradient(420px 320px at var(--gx,50%) var(--gy,30%),#ffffff14,transparent 60%);pointer-events:none;z-index:6;mix-blend-mode:overlay}
.card{position:absolute;inset:0;visibility:hidden}
.card.on,.card.out{visibility:visible}
.card.on{animation:cin .6s var(--ease) both}
.card.out{animation:cout .5s var(--ease) both}
.back .card.on{animation-name:cinb}.back .card.out{animation-name:coutb}
.card svg{width:100%;height:100%;display:block}
.bars{position:absolute;top:10px;left:12px;right:12px;display:flex;gap:4px;z-index:7}
.bars i{flex:1;height:4px;border-radius:2px;background:#14141333;overflow:hidden;backdrop-filter:blur(2px)}
.dark .bars i{background:#f0eee633}
.bars b{display:block;height:100%;width:0;background:var(--ink)}
.dark .bars b{background:var(--cream)}
.story{cursor:pointer}
canvas.fx{position:absolute;inset:0;width:100%;height:100%;z-index:8;pointer-events:none}
.nav{grid-row:1;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:#f0eee612;border:1px solid #f0eee626;transition:transform .3s var(--spring),background .2s;font-size:26px}
.nav:hover{background:var(--clay);color:var(--ink)}
.nav:active{transform:scale(.9)!important}
.nav.p{grid-column:1;justify-self:end}.nav.n{grid-column:3;justify-self:start}
.dock{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:6px;padding:6px;border-radius:999px;background:#1c1c1bd9;border:1px solid #f0eee61f;backdrop-filter:blur(14px);z-index:20;max-width:calc(100vw - 24px);overflow-x:auto;scrollbar-width:none}
.dock button{display:flex;align-items:center;gap:8px;white-space:nowrap;font-size:14px;font-weight:600;padding:10px 14px;border-radius:999px;transition:background .2s,transform .2s var(--spring),color .2s}
.dock button:hover{background:#f0eee61a}.dock button:active{transform:scale(.92)}
.dock button[aria-pressed=true]{background:var(--clay);color:var(--ink)}
.dock svg{width:18px;height:18px;flex:none}
.toast{position:fixed;left:50%;top:22px;transform:translate(-50%,-140%);opacity:0;visibility:hidden;background:var(--cream);color:var(--ink);font-weight:600;padding:12px 18px;border-radius:14px;z-index:40;transition:transform .45s var(--spring);box-shadow:0 14px 40px -10px #000a;max-width:calc(100vw - 32px);text-align:center}
.toast.on{transform:translate(-50%,0);opacity:1;visibility:visible}
.kbd{position:fixed;right:20px;bottom:24px;font-family:var(--mono);font-size:12px;color:#f0eee666;z-index:10}

/* in-card motion (only while visible; exported PNGs never see this CSS) */
.a{opacity:0}
.card.on .a{animation:rise .8s var(--ease) both;animation-delay:calc(var(--d,0s) + .15s)}
.card.on .a.pop{animation-name:pop;animation-timing-function:var(--spring)}
.card.on .a.slide{animation-name:slide}
.card.on .a.stamp{animation:stamp .5s var(--spring) both;animation-delay:calc(var(--d,0s) + .15s)}
.card.on .a.draw{opacity:1;stroke-dasharray:1;animation:draw .9s var(--ease) both;animation-delay:calc(var(--d,0s) + .15s)}
.card.on .a.print{animation:print 1.4s steps(14) both;animation-delay:calc(var(--d,0s) + .15s)}
.card.on .a.float{animation:pop .9s var(--spring) both,float 6s ease-in-out 1s infinite alternate}
.card.on .a.flicker{animation:pop .7s var(--spring) both,flick 1.2s ease-in-out .8s infinite alternate}
.card.on .a.spin{animation:pop .8s var(--spring) both,spin 18s linear infinite;animation-delay:calc(var(--d,0s) + .15s),0s}
.card.on .spin.slow{animation:spin 6s linear infinite}
.card.on .a.spin.fast{animation:pop .6s var(--spring) both,spin 1.2s linear infinite}
.card.on .a.rv{animation:reveal .7s var(--spring) both;animation-delay:var(--d)}
.card.on .qm{animation:qm var(--rv,1.7s) ease-in both}
.card.on .bar{animation:grow 1.1s var(--ease) both;animation-delay:inherit}
.a,.spin,.bar,.qm{transform-box:fill-box;transform-origin:center}
.bar{transform-origin:left}.bar.up{transform-origin:bottom}
@keyframes rise{from{opacity:0;transform:translateY(46px);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}
@keyframes slide{from{opacity:0;transform:translateX(-60px)}to{opacity:1;transform:none}}
@keyframes pop{0%{opacity:0;transform:scale(.4) rotate(-8deg)}100%{opacity:1;transform:none}}
@keyframes stamp{0%{opacity:0;transform:scale(2.4) rotate(12deg)}100%{opacity:1;transform:none}}
@keyframes reveal{0%{opacity:0;transform:scale(.3);filter:blur(14px)}100%{opacity:1;transform:none;filter:none}}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes print{from{opacity:1;clip-path:inset(0 0 100% 0)}to{opacity:1;clip-path:inset(0 0 0 0)}}
@keyframes grow{from{transform:scaleX(0)}to{transform:none}}
.bar.up{animation-name:growy!important}@keyframes growy{from{transform:scaleY(0)}to{transform:none}}
@keyframes float{from{transform:translate(-10px,-8px) rotate(-2deg)}to{transform:translate(12px,10px) rotate(3deg)}}
@keyframes flick{from{transform:scale(1) translateY(0)}to{transform:scale(1.06,1.12) translateY(-10px)}}
@keyframes qm{0%{opacity:1;transform:none}15%{transform:rotate(-8deg)}30%{transform:rotate(8deg)}45%{transform:rotate(-10deg)}60%{transform:rotate(10deg)}75%{transform:rotate(-12deg) scale(1.05)}92%{opacity:1;transform:scale(1.1)}100%{opacity:0;transform:scale(.2)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes cin{from{opacity:0;transform:translateX(9%) scale(1.04) rotateY(-10deg)}to{opacity:1;transform:none}}
@keyframes cout{to{opacity:0;transform:translateX(-12%) scale(.92) rotateY(12deg)}}
@keyframes cinb{from{opacity:0;transform:translateX(-9%) scale(1.04) rotateY(10deg)}to{opacity:1;transform:none}}
@keyframes coutb{to{opacity:0;transform:translateX(12%) scale(.92) rotateY(-12deg)}}
@keyframes word{to{opacity:1;transform:none;filter:none}}
@keyframes ring{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(1.25)}}
@keyframes blink{50%{opacity:0}}
@keyframes eq{0%,100%{height:3px}50%{height:14px}}

/* phones: the story is the screen */
@media (max-width:640px){
  .stage{display:block;padding:0}
  .wrap{position:fixed;inset:0;perspective:none}
  .story{position:absolute;inset:0;height:100%;width:100%;aspect-ratio:auto;border-radius:0;box-shadow:none}
  .card svg{height:calc(100% - 74px - env(safe-area-inset-bottom))}
  .nav,.kbd{display:none}
  .dock{bottom:max(10px,env(safe-area-inset-bottom));background:#141413b3}
  .dock .lbl{display:none}
  .bars{top:max(10px,env(safe-area-inset-top))}
}
@media (max-height:560px) and (min-width:641px){.stage{padding-bottom:76px}.kbd{display:none}}
@media (hover:none){.kbd{display:none}}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}
  .card.on .a{opacity:1}
}
</style>
</head>
<body>
<section class="screen" id="splash" aria-label="${esc(S.brand)}">
  <div class="sp-in">
    <svg class="sp-spark" viewBox="-60 -60 120 120" aria-hidden="true"><g stroke="#D97757" stroke-width="9" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, r2 = i % 3 === 0 ? 54 : i % 2 ? 40 : 47; return `<line x1="${(Math.cos(a) * 9).toFixed(1)}" y1="${(Math.sin(a) * 9).toFixed(1)}" x2="${(Math.cos(a) * r2).toFixed(1)}" y2="${(Math.sin(a) * r2).toFixed(1)}"/>`; }).join('')}</g></svg>
    <h1 class="sp-title">${(lang === 'fr' ? 'Ton année avec Claude, <em>recapped.</em>' : 'Your year with Claude, <em>recapped.</em>').split(' ').map((w, i) => `<span style="animation-delay:${0.1 + i * 0.09}s">${w}</span>`).join(' ')}</h1>
    <p class="sp-sub">${esc(lang === 'fr' ? 'Claude a lu tout ce que tu as tapé. Il a des choses à te dire.' : 'Claude read everything you typed. It has notes.')}</p>
    <button class="go" id="go" autofocus>${esc(ui.start)} <span aria-hidden="true">▸</span></button>
    <p class="sp-hint"><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>${esc(ui.soundHint)}</p>
  </div>
</section>
<section class="screen gone" id="boot" aria-live="polite"><div class="term" id="term"></div></section>

<main class="stage" id="stage" aria-roledescription="carousel">
  <button class="nav p" id="prev" aria-label="${esc(ui.prev)}">←</button>
  <div class="wrap"><div class="story" id="story">
    <div class="bars">${cards.map(() => '<i><b></b></i>').join('')}</div>
    ${cards.map((c, i) => `<section class="card" data-id="${c.id}" aria-label="${i + 1}/${cards.length}">${c.svg}</section>`).join('\n    ')}
    <canvas class="fx" id="fx"></canvas>
  </div></div>
  <button class="nav n" id="next" aria-label="${esc(ui.next)}">→</button>
</main>
<nav class="dock" aria-label="controls">
  <button id="bPlay" aria-label="${esc(ui.pause)}"><svg viewBox="0 0 24 24" fill="currentColor"><path id="iPlay" d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg><span class="lbl" id="lPlay">${esc(ui.pause)}</span></button>
  <button id="bSnd" aria-pressed="true" aria-label="${esc(ui.sound)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path id="iWave" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg><span class="lbl">${esc(ui.sound)}</span></button>
  <button id="bMus" aria-pressed="true" aria-label="${esc(ui.music)}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 17.5a2.5 2.5 0 1 1-2-2.45V5l11-2v12.5a2.5 2.5 0 1 1-2-2.45V7.3L9 8.6z"/></svg><span class="lbl">${esc(ui.music)}</span></button>
  <button id="bMask" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span class="lbl" id="lMask">${esc(ui.hide)}</span></button>
  <button id="bPng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span class="lbl">${esc(ui.png)}</span></button>
  <button id="bAll"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg><span class="lbl">${esc(ui.all)}</span></button>
  <button id="bShare" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/></svg><span class="lbl">${esc(ui.share)}</span></button>
</nav>
<div class="kbd">← → · space · M · P · H</div>
<div class="toast" id="toast" role="status"></div>

<script>
(() => {
'use strict';
const UI = ${J(ui)};
const BOOT = ${J(bootLines)};
const LANG = document.documentElement.lang;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

/* ------------------------------------------------------------------ sound
   Everything is synthesized: no files, no network. */
const A = {
  ctx: null, out: null, sfx: null, mus: null, on: true, music: true, noise: null, timer: null,
  init() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ctx = this.ctx = new C();
    this.out = ctx.createDynamicsCompressor(); this.out.connect(ctx.destination);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.out);
    this.mus = ctx.createGain(); this.mus.gain.value = 0.0; this.mus.connect(this.out);
    const len = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  ok() { return this.ctx && this.on; },
  env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); },
  tone(f, dur, { type = 'sine', vol = 0.3, to = 0, at = 0, dest } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    this.env(g, t, 0.005, vol, dur); o.connect(g).connect(dest || this.sfx); o.start(t); o.stop(t + dur + 0.05);
  },
  hiss(dur, { type = 'bandpass', f = 1200, to = 0, q = 1, vol = 0.3, at = 0, a = 0.005, dest } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at;
    const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = c.createGain(); this.env(g, t, a, vol, dur);
    s.connect(fl).connect(g).connect(dest || this.sfx); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  key() { if (!this.ok()) return; this.hiss(0.03, { type: 'highpass', f: 2500 + Math.random() * 2000, vol: 0.12 }); this.tone(140 + Math.random() * 60, 0.025, { type: 'square', vol: 0.03 }); },
  whoosh(back) { if (!this.ok()) return; this.hiss(0.42, { f: back ? 2600 : 380, to: back ? 380 : 2600, q: 1.4, vol: 0.22, a: 0.12 }); },
  pop() { if (!this.ok()) return; this.tone(420, 0.1, { to: 1050, vol: 0.22 }); this.tone(1400, 0.04, { type: 'triangle', vol: 0.06, at: 0.02 }); },
  tick(i = 0) { if (!this.ok()) return; this.tone(820 + (i % 24) * 34, 0.035, { type: 'triangle', vol: 0.09 }); },
  scribble() { if (!this.ok()) return; for (let i = 0; i < 6; i++) this.hiss(0.09, { f: 2200 + Math.random() * 1600, q: 3, vol: 0.08, at: i * 0.11 }); },
  stamp() { if (!this.ok()) return; this.tone(150, 0.22, { to: 45, vol: 0.7 }); this.hiss(0.14, { type: 'lowpass', f: 900, vol: 0.5 }); },
  print() { if (!this.ok()) return; for (let i = 0; i < 26; i++) this.hiss(0.025, { type: 'bandpass', f: 3200, q: 4, vol: 0.13, at: 0.1 + i * 0.05 }); this.tone(90, 1.4, { type: 'sawtooth', vol: 0.025, at: 0.1 }); },
  ui() { if (!this.ok()) return; this.tone(660, 0.05, { type: 'triangle', vol: 0.08 }); },
  hover() { if (!this.ok()) return; this.tone(1200, 0.025, { type: 'sine', vol: 0.03 }); },
  drumroll(sec) {
    if (!this.ok()) return; let t = 0, i = 0;
    while (t < sec) { const k = t / sec; this.hiss(0.07, { type: 'highpass', f: 1500, vol: 0.06 + k * 0.22, at: t }); this.tone(200, 0.04, { type: 'triangle', vol: 0.04 + k * 0.08, at: t }); t += 0.12 - 0.085 * k; i++; }
  },
  tada() {
    if (!this.ok()) return;
    this.hiss(1.6, { type: 'highpass', f: 6000, vol: 0.28 }); this.tone(110, 0.3, { to: 50, vol: 0.6 });
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { this.tone(f, 1.1, { type: 'triangle', vol: 0.12, at: i * 0.06 }); this.tone(f * 2, 0.5, { type: 'sine', vol: 0.03, at: i * 0.06 }); });
  },
  boom() { if (!this.ok()) return; this.tone(80, 0.6, { to: 35, vol: 0.5 }); this.hiss(0.5, { type: 'lowpass', f: 400, vol: 0.3 }); },
  // Lo-fi loop: kick, rim, hats and a Fmaj7–Em7–Dm7–Cmaj7 pad at 86 bpm.
  startMusic() {
    if (!this.ctx || this.timer) return;
    const c = this.ctx, spb = 60 / 86, step = spb / 2;
    const chords = [[174.6, 220, 261.6, 329.6], [164.8, 196, 246.9, 293.7], [146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]];
    let next = c.currentTime + 0.1, n = 0;
    this.mus.gain.cancelScheduledValues(c.currentTime); this.mus.gain.setTargetAtTime(this.music && this.on ? 0.55 : 0, c.currentTime, 0.8);
    const sched = () => {
      while (next < c.currentTime + 0.25) {
        const at = next - c.currentTime, beat = n % 8;
        if (beat === 0 || beat === 5) this.tone(130, 0.28, { to: 42, vol: 0.5, at, dest: this.mus });
        if (beat === 2 || beat === 6) this.hiss(0.09, { f: 1800, q: 2, vol: 0.12, at, dest: this.mus });
        this.hiss(0.03, { type: 'highpass', f: 7000, vol: beat % 2 ? 0.03 : 0.05, at, dest: this.mus });
        if (n % 16 === 0) {
          const ch = chords[(n / 16) % 4];
          ch.forEach((f) => { this.tone(f, step * 15.5, { type: 'triangle', vol: 0.035, at, dest: this.mus }); this.tone(f * 1.003, step * 15.5, { type: 'sine', vol: 0.025, at, dest: this.mus }); });
          this.tone(ch[0] / 2, step * 7.5, { type: 'sine', vol: 0.12, at, dest: this.mus });
          this.tone(ch[0] / 2, step * 7.5, { type: 'sine', vol: 0.1, at: at + step * 8, dest: this.mus });
        }
        next += step; n++;
      }
    };
    this.timer = setInterval(sched, 60); sched();
  },
  duck(on) { if (!this.ctx) return; this.mus.gain.setTargetAtTime(on ? 0.12 : (this.music && this.on ? 0.55 : 0), this.ctx.currentTime, 0.15); },
  setOn(v) { this.on = v; if (this.ctx) { this.sfx.gain.setTargetAtTime(v ? 0.9 : 0, this.ctx.currentTime, 0.05); this.duck(false); } },
  setMusic(v) { this.music = v; this.duck(false); },
};
const vibe = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ------------------------------------------------------------------ confetti */
const fx = $('#fx'), g = fx.getContext('2d');
let parts = [], fxRun = false;
function sizeFx() { const r = fx.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); fx.width = r.width * d; fx.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); }
function confetti(n = 140) {
  if (reduce) return; sizeFx();
  const r = fx.getBoundingClientRect(), cols = ['#D97757', '#F0EEE6', '#D4A27F', '#788C5D', '#6A9BCC', '#141413'];
  for (let i = 0; i < n; i++) parts.push({ x: r.width / 2, y: r.height * 0.55, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 15 - 5, s: 5 + Math.random() * 9, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length], sh: i % 3, life: 0 });
  if (!fxRun) { fxRun = true; requestAnimationFrame(tickFx); }
}
function tickFx() {
  const r = fx.getBoundingClientRect(); g.clearRect(0, 0, r.width, r.height);
  parts = parts.filter((p) => p.life < 220 && p.y < r.height + 40);
  for (const p of parts) {
    p.vy += 0.38; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
    g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
    if (p.sh === 0) g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    else if (p.sh === 1) { g.beginPath(); g.arc(0, 0, p.s / 3, 0, 7); g.fill(); }
    else { g.strokeStyle = p.c; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-p.s / 2, 0); g.lineTo(p.s / 2, 0); g.moveTo(0, -p.s / 2); g.lineTo(0, p.s / 2); g.stroke(); }
    g.restore();
  }
  if (parts.length) requestAnimationFrame(tickFx); else { fxRun = false; g.clearRect(0, 0, r.width, r.height); }
}

/* ------------------------------------------------------------------ story */
const story = $('#story'), cards = [...document.querySelectorAll('.card')], bars = [...document.querySelectorAll('.bars b')];
const DUR = 7600;
let i = -1, t0 = 0, paused = false, held = false, pausedAt = 0, timers = [], started = false, ended = false;
const DARK = { ink: 1, olive: 1 };
const fmt = (v) => new Intl.NumberFormat(LANG).format(v);

function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); }
function delayOf(el) { const m = (el.getAttribute('style') || '').match(/--d:\\s*([\\d.]+)s/); return m ? parseFloat(m[1]) : 0; }

function countUp(el, wait) {
  const final = el.dataset.final, digits = final.replace(/\\D/g, '');
  if (!digits || digits.length > 9) return;
  const to = +digits, from = el.dataset.from ? +el.dataset.from : 0, dur = Math.min(1500, 500 + Math.abs(to - from) * 25);
  el.textContent = fmt(from);
  later(() => {
    const t = performance.now(); let last = -1, k = 0;
    const step = (now) => {
      const p = Math.min(1, (now - t) / dur), e = 1 - Math.pow(1 - p, 3), v = Math.round(from + (to - from) * e);
      if (v !== last) { el.textContent = fmt(v); if (now - (step.lt || 0) > 55) { A.tick(k++); step.lt = now; } last = v; }
      if (p < 1 && el.closest('.card').classList.contains('on')) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  }, wait * 1000 + 150);
}

function show(n, dir = 1) {
  n = Math.max(0, Math.min(cards.length - 1, n));
  if (n === i) return;
  timers.forEach(clearTimeout); timers = [];
  const prev = cards[i];
  story.classList.toggle('back', dir < 0);
  if (prev) { prev.classList.remove('on'); prev.classList.add('out'); setTimeout(() => prev.classList.remove('out'), 520); }
  i = n; ended = false;
  const c = cards[i], svg = c.querySelector('svg');
  void c.offsetWidth; c.classList.add('on');
  const theme = svg.dataset.theme, bg = svg.dataset.bg;
  document.documentElement.style.setProperty('--amb', bg);
  story.classList.toggle('dark', !!DARK[theme]);
  document.querySelector('meta[name=theme-color]').content = bg;
  bars.forEach((b, k) => { b.style.width = k < i ? '100%' : '0'; });
  t0 = performance.now(); pausedAt = 0;
  A.whoosh(dir < 0); vibe(8);
  // sounds that follow the choreography
  c.querySelectorAll('[data-sfx]').forEach((el) => { const s = el.dataset.sfx; later(() => A[s] && A[s](), (delayOf(el) + 0.15) * 1000); });
  c.querySelectorAll('[data-final]').forEach((el) => countUp(el, delayOf(el)));
  const rv = parseFloat(svg.dataset.reveal || 0);
  if (rv) {
    c.style.setProperty('--rv', rv + 's');
    A.duck(true); A.drumroll(rv);
    later(() => { A.tada(); A.duck(false); confetti(); vibe([30, 40, 80]); }, rv * 1000 + 120);
  }
  if (c.dataset.id === 'receipt') later(() => confetti(90), 1900);
}
function next() { if (i < cards.length - 1) show(i + 1, 1); else { ended = true; A.boom(); toast('🎉 ' + UI.replay + ' ↺'); } }
function prev() { show(i - 1, -1); }

function loop(now) {
  if (started && !paused && !held && !ended) {
    const rv = parseFloat(cards[i].querySelector('svg').dataset.reveal || 0);
    const k = (now - t0) / (DUR + rv * 1000);
    bars[i].style.width = Math.min(100, k * 100) + '%';
    if (k >= 1) next();
  }
  requestAnimationFrame(loop);
}
function setPaused(p) {
  if (p && !paused) pausedAt = performance.now();
  if (!p && paused && pausedAt) t0 += performance.now() - pausedAt;
  paused = p;
  $('#iPlay').setAttribute('d', p ? 'M8 5v14l11-7z' : 'M7 5h3v14H7zM14 5h3v14h-3z');
  $('#lPlay').textContent = p ? UI.play : UI.pause;
  $('#bPlay').setAttribute('aria-label', p ? UI.play : UI.pause);
}

/* tap zones, hold-to-pause, swipe */
let downAt = 0, sx = 0, sy = 0, holdT = 0, holdStart = 0;
story.addEventListener('pointerdown', (e) => {
  downAt = performance.now(); sx = e.clientX; sy = e.clientY;
  holdT = setTimeout(() => { held = true; holdStart = performance.now(); story.style.transform = 'scale(.985)'; A.duck(true); }, 220);
});
const release = (e) => {
  clearTimeout(holdT);
  if (held) { held = false; t0 += performance.now() - holdStart; story.style.transform = ''; A.duck(false); return; }
  if (!downAt) return;
  const dx = e.clientX - sx, dy = e.clientY - sy; downAt = 0;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev();
  if (ended && i === cards.length - 1) return show(0, -1);
  const r = story.getBoundingClientRect();
  (e.clientX - r.left < r.width / 3) ? prev() : next();
};
story.addEventListener('pointerup', release);
story.addEventListener('pointercancel', () => { clearTimeout(holdT); held = false; story.style.transform = ''; });
story.addEventListener('contextmenu', (e) => e.preventDefault());

/* desktop: 3D tilt + light follows the cursor */
if (matchMedia('(hover:hover) and (pointer:fine) and (min-width:641px)').matches && !reduce) {
  let tx = 0, ty = 0, cx = 0, cy = 0;
  addEventListener('pointermove', (e) => {
    const r = story.getBoundingClientRect();
    tx = ((e.clientX - (r.left + r.width / 2)) / innerWidth) * 10; ty = ((e.clientY - (r.top + r.height / 2)) / innerHeight) * -10;
    story.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%'); story.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
  });
  (function tilt() { cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08; if (!held) story.style.transform = 'rotateY(' + cx.toFixed(2) + 'deg) rotateX(' + cy.toFixed(2) + 'deg)'; requestAnimationFrame(tilt); })();
  document.querySelectorAll('.nav').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.35 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.35 + 'px)'; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
}
$('#prev').onclick = () => { A.ui(); prev(); };
$('#next').onclick = () => { A.ui(); next(); };

/* dock */
const toastEl = $('#toast'); let toastT = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); }
document.querySelectorAll('.dock button,.nav').forEach((b) => b.addEventListener('pointerenter', () => A.hover()));
$('#bPlay').onclick = () => { A.ui(); setPaused(!paused); };
$('#bSnd').onclick = (e) => { A.setOn(!A.on); e.currentTarget.setAttribute('aria-pressed', A.on); $('#iWave').style.opacity = A.on ? 1 : 0; A.ui(); };
$('#bMus').onclick = (e) => { A.setMusic(!A.music); e.currentTarget.setAttribute('aria-pressed', A.music); A.ui(); };
let masked = false;
$('#bMask').onclick = (e) => {
  masked = !masked; A.pop();
  document.querySelectorAll('.pv,.pvx').forEach((el) => { el.textContent = masked ? el.dataset.mask : el.dataset.real; });
  e.currentTarget.setAttribute('aria-pressed', masked); $('#lMask').textContent = masked ? UI.show : UI.hide;
};

/* export: the card's SVG in its final state, painted on a 1080×1920 canvas */
function toPng(card) {
  const svg = card.querySelector('svg').cloneNode(true);
  svg.querySelectorAll('[data-final]').forEach((el) => { el.textContent = el.dataset.final; });
  svg.querySelectorAll('.qm').forEach((el) => el.remove());
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; c.getContext('2d').drawImage(img, 0, 0, 1080, 1920); c.toBlob(res, 'image/png'); };
    img.onerror = rej; img.src = url;
  });
}
const fname = (k) => 'claude-recapped-' + String(k + 1).padStart(2, '0') + '-' + cards[k].dataset.id + '.png';
async function save(k) {
  const blob = await toPng(cards[k]), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = fname(k); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
$('#bPng').onclick = async () => { A.stamp(); try { await save(i); toast('📸 ' + UI.saved); } catch { toast(UI.failed); } };
$('#bAll').onclick = async () => { A.print(); let ok = 0; for (let k = 0; k < cards.length; k++) { try { await save(k); ok++; } catch {} await new Promise((r) => setTimeout(r, 250)); } toast(ok ? '📸 ×' + ok : UI.failed); };
if (navigator.canShare) {
  try { if (navigator.canShare({ files: [new File([new Blob()], 'x.png', { type: 'image/png' })] })) $('#bShare').hidden = false; } catch {}
}
$('#bShare').onclick = async () => {
  try { const blob = await toPng(cards[i]); await navigator.share({ files: [new File([blob], fname(i), { type: 'image/png' })], text: '#clauderecapped' }); } catch {}
};

/* keyboard + an easter egg for people who type "continue" a lot */
let typed = '';
document.addEventListener('keydown', (e) => {
  if (!started) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); } return; }
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
  else if (e.key === 'ArrowLeft') prev();
  else if (e.key === 'p' || e.key === 'P') setPaused(!paused);
  else if (e.key === 'm' || e.key === 'M') $('#bSnd').click();
  else if (e.key === 'h' || e.key === 'H') $('#bMask').click();
  else if (e.key === 's' || e.key === 'S') $('#bPng').click();
  if (e.key.length === 1) {
    typed = (typed + e.key.toLowerCase()).slice(-8);
    if (typed === 'continue') { typed = ''; toast(UI.egg); A.tada(); confetti(60); }
  }
});

/* splash → terminal boot → story */
function boot() {
  const term = $('#term'), screen = $('#boot');
  screen.classList.remove('gone'); $('#splash').classList.add('gone');
  let li = 0;
  const line = () => {
    if (li >= BOOT.length) { setTimeout(() => { screen.classList.add('gone'); begin(); }, 650); return; }
    const p = document.createElement('p'); if (li) p.className = 'ok'; term.appendChild(p);
    const txt = BOOT[li++], cur = document.createElement('span'); cur.className = 'cur';
    let k = 0;
    const type = () => {
      p.textContent = txt.slice(0, k); p.appendChild(cur);
      if (k++ < txt.length) { if (k % 2) A.key(); setTimeout(type, reduce ? 0 : 16 + Math.random() * 26); }
      else { cur.remove(); if (li === BOOT.length) A.pop(); setTimeout(line, li === 1 ? 380 : 300); }
    };
    type();
  };
  line();
}
function begin() { started = true; A.startMusic(); show(0); requestAnimationFrame(loop); }
function start() {
  if (started || $('#splash').classList.contains('gone')) return;
  A.init(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume();
  A.pop(); vibe(12); boot();
}
$('#go').onclick = start;
addEventListener('resize', () => { if (fxRun) sizeFx(); });
window.__recap = { show: (k) => { if (!started) { started = true; $('#splash').classList.add('gone'); requestAnimationFrame(loop); } show(k, 1); }, toPng, count: cards.length, pause: setPaused };
})();
</script>
</body>
</html>`;
}
