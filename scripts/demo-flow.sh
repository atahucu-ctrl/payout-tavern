#!/usr/bin/env bash
# End-to-end demo on Onyx: post 2 GNOT milestone bounty (50/30/20),
# hunter claims + 20% collaborator split to poster-as-collab is NOT used;
# collaborator is a third demo address is skipped — split goes to hunter's
# editor address below (any g1). Scores 90 / 100 / auto-release is not
# waited out on chain (review window long); milestone 3 scored 60.
# Prereq: realm deployed, poster + hunter funded from faucet.
set -euo pipefail
source "$(dirname "$0")/common.sh"
ensure_proxy
cd "$ROOT"
COLLAB="g1uv3e5zqv4u2uxjyqnwruuqgjkt3s9u7a9cz5ge"
GAS=(-gas-fee 20000ugnot -gas-wanted 10000000)

echo "Balances before:"; balance "$POSTER_ADDR"; balance "$HUNTER_ADDR"

run_tx "CreateBounty 2 GNOT 50/30/20" call -pkgpath "$PKG" -func CreateBounty \
  -args "Edit my launch clip" -args "30s vertical, captions, hook in first 2s" \
  -args "50,30,20" -args "Draft,Revision,Publish" \
  -args 100000 -args 20000 -send 2000000ugnot "${GAS[@]}" "$POSTER_KEY"

run_tx "ClaimBounty 1" call -pkgpath "$PKG" -func ClaimBounty -args 1 "${GAS[@]}" "$HUNTER_KEY"
run_tx "SetSplit 20% collaborator" call -pkgpath "$PKG" -func SetSplit \
  -args 1 -args "$COLLAB" -args 2000 "${GAS[@]}" "$HUNTER_KEY"
run_tx "SubmitProof draft" call -pkgpath "$PKG" -func SubmitProof \
  -args 1 -args "sha256:draft-v1-demo" "${GAS[@]}" "$HUNTER_KEY"
run_tx "Review draft score 90" call -pkgpath "$PKG" -func Review \
  -args 1 -args 90 "${GAS[@]}" "$POSTER_KEY"
run_tx "SubmitProof revision" call -pkgpath "$PKG" -func SubmitProof \
  -args 1 -args "sha256:revision-v2-demo" "${GAS[@]}" "$HUNTER_KEY"
run_tx "Review revision score 100" call -pkgpath "$PKG" -func Review \
  -args 1 -args 100 "${GAS[@]}" "$POSTER_KEY"
run_tx "SubmitProof publish" call -pkgpath "$PKG" -func SubmitProof \
  -args 1 -args "sha256:published-demo" "${GAS[@]}" "$HUNTER_KEY"
run_tx "Review publish score 60" call -pkgpath "$PKG" -func Review \
  -args 1 -args 60 "${GAS[@]}" "$POSTER_KEY"

echo "Balances after:"; balance "$POSTER_ADDR"; balance "$HUNTER_ADDR"; balance "$COLLAB"
echo "Board: https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"
echo "Bounty: https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern:bounty/1"
echo "Leaderboard: https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern:leaderboard"
