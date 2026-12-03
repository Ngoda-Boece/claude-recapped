// Builds a demo Wrapped from synthetic data (no real history): npm run demo [-- --lang fr]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeFixture } from '../test/fixture.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = makeFixture(fs.mkdtempSync(path.join(os.tmpdir(), 'pw-demo-')));
const args = process.argv.slice(2);
const res = spawnSync(process.execPath, [path.join(here, '..', 'bin', 'claude-recapped.js'), '--dir', root, '--year', '2026', ...args], { stdio: 'inherit' });
process.exit(res.status ?? 1);
