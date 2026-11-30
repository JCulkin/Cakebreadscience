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

# (slug, pdb_id, human_title, rotate_deg_ccw)
PDB_PROTEINS = [
    ("haemoglobin",  "4hhb", "Haemoglobin (4HHB)", 0),
    ("amylase",      "1smd", "Salivary amylase (1SMD)", 0),
    ("antibody",     "1igt", "IgG antibody (1IGT)", 0),
    ("insulin",      "4ins", "Insulin (4INS)", 0),
    ("collagen",     "1bkv", "Collagen triple helix (1BKV)", 0),
    ("keratin",      "3tnu", "Keratin coiled-coil (3TNU)", 0),
    ("catalase",     "1dgf", "Catalase enzyme (1DGF)", 0),
    ("rubisco",      "8ruc", "RuBisCO enzyme (8RUC)", 0),
    ("gfp",          "1ema", "Green fluorescent protein (1EMA)", 0),
    ("aquaporin",    "1j4n", "Aquaporin water channel (1J4N)", 0),
    ("myoglobin",    "1mbn", "Myoglobin (1MBN)", 0),
    ("atp_synthase", "6zpo", "ATP synthase (6ZPO)", 0),
    # --- Additional IGCSE named enzymes & blood proteins + iconic cellular machines ---
    ("pepsin",       "4pep", "Pepsin stomach protease (4PEP)", 0),
    ("trypsin",      "2ptn", "Trypsin gut protease (2PTN)", 0),
    ("lipase",       "1lpa", "Pancreatic lipase (1LPA)", 0),
    ("maltase",      "2qm8", "Maltase enzyme (2QM8)", 0),
    ("fibrinogen",   "3ghg", "Fibrinogen blood-clotting fibre (3GHG)", 0),
    ("kinesin",      "3kin", "Kinesin walking motor protein (3KIN)", 0),
    ("groel_groes",  "1aon", "GroEL-GroES chaperonin bucket (1AON)", -90),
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


def orient_ring_horizontal(atoms, c4_idx: int, c1_idx: int, o5_idx: int):
    """Orient a pyranose ring so C4->C1 lies along +X and O5 sits above (+Y in 3D -> up in SVG)."""
    def sub(a, b):
        return (a[0] - b[0], a[1] - b[1], a[2] - b[2])
    def dot(a, b):
        return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]
    def cross(a, b):
        return (a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0])
    def norm(v):
        L = math.sqrt(dot(v, v)) or 1.0
        return (v[0]/L, v[1]/L, v[2]/L)

    n = len(atoms)
    cx = sum(a[0] for a in atoms) / n
    cy = sum(a[1] for a in atoms) / n
    cz = sum(a[2] for a in atoms) / n

    u = norm(sub(atoms[c1_idx], atoms[c4_idx]))
    mid = tuple(0.5 * (atoms[c1_idx][k] + atoms[c4_idx][k]) for k in range(3))
    v_raw = sub(atoms[o5_idx], mid)
    proj = dot(v_raw, u)
    v = norm((v_raw[0] - proj*u[0], v_raw[1] - proj*u[1], v_raw[2] - proj*u[2]))
    w = norm(cross(u, v))

    # Gentle 3D chair tilt so the ring + substituents read clearly in 3D
    t1, t2 = math.radians(18), math.radians(8)
    out = []
    for a in atoms:
        p = (a[0] - cx, a[1] - cy, a[2] - cz)
        rx, ry, rz = dot(p, u), dot(p, v), dot(p, w)
        ry2 = ry * math.cos(t1) - rz * math.sin(t1)
        rz2 = ry * math.sin(t1) + rz * math.cos(t1)
        rx3 = rx * math.cos(t2) + rz2 * math.sin(t2)
        rz3 = -rx * math.sin(t2) + rz2 * math.cos(t2)
        out.append((rx3, -ry2, rz3, a[3]))
    return out


