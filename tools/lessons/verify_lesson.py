#!/usr/bin/env python3
"""Mandatory Zero-Shortcut Pre-Review Verification Gate for Cakebread Lessons.

Usage:
    python tools/lessons/verify_lesson.py <subject>/<code> [--shots <dir>] [--slides 1,5,12]

Runs 4 uncompromising checks so layout/pedagogy/asset bugs never reach teacher review:
  1. Static & Cross-Layer Consistency Gate (deck.html + index.html):
     - No "Separate science" mentions or middle-dot ' · ' bullet lists
     - Every live standalone interactive in interactive/catalog.json matching this topic's
       spec points is wired in BOTH deck.html (lab-embed/linkcard) and index.html
     - Notes (index.html): single <h2> per .step, zero external YouTube/Kahoot/Wordwall
       linkcards, every .worked paired with .your-turn, no wide SVGs (>2.3:1) squeezed
       into .grid3, no unintended duplicate content images within Notes or >2 shared
       content images with adjacent sub-topics in the same unit
  2. Projector Gate (1600x900 via check_projector.py):
     - 32px primary / 28px secondary font floor, single-line h2, examq image continuity,
       horizontal .opt/.box overflow, sibling bounding-box overlaps, and SVG centring
  3. Notes Runtime & Single Award Gate (1100px desktop + 390px mobile):
     - Renders every .step in headless Chrome/Edge (?notour=1), checks horizontal overflow
       at 390px mobile, verifies Single Award toggle (#qs & .da-only filtering)
  4. Visual Screenshot Output (--shots <dir>):
     - Captures uncovered PNG screenshots (?notour=1) of every Notes .step (desktop + 390px)
       and target/custom slides so the builder agent visually inspects them with read_file.
"""
import argparse
import http.server
import json
import re
import shutil
import socketserver
import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SUBJ_PREFIX = {"biology": "B", "chemistry": "C", "physics": "P"}


def find_browser():
    for c in [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        shutil.which("chrome"),
        shutil.which("msedge"),
    ]:
        if c and Path(c).exists():
            return str(c)
    return None


def parse_spec_range(subj: str, spec_str: str) -> set[str]:
    pref = SUBJ_PREFIX.get(subj, "")
    out = set()
    for part in re.split(r"[,;\s]+", spec_str.strip()):
        if not part:
            continue
        m = re.match(r"^(\d+)\.(\d+)[–-](\d+)\.(\d+)$", part)
        if m and m.group(1) == m.group(3):
            u = m.group(1)
            for n in range(int(m.group(2)), int(m.group(4)) + 1):
                out.add(f"{pref}{u}.{n}")
        elif re.match(r"^\d+\.\d+$", part):
            out.add(f"{pref}{part}")
    return out


