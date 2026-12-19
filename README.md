# Tinginys

[![Test and publish](https://github.com/aimerge-studio/tinginys/actions/workflows/site.yml/badge.svg)](https://github.com/aimerge-studio/tinginys/actions/workflows/site.yml)

**[Open the site](https://aimerge-studio.github.io/tinginys/)** (in Lithuanian)

![The Tinginys home page with a slice of the dessert](site/og.png)

*Tinginys* means "lazybones". It is also a classic Lithuanian dessert: broken biscuits, butter, cocoa and condensed milk, rolled into a log and left in the fridge. No oven.

This repo holds two things:

- **The calculator**, `site/calc.js`: how much of everything you need for a number of people, or for the biscuits you already have. One file, no dependencies.
- **The website**, `site/`: the recipe, the calculator, a dessert you can slice on the screen, and reviews from witnesses that cannot be trusted. Eight more pages cover other versions (no condensed milk, white, chocolate, nuts, lighter), calories, storage and other no-bake desserts. Plain HTML, CSS and JavaScript. No build step, cookies, tracking or outside requests.

## Use the calculator

Copy `site/calc.js` into your project. It works in Node, Bun and the browser, where it appears as `TinginysCalculator`.

```js
const { calculate } = require("./calc.js");

calculate({ people: 8, nuts: true }).ingredients;
// { biscuits: 400, butter: 180, milk: 397, cocoa: 25, nuts: 70 }  (grams)

calculate({ mode: "biscuits", biscuits: 800 });
```

| Option | Meaning |
| --- | --- |
| `mode` | `"people"` (default) or `"biscuits"` |
| `people` | how many will eat, up to 200 |
| `biscuits` | grams of biscuits you have, up to 20,000 |
| `hunger` | 0 to 2, where 1 is normal |
| `nuts` | `true` adds nuts |

The result also has the log length (`logLengthCm`), `slices`, whole cans of condensed milk (`milkCans`) and hours in the fridge (`chillHours`). Amounts are rounded to what a kitchen scale can show.

`scaleAmount(amount, factor, unit)` scales one ingredient of any other recipe with the same rounding. The recipe pages use it.

## Run it

```sh
git clone https://github.com/aimerge-studio/tinginys.git
cd tinginys
bun run start   # http://localhost:8000, needs Python 3
bun test
```

Both commands need [Bun](https://bun.sh). To only look at the site, open `site/index.html`.

## What is where

```
site/      everything that gets published
tests/     calculator and page checks
.github/   runs the tests, then publishes site/ to GitHub Pages
```

Every push to `main` is tested and then published. If a test fails, the live site stays as it was.

## Contributing

Recipe fixes, better Lithuanian and new unreliable witnesses are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE). The recipes linked as sources belong to their authors.
