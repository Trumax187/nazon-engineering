# NAZON Wiring Studio: how the numbers are worked out

A sizing aid. It does not replace a registered engineer. No engineer has checked it yet: use the "For the engineer" tab to get that done.

## Method

| Step | Rule | Source |
|---|---|---|
| Cable lengths | Square routes on the plan. Up 1.1 m from the board, along the roof space, down to each point. Where the cable loops at a point, that drop counts twice, except at the last point. Plus 5% and 1 m for the check; plus 10% and 1 m for buying | App model |
| Design current Ib | Sockets: full breaker rating. Stove: 10 A + 30% of the rest. Pump: 7.5 A plate current. Others: watts ÷ 230 V | Common UK practice |
| Cable rating Iz | Table rating × Ca (temperature) × Cg (grouping). Needs Ib ≤ In ≤ Iz | BS 7671 Tables 4D1A, 4D4A, 4B1, 4C1 |
| Voltage drop | mV/A/m × current × length, with the current falling after each point, plus the supply cable. Limit 3% lighting, 5% other | BS 7671 Tables 4D1B, 4D4B, Appendix 4 |
| Short circuit | 0.95 × 230 ÷ (Ze + 2 × r × 1.2 × length). Must reach 5 × In (type B) or 10 × In (type C) | BS 7671, BS EN 60228 |
| Earth rod | Reading × 0.03 A ≤ 50 V, and under 200 Ω. Only checked once a reading is entered | BS 7671 Table 41.5 |
| Supply cable, RCD, changeover | Sized from the main switch | BS 7671 Table 4D1A |
| Sockets on each circuit | Tries 8 down to 3, with thicker cable only where needed. Keeps the fewest circuits with cable cost within 15% of the cheapest | App rule |

Not checked: conduit fill, selectivity, heating during a fault, socket floor area, motor starting dip, solar string voltage, lightning protection beyond the surge arrester.

## Tests: run all three after every change

    node ws-test-calc.js
    node ws-test-crosscheck.js
    python3 ws-test-crosscheck.py

- `ws-test-calc.js`: 586 checks against published table values and hand-worked sums, and 48 complete house designs.
- `ws-test-crosscheck.js` and `ws-test-crosscheck.py`: 1,500 random designs (10,374 circuits) worked out again by a separate Python program. No mismatches on 23 December 2026.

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
