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

### addpkg deploy gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern — 2026-12-15T09:13:25Z
```
Enter password.

OK!
GAS WANTED: 50000000
GAS USED:   49763774
HEIGHT:     1874334
EVENTS:     []
INFO:       
TX HASH:    06K8Q1NPbj8AVjeeDsnTPikPVkGIgHvU1q861yfrShM=
PKGPATH:    gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern
```

### CreateBounty 2 GNOT 50/30/20 — 2026-12-15T09:14:18Z
```
Enter password.
(1 uint64)


OK!
GAS WANTED: 10000000
GAS USED:   4724789
HEIGHT:     1874349
STORAGE DELTA:  4306 bytes
STORAGE FEE:    430600ugnot
TOTAL TX COST:  450600ugnot
EVENTS:     [{"from":"g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx","to":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","coins":[{"denom":"ugnot","amount":2000000}]},{"bytes_delta":4306,"fee_delta":{"denom":"ugnot","amount":430600},"pkg_path":"gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"}]
INFO:       
TX HASH:    sFj5tuWfmbyW9a6I/DSBdOQq4X5lAPKKf1Zz/b53oHw=
```

### ClaimBounty 1 — 2026-12-15T09:14:25Z
```
Enter password.



OK!
GAS WANTED: 10000000
GAS USED:   2820416
HEIGHT:     1874351
STORAGE DELTA:  74 bytes
STORAGE FEE:    7400ugnot
TOTAL TX COST:  27400ugnot
EVENTS:     [{"bytes_delta":74,"fee_delta":{"denom":"ugnot","amount":7400},"pkg_path":"gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"}]
INFO:       
TX HASH:    ZHXFG6TdimiRaSSX68Ce3dNlaHTov8YqvLiIRgFiuFY=
```

### SetSplit 20% collaborator — 2026-12-15T09:14:32Z
```
Enter password.



OK!
GAS WANTED: 10000000
GAS USED:   2979743
HEIGHT:     1874353
STORAGE DELTA:  64 bytes
STORAGE FEE:    6400ugnot
TOTAL TX COST:  26400ugnot
EVENTS:     [{"bytes_delta":64,"fee_delta":{"denom":"ugnot","amount":6400},"pkg_path":"gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"}]
INFO:       
TX HASH:    0ZbVplKwIpffA4S3yLHMcFG8KCVPSJnNSxO733XJb5A=
```

### SubmitProof draft — 2026-12-15T09:14:38Z
```
Enter password.



OK!
GAS WANTED: 10000000
GAS USED:   3156509
HEIGHT:     1874355
STORAGE DELTA:  54 bytes
STORAGE FEE:    5400ugnot
TOTAL TX COST:  25400ugnot
EVENTS:     [{"bytes_delta":54,"fee_delta":{"denom":"ugnot","amount":5400},"pkg_path":"gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"}]
INFO:       
TX HASH:    1hHIiui1pcz5P6apO143fRCs/OmxP8rHhS17J6LaRXI=
```

### Review draft score 90 — 2026-12-15T09:14:45Z
```
Enter password.



OK!
GAS WANTED: 10000000
GAS USED:   5649237
HEIGHT:     1874357
STORAGE DELTA:  2972 bytes
STORAGE FEE:    297200ugnot
TOTAL TX COST:  317200ugnot
EVENTS:     [{"from":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","to":"g1ljurf64rwfxqw000440ndmyuc4xstlxyzeulxy","coins":[{"denom":"ugnot","amount":720000}]},{"from":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","to":"g1uv3e5zqv4u2uxjyqnwruuqgjkt3s9u7a9cz5ge","coins":[{"denom":"ugnot","amount":180000}]},{"from":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","to":"g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx","coins":[{"denom":"ugnot","amount":100000}]},{"bytes_delta":2972,"fee_delta":{"denom":"ugnot","amount":297200},"pkg_path":"gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"}]
INFO:       
TX HASH:    NcAHtt197LDIj0NF6VFrlo0iqc61Y/l8J0uM07ZbVtM=
```

### SubmitProof revision — 2026-12-15T09:14:52Z
```
Enter password.



OK!
GAS WANTED: 10000000
GAS USED:   3156832
HEIGHT:     1874359
STORAGE DELTA:  52 bytes
STORAGE FEE:    5200ugnot
TOTAL TX COST:  25200ugnot
EVENTS:     [{"bytes_delta":52,"fee_delta":{"denom":"ugnot","amount":5200},"pkg_path":"gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"}]
INFO:       
TX HASH:    0EUtg+SyFbJROuJN1WJ36VdV/8dkqAIexYlBbdpff1E=
```

### Review revision score 100 — 2026-12-15T09:14:58Z
```
Enter password.



OK!
GAS WANTED: 10000000
GAS USED:   5436845
HEIGHT:     1874361
STORAGE DELTA:  20 bytes
STORAGE FEE:    2000ugnot
TOTAL TX COST:  22000ugnot
EVENTS:     [{"from":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","to":"g1ljurf64rwfxqw000440ndmyuc4xstlxyzeulxy","coins":[{"denom":"ugnot","amount":480000}]},{"from":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","to":"g1uv3e5zqv4u2uxjyqnwruuqgjkt3s9u7a9cz5ge","coins":[{"denom":"ugnot","amount":120000}]},{"bytes_delta":20,"fee_delta":{"denom":"ugnot","amount":2000},"pkg_path":"gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"}]
INFO:       
TX HASH:    fLIoxag4m5fOztFn52eLGDgXd4VuZhu4GzS0SADGTA0=
```

### SubmitProof publish — 2026-12-15T09:15:05Z
```
Enter password.



OK!
GAS WANTED: 10000000
GAS USED:   3156741
HEIGHT:     1874363
STORAGE DELTA:  50 bytes
STORAGE FEE:    5000ugnot
TOTAL TX COST:  25000ugnot
EVENTS:     [{"bytes_delta":50,"fee_delta":{"denom":"ugnot","amount":5000},"pkg_path":"gno.land/r/g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx/payouttavern"}]
INFO:       
TX HASH:    Ku0emyU1+G1BEuN9PJqNmXUHRex7RHfGTr7FZ9JvkNE=
```

### Review publish score 60 — 2026-12-15T09:15:12Z
```
Enter password.



OK!
GAS WANTED: 10000000
GAS USED:   5165542
HEIGHT:     1874365
EVENTS:     [{"from":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","to":"g1ljurf64rwfxqw000440ndmyuc4xstlxyzeulxy","coins":[{"denom":"ugnot","amount":192000}]},{"from":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","to":"g1uv3e5zqv4u2uxjyqnwruuqgjkt3s9u7a9cz5ge","coins":[{"denom":"ugnot","amount":48000}]},{"from":"g1ukde2p9h5s8v7serzq28tuwj8ywsfwvu80alju","to":"g1wkuslr4ejf20epqffd902zgnj8aw8d4ht6gdrx","coins":[{"denom":"ugnot","amount":160000}]}]
INFO:       
TX HASH:    LWzasprZRQMvbUZjY2o2rDTAVpWEcmaw7wv5hukZjnw=
```
