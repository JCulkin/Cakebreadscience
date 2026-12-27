#!/usr/bin/env python3
"""Freeze an approved lesson draft into a dated, permanent version.

usage:  python3 tools/lessons/freeze.py chemistry/1f [--date 2026-11-12]
        python3 tools/lessons/freeze.py --roots        # (re)write every topic's root redirect

What it does
  1. copies lessons/<topic>/draft/  ->  lessons/<topic>/v<date>/
     (without duplicating draft/img/)
  2. syncs only referenced media from draft/img/ into a shared lessons/<topic>/img/
     folder (reusing identical files; hashing filenames on content collision so older frozen
     versions never change) and rewrites img/... refs in v<date>/index.html to ../img/...
  3. snapshots the shared engine (lesson.css, lesson.js, chem.js...) into v<date>/_assets/
     and rewrites the page to use that copy, so later engine changes can't alter a checked version
  4. marks the page checked:  data-status="checked" data-version="<date>"
  5. updates lessons/lessons.json  (status "checked", adds the version)
  6. rewrites lessons/<topic>/index.html to redirect to the newest version
Run from the repo root. Commit the result; never edit a v<date>/ folder afterwards.
"""
import sys, os, re, json, shutil, hashlib, datetime

ROOT = 'lessons'
ASSET_URL = '/lessons/assets/'
SHARED_JS = {'diagrams.js', 'cells.js', 'diagq.js', 'spec.js'}
IMG_REF_RE = re.compile(r'(?<![/\w.])img/([^\s"\'<>)?#]+)([?#][^\s"\'<>)]*)?')

def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()

def sync_shared_images(topic_dir, draft_img, html):
    """Copy referenced draft/img/ files into <topic>/img/ without duplicating unchanged media."""
    shared_img = os.path.join(topic_dir, 'img')
    mapping = {}
    reused = added = 0
    for m in IMG_REF_RE.finditer(html):
        rel = m.group(1)
        if rel in mapping:
            continue
        src_file = os.path.join(draft_img, *rel.split('/'))
        if not os.path.isfile(src_file):
            continue
        os.makedirs(shared_img, exist_ok=True)
        h = sha256(src_file)
        dst_file = os.path.join(shared_img, *rel.split('/'))
        if os.path.isfile(dst_file):
            if sha256(dst_file) == h:
                mapping[rel] = rel
                reused += 1
            else:
                stem, ext = os.path.splitext(rel)
                hashed = f'{stem}-{h[:8]}{ext}'
                hashed_dst = os.path.join(shared_img, *hashed.split('/'))
                if not os.path.isfile(hashed_dst):
                    os.makedirs(os.path.dirname(hashed_dst), exist_ok=True)
                    shutil.copy2(src_file, hashed_dst)
                    added += 1
                else:
                    reused += 1
                mapping[rel] = hashed
        else:
            os.makedirs(os.path.dirname(dst_file), exist_ok=True)
            shutil.copy2(src_file, dst_file)
            mapping[rel] = rel
            added += 1

    def repl(m):
        rel, suffix = m.group(1), m.group(2) or ''
        return f'../img/{mapping[rel]}{suffix}' if rel in mapping else m.group(0)

    return IMG_REF_RE.sub(repl, html), added, reused

def load():
    return json.load(open(os.path.join(ROOT, 'lessons.json'), encoding='utf-8'))

