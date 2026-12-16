// Payout Tavern lifecycle simulator — an exact off-chain mirror of the
// on-chain realm (payouttavern/payouttavern.gno). All money math is BigInt
// ugnot and follows the realm formulas line for line:
//   milestone amount = total * weight / 100 (integer division),
//   last milestone absorbs rounding dust;
//   pass payout      = amount * score / 100, remainder refunded same tx;
//   collaborator     = payout * bps / 10000, hunter keeps the rest.
// The invariant paid + refunded + locked === total holds after every step
// and is asserted by checkInvariant() and by web/sim.test.mjs (property
// tests over randomized scenarios). This file runs in the browser and in
// Node (tests) unchanged.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.PayoutTavernSim = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const PASS_SCORE = 60;
  const MAX_ROUNDS = 3;
  const AUTO_RELEASE_SCORE = 80;
  const MAX_COLLAB_BPS = 5000;
  const MIN_TOTAL_UGNOT = 10000n;

  function parseWeights(weights) {
    const parts = String(weights).split(",");
    if (parts.length < 1 || parts.length > 5) throw new Error("need 1-5 milestones");
    const ws = parts.map((p) => {
      const w = Number(String(p).trim());
      if (!Number.isInteger(w) || w < 5 || w > 100) throw new Error("each weight must be 5-100");
      return w;
    });
    if (ws.reduce((a, b) => a + b, 0) !== 100) throw new Error("weights must sum to 100");
    return ws;
  }

  // createBounty(totalUgnot BigInt, weights "50,30,20", titles "Draft,...")
  function createBounty(totalUgnot, weights, titles) {
    const total = BigInt(totalUgnot);
    if (total < MIN_TOTAL_UGNOT) throw new Error("bounty below minimum 10000ugnot");
    const ws = parseWeights(weights);
    const ts = titles && String(titles).trim()
      ? String(titles).split(",").map((t) => t.trim())
      : ws.map((_, i) => "Milestone " + (i + 1));
    if (ts.length !== ws.length) throw new Error("milestoneTitles must match weights count");
    let allocated = 0n;
    const milestones = ws.map((w, i) => {
      let amt = (total * BigInt(w)) / 100n;
      if (i === ws.length - 1) amt = total - allocated; // dust to last, as realm
      allocated += amt;
      return { title: ts[i], weight: w, amount: amt, status: "pending",
               proof: "", score: -1, rounds: 0, paid: 0n };
    });
    return { total, locked: total, paidOut: 0n, refunded: 0n,
             hunterPaid: 0n, collabPaid: 0n, status: "open", current: 0,
             collabBps: 0, milestones,
             reputation: { points: 0, earned: 0n, milestonesPaid: 0, bountiesDone: 0 },
             collabEarned: 0n, log: [] };
  }

  function splitPayout(payout, bps) {
    const collab = (payout * BigInt(bps)) / 10000n;
    return [payout - collab, collab];
  }

  function claim(b) {
    if (b.status !== "open") throw new Error("bounty is not open");
    b.status = "claimed"; b.log.push("ClaimBounty -> claimed");
    return b;
  }

  function setSplit(b, bps) {
    if (b.status !== "claimed") throw new Error("bounty is not claimed");
    if (b.current !== 0 || b.milestones[0].rounds !== 0)
      throw new Error("split is locked after the first proof");
    if (!Number.isInteger(bps) || bps < 0 || bps > MAX_COLLAB_BPS)
      throw new Error("bps must be 0-5000");
    b.collabBps = bps; b.log.push("SetSplit " + bps + "bps");
    return b;
  }

  function currentMilestone(b) {
    if (b.status !== "claimed") throw new Error("bounty is not claimed");
    if (b.current >= b.milestones.length) throw new Error("no active milestone");
    return b.milestones[b.current];
  }

  function submitProof(b, proof) {
    const m = currentMilestone(b);
    if (!proof || String(proof).length > 200) throw new Error("proof must be 1-200 chars");
    if (m.status !== "pending") throw new Error("milestone is not waiting for proof");
    m.proof = String(proof); m.rounds++; m.status = "proof";
    b.log.push("SubmitProof " + m.title + " round " + m.rounds);
    return b;
  }

  function advance(b) {
    b.current++;
    if (b.current >= b.milestones.length) {
      b.status = "done"; b.reputation.bountiesDone++;
    }
  }

  function settle(b, m, payout, points) {
    const remainder = m.amount - payout;
    const [hunterShare, collabShare] = splitPayout(payout, b.collabBps);
    m.status = "paid"; m.paid = payout;
    b.locked -= m.amount; b.paidOut += payout; b.refunded += remainder;
    b.hunterPaid += hunterShare; b.collabPaid += collabShare;
    b.reputation.points += points; b.reputation.earned += hunterShare;
    b.reputation.milestonesPaid++; b.collabEarned += collabShare;
    advance(b);
    b.log.push("Settle " + m.title + " paid " + payout + "ugnot (hunter " +
      hunterShare + ", collaborator " + collabShare + "), refunded " + remainder);
    return b;
  }

  function review(b, score) {
    const m = currentMilestone(b);
    if (!Number.isInteger(score) || score < 0 || score > 100)
      throw new Error("score must be 0-100");
    if (m.status !== "proof") throw new Error("no proof waiting for review");
    m.score = score;
    if (score >= PASS_SCORE)
      return settle(b, m, (m.amount * BigInt(score)) / 100n, score);
    if (m.rounds >= MAX_ROUNDS) {
      const amt = m.amount;
      m.status = "failed"; b.locked -= amt; b.refunded += amt;
      advance(b);
      b.log.push("Review " + score + " round " + m.rounds + " -> milestone refunded " + amt);
      return b;
    }
    m.status = "pending"; m.proof = "";
    b.log.push("Review " + score + " -> rejected, round " + m.rounds + "/" + MAX_ROUNDS);
    return b;
  }

  // Poster silent past the review window: full pay, +80 points.
  function autoRelease(b) {
    const m = currentMilestone(b);
    if (m.status !== "proof") throw new Error("no proof waiting for review");
    m.score = AUTO_RELEASE_SCORE;
    b.log.push("AutoRelease (silent poster) " + m.title);
    return settle(b, m, m.amount, AUTO_RELEASE_SCORE);
  }

  function cancel(b) {
    if (b.status !== "open") throw new Error("only an open bounty can be cancelled");
    b.refunded += b.locked; b.locked = 0n; b.status = "cancelled";
    b.log.push("CancelBounty -> full refund");
    return b;
  }

  // Deadline passed, no proof waiting (realm blocks reclaim otherwise).
  function reclaimExpired(b) {
    if (b.status !== "claimed") throw new Error("bounty is not claimed");
    if (b.current < b.milestones.length && b.milestones[b.current].status === "proof")
      throw new Error("a proof is waiting: review it instead");
    b.refunded += b.locked; b.locked = 0n; b.status = "expired";
    b.log.push("ReclaimExpired -> remaining escrow refunded");
    return b;
  }

  function checkInvariant(b) {
    const sum = b.paidOut + b.refunded + b.locked;
    if (sum !== b.total)
      throw new Error("conservation broken: paid " + b.paidOut + " + refunded " +
        b.refunded + " + locked " + b.locked + " != total " + b.total);
    if (b.hunterPaid + b.collabPaid !== b.paidOut)
      throw new Error("split conservation broken");
    if (b.locked < 0n) throw new Error("negative locked escrow");
    return true;
  }

  function gnot(ugnot) {
    const v = BigInt(ugnot);
    const whole = v / 1000000n, frac = v % 1000000n;
    if (frac === 0n) return whole.toString() + " GNOT";
    return whole.toString() + "." + frac.toString().padStart(6, "0").replace(/0+$/, "") + " GNOT";
  }

  return { PASS_SCORE, MAX_ROUNDS, AUTO_RELEASE_SCORE, MAX_COLLAB_BPS,
           parseWeights, createBounty, splitPayout, claim, setSplit,
           submitProof, review, autoRelease, cancel, reclaimExpired,
           checkInvariant, gnot };
});
