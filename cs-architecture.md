# NAZON Computer Science Lab: architecture and limitations

Part of the NAZON platform, next to the Engineering Lab (`lab.html`) and Wiring Studio (`wiring-studio.html`). It is a separate module: it does not change Wiring Studio, and it links to the other apps from its header and footer.

## How it is built

The source is modular. `cs-build.py` joins it into one self-contained page, `cs-lab.html`, so it can be hosted on GitHub Pages or opened from a file.

| Layer | Files | Contents |
|---|---|---|
| Simulation engines (no UI) | `cs-engine-numbers.js`, `cs-engine-logic.js`, `cs-engine-cpu.js`, `cs-engine-net.js`, `cs-engine-os.js`, `cs-engine-shell.js`, `cs-engine-hw.js`, `cs-engine-chips.js`, `cs-engine-sec.js`, `cs-engine-db.js`, `cs-engine-fd.js`, `cs-engine-mark.js`, `cs-engine-tasks.js`, `cs-engine-link.js`, `cs-engine-pytask.js`, `cs-engine-steps.js`, `cs-engine-mixed.js`, `cs-engine-threads.js`, `cs-engine-osmix.js` | Pure functions: number conversion and arithmetic, Boolean parsing and Quine–McCluskey, the NZ-8 CPU and assembler, the IPv4 network model, computer parts and faults, how a logic circuit is wired on 74HC chips, and security (hashing, one-time codes, web addresses, password strength, firewall, login records, safe queries, office check), and databases (sample data, challenges, joins, normal forms, plans to SQL), functional dependencies and the marking of a design handed in as SQL, the marking and recording of Python programs, the step language, the laws of Boolean algebra and the marking of the Introduction, and networking (cable wiring, Wi-Fi signal through walls, camera sums, TCP, UDP and NAT) |
| Course content (no logic) | `cs-lessons-intro.js` (shared drawings), `cs-lessons-start.js`, `cs-lesson-cs1.js` to `cs-lesson-cs7.js`, `cs-lessons-archnet.js`, `cs-lessons-python.js`, `cs-lessons-os.js`, `cs-lesson-os1.js` to `cs-lesson-os7.js`, `cs-lessons-sec.js`, `cs-lessons-db.js`, `cs-lessons-net.js`, `cs-lessons-normal.js`, `cs-lesson-db1.js` to `cs-lesson-db7.js`, `cs-lesson-py1.js` to `cs-lesson-py12.js`, `cs-content-sec.js`, `cs-project-coop.js`, `cs-project-power.js`, `cs-project-river.js`, `cs-trace-data.js` | Lessons in a fixed 10-part shape, or with the full academic standard (see below): objectives, introduction, theory, diagram, worked examples, guided experiment, exercises, quiz, summary, further reading |
| Core services | `cs-core.js` | Saved progress (browser storage), marking, quiz feedback, the Python runtime and code editor |
| SQLite | `cs-sqlite.js`, `cs-db-client.js` | The SQLite engine (sql.js, loaded only when a database lab opens) and the part of the page that talks to it |
| Lab interfaces | `cs-screen-*.js` | One screen per lab, built on the engines |
| Pictures | `cs-art.js`, `cs-model-pc.js`, `cs-model-office.js` | Drawn equipment (computers, switches, routers, firewall, breadboard, displays), the 3D computer and the 3D office. Everything is drawn in code and carries the NAZON name; no maker's product or logo is copied |
| Lab Instructor | `cs-instructor.js`, `cs-guide-sec.js`, `cs-guide-db.js`, `cs-guide-link.js`, `cs-video-list.js` | For each lab: goal, equipment, steps, common mistakes, questions, instructor's notes and answers, the live demonstration, the video panel and the printable lab sheet |
| Full lessons | `cs-lesson-page.js`, `cs-screen-tasks.js`, `cs-screen-pytask.js`, `cs-screen-mixed.js`, `cs-screen-osmix.js`, `cs-lesson-tools.js`, `cs-figure-normal.js`, `cs-figure-db.js`, `cs-figure-py.js`, `cs-figure-intro.js`, `cs-figure-os.js`, `cs-math.js` | The page, question types, laboratory report and mastery rules for lessons with `std:2`; the desks on which SQL tasks, Python tasks and the tasks of the Introduction and of Operating Systems are solved; small tools for authors; figures that can be changed; a small part of TeX turned into MathML |
| Course projects | `cs-screen-project.js`, `cs-project-*.js` | The page with the stages, the rubric and the project report. Content and page are separate, so a new project needs only a content file |
| Pages and router | `cs-views.js` | Dashboard, course library, lesson viewer, lab, assessments, progress, certificates |
| Not in the page | `cs-code-lessons.js`, `cs-trace-make.js`, `cs-test-*.js` | The old short Python lessons, kept for reference; the program that records the runs for the figures; the tests |

