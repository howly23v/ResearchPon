#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const seedPath = path.join(__dirname, '..', 'src', 'data', 'seed-data.js');
const src = fs.readFileSync(seedPath, 'utf8');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(src + '\nthis.SEED_DATA = SEED_DATA;', sandbox);

const alias = {
  US: 'US', CHINA: 'CN', JAPAN: 'JP', KOREA: 'KR', RUSSIA: 'RU',
  CN: 'CN', JP: 'JP', KR: 'KR', RU: 'RU'
};

let n = 0;
let withSummary = 0;
let withAnalysis = 0;
const codes = new Set();
for (const [cc, country] of Object.entries(sandbox.SEED_DATA.countries)) {
  for (const inst of Object.values(country.institutions || {})) {
    for (const paper of inst.papers || []) {
      n += 1;
      const summary = paper.summary || paper.summary_jp;
      const analysis = (paper.analysis && paper.analysis.analysis) || paper.analysis_jp;
      if (summary) withSummary += 1;
      if (analysis) withAnalysis += 1;
      codes.add(alias[String(cc).toUpperCase()] || cc);
    }
  }
}

console.log({ papers: n, withSummary, withAnalysis, codes: [...codes] });
if (n !== 56 || withSummary !== 56 || withAnalysis !== 56) process.exit(1);
if ([...codes].sort().join(',') !== 'CN,JP,KR,RU,US') process.exit(1);
console.log('normalize smoke OK');
