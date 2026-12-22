// Damaged, huge or odd transcripts must never crash the recap, and private bits must stay off the cards.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { collect, classifyUserText } from '../src/collect.js';
import { analyze, projectName } from '../src/analyze.js';
import { buildCards, esc } from '../src/cards.js';
import { STRINGS } from '../src/i18n.js';
import { openCommand } from '../src/open.js';

const BIN = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'claude-recapped.js');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cr-robust-'));
const T0 = Date.parse('2026-03-02T10:00:00Z');
let n = 0;
const user = (text, extra = {}) => ({ type: 'user', uuid: `u${++n}`, sessionId: 's', cwd: '/home/dev/code/app', timestamp: new Date(T0 + n * 1000).toISOString(), message: { role: 'user', content: text }, ...extra });

function history(files) {
  const root = tmp(), dir = path.join(root, 'projects', 'p');
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, lines] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), typeof lines === 'string' ? lines : lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
  }
  return root;
}
const run = (args) => spawnSync(process.execPath, [BIN, '--no-open', ...args], { encoding: 'utf8', cwd: tmp() });

test('empty, truncated, binary and BOM-prefixed files are survived', async () => {
  const root = history({
    'empty.jsonl': '',
    'bin.jsonl': '\u0000\u0001{"type":"user"\n\n{}\nnull\n',
    'cut.jsonl': JSON.stringify(user('kept one')) + '\r\n' + JSON.stringify(user('lost')).slice(0, 60),
    'bom.jsonl': '\ufeff' + JSON.stringify(user('kept two')) + '\n',
  });
  const data = await collect(root);
  assert.deepEqual(data.prompts.map((p) => p.text).sort(), ['kept one', 'kept two']);
});

test('fields of the wrong type do not crash or corrupt the totals', async () => {
  const at = new Date(T0).toISOString();
  const usage = { input_tokens: '12', output_tokens: null, cache_read_input_tokens: -5, cache_creation_input_tokens: 7 };
  const root = history({ 'odd.jsonl': [
    user('hello', { cwd: 42 }), user('again', { sessionId: { a: 1 } }), user(null), user([null, 3, { type: 'text', text: 5 }]),
    { type: 'assistant', timestamp: at, message: { id: 'm1', model: 7, usage, content: [{ type: 'tool_use', id: 't1', name: { x: 1 } }] } },
    { type: 'assistant', timestamp: at, message: { id: 'm2', model: 'claude-opus-5-5', usage, content: 'text' } },
  ] });
  const r = analyze(await collect(root), { year: 2026 });
  assert.equal(r.totals.prompts, 2);
  assert.equal(r.tokens.total, 7);
  assert.equal(buildCards(r, STRINGS.en).length, 13);
});

test('one unreadable or oversized piece is skipped and reported, the rest is kept', async () => {
  const root = history({ 'ok.jsonl': [user('first'), user('x'.repeat(5000)), user('last')] });
  const gone = path.join(root, 'projects', 'p', 'a-gone.jsonl');
  fs.writeFileSync(gone, 'x');
  const data = await collect(root, { maxLine: 2000, onProgress: (i) => { if (i === 1) fs.rmSync(gone); } });
  assert.deepEqual(data.prompts.map((p) => p.text), ['first', 'last']);
  assert.deepEqual(data.skipped, { files: 1, lines: 1 });
});

test('a pasted blob does not freeze the analysis', async () => {
  const data = await collect(history({ 'blob.jsonl': [user('a'.repeat(400_000)), user('why? ' + '/x'.repeat(200_000))] }));
  const t = Date.now();
  analyze(data, { year: 2026 });
  assert.ok(Date.now() - t < 5000, `${Date.now() - t} ms`);
});

test('editor context is not counted as typed text', () => {
  assert.deepEqual(classifyUserText('<ide_opened_file>The user opened a.ts</ide_opened_file>\nfix it'), { kind: 'prompt', text: 'fix it' });
  assert.deepEqual(classifyUserText('<system-reminder>x</system-reminder>\ngo'), { kind: 'prompt', text: 'go' });
  assert.equal(classifyUserText('<ide_selection>only context</ide_selection>').kind, 'skip');
});

test('repeated secrets, e-mails, links and paths never become a top prompt', async () => {
  const secret = ['sk-ant-api03-AbCd1234EfGh5678', 'me@example.com', 'https://intra.example/x', 'C:\\clients\\acme', '/srv/acme/prod', '+33 6 12 34 56 78', 'password: hunter2', 'mdp = azerty12'];
  const lines = ['continue', 'go go', ...secret].flatMap((t) => [user(t), user(t), user(t)]);
  const r = analyze(await collect(history({ 's.jsonl': lines })), { year: 2026 });
  assert.deepEqual(r.phrases.map((p) => p.text).sort(), ['continue', 'go go']);
});

test('project names on Windows, macOS and Linux', () => {
  assert.equal(projectName('C:\\Users\\me\\code\\shop\\apps\\web', 'C:\\Users\\me'), 'shop');
  assert.equal(projectName('/Users/me/code/shop/', '/Users/me'), 'shop');
  assert.equal(projectName('/', '/home/me'), '?');
});

test('opens the file on each system, with & and spaces in the path', () => {
  assert.deepEqual(openCommand('/a b/x.html', 'darwin'), { cmd: 'open', args: ['/a b/x.html'], options: {} });
  assert.equal(openCommand('/a/x.html', 'linux').cmd, 'xdg-open');
  const win = openCommand('C:\\R&D\\x.html', 'win32');
  assert.equal(win.args.at(-1), '"start "" "C:\\R&D\\x.html""');
  assert.equal(win.options.windowsVerbatimArguments, true);
});

test('characters that would break the PNG export are removed', () => {
  assert.equal(esc('a\u0000\u001b[0m<b>\ud83d'), 'a[0m&lt;b&gt;');
  assert.equal(esc('ok 😀\n'), 'ok 😀\n');
});

test('command line: clear errors, no stack trace', () => {
  const root = history({ 'ok.jsonl': [user('hello')] });
  const bad = run(['--dir', root, '--year', '20x6']);
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /--year/);
  const out = run(['--dir', root, '--year', '2026', '--out', path.join(root, 'missing', 'x.html')]);
  assert.equal(out.status, 1);
  assert.match(out.stderr, /Could not write/);
  assert.ok(!/\n\s+at /.test(out.stderr), out.stderr);
  const json = run(['--dir', root, '--year', '2026', '--json']);
  assert.equal(JSON.parse(json.stdout).totals.prompts, 1);
});

test('the tool never touches the network', () => {
  const root = path.join(path.dirname(BIN), '..');
  const files = ['bin/claude-recapped.js', ...fs.readdirSync(path.join(root, 'src')).map((f) => `src/${f}`)];
  for (const f of files) {
    const code = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(!/node:(https?|net|tls|dgram|dns|http2)|\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(code), f);
  }
});
