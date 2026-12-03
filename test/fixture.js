// Builds a fake ~/.claude with synthetic transcripts (no real data). Used by tests and the demo.
import fs from 'node:fs';
import path from 'node:path';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

const PROJECTS = ['/home/dev/code/rocket-shop', '/home/dev/code/rocket-shop/apps/web', '/home/dev/code/pixel-garden', '/home/dev/code/notes-api', '/home/dev/code/tiny-blog', '/home/dev/code/dotfiles'];
const PROMPTS = [
  'continue', 'continue', 'continue', 'go', 'ok', 'yes', 'fix the tests', 'fix the tests', 'make no mistakes',
  'why is this failing?', 'add dark mode to `src/theme.ts` please', 'refactor the checkout flow in apps/web/checkout.tsx',
  'it still doesn\'t work', 'write tests for the cart reducer and make sure edge cases with empty carts are covered',
  'explain what this function does', 'can you review @src/api/orders.ts and suggest improvements?',
  'ship it', 'thanks!', 'plan the migration from REST to tRPC, list the steps and the risks before touching any code',
  'rename the component to ProductCard', 'what does this error mean?', 'make it faster',
];
const TOOLS = ['Bash', 'Bash', 'Bash', 'Edit', 'Edit', 'Read', 'Read', 'Read', 'Write', 'Grep', 'Glob', 'Agent', 'WebSearch'];
const MODELS = ['claude-opus-5-5', 'claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'];

export function makeFixture(root, { year = 2026, sessions = 140, seed = 7 } = {}) {
  const r = rng(seed);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const dir = path.join(root, 'projects', '-home-dev-code');
  fs.mkdirSync(dir, { recursive: true });
  let msg = 0;
  for (let s = 0; s < sessions; s++) {
    const sid = `00000000-0000-4000-8000-${String(s).padStart(12, '0')}`;
    const day = new Date(year, 0, 1 + Math.floor(r() * 330));
    // Evening-heavy schedule, a few night owls.
    const hour = r() < 0.15 ? Math.floor(r() * 4) : 9 + Math.floor(r() * 14);
    let t = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, Math.floor(r() * 60)).getTime();
    const cwd = pick(PROJECTS);
    const lines = [];
    const turns = 3 + Math.floor(r() * 9);
    for (let k = 0; k < turns; k++) {
      t += 60000 + Math.floor(r() * 600000);
      const mode = r() < 0.06 ? 'plan' : 'default';
      lines.push({ type: 'user', uuid: `u-${s}-${k}`, sessionId: sid, cwd, timestamp: new Date(t).toISOString(), permissionMode: mode, message: { role: 'user', content: pick(PROMPTS) } });
      if (r() < 0.04) lines.push({ type: 'user', uuid: `i-${s}-${k}`, sessionId: sid, cwd, timestamp: new Date(t + 1000).toISOString(), message: { role: 'user', content: [{ type: 'text', text: '[Request interrupted by user]' }] } });
      const steps = 1 + Math.floor(r() * 6);
      for (let j = 0; j < steps; j++) {
        t += 4000;
        const id = `msg_${++msg}`;
        const tool = pick(TOOLS);
        const usage = { input_tokens: 3, output_tokens: 200 + Math.floor(r() * 1500), cache_read_input_tokens: 20000 + Math.floor(r() * 90000), cache_creation_input_tokens: Math.floor(r() * 8000) };
        lines.push({ type: 'assistant', uuid: `a-${msg}`, sessionId: sid, cwd, timestamp: new Date(t).toISOString(), message: { id, model: pick(MODELS), role: 'assistant', usage, content: [{ type: 'tool_use', id: `tu_${msg}`, name: tool, input: {} }] } });
        // Same message id split over two lines, like the real logs: must not be double counted.
        lines.push({ type: 'assistant', uuid: `b-${msg}`, sessionId: sid, cwd, timestamp: new Date(t).toISOString(), message: { id, model: lines.at(-1).message.model, role: 'assistant', usage, content: [{ type: 'text', text: 'done' }] } });
        lines.push({ type: 'user', uuid: `r-${msg}`, sessionId: sid, cwd, timestamp: new Date(t + 500).toISOString(), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: `tu_${msg}`, content: 'ok' }] } });
      }
    }
    if (r() < 0.2) lines.push({ type: 'user', uuid: `c-${s}`, sessionId: sid, cwd, timestamp: new Date(t + 9000).toISOString(), message: { role: 'user', content: '<command-name>/compact</command-name>\n<command-message>compact</command-message>' } });
    fs.writeFileSync(path.join(dir, `${sid}.jsonl`), lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
  }
  return root;
}
