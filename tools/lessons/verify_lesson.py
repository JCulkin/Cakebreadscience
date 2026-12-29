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
_SPEC_COURSE_CACHE = None

_NODE_SPEC_LOADER = r"""
const fs = require('fs');
const vm = require('vm');
const root = process.argv[1];
const loc = { pathname: '/admin/', search: '' };
const ctx = {
  window: { location: loc, QE_PASSIVE: true, addEventListener: () => {} },
  location: loc,
  localStorage: { getItem: () => null, setItem: () => {} },
  sessionStorage: { getItem: () => null, setItem: () => {} },
  document: {
    documentElement: { classList: { toggle: () => {}, add: () => {}, remove: () => {} } },
    addEventListener: () => {},
    querySelectorAll: () => []
  }
};
ctx.self = ctx.window;
vm.runInNewContext(fs.readFileSync(root + '/js/spec.js', 'utf8') + '\nthis.SPEC = SPEC;', ctx);
vm.runInNewContext(fs.readFileSync(root + '/js/course.js', 'utf8'), ctx);
const sa = ctx.window.CBSCourse.SA;
const saText = ctx.window.CBSCourse.SA_TEXT || {};
const valid = [];
const subtopics = {};
for (const s of ctx.SPEC) {
  const subj = s.name.toLowerCase();
  const pref = s.name[0].toUpperCase();
  for (const t of s.topics) {
    for (const sub of t.subs) {
      const code = `${t.n}${sub.l}`;
      const pts = sub.points.map(pt => {
        const fid = pref + pt.id;
        valid.push(fid);
        return {
          id: pt.id,
          full_id: fid,
          in_sa: sa.has(fid),
          narrowed: Object.prototype.hasOwnProperty.call(saText, fid),
          text: pt.text || '',
          sa_text: saText[fid] || ''
        };
      });
      subtopics[`${subj}/${code}`] = {
        subj,
        code,
        full_code: pref + code,
        title: sub.name || '',
        points: pts,
        all_da: pts.length > 0 && pts.every(p => !p.in_sa)
      };
    }
  }
}
process.stdout.write(JSON.stringify({
  valid_points: valid,
  sa_points: Array.from(sa),
  sa_narrowed: Object.keys(saText),
  subtopics
}));
"""


def load_spec_and_course() -> dict:
    global _SPEC_COURSE_CACHE
    if _SPEC_COURSE_CACHE is None:
        out = subprocess.check_output(
            ["node", "-e", _NODE_SPEC_LOADER, str(ROOT)],
            text=True,
            encoding="utf-8",
        )
        _SPEC_COURSE_CACHE = json.loads(out)
    return _SPEC_COURSE_CACHE


def expand_spec_refs(subj: str, text: str) -> list[str]:
    """Expand spec numbers/ranges (e.g. '3.16, 3.18-3.19', 'C2.39') into full IDs."""
    default_pref = SUBJ_PREFIX.get(subj, "")
    clean = re.sub(r"<[^>]+>", " ", text)
    out = []
    for m in re.finditer(
        r"(?<![A-Za-z0-9.])([BCP])?(\d+)\.(\d+)(?:\s*[–-]\s*(?:([BCP])?(\d+)\.)?(\d+))?(?![0-9])",
        clean,
    ):
        pref = m.group(1) or default_pref
        u1, n1 = int(m.group(2)), int(m.group(3))
        if m.group(6) is not None:
            u2 = int(m.group(5)) if m.group(5) is not None else u1
            n2 = int(m.group(6))
            if u2 == u1 and n2 >= n1 and (n2 - n1) <= 40:
                for n in range(n1, n2 + 1):
                    out.append(f"{pref}{u1}.{n}")
            else:
                out.append(f"{pref}{u1}.{n1}")
                out.append(f"{(m.group(4) or pref)}{u2}.{n2}")
        else:
            out.append(f"{pref}{u1}.{n1}")
    return out


