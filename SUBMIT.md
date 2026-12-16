# SUBMIT — Gnome Tavern Hackathon (DoraHacks)

Deadline: **18 Dec 2026 01:00 UTC (08:00 WIB)**. Judging: Technical 40%,
User appeal 20%, Creativity 20%, Documentation & demo 20%. KYC only for
winners at payout.

## Parent sequence (exact, in order — do not submit before step 4 verifies)

1. **Faucet (browser, reCAPTCHA)** — https://faucet.gno.land, select
   **Onyx (`onyx-1`)**, fund each address once:
   - poster/deployer: `g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx`
   - hunter: `g1ljurf64rwfxqw000440ndmyuc4xstlxyzeulxy`
   - collaborator needs no faucet (only receives).
   Verify: `gnokey query bank/balances/<addr> -remote http://127.0.0.1:26657`
   (rpc-proxy; or public RPC on a normal network). Expect ~100 GNOT each.
2. **Deploy** — `cd ~/workspace/hackathon/gnome-tavern && ./scripts/deploy.sh`
   (simulate → addpkg → gnoweb check; tx appended to `docs/DEPLOYMENT.md`).
   If gnoweb 404s, wait 1–2 min for package enablement and re-check;
   refused-package reason: https://gpas.latest.testnets.gno.land (look up
   the exact package path).
3. **Demo flow** — `./scripts/demo-flow.sh` (post 2 GNOT 50/30/20 → claim →
   20% split → proof/score 90/100/60 → balances; txs logged). Verify board,
   `bounty/1`, and `leaderboard` render with the settled data, hunter
   250 points.
4. **Public repo** — create public GitHub repo (suggested
   `atahucu-ctrl/payout-tavern`), push this folder's `main`
   (`git remote add origin … && git push -u origin main`). Confirm
   `.keys/`, `.tmp/`, `.gnoroot/` are NOT in the repo (gitignored).
   Update README "Live deployment" + this file with deploy/demo tx hashes
   from `docs/DEPLOYMENT.md`, commit + push again.
5. **Video** — `demo/demo.mp4` (~90s, voiceover + embedded subtitles;
   `demo/demo.srt` alongside). Optional regenerate with the real deploy tx
   on the last slide: `TX_HASH=<hash> PYTHONPATH=.tmp/pylibs python3 demo/make_video.py`.
   Upload to YouTube (unlisted/public), copy link below.
6. **DoraHacks submit** — https://dorahacks.io/hackathon/gnome-tavern
   → register/submit BUIDL with the fields below. Verify the saved
   submission page shows repo + video + realm links before deadline;
   screenshot/URL back to user. One project = one upfront prize; do not
   submit a second variant.

## Fields (copy-paste)

**Project name**

```
Payout Tavern — milestone escrow for creator bounties
```

**Tagline / one-liner**

```
Weighted milestone escrow on Gno.land: proof-score payouts, collaborator splits, auto-release on silent posters, and portable hunter reputation.
```

**Description**

```
Creator work is not one payment. A clip job is draft -> revision -> publish, graded on quality, split with an editor or thumbnail artist, and sometimes the poster goes silent. Payout Tavern puts that whole workflow in one Gno realm on the Onyx testnet.

A poster locks ugnot across 1-5 weighted milestones (for example 50/30/20). A hunter claims, optionally sets a collaborator split (max 50%, locked before the first proof), and submits proof per milestone. The poster scores each proof 0-100: a pass (60+) pays that percentage of the milestone, split hunter/collaborator, with the unearned remainder refunded in the same transaction; a fail rejects the proof (max 3 rounds, then the milestone refunds and the job moves on). If the poster does not review inside the review window, anyone can auto-release the full milestone — silence pays. Cancel and deadline-reclaim exits mean no funds can be trapped, and a waiting proof can never be reclaimed out from under the hunter.

Every settled milestone writes portable on-chain reputation (points, earned ugnot, milestones paid, bounties done) readable by any realm, and Render serves the tavern board, bounty pages, leaderboard and help on gnoweb — no wallet or indexer needed to verify a payout.

Security follows the documented Gno payment pattern (direct user call + OriginSend check), the realm verifies its real balance covers all locked escrow, state settles before coins move, and all user text goes through the official markdown sanitizer. 13/13 tests pass (10 unit + 3 end-to-end escrow filetests with exact balances: paid + refunded = locked, realm ends at zero).

Demo flow on chain: 2 GNOT at 50/30/20, 20% collaborator split, scores 90/100/60 -> hunter 1.392 GNOT, collaborator 0.348, poster refunded 0.26, hunter reputation 250 points.

Retention roadmap: mainnet deploy, GRC20-denominated bounties, dispute jurors drawn from top-reputation hunters, and an importable reputation package for other taverns.
```

**Realm / live deployment**

```
gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
```

**GitHub repo** — `TODO after step 4: https://github.com/atahucu-ctrl/payout-tavern`

**Demo video** — `TODO after step 5: YouTube link`

**Deploy tx**

