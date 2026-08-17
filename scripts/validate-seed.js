#!/usr/bin/env node
/* Validate src/data/seed-data.js without touching UI files. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const seedPath = path.join(__dirname, '..', 'src', 'data', 'seed-data.js');
const src = fs.readFileSync(seedPath, 'utf8');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(src + '\nthis.SEED_DATA = SEED_DATA;', sandbox);

const data = sandbox.SEED_DATA;
if (!data || typeof data !== 'object') {
  console.error('SEED_DATA is missing');
  process.exit(1);
}
if (!data.countries || typeof data.countries !== 'object') {
  console.error('SEED_DATA.countries is missing');
  process.exit(1);
}

let papers = 0;
let missingTitle = 0;
let missingSummary = 0;
const countries = Object.keys(data.countries);
for (const [cc, country] of Object.entries(data.countries)) {
  const insts = (country && country.institutions) || {};
  for (const inst of Object.values(insts)) {
    for (const paper of (inst.papers || [])) {
      papers += 1;
      if (!paper.title) missingTitle += 1;
      const summary = paper.summary || paper.summary_jp;
      if (!summary) missingSummary += 1;
    }
  }
}

console.log('last_updated:', data.last_updated || '(none)');
console.log('countries:', countries.join(', '));
console.log('papers:', papers);
if (missingTitle) console.error('papers missing title:', missingTitle);
if (missingSummary) console.error('papers missing summary/summary_jp:', missingSummary);
if (!papers || missingTitle || missingSummary) process.exit(1);
console.log('OK');
