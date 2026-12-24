# NAZON Computer Science Lab: architecture and limitations

Part of the NAZON platform, next to the Engineering Lab (`lab.html`) and Wiring Studio (`wiring-studio.html`). It is a separate module: it does not change Wiring Studio, and it links to the other apps from its header and footer.

## How it is built

The source is modular. `cs-build.py` joins it into one self-contained page, `cs-lab.html`, so it can be hosted on GitHub Pages or opened from a file.

| Layer | Files | Contents |
|---|---|---|
| Simulation engines (no UI) | `cs-engine-numbers.js`, `cs-engine-logic.js`, `cs-engine-cpu.js`, `cs-engine-net.js`, `cs-engine-os.js`, `cs-engine-shell.js` | Pure functions: number conversion and arithmetic, Boolean parsing and Quine–McCluskey, the NZ-8 CPU and assembler, the IPv4 network model |
| Course content (no logic) | `cs-lessons-intro.js`, `cs-lessons-archnet.js`, `cs-lessons-python.js`, `cs-lessons-os.js` | Lessons in a fixed 10-part shape: objectives, introduction, theory, diagram, worked examples, guided experiment, exercises, quiz, summary, further reading |
| Core services | `cs-core.js` | Saved progress (browser storage), marking, quiz feedback, the Python runtime and code editor |
| Lab interfaces | `cs-screen-*.js` | One screen per lab, built on the engines |
| Pages and router | `cs-views.js` | Dashboard, course library, lesson viewer, lab, assessments, progress, certificates |
| Shared | `cs-code-lessons.js` | The 11 Python lessons from the Engineering Lab's Code department, reused rather than copied |

Rebuild after changing any source: `python3 cs-build.py`.

## Testing

- `node cs-test-engines.js`: 67 checks against known textbook answers. They cover number conversions, two's complement, binary addition flags, IEEE 754 encodings, logic simplification, De Morgan, half adder, every sample CPU program, assembler errors, subnet maths, routed ping, DNS, DHCP, a missing gateway, a wrong mask, duplicate IPs and an unplugged cable.
- `node cs-test-os.js`: 63 checks of the OS engines and the shell against textbook answers (Silberschatz scheduling averages, FIFO 15 / LRU 12 / OPT 9 faults, Belady's anomaly, the Banker's safe sequence P1 P3 P4 P0 P2, races losing updates without a lock and never with one, shell permissions, pipes and redirection).
- `cs-test-crosscheck.js` plus Python: 899 random cases compared with Python's `ipaddress` and `struct` libraries and two's complement. There were no mismatches.
- Every Python exercise answer was run with real Python and gives its expected output.
- Browser tests (Playwright) cover every lab and page on desktop and on a 390 px phone screen. They include Python running in the worker, stopping an endless loop, quizzes, exercises, the course test, the certificate and all nine practical assessments.

## Code execution and safety

- **Python** is real CPython 3.12 (Pyodide 0.26.4) compiled to WebAssembly and loaded from jsDelivr on first use (about 6 MB, then cached). It runs in a Web Worker, so it cannot touch the page, cookies or storage. It is stopped after 10 seconds, and the Stop button kills it at once. `input()` reads from an Input box. Each run gets a fresh namespace.
- Nothing in the lab sends packets or touches real networks or hardware.

## What is simulated, and how faithfully

- **NZ-8 CPU**: an educational 8-bit accumulator machine with 64 bytes of memory and 18 instructions, in the style of SAP-1 and the Little Man Computer. The fetch–decode–execute steps follow textbook register transfers. It does not model any real processor's timing, pipeline or cache. The page says this.
- **Network**: models IPv4 addressing, masks, Ethernet switching across links, ARP, default gateways, connected and static routes (longest prefix wins), TTL, DHCP (DORA) and DNS lookups. It does not model VLANs, NAT, TCP or UDP behaviour, link speed, MAC table ageing or real latency. Ping times are not shown, and the ping result is labelled simulated.
- **Terminal**: a simulated Linux shell (`cs-engine-shell.js`) over an in-memory file system saved in the browser. It supports about 40 commands (ls, cd, cat, mkdir, cp, mv, rm, chmod, grep, wc, sort, head, tail, find, ps, kill, jobs, echo, pipes, `>`/`>>`, `&&`, `;`, `&`, `$VAR`, globbing, Tab completion and history). Permissions are checked against rwx bits for the user `nazon`; `/etc` and `/root` are read-only and `/etc/shadow` is refused. It is not bash: no scripting language (if/for/while), no real processes, no networking, no editor. Scripts can be made executable, but running one only explains what would happen. `reset-lab` restores the files.
- **Operating systems** (`cs-engine-os.js`): CPU scheduling (FCFS, SJF, SRTF, priority, preemptive priority, round robin) with Gantt charts and the usual averages; contiguous allocation (first, best, worst and next fit, compaction, fragmentation figures); paging address translation; FIFO, LRU and OPT page replacement with a Belady check; the Banker's safety and request algorithms; and a two-thread race-condition stepper with an optional mutex. These are exact textbook models. Context-switch cost, I/O bursts, multilevel queues, TLBs and multi-level page tables are not modelled, and the lessons say so.
- **Logic**: combinational circuits only. Feedback loops (latches and flip-flops) are detected and refused with an explanation. Simplification uses Quine–McCluskey (all prime implicants, essential ones first, then a greedy cover). That cover is minimal in the tested cases but is not guaranteed minimal in every case.

## Progress and certificates

Progress is stored in the browser only (`localStorage` key `nazon-cs-v1`). The Progress page can download and restore it as a file. A certificate unlocks when every lesson in a course is complete and the course test is passed at 70% or more. Certificates state that they are a self-study record, not an accredited qualification.

## Built so far (phase 1 plus Module F)

- Dashboard, course library, lesson viewer, virtual lab, assessments, progress and certificates
- Five courses with 30 lessons:
  - Introduction to Computer Science (7)
  - Python Programming (12)
  - Computer Architecture (2)
  - Computer Networking (2)
  - Operating Systems (7): processes and threads, scheduling, memory and paging, virtual memory, deadlocks, synchronization, file systems and the Linux command line
- Labs: Python IDE, number systems, logic gates, CPU and assembly, network simulator with subnet calculator, Linux terminal, OS experiments (scheduling, memory, page replacement, Banker's, race conditions)
- Assessments:
  - quizzes with an explanation for every option
  - short-answer exercises, with hints first and the full working after a second try
  - 12 auto-marked programming challenges
  - nine practical lab assessments (including scheduling, page replacement and Banker's drills with random questions, and a terminal task checked against the saved file system)
  - course tests and certificates

## Planned next (shown on the dashboard as planned, with no empty pages)

- Databases: SQL editor with sample data
- Cybersecurity laboratory
- AI and machine learning visualisations
- Mathematics for computer science
- More languages (C, C++, Java, JavaScript, HTML and CSS)
- Data structures and algorithm visualisations
- More architecture lessons, including interrupts and caches
- Networking: VLANs, TCP and UDP, troubleshooting