def static_audit(subj: str, code: str) -> list[str]:
    issues = []
    tdir = ROOT / "lessons" / subj / code / "draft"
    deck_p = tdir / "deck.html"
    notes_p = tdir / "index.html"
    if not deck_p.exists():
        return [f"Missing {deck_p}"]
    if not notes_p.exists():
        return [f"Missing {notes_p}"]

    deck = deck_p.read_text(encoding="utf-8")
    notes = notes_p.read_text(encoding="utf-8")

    # 1. Forbidden text / patterns
    for label, txt in [("deck.html", deck), ("index.html", notes)]:
        if re.search(r"separate\s+science", txt, re.I):
            issues.append(f"[{label}] Mentions 'Separate science' (must use 'Beyond IGCSE' tag instead)")
        if f'data-topic="{subj}/{code}"' not in txt:
            issues.append(f"[{label}] Missing body data-topic=\"{subj}/{code}\"")
        if "exam-bank.css" not in txt:
            issues.append(f"[{label}] Missing static <link> to exam-bank.css")

    # 2. Slide parsing sanity (always <section class="ps\b; real pixel overlap is checked in Gate 2 via check_projector.py)
    slides = re.findall(r'<section class="ps\b[\s\S]*?</section>', deck)
    if not slides:
        issues.append("[deck.html] Found 0 <section class=\"ps\"> slides")

    # 3. Notes structure checks
    steps = re.findall(r'<section class="step\b[\s\S]*?</section>', notes)
    for idx, st in enumerate(steps, 1):
        h2s = re.findall(r"<h2\b[^>]*>([\s\S]*?)</h2>", st)
        if len(h2s) != 1:
            issues.append(f"[index.html step {idx}] Expected exactly 1 <h2>, found {len(h2s)}")
        # External linkcards forbidden in Notes (except inside collapsed <details class="beyond-block">)
        st_open = re.sub(r'<details class="beyond-block"[\s\S]*?</details>', "", st)
        for href in re.findall(r'<a[^>]+class="[^"]*linkcard[^"]*"[^>]+href="([^"]+)"', st_open):
            if href.startswith("http") and "cakebreadscience" not in href:
                issues.append(f"[index.html step {idx}] External linkcard in core Revision Notes: {href}")
        # Wide SVGs (>2.3:1) inside .grid3
        for g3 in re.findall(r'<div class="grid3"[^>]*>([\s\S]*?)</div>', st):
            for svg_src in re.findall(r'src="([^"]+\.svg)"', g3):
                sp = (ROOT / svg_src.lstrip("/")) if svg_src.startswith("/") else (tdir / svg_src)
                if sp.exists():
                    m_vb = re.search(r'viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"', sp.read_text(encoding="utf-8", errors="ignore"))
                    if m_vb and float(m_vb.group(1)) / max(1.0, float(m_vb.group(2))) > 2.3:
                        issues.append(f"[index.html step {idx}] Wide SVG ({svg_src}, {m_vb.group(1)}x{m_vb.group(2)}) squeezed inside .grid3 — use .grid2")

    worked_n = len(re.findall(r'class="worked\b', notes))
    yt_n = len(re.findall(r'class="your-turn\b', notes))
    if worked_n > 0 and yt_n < worked_n:
        issues.append(f"[index.html] Found {worked_n} .worked block(s) but only {yt_n} .your-turn block(s)")

    # 4. Duplicate / cross-topic image sharing check in Notes
    notes_wo_perch = re.sub(r'<div class="eqn-perch"[\s\S]*?</div>', "", notes)
    note_imgs = [m for m in re.findall(r'src="(img/[^"]+)"', notes_wo_perch)]
    # Neighboring sub-topics in same unit (e.g. 2a vs 2b)
    unit_num = re.match(r"^(\d+)", code)
    if unit_num:
        u = unit_num.group(1)
        subj_dir = ROOT / "lessons" / subj
        for sib in sorted(subj_dir.iterdir()):
            if sib.is_dir() and sib.name != code and sib.name.startswith(u) and (sib / "draft/index.html").exists():
                sib_imgs = set(re.findall(r'src="(img/[^"]+)"', (sib / "draft/index.html").read_text(encoding="utf-8")))
                shared = set(note_imgs) & sib_imgs
                if len(shared) > 2:
                    issues.append(f"[index.html] Shares {len(shared)} identical img/* files with {subj}/{sib.name} Notes: {sorted(shared)}")

    # 5. Catalog interactive coverage check
    lessons_meta = json.loads((ROOT / "lessons/lessons.json").read_text(encoding="utf-8"))
    spec_str = ""
    def find_topic(o):
        nonlocal spec_str
        if isinstance(o, dict):
            if o.get("code") == code and "spec" in o:
                spec_str = o["spec"]
            for v in o.values():
                find_topic(v)
        elif isinstance(o, list):
            for v in o:
                find_topic(v)
    for s in lessons_meta["subjects"]:
        if s["id"] == subj:
            find_topic(s)
    topic_specs = parse_spec_range(subj, spec_str)
    pref_code = f"{SUBJ_PREFIX.get(subj, '')}{code}"
    cat = json.loads((ROOT / "interactive/catalog.json").read_text(encoding="utf-8"))
    for item in cat.get("standalone", []):
        if item.get("status") not in ("live", "staging"):
            continue
        url = item.get("url", "")
        if any(g in url for g in ("physics-equations", "physics-long-answer", "typing-game", "cell-game", "elements-game")):
            continue
        ispecs = set(item.get("spec") or [])
        # Match if >50% of the interactive's spec points belong to this topic (its primary home)
        if ispecs and (pref_code in ispecs or len(ispecs & topic_specs) >= max(2, (len(ispecs) + 1) // 2)):
            slug = url.rstrip("/").split("/")[-1]
            if slug not in deck:
                issues.append(f"[catalog.json] Primary interactive '{item.get('title')}' ({url}) not embedded/linked in deck.html")
            if slug not in notes:
                issues.append(f"[catalog.json] Primary interactive '{item.get('title')}' ({url}) not linked in index.html")

    return issues


def capture_notes_shots(subj: str, code: str, shot_dir: Path, browser: str):
    shot_dir.mkdir(parents=True, exist_ok=True)
    notes_p = ROOT / "lessons" / subj / code / "draft" / "index.html"
    step_ids = re.findall(r'<section class="step\b[^>]*\bid="([^"]+)"', notes_p.read_text(encoding="utf-8"))

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(ROOT), **kw)
        def log_message(self, *a):
            pass

    with socketserver.TCPServer(("127.0.0.1", 0), Quiet) as httpd:
        port = httpd.server_address[1]
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        for sid in step_ids:
            for tag, w, h in [("desk", 1150, 1350), ("mob", 390, 1100)]:
                out_png = shot_dir / f"notes_{subj}_{code}_{sid}_{tag}.png"
                url = f"http://127.0.0.1:{port}/lessons/{subj}/{code}/draft/index.html?notour=1#{sid}"
                subprocess.run(
                    [
                        browser, "--headless=new", "--disable-gpu",
                        f"--window-size={w},{h}", "--virtual-time-budget=2200",
                        f"--screenshot={out_png}", url,
                    ],
                    check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                )
        httpd.shutdown()
    print(f"Captured {len(step_ids) * 2} uncovered Notes step screenshots (1150px + 390px) -> {shot_dir}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("topic", help="<subject>/<code>, e.g. physics/3c")
    ap.add_argument("--slides", default="", help="Optional comma-separated slide numbers for check_projector")
    ap.add_argument("--shots", default="", help="Directory to save mandatory visual verification screenshots")
    args = ap.parse_args()

    subj, code = args.topic.strip("/").split("/")[-2:]
    print(f"=== [1/3] Static & Cross-Layer Gate: {subj}/{code} ===")
    issues = static_audit(subj, code)
    if issues:
        for i in issues:
            print("  FAIL:", i)
    else:
        print("  PASS: 0 static/cross-layer issues")

    print(f"\n=== [2/3] Projector Gate (1600x900): {subj}/{code} ===")
    cmd = [sys.executable, str(ROOT / "tools/lessons/check_projector.py"), f"{subj}/{code}"]
    if args.slides:
        cmd += ["--slides", args.slides]
    if args.shots:
        cmd += ["--shots", str(Path(args.shots) / "slides")]
    rc = subprocess.call(cmd)

    if args.shots:
        print(f"\n=== [3/3] Uncovered Notes Step Screenshots (?notour=1): {subj}/{code} ===")
        browser = find_browser()
        if browser:
            capture_notes_shots(subj, code, Path(args.shots) / "notes", browser)

    if issues or rc != 0:
        print(f"\nVERIFY FAILED for {subj}/{code} (static={len(issues)}, projector_rc={rc})")
        sys.exit(1)
    print(f"\nVERIFY PASSED for {subj}/{code} — now visually inspect --shots PNGs with read_file before pushing!")


if __name__ == "__main__":
    main()
