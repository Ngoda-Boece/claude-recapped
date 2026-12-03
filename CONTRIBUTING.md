# Contributing

Thanks for helping. The project stays **zero-dependency** and **100% local**: no PR that adds a network call or a runtime dependency.

## Setup

```sh
git clone https://github.com/Ngoda-Boece/prompt-wrapped
cd prompt-wrapped
npm test           # node:test, no install needed
npm run demo       # builds cards from synthetic data and opens them
node bin/prompt-wrapped.js   # your own data
```

## Add a card

1. Compute what you need in `src/analyze.js` (add it to the returned object).
2. Add a block in `buildCards()` in `src/cards.js`. A card is an SVG string, 1080×1920.
   - `T({...})` draws one line of text, `Lines({...})` wraps a paragraph.
   - Add `class="a"` and `style="--d:.3s"` to animate an element in; `a pop` pops it.
3. Add its words to **every** language in `src/i18n.js`.
4. `npm run demo` and check it in the browser, then `npm test`.

## Add a language

Copy the `en` block in `src/i18n.js`, translate it, and add the language to `pickLang()`. Keep the card texts short: they must fit on a phone.

## Ground rules

- Never print or export the content of long prompts. Only short recurring prompts appear on cards.
- Test with the fixture in `test/fixture.js`. Never commit real transcripts.