def render_polymer_context(atoms, bonds, c4_idx: int, c1_idx: int, o5_idx: int, mode: str, title: str, uid: str) -> str:
    """Render a bold 3D CPK carbohydrate unit emerging from a faded massive polymer structure."""
    W, H = 760, 250
    base_pts = orient_ring_horizontal(atoms, c4_idx, c1_idx, o5_idx)

    els = sorted(set(a[3] for a in atoms) | {"O"})
    defs = [
        f'<radialGradient id="halo_{uid}" cx="50%" cy="50%" r="50%">'
        f'<stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>'
        f'<stop offset="58%" stop-color="#ffffff" stop-opacity="0.86"/>'
        f'<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>'
        f"</radialGradient>"
    ]
    for el in els:
        mid, hi, dk, _ = CPK.get(el, ("#9c27b0", "#d05ce3", "#6a0080", 0.7))
        defs.append(
            f'<radialGradient id="p_{uid}_{el}" cx="33%" cy="28%" r="68%">'
            f'<stop offset="0%" stop-color="{hi}"/>'
            f'<stop offset="52%" stop-color="{mid}"/>'
            f'<stop offset="100%" stop-color="{dk}"/>'
            f"</radialGradient>"
        )

    def draw_unit(cx, cy, scale, angle_deg=0.0, flip_y=False, opacity=1.0, is_hero=False):
        ang = math.radians(angle_deg)
        ca, sa = math.cos(ang), math.sin(ang)
        pts2 = []
        for x, y, z, el in base_pts:
            yy = -y if flip_y else y
            rx = x * ca - yy * sa
            ry = x * sa + yy * ca
            pts2.append((cx + rx * scale, cy + ry * scale, z, el))
        zs = [p[2] for p in pts2]
        zmin, zmax = min(zs), max(zs)
        zspan = max(zmax - zmin, 1e-4)
        r_unit = scale * (0.44 if is_hero else 0.42)
        bond_w = max(2.2, r_unit * (0.28 if is_hero else 0.26))

        items = []
        for a1, a2, order in bonds:
            x1, y1, z1, _ = pts2[a1]
            x2, y2, z2, _ = pts2[a2]
            zm = (z1 + z2) / 2.0 - 0.05
            dx, dy = x2 - x1, y2 - y1
            L = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / L, dx / L
            offs = [0.0] if order == 1 else ([-bond_w * 0.75, bond_w * 0.75] if order == 2 else [-bond_w, 0.0, bond_w])
            seg = []
            for o in offs:
                seg.append(
                    f'<line x1="{x1 + nx*o:.1f}" y1="{y1 + ny*o:.1f}" x2="{x2 + nx*o:.1f}" y2="{y2 + ny*o:.1f}" '
                    f'stroke="#232830" stroke-width="{bond_w + (2.0 if is_hero else 1.4):.1f}" stroke-linecap="round"/>'
                )
                seg.append(
                    f'<line x1="{x1 + nx*o:.1f}" y1="{y1 + ny*o:.1f}" x2="{x2 + nx*o:.1f}" y2="{y2 + ny*o:.1f}" '
                    f'stroke="#dde2e9" stroke-width="{bond_w:.1f}" stroke-linecap="round"/>'
                )
            items.append((zm, "".join(seg)))

        for x, y, z, el in pts2:
            _, _, _, rfac = CPK.get(el, ("#9c27b0", "#d05ce3", "#6a0080", 0.7))
            depth_k = 0.91 + 0.16 * ((z - zmin) / zspan)
            rad = r_unit * rfac * depth_k
            sw = 1.9 if is_hero else 1.15
            items.append(
                (z, f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad:.1f}" fill="url(#p_{uid}_{el})" stroke="#1f2937" stroke-width="{sw}"/>')
            )
        items.sort(key=lambda t: t[0])
        body = "".join(it[1] for it in items)
        if opacity < 0.99:
            return f'<g opacity="{opacity:.2f}">{body}</g>'
        return f"<g>{body}</g>"

    def bridge(p1, p2, opacity=0.35, w=5.0, accent_o=False):
        mx, my = (p1[0] + p2[0]) / 2.0, (p1[1] + p2[1]) / 2.0
        out = [
            f'<g opacity="{opacity:.2f}">'
            f'<line x1="{p1[0]:.1f}" y1="{p1[1]:.1f}" x2="{p2[0]:.1f}" y2="{p2[1]:.1f}" stroke="#232830" stroke-width="{w+2.0:.1f}" stroke-linecap="round"/>'
            f'<line x1="{p1[0]:.1f}" y1="{p1[1]:.1f}" x2="{p2[0]:.1f}" y2="{p2[1]:.1f}" stroke="#dde2e9" stroke-width="{w:.1f}" stroke-linecap="round"/>'
        ]
        if accent_o:
            out.append(f'<circle cx="{mx:.1f}" cy="{my:.1f}" r="{w*1.35:.1f}" fill="url(#p_{uid}_O)" stroke="#1f2937" stroke-width="1.5"/>')
        out.append("</g>")
        return "".join(out)

    layers = []

    if mode == "starch":
        # Massive helical coil sweeping full-width across 760x250: faded back loops + faded front loops + bold hero centre
        layers.append(
            '<path d="M-15,186 C65,30 185,30 250,126 C315,222 445,222 510,126 C575,30 695,30 775,182" '
            'fill="none" stroke="#e65100" stroke-width="14" stroke-linecap="round" opacity="0.09"/>'
        )
        # Back-side coil turns (deep faded)
        back_nodes = [
            (72, 62, -24, 16.5, 0.15),
            (164, 58, 22, 16.5, 0.16),
            (256, 118, 40, 16.5, 0.15),
            (504, 118, -40, 16.5, 0.15),
            (596, 58, -22, 16.5, 0.16),
            (688, 62, 24, 16.5, 0.15),
        ]
        for i in range(len(back_nodes) - 1):
            if i == 2:
                continue
            layers.append(bridge((back_nodes[i][0], back_nodes[i][1]), (back_nodes[i+1][0], back_nodes[i+1][1]), opacity=0.15, w=3.6))
        for cx, cy, ang, sc, op in back_nodes:
            layers.append(draw_unit(cx, cy, sc, ang, False, op, False))

        # Front sweeping coil arc passing right through hero centre (380, 134)
        front_left = [
            (24, 184, -34, 18.0, 0.17),
            (120, 152, -18, 19.5, 0.23),
            (236, 146, -6, 21.0, 0.30),
        ]
        front_right = [
            (524, 146, 6, 21.0, 0.30),
            (640, 152, 18, 19.5, 0.23),
            (736, 184, 34, 18.0, 0.17),
        ]
        arc_pts = [(n[0], n[1]) for n in front_left] + [(380, 134)] + [(n[0], n[1]) for n in front_right]
        for i in range(len(arc_pts) - 1):
            is_near = i in (2, 3)
            layers.append(bridge(arc_pts[i], arc_pts[i+1], opacity=(0.55 if is_near else 0.24), w=(4.8 if is_near else 3.8), accent_o=is_near))
        for cx, cy, ang, sc, op in front_left + front_right:
            layers.append(draw_unit(cx, cy, sc, ang, False, op, False))

        # Soft separation halo + HERO glucose unit standing boldly out of the coil
        layers.append(f'<ellipse cx="380" cy="134" rx="116" ry="82" fill="url(#halo_{uid})"/>')
        layers.append(bridge((294, 141), (325, 137), opacity=0.94, w=5.4, accent_o=True))
        layers.append(bridge((435, 137), (466, 141), opacity=0.94, w=5.4, accent_o=True))
        layers.append(draw_unit(380, 134, 28.0, 0.0, False, 1.0, True))

    elif mode == "glycogen":
        # Heavily branched tree of alpha-glucose across 760x250
        layers.append(
            '<path d="M0,180 Q380,164 760,182 M235,170 Q278,94 342,38 M380,162 Q462,92 568,42 M512,168 Q604,124 720,96 M195,172 Q125,104 52,66" '
            'fill="none" stroke="#c0611b" stroke-width="10" stroke-linecap="round" opacity="0.09"/>'
        )
        outer = [
            (58, 66, 32, 15.5, 0.15), (150, 114, 30, 16.5, 0.20),
            (262, 94, -44, 16.0, 0.18), (332, 40, -38, 15.0, 0.14),
            (468, 96, -34, 19.5, 0.29), (566, 50, -24, 17.5, 0.21), (664, 36, -12, 15.5, 0.15),
            (614, 126, -20, 16.5, 0.18), (710, 102, -14, 15.0, 0.14),
            (278, 222, 22, 15.5, 0.15), (484, 222, -22, 15.5, 0.15),
        ]
        trunk = [
            (38, 182, -8, 16.5, 0.16),
            (140, 174, -5, 18.5, 0.23),
            (244, 168, -2, 20.5, 0.29),
            (516, 168, 3, 20.5, 0.29),
            (620, 174, 5, 18.5, 0.23),
            (722, 182, 8, 16.5, 0.16),
        ]
        edges = [
            ((38, 182), (140, 174), 0.19), ((140, 174), (244, 168), 0.26),
            ((516, 168), (620, 174), 0.26), ((620, 174), (722, 182), 0.19),
            ((140, 174), (150, 114), 0.20), ((150, 114), (58, 66), 0.15),
            ((244, 168), (262, 94), 0.19), ((262, 94), (332, 40), 0.15),
            ((468, 96), (566, 50), 0.24), ((566, 50), (664, 36), 0.17),
            ((516, 168), (614, 126), 0.19), ((614, 126), (710, 102), 0.15),
            ((244, 168), (278, 222), 0.16), ((516, 168), (484, 222), 0.16),
        ]
        for a, b, op in edges:
            layers.append(bridge(a, b, opacity=op, w=3.6))
        for cx, cy, ang, sc, op in outer + trunk:
            layers.append(draw_unit(cx, cy, sc, ang, False, op, False))

        layers.append(f'<ellipse cx="380" cy="158" rx="112" ry="78" fill="url(#halo_{uid})"/>')
        layers.append(bridge((296, 164), (326, 161), opacity=0.94, w=5.2, accent_o=True))
        layers.append(bridge((434, 161), (464, 164), opacity=0.94, w=5.2, accent_o=True))
        layers.append(bridge((408, 118), (438, 104), opacity=0.94, w=5.2, accent_o=True))
        layers.append(draw_unit(380, 158, 27.0, 0.0, False, 1.0, True))

    elif mode in ("cellulose", "chitin"):
        is_chitin = mode == "chitin"
        accent = "#6a1b9a" if is_chitin else "#5a7d1f"
        for yband in (42, 125, 208):
            layers.append(f'<line x1="0" y1="{yband}" x2="{W}" y2="{yband}" stroke="{accent}" stroke-width="10" opacity="0.06"/>')
        for hx in (96, 238, 380, 522, 664):
            layers.append(
                f'<line x1="{hx}" y1="70" x2="{hx}" y2="96" stroke="{accent}" stroke-width="3" stroke-dasharray="5 5" opacity="0.28"/>'
                f'<line x1="{hx}" y1="154" x2="{hx}" y2="180" stroke="{accent}" stroke-width="3" stroke-dasharray="5 5" opacity="0.28"/>'
            )

        xs_outer = [44, 178, 312, 448, 582, 716]
        sc_outer = 14.5 if is_chitin else 17.0
        for row_idx, ry in enumerate((42, 208)):
            for i in range(len(xs_outer) - 1):
                layers.append(bridge((xs_outer[i], ry), (xs_outer[i+1], ry), opacity=0.17, w=3.2))
            for i, x in enumerate(xs_outer):
                layers.append(draw_unit(x, ry, sc_outer, 0.0, ((i + row_idx) % 2 == 1), 0.18, False))

        xs_mid_l = [(54, 0.19), (206, 0.30)]
        xs_mid_r = [(554, 0.30), (706, 0.19)]
        sc_mid = 17.5 if is_chitin else 20.5
        layers.append(bridge((54, 125), (206, 125), opacity=0.25, w=3.8))
        layers.append(bridge((554, 125), (706, 125), opacity=0.25, w=3.8))
        for idx, (x, op) in enumerate(xs_mid_l):
            layers.append(draw_unit(x, 125, sc_mid, 0.0, (idx % 2 == 1), op, False))
        for idx, (x, op) in enumerate(xs_mid_r):
            layers.append(draw_unit(x, 125, sc_mid, 0.0, (idx % 2 == 0), op, False))

        layers.append(f'<ellipse cx="380" cy="125" rx="124" ry="72" fill="url(#halo_{uid})"/>')
        layers.append(bridge((276, 125), (320, 125), opacity=0.94, w=5.2, accent_o=True))
        layers.append(bridge((440, 125), (484, 125), opacity=0.94, w=5.2, accent_o=True))
        layers.append(draw_unit(380, 125, (23.5 if is_chitin else 27.5), 0.0, False, 1.0, True))

    safe_title = title.replace("&", "&amp;").replace("<", "&lt;")
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{safe_title}">'
        f"<title>{safe_title}</title>"
        f'<defs>{"".join(defs)}</defs>'
        + "".join(layers)
        + "</svg>"
    )


