#!/usr/bin/env python3
"""render_fast.py —— 优化版渲染：node 一次性吐全部 SVG -> 并行栅格化 -> ffmpeg 合成。
用法：uv run --with cairosvg --with imageio-ffmpeg python3 render_fast.py [--frames N] [--out x.mp4]
"""
import glob
import os
import shutil
import subprocess
import sys
import time
from concurrent.futures import ProcessPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
SVG_DIR = os.path.join(HERE, "frames_svg")
PNG_DIR = os.path.join(HERE, "frames_png")
FPS = 30
DUR = 10
W, H = 1920, 1080


def raster(args):
    import cairosvg

    src, dst = args
    cairosvg.svg2png(url=src, write_to=dst, output_width=W, output_height=H)
    return dst


def main():
    n = int(sys.argv[sys.argv.index("--frames") + 1]) if "--frames" in sys.argv else DUR * FPS
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else os.path.join(HERE, "out.mp4")
    for d in (SVG_DIR, PNG_DIR):
        if os.path.isdir(d):
            shutil.rmtree(d)
        os.makedirs(d)

    t0 = time.time()
    subprocess.run(["node", os.path.join(HERE, "emit_frames.js"), str(n), SVG_DIR, str(FPS)],
                   check=True, capture_output=True)
    t1 = time.time()
    jobs = [(os.path.join(SVG_DIR, "f%05d.svg" % i), os.path.join(PNG_DIR, "f%05d.png" % i)) for i in range(n)]
    with ProcessPoolExecutor(max_workers=os.cpu_count() or 8) as ex:
        list(ex.map(raster, jobs, chunksize=4))
    t2 = time.time()
    import imageio_ffmpeg

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run([ff, "-y", "-framerate", str(FPS), "-i", os.path.join(PNG_DIR, "f%05d.png"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                    "-movflags", "+faststart", out], check=True, capture_output=True)
    t3 = time.time()
    print("frames=%d emit=%.1fs raster=%.1fs encode=%.1fs total=%.1fs (%.2fs/frame)"
          % (n, t1 - t0, t2 - t1, t3 - t2, t3 - t0, (t3 - t0) / n))
    print("out=%s size=%.0f KB" % (out, os.path.getsize(out) / 1024))


if __name__ == "__main__":
    main()
