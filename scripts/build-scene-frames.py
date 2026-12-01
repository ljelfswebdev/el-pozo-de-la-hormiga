"""Build scrollable still-image sequences from the original cooking footage."""

import json
import math
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src/data/preparaciones.json"
COLUMNS, ROWS = 2, 4
GUIDE_COLUMNS, GUIDE_STEP, ANCHOR_STEP = 4, 8, 32
# Portrait devices only see the middle of the wide photograph behind the menu.
PROFILES = {"wide": (720, 450), "portrait": (352, 440)}
MOTION_COLUMNS, MOTION_ROWS = 6, 4
OVERVIEW_STEP = 2
MOTION_SIZES = {"wide": (256, 160), "portrait": (160, 200)}
OVERVIEW_SIZES = {"wide": (112, 70), "portrait": (80, 100)}


def extract(source, filters, output, single=False):
    args = ["ffmpeg", "-v", "error", "-i", str(source), "-vf", filters,
            "-fps_mode", "passthrough", "-threads", "1", "-start_number", "0"]
    if single:
        args.extend(["-frames:v", "1"])
    subprocess.run([*args, str(output)], check=True)


def encode(source, target, quality):
    subprocess.run(["cwebp", "-quiet", "-q", str(quality), "-m", "4",
                    str(source), "-o", str(target)], check=True)


def make_guide(source, fit, last, step, destination, quality, scratch):
    rows = math.ceil((math.ceil(last / step) + 1) / GUIDE_COLUMNS)
    select = f"select='not(mod(n,{step}))+eq(n,{last})'"
    extract(source, f"{select},{fit},tile={GUIDE_COLUMNS}x{rows}", scratch, single=True)
    encode(scratch, destination, quality)
    scratch.unlink()


def crop(width, height):
    return (f"scale={width}:{height}:force_original_aspect_ratio=increase:flags=lanczos,"
            f"crop={width}:{height}")


def make_motion(source, target, url, name, count, tmp):
    # One small overview covers jumps anywhere. Each motion sheet then supplies
    # 24 consecutive original frames before the full-size photographs are needed.
    width, height = MOTION_SIZES[name]
    ow, oh = OVERVIEW_SIZES[name]
    make_guide(source, crop(ow, oh), count - 1, OVERVIEW_STEP, target / "overview.webp",
               38, tmp / "overview.png")
    extract(source, f"{crop(width, height)},tile={MOTION_COLUMNS}x{MOTION_ROWS}",
            tmp / "motion-%02d.png")
    sheets = []
    for image in sorted(tmp.glob("motion-*.png")):
        filename = image.with_suffix(".webp").name
        encode(image, target / filename, 43)
        sheets.append(url + filename)
        image.unlink()
    assert len(sheets) == math.ceil(count / (MOTION_COLUMNS * MOTION_ROWS)), source
    return {"width": width, "height": height, "columns": MOTION_COLUMNS, "rows": MOTION_ROWS,
            "overview": {"url": url + "overview.webp", "width": ow, "height": oh,
                         "step": OVERVIEW_STEP, "columns": GUIDE_COLUMNS}, "sheets": sheets}


def prepare(category):
    source = ROOT / "public/cocina" / (category + ".mp4")
    destination = ROOT / "public/preparaciones" / category
    url = "/preparaciones/" + category + "/"
    count = int(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
                "-count_frames", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(source)]).strip().strip(b","))
    last = count - 1
    frames = {"count": count, "columns": COLUMNS, "rows": ROWS, "guideColumns": GUIDE_COLUMNS,
              "guideStep": GUIDE_STEP, "anchorStep": ANCHOR_STEP, "start": url + "start.webp"}
    destination.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as folder:
        tmp = Path(folder)
        extract(source, "scale=720:450:flags=lanczos", tmp / "start.png", single=True)
        encode(tmp / "start.png", destination / "start.webp", 77)
        for name, (width, height) in PROFILES.items():
            target = destination / name
            target.mkdir(exist_ok=True)
            # Scale then crop with the same central framing as CSS object-fit: cover.
            fit = crop(width, height)
            extract(source, f"{fit},tile={COLUMNS}x{ROWS}", tmp / f"{name}-%02d.png")
            make_guide(source, fit, last, ANCHOR_STEP, target / "anchors.webp", 60, tmp / "anchors.png")
            make_guide(source, fit, last, GUIDE_STEP, target / "guide.webp", 64, tmp / "guide.png")
            sheets = sorted(tmp.glob(f"{name}-*.png"))
            assert len(sheets) == math.ceil(count / (COLUMNS * ROWS)), category
            urls = []
            for i, image in enumerate(sheets):
                filename = f"sheet-{i:02d}.webp"
                encode(image, target / filename, 69)
                urls.append(url + name + "/" + filename)
                image.unlink()
            frames[name] = {"width": width, "height": height, "anchors": url + name + "/anchors.webp",
                            "guide": url + name + "/guide.webp", "sheets": urls,
                            "motion": make_motion(source, target, url + name + "/", name, count, tmp)}
    print(category, count, "native frames in each size", flush=True)
    return frames


if __name__ == "__main__":
    data = json.loads(DATA.read_text())
    with ThreadPoolExecutor(max_workers=3) as pool:
        for category, frames in zip(data, pool.map(prepare, data)):
            data[category]["frames"] = frames
    replacement = DATA.with_suffix(".tmp")
    replacement.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    replacement.replace(DATA)
