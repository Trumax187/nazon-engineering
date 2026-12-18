# NAZON Engineering

Engineering tools for **NAZON Engineering & Technical Services**, Lusaka, Zambia.
By Amen Z. Nkhowani.

| Folder | What it is |
|---|---|
| `lab.html` | **NAZON Engineering Lab**: the base for all technical work. Parts library (solar, batteries, inverters, cables, protection, electronics, telecom) with a test bench for each part, circuit simulator (multimeter, oscilloscope, AC analysis) and telecom link bench (link budget and Fresnel clearance). |
| `wiring-studio.html` | **NAZON Wiring Studio**: house and estate electrical design. 2D plan, realistic 3D with walk-inside, installation procedure, BS 7671 cable sizing, materials list, quote, solar sizing and 24-hour day model, three-phase balancing, security, client jobs, tracing a photo of a plan. |
| `index.html` | Home page linking both tools. |

Each tool is a single HTML file. No build step and no server needed.

## Run it on your computer
Open `index.html`, `lab.html` or `wiring-studio.html` in Chrome or Edge. An internet connection is needed the first time for fonts and the 3D library.

## Put it online free with GitHub Pages
1. On GitHub, open the repository, then **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
3. After a minute the site is at `https://trumax187.github.io/nazon-engineering/`.

## Notes
- Your designs, jobs and part prices are saved in the browser you use (local storage). Use **Download parts file** in the Lab and the jobs backup in Wiring Studio to keep copies.
- **Read the plan with Claude** in Wiring Studio only works inside the Claude app. On GitHub Pages, use manual tracing of the plan photo instead.
- Part specs are typical datasheet values. Enter the make, model and price you actually buy.
- Cable sizing follows BS 7671 tables for learning and estimating. A qualified electrician must check and certify every real installation.
