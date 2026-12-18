#!/usr/bin/env bash
# Tests public/.htaccess against a real Apache 2.4 serving out/.
# Run in CI after the export build (needs Docker). Usage: scripts/apache-test.sh
set -u
PORT=8080
BASE="http://localhost:$PORT"
fails=0

docker rm -f nyc-apache >/dev/null 2>&1 || true
docker run -d --name nyc-apache -p $PORT:80 -v "$PWD/out:/usr/local/apache2/htdocs:ro" httpd:2.4 sh -c '
  sed -i \
    -e "s/^#\(LoadModule rewrite_module\)/\1/" \
    -e "s/^#\(LoadModule headers_module\)/\1/" \
    -e "s/^#\(LoadModule deflate_module\)/\1/" \
    -e "/<Directory \"\/usr\/local\/apache2\/htdocs\">/,/<\/Directory>/ s/AllowOverride None/AllowOverride All/" \
    conf/httpd.conf && httpd-foreground' >/dev/null
for i in $(seq 1 30); do curl -s -o /dev/null "$BASE/" && break; sleep 1; done

# check <description> <expected status> <expected Location suffix or -> <curl args...>
check() {
  local desc=$1 want=$2 loc=$3; shift 3
  local got
  got=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$@")
  local code=${got%% *} where=${got#* }
  if [ "$code" != "$want" ] || { [ "$loc" != "-" ] && [[ "$where" != *"$loc" ]]; }; then
    echo "FAIL  $desc: got $code $where (want $want $loc)"; fails=$((fails+1))
  else
    echo "ok    $desc: $code $where"
  fi
}
header() {
  local desc=$1 name=$2 pattern=$3 url=$4
  if curl -sI "$url" | grep -qiE "^$name: .*$pattern"; then echo "ok    $desc"
  else echo "FAIL  $desc: no '$name' matching '$pattern' on $url"; fails=$((fails+1)); fi
}

check "home page"                    200 -  "$BASE/"
check "page with trailing slash"     200 -  "$BASE/about/"
check "adds missing trailing slash"  301 "/about/" "$BASE/about"
check "nested page"                  200 -  "$BASE/conditions/cauda-equina/"
check "unknown URL returns 404"      404 -  "$BASE/does-not-exist/"
check "404 page body is served"      404 -  "$BASE/also/not/here"
check "old URL redirect"             301 "/conditions/spinal-infections/" "$BASE/spinal-infections"
check "old URL with slash redirect"  301 "/conditions/spinal-infections/" "$BASE/spinal-infections/"
check "unconfirmed redirect is off"  404 -  "$BASE/meet-dr-tindel"
check "www -> bare domain"           301 "https://nyspinaldisorders.com/about/" -H "Host: www.nyspinaldisorders.com" "$BASE/about/"
check "http -> https"                301 "https://nyspinaldisorders.com/about/" -H "Host: nyspinaldisorders.com" "$BASE/about/"
check "no loop behind Sucuri (https)" 200 - -H "Host: nyspinaldisorders.com" -H "X-Forwarded-Proto: https" "$BASE/about/"
check "sitemap"                      200 -  "$BASE/sitemap.xml"
check "robots"                       200 -  "$BASE/robots.txt"

if curl -s "$BASE/does-not-exist/" | grep -q "Page not found\|couldn"; then echo "ok    404 page shows the Not Found screen"
else echo "FAIL  404 page content"; fails=$((fails+1)); fi

asset=$(grep -o '/_next/static/[^"]*\.js' out/index.html | head -1)
header "HSTS"                     Strict-Transport-Security "max-age=31536000" "$BASE/"
header "nosniff"                  X-Content-Type-Options    "nosniff"          "$BASE/"
header "frame-ancestors"          Content-Security-Policy   "frame-ancestors 'self' https://app.storyblok.com"  "$BASE/"
header "CSP (full policy)"        "Content-Security-Policy(-Report-Only)?" "default-src 'self'"  "$BASE/"
header "HTML is rechecked"        Cache-Control             "no-cache"         "$BASE/about/"
header "hashed assets cached 1y"  Cache-Control             "immutable"        "$BASE$asset"

echo "--- Apache error log ---"; docker logs nyc-apache 2>&1 | grep -iE "error|alert|invalid" | grep -v "AH00558" || echo "(no errors)"
docker rm -f nyc-apache >/dev/null
if [ $fails -gt 0 ]; then echo "$fails Apache check(s) failed"; exit 1; fi
echo "All Apache checks passed."
