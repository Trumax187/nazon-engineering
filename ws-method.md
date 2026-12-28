# NAZON Wiring Studio: how the numbers are worked out

A sizing aid. It does not replace a registered engineer. No engineer has checked it yet: use the "For the engineer" tab to get that done.

Zambia has its own rules for this work: **ZS 791, Wiring of premises (Code of practice)**. The Distribution Grid Code asks for it, and ZABS sells the text. The app uses the method and the tables of BS 7671. A registered engineer must compare them with ZS 791. (Earlier notes named ZS 382: that was wrong.)

## Method

| Step | Rule | Source |
|---|---|---|
| Cable lengths | Square routes on the plan. Up 1.1 m from the board, along the roof space, down to each point. Where the cable loops at a point, that drop counts twice, except at the last point. Plus 5% and 1 m for the check; plus 10% and 1 m for buying | App model |
| Design current Ib | Sockets: full breaker rating. Stove: 10 A + 30% of the rest, and 5 A more when the cooker unit has a socket. Pumps: plate current, 7.5 A for 1.1 kW and 5.2 A for 0.75 kW. Others: watts ÷ 230 V. One function (`ibOf`) gives it to the schedule, the drawings and the check | Common UK practice |
| Highest demand | Two methods, and the higher one counts. **Guide method:** lights 66%, sockets 100% of the largest circuit's breaker + 40% of every other one, geyser and pump 100%, stove as above, aircon 100% of the largest + 75% of the others. **List of loads:** watts × a share for each kind, pumps with their reactive power, + 15% for growth. The designer may choose the list alone or a measured current, and the papers then say so | Allowances of the IET On-Site Guide; the list is an app rule |
| Highest fault current | 230 V ÷ measured loop live to neutral, twice that between three phases, or the number of ZESCO, whichever is higher. Until one of them is known the check of the breakers (6 kA) stays open | Usual rule of thumb for three phases |
| Heat in a wire at a short circuit | (115 × mm²)² must be more than the energy a class-3 breaker lets through at that fault current | BS EN 60898-1, tables ZA.1 and ZA.2; BS 7671 regulation 434.5.2 |
| Board upstairs | Its demand is one load on the main board. Its breaker is the next size above 1.15 × that current, with 6, 10 or 16 mm². The volts and ohms of this cable count in every circuit upstairs | App rule |
| Aircon size | Floor area × 650 BTU per m², next size up: 9, 12, 18 or 24 thousand. Above 24,000 two units | Rule of thumb |
| Light in a room | Lumens of the lamps ÷ floor area. Wanted: 110 lm/m² to live, eat and sleep in, 215 in kitchens, bathrooms and studies, 55 in corridors. Good from 90% of that | Lower end of the usual home tables |
| Number of panels | The larger of two: enough for the energy, and enough in one string for the lowest MPPT voltage with cells at 70 °C. Where panels stand on the plan, their number is used everywhere | Panel and inverter data |
| Conduits | Outside area of the cables ÷ inside area of the conduit, at most 40% | Common rule, typical cable sizes |
| Cable rating Iz | Table rating × Ca (temperature) × Cg (grouping). Needs Ib ≤ In ≤ Iz | BS 7671 Tables 4D1A, 4D4A, 4B1, 4C1 |
| Voltage drop | mV/A/m × current × length, with the current falling after each point, plus the supply cable. Limit 3% lighting, 5% other | BS 7671 Tables 4D1B, 4D4B, Appendix 4 |
| Smallest fault current | 0.95 × 230 ÷ (loop live to neutral at the main switch + 2 × r × 1.2 × length). 0.8 Ω is assumed until it is measured. Must reach 5 × In (type B) or 10 × In (type C). The cable to a board upstairs may trip more slowly, if it stands (2.55 × In)² × 120 s (60 s up to 32 A) | BS 7671, BS EN 60228, BS EN 60898-1 |
| Loop live to earth | Kept apart from the loop to the neutral. With a rod of the house (TT) it is about as large as the rod, and the RCD protects. With an earth from ZESCO (TN-S, TN-C-S) the breaker is checked as well | BS 7671 chapter 41 |
| Earth rod | Reading × 0.03 A ≤ 50 V, and under 200 Ω. Only checked once a reading is entered | BS 7671 Table 41.5 |
| Supply cable | Armoured, in the ground (method D, soil 25 °C unless changed) or on a wall (method C). Rating × temperature ≥ main switch. RCD and changeover are sized from the main switch | BS 7671 Tables 4D4A, 4D4B, 4B2 |
| Earth wire and bonding | 16 mm² up to a supply of 35 mm², then half of it. Bonding: at least half of the earth wire, and for TN-C-S by its own table | BS 7671 Tables 54.7 and 54.8, regulation 544.1.1 |
| Heat and grouping | The step Pipes asks where the pipes run: 35 °C above a ceiling, 45 °C under iron sheets, 50 °C without moving air. Circuits in one pipe × pipes that touch gives the grouping | BS 7671 Tables 4B1 and 4C1; the temperatures are an app rule |
| Sockets on each circuit | Tries 8 down to 3, with thicker cable only where needed. Keeps the fewest circuits with cable cost within 15% of the cheapest | App rule |