def save(m):
    m['updated'] = datetime.date.today().isoformat()
    json.dump(m, open(os.path.join(ROOT, 'lessons.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

def find(m, topic):
    subj, code = topic.split('/')
    for s in m['subjects']:
        if s['id'] != subj: continue
        for sec in s['sections']:
            for t in sec['topics']:
                if t['code'] == code: return t
    sys.exit(f'{topic} not found in lessons.json')

def write_root(topic, t):
    vers = sorted(t.get('versions', []))
    # notesLive: newer notes are in draft, but this version still holds earlier teacher-approved notes, so keep them live
    if vers and t.get('split') and t.get('studentStatus') == 'draft' and not t.get('notesLive'):
        live_target = f'v{vers[-1]}/deck.html'
        stg_target = f'v{vers[-1]}/'
        html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="robots" content="noindex, nofollow">
<title>{t["code"]} {t["title"]} · Cakebread Science</title><meta http-equiv="refresh" content="0; url={live_target}">
<script>location.replace((/^(www\\.)?cakebreadscience\\.com$/i.test(location.hostname)?'{live_target}':'{stg_target}')+location.search+location.hash)</script></head>
<body><p><a href="{live_target}">{t["code"]} {t["title"]}</a></p></body></html>
'''
    else:
        target = f'v{vers[-1]}/' if vers else 'draft/'
        html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="robots" content="noindex, nofollow">
<title>{t["code"]} {t["title"]} · Cakebread Science</title><meta http-equiv="refresh" content="0; url={target}">
<script>location.replace('{target}'+location.search+location.hash)</script></head>
<body><p><a href="{target}">{t["code"]} {t["title"]}</a></p></body></html>
'''
    open(os.path.join(ROOT, topic, 'index.html'), 'w', encoding='utf-8').write(html)

def freeze(topic, date, deck_only=False, notes_only=False):
    topic_dir = os.path.join(ROOT, topic)
    src = os.path.join(topic_dir, 'draft'); dst = os.path.join(topic_dir, 'v' + date)
    if not os.path.isdir(src): sys.exit(f'no draft at {src}')
    if os.path.exists(dst): sys.exit(f'{dst} already exists: versions are permanent; use another --date')
    m = load(); t = find(m, topic)
    prev_vers = sorted(t.get('versions', []))
    prev_dir = os.path.join(topic_dir, 'v' + prev_vers[-1]) if ((deck_only or notes_only) and prev_vers) else None
    shutil.copytree(src, dst, ignore=shutil.ignore_patterns('img'))
    if deck_only and prev_dir and os.path.isfile(os.path.join(prev_dir, 'index.html')):
        prev_idx = open(os.path.join(prev_dir, 'index.html'), encoding='utf-8').read()
        if "location.hash==='#present'" not in prev_idx:
            redir = "<script>if(location.hash==='#present')location.replace('deck.html'+location.search+'#present');</script>\n"
            prev_idx = re.sub(r'(</title>\s*)', r'\1' + redir, prev_idx, count=1, flags=re.I)
        open(os.path.join(dst, 'index.html'), 'w', encoding='utf-8').write(prev_idx)
    if notes_only and prev_dir and os.path.isfile(os.path.join(prev_dir, 'deck.html')):
        shutil.copy2(os.path.join(prev_dir, 'deck.html'), os.path.join(dst, 'deck.html'))
    pages = [os.path.join(dst, 'index.html')]
    deck_page = os.path.join(dst, 'deck.html')
    if os.path.isfile(deck_page):
        pages.append(deck_page)
    draft_img = os.path.join(src, 'img')
    added_img = reused_img = 0
    used_set = set()
    contents = []
    for p in pages:
        s = open(p, encoding='utf-8').read()
        is_prev = (deck_only and prev_dir and os.path.basename(p) == 'index.html') or (notes_only and prev_dir and os.path.basename(p) == 'deck.html')
        if not is_prev and os.path.isdir(draft_img):
            s, a_i, r_i = sync_shared_images(topic_dir, draft_img, s)
            added_img += a_i; reused_img += r_i
        used_set.update(f for f in re.findall(re.escape(ASSET_URL) + r'([\w.-]+)(?=["\'\s)?#])', s)
                        if f not in SHARED_JS and os.path.isfile(os.path.join(ROOT, 'assets', f)))
        contents.append((p, s, is_prev))
    used = sorted(used_set)
    assets_dst = os.path.join(dst, '_assets')
    os.makedirs(assets_dst, exist_ok=True)
    if (deck_only or notes_only) and prev_dir and os.path.isdir(os.path.join(prev_dir, '_assets')):
        for f in os.listdir(os.path.join(prev_dir, '_assets')):
            if f in SHARED_JS:
                continue
            src_f = os.path.join(prev_dir, '_assets', f)
            if os.path.isfile(src_f):
                shutil.copy2(src_f, os.path.join(assets_dst, f))
    for f in used: shutil.copy(os.path.join(ROOT, 'assets', f), os.path.join(assets_dst, f))
    for p, s, is_prev in contents:
        if not is_prev:
            for f in used:
                s = s.replace(ASSET_URL + f, '_assets/' + f)
            # this widget builds its own picture URLs, so point it at the shared img/ folder
            s = re.sub(r'data-comp="kingdom-quiz"(?![^>]*data-img)', 'data-comp="kingdom-quiz" data-img="../img/"', s)
            bn = os.path.basename(p)
            mark_checked = (bn == 'deck.html' and not notes_only) or (bn == 'index.html' and (not deck_only or not t.get('split')))
            if mark_checked:
                s = re.sub(r'data-status="draft"', f'data-status="checked" data-version="{date}" data-topic="{topic}"', s, count=1)
        open(p, 'w', encoding='utf-8').write(s)
    if notes_only:
        t['studentStatus'] = 'checked'
    elif deck_only:
        t['status'] = 'checked'
        t.pop('reviewRound', None)
    else:
        t['status'] = 'checked'
        t.pop('reviewRound', None)
        if t.get('split'):
            t['studentStatus'] = 'checked'
    if t.get('studentStatus') == 'checked':
        t.pop('notesLive', None)
    t.setdefault('versions', [])
    if date not in t['versions']: t['versions'].append(date)
    t['versions'].sort()
    # Prune superseded older v<date>/ folders (keep ONLY the single latest frozen snapshot; Git keeps full history)
    for old_v in t['versions'][:-1]:
        old_dir = os.path.join(topic_dir, 'v' + old_v)
        if os.path.isdir(old_dir):
            shutil.rmtree(old_dir)
    t['versions'] = [t['versions'][-1]]
    save(m); write_root(topic, t)
    # Clear any old partial-review checkpoint & Round 1 PPTX screenshots when Class Slides are frozen
    if not notes_only:
        slug = topic.replace('/', '-')
        ckpt = os.path.join(ROOT, 'diff', 'checkpoints', slug + '.snap')
        if os.path.isfile(ckpt):
            os.remove(ckpt)
        pptx_dir = os.path.join(ROOT, 'diff', 'pptx', slug)
        if os.path.isdir(pptx_dir):
            shutil.rmtree(pptx_dir)
    mode = ' (deck-only: preserved prior checked index.html)' if (deck_only and prev_dir) else (' (notes-only: preserved prior checked deck.html)' if (notes_only and prev_dir) else '')
    print(f'frozen {topic} -> {dst}{mode}  (assets: {", ".join(used)}; shared img: +{added_img} new, {reused_img} reused)')

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    if a[0] == '--roots':
        m = load()
        for s in m['subjects']:
            for sec in s['sections']:
                for t in sec['topics']:
                    if t.get('status'): write_root(f"{s['id']}/{t['code']}", t)
        print('roots written'); sys.exit()
    deck_only = '--deck-only' in a
    notes_only = '--notes-only' in a
    date = a[a.index('--date') + 1] if '--date' in a else datetime.date.today().isoformat()
    freeze(a[0], date, deck_only=deck_only, notes_only=notes_only)