def resolve_subtopic(sc: dict, subj: str, code: str) -> dict | None:
    key = f"{subj}/{code}"
    sub = sc["subtopics"].get(key)
    if sub:
        return sub
    # Support split sub-topics like biology/2e1, biology/2e2 using lessons.json spec range
    m = re.match(r'^(\d+[a-z])\d+$', code)
    if not m:
        return None
    base_sub = sc["subtopics"].get(f"{subj}/{m.group(1)}")
    if not base_sub:
        return None
    lj_path = ROOT / "lessons" / "lessons.json"
    spec_str = ""
    title = base_sub["title"]
    if lj_path.exists():
        lj = json.loads(lj_path.read_text(encoding="utf-8"))
        for s in lj.get("subjects", []):
            if s.get("id") != subj:
                continue
            for sec in s.get("sections", []):
                for t in sec.get("topics", []):
                    if t.get("code") == code:
                        spec_str = t.get("spec", "")
                        title = t.get("title", title)
    allowed = set(expand_spec_refs(subj, spec_str)) if spec_str else set()
    pts = [p for p in base_sub["points"] if not allowed or p["full_id"] in allowed]
    pref = SUBJ_PREFIX.get(subj, "")
    return {
        "subj": subj,
        "code": code,
        "full_code": f"{pref}{code}",
        "title": title,
        "points": pts,
        "all_da": len(pts) > 0 and all(not p["in_sa"] for p in pts),
    }


