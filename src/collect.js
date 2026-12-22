// Reads Claude Code's local transcripts (~/.claude/projects/**/*.jsonl)
// and turns them into a flat list of events. Nothing leaves the machine.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export function defaultClaudeDir() {
  if (process.env.CLAUDE_CONFIG_DIR) return process.env.CLAUDE_CONFIG_DIR;
  return path.join(os.homedir(), '.claude');
}

export function findTranscripts(claudeDir) {
  const root = path.join(claudeDir, 'projects');
  const out = [];
  if (!fs.existsSync(root)) return out;
  const walk = (dir) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && e.name.endsWith('.jsonl')) out.push(p);
    }
  };
  walk(root);
  return out;
}

// Text a human typed, or null when the line is not a typed prompt.
const NOISE = [
  /^<local-command-/, /^<command-message>/, /^<command-args>/, /^<system-reminder>/,
  /^Caveat:/, /^This session is being continued/, /^<bash-stdout>/, /^<bash-stderr>/,
  /^<task-notification>/, /^<user-memory-input>/,
];

// Context the editor or Claude Code adds around what was typed.
const ADDED = /<(system-reminder|ide_opened_file|ide_selection|browser_instruction)>[\s\S]*?<\/\1>/g;

export function classifyUserText(text) {
  const t = text.replace(ADDED, '').trim();
  if (!t) return { kind: 'skip' };
  if (t.startsWith('[Request interrupted')) return { kind: 'interrupt' };
  const cmd = t.match(/<command-name>\s*\/?([^<\s]+)\s*<\/command-name>/);
  if (cmd) return { kind: 'command', name: '/' + cmd[1].replace(/^\//, '') };
  if (t.startsWith('<bash-input>')) return { kind: 'bash' };
  if (NOISE.some((r) => r.test(t))) return { kind: 'skip' };
  return { kind: 'prompt', text: t };
}

function textOf(content) {
  if (typeof content === 'string') return { text: content, toolResult: false };
  if (!Array.isArray(content)) return { text: '', toolResult: false };
  let toolResult = false;
  const parts = [];
  for (const b of content) {
    if (!b || typeof b !== 'object') continue;
    if (b.type === 'tool_result') toolResult = true;
    else if (b.type === 'text' && typeof b.text === 'string') parts.push(b.text);
  }
  return { text: parts.join('\n'), toolResult };
}

// A longer line than this is not a transcript entry, and would exhaust the memory.
const MAX_LINE = 100_000_000;

/** Yields the lines of a file in batches, without ever holding more than `max` characters of one line. */
async function* readLines(file, max, onSkip) {
  let parts = [], size = 0, skipping = false;
  for await (const chunk of fs.createReadStream(file, { encoding: 'utf8', highWaterMark: 1 << 20 })) {
    const lines = [];
    let start = 0;
    for (let end; ; start = end + 1) {
      end = chunk.indexOf('\n', start);
      const piece = chunk.slice(start, end < 0 ? undefined : end);
      if (!skipping) {
        size += piece.length;
        if (size > max) { skipping = true; parts = []; onSkip(); } else parts.push(piece);
      }
      if (end < 0) break;
      if (!skipping) lines.push(parts.join(''));
      parts = []; size = 0; skipping = false;
    }
    yield lines;
  }
  if (parts.length) yield [parts.join('')];
}

const num = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
const str = (v) => (typeof v === 'string' ? v : '');

export async function collect(claudeDir, { onProgress, maxLine = MAX_LINE } = {}) {
  const files = findTranscripts(claudeDir);
  const data = {
    prompts: [],        // { text, ts, cwd, session, mode }
    assistant: [],      // { ts, model, input, output, cacheRead, cacheWrite, session }
    tools: [],          // { ts, name }
    commands: [],       // { ts, name }
    interrupts: [],     // ts
    bash: [],           // ts
    sessions: new Map(),// session -> { cwd, first, last, sub }
    subagentFiles: 0,
    files: files.length,
    skipped: { files: 0, lines: 0 }, // unreadable files, oversized lines
  };
  const seenMsg = new Set();
  const seenTool = new Set();
  const seenUser = new Set();

  let i = 0;
  for (const file of files) {
    i++;
    if (onProgress) onProgress(i, files.length);
    const isSub = /[\\/]subagents[\\/]/.test(file);
    if (isSub) data.subagentFiles++;
    try {
      for await (const lines of readLines(file, maxLine, () => data.skipped.lines++)) for (const l of lines) readLine(l, file, isSub);
    } catch { data.skipped.files++; } // locked, deleted meanwhile, no permission: keep the others
  }
  return data;

  function readLine(raw, file, isSub) {
    const line = raw[0] === '\ufeff' ? raw.slice(1) : raw;
    if (line[0] !== '{') return;
    // Cheap pre-filter: we only need user/assistant lines.
    if (!line.includes('"type":"user"') && !line.includes('"type":"assistant"')) return;
    let d;
    try { d = JSON.parse(line); } catch { return; }
    const ts = d.timestamp ? Date.parse(d.timestamp) : NaN;
    if (!Number.isFinite(ts)) return;
    const cwd = str(d.cwd);
    const session = str(d.sessionId) || path.basename(file, '.jsonl');
    const sub = isSub || d.isSidechain === true;

    if (!sub) {
      const s = data.sessions.get(session) || { cwd, first: ts, last: ts };
      if (ts < s.first) s.first = ts;
      if (ts > s.last) s.last = ts;
      if (!s.cwd) s.cwd = cwd;
      data.sessions.set(session, s);
    }

    if (d.type === 'assistant' && d.message) {
      const m = d.message;
      for (const b of Array.isArray(m.content) ? m.content : []) {
        if (b && b.type === 'tool_use' && str(b.name)) {
          const key = b.id || `${m.id}:${b.name}:${ts}`;
          if (seenTool.has(key)) continue;
          seenTool.add(key);
          data.tools.push({ ts, name: b.name, sub });
        }
      }
      const id = m.id || d.uuid;
      if (!id || seenMsg.has(id)) return;
      seenMsg.add(id);
      if (!str(m.model) || m.model === '<synthetic>') return;
      const u = m.usage || {};
      data.assistant.push({
        ts, session, sub,
        model: m.model,
        input: num(u.input_tokens),
        output: num(u.output_tokens),
        cacheRead: num(u.cache_read_input_tokens),
        cacheWrite: num(u.cache_creation_input_tokens),
      });
    } else if (d.type === 'user' && d.message && !sub && !d.isMeta) {
      if (d.uuid) {
        if (seenUser.has(d.uuid)) return;
        seenUser.add(d.uuid);
      }
      if (d.origin && d.origin.kind && d.origin.kind !== 'human') return;
      const { text, toolResult } = textOf(d.message.content);
      if (toolResult) return;
      const c = classifyUserText(text);
      if (c.kind === 'prompt') {
        data.prompts.push({ text: c.text, ts, cwd, session, mode: str(d.permissionMode) });
      } else if (c.kind === 'command') data.commands.push({ ts, name: c.name });
      else if (c.kind === 'interrupt') data.interrupts.push(ts);
      else if (c.kind === 'bash') data.bash.push(ts);
    }
  }
}
