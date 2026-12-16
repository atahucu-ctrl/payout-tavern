# 🍺 Payout Tavern — milestone escrow for creator bounties on Gno.land

**Gnome Tavern Hackathon (DoraHacks)** · Onyx testnet (`onyx-1`) · realm + gnoweb board + reputation

> **Judge path (30s, no wallet):** play the exact escrow lifecycle in the
> browser — [web app](https://atahucu-ctrl.github.io/payout-tavern/)
> (simulator mirrors the realm's BigInt math, conservation invariant
> checked every step, 2,000 randomized lifecycles property-tested) — then
> verify the same settled flow on chain at the board below.
> [docs/JUDGE.md](docs/JUDGE.md) · [SECURITY.md](SECURITY.md) ·
> [docs/MAINNET.md](docs/MAINNET.md) (mainnet deploy runbook; organizer
> GNOT batch pending as of 16 Dec, script ready to fire)

Creator work is not one payment. A clip job is *draft → revision → publish*,
an editor and a thumbnail artist split the money, quality is graded, and
posters go silent. Payout Tavern puts that whole workflow in one Gno realm:

- **Weighted milestone escrow** — a poster locks ugnot split across 1–5
  milestones (`"50,30,20"`), each with its own proof, rounds and settlement.
- **Proof score payout** — the poster scores each proof 0–100. Pass (60+)
  pays *score %* of the milestone; the unearned remainder refunds to the
  poster in the same transaction. Below 60 rejects the proof (max 3 rounds,
  then that milestone refunds and the job moves on — neither side can trap
  the other).
- **Collaborator split** — the hunter sets an editor/thumbnail share
  (basis points, max 50%) before the first proof; every payout splits
  automatically.
- **Auto-release** — if the poster does not review inside the review
  window, *anyone* can release the full milestone. Silence pays.
- **Portable reputation** — every settled milestone writes points, earned
  ugnot, milestones paid and bounties done, readable by any realm via
  `ReputationOf` / `Leaderboard`, and rendered as a gnoweb leaderboard.
- **Safety exits** — cancel refunds an unclaimed bounty; reclaim refunds
  remaining escrow after the work deadline when no proof is waiting.
  Delivered work can never be reclaimed out from under the hunter.

## Live deployment (Onyx testnet)

| | |
|---|---|
| Realm path | `gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern` |
| Board (gnoweb) | https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern |
| Bounty page | `…/payouttavern:bounty/1` |
| Leaderboard | `…/payouttavern:leaderboard` |
| Help | `…/payouttavern:help` |
| Chain | Onyx testnet, `onyx-1`, RPC `https://rpc.onyx.testnets.gno.land:443` |
| Deployer / poster | `g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx` |
| Demo hunter | `g1ljurf64rwfxqw000440ndmyuc4xstlxyzeulxy` |
| Tx log | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Deploy tx | `06K8Q1NPbj8AVjeeDsnTPikPVkGIgHvU1q861yfrShM=` (height 1,874,334) |
| Demo bounty | #1 "Edit my launch clip", 2 GNOT at 50/30/20, 20% collaborator split, scores 90/100/60 — settled on chain |
| Demo result | Paid out 1.74 GNOT (hunter 1.392 + collaborator 0.348), refunded 0.26 GNOT, locked escrow back to 0, hunter reputation 250 points |

> Deployed and demo-settled on Onyx on 2026-12-15; full tx log with all
> 10 hashes (deploy + 9 demo calls) is in `docs/DEPLOYMENT.md`.

## How it works

```
CreateBounty(title, brief, "50,30,20", "Draft,Revision,Publish", workBlocks, reviewBlocks)
  + send total ugnot            → Open, escrow locked per milestone
ClaimBounty(id)                 → Claimed (hunter ≠ poster)
SetSplit(id, collaborator, bps) → optional, before first proof
SubmitProof(id, "sha256:…")     → current milestone: proof submitted
Review(id, score)               → 60+: pay score% (split), refund rest, advance
                                  <60: reject (3rd rejection refunds milestone)
AutoRelease(id)                 → review window passed: full pay, +80 points
CancelBounty(id)                → unclaimed: full refund
ReclaimExpired(id)              → deadline passed, no proof waiting: refund rest
```

Read-only: `GetBounty`, `ListBounties`, `Stats`, `ReputationOf`,
`Leaderboard`, and `Render(path)` for the gnoweb board / bounty /
leaderboard / help pages. No wallet needed to read the tavern.

### Worked example (the demo flow, also filetest `z_0`)

2 GNOT at 50/30/20 with a 20% collaborator split, scores 90 / 100 / 60:

| Milestone | Amount | Score | Paid | Hunter (80%) | Collaborator (20%) | Refunded |
|---|---|---|---|---|---|---|
| Draft | 1.0 GNOT | 90 | 0.90 | 0.72 | 0.18 | 0.10 |
| Revision | 0.6 GNOT | 100 | 0.60 | 0.48 | 0.12 | 0 |
| Publish | 0.4 GNOT | 60 | 0.24 | 0.192 | 0.048 | 0.16 |
| **Total** | **2.0** | | **1.74** | **1.392** | **0.348** | **0.26** |

Hunter reputation after: **250 points**, 3 milestones paid, 1 bounty done.
Every ugnot is accounted for: paid + refunded = locked, realm ends at 0.

## Security design

- **Payment envelope**: `CreateBounty` requires a direct user call
  (`cur.Previous().IsUserCall()`) paired with the `unsafe.OriginSend()`
  amount check — the documented Gno pattern that stops intermediate /
  `maketx run` realms from consuming the envelope and faking payment.
  After recording the bounty, the realm verifies its real ugnot balance
  (`banker.GetCoin`, single-denom read) covers all locked escrow; a
  shortfall panics and the tx reverts.
- **Checks-effects-interactions**: state (status, locked totals, reputation)
  is final before any `SendCoins`; payouts only move the realm's own coins,
  only to the recorded poster / hunter / collaborator.
- **No trapped funds**: 3-rejection refund, auto-release on silence,
  cancel, and deadline reclaim cover every state; a waiting proof blocks
  reclaim so delivered work is safe.
- **Render safety**: all user text goes through the official
  `gno.land/p/nt/markdown/sanitize/v0` (`TableCell` / `InlineText` /
  `Block`) — titles, briefs and proofs cannot inject markdown or HTML.
- **Caps everywhere**: 1–5 milestones, weights ≥5% summing to 100, title
  ≤80 chars, brief ≤280, proof ≤200, split ≤50%, minimum bounty 0.01 GNOT.

## Tests

13 tests, all green with the official toolchain (gno v1.9.0, GNOROOT =
gnolang/gno `v1.9.0` source; Onyx runs `v1.9.0-rc.2`):

- 10 unit tests — weight parsing/rejection, split conservation, titles,
  status names, Render (empty board, escaping, leaderboard order), GNOT
  formatting.
- 3 filetests (full escrow flows with real balances):
  - `z_0` happy path above, exact balances + reputation + stats;
  - `z_1` 3 rejections refund milestone 1, silent poster → auto-release;
  - `z_2` cancel + deadline reclaim refunds, Render content checks.

```bash
# install toolchain (official installer)
curl -fsSL https://raw.githubusercontent.com/gnolang/gno/master/misc/install.sh | sh
export PATH="$HOME/.gno/bin:$PATH"
git clone --depth 1 --branch v1.9.0 https://github.com/gnolang/gno.git .gnoroot
export GNOROOT="$PWD/.gnoroot"
# local workspace links so filetests resolve the realm + sanitize package
mkdir -p p/nt/markdown/sanitize r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx
cp -r .gnoroot/examples/gno.land/p/nt/markdown/sanitize/v0 p/nt/markdown/sanitize/v0
ln -s ../../payouttavern r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
touch gnowork.toml
gno fmt -diff payouttavern/ payouttavern/filetests/
gno lint ./payouttavern/...
gno test -v ./payouttavern/...   # 13/13 PASS
```

## Deploy + demo (Onyx testnet)

```bash
gnokey add tavern-poster        # testnet-only key
# fund it at https://faucet.gno.land — select Onyx (onyx-1), paste the g1… address
./scripts/deploy.sh             # simulate → addpkg → gnoweb check
./scripts/demo-flow.sh          # post → claim → split → proof/score ×3 → balances
```

Scripts log every tx to `docs/DEPLOYMENT.md`. In the build VM, gnokey
cannot dial the public RPC through the egress proxy, so scripts default to
`scripts/rpc-proxy.py` (local HTTP→HTTPS forwarder to the Onyx RPC); on a
normal machine set `GNO_REMOTE=https://rpc.onyx.testnets.gno.land:443`.

Try it by hand:

```bash
gnokey maketx call \
  -pkgpath gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern \
  -func CreateBounty \
  -args "Edit my launch clip" -args "30s vertical, captions" \
  -args "50,30,20" -args "Draft,Revision,Publish" \
  -args 100000 -args 20000 -send 2000000ugnot \
  -gas-fee 20000ugnot -gas-wanted 10000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 <your-key>
```

## Repo layout

| Path | What |
|---|---|
| `payouttavern/payouttavern.gno` | state machine, escrow, scoring, reputation |
| `payouttavern/render.gno` | gnoweb board / bounty / leaderboard / help |
| `payouttavern/payouttavern_test.gno` | 10 unit tests |
| `payouttavern/filetests/z_*.gno` | 3 end-to-end escrow filetests |
| `scripts/deploy.sh`, `scripts/demo-flow.sh` | simulate→deploy, demo flow, tx log |
| `scripts/rpc-proxy.py` | VM-only RPC forwarder (see above) |
| `docs/DEPLOYMENT.md` | on-chain evidence: txs, balances, URLs |
| `SUBMIT.md` | DoraHacks submission text |
| `demo/` | demo video + script + subtitles |
| `web/` | browser lifecycle simulator (exact realm mirror) + property tests |
| `scripts/deploy-mainnet.sh` | mainnet deploy runbook (fires when organizer GNOT lands) |
| `SECURITY.md`, `docs/JUDGE.md`, `docs/MAINNET.md` | threat model, judge path, mainnet status |

## Why this, why Gno

Bounty boards with single-payment escrow already exist; creator payouts are
milestone-shaped, graded, split across collaborators, and reputation is
the asset that gets the next job. Gno realms are readable by anyone on
gnoweb and composable by other realms, so the tavern board and the
reputation ledger are public infrastructure from day one — no frontend or
indexer required to verify a payout. Retention roadmap: mainnet deploy,
GRC20-denominated bounties, dispute juror pool drawn from top-reputation
hunters, and a `p/` reputation package other taverns can import.

## Hackathon

Gnome Tavern Hackathon by Gno.land on DoraHacks — submissions close
18 Dec 2026 01:00 UTC. Judging: Technical 40%, User appeal 20%,
Creativity 20%, Documentation & demo 20%.

MIT licensed.
