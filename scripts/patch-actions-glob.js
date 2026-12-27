/**
 * @license
 * SPDX-License-Identifier: MIT
 *
 * SPDX-FileCopyrightText: 2025-2026 Ryan Johnson
 */

/* eslint-env node */

/* global require, __dirname, console */

const fs = require('fs');
const path = require('path');

// @actions/glob 0.7.0 calls Minimatch#matchOne(), which minimatch 11 removed,
// and globEscape() uses a quadratic lookahead. The vendored package already
// contains both fixes. If npm installs the upstream package instead, copy the
// patched module over it.
const patternFile = path.resolve(
  __dirname,
  '../node_modules/@actions/glob/lib/internal-pattern.js'
);
const vendorPatternFile = path.resolve(__dirname, '../vendor/actions-glob/lib/internal-pattern.js');
const patchedMatchMarker = 'this.minimatch.match(IS_WINDOWS ? itemPath.replace(';
const patchedGlobEscapeMarker = 'lastCloser >= k + 2';

if (!fs.existsSync(vendorPatternFile)) {
  console.error(`Missing ${vendorPatternFile}.`);
  process.exit(1);
}

if (!fs.existsSync(patternFile)) {
  console.error(`Missing ${patternFile}. Install dependencies first.`);
  process.exit(1);
}

const installedRealPath = fs.realpathSync(patternFile);
const vendorRealPath = fs.realpathSync(vendorPatternFile);

if (installedRealPath !== vendorRealPath) {
  fs.copyFileSync(vendorPatternFile, patternFile);
}

const source = fs.readFileSync(patternFile, 'utf8');
if (!source.includes(patchedMatchMarker) || !source.includes(patchedGlobEscapeMarker)) {
  console.error('@actions/glob is missing the required local patches.');
  process.exit(1);
}
