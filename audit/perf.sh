#!/usr/bin/env bash
# Phase 1 performance baseline: curl timings x5, Lighthouse x5 mobile + x5 desktop, PSI field data.
# Usage: bash perf.sh [url]   (rerun unchanged in Phase 5 for before/after)
set -euo pipefail
URL="${1:-https://podcasthub.ae/studios}"
OUT="$(cd "$(dirname "$0")" && pwd)/out"
mkdir -p "$OUT/lh"
export CHROME_PATH="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

echo "dns,connect,tls,ttfb,total,size,http" > "$OUT/curl.csv"
for i in 1 2 3 4 5; do
  curl -s -o /dev/null -A "Mozilla/5.0 PodcastHubAudit" -H "Cache-Control: no-cache" \
    -w "%{time_namelookup},%{time_connect},%{time_appconnect},%{time_starttransfer},%{time_total},%{size_download},%{http_version}\n" \
    "$URL?cb=$RANDOM" >> "$OUT/curl.csv"
  sleep 1
done
curl -sI "$URL" > "$OUT/headers.txt"

for preset in mobile desktop; do
  for i in 1 2 3 4 5; do
    extra=()
    [[ $preset == desktop ]] && extra=(--preset=desktop)
    npx lighthouse "$URL" ${extra[@]+"${extra[@]}"} --quiet --output=json --output-path="$OUT/lh/$preset-$i.json" \
      --chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility,best-practices,seo || echo "run $preset-$i failed"
  done
done

curl -s "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=$URL&strategy=mobile&category=performance" -o "$OUT/psi-mobile.json" || true
curl -s "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://podcasthub.ae/&strategy=mobile&category=performance" -o "$OUT/psi-origin-mobile.json" || true
echo done
