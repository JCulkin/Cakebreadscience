#!/usr/bin/env python3
"""Build Cakebread Science's shared, uniform molecular asset library.

Outputs locally hosted, copyright-clean assets into:
  interactive/lessons/assets/molecules/svg/<slug>.svg   (PubChem 3D SDF -> CPK 3D SVG, Public Domain)
  interactive/lessons/assets/molecules/pdb/<slug>.webp  (PDBe 800x800 ribbon render, CC0 / EMBL-EBI)

Usage:
  python tools/molecules/build_library.py              # build all missing assets
  python tools/molecules/build_library.py --force      # rebuild everything
  python tools/molecules/build_library.py --only bio   # build only biology assets
  python tools/molecules/build_library.py --only chem  # build only chemistry 2ers/3ers/4ers/5ers+
"""
import argparse
import math
import pathlib
import sys
import urllib.request
from collections import deque
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT_SVG = ROOT / "interactive" / "lessons" / "assets" / "molecules" / "svg"
OUT_PDB = ROOT / "interactive" / "lessons" / "assets" / "molecules" / "pdb"

# Uniform Cakebread CPK palette: (mid, highlight, shadow, relative_radius)
CPK = {
    "C":  ("#343a42", "#6c7685", "#171a1f", 0.72),
    "H":  ("#f4f6f9", "#ffffff", "#7f8a99", 0.45),
    "O":  ("#e53935", "#ff7961", "#8e0000", 0.67),
    "N":  ("#1e88e5", "#6ab7ff", "#005cb2", 0.69),
    "S":  ("#f9c823", "#fff176", "#b88a00", 0.80),
    "P":  ("#fb8c00", "#ffbd45", "#c25e00", 0.79),
    "Cl": ("#43a047", "#76d275", "#00701a", 0.79),
    "Br": ("#8d3b24", "#c16a4d", "#5c1400", 0.84),
    "F":  ("#26c6da", "#6ff9ff", "#00838f", 0.60),
    "I":  ("#7b1fa2", "#ae52d4", "#4a0072", 0.88),
}

