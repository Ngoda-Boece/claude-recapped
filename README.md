<div align="center">

<img src="https://raw.githubusercontent.com/Ngoda-Boece/claude-recapped/main/docs/hero.png" alt="claude-recapped story cards: We need to talk, top prompts, dramatic moments, persona reveal, receipt" width="100%">

# claude recapped

**Your year with Claude Code, recapped. And gently roasted.**

Claude read everything you typed this year. It has notes.

[![npm](https://img.shields.io/npm/v/claude-recapped?color=D97757)](https://www.npmjs.com/package/claude-recapped)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-D97757)](package.json)
[![100% local](https://img.shields.io/badge/data-100%25%20local-788C5D)](#privacy)
[![sound on](https://img.shields.io/badge/sound-on-141413)](#the-experience)
[![node](https://img.shields.io/badge/node-%E2%89%A518-D4A27F)](package.json)
[![CI](https://github.com/Ngoda-Boece/claude-recapped/actions/workflows/ci.yml/badge.svg)](https://github.com/Ngoda-Boece/claude-recapped/actions/workflows/ci.yml)

```sh
npx claude-recapped
```

One command. Under a minute. 13 story cards in your browser. **Turn the sound on.**

</div>

---

<img src="https://raw.githubusercontent.com/Ngoda-Boece/claude-recapped/main/docs/demo.gif" alt="The full experience: splash, terminal boot, 13 animated cards, drum roll, confetti, printed receipt" width="270" align="right">

## Why

`/usage` and `/stats` tell you *how much*. Nobody tells you *how* you use Claude Code, or how many times you typed “continue”.

claude-recapped reads the history Claude Code already keeps on your machine and turns it into a Wrapped-style story where Claude does the talking:

| # | Card | The roast |
|---|------|-----------|
| 1 | **We need to talk.** | “I read all 1,008 prompts you typed this year. Yes, even the ones at 3 a.m.” |
| 2 | **You typed** | Prompts per day, and whether Claude is filing for overtime |
| 3 | **Most played project** | An album cover for the folder you lived in. “Longer than most situationships.” |
| 4 | **Top artist** | Your most-used model. “The other models were opening acts.” |
| 5 | **Top 5 prompts** | Your catchphrases, with play counts |
| 6 | **Top genres** | The tools Claude used for you. “You’re basically a manager now.” |
| 7 | **Tokens burned** | In *War and Peace* units, plus every “make no mistakes” |
| 8 | **Prime time** | Peak hour, favourite day, longest streak, biggest day |
| 9 | **Most dramatic moments** | Esc presses, your longest prompt (“that’s a thesis”), angry bug reports |
| 10 | **Prompt DNA** | Words per prompt, context given, questions, “ok/continue” rate, plan mode |
| 11 | **Persona** | Drum roll… The Architect, The Speedrunner, The Night Owl, The Conductor… with evidence |
| 12 | **Prompting age** | Drum roll… a very unscientific age. 0% refundable. |
| 13 | **The receipt** | A printed receipt of your year. *Paid in tokens.* The one everyone shares. |

Every card exports to a **1080×1920 PNG** (Instagram / TikTok story size). On phones, **Share** sends it straight to your apps.

<br clear="right">

## The experience

- **Sound design, zero audio files.** Every sound is synthesized live with the Web Audio API: keyboard clicks while the terminal boots, a whoosh between cards, ticks while numbers count up, pencil scribbles when doodles draw themselves, a drum roll before each reveal, a ta-da with confetti, a dot-matrix printer for the receipt, a rubber stamp. Plus a lo-fi loop. `M` mutes, the ♪ button kills the music.
- **Micro-interactions.** Hold to pause (like stories), swipe or tap to move, 3D tilt and a light that follows your cursor on desktop, magnetic arrows, haptics on phones.
- **Responsive.** Full-screen story on phones, a floating card with controls on tablets and desktops.
- **Respects you.** `prefers-reduced-motion` turns the motion off. Keyboard: `← →` `space` `P` pause, `M` mute, `H` hide projects, `S` save.
- **An easter egg.** Type `continue` on the keyboard. You know you want to.

The look is Claude's palette: clay, cream, kraft, olive. Big serif, paper grain, hand-drawn doodles and stickers, not another rounded-card dashboard.

## Use it

```sh
npx claude-recapped              # this year, your system language
npx claude-recapped --lang fr    # cards in French
npx claude-recapped --year all   # everything you have
npx claude-recapped --json       # raw stats, build your own thing
```

| Option | Default | |
|---|---|---|
| `--year <yyyy\|all>` | current year | Year to recap |
| `--lang <en\|fr>` | system locale | Card language |
| `--out <file>` | `./claude-recapped-<year>.html` | Output file |
| `--dir <path>` | `$CLAUDE_CONFIG_DIR` or `~/.claude` | Where Claude Code keeps its history |
| `--json` | | Print stats as JSON |
| `--no-open` | | Don't open the browser |

## Privacy

- **Nothing leaves your machine.** No network calls, no telemetry, no account. The output is one HTML file, sounds included.
- **Zero dependencies.** About 1,500 lines of plain Node and browser JS. Start with [`src/collect.js`](src/collect.js).
- **Share the PNGs, not the HTML file.** The page itself always contains your project names, even when *Hide projects* masks them on screen and in the exported images.
- **What a card can show:** project folder names (hit *Hide projects* before exporting), your model names, the names of your MCP servers, and your most repeated short prompts (6 words or fewer). Prompts that look like a key, password, e-mail, link, phone number or absolute path are left out, but this is a filter, not a guarantee: read your cards before posting them.
- **`--json` prints the same data unmasked**, project names included.

## How the numbers are computed

Claude Code writes one JSONL transcript per session in `~/.claude/projects/`. claude-recapped:

- counts a **prompt** as a message you typed: not tool results, not slash-command output, not subagent traffic;
- counts **tokens** as input + output + cache reads + cache writes, deduplicated by message id (Claude Code writes one message over several lines);
- groups folders into **projects** (`my-app/apps/web` → `my-app`);
- caps very long prompts at 200 words in averages, so one pasted document doesn't make you a novelist.

The **persona** is the strongest of nine signals (plan-mode share, short prompts, night prompts, politeness, subagents…). The **prompting age** blends prompt length, context given, plan mode, questions, and how often you just say “continue” or report a bug. Jokes, honest inputs: see [`src/analyze.js`](src/analyze.js).

Numbers can differ a little from `/stats`: Claude Code deletes old transcripts after a while (`cleanupPeriodDays`), and `/stats` counts every message, not only the ones you typed.

## Troubleshooting

| You see | Why, and what to do |
|---|---|
| `No Claude Code history found` | Your history is elsewhere: `--dir <path>`, or set `CLAUDE_CONFIG_DIR` |
| `No prompts found for <year>` | Claude Code deletes old transcripts (`cleanupPeriodDays`): try `--year all` |
| `Skipped … unreadable file(s)` | A transcript is locked or not readable by your user; the recap is made without it |
| `Could not write …` | The folder is missing or read-only: `--out <file>` |
| Nothing opens | No browser on this machine (server, container): open the HTML file printed at the end |

## Make it funnier

The best first PRs:

- **A new roast or card.** A card is one block in [`src/cards.js`](src/cards.js) that returns an SVG string; its words live in [`src/i18n.js`](src/i18n.js).
- **A new language.** Copy the `en` block in `src/i18n.js`.
- **A new sound.** The whole synth is the `A` object in [`src/html.js`](src/html.js).

See [CONTRIBUTING.md](CONTRIBUTING.md). `npm run demo` shows the cards on synthetic data, `npm test` runs the tests.

## Share yours

Post your receipt with **#clauderecapped**. If Claude roasted you well, a ⭐ helps other people get roasted too.

---

<sub>Built by [Ngoda Boece](https://ngodaboece.com/en/), AI & data student in Paris. Unofficial fan project. Not affiliated with Anthropic or Spotify. “Claude” and “Claude Code” are trademarks of Anthropic. The demo uses synthetic data. [Full-quality video](https://github.com/Ngoda-Boece/claude-recapped/blob/main/docs/demo.mp4).</sub>
