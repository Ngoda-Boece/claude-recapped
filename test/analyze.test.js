import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeFixture } from './fixture.js';
import { collect, classifyUserText } from '../src/collect.js';
import { analyze, modelLabel, projectName, normalizePrompt } from '../src/analyze.js';
import { buildCards } from '../src/cards.js';
import { renderHtml } from '../src/html.js';
import { STRINGS } from '../src/i18n.js';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-test-'));
makeFixture(root);
const data = await collect(root);
const r = analyze(data, { year: 2026 });

test('classifies typed text', () => {
  assert.equal(classifyUserText('fix it').kind, 'prompt');
  assert.equal(classifyUserText('[Request interrupted by user]').kind, 'interrupt');
  assert.deepEqual(classifyUserText('<command-name>/model</command-name>'), { kind: 'command', name: '/model' });
  assert.equal(classifyUserText('<local-command-stdout>x</local-command-stdout>').kind, 'skip');
});

test('labels models and projects', () => {
  assert.equal(modelLabel('claude-opus-5-5'), 'Opus 5.5');
  assert.equal(modelLabel('claude-3-5-sonnet-20241022'), 'Sonnet 3.5');
  assert.equal(projectName('/home/dev/code/rocket-shop/apps/web', '/home/dev'), 'rocket-shop');
  assert.equal(projectName('/home/dev', '/home/dev'), '~');
  assert.equal(normalizePrompt('  Continue!! '), 'continue');
});

test('counts prompts, not tool results', () => {
  const typed = data.prompts.length;
  assert.ok(typed > 300 && typed < 1500, `typed=${typed}`);
  assert.ok(data.prompts.every((p) => !p.text.startsWith('[')));
  assert.ok(data.interrupts.length > 0);
  assert.ok(data.commands.some((c) => c.name === '/compact'));
});

test('does not double count split assistant messages', () => {
  // one tool_use per message in the fixture, each message written on two lines
  assert.equal(data.assistant.length, data.tools.length);
});

test('computes the year', () => {
  assert.equal(r.totals.sessions, 140);
  assert.ok(r.tokens.total > 0);
  assert.equal(r.models[0].name, 'Opus 5.5');
  assert.equal(r.phrases[0].text, 'continue');
  assert.equal(r.projects[0].name, 'rocket-shop');
  assert.ok(r.age >= 7 && r.age <= 70);
  assert.ok(r.dna.mantra > 0);
  assert.ok(r.time.streak >= 1);
});

test('renders 13 valid cards in both languages', () => {
  for (const lang of ['en', 'fr']) {
    const cards = buildCards(r, STRINGS[lang]);
    assert.equal(cards.length, 13);
    for (const c of cards) {
      assert.match(c.svg, /^<svg[^>]+viewBox="0 0 1080 1920"/);
      assert.ok(!c.svg.includes('undefined') && !c.svg.includes('NaN'), `${lang}/${c.id}`);
      assert.ok(!/\{\w+\}/.test(c.svg), `unfilled placeholder in ${lang}/${c.id}`);
    }
    const html = renderHtml(cards, STRINGS[lang], { title: 't', lang, boot: { sessions: 1, prompts: 2, phrase: 'continue', phraseCount: 3 } });
    assert.ok(!html.includes('undefined'), 'no undefined in page');
    assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(html), 'no network URL in the page');
  }
});
