"""Convert MG ZS EV CAD block raster image into multi-format vector drawings.

Outputs: .svg, .eps, .ai, .pdf, .dxf, .dwg
Uses OpenCV contour tracing -> exports to each format via dedicated writers.
"""

import cv2
import numpy as np
import ezdxf
from pathlib import Path
from reportlab.graphics import renderPDF, renderSVG
from reportlab.lib.pagesizes import landscape
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas as pdfcanvas
import struct
import datetime

MOCKUPS_DIR = Path(__file__).parent
INPUT = MOCKUPS_DIR / "mg-zs-ev.jpg"
OUTPUT_DIR = MOCKUPS_DIR / "vector_exports"

NAVY = "#1a2744"
NAVY_RGB = (0.102, 0.153, 0.267)  # normalized


# ---------------------------------------------------------------------------
# 1. CONTOUR EXTRACTION
# ---------------------------------------------------------------------------

def extract_contours(img_path: Path):
    """Load image, threshold, find and simplify contours."""
    img = cv2.imread(str(img_path), cv2.IMREAD_GRAYSCALE)
    if img is None:
        raise FileNotFoundError(f"Cannot open {img_path}")
    h, w = img.shape
    print(f"Input image: {w}x{h}")

    blurred = cv2.GaussianBlur(img, (3, 3), 0)

    binary = cv2.adaptiveThreshold(
        blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY_INV, blockSize=15, C=8
    )

    kernel = np.ones((2, 2), np.uint8)
    binary = cv2.morphologyEx(binary, cv2.MORPH_OPEN, kernel, iterations=1)

    contours, _ = cv2.findContours(
        binary, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE
    )
    print(f"Raw contours: {len(contours)}")

    filtered = []
    for cnt in contours:
        area = cv2.contourArea(cnt)
        arc = cv2.arcLength(cnt, True)
        if area >= 15 or arc > 20:
            peri = cv2.arcLength(cnt, True)
            eps = 0.0015 * peri
            simplified = cv2.approxPolyDP(cnt, eps, True)
            filtered.append(simplified)

    print(f"Filtered contours: {len(filtered)}")
    return filtered, w, h


def contour_points(contour):
    """Return list of (x, y) tuples from contour."""
    pts = contour.squeeze()
    if pts.ndim < 2 or len(pts) < 2:
        return []
    return [(float(p[0]), float(p[1])) for p in pts]


# ---------------------------------------------------------------------------
# 2. SVG WRITER
# ---------------------------------------------------------------------------

def write_svg(contours, w, h, output: Path):
    """Write clean SVG with quadratic Bezier curves."""
    parts = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect width="{w}" height="{h}" fill="white"/>',
        f'  <g fill="none" stroke="{NAVY}" stroke-width="1.2" '
        f'stroke-linecap="round" stroke-linejoin="round">',
    ]

    for cnt in contours:
        pts = contour_points(cnt)
        if len(pts) < 2:
            continue
        if len(pts) < 4:
            d = f"M {pts[0][0]:.1f},{pts[0][1]:.1f}"
            for x, y in pts[1:]:
                d += f" L {x:.1f},{y:.1f}"
            d += " Z"
        else:
            d = f"M {pts[0][0]:.1f},{pts[0][1]:.1f}"
            n = len(pts)
            for i in range(1, n - 1):
                cx, cy = pts[i]
                nx, ny = pts[(i + 1) % n]
                ex, ey = (cx + nx) / 2, (cy + ny) / 2
                d += f" Q {cx:.1f},{cy:.1f} {ex:.1f},{ey:.1f}"
            cx, cy = pts[-1]
            d += f" Q {cx:.1f},{cy:.1f} {pts[0][0]:.1f},{pts[0][1]:.1f} Z"
        parts.append(f'    <path d="{d}"/>')

    parts.append('  </g>')
    parts.append('</svg>')
    output.write_text("\n".join(parts), encoding="utf-8")
    print(f"  SVG: {output.name} ({output.stat().st_size / 1024:.1f} KB)")


# ---------------------------------------------------------------------------
# 3. EPS WRITER
# ---------------------------------------------------------------------------

