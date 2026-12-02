"""Append new questions (written with bare spec ids) to a subject question file (quiz/questions-bio.js, questions-chem.js, or questions-phys.js), numbering each from the next free number for its point.
Usage: python3 -I merge_new.py quiz/questions-bio.js add1.js [add2.js ...]"""
import glob, os, re, sys
qf = sys.argv[1]; src = open(qf, encoding='utf-8').read()
used = {}
for sibling in glob.glob(os.path.join(os.path.dirname(qf) or '.', 'questions-*.js')) or [qf]:
    for spec, n in re.findall(r"^(?:MH|TH|M|T)\('([BCP]\d+\.\d+)-(\d+)'", open(sibling, encoding='utf-8').read(), flags=re.M):
        used[spec] = max(used.get(spec, 0), int(n))
added = 0
for f in sys.argv[2:]:
    t = open(f, encoding='utf-8').read()
    def num(m):
        global added
        spec = m.group(2); used[spec] = used.get(spec, 0) + 1; added += 1
        return f"{m.group(1)}('{spec}-{used[spec]:02d}',"
    t = re.sub(r"^(MH|TH|M|T)\('([BCP]\d+\.\d+)',", num, t, flags=re.M)
    src = src.rstrip() + '\n' + t
open(qf, 'w', encoding='utf-8').write(src)
print('added', added)