The tables are those of BS 7671:2018. Amendment 4 of 2026 and ZS 791:2014 have not been compared: that needs a professional.

Not checked for houses: selectivity, socket floor area, motor starting dip, lightning protection beyond the surge arrester.

## Connections: the moving diagrams

Every wire of a diagram has a current in amperes, worked out from the state of the system. The dots follow it: their direction is the direction of the current, and their speed grows with the logarithm of the current. A wire without current has no dots. In 230 V wires the dots show the way of the energy: out on the live, back on the neutral.

| Part | Rule | Source |
|---|---|---|
| Sun | 80% of the panel rating at noon, a sine between 06:30 and 17:30, a quarter of that under cloud | App model |
| Order of the inverter | Loads take the sun first, then ZESCO. The battery waits for power cuts, charges from extra sun and with up to 1 kW from ZESCO. It stops at 20%. Losses are left out of the picture | App model, same as the 24-hour model |
| Longest string | Open-circuit voltage at 0 °C must stay under the highest voltage of the inverter. Lusaka has had nights near 0 °C | Panel data in the Lab |
| Shortest string | Working voltage with cells at 70 °C must stay above the lowest MPPT voltage | Panel data in the Lab |
| Battery breaker and cable | Inverter power ÷ 0.92 ÷ voltage of the nearly empty battery, next breaker up, copper cable clipped direct | BS 7671 Table 4D1A, method C |
| Inverter supply breaker | 1.25 × output current, next size up. The label of the inverter has the last word | Common practice |
| Current in the board | Load of the circuit × diversity ÷ 230 V. With three phases the neutral carries the vector sum | App model |
| Short circuit in the picture | 0.95 × 230 ÷ (Ze + 0.6 Ω) | Rough figure for learning |

Faults, heating, cooling, pumping and the day run faster or slower than in reality. The texts beside them give the real times.

## Drawings, tests and papers

- `ws-sheets.js` keeps every sheet as a list of lines, circles and texts in millimetres. The same list becomes the picture on the screen, the PDF, the PNG and the DXF file for AutoCAD (format R12, 1 unit = 1 mm of the real house, one layer for each trade). Everything is made on the phone, nothing is sent away.
- `ws-drawings.js`: A-01 floor plan, E-01 notes, E-02 lighting, E-03 sockets, E-04 supply, solar and water, E-05 security, E-06 single-line diagram, E-07 schedule, E-08 door charts, P-01 all pipes with their numbers, P-02 the list of pipes (from, to, metres). The floor above has the numbers 11 to 17.
- `ws-records.js`: limits for the readings. Insulation at least 1 MΩ. RCD at most 300 ms at 30 mA. Loop Zs: good under 200 Ω, a warning up to 1,667 Ω (50 V ÷ 0.03 A), then failed. R1+R2 planned = 2 × r × length at 20 °C; a warning above 1.3 times that and 0.1 Ω more.
- `ws-fields.js`: a page that is drawn again changes only what is different (`putH`), so a field in which somebody is typing keeps its place. New code that draws a part of a page with fields in it must use `putH`, not `innerHTML`. A date counts when its year has four digits, and 26 is taken as 2026. A reading may be written as 45, 45 ohm, 0,35, >999 or OL. "< 200" is the limit and not a reading: it stays where it was written, the field asks for the number on the tester, and it does not count as filled in.
- The record of tests is not a certificate. A registered person signs that one.
- `ws-client.js`: the pictures come from the 3D model of the same plan. The days of work are a first guess: 20 points a day for pipes, 25 for cables and for fittings.

## The path of a job

