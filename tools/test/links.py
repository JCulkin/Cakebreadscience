# Internal link check: python tools/test/links.py [--tracked] .   Prints BROKEN <page> <link>.
# Expected hits: the maths template and tools/pptx/b_template.html.
# --tracked checks the exact files committed in HEAD with Linux case sensitivity (matching GitHub Actions).
import os, posixpath, re, subprocess, sys, urllib.parse

args = sys.argv[1:]
tracked_mode = '--tracked' in args
args = [a for a in args if a != '--tracked']
root = args[0] if args else '.'
bad = []
pages = 0

if tracked_mode:
    tracked = set(subprocess.check_output(['git', '-C', root, 'ls-tree', '-r', '--name-only', 'HEAD'], text=True).splitlines())
    dirty = set(subprocess.check_output(['git', '-C', root, 'diff', '--name-only', 'HEAD'], text=True).splitlines())
    dirs = {''}
    for f in tracked:
        d = posixpath.dirname(f)
        while d:
            dirs.add(d)
            d = posixpath.dirname(d)
    for p in sorted(tracked):
        if not p.endswith('.html'):
            continue
        pages += 1
        if p in dirty:
            s = subprocess.check_output(['git', '-C', root, 'show', f'HEAD:{p}'], text=True, errors='ignore')
        else:
            s = open(os.path.join(root, p), encoding='utf-8', errors='ignore').read()
        dp = posixpath.dirname(p)
        for m in re.finditer(r'''(?<![\w-])(?:href|src)=["']([^"'#?]+)''', s):
            u = m.group(1)
            if re.match(r'^(https?:|mailto:|data:|javascript:|tel:|//)', u) or '${' in u or '{' in u or u.strip() == '':
                continue
            u = urllib.parse.unquote(u)
            t = posixpath.normpath(u.lstrip('/') if u.startswith('/') else posixpath.join(dp, u))
            if t == '.':
                t = ''
            if t in dirs:
                t = (t + '/index.html') if t else 'index.html'
            if t not in tracked:
                bad.append((p, u))
else:
    for dp, dn, fn in os.walk(root):
        if '.git' in dp:
            continue
        for f in fn:
            if not f.endswith('.html'):
                continue
            p = os.path.join(dp, f)
            pages += 1
            s = open(p, encoding='utf-8', errors='ignore').read()
            for m in re.finditer(r'''(?<![\w-])(?:href|src)=["']([^"'#?]+)''', s):
                u = m.group(1)
                if re.match(r'^(https?:|mailto:|data:|javascript:|tel:|//)', u) or '${' in u or '{' in u or u.strip() == '':
                    continue
                u = urllib.parse.unquote(u)
                t = os.path.normpath(os.path.join(root, u.lstrip('/')) if u.startswith('/') else os.path.join(dp, u))
                if os.path.isdir(t):
                    t = os.path.join(t, 'index.html')
                if not os.path.exists(t):
                    bad.append((os.path.relpath(p, root), u))

print(pages, 'pages')
for b in bad:
    print('BROKEN', *b)
