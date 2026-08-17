# Jules / automated updater instructions

When asked to refresh research papers for ResearchPon:

1. Edit **only** `src/data/seed-data.js`.
2. Do not open, rewrite, or replace `index.html`.
3. Do not modify files under `src/ui/` or `src/styles/` or `src/app.js`.
4. Keep `const SEED_DATA = { ... };` as the sole data export.
5. Follow `DATA_CONTRACT.md` field names. `summary_jp` / `analysis_jp` / `prospects_jp` are accepted.
6. Run `node scripts/validate-seed.js` before finishing.
