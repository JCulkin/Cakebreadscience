#!/usr/bin/env python3
"""Render source .pptx slides to staging-only WebP screenshots for Round 1 review,
or advance a lesson from Round 1 (vs PPTX) to Round 2 (normal HTML-vs-HTML diff).

Usage:
  # Round 1: render PPTX screenshots -> lessons/diff/pptx/<subj>-<code>/
  python tools/lessons/render_pptx.py chemistry/1c "G:\\My Drive\\2. Science\\Chemistry\\1 - Principles of chemistry\\Chemistry 1c - Atomic structure.pptx"
  python tools/lessons/render_pptx.py physics/6d "G:\\My Drive\\...\\6 - Magnetism & Electromagnetism (slides).pptx" --slides 25-48

  # Round 2: switch lesson to normal HTML Before vs After comparison
  python tools/lessons/render_pptx.py --round2 chemistry/1c
"""
import argparse
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
LESSONS_DIR = ROOT / "lessons"
LESSONS_JSON = LESSONS_DIR / "lessons.json"
DIFF_DIR = LESSONS_DIR / "diff"
PPTX_OUT_BASE = DIFF_DIR / "pptx"
CKPT_DIR = DIFF_DIR / "checkpoints"


def parse_topic(topic: str) -> tuple[str, str]:
    parts = topic.strip().strip("/").split("/")
    if len(parts) != 2:
        sys.exit(f"Invalid topic '{topic}' — expected <subject>/<code>, e.g. chemistry/1c")
    return parts[0].lower(), parts[1].lower()


def update_lessons_json_round(sid: str, code: str, round_num: int | None) -> bool:
    data = json.loads(LESSONS_JSON.read_text(encoding="utf-8"))
    found = False
    for s in data.get("subjects", []):
        if s.get("id") != sid:
            continue
        for sec in s.get("sections", []):
            for t in sec.get("topics", []):
                if t.get("code", "").lower() == code:
                    if round_num is None:
                        t.pop("reviewRound", None)
                    else:
                        t["reviewRound"] = round_num
                    found = True
    if found:
        LESSONS_JSON.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return found


def parse_slide_range(spec: str | None, total: int) -> list[int]:
    if not spec:
        return list(range(1, total + 1))
    nums = set()
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-", 1)
            lo = max(1, int(a.strip()))
            hi = min(total, int(b.strip()))
            nums.update(range(lo, hi + 1))
        else:
            n = int(part)
            if 1 <= n <= total:
                nums.add(n)
    return sorted(nums)


