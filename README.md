[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/cnboy999/makefun-blackfriday-deal-finder-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/cnboy999/makefun-blackfriday-deal-finder-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Bounty: https://make.fun/bounty/black-friday-deal-finder-01

# Deal Lantern — Black Friday deal finder

A static deal-finder site for Black Friday 2026. It lists 36 real deals
across 14 categories — laptops, audio, gaming, TVs, phones, wearables,
tablets, e-readers, PC gear, monitors, kitchen, toys, smart home and
outdoor — each with its product, store, link to the product at that store,
sale price, usual price, discount, the time its price was checked, where
the price was read, and a signal saying whether it is really a deal
(new low, strong price, routine sale, or inflated sale, with the evidence).

Every price was found and checked on Friday 27 November 2026 by reading
the store page or a deals roundup that names the store. Nothing is
invented and no link is guessed.

The board is searchable and filterable by category, store and discount,
sortable by discount, saving or price, and works on a desktop and on a
phone. It is plain static files under `app/` with no build step and no
network requests: serve `app/` with any static server and open
`index.html`.

`main.ts` (Node 22) copies `app/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored make.fun library.
