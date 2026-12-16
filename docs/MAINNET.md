# Mainnet deployment — status and runbook

Rule update (11 Dec 2026, official DoraHacks page): **all builds must be
deployed on Gno.land mainnet (`gnoland-1`) by 18 Dec 2026 01:00 UTC** to
be eligible. The organizer sends deployment GNOT to the address that
deployed each build on testnet; batch 2 (final) by **16 Dec 13:00 UTC**
to builds passing GPAS + initial screening by 16 Dec 01:00 UTC. Receiving
GNOT = passed initial screening. Judges review the mainnet deployment as
the final version.

Status checked 16 Dec 2026 ~05:15 UTC: deployer
`g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx` has **no mainnet account yet**
(`bank/balances` returns empty, gnoweb mainnet realm URL 404). Our BUIDL
was submitted 15 Dec, inside the batch-2 screening window.

Runbook the moment the batch lands (one command, no code changes — the
identical package at the identical path; realm code is not edited):

```bash
./scripts/deploy-mainnet.sh
```

It refuses to run while unfunded, simulates `addpkg` on mainnet first,
deploys, checks gnoweb, seeds one small real bounty (0.1 GNOT, 50/50) so
the mainnet board is live, and logs txs to `docs/DEPLOYMENT.md`. Then add
to the top of the BUIDL Details (exact lines the organizer asks for):

```
Mainnet deployment link: https://gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
Mainnet realm or package path: gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
```

If no GNOT arrives by 17 Dec: the build did not pass initial screening,
or screening missed it. Options in order: (1) ask in
#gnome-tavern-hackathon Discord with BUIDL link + testnet realm (GPAS
live), (2) submit the improved version as a new build per the organizer's
resubmission rule (newest replaces earlier), (3) self-fund mainnet deploy
only with explicit owner approval — never silently buy GNOT.
