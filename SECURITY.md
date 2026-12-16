# Security — Payout Tavern

Threat model: a realm holding other people's escrow. The invariants that
must never break, and where each is enforced in
`payouttavern/payouttavern.gno`:

| Invariant | Enforcement |
|---|---|
| Escrow is real, never faked | `CreateBounty` requires a direct user call (`cur.Previous().IsUserCall()`) + exactly one ugnot coin in `unsafe.OriginSend()`; after recording, the realm asserts its real balance (`banker.GetCoin`) covers **all** locked escrow, else panics and reverts |
| Coins only leave to recorded parties | `payOut` uses `BankerTypeRealmSend` (realm's own coins only), recipients are only the recorded poster / hunter / collaborator |
| No double-settle / reentrancy ordering | Checks-effects-interactions: milestone status, locked totals and reputation are final **before** any `SendCoins` |
| Conservation: paid + refunded + locked = total | Integer math only; last milestone absorbs rounding dust; split is `payout*bps/10000` with hunter keeping the remainder. Proven by 3 escrow filetests with exact balances and by 2,000 randomized lifecycles against the exact off-chain mirror (`web/sim.test.mjs`) |
| Funds can never be trapped | Every state has an exit: cancel (unclaimed), 3-rejection milestone refund, auto-release on silent poster, deadline reclaim |
| Delivered work cannot be stolen back | `ReclaimExpired` panics while a proof is waiting — the poster must review it or let auto-release fire |
| Split cannot be changed after work is judged | `SetSplit` only before the first proof, max 50%, collaborator must be a third address |
| Render cannot be injected | All user text through official `gno.land/p/nt/markdown/sanitize/v0`; length caps on title/brief/proof/milestone titles |
| Bounded state growth | 1–5 milestones, weights ≥5% summing to 100, minimum bounty 0.01 GNOT |

Known limits (honest): review scoring is poster-trusted — a poster can
score 59 forever, bounded by the 3-round refund + reputation cost, but
there are no dispute jurors yet (roadmap: juror pool from top-reputation
hunters). Escrow is ugnot-only (GRC20 is roadmap). Reputation points are
score sums, gameable by colluding poster/hunter pairs with real escrow at
stake; they are a track record, not a sybil-proof identity.

Keys: deploy/demo keys are testnet-only, stored outside the repo
(`.keys/` is gitignored); no key material is in this repository.
