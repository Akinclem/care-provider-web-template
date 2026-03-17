"""Remove background from logo PNG while preserving logo graphics and text."""

import math
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image

SCRIPT_DIR = Path(__file__).parent
INPUT_PATH = SCRIPT_DIR / "zenith_assure_care_group_logo.png"
OUTPUT_PATH = SCRIPT_DIR / "zenith_assure_care_group_logo_transparent.png"
TOLERANCE = 60
FEATHER = 20


def detect_background(img: Image.Image) -> tuple[int, int, int]:
    """Sample border pixels and return the most common background color."""
    w, h = img.size
    pixels = np.array(img)

    samples = []
    step_x = max(w // 50, 1)
    step_y = max(h // 50, 1)

    # Top and bottom rows
    for x in range(0, w, step_x):
        samples.append(tuple(pixels[0, x, :3]))
        samples.append(tuple(pixels[h - 1, x, :3]))
    # Left and right columns
    for y in range(0, h, step_y):
        samples.append(tuple(pixels[y, 0, :3]))
        samples.append(tuple(pixels[y, w - 1, :3]))

    # Quantize to 16-step bins and find mode
    binned: dict[tuple[int, int, int], list[tuple[int, int, int]]] = {}
    for r, g, b in samples:
        key = (round(r / 16) * 16, round(g / 16) * 16, round(b / 16) * 16)
        binned.setdefault(key, []).append((r, g, b))

    if not binned:
        return tuple(pixels[0, 0, :3])

    # Pick the bin with the most samples
    mode_key = max(binned, key=lambda k: len(binned[k]))
    colors = binned[mode_key]
    avg_r = sum(int(c[0]) for c in colors) // len(colors)
    avg_g = sum(int(c[1]) for c in colors) // len(colors)
    avg_b = sum(int(c[2]) for c in colors) // len(colors)
    return (avg_r, avg_g, avg_b)


def make_transparent(input_path: Path, output_path: Path, tolerance: int, feather: int):
    img = Image.open(input_path).convert("RGBA")
    w, h = img.size
    print(f"Image size: {w}x{h}")

    bg = detect_background(img)
    print(f"Detected background: R={bg[0]} G={bg[1]} B={bg[2]}")

    pixels = np.array(img, dtype=np.float64)
    rgb = pixels[:, :, :3]

    # Compute color distance from background
    bg_arr = np.array(bg, dtype=np.float64)
    diff = rgb - bg_arr
    dist = np.sqrt(np.sum(diff ** 2, axis=2))

    # Compute new alpha
    original_alpha = pixels[:, :, 3].copy()
    new_alpha = np.where(
        dist <= tolerance,
        0.0,
        np.where(
            dist <= tolerance + feather,
            255.0 * (dist - tolerance) / feather,
            original_alpha,
        ),
    )
    new_alpha = np.clip(new_alpha, 0, 255).astype(np.uint8)

    # Build output
    result = np.array(img)
    result[:, :, 3] = new_alpha

    out_img = Image.fromarray(result, "RGBA")
    out_img.save(output_path, "PNG")
    print(f"Saved transparent PNG to: {output_path}")


if __name__ == "__main__":
    make_transparent(INPUT_PATH, OUTPUT_PATH, TOLERANCE, FEATHER)