`ws-path.js` and `ws-path.css` lead a job through 11 steps: client, house plan, points, show the client, pipes, cables, connections, tests, ZESCO, solar and water, handover. The state is kept in `S.gd` and saved with the job.

- The order in which the points of a circuit are joined with pipe is the order of the cable. All lengths, the voltage drop, the materials and the drawings follow it. Points that nobody joined follow by the shortest way, as before.
- On the way the plan and the 3D view show only what is built so far.
- "For me" uses Auto-design, but only for the parts of that step, and only where they are missing. Points that were placed by hand stay.
- The doors are placed so that every room can be reached from the front door.
- Ticks for cables, connections and power are a checklist for practice and for the job. They do not replace the measurements on the page Tests.
- The button All tools leaves the path and shows every page. Jobs from before this version open at the house plan and keep their points.

## Big buildings: shops, schools, offices, workshops, factories

A new job asks: house or flat, or a big building. For a big building the same 11 steps work with other parts and other sums (`S.wk` in the job). Up to nine floors. Seven example buildings can be loaded and changed.

| Step | Rule | Source |
|---|---|---|
| Motor current | Typical current at 400 V for each kW. The plate of the motor comes first | IEC 60947-4-1, table of motor currents |
| Load of a board | Kilowatts × share of the time in use × share of the circuits that run together: 0.9 for 2 or 3 circuits, 0.8 for 4 or 5, 0.7 for 6 to 9, 0.6 for 10 and more. Lights count in full. Boards behind it are added with the same shares. Real and reactive power are added at a right angle. Never less than the largest load alone | Schneider Electrical Installation Guide, after IEC 61439 |
| Sockets of 32 A | 35% of their current at one time | App rule |
| Main breaker of a board | Load + room for growth (25%, can be changed), and at least 1.6 × the largest breaker behind it, so that the nearest one trips first | Common rule |
| Cable | Copper, 4 cores, armoured, PVC 70 °C or XLPE 90 °C. Table rating × heat × grouping ≥ breaker. For motors: ≥ 1.25 × motor current, because the overload relay protects the cable | BS 7671 tables 4D4A, 4E4A, 4B1, 4C1 |
| Voltage lost | From the supply to the end of the cable. Supply from ZESCO at 400 V: 3% for lights, 5% for the rest. Own transformer: 6% and 8% | BS 7671 Appendix 4 |
| Start of a motor | The start current flows through all cables from the supply to the motor, and the volts of each one count. 7.2 × its current direct, a third of that in star-delta, 3.5 × with a soft starter, 1.1 × with a speed drive. The voltage may fall by 15% at most | Common values |
| Short circuit | Transformer: 1.05 × rating ÷ (√3 × 400 V × impedance), 4% up to 630 kVA, 5% up to 1,000, then 6%. The cables behind it are added. Breakers are chosen above that | IEC 60909, simple form |
| Earth fault | 0.95 × 230 V ÷ impedance of the loop must trip the breaker: 10 × type C, 20 × type D. When it is too small, an RCD of 30 or 300 mA or a leakage relay is added | BS 7671 regulation 411 |
| Transformer | Load + room for growth, next size up | Common sizes 50 to 2,000 kVA |
| Power factor | Above 100 kVA it must be 0.92 or more. The capacitors are chosen for 0.95 | Zambian distribution grid code 2.6.4.1 |
| Earth of a substation | 10 Ω or less | Zambian distribution grid code 2.6.2.1.1 |
| Light | Lumens × use of the room × 0.8 ÷ area. Wanted: 500 lux in offices, 300 in workshops and classrooms, 200 in toilets, 150 in stores, 100 in warehouses and corridors | EN 12464-1 |
| Escape | Emergency lights in every area from 60 m² and on the ways out, signs above the exits, 3 hours | BS 5266 |
| Generator | Load × 1.1, and large enough that the voltage falls by less than 20% when the largest motor starts | Common rule |
| Solar without batteries | 6 m² of roof for 1 kW, 60% of the roof, 5.5 hours of sun, 22% losses | App model |

Files: `ws-works.js` (sums), `ws-works-plan.js` (plan, examples, steps), `ws-works-ui.js` (page Power design, tests, materials), `ws-works-draw.js` (sheets, record of tests, building book), `ws-works-3d.js`, `ws-works-start.js` (moving starters).

Not worked out: tripping curves of large breakers, harmonics, lightning protection, areas with danger of explosion (filling stations, dust in large mills), supply at 33 kV. **A registered engineer must check and sign every big building.**