# (slug, pubchem_cid, human_title, group)
SMALL_MOLS = [
    # --- Biology 2c: Carbohydrates ---
    ("glucose",             5793,     "Glucose (C6H12O6)", "bio"),
    ("fructose",            2723872,  "Fructose (C6H12O6)", "bio"),
    ("galactose",           6036,     "Galactose (C6H12O6)", "bio"),
    ("ribose",              10975657, "Ribose (C5H10O5)", "bio"),
    ("sucrose",             5988,     "Sucrose (C12H22O11)", "bio"),
    ("maltose",             6255,     "Maltose (C12H22O11)", "bio"),
    ("lactose",             6134,     "Lactose (C12H22O11)", "bio"),
    ("maltotriose",         439586,   "Maltotriose — starch chain unit", "bio"),
    ("cellobiose",          10712,    "Cellobiose — cellulose chain unit", "bio"),
    ("n_acetylglucosamine", 24139,    "N-acetylglucosamine — chitin monomer", "bio"),

    # --- Biology 2c: Lipids across classes ---
    ("glycerol",            753,      "Glycerol (C3H8O3)", "bio"),
    ("palmitic_acid",       985,      "Palmitic acid — saturated fatty acid", "bio"),
    ("oleic_acid",          445639,   "Oleic acid — unsaturated fatty acid", "bio"),
    ("tributyrin",          6050,     "Triglyceride (fat / oil)", "bio"),
    ("phospholipid",        12114857, "Phospholipid (phosphatidylcholine)", "bio"),
    ("cholesterol",         5997,     "Cholesterol (steroid)", "bio"),
    ("testosterone",        6013,     "Testosterone (steroid hormone)", "bio"),
    ("wax_ester",           61294,    "Wax ester (octyl octanoate)", "bio"),

    # --- Biology 2c: Amino acids ---
    ("glycine",             750,      "Glycine (simplest amino acid)", "bio"),
    ("alanine",             5950,     "Alanine (amino acid)", "bio"),
    ("cysteine",            5862,     "Cysteine (sulfur-containing amino acid)", "bio"),

    # --- Chemistry IGCSE: 2ers (diatomic molecules) ---
    ("h2",                  783,      "Hydrogen (H2)", "chem"),
    ("o2",                  977,      "Oxygen (O2)", "chem"),
    ("n2",                  947,      "Nitrogen (N2)", "chem"),
    ("cl2",                 24526,    "Chlorine (Cl2)", "chem"),
    ("f2",                  24524,    "Fluorine (F2)", "chem"),
    ("hcl",                 313,      "Hydrogen chloride (HCl)", "chem"),
    ("co",                  281,      "Carbon monoxide (CO)", "chem"),
    ("no",                  145068,   "Nitrogen monoxide (NO)", "chem"),

    # --- Chemistry IGCSE: 3ers (triatomic molecules) ---
    ("h2o",                 962,      "Water (H2O)", "chem"),
    ("co2",                 280,      "Carbon dioxide (CO2)", "chem"),
    ("so2",                 1119,     "Sulfur dioxide (SO2)", "chem"),
    ("no2",                 3032552,  "Nitrogen dioxide (NO2)", "chem"),
    ("o3",                  24823,    "Ozone (O3)", "chem"),
    ("h2s",                 402,      "Hydrogen sulfide (H2S)", "chem"),

    # --- Chemistry IGCSE: 4ers ---
    ("nh3",                 222,      "Ammonia (NH3)", "chem"),
    ("so3",                 24682,    "Sulfur trioxide (SO3)", "chem"),
    ("h2o2",                784,      "Hydrogen peroxide (H2O2)", "chem"),
    ("ch2o",                712,      "Methanal (HCHO)", "chem"),

    # --- Chemistry IGCSE: 5ers ---
    ("ch4",                 297,      "Methane (CH4)", "chem"),
    ("ccl4",                5943,     "Tetrachloromethane (CCl4)", "chem"),
    ("hno3",                944,      "Nitric acid (HNO3)", "chem"),
    ("ch3cl",               6327,     "Chloromethane (CH3Cl)", "chem"),

    # --- Chemistry IGCSE: 6ers and larger ---
    ("c2h4",                6325,     "Ethene (C2H4)", "chem"),
    ("c2h6",                6324,     "Ethane (C2H6)", "chem"),
    ("h2so4",               1118,     "Sulfuric acid (H2SO4)", "chem"),
    ("c2h5oh",              702,      "Ethanol (C2H5OH)", "chem"),
    ("ch3cooh",             176,      "Ethanoic acid (CH3COOH)", "chem"),
]

# (slug, pdb_id, human_title)
PDB_PROTEINS = [
    ("haemoglobin",  "4hhb", "Haemoglobin (4HHB)"),
    ("amylase",      "1smd", "Salivary amylase (1SMD)"),
    ("antibody",     "1igt", "IgG antibody (1IGT)"),
    ("insulin",      "4ins", "Insulin (4INS)"),
    ("collagen",     "1bkv", "Collagen triple helix (1BKV)"),
    ("keratin",      "3tnu", "Keratin coiled-coil (3TNU)"),
    ("catalase",     "1dgf", "Catalase enzyme (1DGF)"),
    ("rubisco",      "8ruc", "RuBisCO enzyme (8RUC)"),
    ("gfp",          "1ema", "Green fluorescent protein (1EMA)"),
    ("aquaporin",    "1j4n", "Aquaporin water channel (1J4N)"),
    ("myoglobin",    "1mbn", "Myoglobin (1MBN)"),
    ("atp_synthase", "6zpo", "ATP synthase (6ZPO)"),
]


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "CakebreadScience/1.0"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.read()


