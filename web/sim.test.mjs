// Property + scenario tests for web/sim.js, the exact off-chain mirror of
// the realm. Run: node --test web/sim.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const sim = createRequire(import.meta.url)("./sim.js");

// Deterministic PRNG so failures reproduce.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

test("demo flow matches the on-chain settled bounty exactly", () => {
  const b = sim.createBounty(2000000n, "50,30,20", "Draft,Revision,Publish");
  sim.claim(b); sim.setSplit(b, 2000);
  for (const score of [90, 100, 60]) { sim.submitProof(b, "sha256:demo"); sim.review(b, score); }
  assert.equal(b.status, "done");
  assert.equal(b.paidOut, 1740000n);
  assert.equal(b.hunterPaid, 1392000n);
  assert.equal(b.collabPaid, 348000n);
  assert.equal(b.refunded, 260000n);
  assert.equal(b.locked, 0n);
  assert.equal(b.reputation.points, 250);
  assert.equal(b.reputation.milestonesPaid, 3);
  assert.equal(b.reputation.bountiesDone, 1);
  sim.checkInvariant(b);
});

test("silent poster auto-release pays full milestone, +80 points", () => {
  const b = sim.createBounty(1000000n, "100", "Only");
  sim.claim(b); sim.submitProof(b, "proof"); sim.autoRelease(b);
  assert.equal(b.paidOut, 1000000n);
  assert.equal(b.refunded, 0n);
  assert.equal(b.reputation.points, 80);
  sim.checkInvariant(b);
});

test("three rejections refund the milestone and advance", () => {
  const b = sim.createBounty(1000000n, "50,50", "A,B");
  sim.claim(b);
  for (let i = 0; i < 3; i++) { sim.submitProof(b, "p"); sim.review(b, 10); }
  assert.equal(b.milestones[0].status, "failed");
  assert.equal(b.refunded, 500000n);
  sim.submitProof(b, "p"); sim.review(b, 100);
  assert.equal(b.status, "done");
  assert.equal(b.locked, 0n);
  sim.checkInvariant(b);
});

test("cancel and reclaim refund everything still locked", () => {
  const a = sim.createBounty(500000n, "100", "X");
  sim.cancel(a);
  assert.equal(a.refunded, 500000n); assert.equal(a.locked, 0n);
  const b = sim.createBounty(500000n, "50,50", "A,B");
  sim.claim(b); sim.submitProof(b, "p"); sim.review(b, 80);
  sim.reclaimExpired(b);
  assert.equal(b.locked, 0n); sim.checkInvariant(b);
  const c = sim.createBounty(500000n, "100", "X");
  sim.claim(c); sim.submitProof(c, "p");
  assert.throws(() => sim.reclaimExpired(c), /proof is waiting/);
});

test("rounding dust goes to the last milestone, nothing is lost", () => {
  const b = sim.createBounty(10001n, "33,33,34", "A,B,C");
  const sum = b.milestones.reduce((s, m) => s + m.amount, 0n);
  assert.equal(sum, 10001n);
  sim.claim(b);
  for (let i = 0; i < 3; i++) { sim.submitProof(b, "p"); sim.review(b, 61); }
  assert.equal(b.locked, 0n); sim.checkInvariant(b);
});

test("invalid inputs panic like the realm", () => {
  assert.throws(() => sim.createBounty(9999n, "100", "X"), /below minimum/);
  assert.throws(() => sim.createBounty(100000n, "50,40", "A,B"), /sum to 100/);
  assert.throws(() => sim.createBounty(100000n, "4,96", "A,B"), /5-100/);
  const b = sim.createBounty(100000n, "100", "X");
  assert.throws(() => sim.submitProof(b, "p"), /not claimed/);
  sim.claim(b);
  assert.throws(() => sim.setSplit(b, 5001), /0-5000/);
  sim.submitProof(b, "p");
  assert.throws(() => sim.setSplit(b, 1000), /locked after the first proof/);
  assert.throws(() => sim.review(b, 101), /0-100/);
});

test("property: 2000 randomized lifecycles conserve every ugnot", () => {
  const rand = rng(20261216);
  for (let run = 0; run < 2000; run++) {
    const n = 1 + Math.floor(rand() * 5);
    // random weights >=5 summing to 100
    let ws = Array.from({ length: n }, () => 5);
    let left = 100 - 5 * n;
    while (left > 0) { const i = Math.floor(rand() * n); const add = Math.min(left, 1 + Math.floor(rand() * 20)); ws[i] += add; left -= add; }
    const total = BigInt(10000 + Math.floor(rand() * 50000000));
    const b = sim.createBounty(total, ws.join(","), ws.map((_, i) => "M" + i).join(","));
    sim.checkInvariant(b);
    if (rand() < 0.05) { sim.cancel(b); sim.checkInvariant(b); continue; }
    sim.claim(b);
    if (rand() < 0.7) sim.setSplit(b, Math.floor(rand() * 5001));
    let guard = 0;
    while (b.status === "claimed" && guard++ < 100) {
      const m = b.milestones[b.current];
      if (m.status === "pending") {
        if (rand() < 0.05) { sim.reclaimExpired(b); break; }
        sim.submitProof(b, "proof-" + run);
      } else if (rand() < 0.2) {
        sim.autoRelease(b);
      } else {
        sim.review(b, Math.floor(rand() * 101));
      }
      sim.checkInvariant(b);
    }
    assert.equal(b.locked, 0n, "run " + run + " ended with locked escrow");
    assert.equal(b.paidOut + b.refunded, b.total);
    assert.equal(b.hunterPaid + b.collabPaid, b.paidOut);
  }
});