def strip_pdbe_axes_and_crop(img: Image.Image, target_w: int = 720, target_h: int = 560, rotate_deg: int = 0) -> Image.Image:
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
    if rotate_deg:
        im = im.rotate(rotate_deg, expand=True, resample=Image.Resampling.BICUBIC)
        bbox2 = im.getbbox()
        if bbox2:
            im = im.crop(bbox2)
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
    ap.add_argument("--only", choices=["all", "bio", "chem", "pdb", "poly"], default="all")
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

    if args.only in ("all", "bio", "poly"):
        # Contextual carbohydrate polymer SVGs: 1 bold monomer emerging from faded massive structure
        poly_specs = [
            ("starch_context",    5793,  6, 10, 0, "starch",    "Starch (amylose): bold glucose unit in a coiled helical chain"),
            ("glycogen_context",  5793,  6, 10, 0, "glycogen",  "Glycogen: bold glucose unit at a branch hub of a branched network"),
            ("cellulose_context", 5793,  6, 10, 0, "cellulose", "Cellulose: bold glucose unit in straight parallel stacked fibres"),
            ("chitin_context",    24139, 9, 11, 0, "chitin",    "Chitin: bold N-acetylglucosamine unit in straight parallel fibres"),
        ]
        cache = {}
        for slug, cid, c4, c1, o5, mode, title in poly_specs:
            dest = OUT_SVG / f"{slug}.svg"
            if dest.exists() and not args.force:
                continue
            if cid not in cache:
                txt = fetch(f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/SDF?record_type=3d").decode("utf-8")
                cache[cid] = parse_sdf(txt)
            atoms, bonds = cache[cid]
            svg = render_polymer_context(atoms, bonds, c4, c1, o5, mode, title, slug)
            dest.write_text(svg, encoding="utf-8")
            print(f"POLY {slug:22s} mode={mode:10s} ({len(svg)} B)")

    if args.only in ("all", "bio", "pdb"):
        import io
        for slug, pdb, title, rot in PDB_PROTEINS:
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
            clean = strip_pdbe_axes_and_crop(im, rotate_deg=rot)
            clean.save(dest, "WEBP", quality=90, method=6)
            print(f"PDB  {slug:14s} ({pdb}) -> {dest.stat().st_size} B")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