## Changing one room

`ws-room.js`. A tap on a room shows the button Edit (two quick taps open the window at once). It works in every step and on every floor.

- **Name and use are two things.** `r.n` is the name that stands on the plan and the drawings. `r.u` is what the room is used as, and is only there when the name does not say it. Light, switches, sockets and all checks follow the use (`has()` reads `r.u` first). Two rooms of one floor cannot have the same name, because a switch finds its lights by the name of the room.
- **Size.** 3.6, 3,6 and 3600 all mean 3.6 m. The rooms beside it can move along, give or take the space, or stay. "Move along" first tries to shift them without changing their size. When that would tear two rooms apart that share a wall, the whole line of walls moves instead, and the window says which rooms change with it.
- Points and furniture up to 40 cm from a wall stay at that wall, the others keep their place in proportion. Doors less than 1 m from a corner stay at that corner. Solar panels stay together. Nothing changes before Save, and Undo takes it back.

## Walls as lines, rooms of any shape, doors that move

`ws-shape.js` (shapes, doors), `ws-walls.js` and `ws-walls.css` (drawing and moving). In the step House plan there are four tools: Select and move, Draw walls, Box room, Doors.

- **The net.** All walls of a floor are one net of corners and pieces (`wlNet`). `wlAdd` lays a line into it. Where lines close an area, there is a room (`wlFaces`). A line across a room makes two rooms of it: the larger part keeps the name, and points and doors stay where they are. A line that closes nothing stays as a wall alone (`S.wl`, one list for each floor). Areas under 0.3 m² are no rooms.
- **Shape.** A plain box has only x, y, w and h, as before, so older jobs open without a change. Any other room also has `r.p`, its corners in the order of the clock. `r.isl` marks a room that stands free inside another one. `rA` gives the real floor area, and lights, sockets, aircon, heat and prices use it.
- **Snapping.** A point goes to a corner, to a wall, in line with another corner, or to whole steps of 5 cm (25 cm in big buildings). The middle of a wall counts too, but not while a photo is traced. "Only straight walls" keeps lines level or upright. Slanting walls can be drawn; they cannot carry a door or a window.
- **Sizes** are measured from the middle of one wall to the middle of the next. The length of the last wall, the distance to the next wall and the place and width of a door can be typed.
- **Moving a wall** (`wlShift`) moves the whole straight wall or only one piece. Points and furniture at the wall go with it. It stops where it would pass another wall.
- **Taking a wall out** (`wlDel`) joins the two rooms. The one with a name of its own keeps it. A room without its outside wall is open and is no room any more.
- **Doors.** `d.f` = hinges at the other end, `d.out` = opens the other way, `d.k` = two leaves, sliding, or an opening without a door, `d.t` = distance of its wall from the side of the box around the room. A door keeps to its piece of wall between two corners. The suggested doors come from the same rule as "Put the doors in for me" and are only placed when somebody taps them.

What was taken from other programs: chains of lines, snapping and typed lengths from AutoCAD; straight by itself, and "draw first, then type the size", from SolidWorks; doors that slide along the wall, and walls that stay joined when they move, from the floor plan apps.

## Pipes one by one

`ws-pipes.js` and `ws-pipes.css`. In the step Pipes (Cable ways in a big building) a tap on a pipe chooses it.

- **What is kept.** `S.gd.ord` holds the points that have their pipe. `S.gd.pf` says from which point each pipe comes (0 = the board), so a circuit may branch. `S.gd.ps` holds the way of each pipe: along first (`H`), up first (`V`), or the place where it was dragged to. A job from before has only `ord`: then each pipe comes from the point laid before it, as it always was.
- **Delete** takes out one pipe and no other. The point at its end is open again and gets a ring. Pipes behind it stay where they are, and hang on the line again as soon as one of their points is joined. "Delete it and the pipes after it" takes the whole rest of the line. If the cable of that circuit was in already, it comes out, and its points have to be connected again.
- **Lay again.** The next pipe starts at the point marked Start. A tap on a point that has its pipe, or on the board, makes that one the start. Two points that are joined already cannot be joined a second time, so there is never a ring.
- **Move.** Drag the chosen pipe. It stays level or upright, catches at walls and points, and its length is worked out again. "Take the other corner" turns it round the other way.
- **Lengths** (`runs`) follow the pipes as they are laid. Where a circuit branches, each piece carries only the load behind it. Materials, voltage drop, drawings and the 3D view use the same pipes (`legs`).
- **Ways.** Every corner has 90 degrees, on the plan, in the drawings and in 3D. The pipes of the lights branch: each light hangs on the nearest one, and at most two pipes go on from a light. Sockets and all others stay one line, because the cable is looped from one to the next. That line starts with the nearest point each time and is then shortened as long as turning a part of it round makes it shorter. Of the two corners, a pipe takes the one that does not lie on another pipe of its circuit.
- **Lay all again the short way** takes all pipes out and lays them again by these rules. Jobs from before 28 December 2026 keep their old ways until this button is used. Cables and connections that are done stay done. Undo brings the old ways back.
- **Undo** and Ctrl Z take back up to 60 steps while the page is open. The Delete key deletes the chosen pipe.
- In the steps from Pipes on, a tap on a room no longer offers to edit the room. Rooms are changed in the steps House plan and Points.

