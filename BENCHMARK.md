# BENCHMARK — Gnome Tavern, top 1–3 vs Payout Tavern (16 Dec 2026)

Deadline 18 Dec 2026 08:00 WIB. Judging: Technical 40 / User appeal 20 /
Creativity 20 / Docs & demo 20. 16 winners: 1st $2,000, 2nd $1,000,
14× Builder Award $500 (+ retention). >125 builds by 2 Dec.

## Batas akses galeri (persis)

- `dorahacks.io/hackathon/gnome-tavern/build` dan `/build/54628` tidak
  ter-fetch publik (crawl hanya shell halaman; build page HTTP 405).
  Ranking/skor galeri **belum publik**. Jadi "top 1–3" di bawah adalah
  **terkuat teridentifikasi** dari repo publik, realm on-chain terindeks
  search, dan landing page — bukan ranking resmi. Dasar pemilihan:
  mainnet sudah live / frontend wallet nyata / kedalaman teknis +
  verifikasi yang bisa dicek juri dalam 30 detik.

## ⚠️ Temuan terbesar: aturan berubah 11 Des — mainnet wajib

Halaman resmi: sejak 11 Des 2026 semua build **wajib deploy mainnet**
(`gnoland-1`) sebelum 18 Des 01:00 UTC, kalau tidak = tidak eligible.
Organizer kirim GNOT deployment ke alamat deployer testnet; batch 2
(terakhir) **16 Des 13:00 UTC = 20:00 WIB hari ini**, untuk build yang
lolos GPAS + screening awal per 16 Des 01:00 UTC. Dapat GNOT = lolos
screening. Juri menilai deployment mainnet sebagai versi final.

Status kita dicek 16 Des ~12:15 WIB: deployer
`g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx` **belum punya akun mainnet**
(balance kosong, realm mainnet 404). BUIDL submit 15 Des → masuk jendela
screening batch 2. **Tanpa mainnet, versi sebagus apa pun = nol.**
Ini gap #1, di atas semua gap fitur.

## Top 1 — Taproom (arifintahu/taproom) — standar yang harus dilampaui

Pixel-art tavern mind-games (guess 2/3 average). Kenapa top:
- **Mainnet live** `taproom/v2` + Onyx + mock mode (tanpa wallet) +
  dev mode skenario terpandu; web app React/TS di domain sendiri,
  Adena wallet, confirm sheet sebelum sign, practice round 20 detik.
- Dua package `p/` importable (`commitreveal/v2`, `avatar/v0` SVG
  on-chain) + realm kedua (`sealedpoll`) membuktikan package dipakai.
- Iterasi v0→v1→v2 dengan SECURITY.md mencatat yang diperbaiki tiap
  versi; docs/CONTRACT.md; screenshot README; aksesibilitas
  (keyboard/screen reader/reduced motion); 40 commit, 6 stars.
- Retention-ready: streak, ranks, cosmetics, leaderboard 5 board.

## Top 2 — Crowdpad (edycutjong/crowdpad) — kreativitas + verifikasi ekstrem

CHIP-8 computer utuh di dalam realm; tiap keypress = tx, validator
menghitung frame, Render menggambar SVG. Kenapa top:
- `p/chip8` pure interpreter 35 opcode, jalan di `gno test` + `go test`.
- Bukti yang bisa dicek browser juri: 31/31 frame hash-equal, 9/9
  test-ROM pixel-exact, 1.073.746 instruksi vs oracle 0 mismatch,
  35/35 bug sengaja tertangkap test (mutation).
- Landing + judge path 30 detik, artikel teknis panjang, video 2:54
  berlabel jujur "local rehearsal". Kelemahan: per 13 Des masih Onyx —
  mainnet-nya belum terverifikasi dari sini.

## Top 3 — Verdict (Rokan0-0/verdict-) — teknis DeFi + frontend wallet

Prediction market CPMM fixed-point 128-bit: `p/fpmm` library reusable,
realm dengan SVG odds chart di gnoweb, React/Vite + Adena dApp dengan
demo mode dan `vm/qeval_json`, CI fmt/lint/test/build. Runner-up dekat:
RealmProof (workbench testing di browser, anchor hash on-chain),
Guardrail (package policy murni + dry-run query + docs jujur),
Tavern Chest (21 test + package scoring). Lapangan escrow/bounty
sendiri ramai clone satu-bayaran (tavernescrow, tavernbounties,
tavernpay, tavernboard) — diferensiasi kita (weighted milestone +
score payout + split + auto-release + reputasi) tetap yang terdalam
di sub-kategori itu, tapi sub-kategori bukan keseluruhan lomba.

