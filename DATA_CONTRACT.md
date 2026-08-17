# ResearchPon Data Contract

Automated updaters (Jules, scheduled bots, PR agents) may change **only**:

- `src/data/seed-data.js`

Do **not** replace `index.html`. Do **not** rewrite CSS or UI JavaScript.

The UI reads a *normalized* paper. Seed data may use either the current
June-2026 field names or the golden-era field names. `src/app.js` maps both.

## Required shape

```js
const SEED_DATA = {
  last_updated: "2026-06-23T14:30:00Z",
  countries: {
    "US": {                 // or China / Japan / Korea / Russia
      name: "United States",
      institutions: {
        "MIT": {
          name: "MIT",
          country: "US",
          papers: [ /* Paper */ ]
        }
      }
    }
  }
};
```

## Paper fields

Preferred (either column is accepted):

| UI reads | Preferred | Also accepted |
| --- | --- | --- |
| `title` | `title` | — |
| `summary` | `summary` | `summary_jp` |
| `analysis.analysis` | `analysis: { analysis }` | `analysis_jp` |
| `analysis.prospects` | `analysis: { prospects }` | `prospects_jp` |
| `published` | `published` | `published_date` |
| `link` | `link` | `doi` |
| `source` | `source` | `journal` / `conference` |
| `categories` | `categories` (`cs.AI` …) | inferred from `keywords` |
| `authors` | `[{ name, affiliation }]` | `["Name"]` |
| `institution` | institution key / name | — |
| `country` | `US` `CN` `JP` `KR` `RU` | `China` `Japan` `Korea` `Russia` |

## Rules

1. Keep `const SEED_DATA = { ... };` as the only top-level binding in this file.
2. Do not introduce a second `index.html` dump of CSS/JS.
3. After editing, run `python scripts/validate-seed.js` (Node) or open the app and confirm cards show Japanese summaries, not `undefined`.
4. Country tabs are `US / CN / JP / KR / RU`. Country *object keys* may stay as `China` etc.; the adapter maps them.