## Numbers, copies and kinds of switches

`ws-number.js` and `ws-number.css`.

- **Numbers of points.** Sockets, lights, switches and most other parts are counted for themselves, over the whole building: socket 1, 2, 3, light 1, 2, 3. The first count goes from room to room and clockwise in each room. After that a point keeps its number (`i.no`) as long as it exists. A new one takes the lowest number that is free.
- **Numbers of pipes** (`S.gd.pn`) work the same way. The pipe down to a switch has its own number.
- **On the plan** the numbers look for a free place beside the symbol. On a small screen the numbers of the points come when the plan is made larger with +, while the pipes are shown. The button 123 hides them.
- **Find.** 12 shows everything with that number. "socket 12", "pipe 7" or "S1" go straight there. Messages about a wrong point say its number and its room.
- **Copy it to other places** (tap a point): every tap on the plan puts one more, until Done. Things that hang on a wall go to the wall beside the tap, and not into a door opening. **One more in this room** looks for a free place by itself.
- **Kind of switch**: 1-way, 2-way, intermediate, pull cord. A 2-way switch needs a second one in the same room, and an intermediate switch needs two of them. The window says so and can put them.
- When sockets are added or taken away before the pipes are laid, the circuits are shared out again: the fewest circuits whose cable, pipe, breaker and work cost within 15% of the cheapest.
- **Drawings.** S1/12 is socket 12 on circuit S1.

## Tests: run all fifteen after every change

    node ws-test-calc.js
    node ws-test-works.js
    node ws-test-room.js
    node ws-test-walls.js
    node ws-test-pipes.js
    node ws-test-number.js
    node ws-test-fields.js
    node ws-test-supply.js
    node ws-test-backup.js
    node ws-test-solar.js && python3 ws-test-solar-check.py
    node ws-test-crosscheck.js
    python3 ws-test-crosscheck.py
    node ws-test-path.js
    node ws-test-connections.js
    node ws-test-drawings.js

- `ws-test-calc.js`: 696 checks against published table values and hand-worked sums, and 48 complete house designs.
- `ws-test-crosscheck.js` and `ws-test-crosscheck.py`: 1,500 random designs (10,434 circuits, with demand by both methods, supply cable and earth wires) worked out again by a separate Python program. The Python program also checks that every point is reached once and that no line is longer than going to the nearest point each time. No mismatches on 28 December 2026.
- `ws-test-drawings.js`: 2,108 checks of 32 houses, with one and two floors, with and without solar, one and three phases. Every circuit stands once on a door chart and on the single-line diagram, every text is on its paper, the PDF files open at the right places, sizes add up, no furniture stands in a doorway, and a job with two floors is the same after it is saved and opened.

