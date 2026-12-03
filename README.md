<div align="center">

<img src="docs/hero.png" alt="prompt-wrapped story cards: prompts typed, top prompts, prompt DNA, persona, prompting age" width="100%">

# prompt-wrapped

**Your year in Claude Code, Wrapped-style.**<br>
Not just token counts: your most-typed prompts, your prompt DNA, your persona and your *prompting age*.

[![zero dependencies](https://img.shields.io/badge/dependencies-0-F59C8F)](package.json)
[![100% local](https://img.shields.io/badge/data-100%25%20local-2BDE73)](#privacy)
[![node](https://img.shields.io/badge/node-%E2%89%A518-F59C8F)](package.json)
[![license MIT](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)
[![CI](https://github.com/Ngoda-Boece/prompt-wrapped/actions/workflows/ci.yml/badge.svg)](https://github.com/Ngoda-Boece/prompt-wrapped/actions/workflows/ci.yml)

```sh
npx github:Ngoda-Boece/prompt-wrapped
```

One command, under a minute, 12 story cards in your browser, ready to post.

[English](README.md) · [Français](README.fr.md)

</div>

---

<img src="docs/demo.gif" alt="The story viewer playing all 12 cards" width="300" align="right">

## Why

`/usage` and `/stats` tell you *how much*. Nobody tells you *how* you use Claude Code.

prompt-wrapped reads the history Claude Code already keeps on your machine and turns it into a Wrapped-style story:

| # | Card | What it says |
|---|------|--------------|
| 1 | **Intro** | Your year at a glance |
| 2 | **You typed** | Prompts, sessions, active days |
| 3 | **Most played project** | The folder you spent the year in |
| 4 | **Top artist** | Your most-used model and its share of tokens |
| 5 | **Top prompts** | The prompts you type again and again (`continue`, anyone?) |
| 6 | **Top genres** | The tools Claude used most for you |
| 7 | **Tokens used** | Total tokens, novels-worth of output, and how many times you said *make no mistakes* |
| 8 | **Prime time** | Peak hour, favourite day, longest streak, biggest day |
| 9 | **Prompt DNA** | Words per prompt, context given, questions, “ok/continue” rate, politeness, plan mode, interruptions |
| 10 | **Persona** | The Architect, The Speedrunner, The Night Shift, The Conductor… and why |
| 11 | **Prompting age** | A (very unscientific) score of how you prompt |
| 12 | **Summary** | The one card everyone shares |

Every card exports to a **1080×1920 PNG**: Instagram/TikTok story size, ready to post.

<br clear="right">

## Use it

```sh
npx github:Ngoda-Boece/prompt-wrapped              # this year, your system language
npx github:Ngoda-Boece/prompt-wrapped --lang fr    # cards in French
npx github:Ngoda-Boece/prompt-wrapped --year all   # everything you have
npx github:Ngoda-Boece/prompt-wrapped --json       # raw stats, build your own thing
```

| Option | Default | |
|---|---|---|
| `--year <yyyy\|all>` | current year | Year to unwrap |
| `--lang <en\|fr>` | system locale | Card language |
| `--out <file>` | `./prompt-wrapped-<year>.html` | Output file |
| `--dir <path>` | `$CLAUDE_CONFIG_DIR` or `~/.claude` | Where Claude Code keeps its history |
| `--json` | | Print stats as JSON |
| `--no-open` | | Don't open the browser |

In the viewer: **→ / space** next, **←** back, **p** pause, swipe on mobile. Buttons let you download one card or all of them.

## Privacy

- **Nothing leaves your machine.** No network calls, no telemetry, no account. The output is a single HTML file.
- **Zero dependencies.** About 1,000 lines of plain Node you can read in ten minutes. Start with [`src/collect.js`](src/collect.js).
- **Share-safe mode.** Hit *Hide project names* before exporting. Top prompts only include short ones (≤ 6 words), which are almost always generic.

## How the numbers are computed

Claude Code writes one JSONL transcript per session in `~/.claude/projects/`. prompt-wrapped:

- counts a **prompt** as a message you typed: not tool results, not slash-command output, not subagent traffic;
- counts **tokens** as input + output + cache reads + cache writes, deduplicated by message id (Claude Code writes one message over several lines);
- groups folders into **projects** (`my-app/apps/web` → `my-app`);
- caps very long prompts at 200 words in averages, so one pasted document doesn't make you a novelist.

The **persona** is the strongest of nine signals (plan-mode share, short prompts, night prompts, politeness, subagents…). The **prompting age** blends prompt length, context given (files, paths, code), plan mode, questions, and how often you just say “continue” or report a bug. It's a joke with honest inputs. See [`src/analyze.js`](src/analyze.js).

Numbers can differ a little from `/stats`: Claude Code deletes old transcripts after a while (see `cleanupPeriodDays`), and `/stats` counts every message, not just the ones you typed.

## Make it better

The best first PRs:

- **A new card.** Each card is one function in [`src/cards.js`](src/cards.js) that returns an SVG string.
- **A new language.** Copy the `en` block in [`src/i18n.js`](src/i18n.js).
- **A new persona.** Add a signal in `analyze.js` and its text in `i18n.js`.

See [CONTRIBUTING.md](CONTRIBUTING.md). Run `npm run demo` to see the cards on synthetic data and `npm test` to run the tests.

## Share yours

Post your summary card with **#promptwrapped**. If it made you laugh, a ⭐ helps other people find it.

---

<sub>Unofficial fan project. Not affiliated with Anthropic or Spotify. “Claude” and “Claude Code” are trademarks of Anthropic. The demo images use synthetic data.</sub>
