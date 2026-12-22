// Turns raw events into the numbers and the "quali" read of a year.
import os from 'node:os';

const DAY = 86400000;

export function localDay(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Sub-folders that belong to a bigger project: src/, apps/web/, backend/...
const INNER = new Set(['src', 'app', 'apps', 'lib', 'web', 'api', 'server', 'client', 'frontend', 'backend',
  'packages', 'scripts', 'test', 'tests', 'docs', 'public', 'components', 'pages', 'functions', 'worker', 'workers']);
const NOT_A_PROJECT = new Set(['~', '~/.claude', 'tmp', '?']);

export function projectName(cwd, home = os.homedir()) {
  const norm = String(cwd || '').replace(/\\/g, '/').replace(/\/+$/, '');
  if (!norm) return '?';
  const h = home.replace(/\\/g, '/').replace(/\/+$/, '');
  if (norm.toLowerCase() === h.toLowerCase()) return '~';
  if (/\/\.claude(\/|$)/i.test(norm)) return '~/.claude';
  if (/\/(tmp|temp)(\/|$)/i.test(norm)) return 'tmp';
  const parts = norm.split('/');
  let i = parts.length - 1;
  while (i > 1 && (INNER.has(parts[i].toLowerCase()) || INNER.has(parts[i - 1].toLowerCase()))) i--;
  return parts[i] || norm;
}

export function modelLabel(id) {
  // claude-opus-5-5 -> Opus 5.5 ; claude-3-5-sonnet-20241022 -> Sonnet 3.5
  const s = String(id).replace(/^claude-/, '').replace(/-\d{8}$/, '').replace(/\[.*\]$/, '');
  const fam = s.match(/(opus|sonnet|haiku|fable|mythos)/i);
  const nums = s.replace(/(opus|sonnet|haiku|fable|mythos)/i, '').match(/\d+/g) || [];
  if (!fam) return s;
  const name = fam[1][0].toUpperCase() + fam[1].slice(1).toLowerCase();
  return nums.length ? `${name} ${nums.slice(0, 2).join('.')}` : name;
}

export function normalizePrompt(t) {
  return t.toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/^[\s"'`]+|[\s.!?…,;:"'`]+$/g, '')
    .trim();
}

export const wordCount = (t) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

const RE = {
  polite: /\b(please|pls|plz|thanks|thank you|thx|merci|stp|svp|s'il (?:te|vous) pla[iî]t|por favor|gracias|danke|bitte|grazie|obrigad[oa])\b/i,
  mantra: /(make no mistakes|no mistakes|don'?t make (?:any )?mistakes|sans (?:faire d'|aucune )?erreurs?|ne fais (?:pas|aucune) d'?erreurs?|be careful|fais attention|double[- ]check)/i,
  frustration: /(!!|\bwtf\b|doesn'?t work|does not work|not working|still (?:broken|not)|ça (?:ne )?marche (?:pas|toujours pas)|ne marche pas|ne fonctionne pas|toujours pas|encore une erreur|again\?!|pourquoi tu)/i,
  context: /(`[^`]+`|```|@[\w./-]+|[\w-]+\.(?:js|ts|tsx|jsx|py|md|json|html|css|go|rs|java|rb|php|sql|yml|yaml|toml|sh)\b|https?:\/\/|[A-Za-z]:\\|\/[\w.-]+\/[\w.-]+)/,
  go: /^(continue|go|go on|go ahead|ok|okay|yes|yep|oui|vas[- ]?y|ouais|next|suite|proceed|do it|fais[- ]le|lance|ship it|c'est bon|parfait|nice|great)\b/i,
  question: /\?\s*$/,
};

// Patterns read a prompt in small windows, up to a limit: run on a pasted blob in one go, they would take minutes.
const WINDOW = 2_000, SCAN = 200_000;
function matches(re, text) {
  for (let i = 0; i < text.length && i < SCAN; i += WINDOW) if (re.test(text.slice(i, i + WINDOW))) return true;
  return false;
}

// Short things people retype that must not end up on a card: keys, e-mails, links, absolute paths, phone numbers.
const PRIVATE = [
  /\b(pass(word|wd|phrase)?|mdp|mot de passe|secret|token|api[ _-]?key|cl[ée])\s*[:=]/i,
  /@[\w-]+\.\w/, /\w:\/\/|\bwww\./i, /(^|\s)([a-z]:\\|~?\/[\w.-]+\/)/i,
  /(?=\S*\d)(?=\S*[a-z])[\w+/=.-]{16,}/i, /(\d[\s().-]*){8,}/,
];
const looksPrivate = (t) => PRIVATE.some((re) => re.test(t));

function streaks(days) {
  const sorted = [...days].sort();
  let best = 0, cur = 0, prev = null, bestEnd = null;
  for (const d of sorted) {
    const t = Date.parse(d + 'T12:00:00');
    cur = prev !== null && Math.round((t - prev) / DAY) === 1 ? cur + 1 : 1;
    if (cur > best) { best = cur; bestEnd = d; }
    prev = t;
  }
  return { best, bestEnd };
}

const top = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
const inc = (m, k, v = 1) => m.set(k, (m.get(k) || 0) + v);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function pickYear(data, wanted) {
  if (wanted === 'all') return 'all';
  const years = new Map();
  for (const p of data.prompts) inc(years, new Date(p.ts).getFullYear());
  if (wanted) return Number(wanted);
  const now = new Date().getFullYear();
  if (years.get(now)) return now;
  const best = top(years, 1)[0];
  return best ? best[0] : now;
}

export function analyze(data, { year = 'all' } = {}) {
  const inYear = (ts) => year === 'all' || new Date(ts).getFullYear() === year;
  const prompts = data.prompts.filter((p) => inYear(p.ts)).sort((a, b) => a.ts - b.ts);
  const assistant = data.assistant.filter((a) => inYear(a.ts));
  const tools = data.tools.filter((t) => inYear(t.ts));
  const commands = data.commands.filter((c) => inYear(c.ts));
  const interrupts = data.interrupts.filter(inYear).length;

  // --- volume ---
  const sessions = new Set(prompts.map((p) => p.session));
  const days = new Map();
  const hours = new Array(24).fill(0);
  const weekdays = new Array(7).fill(0);
  const projects = new Map();
  const projectDays = new Map();
  for (const p of prompts) {
    const day = localDay(p.ts);
    inc(days, day);
    const d = new Date(p.ts);
    hours[d.getHours()]++;
    weekdays[d.getDay()]++;
    const name = projectName(p.cwd);
    inc(projects, name);
    if (!projectDays.has(name)) projectDays.set(name, new Set());
    projectDays.get(name).add(day);
  }

  // --- models & tokens ---
  const models = new Map();
  let tokIn = 0, tokOut = 0, tokCacheRead = 0, tokCacheWrite = 0;
  for (const a of assistant) {
    const total = a.input + a.output + a.cacheRead + a.cacheWrite;
    inc(models, modelLabel(a.model), total);
    tokIn += a.input; tokOut += a.output; tokCacheRead += a.cacheRead; tokCacheWrite += a.cacheWrite;
  }
  const tokTotal = tokIn + tokOut + tokCacheRead + tokCacheWrite;

  // --- tools ---
  const toolMap = new Map();
  for (const t of tools) inc(toolMap, t.name.startsWith('mcp__') ? 'MCP · ' + t.name.split('__')[1] : t.name);
  const agentCalls = tools.filter((t) => t.name === 'Agent' || t.name === 'Task').length;
  const cmdMap = new Map();
  for (const c of commands) inc(cmdMap, c.name);

  // --- prompt DNA (the quali part) ---
  const words = prompts.map((p) => wordCount(p.text));
  const n = prompts.length || 1;
  // Capped so one pasted 5,000-word document does not make you a novelist.
  const avgWords = words.reduce((s, w) => s + Math.min(w, 200), 0) / n;
  const sortedW = [...words].sort((a, b) => a - b);
  const medianWords = sortedW.length ? sortedW[Math.floor(sortedW.length / 2)] : 0;
  const count = (re) => prompts.filter((p) => matches(re, p.text)).length;
  const polite = count(RE.polite);
  const mantra = count(RE.mantra);
  const frustration = count(RE.frustration);
  const context = count(RE.context);
  const questions = prompts.filter((p) => RE.question.test(p.text.slice(-200))).length;
  const goes = prompts.filter((p, i) => words[i] <= 4 && RE.go.test(p.text.slice(0, WINDOW).trim())).length;
  const shorts = words.filter((w) => w <= 5).length;
  const plan = prompts.filter((p) => p.mode === 'plan').length + (cmdMap.get('/plan') || 0);
  const night = prompts.filter((p) => { const h = new Date(p.ts).getHours(); return h < 5; }).length;
  const weekend = weekdays[0] + weekdays[6];
  const longestWords = sortedW.length ? sortedW[sortedW.length - 1] : 0;

  // Recurring prompts = the "top songs". Only short ones: generic, funny, rarely private.
  const phrases = new Map();
  for (const [i, p] of prompts.entries()) {
    if (words[i] === 0 || words[i] > 6 || p.text.length > 48 || looksPrivate(p.text)) continue;
    const k = normalizePrompt(p.text);
    if (k) inc(phrases, k);
  }
  const topPhrases = top(phrases, 5).filter(([, c]) => c >= 2);

  const ratio = (x) => x / n;
  const dna = {
    avgWords, medianWords,
    politeRate: ratio(polite), mantra, frustrationRate: ratio(frustration),
    contextRate: ratio(context), questionRate: ratio(questions),
    goRate: ratio(goes), shortRate: ratio(shorts), planRate: ratio(plan),
    nightRate: ratio(night), weekendRate: ratio(weekend),
    interruptRate: interrupts / n, interrupts,
    agentRate: tools.length ? agentCalls / tools.length : 0, agentCalls,
    longestWords,
    polite, frustration, night, shorts, goes,
    perDay: days.size ? prompts.length / days.size : 0,
  };

  const realProjects = new Map([...projects].filter(([k]) => !NOT_A_PROJECT.has(k)));

  // --- persona: strongest signal wins, each one explained on the card ---
  const personas = [
    ['architect', clamp(dna.planRate / 0.15), 'planRate'],
    ['speedrunner', clamp((dna.shortRate - 0.35) / 0.35), 'shortRate'],
    ['novelist', clamp((dna.avgWords - 35) / 60), 'avgWords'],
    ['nightshift', clamp(dna.nightRate / 0.25), 'nightRate'],
    ['diplomat', clamp(dna.politeRate / 0.3), 'politeRate'],
    ['perfectionist', clamp((dna.mantra + dna.interrupts) / n / 0.12), 'interruptRate'],
    ['conductor', clamp(dna.agentRate / 0.08), 'agentRate'],
    ['explorer', clamp((realProjects.size - 5) / 15), 'projects'],
    ['debugger', clamp(dna.frustrationRate / 0.08), 'frustrationRate'],
  ].sort((a, b) => b[1] - a[1]);
  const persona = personas[0][1] > 0.25 ? personas[0][0] : 'builder';

  // --- prompting age: a joke with honest inputs ---
  const score = clamp(
    0.30 * clamp(dna.avgWords / 60) +
    0.25 * clamp(dna.contextRate / 0.35) +
    0.15 * clamp(dna.planRate / 0.15) +
    0.10 * clamp(dna.questionRate / 0.3) +
    0.10 * (1 - clamp(dna.goRate / 0.3)) +
    0.10 * (1 - clamp((dna.frustrationRate + dna.interruptRate) / 0.15))
  );
  const age = Math.round(7 + score * 63);

  const bestDay = top(days, 1)[0] || [null, 0];
  const peakHour = hours.indexOf(Math.max(...hours));
  const peakWeekday = weekdays.indexOf(Math.max(...weekdays));
  const topProjects = top(realProjects, 5).map(([name, c]) => ({ name, prompts: c, days: projectDays.get(name).size }));

  return {
    year,
    range: prompts.length ? { first: prompts[0].ts, last: prompts[prompts.length - 1].ts } : null,
    totals: {
      prompts: prompts.length, sessions: sessions.size, activeDays: days.size,
      projects: realProjects.size, homePrompts: projects.get('~') || 0, toolCalls: tools.length, commands: commands.length,
      subagents: agentCalls,
    },
    tokens: { total: tokTotal, input: tokIn, output: tokOut, cacheRead: tokCacheRead, cacheWrite: tokCacheWrite },
    models: top(models, 5).map(([name, tokens]) => ({ name, tokens, share: tokTotal ? tokens / tokTotal : 0 })),
    tools: top(toolMap, 5).map(([name, c]) => ({ name, count: c })),
    commands: top(cmdMap, 5).map(([name, c]) => ({ name, count: c })),
    projects: topProjects,
    phrases: topPhrases.map(([text, c]) => ({ text, count: c })),
    time: {
      hours, weekdays, peakHour, peakWeekday,
      bestDay: { day: bestDay[0], prompts: bestDay[1] },
      streak: streaks(days.keys()).best,
    },
    dna, persona, personaScores: personas.map(([k, s]) => ({ k, s: +s.toFixed(2) })),
    age,
  };
}