- `ws-test-path.js`: 448 checks of the path of a job with 67 houses drawn without doors: every room can be reached, every room gets its light, switch and sockets, nothing stands in a doorway or on another point, the pipe follows the order of the hand, cables that are too thin for the way are found, and the job is the same after it is saved and opened.
- `ws-test-works.js`: 9,415 checks of the big buildings: 7 examples, each with 6 kinds of supply, cable and heat. The numbers of the tables fit the resistance of copper, the sums of every board and every cable are worked out a second time, every fault trips something, every area has enough light, every circuit stands in the cable schedule, on a board diagram and on a door chart, all materials are counted, and the job is the same after it is saved and opened.
- `ws-test-room.js`: 49,728 checks of changed rooms: all example houses and big buildings with 535 random new sizes. No room lies over another, rooms that share a wall still share it, every point stays in its room and at its wall, no door is lost, and a room with a name of its own gets the same light, switches and sockets as before.
- `ws-test-walls.js`: about 88,000 checks of walls drawn as lines: random lines, slanting ones too, in all example houses and buildings. No room lies over another, no floor area and no door is lost, no point moves or changes its room, a wall that is taken out joins the rooms again, a wall that is moved back gives the same plan, a door stands where the pointer showed it, the drawings can be made, and a saved job comes back the same. `node ws-test-walls.js 5` takes other random lines.
- `ws-test-pipes.js`: about 190,000 checks of single pipes: in all example houses pipes are deleted, moved, turned, joined from any point to any other and taken back in random order. Deleting takes out one pipe and leaves the others where they are, every point is reached once, and length, cable and voltage drop are the same as in a second, simple calculation. The same for the cable ways of big buildings. `node ws-test-pipes.js 5` takes other random steps.
- `ws-test-number.js`: about 82,000 checks of the numbers: no number twice, the others keep theirs when one is deleted, a saved job keeps them, every number is found, copies hang on a wall of the right room and not in a door, the list of pipes has the metres of the materials.
- `ws-test-fields.js`: 359 checks of the fields: readings, dates while they are typed, what counts as filled in, and that the window of every kind of part opens.
- `ws-test-supply.js`: 422 checks of the supply: examples from outside the app (demand of a teaching example, the printed tables for armoured cable and for the energy of breakers), a motor worked out by hand, all example houses with one and three phases and all ways of counting, jobs from before.
- `ws-test-backup.js`: 772 checks of the house in a power cut: inverter, generator and both, in all example houses, with one and two floors: message, parts list, drawings, readings, house book, whole house on backup.
- `ws-test-solar.js`: 23,073 checks of 1 to 40 panels of each kind on every inverter, with one and two solar inputs. `ws-test-solar-check.py` works out 2,160 of these designs again in Python, without looking at the code of the app.
- `ws-test-connections.js`: about 412,000 checks of the diagrams in many states. What flows into a part must flow out of it again, at every part, every pole and every joint. Power into the solar system equals power out. Nothing flows back into a dead ZESCO line. Each fault trips the right device. Motor starters hold themselves, never start by themselves after a power cut, and never close star and delta together. No mismatches on 27 December 2026.

These show the app follows the method above. They do not show that the method matches a real house: that is what the Site check tab is for.

## Corrected on 23 December 2026

1. Socket circuits looped at each socket were measured with one drop per socket instead of two. Cable was under-counted and long circuits passed the voltage drop check when they should have failed.
2. The pump's armoured cable used ratings for 90 °C cable (36 A for 2.5 mm²). It now uses 70 °C ratings (28 A).
3. The pump current ignored its power factor: 4.8 A is now 7.5 A.
4. Fault current now allows for a low supply voltage (0.95).
5. The earth rod check always showed a tick, even with no reading.
6. The RCD, changeover and supply cable stayed at 63 A and 16 mm² for bigger main switches.
7. Switch wires were counted several times over in rooms with 2-way switches, and their conduit was left out.
8. The gate motor cable was counted twice, and the pump's type C breaker was listed as a normal one.

## Corrected on 26 December 2026

1. The schedule showed 4.8 A for the pump and 26.1 A for the stove, the cable check 7.5 A and 14.8 A. Now both use the same number, and the demand counts the reactive power of the pump.
2. The printed sheet named two different numbers of solar panels.
3. A house with an inverter has two boards. The materials list had one, and no battery cable, battery breaker, lugs, bonding cable or DC box.
4. Only a 12,000 BTU aircon could be placed, also where the room needs 18,000.
5. The solar tab could suggest two panels, too few to wake up the inverter.

## Corrected on 28 December 2026

