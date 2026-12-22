# Changelog

## Unreleased

- A locked, deleted or oversized transcript no longer stops the recap: it is skipped, and the terminal says so.
- A huge pasted blob no longer freezes the analysis.
- Repeated keys, passwords, e-mails, links, phone numbers and absolute paths never become a “top prompt”.
- Text added by the editor (`<ide_opened_file>`…) is no longer counted as typed.
- Windows: the page opens from folders with `&` in their name. Linux without a desktop: no more crash after the file is written.
- Clear errors for a wrong `--year` or `--lang` and for an `--out` that cannot be written.

## 2.0.1 (2026-12-03)

- Published on npm: `npx claude-recapped`.
- README images load on the npm page too.

## 2.0.0 (2026-12-03)

- Renamed to **claude-recapped**.
- New look in Claude's palette (clay, cream, kraft, olive): editorial serif, paper grain, hand-drawn doodles, stickers.
- Roast mode: Claude talks to you on every card. New cards: “We need to talk”, “Most dramatic moments”, and a printed receipt.
- Sound design synthesized with the Web Audio API (no audio files): typing, whoosh, ticks, scribbles, drum roll, ta-da, printer, stamp, lo-fi loop.
- Splash screen and terminal boot, drum-roll reveals with confetti, hold to pause, swipe, 3D tilt, haptics, native share on phones.
- Responsive layouts for phone, tablet and desktop.

## 1.0.0 (2026-12-03)

- First release as prompt-wrapped: 12 story cards, PNG export, English and French.