## Gap kita sebelum rebuild

| Kriteria | Top 1–3 | Kita (v1) |
|---|---|---|
| Eligibility | Taproom mainnet live | **Onyx saja → ineligible per aturan 11 Des** |
| User appeal 20 | app wallet/mock/practice | gnoweb markdown + gnokey saja |
| Technical 40 | package `p/` + realm kedua/CI/mutation | 1 realm solid, 13 test, tanpa `p/` |
| Creativity 20 | game komputer di realm / pixel tavern | escrow terdalam, tapi kategori ramai |
| Docs/demo 20 | judge path, SECURITY, screenshot | README kuat, video 95s, tanpa judge path |

## Rebuild v2 dikerjakan + terbukti (16 Des, realm TIDAK diedit)

1. **Web app publik** https://atahucu-ctrl.github.io/payout-tavern/
   (HTTP 200 terverifikasi): simulator lifecycle penuh — post → claim →
   split → proof → review/reject 3 ronde → auto-release → cancel →
   reclaim — mirror persis formula realm (BigInt ugnot, dust ke
   milestone terakhir), badge invariant konservasi tiap langkah,
   preset skenario (demo settled, silent poster, 3 rejections, dust),
   command gnokey persis untuk langkah terakhir, status chain live
   dari RPC publik (height Onyx + status mainnet deployer).
2. **Property tests**: `node --test web/sim.test.mjs` 7/7 PASS,
   termasuk **2.000 lifecycle acak** assert konservasi tiap transisi +
   demo flow cocok persis angka on-chain (1.392/0.348/0.26, 250 pts).
   Realm test diulang: `gno test ./payouttavern/...` PASS.
3. **Mainnet runbook siap tembak**: `scripts/deploy-mainnet.sh` —
   menolak jalan selama deployer belum funded (teruji: exit 2 bersih),
   simulate → addpkg paket identik path identik → cek gnoweb → seed
   bounty kecil 0.1 GNOT → log tx. `docs/MAINNET.md` status + opsi
   bila batch tidak datang (Discord → resubmit versi improved sesuai
   aturan organizer → self-fund hanya atas izin user).
4. **Docs naik kelas**: `SECURITY.md` (threat model + invariant +
   batas jujur), `docs/JUDGE.md` (30 detik), README judge path di atas.
5. Repo publik terupdate (push main `19dc7a7`, gh-pages live).
   CI workflow dicabut: token gh tanpa scope `workflow` (push ditolak
   GitHub) — test tetap terdokumentasi + jalan lokal.

## Nilai akhir jujur: layak mengalahkan top 1–3?

**Belum.** Bukti: Taproom sudah mainnet + app wallet + 2 package +
realm kedua; Crowdpad menang kreativitas/verifikasi jauh di atas
kategori escrow mana pun; kita bahkan belum eligible sampai mainnet
deploy mendarat. Klaim "layak top 1" hari ini tidak jujur.

**Layak bersaing Builder Award ($500, top 16) — bersyarat mainnet.**
Bukti pendukung: escrow terdalam di sub-kategorinya, settled flow
nyata on-chain dengan tx lengkap, simulator exact-mirror +
property test yang tidak dimiliki clone escrow lain, docs/security/
judge path setara standar top. Tanpa mainnet: peluang nol, bukan kecil.

## Iterasi berikutnya (jangan berhenti — urutan eksekusi)

1. **16 Des 20:00 WIB**: cek balance mainnet deployer. Begitu GNOT
   masuk → `./scripts/deploy-mainnet.sh` → edit BUIDL (2 baris mainnet
   di atas Details + pack di SUBMIT.md) sebelum 18 Des 08:00 WIB.
2. Bila batch tidak datang 17 Des pagi: tanya Discord
   #gnome-tavern-hackathon (BUIDL + realm Onyx live), siapkan resubmit
   versi improved; keputusan self-fund = user.
3. Video v2: rekam web app + board mainnet (ganti video 95s lama bila
   BUIDL masih menunjuk video lama — parent cek field video saat edit).
4. Pasca-mainnet bila waktu: Adena signing di web app (sekarang
   gnokey command builder), seed settle kecil di mainnet agar
   leaderboard mainnet tidak kosong.
