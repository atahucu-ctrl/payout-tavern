#!/usr/bin/env python3
"""Build the Payout Tavern demo video: slides + gTTS voiceover + SRT.

Usage:  PYTHONPATH=../.tmp/pylibs python3 make_video.py
Optional env: TX_HASH=<deploy tx> adds it to the final slide (re-run after
deploy so the video shows the real tx). Outputs demo.mp4 + demo.srt here.
"""
import os
import subprocess
import sys
import textwrap

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(HERE, ".work")
os.makedirs(WORK, exist_ok=True)
W, H = 1280, 720
BG, FG, ACCENT, MUTED = (24, 18, 14), (245, 238, 225), (240, 180, 60), (190, 175, 155)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
TX = os.environ.get("TX_HASH", "")

SLIDES = [
    ("Payout Tavern",
     "Milestone escrow for creator bounties on Gno.land",
     "Creator work is not one payment. It is draft, revision, publish — "
     "graded, split with an editor, and sometimes the poster goes silent. "
     "Payout Tavern puts that whole workflow in one Gno realm."),
    ("Weighted milestone escrow",
     "Poster locks ugnot: 50 / 30 / 20\nDraft -> Revision -> Publish\nEach milestone: own proof, own settlement",
     "A poster locks GNOT across weighted milestones. A hunter claims the "
     "job and submits proof for each milestone, in order."),
    ("Proof score payout",
     "Score 90 -> pays 90% of the milestone\nRemainder refunds to the poster\nUnder 60 rejects (max 3 rounds)",
     "The poster scores every proof from zero to one hundred. A pass pays "
     "that percentage of the milestone, and the unearned remainder refunds "
     "in the same transaction. A fail rejects the proof, up to three rounds."),
    ("Split + auto-release",
     "Collaborator split up to 50%, set before proof\nSilent poster? Anyone auto-releases in full",
     "The hunter can split every payout with a collaborator, like an editor "
     "or thumbnail artist. And if the poster never reviews, anyone can "
     "auto-release the full milestone after the review window. Silence pays."),
    ("Portable reputation",
     "Points + earned + milestones paid + bounties done\nLeaderboard rendered on gnoweb\nReadable by any realm",
     "Every settled milestone writes portable on-chain reputation: points, "
     "earnings, and completed bounties, rendered as a leaderboard anyone "
     "can read, and any realm can compose with."),
    ("Proven, not promised",
     "13/13 tests: 10 unit + 3 escrow filetests\nExact balances: paid + refunded = locked\nIsUserCall + OriginSend payment guard",
     "Thirteen tests pass, including end-to-end escrow filetests with exact "
     "balances. The payment guard follows the documented Gno pattern, and "
     "the realm verifies its real balance covers every locked coin."),
    ("Live on Onyx testnet",
     "gno.land/r/g1wkus...gdrx/payouttavern\nBoard, bounty pages, leaderboard, help\n" +
     (f"Deploy tx: {TX[:24]}..." if TX else "Post a bounty. Claim it. Get scored. Get paid."),
     "Payout Tavern is live on the Onyx testnet. Post a bounty, claim it, "
     "get scored, and get paid. Cheers."),
]


def slide(i, title, body):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 14], fill=ACCENT)
    d.text((70, 60), "PAYOUT TAVERN  ·  GNOME TAVERN HACKATHON",
           font=ImageFont.truetype(REG, 26), fill=MUTED)
    y = 150
    for line in textwrap.wrap(title, 26):
        d.text((70, y), line, font=ImageFont.truetype(BOLD, 72), fill=FG)
        y += 86
    y += 30
    for line in body.split("\n"):
        d.text((70, y), line, font=ImageFont.truetype(MONO, 34), fill=ACCENT)
        y += 52
    d.text((70, H - 60), f"{i + 1} / {len(SLIDES)}",
           font=ImageFont.truetype(REG, 24), fill=MUTED)
    path = os.path.join(WORK, f"slide{i}.png")
    img.save(path)
    return path


def run(cmd, **kw):
    subprocess.run(cmd, check=True, **kw)


def duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", path])
    return float(out)


def srt_time(sec):
    ms = int(sec * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main():
    segments, srt, t = [], [], 0.0
    for i, (title, body, narration) in enumerate(SLIDES):
        png = slide(i, title, body)
        mp3 = os.path.join(WORK, f"voice{i}.mp3")
        from gtts import gTTS
        gTTS(narration, lang="en").save(mp3)
        dur = duration(mp3) + 0.6
        seg = os.path.join(WORK, f"seg{i}.mp4")
        run(["nice", "-n", "10", "ffmpeg", "-y", "-v", "error", "-loop", "1",
             "-i", png, "-i", mp3, "-t", f"{dur:.2f}", "-r", "30",
             "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac",
             "-af", "apad", "-shortest", seg])
        segments.append(seg)
        srt.append(f"{i + 1}\n{srt_time(t)} --> {srt_time(t + dur)}\n{narration}\n")
        t += dur
        print(f"slide {i + 1}: {dur:.1f}s")
    listing = os.path.join(WORK, "list.txt")
    with open(listing, "w") as f:
        for s in segments:
            f.write(f"file '{s}'\n")
    out_mp4 = os.path.join(HERE, "demo.mp4")
    run(["nice", "-n", "10", "ffmpeg", "-y", "-v", "error", "-f", "concat",
         "-safe", "0", "-i", listing, "-i", os.path.join(HERE, "demo.srt"),
         "-c:v", "copy", "-c:a", "copy", "-c:s", "mov_text",
         "-metadata:s:s:0", "language=eng", out_mp4]) \
        if os.path.exists(os.path.join(HERE, "demo.srt")) else None
    with open(os.path.join(HERE, "demo.srt"), "w") as f:
        f.write("\n".join(srt))
    # Re-mux now that the SRT exists (first pass above is skipped on fresh runs).
    run(["nice", "-n", "10", "ffmpeg", "-y", "-v", "error", "-f", "concat",
         "-safe", "0", "-i", listing, "-i", os.path.join(HERE, "demo.srt"),
         "-c:v", "copy", "-c:a", "copy", "-c:s", "mov_text",
         "-metadata:s:s:0", "language=eng", out_mp4])
    print(f"wrote {out_mp4} ({t:.1f}s) + demo.srt")


if __name__ == "__main__":
    main()
