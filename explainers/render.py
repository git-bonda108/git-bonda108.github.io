"""Render an explainer storyboard to GIF + MP4 + poster.

Usage: python3 render.py auditor [compass ...] [--fps 30] [--only gif]
Frames come from engine.html via setTime(t) in headless Chrome, so every frame is exact.
"""
import argparse, json, pathlib, subprocess, tempfile
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "assets" / "explainers"


def frames(story_id, fps, tmp):
    story = json.loads((HERE / "storyboards" / f"{story_id}.json").read_text())
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", args=["--force-color-profile=srgb"])
        pg = b.new_page(viewport={"width": 960, "height": 540}, device_scale_factor=3)
        pg.goto((HERE / "engine.html").as_uri())
        pg.evaluate('''Promise.all(['300 58px Geist', '400 12px Geist', '500 12px Geist', '600 12px Geist', '700 12px Geist',
            '400 12px "Geist Mono"', '500 12px "Geist Mono"', '600 12px "Geist Mono"'].map(f => document.fonts.load(f)))''')
        assert pg.evaluate("document.fonts.check('300 58px Geist') && document.fonts.size > 0"), "Geist did not load"
        pg.evaluate("s => load(s)", story)
        pg.wait_for_timeout(300)
        total = pg.evaluate("TOTAL")
        n = int(total * fps)
        for i in range(n):
            pg.evaluate(f"setTime({i / fps})")
            pg.screenshot(path=str(tmp / f"f{i:05d}.png"))
        poster_t = story.get("poster", story["intro"].get("dur", 5) - 1.2)
        pg.evaluate(f"setTime({poster_t})")
        pg.screenshot(path=str(tmp / "poster.png"))
        b.close()
    return n, total


def ff(*args):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *args], check=True)


def encode(story_id, fps, tmp, only):
    OUT.mkdir(parents=True, exist_ok=True)
    src = ["-framerate", str(fps), "-i", str(tmp / "f%05d.png")]
    if only in (None, "gif"):
        ff(*src, "-vf",
           "fps=15,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160:stats_mode=diff[p];"
           "[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle", str(OUT / f"{story_id}.gif"))
    if only in (None, "video"):
        ff(*src, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "slow", "-tune", "animation",
           "-movflags", "+faststart", str(OUT / f"{story_id}.mp4"))
        ff("-i", str(tmp / "poster.png"), "-q:v", "2", str(OUT / f"{story_id}.jpg"))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="+")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--only", choices=["gif", "video"])
    a = ap.parse_args()
    for sid in a.ids:
        with tempfile.TemporaryDirectory(prefix=f"expl-{sid}-") as d:  # frames go even when a render fails
            n, total = frames(sid, a.fps, pathlib.Path(d))
            encode(sid, a.fps, pathlib.Path(d), a.only)
        sizes = {p.suffix: f"{p.stat().st_size / 1e6:.2f} MB" for p in OUT.glob(f"{sid}.*")}
        print(f"{sid}: {n} frames, {total:.1f}s, {sizes}")
