#!/usr/bin/env bash
# Deploy Payout Tavern to Gno.land MAINNET (gnoland-1) — required since the
# 11 Dec 2026 rule update: builds must be on mainnet by 18 Dec 01:00 UTC.
# The organizer sends deployment GNOT to the testnet deployer address
# (batch 2 by 16 Dec 13:00 UTC). This script is ready to fire the moment
# that lands: it refuses to run while the deployer is unfunded, simulates
# first, deploys the IDENTICAL package (same path, realm code untouched),
# seeds one small live bounty so the mainnet board is not empty, and logs
# every tx to docs/DEPLOYMENT.md. It never buys GNOT.
set -euo pipefail
source "$(dirname "$0")/common.sh"
cd "$ROOT"

MAINNET_RPC="${GNO_MAINNET_RPC:-https://rpc.gno.land}"
PROXY_PORT="${GNO_MAINNET_PROXY_PORT:-26658}"
# gnokey cannot dial the public RPC through this VM's egress proxy; reuse
# rpc-proxy.py pointed at mainnet. On a normal machine set
# GNO_MAINNET_REMOTE=https://rpc.gno.land:443 and skip the proxy.
REMOTE_M="${GNO_MAINNET_REMOTE:-http://127.0.0.1:$PROXY_PORT}"
if [ "$REMOTE_M" = "http://127.0.0.1:$PROXY_PORT" ]; then
  if ! curl -s --noproxy '*' --max-time 5 "http://127.0.0.1:$PROXY_PORT/status" >/dev/null 2>&1; then
    mkdir -p "$ROOT/.tmp"
    GNO_RPC_UPSTREAM="$MAINNET_RPC" GNO_RPC_PROXY_PORT="$PROXY_PORT" \
      nohup nice -n 10 python3 "$ROOT/scripts/rpc-proxy.py" >"$ROOT/.tmp/rpc-proxy-mainnet.log" 2>&1 &
    sleep 3
  fi
fi

echo "Mainnet deployer $POSTER_ADDR balance:"
BAL="$(gnokey query "bank/balances/$POSTER_ADDR" -remote "$REMOTE_M" 2>&1 | tail -n 3 || true)"
echo "$BAL"
if echo "$BAL" | grep -q '""\|does not exist\|unable'; then
  echo "STOP: deployer not funded on mainnet yet (organizer GNOT batch pending)."
  echo "Re-run after the batch lands; do not buy GNOT for this."
  exit 2
fi

# Realm already on mainnet? Never redeploy the same path.
if curl -s -o /dev/null -w '%{http_code}' --max-time 30 \
    "https://gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern" | grep -q '^200$'; then
  echo "Realm already live on mainnet — skipping addpkg."
else
  echo "== simulate addpkg on mainnet (dry run)"
  nice -n 10 gnokey maketx addpkg \
    -pkgpath "$PKG" -pkgdir ./payouttavern \
    -gas-fee 100000ugnot -gas-wanted 50000000 -max-deposit 20000000ugnot \
    -simulate only -home "$KEYHOME" -insecure-password-stdin \
    -chainid gnoland-1 -remote "$REMOTE_M" "$POSTER_KEY" <"$PWFILE"

  CHAINID=gnoland-1 REMOTE="$REMOTE_M" run_tx "MAINNET addpkg deploy $PKG" addpkg \
    -pkgpath "$PKG" -pkgdir ./payouttavern \
    -gas-fee 100000ugnot -gas-wanted 50000000 -max-deposit 20000000ugnot \
    -memo "Payout Tavern - Gnome Tavern Hackathon" \
    "$POSTER_KEY"
fi

echo "Waiting for package enablement (approvals oracle)..."
sleep 20
curl -s -o /dev/null -w "mainnet gnoweb HTTP %{http_code}\n" --max-time 30 \
  "https://gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern" || true

# Seed one small REAL bounty (0.1 GNOT) so judges see a live board, then
# stop: claiming/settling it needs the hunter funded on mainnet, which is
# a separate deliberate step (see docs/MAINNET.md).
if [ "${SEED_MAINNET_BOUNTY:-1}" = "1" ]; then
  CHAINID=gnoland-1 REMOTE="$REMOTE_M" run_tx "MAINNET seed bounty 0.1 GNOT 50/50" call \
    -pkgpath "$PKG" -func CreateBounty \
    -args "Edit my launch clip" -args "30s vertical, captions, hook in first 2s" \
    -args "50,50" -args "Draft,Publish" -args 200000 -args 50000 \
    -send 100000ugnot -gas-fee 20000ugnot -gas-wanted 10000000 \
    "$POSTER_KEY" || echo "seed bounty failed (board may still be fine) — check log"
fi

echo "Poster mainnet balance after:"
gnokey query "bank/balances/$POSTER_ADDR" -remote "$REMOTE_M" 2>&1 | tail -n 3
echo "NEXT: add to BUIDL Details top lines:"
echo "Mainnet deployment link: https://gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"
echo "Mainnet realm or package path: $PKG"
