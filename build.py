# Builds dist/cs-lab.html: one self-contained page from the modular sources (content, simulation engines, UI).
import pathlib
R=pathlib.Path(__file__).parent;S=R/'src'
order=['../../code/data.js','sims/numbers.js','sims/logic.js','sims/cpu.js','sims/net.js','sims/os.js','sims/shell.js','content/intro.js','content/archnet.js','content/python.js','content/os.js','core.js','labs/numbers.js','labs/logic.js','labs/cpu.js','labs/net.js','labs/os.js','views.js']
js='\n'.join(f'// ===== {f} =====\n'+(S/f).read_text() for f in order)
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NAZON Computer Science Lab</title>
<meta name="description" content="NAZON Computer Science Lab: university-level lessons with a real Python interpreter, number systems and logic gate labs, an educational CPU simulator and a network simulator, with quizzes, practical assessments, progress tracking and certificates.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;800&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>
{(S/'style.css').read_text()}</style></head><body>
<script>
{js}
</script></body></html>'''
(R/'dist').mkdir(exist_ok=True);(R/'dist'/'cs-lab.html').write_text(html);print('built',len(html)//1024,'KB')
