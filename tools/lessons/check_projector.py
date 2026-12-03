#!/usr/bin/env python3
"""Projector readability & overflow audit for Class Slides (1600x900).

Checks rendered slides in headless Chrome to catch back-of-classroom font-size
regressions (<32px primary body/question/table/answer text, <28px secondary
metadata) and vertical/horizontal overflow before commit.

Usage:
  python tools/lessons/check_projector.py biology/2f --slides 19-27 --shots out_dir
"""
import argparse
import http.server
import json
import pathlib
import re
import subprocess
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[2]
CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "google-chrome",
    "chromium",
]


def find_chrome() -> str:
    for c in CHROME_CANDIDATES:
        if pathlib.Path(c).exists():
            return c
    return "google-chrome"


def parse_range(spec: str, total: int) -> list[int]:
    if not spec:
        return list(range(1, total + 1))
    out = []
    for part in spec.split(","):
        part = part.strip()
        if "-" in part:
            a, b = part.split("-", 1)
            out.extend(range(int(a), int(b) + 1))
        else:
            out.append(int(part))
    return [i for i in out if 1 <= i <= total]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("topic", help="Lesson path, e.g. biology/2f")
    ap.add_argument("--slides", default="", help="1-based slide list/ranges, e.g. 19-27")
    ap.add_argument("--min-px", type=float, default=28.0, help="Hard floor for secondary text px at 1600x900 (default 28)")
    ap.add_argument("--min-body-px", type=float, default=32.0, help="Hard floor for primary body/question/table/answer text px (default 32)")
    ap.add_argument("--shots", default="", help="Optional directory to save 1600x900 PNG screenshots")
    args = ap.parse_args()

    subj, code = args.topic.split("/")
    deck_p = ROOT / "lessons" / subj / code / "draft" / "deck.html"
    txt = deck_p.read_text(encoding="utf-8")
    secs = re.findall(r'<section\b[^>]*class="[^"]*\bps\b[^"]*"[^>]*>.*?</section>', txt, re.S)
    secs = [s for s in secs if 'data-auto=' not in s.split('>', 1)[0]]
    scripts = [s for s in re.findall(r'<script\b[^>]*src="([^"]+)"[^>]*></script>', txt)
               if "lesson.js" not in s and "home-link" not in s]
    style_blocks = re.findall(r'<style[^>]*>(.*?)</style>', txt, re.S)
    targets = parse_range(args.slides, len(secs))

    shot_dir = pathlib.Path(args.shots) if args.shots else None
    if shot_dir:
        shot_dir.mkdir(parents=True, exist_ok=True)

    chrome = find_chrome()

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(ROOT), **kw)
        def log_message(self, *a):
            pass

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    failures = 0
    # Continuity guard: a mark-scheme slide must never swap to a different data-img than its Question slide
    q_imgs = {}
    for idx, shtml in enumerate(secs, 1):
        if 'data-comp="examq"' not in shtml:
            continue
        attrs = dict(re.findall(r'(data-[a-z-]+)="([^"]*)"', shtml))
        qid = attrs.get("data-id", "")
        vw = attrs.get("data-view", "")
        img = attrs.get("data-img", "")
        if vw == "question" and qid:
            q_imgs.setdefault(qid, set()).add(img)
    for snum in targets:
        shtml = secs[snum - 1]
        if 'data-comp="examq"' in shtml:
            attrs = dict(re.findall(r'(data-[a-z-]+)="([^"]*)"', shtml))
            qid = attrs.get("data-id", "")
            img = attrs.get("data-img", "")
            if attrs.get("data-view") == "answer" and img and img not in q_imgs.get(qid, set()):
                print(f"S{snum:2d} [FAIL] CONTINUITY: answer slide for {qid} swaps to different data-img={img!r} (question had {sorted(q_imgs.get(qid, set()))})")
                failures += 1
        sc_tags = "\n".join(f'<script src="{s}"></script>' for s in scripts)
        doc = f"""<!DOCTYPE html><html><head><meta charset="UTF-8">
<base href="http://127.0.0.1:{port}/lessons/{subj}/{code}/draft/">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/lessons/assets/lesson.css">
<link rel="stylesheet" href="/lessons/tags.css">
<link rel="stylesheet" href="/lessons/assets/exam-bank.css">
<style>{''.join(style_blocks)}
.dbar,.pbtn,.rvbtn,#rvPanel,#rvPop{{display:none!important}}
body{{margin:0;width:1600px;height:900px;overflow:hidden}}
</style></head>
<body class="subj-{subj}" data-deck-ui="v2">
<div id="deck-src">{shtml}</div>
{sc_tags}
<script src="/lessons/assets/lesson.js"></script>
<script>window.addEventListener('load',function(){{
  Lesson.deck.enter();
  setTimeout(function(){{
    var p=document.querySelector('#stage .ps.cur');
    if(!p) return;
    p.querySelectorAll('[data-s]').forEach(function(e){{e.classList.add('on');}});
    var h=p.querySelector('.hint'); if(h) h.style.display='none';
    var pr=p.getBoundingClientRect();
    var minFs=999, smalls=[], overflows=[], h2Lines=1;
    var h2=p.querySelector('h2');
    if(h2){{ var hr=h2.getBoundingClientRect(); h2Lines=Math.round(hr.height/parseFloat(getComputedStyle(h2).lineHeight||80)); }}
    var w=document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    var n;
    while((n=w.nextNode())){{
      var t=(n.nodeValue||'').trim();
      if(!t) continue;
      var el=n.parentElement;
      if(!el || el.closest('svg,.num,.hint,.stag,.sico,.credit,.mol-credit,.rcr,script,style')) continue;
      if(el.tagName==='SUB'||el.tagName==='SUP') el=el.parentElement;
      var cs=getComputedStyle(el);
      if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0) continue;
      var fs=parseFloat(cs.fontSize)||0;
      if(fs<minFs) minFs=fs;
      var inRefTbl=!!el.closest('.eba-ref-top,.eba-ref-tbl');
      var isPrimary=!inRefTbl && !!el.closest('.ebq-stim,.ebq-part,.eb-slide-tbl,.eba-qtxt,.eba-mp-q,.eba-txt');
      var floor=isPrimary ? {args.min_body_px} : {args.min_px};
      if(fs<floor) smalls.push({{fs:Math.round(fs*10)/10, need:floor, text:t.slice(0,55)}});
      var r=el.getBoundingClientRect();
      if(r.bottom > pr.bottom - 18) overflows.push({{bottom:Math.round(r.bottom-pr.bottom), text:t.slice(0,45)}});
      if(r.right > pr.right - 14) overflows.push({{bottom:Math.round(r.right-pr.right), text:'RIGHT:'+t.slice(0,38)}});
    }}
    p.querySelectorAll('*').forEach(function(el){{
      if(el.closest('svg,.num,.hint,.stag,.sico,script,style')) return;
      var cs=getComputedStyle(el);
      if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0) return;
      var oy=cs.overflowY, ox=cs.overflowX;
      var checkFlexY = el.matches('.eba-spine,.eba-mp-list,.eba-main,.eba-wrap,.ebq-text');
      if((checkFlexY || oy==='hidden'||oy==='clip'||oy==='auto'||oy==='scroll') && el.clientHeight>20 && el.scrollHeight > el.clientHeight + 3){{
        overflows.push({{bottom:Math.round(el.scrollHeight-el.clientHeight), text:(checkFlexY?'FLEX-Y.':'CLIP-Y.')+(el.className||el.tagName).toString().slice(0,30)}});
      }}
      if((ox==='hidden'||ox==='clip'||ox==='auto'||ox==='scroll'||el.matches('.opt,.rule-strip,.pt-item,.box')) && el.clientWidth>20 && el.scrollWidth > el.clientWidth + 4){{
        overflows.push({{bottom:Math.round(el.scrollWidth-el.clientWidth), text:'CLIP-X.'+(el.className||el.tagName).toString().slice(0,30)}});
      }}
    }});
    p.querySelectorAll('.opts,.row,.two,.three').forEach(function(box){{
      var kids=Array.from(box.children).filter(function(c){{
        var cs=getComputedStyle(c);
        return cs.display!=='none'&&cs.visibility!=='hidden'&&parseFloat(cs.opacity)!==0&&cs.position!=='absolute';
      }}).map(function(c){{ return {{el:c, r:c.getBoundingClientRect()}}; }});
      for(var a=0;a<kids.length;a++){{
        for(var b=a+1;b<kids.length;b++){{
          var r1=kids[a].r, r2=kids[b].r;
          var ox=Math.min(r1.right,r2.right)-Math.max(r1.left,r2.left);
          var oy=Math.min(r1.bottom,r2.bottom)-Math.max(r1.top,r2.top);
          if(ox>4 && oy>4){{
            overflows.push({{bottom:Math.round(Math.min(ox,oy)), text:'OVERLAP.'+(kids[a].el.className||kids[a].el.tagName).toString().slice(0,18)+'x'+(kids[b].el.className||kids[b].el.tagName).toString().slice(0,18)}});
          }}
        }}
      }}
    }});
    p.querySelectorAll(':scope > .fig > svg').forEach(function(svg){{
      try {{
        if(svg.closest('[data-comp]')) return;
        var vb=svg.viewBox && svg.viewBox.baseVal;
        var bb=svg.getBBox();
        if(vb && vb.width>800 && bb && bb.width>100){{
          var lGap=bb.x-vb.x, rGap=(vb.x+vb.width)-(bb.x+bb.width);
          if(Math.abs(lGap-rGap) > vb.width*0.15){{
            overflows.push({{bottom:Math.round(Math.abs(lGap-rGap)), text:'OFF-CENTRE-SVG(L='+Math.round(lGap)+',R='+Math.round(rGap)+')'}});
          }}
        }}
      }} catch(e){{}}
    }});
    var out=document.createElement('pre');
    out.id='__audit';
    out.textContent=JSON.stringify({{minFs:Math.round(minFs*10)/10, h2Lines:h2Lines, smalls:smalls, overflows:overflows}});
    document.body.appendChild(out);
  }}, 550);
}});</script></body></html>"""
        tmp = ROOT / f"_tmp_aud_{subj}_{code}_{snum}.html"
        tmp.write_text(doc, encoding="utf-8")
        try:
            url = f"http://127.0.0.1:{port}/_tmp_aud_{subj}_{code}_{snum}.html"
            if shot_dir:
                out_png = shot_dir / f"{subj}_{code}_s{snum}.png"
                subprocess.run([chrome, "--headless=new", "--disable-gpu", "--window-size=1600,900",
                                "--virtual-time-budget=3500", f"--screenshot={out_png}", url],
                               check=True, capture_output=True)
            dom = subprocess.run([chrome, "--headless=new", "--disable-gpu", "--window-size=1600,900",
                                  "--virtual-time-budget=3500", "--dump-dom", url],
                                 check=True, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
            m = re.search(r'<pre id="__audit">(.*?)</pre>', dom, re.S)
            if not m:
                print(f"S{snum:2d}: AUDIT MISSING")
                failures += 1
                continue
            info = json.loads(m.group(1).replace("&quot;", '"').replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">"))
            ok = (not info["smalls"]) and (not info["overflows"]) and info["h2Lines"] <= 1
            status = "PASS" if ok else "FAIL"
            print(f"S{snum:2d} [{status}] minFont={info['minFs']}px  h2Lines={info['h2Lines']}  small={len(info['smalls'])}  overflow={len(info['overflows'])}")
            if not ok:
                failures += 1
                for sm in info["smalls"][:4]:
                    print(f"      SMALL ({sm['fs']}px < {sm['need']}px): {sm['text']}")
                for ov in info["overflows"][:4]:
                    print(f"      OVERFLOW ({ov['bottom']}px): {ov['text']}")
        finally:
            tmp.unlink(missing_ok=True)
    srv.shutdown()
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
