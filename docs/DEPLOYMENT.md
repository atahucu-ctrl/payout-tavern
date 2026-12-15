# Deployment evidence — Payout Tavern on Onyx testnet

- Realm: `gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern`
- Board: https://onyx.testnets.gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
- Chain: Onyx testnet `onyx-1` (build `v1.9.0-rc.2`, height ~1,873,995 on
  2026-12-15), RPC `https://rpc.onyx.testnets.gno.land:443`
- Toolchain: gno/gnokey v1.9.0 (official installer), GNOROOT gnolang/gno v1.9.0
- Poster/deployer: `g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx`
- Hunter: `g1ljurf64rwfxqw000440ndmyuc4xstlxyzeulxy`
- Collaborator: `g1uv3e5zqv4u2uxjyqnwruuqgjkt3s9u7a9cz5ge`
- Local tests: 13/13 PASS (10 unit + 3 filetests), `gno lint` clean,
  `gno fmt` clean — 2026-12-15.
- Pre-funding simulate: `addpkg -simulate only` reached chain simulation
  and failed only with `account … does not exist` (unfunded), confirming
  package encoding + RPC path. Faucet funding is the next step
  (https://faucet.gno.land, Onyx), then `scripts/deploy.sh` +
  `scripts/demo-flow.sh` append their tx output below.
