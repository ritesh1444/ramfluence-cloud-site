#!/usr/bin/env bash
# ============================================================
# Ramfluence — one-shot, idempotent deploy for ramfluence.cloud
# Sets up php-fpm (isolated to this site), deploys files, data
# store, PHP handler, then reloads Apache (configtest-gated).
# Other apps on the box are NOT touched. Safe to re-run.
# ============================================================
DOCROOT=/var/www/ramfluence.cloud
PRIV=/var/www/rf-cloud-data
REPO=https://github.com/ritesh1444/ramfluence-cloud-site
say(){ echo "▶ $*"; }

say "1) php-fpm (install only if missing)"
if ! ls /run/php/php*-fpm.sock >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq
  apt-get install -y php-fpm php-cli >/dev/null 2>&1
fi
FPMSVC=$(systemctl list-unit-files 'php*-fpm.service' 2>/dev/null | grep -o 'php[0-9.]*-fpm' | head -1)
[ -n "$FPMSVC" ] && systemctl enable --now "$FPMSVC" >/dev/null 2>&1
SOCK=$(ls /run/php/php*-fpm.sock 2>/dev/null | head -1)
if [ -z "$SOCK" ]; then echo "✗ php-fpm socket not found — aborting"; exit 1; fi
say "   php $(php -r 'echo PHP_VERSION;' 2>/dev/null)  sock=$SOCK  svc=$FPMSVC"

say "2) Apache modules (idempotent)"
a2enmod proxy proxy_fcgi setenvif >/dev/null 2>&1

say "3) Deploy site files from GitHub"
rm -rf /tmp/rfc
git clone --depth 1 -q "$REPO" /tmp/rfc || { echo "✗ clone failed"; exit 1; }
mkdir -p "$DOCROOT"
cp -r /tmp/rfc/index.html /tmp/rfc/service.html /tmp/rfc/css /tmp/rfc/js /tmp/rfc/admin /tmp/rfc/contact.php "$DOCROOT"/
chown -R www-data:www-data "$DOCROOT"

say "4) Private data store (OUTSIDE web root) + writable dirs"
mkdir -p "$PRIV" "$DOCROOT/data/uploads"
[ -f "$DOCROOT/data/content.js" ] || : > "$DOCROOT/data/content.js"
chown -R www-data:www-data "$PRIV" "$DOCROOT/data"
chmod 750 "$PRIV"

say "5) PHP handler into THIS site's vhosts only (others untouched)"
for F in /etc/apache2/sites-available/ramfluence.cloud.conf /etc/apache2/sites-available/ramfluence.cloud-le-ssl.conf; do
  [ -f "$F" ] || continue
  SOCK="$SOCK" python3 - "$F" <<'PY'
import os, sys
f = sys.argv[1]; sock = os.environ["SOCK"]; s = open(f).read()
if ("proxy:unix:%s" % sock) in s:
    print("   already:", f); raise SystemExit
blk = '    <FilesMatch "\\.php$">\n        SetHandler "proxy:unix:%s|fcgi://localhost"\n    </FilesMatch>\n' % sock
i = s.rfind("</VirtualHost>")
open(f, "w").write(s[:i] + blk + s[i:]); print("   added to:", f)
PY
done

say "6) configtest + graceful reload (Ashaeiynn stays up)"
if apache2ctl configtest 2>&1 | grep -q "Syntax OK"; then
  systemctl reload apache2 && say "   apache reloaded ✓"
else
  echo "✗ CONFIGTEST FAILED — NOT reloading:"; apache2ctl configtest; exit 1
fi

say "7) live tests"
echo -n "   /admin/api.php?me -> "; curl -s "https://ramfluence.cloud/admin/api.php?action=me"; echo
echo -n "   contact.php       -> "; curl -s -X POST "https://ramfluence.cloud/contact.php" -H 'Content-Type: application/json' -d '{"type":"newsletter","email":"deploytest@ramfluence.cloud"}'; echo
echo -n "   /admin/ page      -> "; curl -s -o /dev/null -w "%{http_code}\n" "https://ramfluence.cloud/admin/"
echo -n "   data/content.js   -> "; curl -s -o /dev/null -w "%{http_code}\n" "https://ramfluence.cloud/data/content.js"
echo -n "   ashaeiynn safe    -> "; curl -s -o /dev/null -w "%{http_code}\n" -k -H "Host: panel.ashaeiynn.com" https://127.0.0.1/
echo "✅ DEPLOY DONE — panel: https://ramfluence.cloud/admin/"