def extract_pptx_text(pptx_path: pathlib.Path) -> list[dict]:
    """Read slide titles and plain text directly from .pptx zip XML in presentation.xml order."""
    slides = []
    ns = {
        "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
        "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
        "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    }
    with zipfile.ZipFile(pptx_path, "r") as zf:
        slide_names = []
        if "ppt/presentation.xml" in zf.namelist() and "ppt/_rels/presentation.xml.rels" in zf.namelist():
            rels_root = ET.fromstring(zf.read("ppt/_rels/presentation.xml.rels"))
            rid_to_target = {}
            for rel in rels_root:
                rid = rel.attrib.get("Id", "")
                tgt = rel.attrib.get("Target", "").lstrip("/")
                if not tgt.startswith("ppt/"):
                    tgt = "ppt/" + tgt
                rid_to_target[rid] = tgt
            pres_root = ET.fromstring(zf.read("ppt/presentation.xml"))
            for sld_id in pres_root.findall(".//p:sldIdLst/p:sldId", ns):
                rid = sld_id.attrib.get(f"{{{ns['r']}}}id", "")
                tgt = rid_to_target.get(rid, "")
                if tgt and tgt in zf.namelist():
                    slide_names.append(tgt)
        if not slide_names:
            slide_names = [
                n for n in zf.namelist()
                if re.match(r"^ppt/slides/slide(\d+)\.xml$", n)
            ]
            slide_names.sort(key=lambda n: int(re.search(r"slide(\d+)\.xml$", n).group(1)))
        for idx, name in enumerate(slide_names, start=1):
            root = ET.fromstring(zf.read(name))
            title = ""
            all_lines = []
            for sp in root.findall(".//p:sp", ns):
                ph = sp.find(".//p:nvSpPr/p:nvPr/p:ph", ns)
                is_title = ph is not None and ph.attrib.get("type", "") in ("title", "ctrTitle")
                texts = [t.text for t in sp.findall(".//a:t", ns) if t.text]
                joined = re.sub(r"\s+", " ", " ".join(texts)).strip()
                if not joined:
                    continue
                if is_title and not title:
                    title = joined
                all_lines.append(joined)
            if not title and all_lines:
                title = all_lines[0][:90]
            plain = re.sub(r"\s+", " ", " ".join(all_lines)).strip()
            slides.append({
                "origNum": idx,
                "title": title or f"PPTX Slide {idx}",
                "text": plain[:600],
            })
    return slides


def export_pptx_via_powerpoint(pptx_path: pathlib.Path, out_png_dir: pathlib.Path, slide_nums: list[int], width: int = 1280, height: int = 720) -> int:
    """Export requested slide numbers as crisp PNGs using native Microsoft PowerPoint COM."""
    local_pptx = out_png_dir / "_source.pptx"
    shutil.copy2(pptx_path, local_pptx)
    nums_csv = ",".join(str(n) for n in slide_nums)
    ps_script = f"""
$ErrorActionPreference = 'Stop'
$src = '{str(local_pptx).replace("'", "''")}'
$dst = '{str(out_png_dir).replace("'", "''")}'
$nums = @({nums_csv})
$wasRunning = @(Get-Process -Name POWERPNT -ErrorAction SilentlyContinue).Count -gt 0
$ppt = New-Object -ComObject PowerPoint.Application
$pres = $null
try {{
  # Open(FileName, ReadOnly, Untitled, WithWindow)
  $pres = $ppt.Presentations.Open($src, -1, 0, 0)
  $total = $pres.Slides.Count
  $exported = 0
  foreach ($n in $nums) {{
    if ($n -ge 1 -and $n -le $total) {{
      $outFile = Join-Path $dst ("slide-{{0:D3}}.png" -f $n)
      $pres.Slides.Item($n).Export($outFile, 'PNG', {width}, {height})
      $exported++
    }}
  }}
  Write-Output "EXPORTED:$exported/$total"
}} finally {{
  if ($pres) {{ $pres.Close() }}
  if (-not $wasRunning) {{ $ppt.Quit() }}
  [System.GC]::Collect()
  [System.GC]::WaitForPendingFinalizers()
}}
"""
    res = subprocess.run(
        ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps_script],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if res.returncode != 0:
        sys.exit(f"PowerPoint export failed:\n{res.stdout}\n{res.stderr}")
    m = re.search(r"EXPORTED:(\d+)/(\d+)", res.stdout)
    if not m:
        sys.exit(f"Unexpected PowerPoint output:\n{res.stdout}\n{res.stderr}")
    return int(m.group(1))


def get_latest_frozen_version(sid: str, code: str) -> str | None:
    data = json.loads(LESSONS_JSON.read_text(encoding="utf-8"))
    for s in data.get("subjects", []):
        if s.get("id") != sid:
            continue
        for sec in s.get("sections", []):
            for t in sec.get("topics", []):
                if t.get("code", "").lower() == code:
                    vers = sorted(t.get("versions") or [])
                    return vers[-1] if vers else None
    return None


def advance_to_round2(sid: str, code: str, run_diff: bool, from_ref: str | None = None) -> int:
    draft_deck = LESSONS_DIR / sid / code / "draft" / "deck.html"
    if not draft_deck.exists():
        draft_deck = LESSONS_DIR / sid / code / "draft" / "index.html"
    if not draft_deck.exists():
        sys.exit(f"Draft deck not found for {sid}/{code}")

    rel_deck = draft_deck.relative_to(ROOT).as_posix()
    html_txt = None
    src_desc = "working tree"

    # Guard against accidentally snapshotting already-edited Round 2 changes
    if not from_ref:
        st = subprocess.run(["git", "status", "--porcelain", "--", rel_deck], cwd=ROOT, capture_output=True, text=True)
        if st.returncode == 0 and st.stdout.strip():
            from_ref = "HEAD"
            print(f"  [SAFEGUARD] {rel_deck} has uncommitted edits — snapshotting pre-edit HEAD instead of dirty working tree.")

    if from_ref:
        gs = subprocess.run(["git", "show", f"{from_ref}:{rel_deck}"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if gs.returncode != 0 or not gs.stdout.strip():
            sys.exit(f"Could not read {from_ref}:{rel_deck} from git:\n{gs.stderr}")
        html_txt = gs.stdout
        src_desc = f"git {from_ref}"
    else:
        html_txt = draft_deck.read_text(encoding="utf-8", errors="replace")

    CKPT_DIR.mkdir(parents=True, exist_ok=True)
    ckpt_path = CKPT_DIR / f"{sid}-{code}.snap"
    latest_v = get_latest_frozen_version(sid, code)
    header = "<!-- checkpoint-round: 2 -->\n"
    if latest_v:
        header += f"<!-- checkpoint-after: v{latest_v} -->\n"
    ckpt_path.write_text(header + html_txt, encoding="utf-8")

    if not update_lessons_json_round(sid, code, 2):
        print(f"  [WARN] {sid}/{code} not found in lessons/lessons.json")
    print(f"Switched {sid}/{code} -> Round 2 (normal HTML diff; Round 1 draft from {src_desc} saved to {ckpt_path.relative_to(ROOT)})")

    if run_diff:
        subprocess.run([sys.executable, str(ROOT / "tools" / "lessons" / "build_diff.py")], check=True)
    return 0


def render_round1(sid: str, code: str, pptx_path: pathlib.Path, slide_spec: str | None, width: int, height: int, quality: int, run_diff: bool) -> int:
    if not pptx_path.exists():
        sys.exit(f"PPTX not found: {pptx_path}")

    meta_all = extract_pptx_text(pptx_path)
    total_pptx = len(meta_all)
    if total_pptx == 0:
        sys.exit(f"No slides found inside {pptx_path}")

    chosen_nums = parse_slide_range(slide_spec, total_pptx)
    if not chosen_nums:
        sys.exit(f"Slide range '{slide_spec}' matched 0 of {total_pptx} slides")

    out_dir = PPTX_OUT_BASE / f"{sid}-{code}"
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="cbs_pptx_") as tmp:
        tmp_path = pathlib.Path(tmp)
        print(f"Exporting {len(chosen_nums)}/{total_pptx} slides from {pptx_path.name} via PowerPoint...")
        export_pptx_via_powerpoint(pptx_path, tmp_path, chosen_nums, width=width, height=height)

        slides_manifest = []
        total_bytes = 0
        for seq_idx, orig_num in enumerate(chosen_nums, start=1):
            src_png = tmp_path / f"slide-{orig_num:03d}.png"
            if not src_png.exists():
                sys.exit(f"Missing exported PNG: {src_png}")
            dst_name = f"slide-{seq_idx:02d}.webp"
            dst_webp = out_dir / dst_name
            with Image.open(src_png) as im:
                im.convert("RGB").save(dst_webp, "WEBP", quality=quality, method=4)
            total_bytes += dst_webp.stat().st_size
            m = meta_all[orig_num - 1]
            slides_manifest.append({
                "num": seq_idx,
                "origNum": orig_num,
                "img": f"/lessons/diff/pptx/{sid}-{code}/{dst_name}",
                "title": m["title"],
                "text": m["text"],
            })

    manifest = {
        "topic": f"{sid}/{code}",
        "source": pptx_path.name,
        "total": len(slides_manifest),
        "origTotal": total_pptx,
        "slideRange": slide_spec or f"1-{total_pptx}",
        "slides": slides_manifest,
    }
    (out_dir / "manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    update_lessons_json_round(sid, code, 1)
    print(f"Wrote {len(slides_manifest)} WebP slides ({total_bytes / 1024:.0f} KB total) -> {out_dir.relative_to(ROOT)}")

    if run_diff:
        subprocess.run([sys.executable, str(ROOT / "tools" / "lessons" / "build_diff.py")], check=True)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Render PPTX screenshots for Round 1 lesson review, or switch to Round 2.")
    ap.add_argument("topic", help="Topic id, e.g. chemistry/1c")
    ap.add_argument("pptx", nargs="?", help="Path to source .pptx file (required for Round 1)")
    ap.add_argument("--round2", action="store_true", help="Advance lesson from Round 1 (vs PPTX) to Round 2 (normal HTML diff)")
    ap.add_argument("--from-ref", default=None, help="Optional git ref (e.g. HEAD or commit SHA) to snapshot as the Round 1 baseline when using --round2")
    ap.add_argument("--slides", default=None, help="Optional 1-based PPTX slide range, e.g. '25-48' or '1-10,15-20'")
    ap.add_argument("--width", type=int, default=1280, help="Export width in px (default 1280)")
    ap.add_argument("--height", type=int, default=720, help="Export height in px (default 720)")
    ap.add_argument("--quality", type=int, default=82, help="WebP quality 1-100 (default 82)")
    ap.add_argument("--no-diff", action="store_true", help="Skip running build_diff.py afterwards")
    args = ap.parse_args()

    sid, code = parse_topic(args.topic)
    if args.round2:
        return advance_to_round2(sid, code, run_diff=not args.no_diff, from_ref=args.from_ref)
    if not args.pptx:
        sys.exit("Please provide the path to the source .pptx file (or use --round2).")
    return render_round1(sid, code, pathlib.Path(args.pptx), args.slides, args.width, args.height, args.quality, run_diff=not args.no_diff)


if __name__ == "__main__":
    sys.exit(main())