```
06K8Q1NPbj8AVjeeDsnTPikPVkGIgHvU1q861yfrShM= (Onyx height 1,874,334)
Demo flow settled 15 Dec 2026: CreateBounty sFj5tuWfmbyW9a6I/DSBdOQq4X5lAPKKf1Zz/b53oHw=,
final Review LWzasprZRQMvbUZjY2o2rDTAVpWEcmaw7wv5hukZjnw= — paid 1.74 GNOT,
refunded 0.26, hunter 250 points. All 10 tx hashes in docs/DEPLOYMENT.md.
```

**Tech / tags**

```
Gno, Gno.land, Onyx testnet, realm, escrow, bounties, creator economy, reputation
```

## Risks / honest status at handoff (15 Dec 2026)

- Realm code, tests (13/13), scripts, README, video: done and verified locally.
- DONE 15 Dec 2026: faucet funded 100 GNOT each, deploy tx
  `06K8Q1NPbj8AVjeeDsnTPikPVkGIgHvU1q861yfrShM=`, demo flow 9/9 txs settled,
  board/bounty/1/leaderboard render HTTP 200 with hunter at 250 points.
  Remaining parent steps: public repo push, video upload, DoraHacks submit.
- A realm cannot be redeployed at the same path: do not edit realm code
  after deploy without bumping the package name (e.g. `payouttavern2`)
  and updating every link.
- Field is crowded (single-payment bounty boards already live); our
  differentiation is milestone weights + score payout + collaborator
  split + auto-release + reputation — lead with that in any pitch.

---

## v2 EDIT PACK (16 Dec 2026) — parent browser edit sebelum 18 Des 08:00 WIB

Konteks: aturan 11 Des mewajibkan mainnet. Batch GNOT terakhir 16 Des
20:00 WIB ke deployer testnet. Urutan: (1) cek balance mainnet deployer
`g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx`, (2) bila funded jalankan
`./scripts/deploy-mainnet.sh`, (3) edit BUIDL dorahacks.io/build/54628
dengan field di bawah. Bila belum funded saat edit, tetap pasang field
v2 dan tambahkan 2 baris mainnet begitu deploy mendarat — jangan tulis
link mainnet sebelum realm benar-benar live (404 = bohong ke juri).

**Details — dua baris paling atas (persis format organizer, HANYA setelah mainnet live)**

```
Mainnet deployment link: https://gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
Mainnet realm or package path: gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
```

**Description (ganti total)**

```
Creator work is not one payment. A clip job is draft -> revision -> publish, graded on quality, split with an editor or thumbnail artist, and sometimes the poster goes silent. Payout Tavern puts that whole workflow in one Gno realm.

A poster locks ugnot across 1-5 weighted milestones (for example 50/30/20). A hunter claims, optionally sets a collaborator split (max 50%, locked before the first proof), and submits proof per milestone. The poster scores each proof 0-100: a pass (60+) pays that percentage of the milestone, split hunter/collaborator, with the unearned remainder refunded in the same transaction; a fail rejects the proof (max 3 rounds, then the milestone refunds and the job moves on). If the poster does not review inside the review window, anyone can auto-release the full milestone — silence pays. Cancel and deadline-reclaim exits mean no funds can be trapped, and a waiting proof can never be reclaimed out from under the hunter.

Play the exact lifecycle in your browser, no wallet: https://atahucu-ctrl.github.io/payout-tavern/ — the simulator mirrors the realm's BigInt math line for line, re-checks the conservation invariant (paid + refunded + locked = total) after every step, and ships the exact gnokey command for each action. It is property-tested over 2,000 randomized lifecycles.

Every settled milestone writes portable on-chain reputation (points, earned ugnot, milestones paid, bounties done) readable by any realm, and Render serves the tavern board, bounty pages, leaderboard and help on gnoweb — no wallet or indexer needed to verify a payout.

Security follows the documented Gno payment pattern (direct user call + OriginSend check), the realm verifies its real balance covers all locked escrow, state settles before coins move, and all user text goes through the official markdown sanitizer. 13/13 realm tests pass (10 unit + 3 end-to-end escrow filetests with exact balances: paid + refunded = locked, realm ends at zero) plus 7/7 simulator tests. Threat model and honest limits: SECURITY.md in the repo.

Settled demo on Onyx: 2 GNOT at 50/30/20, 20% collaborator split, scores 90/100/60 -> hunter 1.392 GNOT, collaborator 0.348, poster refunded 0.26, hunter reputation 250 points. All 10 tx hashes in docs/DEPLOYMENT.md. Demo data is ours and labelled; no organic usage claimed.

Retention roadmap: GRC20-denominated bounties, dispute jurors drawn from top-reputation hunters, and an importable reputation package for other taverns.
```

**Live deployment / demo links**

```
Web app (play the lifecycle, no wallet): https://atahucu-ctrl.github.io/payout-tavern/
Onyx board: https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
Settled bounty: https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern:bounty/1
Leaderboard: https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern:leaderboard
Realm path: gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
```

**GitHub repo**

```
https://github.com/atahucu-ctrl/payout-tavern
```

**Demo video** — cek field saat ini; video lokal `demo/demo.mp4` 95 detik.
Bila field kosong/masih TODO, upload video itu dulu (YouTube unlisted)
lalu pasang linknya. Jangan biarkan field video kosong (syarat submit).

**Tagline (tetap)**

```
Weighted milestone escrow on Gno.land: proof-score payouts, collaborator splits, auto-release on silent posters, and portable hunter reputation.
```
