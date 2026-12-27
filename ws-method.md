# NAZON Wiring Studio: how the numbers are worked out

A sizing aid. It does not replace a registered engineer. No engineer has checked it yet: use the "For the engineer" tab to get that done.

Zambia has its own rules for this work: **ZS 791, Wiring of premises (Code of practice)**. The Distribution Grid Code asks for it, and ZABS sells the text. The app uses the method and the tables of BS 7671. A registered engineer must compare them with ZS 791. (Earlier notes named ZS 382: that was wrong.)

## Method

| Step | Rule | Source |
|---|---|---|
| Cable lengths | Square routes on the plan. Up 1.1 m from the board, along the roof space, down to each point. Where the cable loops at a point, that drop counts twice, except at the last point. Plus 5% and 1 m for the check; plus 10% and 1 m for buying | App model |
| Design current Ib | Sockets: full breaker rating. Stove: 10 A + 30% of the rest. Pumps: plate current, 7.5 A for 1.1 kW and 5.2 A for 0.75 kW. Others: watts ÷ 230 V. One function (`ibOf`) gives it to the schedule, the drawings and the check | Common UK practice |
| Highest demand | Watts × diversity, and the reactive power of the pumps added at a right angle: √(P² + Q²) ÷ 230 V | App rule |
| Board upstairs | Its demand is one load on the main board. Its breaker is the next size above 1.15 × that current, with 6, 10 or 16 mm². The volts and ohms of this cable count in every circuit upstairs | App rule |
| Aircon size | Floor area × 650 BTU per m², next size up: 9, 12, 18 or 24 thousand. Above 24,000 two units | Rule of thumb |
| Light in a room | Lumens of the lamps ÷ floor area. Wanted: 110 lm/m² to live, eat and sleep in, 215 in kitchens, bathrooms and studies, 55 in corridors. Good from 90% of that | Lower end of the usual home tables |
| Number of panels | The larger of two: enough for the energy, and enough in one string for the lowest MPPT voltage with cells at 70 °C. Where panels stand on the plan, their number is used everywhere | Panel and inverter data |
| Heat in a fault | √(I² × 0.1 s) ÷ 115 must be under the smallest wire | BS 7671 regulation 434.5.2, k for copper and PVC |
| Conduits | Outside area of the cables ÷ inside area of the conduit, at most 40% | Common rule, typical cable sizes |
| Cable rating Iz | Table rating × Ca (temperature) × Cg (grouping). Needs Ib ≤ In ≤ Iz | BS 7671 Tables 4D1A, 4D4A, 4B1, 4C1 |
| Voltage drop | mV/A/m × current × length, with the current falling after each point, plus the supply cable. Limit 3% lighting, 5% other | BS 7671 Tables 4D1B, 4D4B, Appendix 4 |
| Short circuit | 0.95 × 230 ÷ (Ze + 2 × r × 1.2 × length). Must reach 5 × In (type B) or 10 × In (type C) | BS 7671, BS EN 60228 |
| Earth rod | Reading × 0.03 A ≤ 50 V, and under 200 Ω. Only checked once a reading is entered | BS 7671 Table 41.5 |
| Supply cable, RCD, changeover | Sized from the main switch | BS 7671 Table 4D1A |
| Sockets on each circuit | Tries 8 down to 3, with thicker cable only where needed. Keeps the fewest circuits with cable cost within 15% of the cheapest | App rule |

Not checked: selectivity, socket floor area, motor starting dip, lightning protection beyond the surge arrester.

## Connections: the moving diagrams

Every wire of a diagram has a current in amperes, worked out from the state of the system. The dots follow it: their direction is the direction of the current, and their speed grows with the logarithm of the current. A wire without current has no dots. In 230 V wires the dots show the way of the energy: out on the live, back on the neutral.

| Part | Rule | Source |
|---|---|---|
| Sun | 80% of the panel rating at noon, a sine between 06:30 and 17:30, a quarter of that under cloud | App model |
| Order of the inverter | Loads take the sun first, then ZESCO. The battery waits for power cuts, charges from extra sun and with up to 1 kW from ZESCO. It stops at 20%. Losses are left out of the picture | App model, same as the 24-hour model |
| Longest string | Open-circuit voltage at 0 °C must stay under the highest voltage of the inverter. Lusaka has had nights near 0 °C | Panel data in the Lab |
| Shortest string | Working voltage with cells at 70 °C must stay above the lowest MPPT voltage | Panel data in the Lab |
| Battery breaker and cable | Inverter power ÷ 0.92 ÷ battery voltage, next breaker up, copper cable clipped direct | BS 7671 Table 4D1A, method C |
| Inverter supply breaker | 1.25 × output current, next size up. The label of the inverter has the last word | Common practice |
| Current in the board | Load of the circuit × diversity ÷ 230 V. With three phases the neutral carries the vector sum | App model |
| Short circuit in the picture | 0.95 × 230 ÷ (Ze + 0.6 Ω) | Rough figure for learning |

Faults, heating, cooling, pumping and the day run faster or slower than in reality. The texts beside them give the real times.

## Drawings, tests and papers

- `ws-sheets.js` keeps every sheet as a list of lines, circles and texts in millimetres. The same list becomes the picture on the screen, the PDF, the PNG and the DXF file for AutoCAD (format R12, 1 unit = 1 mm of the real house, one layer for each trade). Everything is made on the phone, nothing is sent away.
- `ws-drawings.js`: A-01 floor plan, E-01 notes, E-02 lighting, E-03 sockets, E-04 supply, solar and water, E-05 security, E-06 single-line diagram, E-07 schedule, E-08 door charts. The floor above has the numbers 11 to 17.
- `ws-records.js`: limits for the readings. Insulation at least 1 MΩ. RCD at most 300 ms at 30 mA. Loop Zs: good under 200 Ω, a warning up to 1,667 Ω (50 V ÷ 0.03 A), then failed. R1+R2 planned = 2 × r × length at 20 °C; a warning above 1.3 times that and 0.1 Ω more.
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

## Tests: run all six after every change

    node ws-test-calc.js
    node ws-test-crosscheck.js
    python3 ws-test-crosscheck.py
    node ws-test-path.js
    node ws-test-connections.js
    node ws-test-drawings.js

- `ws-test-calc.js`: 696 checks against published table values and hand-worked sums, and 48 complete house designs.
- `ws-test-crosscheck.js` and `ws-test-crosscheck.py`: 1,500 random designs (10,374 circuits) worked out again by a separate Python program. No mismatches on 26 December 2026.
- `ws-test-drawings.js`: 1,896 checks of 38 houses, with one and two floors, with and without solar, one and three phases. Every circuit stands once on a door chart and on the single-line diagram, every text is on its paper, the PDF files open at the right places, sizes add up, no furniture stands in a doorway, and a job with two floors is the same after it is saved and opened.

- `ws-test-path.js`: 437 checks of the path of a job with 67 houses drawn without doors: every room can be reached, every room gets its light, switch and sockets, nothing stands in a doorway or on another point, the pipe follows the order of the hand, cables that are too thin for the way are found, and the job is the same after it is saved and opened.
- `ws-test-connections.js`: 401,691 checks of the diagrams in many states. What flows into a part must flow out of it again, at every part, every pole and every joint. Power into the solar system equals power out. Nothing flows back into a dead ZESCO line. Each fault trips the right device. No mismatches on 26 December 2026.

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
