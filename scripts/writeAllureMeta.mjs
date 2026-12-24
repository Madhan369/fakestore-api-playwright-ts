import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const resultsDir = path.resolve(process.cwd(), 'allure-results');
fs.mkdirSync(resultsDir, { recursive: true });

// Read Playwright version from package.json
const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8'));
const playwrightVersion = pkg.devDependencies?.['@playwright/test'] ?? 'unknown';

// Load non-secret defaults from .env if present (process.env takes precedence)
const envFileValues = new Map();
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const rawLine of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const val = line
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    envFileValues.set(key, val);
  }
}

const getSetting = (key, fallback) => process.env[key] ?? envFileValues.get(key) ?? fallback;
const isCI = Boolean(process.env.CI);

// 1. environment.properties
const environmentLines = [
  `Base_URL=${getSetting('API_BASE_URL', 'https://fakestoreapi.com')}`,
  `Environment=${isCI ? 'GitHub Actions CI' : 'Local'}`,
  `Node_Version=${process.version}`,
  `Playwright_Version=${playwrightVersion}`,
  `OS=${os.type()} ${os.release()} (${os.arch()})`,
  `SLA_Threshold_MS=${getSetting('API_SLA_MS', '3000')}`,
  `Evidence_Mode=${getSetting('ATTACH_EVIDENCE', 'all')}`,
];
fs.writeFileSync(
  path.join(resultsDir, 'environment.properties'),
  environmentLines.join('\n') + '\n',
  'utf-8'
);

// 2. categories.json
const categories = [
  {
    name: 'Schema Validation Failures',
    matchedStatuses: ['failed'],
    messageRegex: '.*schema validation failed.*',
  },
  {
    name: 'SLA / Performance Failures',
    matchedStatuses: ['failed'],
    messageRegex: '.*to respond within.*|.*Timeout.*exceeded.*',
  },
  {
    name: 'Authentication Failures',
    matchedStatuses: ['failed'],
    messageRegex: '.*401.*|.*authentication.*|.*token.*',
  },
  {
    name: 'HTTP Status Mismatches',
    matchedStatuses: ['failed'],
    messageRegex: '.*Expected HTTP.*',
  },
  {
    name: 'Network / Infrastructure Errors',
    matchedStatuses: ['broken'],
    messageRegex: '.*ENOTFOUND.*|.*ECONNREFUSED.*|.*ETIMEDOUT.*|.*fetch failed.*',
  },
  {
    name: 'Product Defects',
    matchedStatuses: ['failed'],
  },
];
fs.writeFileSync(
  path.join(resultsDir, 'categories.json'),
  JSON.stringify(categories, null, 2) + '\n',
  'utf-8'
);

// 3. executor.json
const serverUrl = process.env.GITHUB_SERVER_URL ?? 'https://github.com';
const repo = process.env.GITHUB_REPOSITORY ?? '';
const runId = process.env.GITHUB_RUN_ID ?? '';
const repoUrl = repo ? `${serverUrl}/${repo}` : '';
const buildUrl = repoUrl && runId ? `${repoUrl}/actions/runs/${runId}` : '';

const executor = isCI
  ? {
      name: 'GitHub Actions',
      type: 'github',
      url: repoUrl,
      buildOrder: Number(process.env.GITHUB_RUN_NUMBER) || 1,
      buildName:
        `${process.env.GITHUB_WORKFLOW ?? 'API Tests'} #${process.env.GITHUB_RUN_NUMBER ?? ''}`.trim(),
      buildUrl,
      reportUrl: process.env.ALLURE_REPORT_URL ?? '',
    }
  : {
      name: 'Local CLI',
      type: 'local',
      buildName: `Playwright API Run (${os.hostname()})`,
      reportName: 'FakeStore API Allure Report',
    };

fs.writeFileSync(
  path.join(resultsDir, 'executor.json'),
  JSON.stringify(executor, null, 2) + '\n',
  'utf-8'
);

console.log('Generated Allure metadata files in allure-results/');
