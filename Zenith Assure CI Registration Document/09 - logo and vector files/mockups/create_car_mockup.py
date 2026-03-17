"""Create MG ZS EV vehicle mockup with real car photo, full logo on front door,
and full logo on the rear fender with company name clipped by the tire arch."""

import base64
from pathlib import Path

MOCKUPS_DIR = Path(
    r"C:\Users\akinn\Zenith Assure Care Group\Zenith Assure CI Registration Document\09 - logo and vector files\mockups")
LOGO_DIR = Path(
    r"C:\Users\akinn\Zenith Assure Care Group\Zenith Assure CI Registration Document\09 - logo and vector files")

CAR_IMG = MOCKUPS_DIR / "mg-zs-ev.jpg"
FULL_LOGO = LOGO_DIR / "zenith_assure_care_group_logo_transparent.png"
ICON_LOGO = MOCKUPS_DIR / "logo_icon_only.png"
OUTPUT = MOCKUPS_DIR / "mg_zs_ev_branded.svg"

TEAL = "#008B8B"
NAVY = "#1a2744"


def to_data_uri(path: Path, mime: str = None) -> str:
    if mime is None:
        ext = path.suffix.lower()
        mime = {"jpg": "image/jpeg", "jpeg": "image/jpeg",
                "png": "image/png"}.get(ext.lstrip("."), "image/png")
    b64 = base64.b64encode(path.read_bytes()).decode()
    return f"data:{mime};base64,{b64}"


def main():
    car_uri = to_data_uri(CAR_IMG)
    logo_uri = to_data_uri(FULL_LOGO)
    icon_uri = to_data_uri(ICON_LOGO)

    # Car image is 1080x760 — multi-view CAD blueprint
    # Body contour traced via pixel analysis:
    #   C-pillar right edge: SVG x=589@y160 widening to x=640@y215
    #   Steady rear quarter: x~640 from y=215-310
    #   Right body edge drops sharply: x=647@y315 -> x=599@y323 (arch junction)
    #   Fender arch: circular arc r~57 from (595,323) to (490,323), peak ~(542,287)
    #   Based on wheel center SVG (536,338), tire r~44, clearance ~7px
    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     viewBox="0 0 1080 860" width="1080" height="860">
  <defs>
    <!-- Clip: traces actual body contour - C-pillar, rear quarter, fender arch -->
    <clipPath id="rearClip">
      <path d="M 450 145
               L 586 145
               L 592 162
               L 602 178
               L 617 190
               L 632 205
               L 640 215
               L 640 310
               L 630 316
               L 617 319
               L 604 322
               L 595 323
               A 57,57 0 0,0 490,323
               L 490 370
               L 450 370
               Z"/>
    </clipPath>
  </defs>

  <!-- Title bar -->
  <rect width="1080" height="60" fill="{NAVY}"/>
  <text x="540" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="white">ZENITH ASSURE CARE GROUP</text>
  <text x="540" y="48" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="{TEAL}" letter-spacing="2">MG ZS EV — BRANDED VEHICLE DESIGN</text>

  <!-- Car photo -->
  <image href="{car_uri}" x="0" y="60" width="1080" height="760"/>

  <!-- BIG full logo on front door of side profile view -->
  <image href="{logo_uri}" x="240" y="190" width="180" height="152" opacity="0.9"/>

  <!-- Bold oversized icon on rear quarter - clipped by body contour + fender arch -->
  <g clip-path="url(#rearClip)">
    <image href="{icon_uri}" x="455" y="150" width="180" height="158" opacity="0.88"/>
  </g>

  <!-- Bottom label -->
  <rect x="0" y="820" width="1080" height="40" fill="{NAVY}" opacity="0.85"/>
  <text x="540" y="846" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="white" font-weight="bold" letter-spacing="1">PROFESSIONAL CARE SERVICES — zenithassure.co.uk</text>
</svg>'''

    OUTPUT.write_text(svg, encoding="utf-8")
    print(f"Created: {OUTPUT}")
    print(f"File size: {OUTPUT.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