def write_eps(contours, w, h, output: Path):
    """Write Encapsulated PostScript file."""
    lines = [
        "%!PS-Adobe-3.0 EPSF-3.0",
        f"%%BoundingBox: 0 0 {w} {h}",
        f"%%HiResBoundingBox: 0.0 0.0 {w}.0 {h}.0",
        "%%Creator: Zenith Assure Care Group - CAD Vector Export",
        f"%%CreationDate: {datetime.date.today().isoformat()}",
        "%%Title: MG ZS EV Vehicle Blueprint",
        "%%Pages: 1",
        "%%EndComments",
        "",
        "%%Page: 1 1",
        "gsave",
        "",
        "% White background",
        "1 1 1 setrgbcolor",
        f"0 0 {w} {h} rectfill",
        "",
        "% Set line style",
        f"{NAVY_RGB[0]:.3f} {NAVY_RGB[1]:.3f} {NAVY_RGB[2]:.3f} setrgbcolor",
        "1.2 setlinewidth",
        "1 setlinecap",
        "1 setlinejoin",
        "",
    ]

    for cnt in contours:
        pts = contour_points(cnt)
        if len(pts) < 2:
            continue
        # EPS uses bottom-left origin; flip Y
        lines.append(f"{pts[0][0]:.2f} {h - pts[0][1]:.2f} moveto")
        for x, y in pts[1:]:
            lines.append(f"{x:.2f} {h - y:.2f} lineto")
        lines.append("closepath stroke")

    lines.extend(["", "grestore", "showpage", "%%EOF"])
    output.write_text("\n".join(lines), encoding="utf-8")
    print(f"  EPS: {output.name} ({output.stat().st_size / 1024:.1f} KB)")


# ---------------------------------------------------------------------------
# 4. AI WRITER (Adobe Illustrator compatible EPS)
# ---------------------------------------------------------------------------

def write_ai(contours, w, h, output: Path):
    """Write Adobe Illustrator-compatible file (structured EPS with AI header)."""
    lines = [
        "%!PS-Adobe-3.1 EPSF-3.0",
        "%%Creator: Adobe Illustrator Compatible Export",
        f"%%Title: MG ZS EV Vehicle Blueprint",
        f"%%CreationDate: {datetime.date.today().isoformat()}",
        f"%%BoundingBox: 0 0 {w} {h}",
        f"%%HiResBoundingBox: 0.0 0.0 {w}.0 {h}.0",
        "%%DocumentProcessColors: Cyan Magenta Yellow Black",
        "%%DocumentSuppliedResources:",
        "%%+ procset Adobe_level2_AI5 1.2 0",
        "%%ColorUsage: Color",
        "%%CMYKCustomColor:",
        "%%EndComments",
        "",
        "%%BeginProlog",
        "%%EndProlog",
        "",
        "%%BeginSetup",
        "%%EndSetup",
        "",
        "%%Page: 1 1",
        "",
        "% --- Begin Artwork ---",
        "gsave",
        "",
        "% White background",
        "1 1 1 setrgbcolor",
        f"0 0 {w} {h} rectfill",
        "",
        "% --- Paths Layer ---",
        f"{NAVY_RGB[0]:.3f} {NAVY_RGB[1]:.3f} {NAVY_RGB[2]:.3f} setrgbcolor",
        "1.2 setlinewidth",
        "1 setlinecap",
        "1 setlinejoin",
        "",
    ]

    for cnt in contours:
        pts = contour_points(cnt)
        if len(pts) < 2:
            continue
        lines.append(f"{pts[0][0]:.2f} {h - pts[0][1]:.2f} m")
        for x, y in pts[1:]:
            lines.append(f"{x:.2f} {h - y:.2f} l")
        lines.append("h S")  # closepath, stroke

    lines.extend([
        "",
        "grestore",
        "% --- End Artwork ---",
        "",
        "showpage",
        "%%PageTrailer",
        "%%Trailer",
        "%%EOF",
    ])
    output.write_text("\n".join(lines), encoding="utf-8")
    print(f"  AI:  {output.name} ({output.stat().st_size / 1024:.1f} KB)")


# ---------------------------------------------------------------------------
# 5. PDF WRITER
# ---------------------------------------------------------------------------

def write_pdf(contours, w, h, output: Path):
    """Write PDF with vector paths using ReportLab."""
    c = pdfcanvas.Canvas(str(output), pagesize=(w, h))
    c.setAuthor("Zenith Assure Care Group")
    c.setTitle("MG ZS EV Vehicle Blueprint")

    # White background
    c.setFillColorRGB(1, 1, 1)
    c.rect(0, 0, w, h, fill=1, stroke=0)

    # Draw contours
    c.setStrokeColorRGB(*NAVY_RGB)
    c.setLineWidth(1.2)
    c.setLineCap(1)
    c.setLineJoin(1)

    for cnt in contours:
        pts = contour_points(cnt)
        if len(pts) < 2:
            continue
        p = c.beginPath()
        p.moveTo(pts[0][0], h - pts[0][1])
        for x, y in pts[1:]:
            p.lineTo(x, h - y)
        p.close()
        c.drawPath(p, fill=0, stroke=1)

    c.showPage()
    c.save()
    print(f"  PDF: {output.name} ({output.stat().st_size / 1024:.1f} KB)")


