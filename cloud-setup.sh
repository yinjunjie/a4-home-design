#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/全屋模型/源码"
npm ci --no-audit --no-fund
if [[ "$(uname -s)" == Linux && -z "${CHROMIUM_PATH:-}" ]]; then
  if ! node --input-type=module -e 'import {launchBrowser} from "./browser.mjs"; const b=await launchBrowser(); await b.close()' >/dev/null 2>&1; then
    npm run browser:install
  fi
fi
node --input-type=module -e 'import {launchBrowser} from "./browser.mjs"; const b=await launchBrowser(); console.log("Browser",b.version()); await b.close()'
