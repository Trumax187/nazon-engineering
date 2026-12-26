#!/usr/bin/env python3
"""Makes the Engineering Lab and the Wiring Studio installable. Run it last, after every change to lab.html or wiring-studio.html:
   python3 nz-app-build.py
It puts nz-app-style.css, nz-back-code.js and nz-app-code.js into both pages, between their markers, and writes
lab-app-worker.js and ws-app-worker.js with the fingerprint of every file. Upload the worker together with its page."""
import re, os, json, hashlib
D = os.path.dirname(os.path.abspath(__file__)) + '/'
rd = lambda n: open(D + n, encoding='utf8').read()
PY = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
APPS = {
  'lab': dict(home='lab.html', name='Engineering Lab', base=['FONTS'], over=[['#docPanel:not([hidden])', '#docClose']],
    what='Circuits, lessons, fault-finding, parts, the telecom link, and programs in JavaScript and Java.',
    ios='On an iPhone the app has a memory of its own, so your lessons and circuits start fresh there.',
    more=dict(name='Python', what='Runs the Python programs in the Code part. Load it when you have Wi-Fi.', size='6 MB',
              files=[PY + f for f in ('pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json')])),
  'ws': dict(home='wiring-studio.html', name='Wiring Studio', base=['FONTS', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'],
    over=[['#pop:not([hidden])', '#popX'], ['#cvShow:not([hidden])', '#cvX'], ['#cxInfo.open', '#cxX', 900]],
    what='Plans, 3D, connections, cable sizing, solar, quotes and the site check.',
    ios='On an iPhone the app has a memory of its own. First download a backup file in <b>Jobs</b>, then restore it in the app.'),
}
def between(s, a, b, new):
    assert s.count(a) == 1 and s.count(b) == 1, 'marker ' + a
    i, j = s.index(a) + len(a), s.index(b)
    return s[:i] + '\n' + new.strip('\n') + '\n' + s[j:]
code, css, base = rd('nz-back-code.js') + rd('nz-app-code.js'), rd('nz-app-style.css'), rd('nz-app-worker-base.js')
assert '</script' not in code.lower() and '</style' not in css.lower()
for k, a in APPS.items():
    s = rd(a['home'])
    s = between(s, '/*NZAPPCSS*/', '/*/NZAPPCSS*/', css)
    s = between(s, '/*NZAPPJS*/', '/*/NZAPPJS*/', 'const NZAPP=' + json.dumps(dict(id=k, **a), ensure_ascii=False, separators=(',', ':')) + ';\n' + code)
    open(D + a['home'], 'w', encoding='utf8').write(s)
    F = {}
    for f in (a['home'], k + '-icon-192.png'):
        b = open(D + f, 'rb').read(); F[f] = [hashlib.sha256(b).hexdigest()[:16], len(b)]
    w, n = re.subn(r"(?m)^const FILES=\{\},ID='',HOME='';$", lambda m: f"const FILES={json.dumps(F, separators=(',', ':'))},ID='{k}',HOME='{a['home']}';", base); assert n == 1
    head = '// Written by nz-app-build.py from nz-app-worker-base.js. Do not change it by hand. Upload it together with ' + a['home'] + '.\n'
    open(D + k + '-app-worker.js', 'w', encoding='utf8').write(head + w.split('\n', 2)[0] + '\n' + '\n'.join(w.split('\n')[3:]))
    print(a['home'], round(F[a['home']][1] / 1024), 'KB, version', F[a['home']][0][:6])
