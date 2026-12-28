# NAZON Engineering

Engineering tools for **NAZON Engineering & Technical Services**, Lusaka, Zambia.
By Amen Z. Nkhowani.

| Page | What it is |
|---|---|
| `lab.html` | **NAZON Engineering Lab**: the base for all technical work. Parts library (solar, batteries, inverters, cables, protection, electronics, telecom) with a test bench for each part, circuit simulator (multimeter, oscilloscope, AC analysis) and telecom link bench (link budget and Fresnel clearance). |
| `wiring-studio.html` | **NAZON Wiring Studio**: house and estate electrical design. A guided path takes each job through 11 steps, from the name of the client to the handover. 2D plan, realistic 3D with walk-inside, moving connection diagrams (solar system, distribution board, sockets, lights, geyser, stove, aircon, borehole pump, generator), two floors, big buildings up to nine floors (shops, schools, offices, workshops, factories) with transformer, switchboards, machines and motor starters, cable and short-circuit sums, power factor, emergency lights, fire alarm and generator, furniture and garden, client view with pictures and a client pack, drawing set with single-line diagram (PDF, AutoCAD), test results and house book, installation procedure, BS 7671 cable sizing, materials list, quote, solar sizing and 24-hour day model, three-phase balancing, security, client jobs, tracing a photo of a plan. |
| `cs-lab.html` | **NAZON Computer Science Lab**: nineteen labs. Computers: a 3D computer to open and repair, number systems, logic gates wired on real chips, an educational CPU. Programs: real Python, a Linux terminal, operating system experiments. Networks: network cables, a network simulator, a Wi-Fi planner, TCP, UDP and NAT packet by packet, IP cameras. Cyber security (defence only): safe or scam, passwords and encryption, defending a server, securing a 3D office. Databases: real SQL on SQLite with 28 marked challenges, database design, transactions and indexes. Each lab has a Lab Instructor: a narrated video, a live demonstration, written steps and a printable lab sheet. Also lessons, quizzes, assessments and certificates. All seven courses have the full academic standard, with long lessons, experiments, assignments that are marked with cases the student does not see, and a course project: **Introduction to Computer Science** (7 lessons, project: the river that warns the village), **Python Programming** (12 lessons, project: the energy report of a clinic), **Databases** (7 lessons, project: the notebook of a farmers' cooperative), **Operating Systems** (7 lessons, project: the bus station that sold seat 14 twice), **Computer Networking** (8 lessons, project: the clinic whose server had vanished), **Cybersecurity** (7 lessons, defence only, project: the school whose marks changed at night) and **Computer Architecture** (8 lessons, project: the pump that forgot to count). 57 **challenges** without instructions, tried on cases that the student does not see. Students put their best work into a **portfolio** that they can print or save as a file, and a teacher or an employer can open this file and let the Lab mark the work again. |
| `index.html` | Home page linking all the tools. |

Each tool is a single HTML file and needs no server. Only the accounts of the Computer Science Lab use one (Supabase), and without an account everything works as before. The Computer Science Lab also uses the video, picture, SQLite and certificate files beside it. `cs-lab.html` is built from smaller files with `python3 cs-build.py`. Many parts of `wiring-studio.html` come from the `ws-*.js` and `ws-*.css` files: change those, then run `python3 ws-build.py`, which puts them into the page.

All three tools can be installed on a phone or computer: open the page and press **Install**. After that they work without internet. After every change to `lab.html` or `wiring-studio.html`, run `python3 nz-app-build.py` last, and upload the page together with its worker (`lab-app-worker.js` or `ws-app-worker.js`).

## Run it on your computer
Open `index.html` in Chrome or Edge. An internet connection is needed the first time for fonts and the 3D library.

## Put it online free with GitHub Pages
1. On GitHub, open the repository, then **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
3. After a minute the site is at `https://trumax187.github.io/nazon-engineering/`.

## File names
Everything sits in one folder, so **no two files may share a name**. GitHub replaces a file when another one with the same name is uploaded, even if it came from a different folder.

| Files | What they are |
|---|---|
| `cs-lessons-*.js` | Computer Science Lab: the courses: which lessons belong to them and in which order |
| `cs-code-lessons.js` | The old short Python lessons. The page no longer uses this file; it is kept for reference |
| `cs-lesson-*.js`, `cs-figure-*.js`, `cs-math.js`, `cs-style-lesson.css`, `cs-style-python.css`, `cs-style-intro.css`, `cs-style-os.css`, `cs-style-net.css`, `cs-style-secmix.css`, `cs-style-archmix.css` | Computer Science Lab: lessons with the full academic standard (`cs-lesson-cs1.js`, `cs-lesson-db1.js`, `cs-lesson-py1.js`, `cs-lesson-os1.js`, `cs-lesson-nw1.js`, `cs-lesson-sc1.js`, `cs-lesson-ar1.js` and so on), the page that shows them, their figures, the mathematical notation, and the styles |
| `cs-trace-make.js`, `cs-trace-data.js` | Computer Science Lab: the recorded runs that the step-by-step figures of the Python course show, and the program that records them |
| `cs-challenge-*.js`, `cs-engine-chal.js`, `cs-screen-chal.js`, `cs-style-chal.css` | Computer Science Lab: the Challenge Centre with 57 problems from all seven courses |
| `cs-app-manifest.webmanifest`, `cs-app-worker.js`, `cs-screen-app.js`, `cs-style-app.css`, `cs-icon-*.png`, `cs-app-shot-*.jpg` | Computer Science Lab: the Lab as an app that can be installed and works without internet. **`cs-build.py` writes the file list into `cs-app-worker.js`, so always upload `cs-app-worker.js` together with `cs-lab.html`** |
| `cs-client-account.js`, `cs-engine-sync.js`, `cs-screen-account.js`, `cs-screen-class.js`, `cs-style-account.css` | Computer Science Lab: accounts. Work is saved on every device, instructors have classes with homework and feedback |
| `cs-account-schema.sql`, `cs-account-function.ts` | Computer Science Lab: the server side of the accounts, for Supabase: the tables with their access rules, and the function that makes accounts. Both are installed at Supabase and are not part of the page |
| `cs-dev-server.js`, `cs-test-account.js`, `cs-test-sync.js` | Computer Science Lab: a copy of the account server for tests on one's own computer, and the tests |
| `cs-engine-port.js`, `cs-screen-port.js`, `cs-style-port.css` | Computer Science Lab: the portfolio of a student, and the page on which others check it |
| `cs-project-*.js` | Computer Science Lab: course projects. `cs-project-river.js` belongs to the Introduction, `cs-project-coop.js` to Databases, `cs-project-power.js` to Python, `cs-project-bus.js` to Operating Systems, `cs-project-clinic.js` to Computer Networking, `cs-project-school.js` to Cybersecurity, `cs-project-pump.js` to Computer Architecture |
| `cs-engine-*.js` | Computer Science Lab: the sums behind each lab |
| `cs-screen-*.js` | Computer Science Lab: what each lab shows |
| `cs-core.js`, `cs-views.js`, `cs-style.css`, `cs-build.py` | Computer Science Lab: shared parts and the builder |
| `cs-instructor.js`, `cs-guide-sec.js`, `cs-guide-db.js`, `cs-guide-link.js` | Computer Science Lab: the Lab Instructor (steps, questions, answers, demonstrations, lab sheets) |
| `cs-content-sec.js`, `cs-words.js`, `cs-style-sec.css` | Security labs: training messages, the word list for passphrases, and their styles |
| `cs-certificate.js`, `cs-certificate-qr.js`, `cs-certificate-fonts.js` | The certificate: its drawing and rules, the QR codes, and the letters it is written in. **Upload `cs-certificate-fonts.js` with the page**: it is loaded only when a certificate is opened |
| `cs-sqlite.js` | Database labs: the SQLite engine. The page loads it only when a database lab is opened. **Upload it with the page** |
| `cs-db-client.js`, `cs-style-db.css` | Database labs: starting and stopping SQLite, the SQL editor, the result tables, and the styles |
| `cs-style-link.css` | Networking labs (cables, Wi-Fi, connections, cameras): the styles |
| `cs-art.js`, `cs-model-pc.js`, `cs-model-office.js` | Computer Science Lab: drawings of the equipment, the 3D computer and the 3D office |
| `cs-video-*.mp4`, `cs-poster-*.jpg`, `cs-hero.jpg`, `cs-office.jpg`, `cs-parts.webp` | Computer Science Lab: the videos and pictures. **Upload these with the page**, or the video buttons will say the video is missing |
| `cs-video-list.js` | Computer Science Lab: length and size of each video |
| `cs-test-*.js`, `cs-architecture.md` | Computer Science Lab: tests and notes |
| `ws-connections.js`, `ws-connections.css`, `ws-build.py` | Wiring Studio: the moving connection diagrams, their styles, and the small builder that puts both into `wiring-studio.html` |
| `nz-lib-*.js`, `nz-font-*.woff2` | The 3D engine (three.js r128), the reader for PDF files (pdf.js 3.11.174) and the two typefaces, so that the Wiring Studio needs nothing from other addresses. Upload them with it |
| `wiring-studio-offline.html` | The whole Wiring Studio in one file, written by `nz-app-build.py`. It opens from a folder or a flash disk with a double click, without internet |
| `ws-path.js`, `ws-path.css` | Wiring Studio: the path of a job in 11 steps, from the name of the client to the handover |
| `ws-pipes.js`, `ws-pipes.css` | Wiring Studio: choosing, deleting, moving and laying single pipes |
| `ws-supply.js` | Wiring Studio: the supply: kind of earthing, loop readings, highest and smallest fault current, highest demand by two methods, supply cable, earth wires |
| `ws-backup.js` | Wiring Studio: neutral and earth in a power cut, for the inverter and the generator: question, message, parts, readings |
| `ws-solar.js` | Wiring Studio: solar side: strings, DC breaker, fuses, surge arrester, solar cable, battery breaker, what the label of the inverter must say |
| `ws-fields.js` | Wiring Studio: fields that keep their place and their text while the page is drawn again, dates, readings as people write them |
| `ws-number.js`, `ws-number.css` | Wiring Studio: the numbers on points and pipes, the box that finds a number, copies of a point, the kinds of switches and sockets |
| `ws-shape.js` | Wiring Studio: rooms of any shape, walls that stand alone, and how doors open |
| `ws-walls.js`, `ws-walls.css` | Wiring Studio: drawing walls as lines from point to point, moving walls and doors, suggested doors |
| `ws-room.js`, `ws-room.css` | Wiring Studio: changing one room: a tap on it shows Edit, then its own name, what it is used as, its size and its doors |
| `ws-works*.js` | Wiring Studio: big buildings: the sums, the plan with seven examples, the page Power design, the drawings, the 3D view and the moving motor starters |
| `ws-parts.js`, `ws-floors.js`, `ws-furniture.js` | Wiring Studio: more electrical parts and their sizes, the price list, the second floor, furniture, garden and colours of the house |
| `ws-sheets.js`, `ws-drawings.js`, `ws-records.js`, `ws-client.js` | Wiring Studio: drawing sheets as PDF, picture and DXF, the drawing set, test results and house book, client view and client pack. `python3 ws-build.py` puts all of these files into the page |
| `nz-app-code.js`, `nz-app-style.css`, `nz-app-worker-base.js`, `nz-app-build.py`, `nz-app-test.js` | Engineering Lab and Wiring Studio as apps: the Install button and its window, the pattern of the worker, the builder and the test |
| `nz-back-code.js` | All three tools: the back button of the phone. Back closes an open window, then goes to the part that was open before, and asks before the app closes. After a change run both `python3 cs-build.py` and `python3 nz-app-build.py` |
| `lab-app-manifest.webmanifest`, `lab-app-worker.js`, `lab-icon-*.png`, `lab-app-shot-*.jpg` | Engineering Lab: the installed app: name, icons, pictures, and the worker that keeps the files. **Upload the worker with `lab.html`** |
| `ws-app-manifest.webmanifest`, `ws-app-worker.js`, `ws-icon-*.png`, `ws-app-shot-*.jpg` | Wiring Studio: the same for the Wiring Studio. **Upload the worker with `wiring-studio.html`** |
| `ws-test-*`, `ws-method.md` | Wiring Studio: tests, and how the numbers are worked out |

New files follow the same pattern: tool first (`cs-`, `ws-`, `lab-`, or `nz-` for what the tools share), then the job, then the subject.

## Notes
- Your designs, jobs and part prices are saved in the browser you use (local storage). Use **Download parts file** in the Lab and the jobs backup in Wiring Studio to keep copies.
- **Read the plan with Claude** in Wiring Studio only works inside the Claude app. On GitHub Pages, use manual tracing of the plan photo instead.
- Part specs are typical datasheet values. Enter the make, model and price you actually buy.
- Cable sizing follows BS 7671 tables for learning and estimating. A qualified electrician must check and certify every real installation.
