"""
Batch formatter for Zenith Assure Care Group CI Registration Documents.
- Sets all text to Times New Roman, 12pt
- Aligns body paragraphs (justified)
- Fixes heading alignment (centered for titles, left for sub-headings)
- Formats Excel sheets: Times New Roman 12pt, auto-fit columns, text wrap, uniform sizing
"""

import os
import sys
from pathlib import Path

from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

import openpyxl
from openpyxl.styles import Font, Alignment
from openpyxl.utils import get_column_letter

CI_ROOT = Path(
    r"C:\Users\akinn\Zenith Assure Care Group\Zenith Assure CI Registration Document")

FONT_NAME = "Times New Roman"
FONT_SIZE = Pt(12)
HEADING_FONT_SIZE = {
    0: Pt(18),  # Title
    1: Pt(16),  # Heading 1
    2: Pt(14),  # Heading 2
    3: Pt(13),  # Heading 3
}


def format_docx(filepath: Path):
    """Format a single .docx file."""
    try:
        doc = Document(str(filepath))
    except Exception as e:
        print(f"  SKIP (cannot open): {filepath.name} - {e}")
        return False

    # Format all paragraphs
    for para in doc.paragraphs:
        style_name = (para.style.name or "").lower()

        # Determine alignment
        if "title" in style_name:
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        elif "heading" in style_name:
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
        else:
            # Body text: justified
            if para.text.strip():
                para.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

        # Format each run
        for run in para.runs:
            run.font.name = FONT_NAME
            run.font.size = FONT_SIZE
            # Set East Asian font as well
            r = run._element
            rPr = r.get_or_add_rPr()
            rFonts = rPr.find(qn('w:rFonts'))
            if rFonts is None:
                rFonts = r.makeelement(qn('w:rFonts'), {})
                rPr.insert(0, rFonts)
            rFonts.set(qn('w:ascii'), FONT_NAME)
            rFonts.set(qn('w:hAnsi'), FONT_NAME)
            rFonts.set(qn('w:cs'), FONT_NAME)

            # Adjust heading sizes
            for level, size in HEADING_FONT_SIZE.items():
                heading_name = "title" if level == 0 else f"heading {level}"
                if heading_name in style_name:
                    run.font.size = size
                    break

    # Format tables
    for table in doc.tables:
        for row in table.rows:
            try:
                cells = row.cells
            except (ValueError, Exception):
                continue
            for cell in cells:
                for para in cell.paragraphs:
                    para.alignment = WD_ALIGN_PARAGRAPH.LEFT
                    for run in para.runs:
                        run.font.name = FONT_NAME
                        run.font.size = FONT_SIZE
                        r = run._element
                        rPr = r.get_or_add_rPr()
                        rFonts = rPr.find(qn('w:rFonts'))
                        if rFonts is None:
                            rFonts = r.makeelement(qn('w:rFonts'), {})
                            rPr.insert(0, rFonts)
                        rFonts.set(qn('w:ascii'), FONT_NAME)
                        rFonts.set(qn('w:hAnsi'), FONT_NAME)
                        rFonts.set(qn('w:cs'), FONT_NAME)

    # Update default styles
    style = doc.styles['Normal']
    style.font.name = FONT_NAME
    style.font.size = FONT_SIZE
    rPr = style.element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = style.element.makeelement(qn('w:rFonts'), {})
        rPr.insert(0, rFonts)
    rFonts.set(qn('w:ascii'), FONT_NAME)
    rFonts.set(qn('w:hAnsi'), FONT_NAME)
    rFonts.set(qn('w:cs'), FONT_NAME)

    try:
        doc.save(str(filepath))
        return True
    except Exception as e:
        print(f"  SAVE ERROR: {filepath.name} - {e}")
        return False


def format_xlsx(filepath: Path):
    """Format a single .xlsx file."""
    try:
        wb = openpyxl.load_workbook(str(filepath))
    except Exception as e:
        print(f"  SKIP (cannot open): {filepath.name} - {e}")
        return False

    font = Font(name=FONT_NAME, size=12)
    wrap_align = Alignment(
        horizontal='left', vertical='center', wrap_text=True)
    header_align = Alignment(
        horizontal='center', vertical='center', wrap_text=True)

    for ws in wb.worksheets:
        # Track max column widths
        col_widths = {}

        for row_idx, row in enumerate(ws.iter_rows(), start=1):
            for cell in row:
                cell.font = font

                # First row = header: centered, bold
                if row_idx == 1:
                    cell.font = Font(name=FONT_NAME, size=12, bold=True)
                    cell.alignment = header_align
                else:
                    cell.alignment = wrap_align

                # Track column width
                col_letter = get_column_letter(cell.column)
                val = str(cell.value) if cell.value is not None else ""
                max_line = max((len(line)
                               for line in val.split('\n')), default=0)
                current_max = col_widths.get(col_letter, 10)
                col_widths[col_letter] = max(
                    current_max, min(max_line + 4, 50))

        # Apply column widths
        for col_letter, width in col_widths.items():
            ws.column_dimensions[col_letter].width = width

        # Set uniform row heights (auto)
        for row_idx in range(1, ws.max_row + 1):
            ws.row_dimensions[row_idx].height = None  # auto-fit

    try:
        wb.save(str(filepath))
        return True
    except Exception as e:
        print(f"  SAVE ERROR: {filepath.name} - {e}")
        return False


def main():
    if not CI_ROOT.exists():
        print(f"ERROR: CI document folder not found: {CI_ROOT}")
        sys.exit(1)

    # Collect all .docx and .xlsx files
    docx_files = sorted(CI_ROOT.rglob("*.docx"))
    doc_files = sorted(CI_ROOT.rglob("*.doc"))
    xlsx_files = sorted(CI_ROOT.rglob("*.xlsx"))

    print(f"=" * 70)
    print(f"ZENITH ASSURE CI DOCUMENT FORMATTER")
    print(f"=" * 70)
    print(f"Root: {CI_ROOT}")
    print(
        f"Found: {len(docx_files)} .docx | {len(doc_files)} .doc | {len(xlsx_files)} .xlsx")
    print(f"Font: {FONT_NAME}, Size: 12pt")
    print(f"=" * 70)

    if doc_files:
        print(
            f"\nNOTE: {len(doc_files)} .doc files found (old format) - these cannot be")
        print(f"  edited programmatically. Please open and re-save as .docx first:")
        for f in doc_files:
            print(f"  - {f.relative_to(CI_ROOT)}")

    # Process .docx files
    success_docx = 0
    fail_docx = 0
    print(f"\n--- Processing .docx files ---")
    for i, fp in enumerate(docx_files, 1):
        rel = fp.relative_to(CI_ROOT)
        print(f"[{i}/{len(docx_files)}] {rel}")
        if format_docx(fp):
            success_docx += 1
        else:
            fail_docx += 1

    # Process .xlsx files
    success_xlsx = 0
    fail_xlsx = 0
    print(f"\n--- Processing .xlsx files ---")
    for i, fp in enumerate(xlsx_files, 1):
        rel = fp.relative_to(CI_ROOT)
        print(f"[{i}/{len(xlsx_files)}] {rel}")
        if format_xlsx(fp):
            success_xlsx += 1
        else:
            fail_xlsx += 1

    # Summary
    print(f"\n{'=' * 70}")
    print(f"COMPLETE")
    print(f"{'=' * 70}")
    print(f"DOCX: {success_docx} formatted, {fail_docx} failed")
    print(f"XLSX: {success_xlsx} formatted, {fail_xlsx} failed")
    print(f"{'=' * 70}")


if __name__ == "__main__":
    main()
