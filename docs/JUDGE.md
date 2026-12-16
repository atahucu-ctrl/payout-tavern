# Judge path — Payout Tavern (30 seconds, no wallet)

1. **Play it**: open the web app (GitHub Pages, linked from README) and
   click *Settled demo 90/100/60*. 2 GNOT at 50/30/20 with a 20%
   collaborator split settles to hunter 1.392 + collaborator 0.348 +
   poster refund 0.26, hunter reputation 250 points. The conservation
   badge re-checks `paid + refunded + locked = total` after every step.
2. **Verify it on chain**: that exact flow is bounty #1 on Onyx —
   [board](https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern) ·
   [bounty/1](https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern:bounty/1) ·
   [leaderboard](https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern:leaderboard)
   (250 points). All 10 tx hashes: `docs/DEPLOYMENT.md`.
3. **Try to break it** in the simulator: score 10 three times (milestone
   refunds, job advances), go silent (auto-release pays in full, +80),
   cancel unclaimed, reclaim with a waiting proof (realm panics —
   delivered work is safe).
4. **Tests**: `gno test ./payouttavern/...` → 13/13 (10 unit + 3 escrow
   filetests, exact balances, realm ends at zero).
   `node --test web/sim.test.mjs` → 7/7 including 2,000 randomized
   lifecycles asserting conservation after every transition.
5. **Mainnet**: see `docs/MAINNET.md` — deployment follows the
   organizer's GNOT batch to the testnet deployer; the identical package
   deploys at the same path with `scripts/deploy-mainnet.sh`.

What is *not* claimed: organic users (demo data is ours and labelled),
dispute arbitration (roadmap), GRC20 escrow (roadmap).