Rebuild after changing any source: `python3 cs-build.py`.

## Design rules

- **White is for reading, dark is for a running instrument.** Pages are white (#FFFFFF), tasks and controls stand on light grey (#F5F7FA). Only the code editors, the terminal, the consoles, the camera picture and the drawn hardware (bit board, trainer, processor board) are dark.
- **Navy (#0B132B)** is for text, headings and navigation. **Cyan (#00F2FE)** marks what is selected or finished. **Orange (#FF6B00)** marks the one main action on a screen and the NAZON mark.
- Bright cyan and orange cannot be read as small letters on white (1.4 : 1 and 2.9 : 1). Words therefore use a dark cyan (#00606C) and a dark orange (#B34700), and orange buttons have navy letters. Every text on every page was measured: at least 4.5 : 1, or 3 : 1 for large text.
- All colours are variables at the top of `cs-style.css`. The second block there gives the instruments their dark values, so the same rules work inside and outside them.
- Reading text in lessons is set in Source Serif 4, which matches the mathematics. Everything a student operates is set in Inter, headings in Archivo, code in JetBrains Mono (without joined signs, so `>=` looks like what you type).
- Diagrams that a student can change are drawn on white squared paper; equipment in them keeps its real colours.

## Testing

- `node cs-test-engines.js`: 67 checks against known textbook answers. They cover number conversions, two's complement, binary addition flags, IEEE 754 encodings, logic simplification, De Morgan, half adder, every sample CPU program, assembler errors, subnet maths, routed ping, DNS, DHCP, a missing gateway, a wrong mask, duplicate IPs and an unplugged cable.
- `node cs-test-os.js`: 63 checks of the OS engines and the shell against textbook answers (Silberschatz scheduling averages, FIFO 15 / LRU 12 / OPT 9 faults, Belady's anomaly, the Banker's safe sequence P1 P3 P4 P0 P2, races losing updates without a lock and never with one, shell permissions, pipes and redirection).
- `node cs-test-hw.js`: 782 checks of the computer lab. Every order of removing and refitting parts is allowed or refused correctly, no state is a dead end, and each fault shows the right symptom and is cured only by the right part.
- `node cs-test-chips.js`: 1,218 checks. 400 random circuits are wired on chips and traced pin by pin; every output agrees with the logic engine for every input.
- `node cs-test-sec.js`: about 3,700 checks of the security engine. SHA-1, SHA-256 and HMAC agree with Node's own library for 300 random inputs each, and with the published examples. One-time codes give the RFC 4226 and RFC 6238 test values. Web addresses agree with the browser's own parser. 400 random firewalls agree with a second, simpler version. Every login-record exercise contains the clues it needs, for 240 random mornings. Improving any office setting never makes the result worse.
- `node cs-test-lesson.js`: about 24,800 checks of the academic lesson standard. Closures, candidate keys, normal forms, minimal covers and synthesis agree with slow versions written straight from the definitions, for 600 random schemas. Every formula is valid. Questions with random numbers are solved a second time in another way. All ten steps of the experiment give the expected result in the real SQLite, and no other command satisfies them. The model answer of the assignment gets full marks, and eight wrong designs do not pass. The lesson stays open if any one part is missing, and a lesson finished before the change stays finished. Guessing passes the knowledge check in less than 1% of attempts.
- `node cs-test-course.js`: about 90,800 checks of the other six Databases lessons. All parts of the standard are there, formulas and tags are valid, no question is asked twice, the right answer is not usually the longest one, and guessing passes a knowledge check in about 1% of attempts at most. Questions with new numbers are solved a second time by SQLite or by brute force. All 62 steps of the experiments give the expected result and accept no other command. Every model answer of the 40 assignment tasks gets full marks, and 52 nearly right answers (`cs-test-near.js`) lose marks for the mistake that they contain.
- `node cs-test-project.js`: about 4,900 checks of the course project: all parts are there, the rules fit the data, the model design is in third normal form, every model answer gets full marks, and 13 nearly right answers do not.
- `node cs-test-python.js`: about 188,700 checks of the Python course. Every program in a lesson runs in real Python and prints what the lesson says. Every step of the experiments gives the expected result. The model answers of the 60 assignment tasks get 10 of 10 marks, and nearly right programs from `cs-test-pynear.js` do not. Questions with new numbers are solved a second time by running the program in the question. `node cs-test-python.js py1 --pyodide <folder>` repeats this in Pyodide, the Python of the page.
- `node cs-test-power.js`: about 3,900 checks of the Python project: the numbers in the text follow from the log, every model answer gets full marks, and nearly right programs do not.
- `node cs-test-intro.js`: about 121,000 checks of the Introduction. The step language agrees with JavaScript for 400 random expressions and with plain versions of the figures' algorithms. A step in a proof that the page accepts never changes the function, for 700 random pairs. Every listing, experiment and question is run and gives what the lesson says. The model answers of the 35 tasks get 10 of 10 marks, each sheet with random numbers is solved in many versions, and nearly right answers from `cs-test-intronear.js` do not get full marks. `node cs-test-intro.js cs4` tests one lesson.
- `node cs-test-river.js`: about 14,300 checks of the project of the Introduction: the messages of the night fit the description, every model answer gets full marks, the cheapest station is found by trying all combinations, and nearly right answers do not get full marks.
- `node cs-test-threads.js`: about 14,700 checks of the engines behind Operating Systems. The search through all orders of the threads agrees with thousands of random runs, and the number of orders with numbers counted by hand. The scheduler with single steps agrees with the engine of the lab for random processes. The clock method, the banker, the search for circles, the terminal and the marking are checked too.
- `node cs-test-oscourse.js`: about 127,000 checks of the course Operating Systems: the calculations behind the 22 figures, every listing, experiment and question, the model answers of the 35 tasks, and nearly right answers from `cs-test-osnear.js`. `node cs-test-oscourse.js os4` tests one lesson. The checks that all lessons of this kind share are in `cs-test-mixed.js`; the Introduction uses them too.
- `node cs-test-bus.js`: about 12,900 checks of the project of Operating Systems: what the texts say about the log is true, model answers get full marks, nearly right ones do not, and solutions that leave out a lock are refused.
- `node cs-test-db.js`: 688 checks of the database labs against the real SQLite engine. Every challenge accepts its own solution and refuses nonsense, a wrong order and a typed-in copy of the result. The drawn joins agree with SQLite for 150 random pairs of tables. Every design that the lab calls good joins back to the original sheet without loss. Every SQL example in the lessons runs, and the number exercises give the stated answers.
- `node cs-test-link.js`: about 38,900 checks of the networking labs. Every possible swap, short and broken wire is judged correctly, and 2,000 random colour orders show that split pairs are always found. Wi-Fi levels follow the free-space formula, are the same in both directions, and more routers never make them worse. The planning tasks can be solved. Camera sums are worked out a second time in another way for 800 random systems. An independent receiver replays 600 random TCP messages with every possible lost piece. NAT always brings the answer back to the right device.
- `node cs-test-cert.js`: 325 checks of the certificates. For every course, leaving out any single step keeps the certificate locked. The number stays the same, names are written safely, and every practical test belongs to exactly one course.
- `cs-test-crosscheck.js` plus Python: 899 random cases compared with Python's `ipaddress` and `struct` libraries and two's complement. There were no mismatches.
- Browser tests (Playwright) cover every lab and page on desktop and on a 390 px phone screen. They include Python running in the worker, stopping an endless loop, quizzes, exercises, the course test, the certificate and the practical assessments.

## Code execution and safety

- **Python** is real CPython 3.12 (Pyodide 0.26.4) compiled to WebAssembly and loaded from jsDelivr on first use (about 6 MB, then cached). It runs in a Web Worker, so it cannot touch the page, cookies or storage. It is stopped after 10 seconds, and the Stop button kills it at once. `input()` reads from an Input box. Each run gets a fresh namespace.
- Nothing in the lab sends packets or touches real networks or hardware.

## Lab Instructor and videos

- One script per lab in `cs-instructor.js` drives both the **Show me here** demonstration, which works the real page with a moving pointer, and the narrated video, so the two always agree. The student's own work is put back when a demonstration ends.
- Videos are `cs-video-<lab>.mp4` (1280×720, about a minute, 1 to 5 MB each) with a matching `cs-poster-<lab>.jpg`. They play only when the student presses play, to save mobile data; the size is shown first. If a video file is missing, the page says so and offers the live demonstration.
- Captions are part of the picture. The voice is computer-generated (Kokoro, Apache 2.0 licence).
- Lab sheets print from `#/sheet/<lab>` for students and `#/sheet/<lab>-t` for the instructor, with answers and marks.

## Security labs: defence only

- Nothing in these labs contacts another computer, and nothing teaches how to break in. Messages, companies, people and phone numbers are invented. Training web addresses end in `.example` or `.test`, which can never be real sites, and network addresses come from the ranges reserved for documentation.
- **Real**: SHA-256, SHA-1 and HMAC (our own code, tested), AES-256-GCM with PBKDF2 and 600,000 rounds, and ECDSA P-256 signatures (the browser's own cryptography), and time-based one-time codes that match any authenticator app.
- **Estimated**: password guessing times. They use a simplified pattern search and three round speeds (100 tries an hour, 10 thousand and 10 billion a second). The ratio matters, not the exact figure.
- **Simulated**: the firewall, the login records, the database and the office. The safe-query exercise shows how typed text breaks a command by accident; if the command changes it stops with an error and never shows what a changed command could do.
- **Our own judgement**: the points in the office lab. They are not an official standard.
- Passwords typed in the labs stay in memory and are never saved or sent.
- The printed office checklist (`#/sheet/office-c`) uses the same list as the lab and starts by asking for permission.

## Database labs

- **Real**: SQLite 3, compiled to WebAssembly by the sql.js project and run in a background worker on the student's own device. Every query, error, plan and time comes from it. A command that runs longer than 8 seconds is stopped, and the data is opened again as it was. Changes to the sample databases are saved in the browser until the student presses "Put the original data back".
- **How challenges are marked**: the student's command and ours run on two different sets of data, and the results are compared. Any correct form passes, and an answer typed in by hand does not. Row order counts only when the question asks for it.
- **Staged**: the power cut. The lab stops between two commands. With a transaction it then sends ROLLBACK, which is what SQLite does by itself when it opens a file after a crash. In "Two at once" one engine runs the commands of both phones in the order shown.
- **Simplified**: the index picture. Real index pages have hundreds of branches.
- The plan checker looks for the tables, links and main columns that the client's text needs, by name. It accepts common other names, but a good plan with unusual names can still be questioned.
- SQLite is in the public domain. sql.js is under the MIT licence, which is at the top of `cs-sqlite.js`.

## Networking labs

- **Network cables**: the wire orders are T568A and T568B. The tester shows what a simple eight-light tester shows, so it cannot see a split pair, and the lab says so. It does not measure length, crosstalk or resistance.
- **Plan the Wi-Fi**: signal = transmit power − free-space loss − a small loss per metre for furniture − the loss of every wall that the straight line crosses. Wall losses are typical values in the range that makers and surveys publish. Reflections, floors, aerial direction and neighbours are not modelled, so a real building must still be walked and measured. "Covered" means −67 dBm or better in 95% of a room.
- **Inside a connection**: TCP opening, numbering, confirming, repeating and closing, with fixed piece size and one loss at a time. No window, congestion control or real timers. NAT is the common home type, where only the partner you called may answer. Public addresses come from the ranges reserved for documentation. Nothing is sent anywhere.
- **IP cameras**: pixels per metre with the four levels of IEC 62676-4 and a 1/2.7 inch sensor. Bit rates are common settings, and real ones depend on the scene. The picture is drawn with the number of dots that the camera would really have, plus a little blur.

## What is simulated, and how faithfully

- **Inside the computer**: a 3D desktop computer of our own design with 11 parts. Order of assembly, what each part does and the fault symptoms follow normal ATX practice. Beep codes differ between makers, and the page says so. It does not model exact connectors, thermal behaviour or a real BIOS. A device that cannot draw 3D (some cheaper phones) gets a picture of the computer and of every part (`cs-hero.jpg`, `cs-parts.webp`), and every step and repair still works.
- **Logic on chips**: pinouts are the standard 74HC04, 08, 32, 86, 00, 02 and 7266. It shows wiring, not propagation delay, fan-out or noise.

- **NZ-8 CPU**: an educational 8-bit accumulator machine with 64 bytes of memory and 18 instructions, in the style of SAP-1 and the Little Man Computer. The fetch–decode–execute steps follow textbook register transfers. It does not model any real processor's timing, pipeline or cache. The page says this.
- **Network**: models IPv4 addressing, masks, Ethernet switching across links, ARP, default gateways, connected and static routes (longest prefix wins), TTL, DHCP (DORA) and DNS lookups. It does not model VLANs, link speed, MAC table ageing or real latency. NAT, TCP and UDP have their own lab. Ping times are not shown, and the ping result is labelled simulated.
- **Terminal**: a simulated Linux shell (`cs-engine-shell.js`) over an in-memory file system saved in the browser. It supports about 45 commands (ls, cd, cat, mkdir, cp, mv, ln, rm, chmod, grep, wc, cut, sort, uniq, head, tail, find, du, pgrep, pkill, ps, kill, jobs, echo, pipes, `>`/`>>`, `&&`, `;`, `&`, `$VAR`, globbing, Tab completion and history). Permissions are checked against rwx bits for the user `nazon`; `/etc` and `/root` are read-only and `/etc/shadow` is refused. It is not bash: no scripting language (if/for/while), no real processes, no networking, no editor. Scripts can be made executable, but running one only explains what would happen. `reset-lab` restores the files.
- **Operating systems** (`cs-engine-os.js`): CPU scheduling (FCFS, SJF, SRTF, priority, preemptive priority, round robin) with Gantt charts and the usual averages; contiguous allocation (first, best, worst and next fit, compaction, fragmentation figures); paging address translation; FIFO, LRU and OPT page replacement with a Belady check; the Banker's safety and request algorithms; and a two-thread race-condition stepper with an optional mutex. These are exact textbook models. The console of the lessons (`cs-engine-osmix.js`) also counts the cost of a change of process and ageing. I/O bursts and multilevel queues are not modelled. The TLB and tables with several levels are calculated with formulas and not simulated.
- **Threads in every order** (`cs-engine-threads.js`): a small language with THREAD, SHARED, LOCK, WAIT, SIGNAL and FORK. The engine does not run a program once. It walks through **every** possible order and collects all results, standstills and broken promises, with one order that leads to each. A line that reads and writes a shared value takes two steps, as on a real processor. Equal states are joined, so millions of orders need only some thousand states. It is a model: it assumes that writes become visible at once and in order, which real processors do not promise without a lock.
- **Logic**: combinational circuits only. Feedback loops (latches and flip-flops) are detected and refused with an explanation. Simplification uses Quine–McCluskey (all prime implicants, essential ones first, then a greedy cover). That cover is minimal in the tested cases but is not guaranteed minimal in every case.

## Lessons with the full academic standard

A lesson with `std:2` is drawn by `cs-lesson-page.js`. The lesson file holds only content; the page, the question types and the rules are shared. The courses Introduction to Computer Science (7 lessons), Databases (7), Python Programming (12) and Operating Systems (7) follow it. The other 17 lessons still have the short form.

- **Parts:** title and study time, learning outcomes, prerequisites, introduction, key terms, theory sections (each with a check question, some with a figure that can be changed), worked examples opened step by step, case study, laboratory experiment, exercises, assignment with marking criteria, mistakes and troubleshooting, knowledge check, summary, references, mastery checkpoint.
- **Mastery:** the lesson counts as complete when every theory section is answered correctly, the needed number of exercises is solved, all steps and analysis questions of the experiment are done with a written explanation, the assignment is passed, and the knowledge check reaches 70%. Outcomes are ticked from these results, never by hand. The written explanation is saved but not marked: the page shows a model answer to compare with.
- **Old progress:** a lesson that was completed before it was rewritten stays completed, and certificates are not affected. New work is stored in `ls` inside the saved progress.
- **Question types:** choice (options in a new order each time), number, text, set of columns, reading a diagram, reading a fault, SQL script. Questions with random numbers are made and explained by the engine. After one wrong choice such a question is replaced, so it cannot be solved by trying every option.
- **Assignment:** the student's SQL script runs in SQLite on two different sheets. The program looks at the tables that come out (columns, keys, links, rows, and whether they join back to the sheet), not at the text of the script. Any correct design passes, whatever the tables are called.
- **SQL tasks:** the assignments of Databases 1 to 4, 6 and 7 are lists of tasks. Each has 10 marks: 5 for the right result on the data that the student sees, 3 on a second set with unusual cases, 2 for clear SQL. A task can also look at the data after a script (`probe`), try commands that must be refused (`tests`), or look at the plan of the database. Hints open one after another, each further one after another attempt. A model answer opens only after a right one. The second data set is hidden from the page, but somebody who reads the source code can find it.
- **Python tasks:** the assignments of the Python course are lists of tasks too, with the same 10 marks. `cs-engine-pytask.js` holds a small Python program that runs in the same worker as the student's program. It starts the student's program afresh for every test, with other values, other input or other files, and compares what it prints or returns. The two marks for a clear program come from fixed rules, for example names of one letter, a bare `except`, or a line longer than 90 characters. Endless loops are stopped after a number of steps. Lesson 1 has no hidden tests, because its programs take no input, and the page says so.
- **Tasks of the Introduction:** `cs-engine-mixed.js` marks six kinds, each with 10 marks (5 for what the student can check, 3 for unusual or hidden cases, 2 for good form). *Steps* in the step language run against tests that can be read and hidden ones, and in some tasks the number of comparisons counts. *Programs* for the NZ-8 run on the CPU engine. *Circuits* are written as expressions and compared in all rows of the table, and gates are counted. *Proofs* are checked line by line: each line must follow from the one before it by one law, and the law must be named. *Sheets* have new numbers for every student, and a second sheet with unusual values opens after the first. *Choosing parts* asks for needs that are written down and for needs that follow from them, and compares the price with the cheapest solution.
- **Tasks of Operating Systems:** two more kinds come from `cs-engine-osmix.js`. *Threads*: the student's program is tried in every order, with the numbers on the page, with other numbers and with more threads. The last two marks look at how long something stays locked. A wrong program is answered with one order that shows the mistake. *Terminal*: the student's commands and the model commands run on the same files, and the two results are compared, names, contents and rights. Hidden tests use other files, so names written out by hand do not pass. Any way that leads to the same result counts.
- **The step language** (`cs-engine-steps.js`) is pseudocode as in school books, but it really runs: INPUT, OUTPUT, ←, IF, WHILE, REPEAT, FOR, lists with positions from 1. It counts steps and comparisons, draws a flowchart from the text, and stops after 200,000 steps. It is our own language for teaching and no standard.
- **Step-by-step figures:** "Next step" shows which line runs, every name with its value, lists and objects marked with letters (two names with the same letter share one list), and the output so far. The figures in the lessons were recorded from real Python by `cs-trace-make.js`. "Step through" in the editor records the student's own program in the same way.
- **Notation:** `$...$` and `$$...$$` in lesson text become MathML, which current browsers draw without a library.

## Course projects

`#/project/river` is the project of the Introduction: a station that warns a village of a river. The student reads seven-byte messages of one night, designs the logic of the siren, chooses the parts of the station, writes the steps of the receiver and defends the plan. The village, the levels and the prices are invented, and the page says that a real warning system is planned with the authorities. 70 marks come from the computer, 30 by rubric.

`#/project/bus` is the project of Operating Systems: the computer of an invented bus station sells a seat twice, stands still for 25 minutes and then has a full disk. The student reads the log, calculates waiting times and memory, repairs four programs with threads so that they are right in every order, chooses the next computer, works in the terminal, and writes a report and a sheet for the clerks. The marks are divided in the same way.

`#/project/coop` is the project of the course Databases: description, understanding, analysis of untidy data, design, cleaning, reports, protection, written defence, reflection, and a report to print or save. 70 marks come from the computer. 30 marks are for texts, which a computer cannot judge: the student compares them with a rubric, and the report has an empty column for a teacher or colleague. Stages 4 to 6 show the tables of a finished design, so they open after the design is passed, or after four attempts. The project is not needed for the certificate.

`#/project/power` is the project of the course Python Programming: understanding, reading and checking a faulty log, finding the pattern, money and plan, a class that protects the log, the report, written defence, reflection, and the same kind of report to print. The clinic and its log are invented, and the page says so. The marks are divided in the same way: 70 from the computer, 30 by rubric.

## Progress and certificates

Progress is stored in the browser only (`localStorage` key `nazon-cs-v1`). The Progress page can download and restore it as a file. A certificate unlocks when every lesson in a course is complete, the course test is passed at 70% or more, and all practical tests of that course are passed. For Python the 12 programming assignments take the place of practical tests. An exercise that was solved in the old version of a lesson still counts.

- The certificate is one drawing (`cs-certificate.js`), A4 landscape. It can be printed, saved as a PDF, or saved as a picture. Its letters come from `cs-certificate-fonts.js`, so it looks the same on every device.
- It shows the name, course, certificate number, date, test score, practical tests, and study time (the sum of the lesson times, to the nearest half hour; a lesson that was finished in its old, short version counts with the old time). It states that it is a self-study record, not an accredited qualification.
- The number is made once, when the certificate is earned, and kept with the student's progress. **It cannot be checked by anyone else**, because nothing is stored on a server. The QR code therefore opens the course page and does not claim to verify the certificate. Real verification needs accounts and an online database.
- The signature line is left empty, to be signed by hand on paper.

## Built so far

- Dashboard, course library, lesson viewer, virtual lab, assessments, progress and certificates
- Seven courses with 50 lessons:
  - Introduction to Computer Science (7)
  - Python Programming (12)
  - Computer Architecture (2)
  - Computer Networking (8): addresses and subnets, cables and PoE, switching and routing, Wi-Fi, TCP and UDP, NAT and IPv6, IP cameras, finding faults
  - Cybersecurity (7): what security protects and the law, scams, passwords and hashing, encryption and https, networks, safe programs, incidents and backups
  - Databases (7): what a database is, SELECT, grouping, joins, design and normal forms, transactions, indexes and safety
  - Operating Systems (7): processes and threads, scheduling, memory and paging, virtual memory, deadlocks, synchronization, file systems and the Linux command line
- Labs: inside the computer (3D), Python IDE, number systems with a bit board, logic gates with a chip breadboard, CPU and assembly, network simulator with subnet calculator, network cables, Wi-Fi planner, TCP, UDP and NAT, IP cameras, Linux terminal, OS experiments (scheduling, memory, page replacement, Banker's, race conditions), four security labs, and three database labs (SQL editor with challenges, design, transactions and indexes)
- Assessments:
  - quizzes with an explanation for every option
  - short-answer exercises, with hints first and the full working after a second try
  - 60 programming tasks in Python and 11 more in the project, marked by tests that the student can read and by hidden ones
  - 35 tasks in the Introduction (steps, circuits, proofs, sheets with new numbers, choosing parts) and 13 more in the project
  - 35 tasks in Operating Systems (threads in every order, terminal, steps, sheets, choosing) and 13 more in the project
  - twenty practical lab assessments (including scheduling, page replacement and Banker's drills with random questions, and a terminal task checked against the saved file system)
  - course tests and certificates

## Planned next (shown on the dashboard as planned, with no empty pages)

- AI and machine learning visualisations
- Mathematics for computer science
- More languages (C, C++, Java, JavaScript, HTML and CSS)
- Data structures and algorithm visualisations
- More architecture lessons, including interrupts and caches
- Networking: VLANs