1. In the step Tests the page was drawn again at every change. A date jumped back to the day as soon as the first figure of the year was typed, and the next field lost its place.
2. "< 200" in the field for the earth rod disappeared without a word. The grey limits stood inside the empty fields and looked like readings. Now they stand under the fields.
3. A tap on the prepaid meter did not open its window.
4. The loop reading from live to earth was used for the short circuit from live to neutral. With an earth rod of 45 Ω every circuit failed. There are two readings now.
5. The highest fault current was worked out from the highest impedance (288 A), so the check of the breakers and of the heat in the wires always passed.
6. The demand of sockets was counted very low (200 W each, 40%). The guide method now stands beside it, and the higher number counts. Main switches of older jobs may grow, and the app says so when such a job is opened.
7. The buried supply cable was rated like single wires in a conduit. For three phases of 100 A and 125 A it was too small.
8. When a motor behind a second board starts, the volts lost in the cable to that board were left out.
9. Impossible numbers, such as 40 hours a day, were accepted. The field now refuses them and says what it takes.
10. The earth wire was always 16 mm², also for a supply of 50 mm². The socket of the cooker unit was not counted.
11. The link of neutral and earth in a power cut was only mentioned in two notes. Without it the RCD of the backup board cannot trip. It is now a question to answer, a part to buy, a symbol on the single-line diagram, two readings in the record of tests, and a yearly check in the house book.
12. With the whole house on backup, the single-line diagram and the parts list left the inverter out.

## Neutral and earth in a power cut

- ZESCO joins neutral and earth at its transformer. When the inverter cuts the house off, this link is gone and the neutral floats. A fault to earth then finds no way back.
- The link is made again beside the inverter, before the RCD, once, and only while the inverter runs alone. With ZESCO on it must be open: a fixed wire would trip the RCD.
- "The inverter does it" counts only with the page of its manual. Otherwise the parts list holds a contactor with a contact closed at rest, at least 40 A and not smaller than the supply of the inverter.
- The proof is a measurement: ZESCO cut off, neutral to earth at the backup board not more than 5 V, and the time of the RCD in this state. The 5 V is an app rule. The T button of an RCD works without the link, so it proves nothing here.
- Basis: IET Code of Practice for Electrical Energy Storage Systems, IEC 60364-8-82, BS 7671 section 551. What ZS 791 asks for here has not been checked: requires professional verification.

## Solar side

| Step | How | Basis |
|---|---|---|
| Longest string | Voc × number × (1 + coefficient × (25 − coldest morning)). 0 °C unless changed. It must stay under the limit of the inverter | IEC 62548 |
| Shortest string | Vmp × number, at a cell of 70 °C. It must reach the start voltage of the inverter | App rule for the 70 °C |
| Sharing the panels | Strings on one solar input have the same length. Two inputs may have different ones. The app proposes only numbers of panels that can be wired | IEC 62548 |
| DC breaker | Volts of the longest string on a cold morning (550, 800 or 1000 V). Current: 1.25 × Isc ÷ 0.8 | IEC 60364-7-712; 0.8 is an app rule |
| Fuses | Needed when (strings on one input − 1) × Isc is more than the largest fuse of the panel. Size from 1.5 to 2.4 × Isc and not over that fuse | IEC 62548 |
| Surge arrester | 1.2 × Voc of the longest string, and not under its cold voltage | IEC 61643-32 |
| Solar cable | 1.25 × Isc under a hot roof (0.92), and not more than 3% of the volts lost | EN 50618 table A.3; the 3% is an app rule |
| Battery breaker | Power ÷ 0.92 ÷ voltage of the nearly empty battery | App rule |
| Supply of the inverter | With an earth rod of the house (TT): an RCD of 100 mA, delayed, as a breaker does not trip at a fault to earth there | BS 7671 chapter 41 and section 712 |

Usual values, not those of one maker: volts and currents of panels and inverters, the largest fuse of a panel (450 W: 20 A, 550 W: 25 A, 100 W: 10 A), and two solar inputs from 5 kW on. Many 5 kW inverters have only one: the page asks for it. Not known to the app: the short-circuit current of the battery, and the highest short-circuit current that the inverter accepts. The page says what the label must show.

Corrected on 28 December 2026, solar side:

13. The DC breaker (32 A, 550 V) and the surge arrester (600 V) were fixed texts. They are worked out now.
14. The numbers that somebody tried in the moving solar diagram also changed the drawings and the parts list of the job. They no longer do.
15. Some numbers of panels were shared into strings that the app itself called wrong (7 + 6 + 6). It now looks for a way that works, and proposes the next number if there is none.
16. Strings were never longer than 10 panels, also on an 800 V inverter.
17. The solar cable was counted once, also for two or three strings.
18. The power could be switched on and the job finished with no test filled in, and the steps ZESCO and Handover said nothing. Both now show what is missing. Readings that need the power (loop, RCD, neutral to earth) are counted apart from those with the power off.
