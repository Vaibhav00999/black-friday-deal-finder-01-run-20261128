# black-friday-deal-finder-01-run-20261128

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Vaibhav00999/black-friday-deal-finder-01-run-20261128/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Vaibhav00999/black-friday-deal-finder-01-run-20261128/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealVerdict — a verdict-led Black Friday 2026 deal finder. 36 deals checked at the store, each scored 0–100 with a verdict (TRUE LOW, STRONG PRICE or ROUTINE SALE), and the same product compared across stores with the exact price gap flagged. Twelve of the 36 deals are labelled ROUTINE SALE, because a small cut is not a bargain just because it is Black Friday. Every price was read from a source that names the store (The Shortcut, Benzinga via TradingView, NBC Select, Yahoo Shopping, Product Bible, Home Stuff Reviews), 20–27 Nov 2026; five more deals were found and dropped rather than included unverified.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no framework, no network loads at runtime — plain static files under `app/`, one clear job per file (`data.js` the deals, `score.js` the formula, `render.js` the views, `app.js` the routing and state).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
