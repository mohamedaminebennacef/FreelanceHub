#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
OUT="$ROOT/EXAM_MOBILE_Amri_Salim_Bennacef_MohamedAmine_Bricola.zip"
rm -f "$OUT"
STAGING="$(mktemp -d)"
mkdir -p "$STAGING/projet" "$STAGING/captures" "$STAGING/validation"
rsync -a --exclude='node_modules/' --exclude='.expo/' --exclude='dist/' --exclude='build/' --exclude='.git/' --exclude='.env' --exclude='.env.local' --exclude='.env.*.local' --exclude='*.zip' --exclude='.playwright-mcp/' --exclude='/captures/' --exclude='/validation/' --exclude='/rapport.pdf' ./ "$STAGING/projet/"
rm -f "$STAGING/projet/make-zip.sh" "$STAGING/projet/make-zip.ps1"
cp -a captures/. "$STAGING/captures/"
cp -a validation/. "$STAGING/validation/"
cp README.md "$STAGING/README.md"
cp DECLARATION_SOURCES.md "$STAGING/"
cp rapport.pdf "$STAGING/"
(cd "$STAGING" && zip -qr "$OUT" .)
rm -rf "$STAGING"
echo "Archive créée: $OUT"
