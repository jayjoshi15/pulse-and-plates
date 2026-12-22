# Design system

Dark is the default. Light is `:root[data-theme=light]`. All values live at the top of `docs/styles.css`; use the token, not the hex value.

## Colour meanings

| Meaning | Token | Dark | Light |
| --- | --- | --- | --- |
| Primary brand: actions, links, selection | `--accent`, `--accent-fill` | `#a5a8ff`, `#5f5ce5` | `#4a48c4`, `#5653d6` |
| Secondary brand: soft highlight | `--accent-soft` | indigo at 15% | indigo at 12% |
| Background | `--bg` | `#000` | `#f2f2f7` |
| Card, raised surface | `--card`, `--raised` | `#1c1c1e`, `#2c2c2e` | `#fff`, `#f2f2f7` |
| Primary and secondary text | `--ink`, `--muted` | white, 72% white | black, `#525258` |
| Positive | `--good` | `#30d158` | `#15702d` |
| Warning | `--warn` | `#ffb86b` | `#8c5200` |
| Error or stop | `--bad` | `#ff6961` | `#c80014` |
| Calories | `--ring-calories` | `#fa114f` | `#fa114f` |
| Protein | `--protein` | `#00f5ea` | `#006c78` |
| Carbohydrate | `--carbs` | `#ffab91` | `#a8431a` |
| Fat | `--fat` | `#d183ff` | `#7d36a3` |
| Fibre | `--fiber` | `#7ddc9a` | `#15702d` |
| Water | `--water` | `#64d2ff` | `#00639b` |
| Recovery | `--recovery` | `#64d2ff` | `#00639b` |
| Sleep | `--sleep` | `#9491ff` | `#4340bd` |
| Workout and movement | `--ring-workout`, `--bars-move` | `#a5a8ff` | `#5f5ce5` |
| Main and helping muscles | `--muscle-main`, `--muscle-help` | `#ff2d55`, `#ff9f0a` | same |

Rules:

- One colour has one meaning on every page. Macros always appear as Protein, Carbs, Fat, Fibre, in that order, with their names (`macroRow` in `docs/coach.js`).
- Colour is never the only cue. Pair it with a word, an icon or a number.
- Text needs at least 4.5:1 on its real background, in both themes. `qa/browser.cjs` measures it on the v60 screens.
- No yellow for large areas or text.

## Shape, type and space

- Radii: `--r-card` 20 px for cards, `--r-ctrl` 12 px for controls, `--r-pill` for chips and pills.
- Type: `--t-display`, `--t-title`, `--t-body`, `--t-sub`, `--t-cap`. System font, sentence case. Sizes are in `rem`, so Dynamic Type works.
- Tap targets are at least 44 × 44 px. Leave 8 px between controls.

## Glass

Liquid Glass is for controls that float over content: the tab bar, the top bar, the rest timer, toasts and controls over photos. Cards, lists and charts stay solid. Settings → Display has Clear, Balanced and Tinted. Reduce Transparency removes the blur.

## Honest numbers

- Missing is never zero. Say what is missing and how to add it.
- Say where a number comes from: measured, estimated or worked out.
- Don't draw a graphic that suggests parts nobody measured.
