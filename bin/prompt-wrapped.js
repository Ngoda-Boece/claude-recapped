#!/usr/bin/env node
// prompt-wrapped: your year in Claude Code, Wrapped-style. 100% local.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { collect, defaultClaudeDir } from '../src/collect.js';
import { analyze, pickYear } from '../src/analyze.js';
import { buildCards } from '../src/cards.js';
import { renderHtml } from '../src/html.js';
import { STRINGS, pickLang, fill } from '../src/i18n.js';

const pkg = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8'));

const HELP = `
  prompt-wrapped ${pkg.version}
  Your year in Claude Code, Wrapped-style. Reads ~/.claude locally. Sends nothing.

  Usage
    npx prompt-wrapped [options]

  Options
    --year <yyyy|all>  Year to unwrap (default: current year, or your busiest one)
    --lang <en|fr>     Card language (default: from your system locale)
    --out <file>       Where to write the HTML (default: ./prompt-wrapped-<year>.html)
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
  return o;
}

const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const salmon = paint('38;2;245;156;143'), bold = paint('1'), dim = paint('2'), green = paint('38;2;43;222;115');

function openFile(file) {
  const cmd = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', file] : [file];
  try { spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref(); } catch { /* no browser: fine */ }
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

  if (!o.json) console.log(`\n  ${salmon('✺')} ${bold('prompt-wrapped')} ${dim('· reading your local history, nothing leaves this machine')}`);
  const data = await collect(dir, {
    onProgress: (i, n) => { if (tty && !o.json) process.stdout.write(`\r  ${dim(`unwrapping ${i}/${n} sessions…`)}   `); },
  });
  if (tty && !o.json) process.stdout.write('\r' + ' '.repeat(60) + '\r');

  const year = pickYear(data, o.year);
  const r = analyze(data, { year });
  if (o.json) return console.log(JSON.stringify(r, null, 2));
  if (!r.totals.prompts) {
    console.error(`\n  No prompts found for ${year}. Try --year all.\n`);
    process.exit(1);
  }

  const cards = buildCards(r, S);
  const title = `prompt-wrapped ${year === 'all' ? '' : year}`.trim();
  const out = path.resolve(o.out || `prompt-wrapped-${year}.html`);
  fs.writeFileSync(out, renderHtml(cards, S, { title, lang }));

  const nf = new Intl.NumberFormat(S.locale);
  const [persona] = S.personas[r.persona];
  const lines = [
    [fill(S.volume.kicker, {}), `${salmon(bold(nf.format(r.totals.prompts)))} ${S.volume.unit}`],
    [S.outro.days, bold(nf.format(r.totals.activeDays))],
    [S.outro.model, bold(r.models[0] ? r.models[0].name : '—')],
    [S.outro.tokens, bold(nf.format(r.tokens.total))],
    [S.clock.streak, bold(fill(S.clock.streakVal, { n: r.time.streak }))],
    [S.outro.persona, salmon(bold(persona))],
    [S.outro.age, green(bold(`${r.age}`))],
  ];
  console.log(`\n  ${salmon(bold(fill(S.outro.title, { year: year === 'all' ? '' : year }).trim()))}\n`);
  for (const [k, v] of lines) console.log(`  ${dim(k.padEnd(20))} ${v}`);
  console.log(`\n  ${dim('→')} ${out}\n  ${dim('Share it with #promptwrapped')}\n`);
  if (o.open) openFile(out);
}

main().catch((e) => { console.error(e); process.exit(1); });
