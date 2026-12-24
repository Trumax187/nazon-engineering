# Builds cs-lab.html, one self-contained page, from the cs-*.js files and cs-style.css in this folder. Run: python3 cs-build.py
import pathlib
S=pathlib.Path(__file__).parent
order=['cs-engine-numbers.js','cs-engine-logic.js','cs-engine-chips.js','cs-engine-hw.js','cs-engine-cpu.js','cs-engine-net.js','cs-engine-link.js','cs-engine-os.js','cs-engine-shell.js','cs-words.js','cs-engine-sec.js','cs-content-sec.js','cs-engine-db.js','cs-engine-fd.js','cs-engine-mark.js','cs-engine-tasks.js','cs-engine-pytask.js','cs-db-client.js','cs-lessons-intro.js','cs-lessons-archnet.js','cs-lessons-os.js','cs-lessons-sec.js','cs-figure-normal.js','cs-figure-db.js','cs-trace-data.js','cs-lesson-tools.js','cs-lesson-py1.js','cs-lesson-py2.js','cs-lesson-py3.js','cs-lesson-py4.js','cs-lesson-py5.js','cs-lesson-py6.js','cs-lesson-py7.js','cs-lesson-py8.js','cs-lesson-py9.js','cs-lesson-py10.js','cs-lesson-py11.js','cs-lesson-py12.js','cs-lessons-python.js','cs-lesson-db1.js','cs-lesson-db2.js','cs-lesson-db3.js','cs-lesson-db4.js','cs-lessons-normal.js','cs-lesson-db6.js','cs-lesson-db7.js','cs-lessons-db.js','cs-lessons-net.js','cs-core.js','cs-math.js','cs-figure-py.js','cs-art.js','cs-certificate-qr.js','cs-certificate.js','cs-screen-numbers.js','cs-model-pc.js','cs-screen-hw.js','cs-screen-logic.js','cs-screen-cpu.js','cs-screen-net.js','cs-screen-os.js','cs-screen-scam.js','cs-screen-crypt.js','cs-screen-guard.js','cs-model-office.js','cs-screen-office.js','cs-screen-sql.js','cs-screen-design.js','cs-screen-keep.js','cs-screen-cable.js','cs-screen-wifi.js','cs-screen-cam.js','cs-screen-talk.js','cs-video-list.js','cs-instructor.js','cs-guide-sec.js','cs-guide-db.js','cs-guide-link.js','cs-screen-tasks.js','cs-screen-pytask.js','cs-lesson-page.js','cs-project-coop.js','cs-project-power.js','cs-screen-project.js','cs-views.js']
js='\n'.join(f'// ===== {f} =====\n'+(S/f).read_text(encoding='utf8') for f in order)
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NAZON Computer Science Lab</title>
<meta name="description" content="NAZON Computer Science Lab: university-level lessons with a real Python interpreter, number systems and logic gate labs, an educational CPU simulator and a network simulator, with quizzes, practical assessments, progress tracking and certificates.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap" rel="stylesheet">
<style>
{(S/'cs-style.css').read_text(encoding='utf8')}{(S/'cs-style-sec.css').read_text(encoding='utf8')}{(S/'cs-style-db.css').read_text(encoding='utf8')}{(S/'cs-style-link.css').read_text(encoding='utf8')}{(S/'cs-style-lesson.css').read_text(encoding='utf8')}{(S/'cs-style-python.css').read_text(encoding='utf8')}</style></head><body>
<script>
{js}
</script></body></html>'''
(S/'cs-lab.html').write_text(html,encoding='utf8');print('built',len(html)//1024,'KB')
