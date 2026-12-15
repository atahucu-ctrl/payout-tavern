# Shared settings for Payout Tavern testnet scripts (Onyx, chain onyx-1).
# In this VM gnokey cannot dial the public RPC directly (egress proxy), so
# scripts talk to scripts/rpc-proxy.py on 127.0.0.1:26657, which forwards
# to https://rpc.onyx.testnets.gno.land. On a normal machine set
# GNO_REMOTE=https://rpc.onyx.testnets.gno.land:443 and skip the proxy.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PATH="$HOME/.gno/bin:$PATH"
CHAINID="${GNO_CHAINID:-onyx-1}"
REMOTE="${GNO_REMOTE:-http://127.0.0.1:26657}"
PKG="gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"
POSTER_KEY="tavern-poster"
HUNTER_KEY="tavern-hunter"
POSTER_ADDR="g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx"
HUNTER_ADDR="g1ljurf64rwfxqw000440ndmyuc4xstlxyzeulxy"
KEYHOME="$ROOT/.keys/gnokey-home"
PWFILE="$ROOT/.keys/password.txt"
LOG="$ROOT/docs/DEPLOYMENT.md"

ensure_proxy() {
  if [ "$REMOTE" = "http://127.0.0.1:26657" ]; then
    if ! curl -s --noproxy '*' --max-time 5 http://127.0.0.1:26657/status >/dev/null 2>&1; then
      mkdir -p "$ROOT/.tmp"
      nohup nice -n 10 python3 "$ROOT/scripts/rpc-proxy.py" >"$ROOT/.tmp/rpc-proxy.log" 2>&1 &
      sleep 3
    fi
  fi
}

# run_tx <label> <gnokey maketx args...> <key>
# Broadcasts with password from .keys/password.txt, tees output to the log.
run_tx() {
  label="$1"; shift
  echo "== $label"
  out="$(nice -n 10 gnokey maketx "$@" -home "$KEYHOME" -insecure-password-stdin \
    -chainid "$CHAINID" -remote "$REMOTE" <"$PWFILE" 2>&1)"
  code=$?
  echo "$out"
  {
    echo ""
    echo "### $label — $(date -u +%FT%TZ)"
    echo '```'
    echo "$out" | tail -n 25
    echo '```'
  } >>"$LOG"
  return $code
}

balance() {
  gnokey query "bank/balances/$1" -remote "$REMOTE" 2>&1 | tail -n 3
}
