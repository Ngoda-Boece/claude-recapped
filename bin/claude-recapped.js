#!/usr/bin/env node
// claude-recapped: your year in Claude Code, recapped (and roasted). 100% local.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { collect, defaultClaudeDir } from '../src/collect.js';
import { analyze, pickYear } from '../src/analyze.js';
import { buildCards } from '../src/cards.js';
import { renderHtml } from '../src/html.js';
import { STRINGS, pickLang } from '../src/i18n.js';
import { openCommand } from '../src/open.js';

const nf0 = (S, n) => new Intl.NumberFormat(S.locale).format(n);
const pkg = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8'));

const HELP = `
  claude-recapped ${pkg.version}
  Your year in Claude Code, recapped. Reads ~/.claude locally. Sends nothing.

  Usage
    npx claude-recapped [options]

  Options
    --year <yyyy|all>  Year to unwrap (default: current year, or your busiest one)
    --lang <en|fr>     Card language (default: from your system locale)
    --out <file>       Where to write the HTML (default: ./claude-recapped-<year>.html)
    --dir <path>       Claude config folder (default: $CLAUDE_CONFIG_DIR or ~/.claude)
    --json             Print the computed stats as JSON instead of building cards
    --no-open          Do not open the browser
    -h, --help         Show this help
    -v, --version      Show the version
`;

function parseArgs(argv) {
  const o = { open: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (v === undefined) { console.error(`Missing value for ${a}`); process.exit(2); }
      return v;
    };
    if (a === '-h' || a === '--help') o.help = true;
    else if (a === '-v' || a === '--version') o.version = true;
    else if (a === '--year') o.year = val();
    else if (a === '--lang') o.lang = val();
    else if (a === '--out') o.out = val();
    else if (a === '--dir') o.dir = val();
    else if (a === '--json') o.json = true;
    else if (a === '--no-open') o.open = false;
    else { console.error(`Unknown option: ${a}\n${HELP}`); process.exit(2); }
  }
  if (o.year !== undefined && o.year !== 'all' && !/^\d{4}$/.test(o.year)) { console.error(`--year expects a year like 2026, or all (got "${o.year}")`); process.exit(2); }
  if (o.lang !== undefined && !/^(en|fr)\b/i.test(o.lang)) { console.error(`--lang expects en or fr (got "${o.lang}")`); process.exit(2); }
  return o;
}

const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const salmon = paint('38;2;217;119;87'), bold = paint('1'), dim = paint('2'), green = paint('38;2;43;222;115');

function openFile(file) {
  const { cmd, args, options } = openCommand(file);
  // Without a desktop (server, container) the command does not exist: spawn reports it as an event, not an exception.
  try { spawn(cmd, args, { detached: true, stdio: 'ignore', ...options }).on('error', () => {}).unref(); } catch { /* no browser: fine */ }
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help) return console.log(HELP);
  if (o.version) return console.log(pkg.version);

  const dir = o.dir || defaultClaudeDir();
  if (!fs.existsSync(path.join(dir, 'projects'))) {
    console.error(`\n  No Claude Code history found in ${dir}\n  Use Claude Code for a bit, or point to it with --dir <path>.\n`);
    process.exit(1);
  }
  const lang = pickLang(o.lang);
  const S = STRINGS[lang];

  if (!o.json) console.log(`\n  ${salmon('✺')} ${bold('claude-recapped')} ${dim('· reading your local history, nothing leaves this machine')}`);
  const data = await collect(dir, {
    onProgress: (i, n) => { if (tty && !o.json) process.stdout.write(`\r  ${dim(`unwrapping ${i}/${n} sessions…`)}   `); },
  });
  if (tty && !o.json) process.stdout.write('\r' + ' '.repeat(60) + '\r');
  const { files, lines: long } = data.skipped;
  if (files || long) console.error(`  Skipped ${[files && `${files} unreadable file(s)`, long && `${long} oversized line(s)`].filter(Boolean).join(' and ')}: the numbers leave them out.`);

  const year = pickYear(data, o.year);
  const r = analyze(data, { year });
  if (o.json) return console.log(JSON.stringify(r, null, 2));
  if (!r.totals.prompts) {
    console.error(`\n  No prompts found for ${year}. Try --year all.\n`);
    process.exit(1);
  }

  const cards = buildCards(r, S);
  const top = r.phrases[0];
  const boot = { sessions: nf0(S, data.sessions.size), prompts: nf0(S, r.totals.prompts), phrase: top ? [...top.text].slice(0, 40).join('') : '', phraseCount: top ? top.count : 0 };
  const title = `claude-recapped ${year === 'all' ? '' : year}`.trim();
  const out = path.resolve(o.out || `claude-recapped-${year}.html`);
  const page = renderHtml(cards, S, { title, lang, boot });
  try { fs.writeFileSync(out, page); } catch (e) {
    console.error(`\n  Could not write ${out} (${e.code || e.message}). Choose another place with --out <file>.\n`);
    process.exit(1);
  }

  const nf = new Intl.NumberFormat(S.locale);
  const R = S.receipt;
  const lines = [
    [R.prompts, salmon(bold(nf.format(r.totals.prompts)))],
    [R.days, bold(nf.format(r.totals.activeDays))],
    [R.tokens, bold(nf.format(r.tokens.total))],
    [R.model, bold(r.models[0] ? r.models[0].name : '—')],
    [R.phrase, bold(top ? `“${top.text}” ×${top.count}` : '—')],
    [R.persona, salmon(bold(S.personas[r.persona][0]))],
    [R.age, green(bold(`${r.age}`))],
  ];
  console.log(`
  ${salmon(bold(R.title))} ${dim(year === 'all' ? '' : String(year))}
`);
  for (const [k, v] of lines) console.log(`  ${dim(k.padEnd(18, '.'))} ${v}`);
  console.log(`
  ${dim('→')} ${out}
  ${dim('Sound on. Share it with #clauderecapped')}
`);
  if (o.open) openFile(out);
}

main().catch((e) => { console.error(e); process.exit(1); });
