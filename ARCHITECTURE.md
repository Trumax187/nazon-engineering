# NAZON Computer Science Lab: architecture and limitations

Part of the NAZON platform, next to the Engineering Lab (`lab.html`) and Wiring Studio (`wiring-studio.html`). It is a separate module: it does not change Wiring Studio, and it links to the other apps from its header and footer.

## How it is built

The source is modular. `build.py` joins it into one self-contained page, `dist/cs-lab.html`, so it can be hosted on GitHub Pages or opened from a file.

| Layer | Files | Contents |
|---|---|---|
| Simulation engines (no UI) | `src/sims/numbers.js`, `logic.js`, `cpu.js`, `net.js` | Pure functions: number conversion and arithmetic, Boolean parsing and Quine–McCluskey, the NZ-8 CPU and assembler, the IPv4 network model |
| Course content (no logic) | `src/content/intro.js`, `archnet.js`, `python.js` | Lessons in a fixed 10-part shape: objectives, introduction, theory, diagram, worked examples, guided experiment, exercises, quiz, summary, further reading |
| Core services | `src/core.js` | Saved progress (browser storage), marking, quiz feedback, the Python runtime and code editor |
| Lab interfaces | `src/labs/*.js` | One screen per lab, built on the engines |
| Pages and router | `src/views.js` | Dashboard, course library, lesson viewer, lab, assessments, progress, certificates |
| Shared | `../code/data.js` | The 11 Python lessons from the Engineering Lab's Code department, reused rather than copied |

Rebuild after changing any source: `python3 build.py`.

## Testing

- `node test/engines.test.js`: 67 checks against known textbook answers. They cover number conversions, two's complement, binary addition flags, IEEE 754 encodings, logic simplification, De Morgan, half adder, every sample CPU program, assembler errors, subnet maths, routed ping, DNS, DHCP, a missing gateway, a wrong mask, duplicate IPs and an unplugged cable.
- `test/crosscheck.js` plus Python: 899 random cases compared with Python's `ipaddress` and `struct` libraries and two's complement. There were no mismatches.
- Every Python exercise answer was run with real Python and gives its expected output.
- Browser tests (Playwright) cover every lab and page on desktop and on a 390 px phone screen. They include Python running in the worker, stopping an endless loop, quizzes, exercises, the course test, the certificate and the five practical assessments.

## Code execution and safety

- **Python** is real CPython 3.12 (Pyodide 0.26.4) compiled to WebAssembly and loaded from jsDelivr on first use (about 6 MB, then cached). It runs in a Web Worker, so it cannot touch the page, cookies or storage. It is stopped after 10 seconds, and the Stop button kills it at once. `input()` reads from an Input box. Each run gets a fresh namespace.
- Nothing in the lab sends packets or touches real networks or hardware.

## What is simulated, and how faithfully

- **NZ-8 CPU**: an educational 8-bit accumulator machine with 64 bytes of memory and 18 instructions, in the style of SAP-1 and the Little Man Computer. The fetch–decode–execute steps follow textbook register transfers. It does not model any real processor's timing, pipeline or cache. The page says this.
- **Network**: models IPv4 addressing, masks, Ethernet switching across links, ARP, default gateways, connected and static routes (longest prefix wins), TTL, DHCP (DORA) and DNS lookups. It does not model VLANs, NAT, TCP or UDP behaviour, link speed, MAC table ageing or real latency. Ping times are not shown, and the ping result is labelled simulated.
- **Logic**: combinational circuits only. Feedback loops (latches and flip-flops) are detected and refused with an explanation. Simplification uses Quine–McCluskey (all prime implicants, essential ones first, then a greedy cover). That cover is minimal in the tested cases but is not guaranteed minimal in every case.

## Progress and certificates

Progress is stored in the browser only (`localStorage` key `nazon-cs-v1`). The Progress page can download and restore it as a file. A certificate unlocks when every lesson in a course is complete and the course test is passed at 70% or more. Certificates state that they are a self-study record, not an accredited qualification.

## Built in this first phase

- Dashboard, course library, lesson viewer, virtual lab, assessments, progress and certificates
- Four courses with 23 lessons:
  - Introduction to Computer Science (7)
  - Python Programming (12)
  - Computer Architecture (2)
  - Computer Networking (2)
- Labs: Python IDE, number systems, logic gates, CPU and assembly, network simulator with subnet calculator
- Assessments:
  - quizzes with an explanation for every option
  - short-answer exercises, with hints first and the full working after a second try
  - 12 auto-marked programming challenges
  - five practical lab assessments
  - course tests and certificates

## Planned next (shown on the dashboard as planned, with no empty pages)

- Databases: SQL editor with sample data
- Operating systems: virtual terminal, CPU scheduling and memory experiments
- Cybersecurity laboratory
- AI and machine learning visualisations
- Mathematics for computer science
- More languages (C, C++, Java, JavaScript, HTML and CSS)
- Data structures and algorithm visualisations
- More architecture lessons, including interrupts and caches
- Networking: VLANs, TCP and UDP, troubleshooting