def parse_sdf(txt: str):
    lines = txt.splitlines()
    n_atoms = int(lines[3][0:3])
    n_bonds = int(lines[3][3:6])
    atoms = [
        [float(lines[i][0:10]), float(lines[i][10:20]), float(lines[i][20:30]), lines[i][31:34].strip()]
        for i in range(4, 4 + n_atoms)
    ]
    bonds = [
        (int(lines[i][0:3]) - 1, int(lines[i][3:6]) - 1, int(lines[i][6:9]))
        for i in range(4 + n_atoms, 4 + n_atoms + n_bonds)
    ]
    return atoms, bonds


def pca_orient(atoms):
    n = len(atoms)
    cx = sum(a[0] for a in atoms) / n
    cy = sum(a[1] for a in atoms) / n
    cz = sum(a[2] for a in atoms) / n
    pts = [[a[0] - cx, a[1] - cy, a[2] - cz] for a in atoms]

    if n == 2:
        dx, dy, dz = pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]
        L = math.sqrt(dx * dx + dy * dy + dz * dz) or 1.0
        # Place diatomic horizontally with slight pleasant 10-deg tilt
        ang = math.radians(10)
        return [
            (-0.5 * L * math.cos(ang), -0.5 * L * math.sin(ang), 0.0, atoms[0][3]),
            (0.5 * L * math.cos(ang), 0.5 * L * math.sin(ang), 0.0, atoms[1][3]),
        ]

    C = [[0.0] * 3 for _ in range(3)]
    for x, y, z in pts:
        v = (x, y, z)
        for i in range(3):
            for j in range(3):
                C[i][j] += v[i] * v[j]
    V = [[1.0 if i == j else 0.0 for j in range(3)] for i in range(3)]
    A = [r[:] for r in C]
    for _ in range(35):
        p, q, mx = 0, 1, abs(A[0][1])
        for i, j in ((0, 2), (1, 2)):
            if abs(A[i][j]) > mx:
                mx = abs(A[i][j])
                p, q = i, j
        if mx < 1e-10:
            break
        th = 0.5 * math.atan2(2 * A[p][q], A[q][q] - A[p][p])
        c, s = math.cos(th), math.sin(th)
        for i in range(3):
            if i != p and i != q:
                aip, aiq = A[i][p], A[i][q]
                A[i][p] = A[p][i] = c * aip - s * aiq
                A[i][q] = A[q][i] = s * aip + c * aiq
        app, aqq, apq = A[p][p], A[q][q], A[p][q]
        A[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq
        A[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq
        A[p][q] = A[q][p] = 0.0
        for i in range(3):
            vip, viq = V[i][p], V[i][q]
            V[i][p] = c * vip - s * viq
            V[i][q] = s * vip + c * viq

    eigs = sorted([(A[i][i], [V[0][i], V[1][i], V[2][i]]) for i in range(3)], key=lambda t: -t[0])
    ax, ay, az = eigs[0][1], eigs[1][1], eigs[2][1]
    t1, t2 = (math.radians(14), math.radians(10)) if n >= 6 else (math.radians(16), math.radians(14))
    out_pts = []
    for p, a in zip(pts, atoms):
        rx = p[0] * ax[0] + p[1] * ax[1] + p[2] * ax[2]
        ry = p[0] * ay[0] + p[1] * ay[1] + p[2] * ay[2]
        rz = p[0] * az[0] + p[1] * az[1] + p[2] * az[2]
        ry2 = ry * math.cos(t1) - rz * math.sin(t1)
        rz2 = ry * math.sin(t1) + rz * math.cos(t1)
        rx3 = rx * math.cos(t2) + rz2 * math.sin(t2)
        rz3 = -rx * math.sin(t2) + rz2 * math.cos(t2)
        out_pts.append((rx3, -ry2, rz3, a[3]))
    return out_pts


def render_svg(atoms, bonds, title: str, uid: str, w: int = 480, h: int = 300, pad: int = 36) -> str:
    pts = pca_orient(atoms)
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    zs = [p[2] for p in pts]
    minx, maxx = min(xs), max(xs)
    miny, maxy = min(ys), max(ys)

    # Generous scale for small 2-6 atom molecules so they read boldly on a classroom projector
    n = len(atoms)
    max_scale = 92.0 if n <= 5 else (76.0 if n <= 10 else 64.0)
    span_x = max(maxx - minx, 1.35)
    span_y = max(maxy - miny, 1.15)
    scale = min((w - 2 * pad) / span_x, (h - 2 * pad) / span_y, max_scale)
    cx, cy = (minx + maxx) / 2.0, (miny + maxy) / 2.0

    p2 = [(w / 2.0 + (p[0] - cx) * scale, h / 2.0 + (p[1] - cy) * scale, p[2]) for p in pts]
    r_unit = max(11.0, min(38.0 if n <= 5 else 27.0, scale * (0.46 if n <= 5 else 0.44)))
    bond_w = max(3.0, min(9.0 if n <= 5 else 6.8, r_unit * 0.27))

    els = sorted(set(a[3] for a in atoms))
    defs = []
    for el in els:
        mid, hi, dk, _ = CPK.get(el, ("#9c27b0", "#d05ce3", "#6a0080", 0.7))
        defs.append(
            f'<radialGradient id="m_{uid}_{el}" cx="33%" cy="28%" r="68%">'
            f'<stop offset="0%" stop-color="{hi}"/>'
            f'<stop offset="52%" stop-color="{mid}"/>'
            f'<stop offset="100%" stop-color="{dk}"/>'
            f"</radialGradient>"
        )

    items = []
    for a1, a2, order in bonds:
        x1, y1, z1 = p2[a1]
        x2, y2, z2 = p2[a2]
        zm = (z1 + z2) / 2.0 - 0.05
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / L, dx / L
        if order == 1:
            offs = [0.0]
        elif order == 2:
            offs = [-bond_w * 0.76, bond_w * 0.76]
        else:
            offs = [-bond_w * 1.18, 0.0, bond_w * 1.18]
        seg = []
        for o in offs:
            seg.append(
                f'<line x1="{x1 + nx * o:.1f}" y1="{y1 + ny * o:.1f}" '
                f'x2="{x2 + nx * o:.1f}" y2="{y2 + ny * o:.1f}" '
                f'stroke="#232830" stroke-width="{bond_w + 2.2:.1f}" stroke-linecap="round"/>'
            )
            seg.append(
                f'<line x1="{x1 + nx * o:.1f}" y1="{y1 + ny * o:.1f}" '
                f'x2="{x2 + nx * o:.1f}" y2="{y2 + ny * o:.1f}" '
                f'stroke="#dde2e9" stroke-width="{bond_w:.1f}" stroke-linecap="round"/>'
            )
        items.append((zm, "".join(seg)))

    zmin, zmax = min(zs), max(zs)
    zspan = max(zmax - zmin, 1e-4)
    for idx, (x, y, z) in enumerate(p2):
        el = pts[idx][3]
        _, _, _, rfac = CPK.get(el, ("#9c27b0", "#d05ce3", "#6a0080", 0.7))
        depth_k = 0.91 + 0.16 * ((z - zmin) / zspan)
        rad = r_unit * rfac * depth_k
        sw = 2.0 if n <= 5 else 1.5
        items.append(
            (z, f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad:.1f}" fill="url(#m_{uid}_{el})" stroke="#1f2937" stroke-width="{sw}"/>')
        )

    items.sort(key=lambda t: t[0])
    safe_title = title.replace("&", "&amp;").replace("<", "&lt;")
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{safe_title}">'
        f"<title>{safe_title}</title>"
        f'<defs>{"".join(defs)}</defs>'
        + "".join(it[1] for it in items)
        + "</svg>"
    )


def strip_pdbe_axes_and_crop(img: Image.Image, target_w: int = 720, target_h: int = 560) -> Image.Image:
    """Remove the isolated bottom-left XYZ axes gizmo from PDBe 800x800 PNGs and tightly frame the protein."""
    im = img.convert("RGBA")
    W, H = im.size
    px = im.load()

    # The PDBe XYZ gizmo always lives near bottom-left (approx x=25..135, y=665..775)
    # Flood-fill only the connected non-transparent component(s) seeded inside that small bottom-left box
    # AND whose bounding box stays completely inside x < 165, y > 635 (so we NEVER touch the protein!).
    visited = set()
    for sx in range(0, min(145, W)):
        for sy in range(max(0, H - 145), H):
            if (sx, sy) in visited or px[sx, sy][3] < 10:
                continue
            q = deque([(sx, sy)])
            comp = []
            visited.add((sx, sy))
            max_x, min_y = sx, sy
            while q:
                x, y = q.popleft()
                comp.append((x, y))
                if x > max_x:
                    max_x = x
                if y < min_y:
                    min_y = y
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < W and 0 <= ny < H and (nx, ny) not in visited and px[nx, ny][3] >= 10:
                        visited.add((nx, ny))
                        q.append((nx, ny))
            # Only erase if this component is strictly confined to the tiny corner gizmo zone
            if max_x < 175 and min_y > H - 175 and len(comp) < 9000:
                for x, y in comp:
                    px[x, y] = (0, 0, 0, 0)

    # Tight crop to remaining opaque protein bounds + clean padding onto uniform canvas
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    cw, ch = im.size
    pad = 24
    scale = min((target_w - 2 * pad) / max(cw, 1), (target_h - 2 * pad) / max(ch, 1))
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    canvas.paste(resized, ((target_w - nw) // 2, (target_h - nh) // 2), resized)
    return canvas


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="Rebuild existing files")
    ap.add_argument("--only", choices=["all", "bio", "chem", "pdb"], default="all")
    args = ap.parse_args()

    OUT_SVG.mkdir(parents=True, exist_ok=True)
    OUT_PDB.mkdir(parents=True, exist_ok=True)

    if args.only in ("all", "bio", "chem"):
        for slug, cid, title, grp in SMALL_MOLS:
            if args.only in ("bio", "chem") and grp != args.only:
                continue
            dest = OUT_SVG / f"{slug}.svg"
            if dest.exists() and not args.force:
                continue
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/SDF?record_type=3d"
            try:
                txt = fetch(url).decode("utf-8")
            except Exception:
                # Fallback to 2D if PubChem omits 3D conformer
                url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/SDF?record_type=2d"
                txt = fetch(url).decode("utf-8")
            atoms, bonds = parse_sdf(txt)
            svg = render_svg(atoms, bonds, title=title, uid=slug)
            dest.write_text(svg, encoding="utf-8")
            print(f"SVG  {slug:22s} cid={cid:<9d} atoms={len(atoms):2d} ({len(svg)} B)")

    if args.only in ("all", "bio", "pdb"):
        import io
        for slug, pdb, title in PDB_PROTEINS:
            dest = OUT_PDB / f"{slug}.webp"
            if dest.exists() and not args.force:
                continue
            data = None
            for suf in (
                "assembly_1_chemically_distinct_molecules_front_image-800x800.png",
                "deposited_chain_front_image-800x800.png",
            ):
                try:
                    data = fetch(f"https://www.ebi.ac.uk/pdbe/static/entry/{pdb}_{suf}")
                    break
                except Exception:
                    continue
            if not data:
                print(f"ERR  {slug} ({pdb})", file=sys.stderr)
                continue
            im = Image.open(io.BytesIO(data))
            clean = strip_pdbe_axes_and_crop(im)
            clean.save(dest, "WEBP", quality=90, method=6)
            print(f"PDB  {slug:14s} ({pdb}) -> {dest.stat().st_size} B")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
