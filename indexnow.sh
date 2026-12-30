#!/usr/bin/env bash
# Submit all URLs in sitemap.xml to IndexNow (Bing, Copilot, ChatGPT Search, Yandex, etc.)
set -euo pipefail

HOST="artligent.com"
KEY="7808fe6ccdefefb127cfbb41cf1fa2bd"
KEY_LOCATION="https://${HOST}/${KEY}.txt"
SITEMAP="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/sitemap.xml"

PAYLOAD=$(python3 - <<PYEOF
import json, xml.etree.ElementTree as ET
tree = ET.parse("${SITEMAP}")
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
urls = [e.text for e in tree.findall(".//sm:loc", ns)]
print(json.dumps({
    "host": "${HOST}",
    "key": "${KEY}",
    "keyLocation": "${KEY_LOCATION}",
    "urlList": urls,
}, indent=2))
PYEOF
)

CODE=$(curl -s -o /tmp/indexnow_resp.txt -w '%{http_code}' \
  -X POST "https://api.indexnow.org/indexnow" \
  -H "Content-Type: application/json; charset=utf-8" \
  -d "$PAYLOAD")

echo "IndexNow HTTP status: ${CODE}"
if [ -s /tmp/indexnow_resp.txt ]; then
  cat /tmp/indexnow_resp.txt
  echo
fi
rm -f /tmp/indexnow_resp.txt

# 200 OK or 202 Accepted = success
if [ "$CODE" != "200" ] && [ "$CODE" != "202" ]; then
  exit 1
fi
