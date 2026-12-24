// NAZON CS Lab: course content - Python, lesson 3 (arithmetic, formulas, stored decimals, rounding). Prices and buildings are invented. The case study follows the report GAO/IMTEC-92-26 of 1992.
const PY3=(()=>{const{P,PE,L,lines,stops,mc,num,word,TAB,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const GEN={
 divs(rnd){const b=3+rnd(9),a=b*(2+rnd(9))+rnd(b),k=rnd(2);return num(`What is ${a} ${k?'%':'//'} ${b} ?`,k?a%b:Math.floor(a/b),`${b} fits ${Math.floor(a/b)} times into ${a}, and ${a%b} is left over. ${k?'% gives the rest.':'// gives how many times.'}`,'Divide as in primary school: how many times, and what is left?',{py:`print(${a} ${k?'%':'//'} ${b})`})},
 order(rnd){const a=2+rnd(8),b=2+rnd(8),c=2+rnd(4),d=1+rnd(9),[e,v,w]=pick(rnd,[[`${a} + ${b} * ${c}`,a+b*c,`First the product, ${b*c}, then the sum.`],[`(${a} + ${b}) * ${c}`,(a+b)*c,`The bracket comes first: ${a+b}.`],[`${a} * ${c} ** 2`,a*c*c,`The power comes before the product: ${c*c}.`],[`${a} * ${b} - ${c} * ${d}`,a*b-c*d,`Both products first: ${a*b} and ${c*d}.`],[`-${c} ** 2 + ${d}`,-c*c+d,`The power is worked out before the minus sign: ${c*c}, then −${c*c}.`],[`${a} - ${b} - ${c}`,a-b-c,`Equal rank goes from left to right: ${a-b}, then minus ${c}.`],[`2 ** ${c} * ${d}`,2**c*d,`The power first: ${2**c}.`]]);return num(`What is ${e} ?`,v,`${w} The result is ${v}.`,'Powers first, then * and /, then + and −.',{py:`print(${e})`})},
 ceil(rnd){const need=600+50*rnd(90),one=pick(rnd,[410,450,550,585]),n=Math.ceil(need/one);return num(`A building needs ${need} W from solar panels of ${one} W. How many panels must be bought?`,n,`${need} ÷ ${one} = ${(need/one).toFixed(2)}. Panels are sold whole, and ${n-1} would give only ${(n-1)*one} W. So ${n}.`,'Half a panel cannot be bought, and too little power is not allowed.',{py:`import math\nprint(math.ceil(${need} / ${one}))`})},
 grow(rnd){const p=1000*(1+rnd(9)),r=pick(rnd,[5,10,20]),n=2+rnd(2),v=p*(1+r/100)**n;return num(`K${p} grows by ${r}% each year. How much is it after ${n} years? Two decimals are enough.`,r2(v),`${p} × ${1+r/100}^${n} = ${r2(v)}. The second year is calculated from the larger amount, so it is more than ${n} × ${r}%.`,'Multiply by the growth factor once for each year.',{py:`print(round(${p} * (1 + ${r} / 100) ** ${n}, 2))`,tol:.011})},
 parts(rnd){const m=61+rnd(600);return word(`A repair took ${m} minutes. What does the program print?`,[`${Math.floor(m/60)} h ${m%60} min`],`${m} // 60 = ${Math.floor(m/60)}, and ${m} % 60 = ${m%60}.`,'// gives the full hours, % the minutes that are left.',{fig:L(`minutes = ${m}\nprint(minutes // 60, "h", minutes % 60, "min")`),py:`minutes = ${m}\nprint(minutes // 60, "h", minutes % 60, "min")`})}};
const POOL=[
 mc('Why does 0.1 + 0.2 == 0.3 give False?',['Python adds decimals one after the other and loses the last digit each time','0.1 and 0.2 are not stored exactly','== works only with whole numbers','The result is a text'],1,['Only one addition takes place.','Correct: in binary their digits never end, so they are cut. The tiny errors do not cancel.','== can compare any values.','It is a float.']),
 mc('How should two measured or calculated floats be compared?',['With ==','By looking whether the difference is smaller than a tolerance','By turning both into texts and comparing them letter by letter','They cannot be compared'],1,['A difference in the sixteenth digit makes it False.','Correct: abs(a - b) < 0.001, or math.isclose(a, b).','Texts can differ although the values are the same.','They can, with care.']),
 mc('What is the safest way to store K12.50 in a program for an accountant?',['As the float 12.5','As the whole number 1250, in ngwee','As the text "K12.50"','As the float 12.500000'],1,['This one is exact, but K0.10 is not, and the errors add up.','Correct: whole numbers are always exact. Only the output divides by 100.','Then nothing can be added.','More zeros do not change the stored value.']),
 mc('A formula says I = P / (U · cos φ). Which line is right?',['i = p / u * cos_phi','i = p / (u * cos_phi)','i = (p / u) * cos_phi','i = p / u / 1 * cos_phi'],1,['Python divides by u and then multiplies by cos_phi.','Correct: the bracket keeps the denominator together.','That is the same mistake with an extra bracket.','The multiplication still comes at the end.']),
 mc('What is round(2.5) in Python?',['3','2','2.5','2.0'],1,['Many expect this, because at school a five is rounded up.','Correct: exactly in the middle, Python goes to the even neighbour.','round without a second number gives a whole number.','The result is an int.'],{py:'print(round(2.5))'}),
 mc('When should a result be rounded?',['After each step, so that the numbers stay short','At the end, when it is shown','Before the calculation begins','Never'],1,['Then the rounding errors of all steps add up.','Correct: calculate with all digits and round for the reader.','Then you calculate with wrong values.','Nobody wants to read 13.043478260869565.']),
 mc('What does 7 / 2 give, and what does 7 // 2 give?',['3.5 and 3','3.5 and 4','3 and 3.5','3 and 1'],0,['Correct: / divides exactly, // counts how many times 2 fits.','// never rounds up.','The two signs are exchanged.','1 is the rest, 7 % 2.'],{py:'print(7 / 2, "and", 7 // 2)'}),
 mc('How do you find out in Python whether n is even?',['n / 2 is a whole number of type int','n % 2 is 0','n // 2 is 0','n ** 2 is even'],1,['/ always gives a float.','Correct: nothing is left over when you divide by 2.','That is true only for 0 and 1.','It would be true, but it only moves the question to another number.']),
 mc('-7 // 2 gives −4. Why not −3?',['Python has a fault with negative numbers, which will be corrected in a later version','// goes down to the next whole number','The minus sign is applied at the end','// rounds to the nearest whole number'],1,['It is defined like this, and it makes % useful.','Correct: −3.5 lies between −4 and −3, and down means −4.','Then it would be −3.','The nearest numbers are equally far.']),
 mc('What does a quick estimate before the calculation give you?',['The exact result','A check for the size of the result','A shorter program','Protection against syntax errors'],1,['It is only rough.','Correct: if you expect about 13 and see 0.077, the fraction is upside down.','The program stays the same.','Python finds those by itself.'])];
return{id:'py3',std:2,lang:'py',t:"Maths: formulas and exact results",level:'Beginner',mins:95,time:[['Reading and figures',40],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',20]],checked:'24 December 2026',mh:'Mistakes in calculations',fh:'Trouble with numbers',
 obj:['Predict the value of an expression from the rank of its operators','Use whole-number division and remainder for amounts, times and packages','Turn a formula from engineering or finance into a line of Python','Explain why most decimal fractions are not stored exactly, and compare such values safely','Decide where and how a result is rounded','Check a result with an estimate and with the units'],
 proof:[['th:0','ex:1'],['th:1','ex:0'],['th:2','ex:3'],['th:3'],['th:4','ex:2'],['th:5']],
 pre:[['py2','Names, types and input'],['cs4','How real numbers are represented in bits']],
 intro:R`<p>A technician plans the supply for a borehole pump. The pump is 80 metres from the board. How thick must the cable be, so that the motor still gets enough voltage? How many solar panels are needed? How much does it cost with a loan over three years?</p><p>Each of these questions has a formula, and a pocket calculator would do. But the client changes the pump, the distance and the price, and the technician calculates everything again. As a program, the formula is written once. Then two things must be right: the order of the operations, and the way in which a computer handles decimals. The second one has surprised even experienced engineers.</p>`,
 terms:[['Operator','A sign for an operation, such as + or **.'],['Precedence','The rank of the operators. It decides what is worked out first.'],['Integer division','a // b: how many whole times b fits into a.'],['Remainder','a % b: what is left over.'],['Floating-point number','A number stored with a fixed count of binary digits and an exponent. In Python: float.'],['Rounding error','The difference between a stored or rounded value and the exact one.'],['Tolerance','The largest difference that is still accepted as equal.'],['Module','A collection of ready functions, such as math. It is loaded with import.'],['Growth factor','1 + rate. Multiplying by it gives the value after one period.']],
 parts:[
 {h:'Which operation comes first?',body:R`<p>Python knows seven arithmetic operators. This table gives their rank. What stands higher is worked out first.</p><table class="t"><tr><th>Rank</th><th>Operator</th><th>Meaning</th></tr><tr><td>1</td><td><code>( )</code></td><td>brackets</td></tr><tr><td>2</td><td><code>**</code></td><td>power</td></tr><tr><td>3</td><td><code>-x</code></td><td>minus sign before a value</td></tr><tr><td>4</td><td><code>* / // %</code></td><td>product, quotient, whole quotient, remainder</td></tr><tr><td>5</td><td><code>+ -</code></td><td>sum, difference</td></tr></table>
<p>Operators of the same rank are worked out from left to right. Only the power goes from right to left: <code>2 ** 3 ** 2</code> is <code>2 ** 9</code>.</p>${P(R`print(2 + 3 * 4)
print((2 + 3) * 4)
print(100 / 5 * 2)
print(-3 ** 2)`,'14\n20\n40.0\n-9')}
<p>Two of these lines catch many people. <code>100 / 5 * 2</code> is not 10. After the division, the result is multiplied by 2. And <code>-3 ** 2</code> is −9, because the power is worked out before the minus sign. Write <code>(-3) ** 2</code> if you mean 9.</p>
<h4>Fractions need brackets</h4><p>On paper, the line of the fraction keeps the denominator together. In a program there is no such line. The fraction</p>$$\frac{a + b}{2 c}$$<p>becomes <code>(a + b) / (2 * c)</code>. Without the second pair of brackets, Python divides by 2 and then <b>multiplies</b> by c. If you are in doubt, add a pair of brackets. They cost nothing, and the reader is grateful.</p>`,
  ask:num('What is 18 / 3 * 2 ?',12,'Equal rank goes from left to right: 18 / 3 = 6, then 6 × 2 = 12.','Which of the two comes first, reading from the left?',{py:'print(18 / 3 * 2)'})},
 {h:'Three ways to divide',body:R`<p>If 17 bags must be loaded on lorries with room for 5, there are three different questions.</p>${P(R`bags = 17
room = 5
print(bags / room)
print(bags // room)
print(bags % room)`,'3.4\n3\n2')}<ul><li><code>/</code> gives the exact quotient: 3.4. The result is always a float.</li><li><code>//</code> says how many lorries are full: 3.</li><li><code>%</code> says how many bags are left: 2.</li></ul>
<p>The two belong together. For whole numbers a and b, with b not 0, this always holds:</p>$$a = (a \,\text{//}\, b) \cdot b + (a \,\text{%}\, b)$$<p>Here: $17 = 3 \cdot 5 + 2$. The remainder is always smaller than b. That is why <code>%</code> is so useful:</p><ul><li>Even or odd: <code>n % 2</code> is 0 or 1.</li><li>Minutes into hours: <code>m // 60</code> and <code>m % 60</code>.</li><li>Something that repeats every seven days: <code>(day + 10) % 7</code>.</li><li>Money into notes: how many of K100 fit, and what is left for the smaller notes?</li></ul>
${P(R`amount = 385
print(amount // 100, "notes of K100")
rest = amount % 100
print(rest // 50, "notes of K50")
rest = rest % 50
print("Left:", rest)`,'3 notes of K100\n1 notes of K50\nLeft: 35')}<p>Division by zero has no result, in mathematics as in Python. All three operators then stop with a <code>ZeroDivisionError</code>.</p>`,
  ask:num('A lorry is loaded with 143 crates. 24 crates fit on a pallet. How many crates are on the last pallet, which is not full?',23,'143 // 24 = 5 full pallets with 120 crates. 143 % 24 = 23 are left.','What is left over after the full pallets?',{py:'print(143 % 24)'})},
 {h:'From the formula to the program',body:R`<p>A formula becomes a program in four steps: name the quantities with their units, set the values, write the formula, print the result with its unit.</p>
<h4>An example from electrical work</h4><p>In a cable of length $l$ and cross-section $A$, the current $I$ causes a loss of voltage. For a single-phase supply it is</p>$$\Delta U = \frac{2 \rho l I}{A}$$<p>The factor 2 is there because the current flows to the pump and back. For copper that is warm in use, $\rho$ is about 0.0225 Ω·mm²/m.</p>${P(R`RHO_CU = 0.0225     # ohm mm2 per metre, warm copper
length_m = 80
current_a = 9.5
area_mm2 = 4

drop_v = 2 * RHO_CU * length_m * current_a / area_mm2
print("Voltage drop:", round(drop_v, 2), "V")
print("Share:", round(100 * drop_v / 230, 1), "%")`,'Voltage drop: 8.55 V\nShare: 3.7 %')}<p>Now the technician changes one value and sees at once what a cable of 6 mm² would do. The program does not decide whether 3.7% is acceptable. That is in the rules for the installation, and it is his responsibility.</p>
<h4>Growth</h4><p>An amount $K$ that grows by the rate $r$ in each period is multiplied by $1 + r$ every time. After $n$ periods it is</p>$$K_n = K_0 (1 + r)^n$$${P(R`start_k = 5000
rate = 0.03          # 3 % per month
months = 12
end_k = start_k * (1 + rate) ** months
print("After a year: K", round(end_k, 2))`,'After a year: K 7128.8')}<p>3% a month sounds small. Over a year it is not 36% but 42.6%, because each month also charges interest on the interest. Write a rate as 0.03 and not as 3, or put the division by 100 into the formula. This is the most common mistake with percentages.</p>`,
  ask:mc('Which line gives the power P = U² / R ?',['p_w = u_v * 2 / r_ohm','p_w = u_v ** 2 / r_ohm','p_w = (u_v / r_ohm) ** 2','p_w = u_v ** (2 / r_ohm)'],1,['That doubles U. The square is ** 2.','Correct: first the power, then the division.','Here R is squared as well.','Here the exponent is 2 / R.'])},
 {h:'Why 0.1 + 0.2 is not 0.3',body:R`${P(R`print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)`,'0.30000000000000004\nFalse')}<p>This is no fault of Python. The same happens in Java, in C and in a spreadsheet. The reason lies in the way numbers are stored.</p>
<p>In the decimal system, 1/3 cannot be written with a finite number of digits: 0.3333… The binary system has the same difficulty with other fractions. It builds numbers from halves, quarters, eighths and so on. 0.75 is 1/2 + 1/4 and is stored exactly. But 0.1 would need infinitely many binary digits: 0.000110011001100…</p>
<p>A float has room for 53 binary digits, according to the standard IEEE 754. The rest is cut off and rounded. Try it.</p>`,fig:'stored',after:R`<p>The error is tiny, about one part in $10^{16}$. A distance of 1,000 kilometres would be wrong by less than the size of an atom. For measured values it does not matter, because no instrument is that good. It matters in three situations.</p>
<h4>1. Comparing with ==</h4><p>Ask whether two values are <b>close enough</b>:</p>${P(R`import math
total = 0.1 + 0.2
print(abs(total - 0.3) < 0.000001)
print(math.isclose(total, 0.3))`,'True\nTrue')}
<h4>2. Adding the same error very often</h4>${P(R`print(0.1 * 3600000 == 360000)
seconds = 0
for tick in range(36000):
    seconds = seconds + 0.1
print(seconds)`,'True\n3599.9999999978213')}<p>The loop, which you will learn in lesson 6, adds 0.1 for every tick of a clock during one hour. It should give 3600. The errors have added up. Count the ticks as a whole number and multiply once at the end.</p>
<h4>3. Money</h4><p>Accounts must be right to the last ngwee. So calculate in the smallest unit, with whole numbers: K12.50 is <code>1250</code>. Whole numbers in Python are exact, however large they are. Only the output divides by 100.</p>`,
  ask:mc('Which of these numbers is stored exactly?',['0.1','0.7','0.375','1.1'],2,['1/10 has no finite binary form.','7/10 has no finite binary form.','Correct: 0.375 = 1/4 + 1/8.','The part after the point is again 1/10.'])},
 {h:'Rounding is a decision',body:R`<p><code>round(x, n)</code> rounds to n digits after the point. Without n, the result is a whole number.</p>${P(R`print(round(13.0434, 2), round(13.0434))
print(round(2.5), round(3.5))
print(round(2.675, 2))`,'13.04 13\n2 4\n2.67')}<p>The second line is no mistake. When a value lies exactly in the middle, Python goes to the <b>even</b> neighbour. If a five always went up, the sum of many rounded values would be too large. This way it balances out. The third line has another reason: 2.675 is stored as 2.67499999…, so it lies below the middle.</p>
<h4>Up or down?</h4><p>Often the matter decides, and not the nearest number. If a clinic needs 2,300 W and one panel gives 550 W, the division gives 4.18. Rounded, that would be 4 panels, and the clinic would be short of power. Here you must go <b>up</b>. The module <code>math</code> has the functions for it.</p>${P(R`import math
print(math.ceil(2300 / 550), math.floor(2300 / 550))
print(math.pi, math.sqrt(2))`,'5 4\n3.141592653589793 1.4142135623730951')}<p><code>ceil</code> goes up to the next whole number, <code>floor</code> goes down. Panels, bags and buses are rounded up. The number of full crates is rounded down.</p>
<h4>When?</h4><p>Round at the very end, for the eye of the reader. If you round in between, every step adds an error of its own. Compare:</p>${P(R`price = 1.0849
print(round(price, 2) * 5000)
print(round(price * 5000, 2))`,'5400.0\n5424.5')}`,
  ask:mc('40 people want to travel, and a bus has 14 seats. Which expression gives the number of buses?',['40 // 14','round(40 / 14)','math.ceil(40 / 14)','40 % 14'],2,['That gives 2, and 12 people stay behind.','Here it gives 3 by chance. With 30 people it would give 2, and 2 people would stay behind.','Correct: 2.86 goes up to 3, and it always goes up.','That is 12, the number of people in the last bus.'])},
 {h:'Can this be right?',body:R`<p>A computer shows sixteen digits, also for a wrong result. Three quick checks protect you.</p><ol><li><b>Estimate.</b> Round all values roughly and calculate in your head. A geyser with 3,000 W at 230 V: 3,000 ÷ 200 is 15, so the current is a little below 15 A. If the program says 0.077, the fraction is upside down.</li><li><b>Units.</b> Write the units into the formula and cancel them: $\text{Ω} \cdot \text{mm}^2 / \text{m} \cdot \text{m} \cdot \text{A} / \text{mm}^2 = \text{Ω} \cdot \text{A} = \text{V}$. If something else than volts remains, the formula is wrong.</li><li><b>Extreme cases.</b> Put in values for which you know the answer. With a length of 0 the voltage drop must be 0. With twice the area it must be half as large.</li></ol>
<p>And do not show more digits than you know. If the length of the cable was estimated as "about 80 metres", a voltage drop of 8.5500000001 V claims an accuracy that nobody has. "8.6 V" or "about 9 V" is more honest.</p>`,
  ask:mc('A program for the current of a 2,000 W heater at 230 V prints 0.115. What is the most likely mistake?',['The result must still be rounded to one digit','U was divided by P','The voltage is too high for this heater','P was squared'],1,['Rounding does not change the size.','Correct: 230 / 2000 = 0.115. The estimate says a little below 10 A.','The voltage is normal.','Then the result would be enormous.'])}],
 we:[
 {t:'How many panels, and what do they cost?',given:R`<p>A clinic needs 9.6 kWh a day. A panel of 550 W gives its full power for about 5 hours a day, and 25% is lost in the system. How many panels are needed, and what do they cost at K2,300 each?</p>`,
  steps:[['Energy of one panel in a day.',R`$550\ \text{W} \times 5\ \text{h} \times 0.75 = 2{,}062.5\ \text{Wh}$, about 2.06 kWh.`.replace('2{,}062.5','2,062.5')],['Number.',R`$9.6 \div 2.0625 = 4.65$. Panels are sold whole and the need must be covered, so 5.`],['Write it with names.',P(R`import math

NEED_KWH = 9.6
PANEL_W = 550
SUN_H = 5
EFFICIENCY = 0.75
PRICE_K = 2300

one_panel_kwh = PANEL_W * SUN_H * EFFICIENCY / 1000
panels = math.ceil(NEED_KWH / one_panel_kwh)
print("Panels:", panels)
print("Cost: K", panels * PRICE_K)`,'Panels: 5\nCost: K 11500')],['Check the units.','W × h = Wh. Divided by 1000 it is kWh. kWh ÷ kWh has no unit: a number of panels.'],['An extreme case.','With NEED_KWH = 0 the program must give 0 panels. It does.']],
  result:'5 panels for K11,500. The 5 hours of sun and the 25% are assumptions. They belong into the offer to the client.'},
 {t:'Change in notes',given:'<p>A cashier gives back K385 in notes of K100, K50, K20, K10 and K5, with as few notes as possible.</p>',
  steps:[['The idea.','Take as many of the largest note as possible, then go on with the rest.'],['The first two notes.','385 // 100 = 3, rest 85. 85 // 50 = 1, rest 35.'],['The others.','35 // 20 = 1, rest 15. 15 // 10 = 1, rest 5. 5 // 5 = 1, rest 0.'],['Write it.',P(R`rest = 385
print("K100:", rest // 100)
rest = rest % 100
print("K50:", rest // 50)
rest = rest % 50
print("K20:", rest // 20)
rest = rest % 20
print("K10:", rest // 10)
rest = rest % 10
print("K5:", rest // 5)`,'K100: 3\nK50: 1\nK20: 1\nK10: 1\nK5: 1')],['Check.','300 + 50 + 20 + 10 + 5 = 385.']],
  result:'Seven notes. Always taking the largest possible note works for these values. For other systems of notes it can give too many.'},
 {t:'Find the mistake in a formula',given:R`<p>A colleague calculates the monthly rate for a loan of K10,000 over 24 months at 2% a month. The formula is</p>$$a = \frac{K r}{1 - (1 + r)^{-n}}$$${L(R`loan_k = 10000
rate = 2
months = 24
payment_k = loan_k * rate / 1 - (1 + rate) ** -months
print(payment_k)`)}<p>The program prints 20000.0.</p>`,
  steps:[['Estimate.','Without interest it would be 10,000 ÷ 24, about 417 a month. With interest a little more. 20,000 cannot be right.'],['The rate.','2 means 200%. It must be 0.02.'],['The denominator.','It consists of two terms, so it needs brackets. As it stands, Python divides by 1 and subtracts the power afterwards.'],['Write it.',P(R`loan_k = 10000
rate = 0.02
months = 24
payment_k = loan_k * rate / (1 - (1 + rate) ** -months)
print("Monthly payment: K", round(payment_k, 2))
print("Together: K", round(payment_k * months, 2))`,'Monthly payment: K 528.71\nTogether: K 12689.06')],['Compare with the estimate.','529 is a little more than 417. That fits.']],
  result:'Two mistakes at once. The estimate showed immediately that something was wrong. Without it, one of the two might have been overlooked.'}],
 cases:[{t:'Case study: a tenth of a second',body:R`<p>On 25 February 1991, during the Gulf War, a Patriot battery at Dhahran in Saudi Arabia did not track an incoming missile. The missile struck a barracks, and 28 people were killed. The United States General Accounting Office investigated the software.</p>
<p>The system counted time in tenths of a second, as a whole number. That was exact. To get seconds, the count was multiplied by 0.1. The registers of the computer had only 24 bits, so the binary digits of 0.1 were cut off early. You can calculate the error yourself:</p>${P(R`exact = 0.1
chopped = int(0.1 * 2 ** 23) / 2 ** 23
ticks = 100 * 60 * 60 * 10       # 100 hours
print("Error per tick:", exact - chopped)
print("After 100 hours:", round((exact - chopped) * ticks, 4), "s")`,'Error per tick: 9.536743164617612e-08\nAfter 100 hours: 0.3433 s')}<p>One ten-millionth of a second for each tick. After more than 100 hours of operation it had become a third of a second. A missile of this kind covers more than half a kilometre in that time. The system looked for it in the wrong place.</p>
<p>The report shows that it was not simply "a rounding error". The error had been noticed: two weeks before, data had shown that the accuracy suffered after 8 hours of operation. A message then warned the users of "very long run times". Corrected software was on its way. It arrived one day later. The message had not said how long "very long" was, nor that a restart sets the clock back.</p>
<h4>What remains</h4><ul><li>A tiny error that is repeated millions of times is not tiny.</li><li>Count with whole numbers. Convert once, at the end.</li><li>A known limit must be written with a number: "restart after 8 hours at the latest", not "avoid long run times".</li></ul>`}],
 exp:{t:'Numbers under the magnifying glass',aim:'Measure how operators, stored decimals and rounding change results, and find the step at which an error becomes visible.',tools:['This page. Python runs in your browser, about 6 MB the first time','Pen and paper'],theory:'You use the table of ranks from section 1, the stored decimals from section 4, and the rules for rounding from section 5.',setup:'Each step is a program of its own. Work out your expectation on paper before you run it.',own:{say:'Here is the cable of the borehole pump.',py:R`RHO_CU = 0.0225
length_m = 80
current_a = 9.5
area_mm2 = 4

drop_v = 2 * RHO_CU * length_m * current_a / area_mm2
print("Voltage drop:", round(drop_v, 2), "V")
print("Share:", round(100 * drop_v / 230, 1), "%")`},
  steps:[
  {t:'The rank of the operators.',guess:'What are the three numbers?',py:R`print(20 - 2 * 3 ** 2, 60 / 2 * 3, (60 / (2 * 3)))`,want:'2, 90.0 and 10.0. First the power, then the product. Division and product go from left to right.',see:lines('2 90.0 10.0')},
  {t:'Full crates and the rest.',guess:'What are the three numbers?',py:R`eggs = 100
print(eggs // 30, eggs % 30, eggs / 30 > 3)`,want:'3 full trays, 10 eggs left, and True.',see:lines('3 10 True')},
  {t:'Negative numbers.',guess:'Will // give -3 or -4?',py:R`print(-7 // 2, -7 % 2)
print(-4 * 2 + 1)`,want:'-4 and 1. The last line shows that the rule quotient times divisor plus rest gives −7 again.',see:lines('-4 1\n-7')},
  {t:'A sum of tenths.',guess:'True or False?',py:R`total = 0.1 + 0.1 + 0.1
print(total == 0.3)
print(total)`,want:'False. The sum is 0.30000000000000004.',see:lines('False\n0.30000000000000004')},
  {t:'A sum of eighths.',guess:'True or False this time?',py:R`total = 0.125 + 0.125 + 0.125
print(total == 0.375)`,want:'True. 1/8 is stored exactly, and so is 3/8.',see:lines('True')},
  {t:'Compare with a tolerance.',py:R`import math
total = 0.1 + 0.1 + 0.1
print(math.isclose(total, 0.3), abs(total - 0.3))`,want:'True. The difference is about 0.00000000000000006.',see:r=>({ok:!r.err&&/^True 5\.55\d*e-17$/.test(r.out.trim()),v:r.out.trim()})},
  {t:'Exactly in the middle.',guess:'What will the four numbers be?',py:R`print(round(0.5), round(1.5), round(2.5), round(3.5))`,want:'0 2 2 4. Python goes to the even neighbour.',see:lines('0 2 2 4')},
  {t:'Rounding in between, or at the end?',py:R`price = 1.0849
units = 5000
early = round(price, 2) * units
late = round(price * units, 2)
print(early, late, round(late - early, 2))`,want:'5400.0 and 5424.5. The early rounding costs K24.50 in one bill.',see:lines('5400.0 5424.5 24.5')},
  {t:'Money in kwacha and in ngwee.',guess:'Which of the two sums is exact?',py:R`kwacha = 0.10 + 0.20 + 1.10
ngwee = 10 + 20 + 110
print(kwacha, ngwee / 100)`,want:'The sum of whole numbers. The other one ends in …0000000000002 or similar.',see:r=>({ok:!r.err&&/^1\.4000000000000001 1\.4$/.test(r.out.trim()),v:r.out.trim()})},
  {t:'Divide by a length of zero.',py:R`length = 0
print(100 / length)`,want:'A ZeroDivisionError. Check a divisor before you divide.',see:stops('ZeroDivisionError','')}],
  ask:[mc('Why is step 5 exact and step 4 not?',['Because three numbers are added','1/8 has a finite binary form, 1/10 has not','Because 0.125 has more digits after the point than 0.1','Because of the order of the additions'],1,['Three are added in both steps.','Correct: powers of 2 in the denominator are stored exactly.','The number of decimal digits says nothing.','The order is the same.']),
   num('In step 2 there are 100 eggs and trays for 30. How many trays do you need to transport all of them?',4,'3 trays are full, and the 10 remaining eggs need a fourth one. That is ceil(100 / 30).','What happens to the eggs that are left over?',{py:'import math\nprint(math.ceil(100 / 30))'}),
   mc('Step 8 shows a difference of K24.50. Where does it come from?',['From the way floats are stored','From rounding the price before it is multiplied','From a mistake of round() with four digits','From the order of the two prints'],1,['That error would be in the sixteenth digit.','Correct: 0.0049 were cut away, and they count 5,000 times.','round has worked correctly.','The order of the output changes nothing.']),
   mc('Which rule for a program with money follows from step 9?',['Use at most two digits after the point','Calculate in ngwee and divide by 100 at the end','Round after every addition, so that no error can grow','Avoid additions'],1,['The two digits are not stored exactly either.','Correct: whole numbers are exact.','It hides the error, and new ones come in.','An account without additions is of little use.'])],
  talk:{q:'A colleague says: "Computers calculate exactly, that is why we use them." Correct this sentence with two examples from the experiment, and say when the inexact values matter.',min:35,model:'Whole numbers are exact, most decimal fractions are not. 0.1 + 0.1 + 0.1 gives 0.30000000000000004, because 1/10 has no finite binary form. 0.125 three times is exact, because it is a power of one half. For measured values the error does not matter, as it is far below the accuracy of the instrument. It matters when values are compared with ==, when the same error is added very often, and with money. Then I use a tolerance, count with whole numbers, or calculate in ngwee.'}},
 lab:{tool:'py',preset:R`import math

NEED_KWH = 9.6
PANEL_W = 550
one_panel_kwh = PANEL_W * 5 * 0.75 / 1000
print("Panels:", math.ceil(NEED_KWH / one_panel_kwh))`,steps:['Find out by trying for which need the number of panels jumps from 5 to 6.','Replace ceil by round and find a need for which the clinic is short of power.','Print <code>0.1 + 0.7</code> and <code>0.1 * 3</code>. Which of them is exact?','Write the formula for the area of a round cable, <code>math.pi * d ** 2 / 4</code>, and check it with d = 2.76.']},
 exs:[{gen:GEN.divs},{gen:GEN.order},{gen:GEN.ceil},{gen:GEN.grow},{gen:GEN.parts},
  num('A cable is 45 m long. The drum has pieces of 6 m. How many metres are missing from a whole number of pieces?',3,'45 % 6 = 3 m stand in the eighth piece. So 6 − 3 = 3 m are missing. In Python: -45 % 6.','How much of the last piece is used?',{py:'print(-45 % 6)'})],exNeed:5,
 work:{t:'Calculations for a workshop',kind:'py',brief:'<p>The workshop and its prices are invented. The page runs your programs with other values as well. So keep the given lines at the beginning.</p>',set:{pass:70,tasks:[
  {q:R`<p>Print how many notes of K100, K50, K20 and K10 make up the amount, with as few notes as possible, and what is left:</p><pre class="code">K100: 3
K50: 1
K20: 1
K10: 1
Left: 5</pre>`,start:'amount = 385\n',sol:R`amount = 385

rest = amount
print("K100:", rest // 100)
rest = rest % 100
print("K50:", rest // 50)
rest = rest % 50
print("K20:", rest // 20)
rest = rest % 20
print("K10:", rest // 10)
print("Left:", rest % 10)`,tests:[{say:'amount = 385'},{say:'amount = 90',set:{amount:'90'}},{hide:1,set:{amount:'7'}},{hide:1,set:{amount:'1249'}},{hide:1,set:{amount:'60'}}],hints:['// tells how many notes fit, % what is left after them.','After each note, go on with the rest: rest = rest % 100.','For 385: 385 // 100 is 3, 385 % 100 is 85, 85 // 50 is 1, 85 % 50 is 35, and so on.'],edge:'Think of small amounts such as 7, and of amounts where a note is not needed, such as 60.'},
  {q:R`<p>Print the voltage drop in a copper cable, rounded to 2 digits, and its share of the supply voltage in percent, rounded to 1 digit. The formula is $\Delta U = 2 \rho l I / A$.</p><pre class="code">Drop: 8.55 V
Share: 3.7 %</pre>`,start:R`RHO_CU = 0.0225
supply_v = 230
length_m = 80
current_a = 9.5
area_mm2 = 4
`,sol:R`RHO_CU = 0.0225
supply_v = 230
length_m = 80
current_a = 9.5
area_mm2 = 4

drop_v = 2 * RHO_CU * length_m * current_a / area_mm2
print("Drop:", round(drop_v, 2), "V")
print("Share:", round(100 * drop_v / supply_v, 1), "%")`,tests:[{say:'with the given values'},{say:'length_m = 25, area_mm2 = 2.5',set:{length_m:'25',area_mm2:'2.5'}},{hide:1,set:{supply_v:'24',length_m:'12',current_a:'20',area_mm2:'6'}},{hide:1,set:{length_m:'0'}},{hide:1,set:{length_m:'133',current_a:'7.3',area_mm2:'1.5'}}],hints:['Give the drop a name, because you need it twice.','The share is 100 × drop ÷ supply voltage.','Do not round the drop before you calculate the share.'],edge:'If only one digit is different, you have rounded too early. And the supply is not always 230 V: a solar system has 24 V.'},
  {q:R`<p>A clinic needs a certain amount of energy each day. Print the number of panels and the cost. A panel gives <code>PANEL_W * SUN_H * EFFICIENCY</code> watt-hours a day.</p><pre class="code">Panels: 5
Cost: K 11500</pre>`,start:R`import math

need_kwh = 9.6
PANEL_W = 550
SUN_H = 5
EFFICIENCY = 0.75
PRICE_K = 2300
`,sol:R`import math

need_kwh = 9.6
PANEL_W = 550
SUN_H = 5
EFFICIENCY = 0.75
PRICE_K = 2300

panel_kwh = PANEL_W * SUN_H * EFFICIENCY / 1000
panels = math.ceil(need_kwh / panel_kwh)
print("Panels:", panels)
print("Cost: K", panels * PRICE_K)`,tests:[{say:'with the given values'},{say:'need_kwh = 4.5',set:{need_kwh:'4.5'}},{hide:1,set:{need_kwh:'8.25'}},{hide:1,set:{need_kwh:'0'}},{hide:1,set:{need_kwh:'20.7',PANEL_W:'450',PRICE_K:'1950'}}],hints:['Watt-hours and kilowatt-hours: where is the factor 1000?','Which function goes up to the next whole number?','math.ceil(need_kwh / panel_kwh)'],edge:'What if the need is an exact multiple of one panel, or zero?'},
  {q:R`<p>Read the start and the end of a job as minutes since midnight, for example 455 for 7:35. Print the duration in hours and minutes. If the end is smaller than the start, the job went on past midnight.</p><pre class="code">1 h 50 min</pre><p>Do not use <code>if</code>. The operator <code>%</code> can do it alone, because a day has 1440 minutes.</p>`,start:R`start = int(input("Start: "))
end = int(input("End: "))
`,sol:R`start = int(input("Start: "))
end = int(input("End: "))
minutes = (end - start) % 1440
print(minutes // 60, "h", minutes % 60, "min")`,tests:[{input:['455','565']},{input:['1380','60']},{hide:1,input:['0','1439']},{hide:1,input:['700','700']},{hide:1,input:['1439','0']}],no:[['if','This task is about %. It works without if.']],hints:['First calculate the difference. For 1380 and 60 it is −1320. What should it be?','−1320 % 1440 is 120, because Python always gives a remainder that is not negative.','minutes = (end - start) % 1440'],edge:'Try 1380 to 60: 23:00 until 1:00 is two hours.'},
  {q:R`<p>A supplier adds 16% tax to a price. The price is given in <b>ngwee</b>, as a whole number, so that nothing is lost. Print the tax and the total in kwacha. The tax is rounded to a whole ngwee with <code>round</code>.</p><pre class="code">Tax: K 29.6
Total: K 214.6</pre>`,start:R`price_ngwee = 18500
TAX_PERCENT = 16
`,sol:R`price_ngwee = 18500
TAX_PERCENT = 16

tax_ngwee = round(price_ngwee * TAX_PERCENT / 100)
total_ngwee = price_ngwee + tax_ngwee
print("Tax: K", tax_ngwee / 100)
print("Total: K", total_ngwee / 100)`,tests:[{say:'with the given values'},{say:'price_ngwee = 1999',set:{price_ngwee:'1999'}},{hide:1,set:{price_ngwee:'0'}},{hide:1,set:{price_ngwee:'333',TAX_PERCENT:'17'}},{hide:1,set:{price_ngwee:'99999999'}}],hints:['Calculate the tax in ngwee, and round it there.','The total is a sum of two whole numbers.','Divide by 100 only in the two prints.'],edge:'Divide by 100 only at the very end. Then the total is exactly the price plus the tax that you print.'}]}},
 mist:[['a / 2 * c is written for a fraction with 2c below the line','The result is multiplied by c instead of divided','Brackets around the whole denominator'],['A rate is entered as 3 instead of 0.03','The result is a hundred times too large','Write 3 / 100, or a name such as RATE = 0.03 with a comment'],['Two floats are compared with ==','False, although the values look the same','math.isclose, or a tolerance'],['round is used where the need must be covered','One panel or one bus too few','math.ceil'],['Values are rounded in between','The sum does not match, and nobody knows why','Round only in the output']],
 fix:[['ZeroDivisionError: division by zero','A divisor is 0, often an empty total or a missing value','Print the divisor before the line. Decide what the result should be then'],['The result ends in 0000000000004','Decimals that are not stored exactly','Harmless for measured values. Round in the output'],["NameError: name 'math' is not defined",'The line import math is missing','Put it at the beginning of the program'],["TypeError: can't multiply sequence by non-int",'A text from input was not converted','float(input(...))']],
 kc:check([GEN.divs,GEN.order,GEN.ceil],POOL),
 sum:['Powers first, then products and quotients, then sums. Equal rank goes from left to right.','// gives how many times, % gives what is left. Together they give the number back.','A formula becomes a program with names, units, brackets and one printed result.','Most decimal fractions are cut after 53 binary digits. Compare them with a tolerance.','Round at the end. Use ceil when the need must be covered.','Estimate the result, check the units, and try an extreme case.'],
 read:[['Python Software Foundation: Numeric Types, in Built-in Types (documentation)','https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex'],['Python Software Foundation: Floating-Point Arithmetic: Issues and Limitations, The Python Tutorial, chapter 15 (documentation)','https://docs.python.org/3/tutorial/floatingpoint.html'],['Python Software Foundation: math, Mathematical functions (documentation)','https://docs.python.org/3/library/math.html'],['D. Goldberg: What Every Computer Scientist Should Know About Floating-Point Arithmetic. ACM Computing Surveys 23(1) (1991)','https://doi.org/10.1145/103162.103163'],['IEEE: Standard for Floating-Point Arithmetic, IEEE 754-2019 (2019)','https://doi.org/10.1109/IEEESTD.2019.8766229'],['United States General Accounting Office: Patriot Missile Defense: Software Problem Led to System Failure at Dhahran, Saudi Arabia. GAO/IMTEC-92-26 (1992)','https://www.gao.gov/products/imtec-92-26'],['A. B. Downey: Think Python, 3rd edition, chapter 1. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap01.html']],
 quiz:[
 {q:'What does 29 % 8 give?',o:['3','5','3.625','8'],a:1,why:['That is 29 // 8.','Correct: 3 times 8 is 24, and 5 are left.','That is 29 / 8.','The remainder is always smaller than the divisor.']},
 {q:'Which expression stands for the fraction with x + 1 above and 3y below the line?',o:['x + 1 / 3 * y','(x + 1) / 3 * y','(x + 1) / (3 * y)','x + 1 / (3 * y)'],a:2,why:['Neither of the two parts is kept together.','Here the result is multiplied by y.','Correct: both parts have their own brackets.','Only 1 is divided.']},
 {q:'A clock counts tenths of a second in a whole number. How do you get the seconds with the smallest error?',o:['Add 0.1 for each tick','Divide the count by 10 once','Multiply 0.1 by itself','Add 0.1 for each tick and round after each addition'],a:1,why:['The error of 0.1 is added every time.','Correct: a single operation, a single rounding.','This gives powers of 0.1.','This adds rounding errors as well.']},
 {q:'500 people need a vaccination and a box holds 48 doses. Which expression gives the number of boxes?',o:['500 // 48','round(500 / 48)','math.ceil(500 / 48)','500 % 48'],a:2,why:['With 10 boxes, 20 people get nothing.','10.4 is rounded to 10, and that is too few.','Correct: 11 boxes cover the need.','That is 20, the number of doses missing after 10 boxes.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY3};
