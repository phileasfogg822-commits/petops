/**
 * Writes server/public/version.json at build time so the login footer can
 * show the app version + build SHA without any server-code change.
 *
 *   node scripts/write-version-json.js
 *
 * Inputs:  package.json `version`; build SHA from PETOPS_BUILD_SHA,
 *          GITHUB_SHA, or `git rev-parse --short HEAD` (in that order).
 * Output:  server/public/version.json  { version, buildSha, buildDate }
 *          (served by express.static from server/public — same origin,
 *          no auth needed; fetch failures on the live site just hide it).
 */
'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

function gitSha() {
  try {
    return execSync('git rev-parse --short HEAD', { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

const buildSha = (process.env.PETOPS_BUILD_SHA || process.env.GITHUB_SHA || gitSha() || '').slice(0, 12);
const out = {
  version: pkg.version || '0.0.0',
  buildSha,
  buildDate: new Date().toISOString(),
};
const publicDir = path.join(root, 'server', 'public');
fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'version.json'), JSON.stringify(out, null, 2) + '\n');
console.log('version.json:', JSON.stringify(out));
