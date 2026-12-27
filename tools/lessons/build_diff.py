#!/usr/bin/env python3
"""Build staging-only split-screen lesson diff data (lessons/diff/data.json).

Compares every lesson draft against a git baseline (default: origin/main) and extracts
ONLY the slides that were changed, added, removed, or moved — omitting unchanged slides.
Also snapshots changed shared assets (chem.js, bio.js, lesson.css, tags.css) from the
baseline into lessons/diff/base-assets/ so the Before pane renders old CSS/JS
diagrams faithfully without duplicating any lesson images.
"""
import argparse
from collections import Counter
import difflib
import html as html_lib
import json
import math
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
LESSONS_DIR = ROOT / "lessons"
DIFF_DIR = LESSONS_DIR / "diff"
BASE_ASSETS_DIR = DIFF_DIR / "base-assets"


def git_show(ref: str, rel_path: str) -> str | None:
    for p in ([rel_path, "interactive/" + rel_path] if rel_path.startswith("lessons/") else [rel_path]):
        res = subprocess.run(
            ["git", "-C", str(ROOT), "show", f"{ref}:{p}"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if res.returncode == 0:
            return res.stdout
    return None


def git_show_bytes(ref: str, rel_path: str) -> bytes | None:
    for p in ([rel_path, "interactive/" + rel_path] if rel_path.startswith("lessons/") else [rel_path]):
        res = subprocess.run(
            ["git", "-C", str(ROOT), "show", f"{ref}:{p}"],
            capture_output=True,
        )
        if res.returncode == 0:
            return res.stdout
    return None


def git_rev_short(ref: str) -> str:
    res = subprocess.run(
        ["git", "-C", str(ROOT), "rev-parse", "--short", ref],
        capture_output=True,
        text=True,
    )
    return res.stdout.strip() if res.returncode == 0 else ref


def extract_deck_src(html: str) -> str:
    m = re.search(r'<div\b[^>]*\bid=["\']deck-src["\'][^>]*>', html, re.I)
    if not m:
        return ""
    # Scan forward matching nested <div>...</div>
    pos = m.end()
    depth = 1
    for tok in re.finditer(r'<(/?)div\b[^>]*>', html[pos:], re.I):
        if tok.group(1) == "/":
            depth -= 1
            if depth == 0:
                return html[pos : pos + tok.start()]
        else:
            if not tok.group(0).rstrip().endswith("/>"):
                depth += 1
    return html[pos:]


def extract_slides(html: str) -> list[dict]:
    deck = extract_deck_src(html)
    if not deck:
        return []
    slides = []
    pos = 0
    num = 0
    while True:
        m = re.search(r'<section\b[^>]*>', deck[pos:], re.I)
        if not m:
            break
        start = pos + m.start()
        open_tag = m.group(0)
        # Find matching </section>
        scan = pos + m.end()
        depth = 1
        end = len(deck)
        for tok in re.finditer(r'<(/?)section\b[^>]*>', deck[scan:], re.I):
            if tok.group(1) == "/":
                depth -= 1
                if depth == 0:
                    end = scan + tok.end()
                    break
            else:
                depth += 1
        block = deck[start:end]
        pos = end
        # Skip auto-expanded quiz/exam placeholders from slide diffing
        if re.search(r'\bdata-auto\s*=', open_tag, re.I):
            continue
        if not re.search(r'\bclass\s*=\s*["\'][^"\']*\bps\b', open_tag, re.I):
            continue
        num += 1
        hm = re.search(r'<h[12]\b[^>]*>(.*?)</h[12]>', block, re.I | re.S)
        raw_title = hm.group(1) if hm else ""
        title = re.sub(r'<br\s*/?>', ' ', raw_title, flags=re.I)
        title = html_lib.unescape(re.sub(r'<[^>]+>', '', title))
        title = re.sub(r'\s+', ' ', title).strip() or f"Slide {num}"
        plain = re.sub(r'<style\b.*?</style>', ' ', block, flags=re.I | re.S)
        plain = re.sub(r'<[^>]+>', ' ', plain)
        plain = re.sub(r'\s+', ' ', plain).strip()
        norm = re.sub(r'\s+', ' ', block).strip()
        # Ignore freeze.py relative path rewrite (../img/ -> img/), same-stem WebP compression,
        # and lazy-loading attributes so unchanged slides don't show up as false diffs.
        norm = re.sub(r'((?:src|href|poster|data-img)=["\'])\.\./img/', r'\1img/', norm, flags=re.I)
        norm = re.sub(r'((?:src|href|poster|data-img)=["\'])/interactive/lessons/', r'\1/lessons/', norm, flags=re.I)
        norm = re.sub(r'((?:src|href|poster|data-img)=["\']img/[^"\'.]+)\.(?:jpe?g|png|webp)(["\'])', r'\1.IMG\2', norm, flags=re.I)
        norm = re.sub(r'\s+(?:decoding|loading)=["\'][^"\']*["\']', '', norm, flags=re.I)
        norm = re.sub(r'\s+data-img=["\']img/["\']', '', norm, flags=re.I)
        imgs = sorted(set(re.findall(r'(?:src|href|data-img)=["\'](?:\.\./)?(img/[^"\']+)["\']', block, re.I)))
        comps = sorted(set(re.findall(r'data-comp=["\']([^"\']+)["\']', block, re.I)))
        slides.append({
            "num": num,
            "html": block.strip(),
            "norm": norm,
            "title": title,
            "titleKey": re.sub(r'[^a-z0-9]+', ' ', title.lower()).strip(),
            "plain": plain,
            "imgs": imgs,
            "comps": comps,
        })
    return slides


def extract_head_styles(html: str) -> str:
    head_m = re.search(r'<head\b[^>]*>(.*?)</head>', html, re.I | re.S)
    if not head_m:
        return ""
    styles = re.findall(r'<style\b[^>]*>(.*?)</style>', head_m.group(1), re.I | re.S)
    return "\n".join(s.strip() for s in styles if s.strip())


def extract_scripts(html: str) -> list[str]:
    srcs = re.findall(r'<script\b[^>]*\bsrc=["\']([^"\']+)["\']', html, re.I)
    # Keep lesson component scripts, drop lesson.js (the comparer mounts slides itself)
    out = []
    for s in srcs:
        base = s.rsplit("/", 1)[-1]
        if base in ("lesson.js", "home-link.js"):
            continue
        out.append(s)
    return out


def word_set(s: str) -> set[str]:
    stop = {
        "the", "and", "for", "with", "that", "this", "from", "are", "you", "your",
        "into", "what", "when", "how", "why", "not", "can", "all", "its", "have",
        "has", "slide", "pptx", "lesson", "edexcel", "igcse", "mark", "marks",
        "scheme", "question", "exam", "check", "diagram", "true", "false", "answer",
    }
    return {w for w in re.findall(r"[a-z0-9]{2,}", (s or "").lower()) if w not in stop and not w.isdigit()}


def _clean_pptx_title(t: str) -> str:
    # Strip multi-file source prefixes like "[Plants] " added by render_pptx.py so they don't distort similarity
    return re.sub(r"^\[[^\]]+\]\s*", "", t or "").strip()


def align_pptx_slides(pptx_slides: list[dict], new_slides: list[dict]) -> list[tuple[str, int | None, int | None]]:
    """Build a unified, strictly monotonic walkthrough visiting EVERY PPTX slide and EVERY HTML slide.

    Returns a list of (step_kind, pptx_idx, html_idx) tuples where:
      - step_kind == 'both': both PPTX[pptx_idx] and HTML[html_idx] advance together
      - step_kind == 'pptx': PPTX[pptx_idx] advances while HTML holds on html_idx
      - step_kind == 'html': HTML[html_idx] advances while PPTX holds on pptx_idx

    Guarantees:
      - Every PPTX slide 0..m-1 is advanced onto exactly once, in order.
      - Every HTML slide 0..n-1 is advanced onto exactly once, in order.
    """
    m, n = len(pptx_slides), len(new_slides)
    if m == 0:
        return [("html", None, j) for j in range(n)]
    if n == 0:
        return [("pptx", i, None) for i in range(m)]

    p_tw = [word_set(_clean_pptx_title(p.get("title", ""))) for p in pptx_slides]
    p_bw = [word_set(p.get("text", "")) | p_tw[i] for i, p in enumerate(pptx_slides)]
    h_tw = [word_set(s.get("title", "")) for s in new_slides]
    h_bw = [word_set(s.get("plain", "")) | h_tw[j] for j, s in enumerate(new_slides)]

    # IDF weighting so distinctive science vocabulary (e.g. "villus", "commutator") anchors alignment
    df: Counter[str] = Counter()
    for d in p_bw + h_bw:
        for w in d:
            df[w] += 1
    total_docs = max(1, m + n)
    idf = {w: math.log((total_docs + 1) / (c + 1)) + 1.0 for w, c in df.items()}

    # Appended HTML Exam Q / Mark Scheme / Diagram Check slides should not greedily steal unrelated PPTX slides
    tail_re = re.compile(r"^(exam\s*q|exam\s+question|mark\s*scheme|diagram\s+(check|question))", re.I)
    h_is_tail_q = [bool(tail_re.match((s.get("title", "") or "").strip())) for s in new_slides]

    def wcos(a: set[str], b: set[str]) -> float:
        if not a or not b:
            return 0.0
        inter = sum(idf.get(w, 1.0) for w in (a & b))
        if inter == 0.0:
            return 0.0
        da = sum(idf.get(w, 1.0) for w in a)
        db = sum(idf.get(w, 1.0) for w in b)
        return inter / math.sqrt(da * db)

    sim = [[0.0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            val = 0.50 * wcos(p_tw[i], h_tw[j]) + 0.50 * wcos(p_bw[i], h_bw[j])
            if h_is_tail_q[j]:
                val *= 0.20
            sim[i][j] = val

    # Needleman-Wunsch with bounded hold-affinity bonus:
    # - Genuine content overlap scores strongly (+1.8 * sim)
    # - Between matched anchors, image-only slides pair 1-to-1 (PAIR_BASE = -0.075 > 2 * GAP = -0.090)
    # - Unmatched tail Exam Q/Mark Scheme slides prefer holding PPTX (TAIL_PAIR_BASE = -0.11 < 2 * GAP)
    # - HOLD_W (0.025) < abs(GAP) so DP never stalls on one slide to farm points
    GAP = -0.045
    PAIR_BASE = -0.075
    TAIL_PAIR_BASE = -0.11
    SIM_W = 1.8
    HOLD_W = 0.025

    neg = -1e9
    dp = [[neg] * (n + 1) for _ in range(m + 1)]
    bt = [[0] * (n + 1) for _ in range(m + 1)]  # 1=both, 2=pptx, 3=html
    dp[0][0] = 0.0
    for i in range(1, m + 1):
        dp[i][0] = dp[i - 1][0] + GAP
        bt[i][0] = 2
    for j in range(1, n + 1):
        dp[0][j] = dp[0][j - 1] + GAP
        bt[0][j] = 3

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            sc = sim[i - 1][j - 1]
            pbase = TAIL_PAIR_BASE if (h_is_tail_q[j - 1] and sc < 0.05) else PAIR_BASE
            s_both = dp[i - 1][j - 1] + pbase + SIM_W * sc
            s_pptx = dp[i - 1][j] + GAP + HOLD_W * sc
            s_html = dp[i][j - 1] + GAP + HOLD_W * sc
            best, move = s_both, 1
            if s_pptx > best:
                best, move = s_pptx, 2
            if s_html > best:
                best, move = s_html, 3
            dp[i][j] = best
            bt[i][j] = move

    out: list[tuple[str, int | None, int | None]] = []
    i, j = m, n
    while i > 0 or j > 0:
        mv = bt[i][j]
        if mv == 1:
            out.append(("both", i - 1, j - 1))
            i -= 1
            j -= 1
        elif mv == 2:
            out.append(("pptx", i - 1, max(0, j - 1) if j > 0 else 0))
            i -= 1
        else:
            out.append(("html", max(0, i - 1) if i > 0 else 0, j - 1))
            j -= 1
    out.reverse()

    # Hard invariants: every PPTX slide and every HTML slide is stepped onto once, in order
    assert [p for mv, p, _ in out if mv in ("both", "pptx")] == list(range(m))
    assert [h for mv, _, h in out if mv in ("both", "html")] == list(range(n))
    return out


def slide_similarity(a: dict, b: dict) -> float:
    if a["norm"] == b["norm"]:
        return 1.0
    h_sim = difflib.SequenceMatcher(None, a["titleKey"], b["titleKey"]).ratio() if (a["titleKey"] or b["titleKey"]) else 0.0
    t_sim = difflib.SequenceMatcher(None, a["plain"][:600], b["plain"][:600]).ratio()
    i_sim = 0.0
    if a["imgs"] or b["imgs"]:
        sa, sb = set(a["imgs"]), set(b["imgs"])
        i_sim = len(sa & sb) / max(1, len(sa | sb))
    return 0.45 * h_sim + 0.40 * t_sim + 0.15 * i_sim


def changed_chem_components(old_js: str | None, new_js: str | None) -> set[str]:
    """Return the exact set of chem.js data-comp names whose rendering code changed."""
    if not old_js or not new_js or old_js == new_js:
        return set()

    def split_comps(src: str) -> dict[str, str]:
        matches = list(re.finditer(r"C\[['\"]([^'\"]+)['\"]\]\s*=", src))
        out: dict[str, str] = {}
        for idx, m in enumerate(matches):
            name = m.group(1)
            end = matches[idx + 1].start() if idx + 1 < len(matches) else len(src)
            chunk = src[m.start():end]
            # Trim trailing section comment or IIFE closing belonging to the end of the file / next component
            chunk = re.split(r"\n/\*\s*(?:={4,}|-{4,})", chunk, maxsplit=1)[0]
            chunk = re.sub(r"\n\}\)\(\);\s*$", "", chunk)
            out[name] = chunk.strip()
        return out

    def slice_between(src: str, start_pat: str, end_pat: str) -> str:
        ms = re.search(start_pat, src)
        if not ms:
            return ""
        me = re.search(end_pat, src[ms.start():])
        return src[ms.start(): ms.start() + me.start()] if me else src[ms.start():]

    changed: set[str] = set()
    old_c = split_comps(old_js)
    new_c = split_comps(new_js)
    for name in set(old_c) | set(new_c):
        if old_c.get(name) != new_c.get(name):
            changed.add(name)

    # Shared helpers that feed multiple components
    helper_deps = [
        (r"/\*\s*=+\s*covalent dot-and-cross", r"function molFacts\(", ("dc-mol", "dc-deck", "dc-explorer")),
        (r"function molFacts\(", r"C\['dc-mol'\]", ("dc-facts", "dc-explorer")),
        (r"/\*\s*=+\s*ionic dot-and-cross", r"C\['ionic'\]", ("ionic", "ionic-explorer")),
        (r"/\*\s*=+\s*ionic formula builder", r"C\['formula-builder'\]", ("formula-builder",)),
        (r"/\*\s*=+\s*particle simulations", r"C\['particles'\]", ("particles",)),
        (r"const SUBST\s*=", r"C\['state-predictor'\]", ("state-predictor",)),
        (r"const COND_SUB\s*=", r"C\['conduct-test'\]", ("conduct-test",)),
    ]
    for sp, ep, deps in helper_deps:
        if slice_between(old_js, sp, ep) != slice_between(new_js, sp, ep):
            changed.update(deps)

    return changed


def align_and_diff(old_slides: list[dict], new_slides: list[dict], changed_chem_comps: set[str]) -> list[dict]:
    old_norms = [s["norm"] for s in old_slides]
    new_norms = [s["norm"] for s in new_slides]
    sm = difflib.SequenceMatcher(None, old_norms, new_norms, autojunk=False)

    # First collect unmatched old & new indices across non-equal opcodes to detect pure moves
    ops = sm.get_opcodes()
    unmatched_old: dict[str, list[int]] = {}
    unmatched_new: dict[str, list[int]] = {}
    for tag, i1, i2, j1, j2 in ops:
        if tag == "equal":
            continue
        for i in range(i1, i2):
            unmatched_old.setdefault(old_norms[i], []).append(i)
        for j in range(j1, j2):
            unmatched_new.setdefault(new_norms[j], []).append(j)

    # Pair exact-HTML moves
    moved_old_to_new: dict[int, int] = {}
    moved_new_set: set[int] = set()
    for norm, o_idxs in unmatched_old.items():
        n_idxs = unmatched_new.get(norm, [])
        for oi, nj in zip(o_idxs, n_idxs):
            moved_old_to_new[oi] = nj
            moved_new_set.add(nj)

    entries: list[dict] = []

    def needs_chem_engine_diff(s: dict) -> bool:
        if not changed_chem_comps:
            return False
        return any(c in changed_chem_comps for c in s["comps"])

    for tag, i1, i2, j1, j2 in ops:
        if tag == "equal":
            for oi, nj in zip(range(i1, i2), range(j1, j2)):
                os, ns = old_slides[oi], new_slides[nj]
                if needs_chem_engine_diff(ns):
                    entries.append({
                        "kind": "changed",
                        "oldNum": os["num"],
                        "newNum": ns["num"],
                        "title": ns["title"],
                        "note": "Updated diagram renderer (chem.js / bio.js)",
                        "oldHtml": os["html"],
                        "newHtml": ns["html"],
                        "_sort": (ns["num"], 0),
                    })
            continue

        o_rem = [i for i in range(i1, i2) if i not in moved_old_to_new]
        n_rem = [j for j in range(j1, j2) if j not in moved_new_set]

        # Record moved slides anchored at their new position
        for j in range(j1, j2):
            if j in moved_new_set:
                oi = next(k for k, v in moved_old_to_new.items() if v == j)
                os, ns = old_slides[oi], new_slides[j]
                kind = "changed" if needs_chem_engine_diff(ns) else "moved"
                entries.append({
                    "kind": kind,
                    "oldNum": os["num"],
                    "newNum": ns["num"],
                    "title": ns["title"],
                    "note": f"Moved from Slide {os['num']} → {ns['num']}",
                    "oldHtml": os["html"],
                    "newHtml": ns["html"],
                    "_sort": (ns["num"], 0),
                })

        # Pair remaining old & new slides within this hunk by similarity
        pairs = []
        for oi in o_rem:
            for nj in n_rem:
                score = slide_similarity(old_slides[oi], new_slides[nj])
                if score >= 0.36:
                    pairs.append((score, oi, nj))
        pairs.sort(reverse=True)
        used_o, used_n = set(), set()
        for score, oi, nj in pairs:
            if oi in used_o or nj in used_n:
                continue
            used_o.add(oi)
            used_n.add(nj)
            os, ns = old_slides[oi], new_slides[nj]
            entries.append({
                "kind": "changed",
                "oldNum": os["num"],
                "newNum": ns["num"],
                "title": ns["title"],
                "oldHtml": os["html"],
                "newHtml": ns["html"],
                "_sort": (ns["num"], 0),
            })

        # Unpaired removals (anchor just before j1+1)
        anchor_new = j1 + 1
        for oi in o_rem:
            if oi in used_o:
                continue
            os = old_slides[oi]
            entries.append({
                "kind": "removed",
                "oldNum": os["num"],
                "newNum": None,
                "title": os["title"],
                "oldHtml": os["html"],
                "newHtml": None,
                "_sort": (anchor_new - 0.5, os["num"]),
            })

        # Unpaired additions
        for nj in n_rem:
            if nj in used_n:
                continue
            ns = new_slides[nj]
            entries.append({
                "kind": "added",
                "oldNum": None,
                "newNum": ns["num"],
                "title": ns["title"],
                "oldHtml": None,
                "newHtml": ns["html"],
                "_sort": (ns["num"], 0),
            })

    entries.sort(key=lambda e: e["_sort"])
    for e in entries:
        e.pop("_sort", None)
    return entries


def snapshot_base_assets(base_ref: str, write: bool = True) -> dict[str, bool]:
    if write:
        BASE_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    changed_flags = {}
    asset_map = {
        "lesson.css": "lessons/assets/lesson.css",
        "exam-bank.css": "lessons/assets/exam-bank.css",
        "lesson.js": "lessons/assets/lesson.js",
        "tags.css": "lessons/tags.css",
        "chem.js": "lessons/assets/chem.js",
        "bio.js": "lessons/assets/bio.js",
        "phys.js": "lessons/assets/phys.js",
    }
    for name, rel in asset_map.items():
        old_txt = git_show(base_ref, rel)
        cur_p = ROOT / rel
        cur_txt = cur_p.read_text(encoding="utf-8", errors="replace") if cur_p.exists() else None
        is_changed = old_txt is not None and old_txt != cur_txt
        changed_flags[name] = is_changed
        if write and old_txt is not None:
            (BASE_ASSETS_DIR / name).write_text(old_txt, encoding="utf-8")
    return changed_flags


def _norm_note_html(block: str) -> str:
    norm = re.sub(r"\s+", " ", block).strip()
    norm = re.sub(r'((?:src|href|poster|data-img)=["\'])\.\./img/', r"\1img/", norm, flags=re.I)
    norm = re.sub(r'((?:src|href|poster|data-img)=["\'])/interactive/lessons/', r"\1/lessons/", norm, flags=re.I)
    norm = re.sub(r'\s+(?:decoding|loading)=["\'][^"\']*["\']', "", norm, flags=re.I)
    return norm


def extract_note_steps(html: str) -> tuple[list[dict], str, str]:
    steps = []
    pos = 0
    num = 0
    while True:
        m = re.search(r"<section\b[^>]*>", html[pos:], re.I)
        if not m:
            break
        start = pos + m.start()
        open_tag = m.group(0)
        scan = pos + m.end()
        depth = 1
        end = len(html)
        for tok in re.finditer(r"<(/?)section\b[^>]*>", html[scan:], re.I):
            if tok.group(1) == "/":
                depth -= 1
                if depth == 0:
                    end = scan + tok.end()
                    break
            else:
                depth += 1
        block = html[start:end]
        pos = end
        if not re.search(r'\bclass\s*=\s*["\'][^"\']*\bstep\b', open_tag, re.I):
            continue
        num += 1
        idm = re.search(r'\bid\s*=\s*["\']([^"\']+)["\']', open_tag, re.I)
        sid = idm.group(1) if idm else f"step-{num}"
        toc_m = re.search(r'\bdata-toc\s*=\s*["\']([^"\']+)["\']', open_tag, re.I)
        hm = re.search(r"<h2\b[^>]*>(.*?)</h2>", block, re.I | re.S)
        raw_h = hm.group(1) if hm else sid
        raw_h = re.sub(r'<span\b[^>]*class=["\'][^"\']*spec[^"\']*["\'][^>]*>.*?</span>', "", raw_h, flags=re.I | re.S)
        title = html_lib.unescape(re.sub(r"<[^>]+>", "", toc_m.group(1) if toc_m else raw_h))
        title = re.sub(r"\s+", " ", title).strip() or sid
        da_only = bool(re.search(r'\bclass\s*=\s*["\'][^"\']*\bda-only\b', open_tag, re.I))
        steps.append({
            "num": num,
            "id": sid,
            "title": title,
            "daOnly": da_only,
            "norm": _norm_note_html(block),
        })
    qm = re.search(r'<div\b[^>]*\bid=["\']qsrc["\'][^>]*>(.*?)</div>\s*<script', html, re.I | re.S)
    qnorm = _norm_note_html(qm.group(1)) if qm else ""
    head_style = extract_head_styles(html)
    return steps, qnorm, head_style


def diff_notes(old_idx_html: str | None, new_idx_html: str, shared_study_notes: list[str]) -> dict:
    new_steps, new_q, new_style = extract_note_steps(new_idx_html)
    if old_idx_html is None:
        return {
            "isNew": True,
            "steps": [{"num": s["num"], "id": s["id"], "title": s["title"], "daOnly": s["daOnly"], "kind": "added"} for s in new_steps],
            "changedCount": len(new_steps),
            "qsrcChanged": bool(new_q),
            "inlineStyleChanged": False,
            "mechNotes": shared_study_notes,
        }
    old_steps, old_q, old_style = extract_note_steps(old_idx_html)
    old_by_id = {s["id"]: s for s in old_steps}
    q_changed = old_q != new_q
    style_changed = old_style != new_style
    step_out = []
    for s in new_steps:
        os = old_by_id.get(s["id"])
        if os is None:
            kind = "added"
        elif os["norm"] != s["norm"] or (s["id"] == "check" and q_changed):
            kind = "changed"
        else:
            kind = "unchanged"
        step_out.append({
            "num": s["num"],
            "id": s["id"],
            "title": s["title"],
            "daOnly": s["daOnly"],
            "kind": kind,
        })
    mech = []
    if style_changed:
        mech.append("Graduated inline <style> → study.css")
    mech.extend(shared_study_notes)
    return {
        "isNew": False,
        "steps": step_out,
        "changedCount": sum(1 for x in step_out if x["kind"] != "unchanged"),
        "qsrcChanged": q_changed,
        "inlineStyleChanged": style_changed,
        "mechNotes": mech,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="origin/main", help="Fallback git ref for lessons that have never been frozen yet")
    ap.add_argument("--label", default=None, help="Human-readable fallback baseline label")
    ap.add_argument("--force-git-base", action="store_true", help="Ignore approved frozen v<latest>/ versions and diff strictly against --base")
    ap.add_argument("--include-engine", action="store_true", help="Also flag unchanged slides whose shared chem.js/bio.js/lesson.js/CSS engine changed")
    ap.add_argument("--check", action="store_true", help="Verify committed lessons/diff/data.json is up-to-date without modifying files (exit 1 if stale)")
    args = ap.parse_args()

    base_label = args.label or ("live main" if args.base in ("origin/main", "main") else args.base)

    DIFF_DIR.mkdir(parents=True, exist_ok=True)
    asset_changed = snapshot_base_assets(args.base, write=not args.check)
    old_chem_js = git_show(args.base, "lessons/assets/chem.js")
    cur_chem_p = ROOT / "lessons/assets/chem.js"
    cur_chem_js = cur_chem_p.read_text(encoding="utf-8", errors="replace") if cur_chem_p.exists() else None
    old_bio_js = git_show(args.base, "lessons/assets/bio.js")
    cur_bio_p = ROOT / "lessons/assets/bio.js"
    cur_bio_js = cur_bio_p.read_text(encoding="utf-8", errors="replace") if cur_bio_p.exists() else None
    old_phys_js = git_show(args.base, "lessons/assets/phys.js")
    cur_phys_p = ROOT / "lessons/assets/phys.js"
    cur_phys_js = cur_phys_p.read_text(encoding="utf-8", errors="replace") if cur_phys_p.exists() else None
    chem_comps_changed = (
        changed_chem_components(old_chem_js, cur_chem_js)
        | changed_chem_components(old_bio_js, cur_bio_js)
        | changed_chem_components(old_phys_js, cur_phys_js)
    )

    cur_lesson_js = (ROOT / "lessons/assets/lesson.js").read_text(encoding="utf-8", errors="replace")
    cur_lesson_css = (ROOT / "lessons/assets/lesson.css").read_text(encoding="utf-8", errors="replace")
    cur_exam_css = (ROOT / "lessons/assets/exam-bank.css").read_text(encoding="utf-8", errors="replace")
    cur_study_js = (ROOT / "lessons/assets/study.js").read_text(encoding="utf-8", errors="replace")
    cur_study_css = (ROOT / "lessons/assets/study.css").read_text(encoding="utf-8", errors="replace")

    # Quotas for sampling representative otherwise-unchanged slides when shared JS/CSS changed,
    # guaranteeing visual spot-checks of every shared mechanical change without flooding 500 slides.
    mech_quotas = {
        "tf": 2,
        "tf-phys": 1,
        "gallery": 2,
        "lab-embed": 20,
        "examq-multi": 2,
        "frac": 2,
    }

    manifest = json.loads((LESSONS_DIR / "lessons.json").read_text(encoding="utf-8"))
    lessons_out = []
    notes_out = {}
    missing_imgs = []

    for subj in manifest["subjects"]:
        sid = subj["id"]
        sname = subj["name"]
        for sec in subj["sections"]:
            for t in sec["topics"]:
                code = t["code"]
                rel_deck = f"lessons/{sid}/{code}/draft/deck.html"
                rel_idx = f"lessons/{sid}/{code}/draft/index.html"
                cur_path = ROOT / rel_deck if (ROOT / rel_deck).exists() else ROOT / rel_idx
                if not cur_path.exists():
                    continue
                new_html = cur_path.read_text(encoding="utf-8", errors="replace")

                # ALWAYS compare against the most recently approved slides (v<latest>/deck.html),
                # whether or not v<latest>/ has been released to main yet.
                # A partial-review checkpoint (.snap) is ONLY used if it explicitly declares
                # `<!-- checkpoint-after: v<latest> -->` (or the lesson has no frozen version yet),
                # preventing stale checkpoints from ever shadowing newer approved slides.
                vers = sorted(t.get("versions") or [])
                latest_v = vers[-1] if vers else None
                before_base_url = f"/lessons/{sid}/{code}/draft/"
                before_assets_url = None
                before_tags_url = None
                before_label = base_label
                old_html = None
                lesson_chem_changed = chem_comps_changed

                ckpt_file = DIFF_DIR / "checkpoints" / f"{sid}-{code}.snap"
                ckpt_valid = False
                if ckpt_file.exists() and not args.force_git_base and t.get("status") != "checked":
                    ckpt_txt = ckpt_file.read_text(encoding="utf-8", errors="replace")
                    m_after = re.search(r"<!--\s*checkpoint-after:\s*v?([0-9-]+)\s*-->", ckpt_txt)
                    if not latest_v or (m_after and m_after.group(1) >= latest_v):
                        ckpt_valid = True
                        old_html = ckpt_txt
                        before_base_url = f"/lessons/{sid}/{code}/v{latest_v}/" if latest_v else f"/lessons/{sid}/{code}/draft/"
                        v_dir_ck = (ROOT / "lessons" / sid / code / f"v{latest_v}") if latest_v else None
                        v_aname_ck = "_assets" if (v_dir_ck and (v_dir_ck / "_assets").exists()) else "assets"
                        before_assets_url = f"/lessons/{sid}/{code}/v{latest_v}/{v_aname_ck}/" if (v_dir_ck and (v_dir_ck / v_aname_ck / "lesson.css").exists()) else "/lessons/assets/"
                        before_tags_url = "/lessons/tags.css"
                        before_label = f"approved v{latest_v} + checkpoint" if latest_v else "previous review"
                        lesson_chem_changed = set()
                    else:
                        print(f"  [WARN] Ignoring stale checkpoint {ckpt_file.name} (older than approved v{latest_v})")

                if not ckpt_valid and latest_v and not args.force_git_base:
                    v_dir = ROOT / "lessons" / sid / code / f"v{latest_v}"
                    v_file = v_dir / "deck.html" if (v_dir / "deck.html").exists() else v_dir / "index.html"
                    if v_file.exists():
                        old_html = v_file.read_text(encoding="utf-8", errors="replace")
                        before_base_url = f"/lessons/{sid}/{code}/v{latest_v}/"
                        v_assets_name = "_assets" if (v_dir / "_assets").exists() else "assets"
                        if (v_dir / v_assets_name / "lesson.css").exists():
                            before_assets_url = f"/lessons/{sid}/{code}/v{latest_v}/{v_assets_name}/"
                        before_tags_url = "/lessons/tags.css"
                        before_label = f"approved v{latest_v}"
                        v_chem = v_dir / v_assets_name / "chem.js"
                        v_bio = v_dir / v_assets_name / "bio.js"
                        v_phys = v_dir / v_assets_name / "phys.js"
                        c_chg = changed_chem_components(v_chem.read_text(encoding="utf-8", errors="replace"), cur_chem_js) if v_chem.exists() else set()
                        b_chg = changed_chem_components(v_bio.read_text(encoding="utf-8", errors="replace"), cur_bio_js) if v_bio.exists() else set()
                        p_chg = changed_chem_components(v_phys.read_text(encoding="utf-8", errors="replace"), cur_phys_js) if v_phys.exists() else set()
                        lesson_chem_changed = c_chg | b_chg | p_chg
                        v_ljs = v_dir / v_assets_name / "lesson.js"
                        v_lcss = v_dir / v_assets_name / "lesson.css"
                        v_ecss = v_dir / v_assets_name / "exam-bank.css"
                        ljs_diff = v_ljs.exists() and v_ljs.read_text(encoding="utf-8", errors="replace") != cur_lesson_js
                        lcss_diff = v_lcss.exists() and v_lcss.read_text(encoding="utf-8", errors="replace") != cur_lesson_css
                        ecss_diff = v_ecss.exists() and v_ecss.read_text(encoding="utf-8", errors="replace") != cur_exam_css
                        v_sjs = v_dir / v_assets_name / "study.js"
                        v_scss = v_dir / v_assets_name / "study.css"
                        sjs_diff = v_sjs.exists() and v_sjs.read_text(encoding="utf-8", errors="replace") != cur_study_js
                        scss_diff = v_scss.exists() and v_scss.read_text(encoding="utf-8", errors="replace") != cur_study_css
                    else:
                        ljs_diff = lcss_diff = ecss_diff = sjs_diff = scss_diff = False
                    v_ljs_txt = v_ljs.read_text(encoding="utf-8", errors="replace") if v_ljs.exists() else ""
                    v_lcss_txt = v_lcss.read_text(encoding="utf-8", errors="replace") if v_lcss.exists() else ""
                    lab_nav_diff = bool(v_ljs.exists() and ((".lab-nav" in cur_lesson_css) != (".lab-nav" in v_lcss_txt) or ("lab-nav" in cur_lesson_js) != ("lab-nav" in v_ljs_txt)))
                elif ckpt_valid:
                    ljs_diff = lcss_diff = ecss_diff = lab_nav_diff = False
                    v_dir_s = (ROOT / "lessons" / sid / code / f"v{latest_v}") if latest_v else None
                    v_an_s = "_assets" if (v_dir_s and (v_dir_s / "_assets").exists()) else "assets"
                    sjs_diff = bool(v_dir_s and (v_dir_s / v_an_s / "study.js").exists() and (v_dir_s / v_an_s / "study.js").read_text(encoding="utf-8", errors="replace") != cur_study_js)
                    scss_diff = bool(v_dir_s and (v_dir_s / v_an_s / "study.css").exists() and (v_dir_s / v_an_s / "study.css").read_text(encoding="utf-8", errors="replace") != cur_study_css)
                else:
                    ljs_diff = asset_changed.get("lesson.js", False)
                    lcss_diff = asset_changed.get("lesson.css", False)
                    ecss_diff = asset_changed.get("exam-bank.css", False)
                    lab_nav_diff = ljs_diff or lcss_diff
                    sjs_diff = scss_diff = False

                # Diff Revision Notes (draft/index.html vs frozen v<latest>/index.html)
                if (ROOT / rel_idx).exists() and t.get("split"):
                    new_idx_txt = (ROOT / rel_idx).read_text(encoding="utf-8", errors="replace")
                    old_idx_txt = None
                    if latest_v and not args.force_git_base:
                        v_idx = ROOT / "lessons" / sid / code / f"v{latest_v}" / "index.html"
                        if v_idx.exists():
                            old_idx_txt = v_idx.read_text(encoding="utf-8", errors="replace")
                    if old_idx_txt is None:
                        old_idx_txt = git_show(args.base, rel_idx)
                    shared_study_notes = []
                    if args.include_engine:
                        if sjs_diff:
                            shared_study_notes.append("Shared study.js: SA #qs/.micro-badge filter & tf/gallery")
                        if scss_diff:
                            shared_study_notes.append("Shared study.css: .calc-steps, .eq-vars & graduated classes")
                    notes_out[f"{sid}-{code}"] = diff_notes(old_idx_txt, new_idx_txt, shared_study_notes)

                if old_html is None:
                    old_html = git_show(args.base, rel_deck)
                    if old_html is None:
                        old_html = git_show(args.base, rel_idx)

                new_slides = extract_slides(new_html)
                old_slides = extract_slides(old_html) if old_html else []
                is_new_lesson = old_html is None

                pptx_manifest_path = DIFF_DIR / "pptx" / f"{sid}-{code}" / "manifest.json"
                review_round = t.get("reviewRound")
                if review_round == 2 and not ckpt_valid and not latest_v and t.get("status") != "checked":
                    print(f"  [WARN] {sid}/{code} has reviewRound=2 but no valid checkpoint (.snap) or frozen version — diff will treat all slides as NEW")
                use_pptx_round1 = (
                    t.get("status") != "checked"
                    and review_round != 2
                    and pptx_manifest_path.exists()
                )
                pptx_manifest = None
                pptx_slides_meta = []
                if use_pptx_round1:
                    try:
                        pptx_manifest = json.loads(pptx_manifest_path.read_text(encoding="utf-8"))
                        pptx_slides_meta = [
                            {
                                "num": ps["num"],
                                "origNum": ps.get("origNum", ps["num"]),
                                "img": ps["img"],
                                "title": ps.get("title", f"PPTX Slide {ps['num']}"),
                            }
                            for ps in pptx_manifest.get("slides", [])
                        ]
                    except Exception as ex:
                        print(f"  [WARN] Could not read {pptx_manifest_path.name}: {ex}")
                        use_pptx_round1 = False

                if use_pptx_round1 and pptx_slides_meta:
                    aligned = align_pptx_slides(pptx_manifest.get("slides", []), new_slides)
                    before_label = f"PPTX ({pptx_manifest.get('source', 'original')})"
                    entries = []
                    for step_kind, p_idx, h_idx in aligned:
                        ps_meta = pptx_slides_meta[p_idx] if p_idx is not None else None
                        ns = new_slides[h_idx] if h_idx is not None else None
                        kind = "changed" if step_kind == "both" else ("removed" if step_kind == "pptx" else "added")
                        title = (
                            ps_meta["title"] if step_kind == "pptx" and ps_meta
                            else (ns["title"] if ns else (ps_meta["title"] if ps_meta else ""))
                        )
                        entries.append({
                            "kind": kind,
                            "stepKind": step_kind,
                            "oldNum": ps_meta["origNum"] if ps_meta else None,
                            "pptxIdx": p_idx,
                            "newNum": ns["num"] if ns else None,
                            "title": title,
                            "oldHtml": None,
                            "newHtml": None,
                        })
                elif is_new_lesson:
                    entries = [
                        {
                            "kind": "added",
                            "oldNum": None,
                            "newNum": s["num"],
                            "title": s["title"],
                            "oldHtml": None,
                            "newHtml": s["html"],
                        }
                        for s in new_slides
                    ]
                else:
                    effective_chem_changed = lesson_chem_changed if (args.include_engine and t.get("status") != "checked") else set()
                    entries = align_and_diff(old_slides, new_slides, effective_chem_changed)
                    # Only inject background shared JS/CSS samples when explicitly requested via --include-engine
                    already_new = {e["newNum"] for e in entries if e.get("newNum")}
                    old_by_norm = {}
                    for os_item in old_slides:
                        old_by_norm.setdefault(os_item["norm"], os_item)
                    extra_samples = []
                    for ns_item in (new_slides if (args.include_engine and t.get("status") != "checked") else []):
                        if ns_item["num"] in already_new:
                            continue
                        os_match = old_by_norm.get(ns_item["norm"])
                        if not os_match:
                            continue
                        reason = None
                        qkey = None
                        if (lab_nav_diff or ljs_diff or lcss_diff) and "lab-embed" in ns_item["comps"] and mech_quotas["lab-embed"] > 0:
                            qkey = "lab-embed"
                            reason = "⚙ Shared JS/CSS: floating Prev / Next slide nav on lab-embed" if lab_nav_diff else "⚙ Shared JS check: lab-embed (?embed=1)"
                        elif not lab_nav_diff and (ljs_diff or lcss_diff) and "tf" in ns_item["comps"]:
                            if sid == "physics" and mech_quotas["tf-phys"] > 0:
                                qkey = "tf-phys"
                                reason = "⚙ Shared JS/CSS check: tf in lesson.js (no bio.js) + .tfbig"
                            elif mech_quotas["tf"] > 0:
                                qkey = "tf"
                                reason = "⚙ Shared JS/CSS check: tf in lesson.js + .tfmid/.tfbig"
                        elif not lab_nav_diff and ljs_diff and "gallery" in ns_item["comps"] and mech_quotas["gallery"] > 0:
                            qkey = "gallery"
                            reason = "⚙ Shared JS check: gallery moved to lesson.js"
                        elif ecss_diff and "examq" in ns_item["comps"] and 'data-parts=' in ns_item["html"] and 'data-view="answer"' in ns_item["html"] and mech_quotas["examq-multi"] > 0:
                            qkey = "examq-multi"
                            reason = "⚙ Shared CSS check: exam-bank.css multi-part spacing"
                        elif not lab_nav_diff and lcss_diff and 'class="frac"' in ns_item["html"] and mech_quotas["frac"] > 0:
                            qkey = "frac"
                            reason = "⚙ Shared CSS check: .frac centering in lesson.css"
                        if qkey and reason:
                            mech_quotas[qkey] -= 1
                            extra_samples.append({
                                "kind": "changed",
                                "oldNum": os_match["num"],
                                "newNum": ns_item["num"],
                                "title": ns_item["title"],
                                "note": reason,
                                "oldHtml": os_match["html"],
                                "newHtml": ns_item["html"],
                            })
                    if extra_samples:
                        entries.extend(extra_samples)
                        entries.sort(key=lambda e: (e.get("newNum") or e.get("oldNum") or 0))

                if not entries:
                    continue

                # Ensure every Before image resolves: handle both img/... and ../img/... (frozen snapshots)
                img_dir = (ROOT / before_base_url.lstrip("/")) if before_base_url else cur_path.parent
                for e in entries:
                    if e.get("oldHtml"):
                        for raw_im in set(re.findall(r'(?:src|href)=["\']((?:\.\./)?img/[^"\']+)["\']', e["oldHtml"], re.I)):
                            resolved = (img_dir / raw_im).resolve()
                            if not resolved.exists():
                                clean_im = raw_im[3:] if raw_im.startswith("../") else raw_im
                                blob = git_show_bytes(args.base, f"lessons/{sid}/{code}/draft/{clean_im}")
                                if blob is not None:
                                    dest = DIFF_DIR / "base-imgs" / sid / code / clean_im
                                    dest.parent.mkdir(parents=True, exist_ok=True)
                                    dest.write_bytes(blob)
                                    new_url = f"/lessons/diff/base-imgs/{sid}/{code}/{clean_im}"
                                    e["oldHtml"] = e["oldHtml"].replace(f'"{raw_im}"', f'"{new_url}"').replace(f"'{raw_im}'", f"'{new_url}'")
                                else:
                                    missing_imgs.append(f"{sid}/{code}: {raw_im}")

                counts = {k: sum(1 for e in entries if e["kind"] == k) for k in ("changed", "added", "removed", "moved")}
                lesson_rec = {
                    "id": f"{sid}-{code}",
                    "subject": sid,
                    "subjectName": sname,
                    "code": code,
                    "title": t["title"],
                    "spec": t.get("spec", ""),
                    "status": t.get("status", "draft"),
                    "draftUpdated": t.get("draftUpdated", ""),
                    "isNew": is_new_lesson,
                    "compareMode": "pptx" if (use_pptx_round1 and pptx_slides_meta) else "html",
                    "reviewRound": 1 if (use_pptx_round1 and pptx_slides_meta) else (review_round or None),
                    "baseUrl": f"/lessons/{sid}/{code}/draft/",
                    "deckUrl": f"/lessons/{sid}/{code}/draft/{cur_path.name}",
                    "beforeBaseUrl": before_base_url,
                    "beforeAssetsUrl": before_assets_url,
                    "beforeTagsUrl": before_tags_url,
                    "beforeLabel": before_label,
                    "oldTotal": len(pptx_slides_meta) if (use_pptx_round1 and pptx_slides_meta) else len(old_slides),
                    "newTotal": len(new_slides),
                    "counts": counts,
                    "oldStyles": extract_head_styles(old_html) if old_html else "",
                    "newStyles": extract_head_styles(new_html),
                    "oldScripts": extract_scripts(old_html) if old_html else [],
                    "newScripts": extract_scripts(new_html),
                    "slides": entries,
                }
                if use_pptx_round1 and pptx_slides_meta:
                    lesson_rec["pptxSource"] = pptx_manifest.get("source", "")
                    lesson_rec["pptxSlides"] = pptx_slides_meta
                    lesson_rec["htmlByNum"] = {str(s["num"]): s["html"] for s in new_slides}
                lessons_out.append(lesson_rec)

    out = {
        "baseRef": args.base,
        "baseLabel": base_label,
        "baseCommit": git_rev_short(args.base),
        "headCommit": git_rev_short("HEAD"),
        "assetChanged": asset_changed,
        "lessons": lessons_out,
        "notes": notes_out,
    }
    data_path = DIFF_DIR / "data.json"
    if args.check:
        if not data_path.exists():
            print("STALE: lessons/diff/data.json is missing! Run: python tools/lessons/build_diff.py")
            return 1
        cur = json.loads(data_path.read_text(encoding="utf-8"))
        # Compare lesson list (id, compareMode, reviewRound, oldTotal, newTotal, counts, slides) and notes
        cur_map = {l["id"]: l for l in cur.get("lessons", [])}
        new_map = {l["id"]: l for l in lessons_out}
        diffs = []
        for lid in sorted(set(cur_map) | set(new_map)):
            if lid not in cur_map:
                diffs.append(f"  + {lid}: missing from data.json")
            elif lid not in new_map:
                diffs.append(f"  - {lid}: stale entry still in data.json")
            else:
                a, b = cur_map[lid], new_map[lid]
                if (a.get("compareMode") != b.get("compareMode") or a.get("reviewRound") != b.get("reviewRound")
                        or a.get("oldTotal") != b.get("oldTotal") or a.get("newTotal") != b.get("newTotal")
                        or a.get("counts") != b.get("counts") or a.get("slides") != b.get("slides")):
                    diffs.append(f"  ~ {lid}: data.json out of date (committed mode={a.get('compareMode')}/r={a.get('reviewRound')}/new={a.get('newTotal')} vs current mode={b.get('compareMode')}/r={b.get('reviewRound')}/new={b.get('newTotal')})")
        if cur.get("notes") != notes_out:
            diffs.append("  ~ notes: Notes diff section out of date")
        if diffs:
            print("STALE lessons/diff/data.json detected! Run `python tools/lessons/build_diff.py` and commit lessons/diff/data.json:")
            for d in diffs:
                print(d)
            return 1

        # Anti-bypass guards: NEVER edit existing frozen v*/ folders in-place or leave a checked deck drifted from draft/
        bypass_errs = []
        mod_res = subprocess.run(
            ["git", "-C", str(ROOT), "diff", "--diff-filter=M", "--name-only", args.base, "--", "lessons/"],
            capture_output=True, text=True,
        )
        if mod_res.returncode == 0:
            for p in mod_res.stdout.splitlines():
                if re.match(r"^lessons/(biology|chemistry|physics)/[^/]+/v[^/]+/", p):
                    bypass_errs.append(f"  ! Frozen file modified in-place vs {args.base}: {p} (edit draft/ only and flip status to draft so Staging Review shows it)")
        for subj_c in manifest["subjects"]:
            sid_c = subj_c["id"]
            for sec_c in subj_c["sections"]:
                for t_c in sec_c["topics"]:
                    if t_c.get("status") != "checked":
                        continue
                    vers_c = sorted(t_c.get("versions") or [])
                    if not vers_c:
                        continue
                    v_deck = ROOT / "lessons" / sid_c / t_c["code"] / f"v{vers_c[-1]}" / "deck.html"
                    d_deck = ROOT / "lessons" / sid_c / t_c["code"] / "draft" / "deck.html"
                    if v_deck.exists() and d_deck.exists():
                        drift = align_and_diff(
                            extract_slides(v_deck.read_text(encoding="utf-8", errors="replace")),
                            extract_slides(d_deck.read_text(encoding="utf-8", errors="replace")),
                            set(),
                        )
                        if drift:
                            bypass_errs.append(f"  ! {sid_c}/{t_c['code']} is status=checked but draft/deck.html differs from v{vers_c[-1]}/deck.html on {len(drift)} slide(s) — flip status to draft so it shows in Staging Review")
        if bypass_errs:
            print("STAGING REVIEW BYPASS DETECTED:")
            for e in bypass_errs:
                print(e)
            return 1

        print(f"OK: lessons/diff/data.json is fresh ({len(lessons_out)} lessons match current staging drafts).")
        return 0

    data_text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    data_path.write_text(data_text, encoding="utf-8")

    print(f"Wrote {data_path.relative_to(ROOT)} ({len(data_text)/1024:.1f} KB) · {len(lessons_out)} lessons changed vs {base_label} ({out['baseCommit']})")
    if chem_comps_changed:
        print("  chem.js changed components:", ", ".join(sorted(chem_comps_changed)))
    for l in lessons_out:
        c = l["counts"]
        tag = "NEW" if l["isNew"] else f"status={l['status']}"
        print(f"  {l['subject']}/{l['code']:3s} [{tag:14s}] old={l['oldTotal']:2d} new={l['newTotal']:2d} | changed={c['changed']} added={c['added']} removed={c['removed']} moved={c['moved']}")
    if missing_imgs:
        print("MISSING OLD IMAGES:", missing_imgs)
    return 0


if __name__ == "__main__":
    sys.exit(main())