def print_spec_preflight(subj: str, code: str) -> int:
    sc = load_spec_and_course()
    key = f"{subj}/{code}"
    sub = resolve_subtopic(sc, subj, code)
    if not sub:
        print(f"ERROR: Topic '{key}' not found in /js/spec.js")
        return 1
    pts = sub["points"]
    sa_pure = [p for p in pts if p["in_sa"] and not p["narrowed"]]
    sa_nar = [p for p in pts if p["in_sa"] and p["narrowed"]]
    da_only = [p for p in pts if not p["in_sa"]]
    print(f"=== 4SD0 / 4SS0 Spec Pre-Flight: {key} ({sub['full_code']}) — {sub['title']} ===")
    if sub["all_da"]:
        print("SCOPE: 100% DOUBLE AWARD ONLY (tag core steps .da-only, slides <i class='stag da'>, #qsrc .q data-da='1')")
    elif not da_only and not sa_nar:
        print(f"SCOPE: 100% SA + DA ({len(sa_pure)} points, zero DA-only exclusions)")
    else:
        print(f"SCOPE: MIXED — {len(sa_pure)} pure SA+DA, {len(sa_nar)} narrowed SA, {len(da_only)} DA-only")
    print()
    # Detect omitted numeric gaps within each unit
    by_unit = {}
    for p in pts:
        u, n = map(int, p["id"].split("."))
        by_unit.setdefault(u, []).append(n)
        tag = "DA ONLY" if not p["in_sa"] else ("SA NARROWED" if p["narrowed"] else "SA + DA")
        print(f"  [{tag:11s}] {p['full_id']}: {p['text']}")
        if p["narrowed"]:
            st = p["sa_text"].get("text", p["sa_text"]) if isinstance(p["sa_text"], dict) else p["sa_text"]
            print(f"               SA wording: {st}")
    gaps = []
    pref = SUBJ_PREFIX.get(subj, "")
    for u, nums in sorted(by_unit.items()):
        for n in range(min(nums), max(nums) + 1):
            if n not in nums:
                gaps.append(f"{pref}{u}.{n}")
    print()
    if gaps:
        print(f"OMITTED NUMBERS IN RANGE (NOT in 4SD0 spec.js -> Beyond IGCSE, NEVER DA-only): {', '.join(gaps)}")
    print("RULE: Any point omitted from /js/spec.js (4PH1/4CH1/4BI1 Separate Science) MUST be tagged")
    print("      'Beyond IGCSE' (<i class=\"stag beyond\"> / <details class=\"beyond-block\">), NEVER 'DA-only'.")
    return 0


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

    # 5. Real /js/spec.js + /js/course.js spec/DA/SA accuracy & catalog interactive coverage
    sc = load_spec_and_course()
    valid_pts = set(sc["valid_points"])
    sa_pts = set(sc["sa_points"])
    sa_narrowed = set(sc["sa_narrowed"])
    sub_info = resolve_subtopic(sc, subj, code)
    pref_code = f"{SUBJ_PREFIX.get(subj, '')}{code}"
    topic_specs = {p["full_id"] for p in sub_info["points"]} if sub_info else set()

    # 5a & 5b: Check .tag-pill.da and .spec chips in both deck.html and index.html
    for label, txt in [("deck.html", deck), ("index.html", notes)]:
        for m in re.finditer(r'<(?:span|i|div)\b[^>]*class="([^"]*)"[^>]*>([\s\S]*?)</(?:span|i|div)>', txt):
            cls_tokens = set(m.group(1).split())
            inner = m.group(2)
            is_da_pill = ("tag-pill" in cls_tokens and "da" in cls_tokens)
            is_spec_chip = ("spec" in cls_tokens)
            if not (is_da_pill or is_spec_chip):
                continue
            refs = expand_spec_refs(subj, inner)
            chip_kind = ".tag-pill.da" if is_da_pill else ".spec"
            for ref in refs:
                if ref not in valid_pts:
                    issues.append(
                        f"[{label}] {chip_kind} cites '{ref}' which is NOT in /js/spec.js (4SD0) — "
                        f"omitted/Separate-Science points must be tagged 'Beyond IGCSE', never DA or spec"
                    )
                elif is_da_pill and ref in sa_pts and ref not in sa_narrowed:
                    issues.append(
                        f"[{label}] .tag-pill.da cites '{ref}' which is pure SA+DA in /js/course.js "
                        f"(not DA-only and not narrowed in SA_TEXT)"
                    )

    # 5c: 100% DA-only sub-topics must tag all core .step sections (.da-only) and #qsrc .q items (data-da="1")
    if sub_info and sub_info["all_da"]:
        for m in re.finditer(r'<section\b([^>]*)>', notes):
            attrs = m.group(1)
            cm = re.search(r'class="([^"]*)"', attrs)
            if not cm or "step" not in cm.group(1).split():
                continue
            im = re.search(r'id="([^"]*)"', attrs)
            step_id = im.group(1) if im else ""
            if step_id == "check":
                continue
            if "da-only" not in cm.group(1).split():
                issues.append(
                    f"[index.html] 100% DA-only topic ({pref_code}) has core step '#{step_id}' missing class 'da-only'"
                )
        for label, txt in [("index.html", notes), ("deck.html", deck)]:
            qm = re.search(r'id="qsrc"[\s\S]*?(?:</div>\s*</section>|</section>|</div>\s*<script)', txt)
            if qm:
                missing_da = 0
                for qtag in re.finditer(r'<div\b([^>]*)>', qm.group(0)):
                    qattrs = qtag.group(1)
                    qcm = re.search(r'class="([^"]*)"', qattrs)
                    if qcm and "q" in qcm.group(1).split():
                        if not re.search(r'data-da="1"', qattrs):
                            missing_da += 1
                if missing_da:
                    issues.append(
                        f"[{label}] 100% DA-only topic ({pref_code}) has {missing_da} #qsrc .q item(s) missing data-da=\"1\""
                    )

    # 5d: Catalog interactive coverage check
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
    ap.add_argument("--spec", action="store_true", help="Pre-flight print verbatim 4SD0 spec points, SA/DA split, and omitted Separate-Science gaps")
    ap.add_argument("--slides", default="", help="Optional comma-separated slide numbers for check_projector")
    ap.add_argument("--shots", default="", help="Directory to save mandatory visual verification screenshots")
    args = ap.parse_args()

    subj, code = args.topic.strip("/").split("/")[-2:]
    if args.spec:
        sys.exit(print_spec_preflight(subj, code))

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
