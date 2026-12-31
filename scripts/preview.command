#!/bin/bash
# Run from Terminal or Finder. This script never targets the live frameproof project.
set -euo pipefail
export PATH="$HOME/.local/bin:$HOME/.hermes/node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export WRANGLER_SEND_METRICS=false ASTRO_TELEMETRY_DISABLED=1
root=$(cd "$(dirname "$0")/.." && pwd)
project=makecontactsheet-preview
if [[ $# -gt 1 || ( $# -eq 1 && "$1" != --check-only ) ]]; then
  echo "Usage: preview.command [--check-only]" >&2
  exit 2
fi
work=$(mktemp -d "${TMPDIR:-/tmp}/makecontactsheet-preview.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
cd "$work"

# Build from a snapshot without the production Wrangler configuration or .env files.
for item in src public scripts package.json package-lock.json tsconfig.json env.d.ts astro.config.mjs; do
  cp -R "$root/$item" .
done
npm ci --no-audit --no-fund
cli="$work/node_modules/.bin/wrangler"
npm run check
npm run build
node scripts/verify-i18n.js
node --experimental-strip-types scripts/test-adsense-readiness.mjs --dist
node scripts/comprehensive-i18n-e2e-test.js
npm test

# Only change the disposable output. Keep real analytics and indexing off this copy.
node --input-type=module <<'JS'
import { readdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const pages = readdirSync('dist', {recursive:true}).filter(file => file.endsWith('.html'));
assert.ok(pages.includes('index.html') && pages.includes('about-us.html'));
for (const name of pages) {
  const file = 'dist/' + name;
  const html = readFileSync(file, 'utf8')
    .replace(/<script[^>]*src="https:\/\/www\.googletagmanager\.com\/gtag\/js[^"]*"[^>]*><\/script>/g, '')
    .replace(/<script[^>]*>\s*window\.dataLayer\s*=.*?<\/script>/gs, '')
    .replace(/<meta name="robots" content="[^"]*"\s*\/?>/g, '<meta name="robots" content="noindex, nofollow">');
  assert.ok(!html.includes('googletagmanager.com/gtag/js') && !html.includes("gtag('config'"), file);
  assert.ok(html.includes('name="robots" content="noindex, nofollow"'), file);
  writeFileSync(file, html);
}
appendFileSync('dist/_headers', '\n/*\n  X-Robots-Tag: noindex, nofollow\n');
console.log('Prepared', pages.length, 'preview pages');
JS
if [[ ${1:-} == --check-only ]]; then
  echo "Checks completed without uploading."
  exit 0
fi
echo "Checking Cloudflare access for $project"
"$cli" pages deployment list --project-name="$project" >/dev/null
"$cli" pages deploy dist --project-name="$project" --branch=preview --commit-message="Review Make Contact Sheet"
