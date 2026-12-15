#!/usr/bin/env bash
# Deploy Payout Tavern to Onyx testnet. Prereq: poster key funded via
# https://faucet.gno.land (select Onyx / onyx-1). A realm cannot be
# redeployed at the same path — this simulates first and aborts on failure.
set -euo pipefail
source "$(dirname "$0")/common.sh"
ensure_proxy
cd "$ROOT"

echo "Poster $POSTER_ADDR balance:"
balance "$POSTER_ADDR"

echo "== simulate addpkg (dry run)"
nice -n 10 gnokey maketx addpkg \
  -pkgpath "$PKG" -pkgdir ./payouttavern \
  -gas-fee 100000ugnot -gas-wanted 50000000 -max-deposit 20000000ugnot \
  -simulate only -home "$KEYHOME" -insecure-password-stdin \
  -chainid "$CHAINID" -remote "$REMOTE" "$POSTER_KEY" <"$PWFILE"

run_tx "addpkg deploy $PKG" addpkg \
  -pkgpath "$PKG" -pkgdir ./payouttavern \
  -gas-fee 100000ugnot -gas-wanted 50000000 -max-deposit 20000000ugnot \
  -memo "Payout Tavern - Gnome Tavern Hackathon" \
  "$POSTER_KEY"

echo "Waiting for package enablement (approvals oracle)..."
sleep 15
echo "Render: https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"
curl -s -o /dev/null -w "gnoweb HTTP %{http_code}\n" --max-time 30 \
  "https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern" || true
echo "Poster balance after deploy:"
balance "$POSTER_ADDR"
