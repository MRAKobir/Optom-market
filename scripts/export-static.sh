#!/usr/bin/env bash
# Builds a self-contained static copy of the homepage into ./out that works
# from any folder (relative paths, no "_"-prefixed folders).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf out
STATIC_EXPORT=1 npx next build
cd out
for f in index.html $(find _next -name '*.js' -o -name '*.css'); do
  sed -i -e 's#\([\\]\?"\)/_next/#\1./_next/#g' -e 's#\([\\]\?"\)/images/#\1./images/#g' "$f"
done
mv _next assets
for f in index.html $(find assets -name '*.js' -o -name '*.css'); do sed -i 's#_next/#assets/#g' "$f"; done
find assets/static -mindepth 1 -maxdepth 1 -type d ! -name chunks ! -name media -exec rm -rf {} +
rm -rf 404.html _not-found* __next.* index.txt
sed -i 's#</title>#</title><meta name="claude:search" content="Homepage for a general merchandise market in Tashkent selling electronics, kitchenware, bathroom and household goods, cleaning supplies and tools. Visitors browse departments, filter featured products, read about the store and find contact details. Clean off-white retail layout with a cobalt accent, in Uzbek and Russian."/>#' index.html
echo "Static site ready in ./out"