# ---------------------------------------------------------------------------
# 6. DXF WRITER
# ---------------------------------------------------------------------------

def write_dxf(contours, w, h, output: Path):
    """Write DXF R2010 file with polylines."""
    doc = ezdxf.new("R2010")
    msp = doc.modelspace()

    # Set up layer
    doc.layers.add("VEHICLE_OUTLINE", color=5)  # blue

    for cnt in contours:
        pts = contour_points(cnt)
        if len(pts) < 2:
            continue
        # DXF uses bottom-left origin; flip Y
        dxf_pts = [(x, h - y) for x, y in pts]
        dxf_pts.append(dxf_pts[0])  # close the polyline
        msp.add_lwpolyline(dxf_pts, dxfattribs={"layer": "VEHICLE_OUTLINE"})

    doc.saveas(str(output))
    print(f"  DXF: {output.name} ({output.stat().st_size / 1024:.1f} KB)")


# ---------------------------------------------------------------------------
# 7. DWG NOTE
# ---------------------------------------------------------------------------

def write_dwg_readme(output_dir: Path):
    """DWG is a proprietary Autodesk format. Provide conversion instructions."""
    readme = output_dir / "DWG_CONVERSION_README.txt"
    readme.write_text(
        "DWG CONVERSION INSTRUCTIONS\n"
        "===========================\n\n"
        "The DWG format is proprietary to Autodesk and cannot be generated\n"
        "directly by open-source tools.\n\n"
        "To convert the included DXF file to DWG:\n\n"
        "Option 1 - AutoCAD:\n"
        "  1. Open mg_zs_ev_vector.dxf in AutoCAD\n"
        "  2. File -> Save As -> select DWG format\n\n"
        "Option 2 - Free online converter:\n"
        "  - Use convertio.co or anyconv.com to convert DXF -> DWG\n\n"
        "Option 3 - ODA File Converter (free):\n"
        "  - Download from opendesign.com/guestfiles/oda_file_converter\n"
        "  - Batch-convert DXF to DWG\n\n"
        "Option 4 - LibreCAD (free):\n"
        "  - Open the DXF file and export as DWG\n\n"
        "The DXF file contains 100% identical geometry and is directly\n"
        "compatible with all CAD software including AutoCAD, SolidWorks,\n"
        "Fusion 360, FreeCAD, and LibreCAD.\n",
        encoding="utf-8"
    )
    print(f"  DWG: See {readme.name} for conversion instructions")


# ---------------------------------------------------------------------------
# MAIN
# ---------------------------------------------------------------------------

def main():
    OUTPUT_DIR.mkdir(exist_ok=True)

    print("Extracting contours from CAD image...")
    contours, w, h = extract_contours(INPUT)

    print(f"\nGenerating vector outputs ({len(contours)} paths)...")

    svg_path = OUTPUT_DIR / "mg_zs_ev_vector.svg"
    eps_path = OUTPUT_DIR / "mg_zs_ev_vector.eps"
    ai_path = OUTPUT_DIR / "mg_zs_ev_vector.ai"
    pdf_path = OUTPUT_DIR / "mg_zs_ev_vector.pdf"
    dxf_path = OUTPUT_DIR / "mg_zs_ev_vector.dxf"

    write_svg(contours, w, h, svg_path)
    write_eps(contours, w, h, eps_path)
    write_ai(contours, w, h, ai_path)
    write_pdf(contours, w, h, pdf_path)
    write_dxf(contours, w, h, dxf_path)
    write_dwg_readme(OUTPUT_DIR)

    print(f"\nAll files saved to: {OUTPUT_DIR}")
    print("\nFormats generated:")
    print("  [x] SVG  - Scalable Vector Graphics")
    print("  [x] EPS  - Encapsulated PostScript")
    print("  [x] AI   - Adobe Illustrator (PS-compatible)")
    print("  [x] PDF  - Portable Document Format")
    print("  [x] DXF  - Drawing Exchange Format")
    print("  [ ] DWG  - See readme for conversion from DXF")


if __name__ == "__main__":
    main()
