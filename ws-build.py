#!/usr/bin/env python3
"""Puts the separate source files of the Wiring Studio into wiring-studio.html, each between its markers.
Everything else of the Wiring Studio is written directly in wiring-studio.html.
Afterwards run nz-app-build.py, so that the installed app gets the new page."""
import re, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'
rd = lambda n: open(D + n, encoding='utf8').read().strip('\n')
p = D + 'wiring-studio.html'
s = open(p, encoding='utf8').read()
for name, a, b in (('ws-connections.css', '/*WSCSS*/', '/*/WSCSS*/'), ('ws-connections.js', '/*WSCON*/', '/*/WSCON*/'),
                   ('ws-supply.js', '/*WSSUP*/', '/*/WSSUP*/'), ('ws-backup.js', '/*WSBAK*/', '/*/WSBAK*/'), ('ws-solar.js', '/*WSSOL*/', '/*/WSSOL*/'), ('ws-parts.js', '/*WSPARTS*/', '/*/WSPARTS*/'), ('ws-floors.js', '/*WSFLOOR*/', '/*/WSFLOOR*/'),
                   ('ws-furniture.js', '/*WSFURN*/', '/*/WSFURN*/'), ('ws-sheets.js', '/*WSSHEETS*/', '/*/WSSHEETS*/'),
                   ('ws-drawings.js', '/*WSDRAW*/', '/*/WSDRAW*/'), ('ws-records.js', '/*WSREC*/', '/*/WSREC*/'), ('ws-client.js', '/*WSCLI*/', '/*/WSCLI*/'),
                   ('ws-fields.js', '/*WSFIELD*/', '/*/WSFIELD*/'), ('ws-number.js', '/*WSNUM*/', '/*/WSNUM*/'), ('ws-number.css', '/*WSNUMC*/', '/*/WSNUMC*/'), ('ws-pipes.js', '/*WSPIPES*/', '/*/WSPIPES*/'), ('ws-pipes.css', '/*WSPIPESC*/', '/*/WSPIPESC*/'), ('ws-path.js', '/*WSPATH*/', '/*/WSPATH*/'), ('ws-path.css', '/*WSPATHC*/', '/*/WSPATHC*/'), ('ws-room.js', '/*WSROOM*/', '/*/WSROOM*/'), ('ws-room.css', '/*WSROOMC*/', '/*/WSROOMC*/'), ('ws-shape.js', '/*WSSHAPE*/', '/*/WSSHAPE*/'), ('ws-walls.js', '/*WSWALLS*/', '/*/WSWALLS*/'), ('ws-walls.css', '/*WSWALLSC*/', '/*/WSWALLSC*/'), ('ws-works.js', '/*WSWORKS*/', '/*/WSWORKS*/'),
                   ('ws-works-plan.js', '/*WSWPLAN*/', '/*/WSWPLAN*/'), ('ws-works-ui.js', '/*WSWUI*/', '/*/WSWUI*/'), ('ws-works-draw.js', '/*WSWDRAW*/', '/*/WSWDRAW*/'), ('ws-works-3d.js', '/*WSW3D*/', '/*/WSW3D*/'), ('ws-works-start.js', '/*WSWSTART*/', '/*/WSWSTART*/')):
    code = rd(name)
    assert '</script' not in code.lower() and '</style' not in code.lower(), name
    assert s.count(a) == 1 and s.count(b) == 1, 'marker ' + a
    i, j = s.index(a) + len(a), s.index(b)
    s = s[:i] + '\n' + code + '\n' + s[j:]
open(p, 'w', encoding='utf8').write(s)
print('wiring-studio.html', round(len(s.encode()) / 1024), 'KB')
