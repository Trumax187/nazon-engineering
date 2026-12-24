// NAZON CS Lab: course content - Python, lesson 5 (decisions). Tariffs, wages and rules are invented.
const PY5=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const bill=x=>x<=100?1.5*x:x<=300?150+2.5*(x-100):650+4*(x-300);
const GEN={
 count(rnd){const x=5+rnd(20),y=5+rnd(20),C=some(rnd,[[`x > ${y}`,x>y],[`x >= ${x}`,true],[`x != ${x}`,false],[`x > ${x-2} and x < ${x+3}`,true],[`x < ${x-1} or x > ${x+1}`,false],[`not x > ${y}`,!(x>y)],[`${x-3} <= x <= ${x+1}`,true],[`x == ${y} or x > 0`,true],[`x > ${y} and x < 0`,false],[`not (x > 0 and x == ${y})`,x!==y],[`x % 2 == 0`,x%2===0],[`x // 10 == ${Math.floor(x/10)}`,true]],5),n=C.filter(c=>c[1]).length;return num(`x = ${x}. How many of these five conditions are True?`,n,`True: ${C.filter(c=>c[1]).map(c=>c[0]).join(' ; ')||'none'}. That makes ${n}.`,'Put the number in place of x, and decide line by line.',{fig:L(C.map(c=>c[0]).join('\n')),py:`x = ${x}\nprint(sum([${C.map(c=>c[0]).join(', ')}]))`})},
 chain(rnd){const a=10*(2+rnd(4)),b=a+10*(1+rnd(4)),v=pick(rnd,[a,b,a-1,a+1,b-1,b+1,b+20]),op=pick(rnd,['<','<=','>','>=']),down=op[0]==='>',[p,q]=down?[b,a]:[a,b],t=(x,y)=>op==='<'?x<y:op==='<='?x<=y:op==='>'?x>y:x>=y,r=t(v,p)?'green':t(v,q)?'yellow':'red',c=`level = ${v}\nif level ${op} ${p}:\n    print("green")\nelif level ${op} ${q}:\n    print("yellow")\nelse:\n    print("red")`;return word('What does this program print?',[r],`${v} ${op} ${p} is ${t(v,p)?'True, so the first branch runs and the rest is skipped':'False'}. ${t(v,p)?'':`${v} ${op} ${q} is ${t(v,q)?'True':'False, so else runs'}.`} Output: ${r}.`,'Test the conditions from top to bottom, and stop at the first true one.',{fig:L(c),py:c})},
 tariff(rnd){const x=pick(rnd,[100,300,20*(1+rnd(5)),100+20*(1+rnd(9)),300+20*(1+rnd(10)),100+10*rnd(20)]);return num(`The first 100 kWh cost K1.50 each, the next 200 kWh K2.50 each, and every further one K4.00. What do ${x} kWh cost?`,r2(bill(x)),`${x<=100?`All ${x} kWh are in the first block: ${x} × 1.50`:x<=300?`100 × 1.50 = 150, and ${x-100} × 2.50 = ${2.5*(x-100)}. Together`:`100 × 1.50 = 150, 200 × 2.50 = 500, and ${x-300} × 4 = ${4*(x-300)}. Together`} = K${bill(x)}.`,'Only the part above a border costs the higher price.',{py:`x = ${x}\nprint(1.5 * min(x, 100) + 2.5 * max(0, min(x, 300) - 100) + 4 * max(0, x - 300))`})},
 morgan(rnd){const a=5+rnd(20),b=5+rnd(20),and=rnd(2),e=`not (x > ${a} ${and?'and':'or'} y < ${b})`,g=`x <= ${a} ${and?'or':'and'} y >= ${b}`,W=[`x <= ${a} ${and?'and':'or'} y >= ${b}`,`x < ${a} ${and?'or':'and'} y > ${b}`,`x > ${a} ${and?'or':'and'} y < ${b}`],i=rnd(4),O=W.slice();O.splice(i,0,g);return mc(`Which condition means the same as ${e} ?`,O,i,O.map((o,j)=>j===i?`Correct: each part is turned into its opposite, and ${and?'and becomes or':'or becomes and'}.`:o===W[0]?`No. The parts are right, but ${and?'and must become or':'or must become and'}.`:o===W[1]?'No. The opposite of > is <=, not <.':'No. The two parts must be turned into their opposites as well.'),{py:`def f(e, x, y):\n    return eval(e)\nfor o in ${JSON.stringify(O)}:\n    if all(f(o, x, y) == f("${e}", x, y) for x in range(40) for y in range(40)):\n        print(o)`})}};
const POOL=[
 mc('What is wrong with if town == "Ndola" or "Kitwe": ?',['Nothing','It is always true, because the text "Kitwe" alone counts as true','It is never true, because town cannot be two texts at once','or is not allowed between texts'],1,['Test it with another town.','Correct: write town == "Ndola" or town == "Kitwe", or town in ("Ndola", "Kitwe").','One part is enough for or.','It is allowed, but means something else than you think.']),
 mc('How many branches of an if / elif / else chain run at most?',['All whose conditions are true','One','Two, the first true one and else','As many as there are elif'],1,['That would be so with several separate ifs.','Correct: the first true condition wins, the others are skipped.','else runs only if nothing before was true.','elif means "otherwise, if".']),
 mc('What does Python use to see which lines belong to an if?',['The indentation','The empty lines','The brackets','The word end'],0,['Correct: all lines that are moved to the right by the same amount.','They are only for the reader.','Python uses no brackets for this.','There is no such word in Python.']),
 mc('if n != 0 and total / n > 5: is safe even for n = 0. Why?',['Python replaces the division by zero with the result 0','With and, the second part is not worked out if the first one is False','Because != comes before /','The error is ignored inside an if'],1,['A division by zero is always an error.','Correct: this is called short-circuit evaluation.','The rank of the operators is not the reason.','No error is ignored.']),
 mc('A rule says: "from 18 years". Which condition is right?',['age > 18','age >= 18','age > 17.5','not age < 17'],1,['Then the people who are exactly 18 are left out.','Correct: "from" includes the border.','With whole years it works by chance, but it says something else.','That already lets 17 through.']),
 mc('Which three values test the border "up to 100 kg" best?',['1, 50 and 99','99, 100 and 101','0, 1000 and 5000','50, 100 and 150'],1,['None of them is at the border.','Correct: just below, exactly on it, and just above.','They are far away from the border.','A mistake such as < instead of <= is found by 100, but 100.5 instead of 100 is not.']),
 mc('What is the difference between two separate ifs and if / elif?',['None','With separate ifs both can run','elif is faster to type','Separate ifs need an else each'],1,['If both conditions are true, the result is different.','Correct: with elif the second one is tested only if the first was false.','That is not the point.','else is never needed.']),
 mc('x = 0. What does if x: do?',['The block runs, because x exists','The block is skipped, because 0 counts as false','It is an error, because a condition must contain a comparison sign','The block runs once'],1,['Existing is not enough.','Correct: 0, "", None and empty lists count as false. Write x != 0 if you mean it.','Every value may stand there.','It is skipped.']),
 mc('Which condition is true when exactly one of a and b is true?',['a or b','a and b','a != b','not a and not b'],2,['It is also true when both are.','Then both must be true.','Correct: the two values are different.','Then none is true.'])];
return{id:'py5',std:2,lang:'py',t:'Decisions: if, elif, else',level:'Beginner',mins:100,time:[['Reading and figures',40],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',25]],checked:'24 December 2026',mh:'Mistakes in decisions',fh:'Trouble with if',
 obj:['Work out conditions with comparisons, and, or and not','Write decisions with if, elif and else, and predict which branch runs','Explain why the order of the conditions matters','Turn a rule with several price or wage classes into a program','Negate a condition correctly','Choose test values at the borders of a rule'],
 proof:[['th:0','ex:0'],['th:1','ex:1'],['th:2'],['th:4','ex:2'],['th:3','ex:3'],['th:5']],
 pre:[['py4','Comparing texts'],['cs6','AND, OR, NOT and the laws of De Morgan']],
 intro:R`<p>So far, your programs did the same thing for everybody. Real rules are different. A worker with more than 45 hours gets overtime. A household that uses more electricity pays a higher price for the part above the limit. A breaker holds up to its rated current and trips above it.</p><p>Such rules are full of small words that decide about money and safety: <b>up to</b>, <b>more than</b>, <b>from</b>, <b>unless</b>, <b>either</b>. A program must know exactly what each of them means. Most mistakes in this lesson are not about Python. They happen exactly at the border: at 45 hours, at 100 units, at 20 amperes.</p>`,
 terms:[['Condition','An expression that is True or False.'],['Comparison operator','One of ==, !=, <, <=, >, >=.'],['Branch','The lines that run if a condition is true.'],['Block','Lines with the same indentation that belong together.'],['Short-circuit evaluation','The second part of and / or is worked out only if it is still needed.'],['De Morgan\'s laws','The rules for negating and and or.'],['Boundary value','A value directly at the border of a rule, or next to it.'],['Equivalence class','A group of values that the rule treats in the same way.'],['Guard','A condition at the beginning that sorts out the cases that cannot be handled.']],
 parts:[
 {h:'Questions with the answer yes or no',body:R`<p>A <b>condition</b> is an expression that is either <code>True</code> or <code>False</code>. Usually it compares two values.</p><table class="t"><tr><th>Sign</th><th>Meaning</th><th>In a rule</th></tr><tr><td><code>==</code></td><td>equal</td><td>exactly</td></tr><tr><td><code>!=</code></td><td>not equal</td><td>except</td></tr><tr><td><code>&gt;</code></td><td>greater</td><td>more than, above, over</td></tr><tr><td><code>&gt;=</code></td><td>greater or equal</td><td>at least, from, not less than</td></tr><tr><td><code>&lt;</code></td><td>smaller</td><td>less than, below, under</td></tr><tr><td><code>&lt;=</code></td><td>smaller or equal</td><td>at most, up to, not more than</td></tr></table>${P(R`current_a = 24.9
breaker_a = 20
print(current_a > breaker_a)
print(current_a == 24.9, current_a != 24.9)
overload = current_a > breaker_a
print("Overload:", overload)`,'True\nTrue False\nOverload: True')}
<p>One equals sign gives a name, two compare. <code>if x = 5</code> is a syntax error in Python, and that is good: in some other languages the same slip is accepted and causes faults that are hard to find.</p><p>The answer can get a name, like every other value. <code>overload</code> says what the comparison means. Three lines further down, nobody has to think again about what is compared with what.</p>`,
  ask:mc('"Not more than 1,500 kg may be loaded." Which condition says that the load is allowed?',['load_kg < 1500','load_kg <= 1500','load_kg != 1500','load_kg >= 1500'],1,['Then exactly 1,500 kg would be forbidden.','Correct: not more than means smaller or equal.','That forbids only one single value.','That is the case that is not allowed, and the border as well.'])},
 {h:'if and else',body:R`${P(R`battery = 15
if battery < 20:
    print("Low battery")
    print("Please charge")
else:
    print("OK")
print("Checked")`,'Low battery\nPlease charge\nChecked')}<p>If the condition is true, the first block runs, otherwise the second one. Then the program goes on below, in both cases.</p>
<h4>Indentation is part of the language</h4><p>The colon announces a block. All lines of the block start four spaces further to the right. The first line that goes back to the left does not belong to it any more. Compare these two programs. Only four spaces are different:</p>${P(R`battery = 80
if battery < 20:
    print("Low battery")
    print("Please charge")`,'',{nogo:1})}${P(R`battery = 80
if battery < 20:
    print("Low battery")
print("Please charge")`,'Please charge',{nogo:1})}<p>In the second program the last line is not a part of the if. It runs always. Other languages use brackets for this and allow any layout. In Python, what the eye sees is what the program does.</p>
<p>An <code>else</code> is not required. If there is nothing to do in the other case, leave it out.</p>`,
  ask:word('What does this program print?',['B'],'5 > 8 is False, so the block with "A" is skipped. The last line is not indented and always runs.','Which lines belong to the if?',{fig:L(R`x = 5
if x > 8:
    print("A")
print("B")`),py:R`x = 5
if x > 8:
    print("A")
print("B")`})},
 {h:'Several cases: the order decides',body:R`<p>With <code>elif</code>, short for "else if", you add further cases. Python tests them from top to bottom and takes the <b>first</b> one that is true. The rest is not even looked at.</p><p>Move the consumption, then change the order of the two tests, and watch the band "low".</p>`,fig:'bounds',after:R`<p>If 300 is tested first, the value 50 already fits, and the line with 100 is never reached. Python does not complain, because every line is correct by itself. A rule for the order helps: with <code>&lt;=</code> begin with the smallest border, with <code>&gt;=</code> begin with the largest one.</p>
<p>In a chain, each condition can rely on the ones before. In</p>${P(R`kwh = 250
if kwh <= 100:
    band = "low"
elif kwh <= 300:
    band = "normal"
else:
    band = "high"
print(band)`,'normal')}<p>nobody has to write <code>kwh &gt; 100 and kwh &lt;= 300</code>. When the second test is reached, it is already certain that the value is above 100.</p>
<h4>elif or a new if?</h4><p>Use <code>elif</code> if exactly one of the cases should happen. Use separate <code>if</code>s if several can be true at the same time and each has its own effect, for example a discount for members <b>and</b> a discount for large orders.</p>`,
  ask:mc('marks = 82. A program tests: if marks >= 50: "Pass" elif marks >= 75: "Distinction". What does it give?',['Pass','Distinction','Both, one after the other','Nothing'],0,['Correct: the first condition is already true. The larger border must be tested first.','The second test is never reached.','In a chain only one branch runs.','82 >= 50 is true.'],{py:'marks = 82\nif marks >= 50:\n    print("Pass")\nelif marks >= 75:\n    print("Distinction")'})},
 {h:'and, or, not',body:R`<p>Several conditions are joined with <code>and</code>, <code>or</code> and <code>not</code>.</p><ul><li><code>a and b</code> is true only if <b>both</b> are true.</li><li><code>a or b</code> is true if <b>at least one</b> is true, also if both are.</li><li><code>not a</code> is the opposite of a.</li></ul>${P(R`age = 17
with_parent = True
print(age >= 18 or with_parent)
print(age >= 18 and with_parent)
print(not with_parent)
print(13 <= age <= 17)`,'True\nFalse\nFalse\nTrue')}<p>The rank is: first comparisons, then <code>not</code>, then <code>and</code>, then <code>or</code>. If you mix <code>and</code> with <code>or</code>, use brackets, even where Python does not need them.</p>
<h4>The most frequent trap</h4><p>In English one says "if the town is Ndola or Kitwe". In Python, both sides of <code>or</code> must be complete:</p>${P(R`town = "Lusaka"
if town == "Ndola" or "Kitwe":
    print("Copperbelt")
if town in ("Ndola", "Kitwe"):
    print("Really Copperbelt")`,'Copperbelt')}<p>The first condition is always true, because a text that is not empty counts as true. The second one, with <code>in</code>, is right and shorter.</p>
<h4>Saying the opposite</h4><p>What is the opposite of "over 60 <b>and</b> retired"? Not "at most 60 and not retired". One of the two missing is enough. Augustus De Morgan wrote down the rules in the nineteenth century:</p>$$\text{not}\ (a\ \text{and}\ b) = (\text{not}\ a)\ \text{or}\ (\text{not}\ b)$$$$\text{not}\ (a\ \text{or}\ b) = (\text{not}\ a)\ \text{and}\ (\text{not}\ b)$$<p>So the opposite of <code>x &gt; 5 and y &lt; 3</code> is <code>x &lt;= 5 or y &gt;= 3</code>. Notice that the opposite of <code>&gt;</code> is <code>&lt;=</code>, not <code>&lt;</code>.</p>
<h4>Only as far as needed</h4><p>Python works out <code>a and b</code> from the left and stops when the answer is certain. If a is false, b is not looked at. This protects you: <code>if n != 0 and total / n &gt; 5</code> never divides by zero.</p>`,
  ask:mc('A machine may run if the door is closed and the oil is above 20. When must it stop?',['The door is open and the oil is at most 20','The door is open or the oil is at most 20','The door is open or the oil is below 20','The door is closed or the oil is above 20'],1,['One of the two is enough to stop.','Correct: both parts are turned round, and and becomes or.','Exactly 20 is missing. It is not above 20.','The parts have not been turned round.'])},
 {h:'Rules with classes: tariffs and wages',body:R`<p>Many tariffs have blocks. The first 100 kWh cost K1.50 each, the next 200 kWh K2.50, everything above that K4.00. What do 250 kWh cost?</p><p>A common mistake is 250 × 2.50. But only the 150 kWh <b>above</b> the first border cost K2.50. In mathematical terms, the bill is a function in pieces. For $0 \le x \le 100$ it is $1.5 x$, for $100 < x \le 300$ it is</p>$$1.5 \cdot 100 + 2.5\,(x - 100)$$<p>and above 300 it is $1.5 \cdot 100 + 2.5 \cdot 200 + 4\,(x - 300)$. Each piece begins with the full price of the blocks below it.</p>${P(R`kwh = 250
if kwh <= 100:
    bill_k = 1.5 * kwh
elif kwh <= 300:
    bill_k = 1.5 * 100 + 2.5 * (kwh - 100)
else:
    bill_k = 1.5 * 100 + 2.5 * 200 + 4 * (kwh - 300)
print(f"K {bill_k:.2f}")`,'K 525.00')}
<h4>The pieces must meet</h4><p>Here is a good check. Put the border into both neighbouring formulas. At 100, the first gives 150, and the second gives $150 + 2.5 \cdot 0 = 150$ as well. At 300, both give 650. If the values were different, somebody who uses one unit more would suddenly pay much more, or even less. Then either the formula is wrong or the rule is unfair.</p>
<h4>Sort out the impossible first</h4><p>A consumption below 0 does not exist. Put such cases at the beginning. This is called a <b>guard</b>: after it, the rest of the program can rely on sensible values.</p>${P(R`kwh = -40
if kwh < 0:
    print("Please check the reading")
elif kwh <= 100:
    print(1.5 * kwh)`,'Please check the reading')}`,
  ask:num('Hours up to 45 are paid at K20. Every hour above that is paid at one and a half times the rate. What does somebody earn with 49 hours?',1020,'45 × 20 = 900. The 4 hours above cost 30 each: 120. Together 1,020.','Only the hours above 45 get the higher rate.',{py:'h = 49\nprint(20 * min(h, 45) + 30 * max(0, h - 45))'})},
 {h:'Test where it hurts',body:R`<p>You cannot test a program with every number. But you can choose the numbers cleverly. Glenford Myers described the method in 1979 in his book on testing.</p>
<h4>Step 1: classes</h4><p>Divide the values into groups that the rule treats alike. For the tariff these are: below 0, 0 to 100, 100 to 300, above 300. If the program is right for one value of a group, it is probably right for the others too. One test for each group is enough.</p>
<h4>Step 2: borders</h4><p>Mistakes live at the borders, because there the programmer had to decide between <code>&lt;</code> and <code>&lt;=</code>. So test each border with three values: just below, exactly on it, just above.</p><table class="t"><tr><th>kWh</th><th>Expected</th><th>Why this value</th></tr><tr><td>0</td><td>0.00</td><td>smallest allowed value</td></tr><tr><td>99</td><td>148.50</td><td>just below the border</td></tr><tr><td>100</td><td>150.00</td><td>on the border</td></tr><tr><td>101</td><td>152.50</td><td>just above</td></tr><tr><td>300</td><td>650.00</td><td>second border</td></tr><tr><td>301</td><td>654.00</td><td>just above</td></tr><tr><td>-1</td><td>message</td><td>impossible value</td></tr></table>
<p>Work out the column "Expected" <b>by hand</b> and before you run the program. If you copy the output of the program into the table, you test nothing.</p>
<h4>Step 3: every way once</h4><p>Check whether each branch has run at least once. A branch that no test has reached may contain anything, even a misspelled name.</p>`,
  ask:mc('A program gives a discount "from 10 pieces". Which single test finds the mistake pieces > 10 ?',['9','10','11','100'],1,['Both versions give no discount for 9.','Correct: the right program gives the discount, the wrong one does not.','Both versions give the discount for 11.','Both versions give the discount for 100.'])}],
 we:[
 {t:'Which breaker message?',given:'<p>A breaker has a rated current. If the current is above it, print "Trips: overload". If it is above 80% of it, print "Close to the limit". Otherwise print "OK".</p>',
  steps:[['The classes.','above 100%, above 80% up to 100%, up to 80%.'],['The order.','The conditions use ">". So the largest border comes first.'],['Write it.',P(R`current_a = 17.0
breaker_a = 20
if current_a > breaker_a:
    print("Trips: overload")
elif current_a > 0.8 * breaker_a:
    print("Close to the limit")
else:
    print("OK")`,'Close to the limit')],['Test values.','20.1 trips. 20.0 is close to the limit. 16.1 is close. 16.0 is OK. 0 is OK.'],['Compare with reality.','A real breaker does not trip at once at 20.1 A. It needs a time that depends on the size of the overload. The program follows the rule as it was given. The rule is simpler than the device.']],
  result:'Three branches, five test values. The last step is a matter for the electrician, not for Python.'},
 {t:'A program that is always friendly',given:R`<p>This program should greet only customers from Ndola and Kitwe with "Welcome from the Copperbelt". It greets everybody.</p>${L(R`town = input("Town: ")
if town == "ndola" or "kitwe":
    print("Welcome from the Copperbelt")`)}`,
  steps:[['What does Python read?','(town == "ndola") or ("kitwe"). The second part is a text that is not empty, so it counts as true.'],['Repair the condition.','<code>town in ("ndola", "kitwe")</code>'],['Test with "Ndola".','Nothing is printed. The user writes a capital letter, the program compares with a small one.'],['Bring the input into one form.',P(R`town = input("Town: ").strip().lower()
if town in ("ndola", "kitwe"):
    print("Welcome from the Copperbelt")`,'Town:  Ndola\nWelcome from the Copperbelt',{input:[' Ndola']})]],
  result:'Two mistakes, and the first one had hidden the second.'},
 {t:'From nested to flat',given:R`<p>A loan is granted if somebody has been a member for at least 6 months, has no open loan, and has saved at least K500. Otherwise the reason is given. A first version:</p>${L(R`if months >= 6:
    if not open_loan:
        if savings_k >= 500:
            print("Approved")
        else:
            print("Savings too low")
    else:
        print("Loan still open")
else:
    print("Member for less than 6 months")`)}`,
  steps:[['What makes this hard to read?','Each reason stands far away from its condition, and the good case is hidden in the middle.'],['Turn the conditions round.','Ask first for what speaks <b>against</b> the loan. months >= 6 becomes months < 6, and so on.'],['Write it flat.',P(R`months = 9
open_loan = False
savings_k = 420
if months < 6:
    print("Member for less than 6 months")
elif open_loan:
    print("Loan still open")
elif savings_k < 500:
    print("Savings too low")
else:
    print("Approved")`,'Savings too low')],['Is it the same?','Test all four ends: 5 months; 9 months with an open loan; 9 months with K420; 9 months with K500. Both versions give the same.']],
  result:'Same rule, one level instead of three. Each reason stands directly under its condition.'}],
 cases:[{t:'Case study: one unit more, forty kwacha more',body:R`<p class="note">Invented. Rules with such jumps exist in many places.</p><p>A water company has three classes. Up to 10 m³ a month costs K8 per m³, up to 30 m³ costs K12 per m³, above that K15 per m³. The programmer writes:</p>${P(R`m3 = 11
if m3 <= 10:
    bill_k = 8 * m3
elif m3 <= 30:
    bill_k = 12 * m3
else:
    bill_k = 15 * m3
print(bill_k)`,'132')}<p>For 10 m³ the bill is K80, for 11 m³ it is K132. A family that waters its garden once more pays K52 for a single cubic metre. The complaints begin in the first month. The company says: "The computer has calculated correctly."</p>
<p>That is true. The program does exactly what it says. The question is whether it says what the rule means. Someone looks up the decision of the board: "The <b>first</b> 10 cubic metres are charged at K8, the <b>following</b> 20 at K12, every further one at K15." Only the units above the border get more expensive. The right bill for 11 m³ is $80 + 12 = 92$ kwacha.</p>
<p>In four weeks, 1,340 households had been charged too much, on average K38. The repayment and the letters cost more than the whole program.</p>
<h4>How it could have been noticed</h4><ul><li>The check of section 5: put the border into both formulas. At 10 the first gives 80, the second 120. The pieces do not meet.</li><li>A table with 9, 10 and 11 m³, worked out by hand and shown to the person who knows the rule.</li><li>A question to the author of the rule: "Is this meant for all units, or only for those above the border?" The words "up to 30 m³ cost K12" allow both readings.</li></ul>`}],
 exp:{t:'Conditions at the border',aim:'Test how conditions behave at borders, how the order of a chain changes the result, and which expressions count as true.',tools:['This page. Python runs in your browser, about 6 MB the first time'],theory:'You use the six comparisons, the chain of section 3, and the laws of De Morgan.',setup:'Each step is a program of its own.',own:{say:'Here is the tariff with three blocks.',py:R`kwh = 250
if kwh <= 100:
    bill_k = 1.5 * kwh
elif kwh <= 300:
    bill_k = 150 + 2.5 * (kwh - 100)
else:
    bill_k = 650 + 4 * (kwh - 300)
print(f"K {bill_k:.2f}")`},
  steps:[
  {t:'Exactly on the border.',guess:'What will be printed?',py:R`hours = 45
if hours > 45:
    print("overtime")
else:
    print("normal")`,want:'normal. 45 is not greater than 45.',see:lines('normal')},
  {t:'Two separate ifs instead of a chain.',guess:'How many lines will appear?',py:R`kwh = 50
if kwh <= 100:
    print("low")
if kwh <= 300:
    print("normal")`,want:'Two lines. Both conditions are true, and with separate ifs both blocks run.',see:lines('low\nnormal')},
  {t:'The wrong order.',guess:'Which grade will 91 get?',py:R`marks = 91
if marks >= 50:
    grade = "C"
elif marks >= 65:
    grade = "B"
elif marks >= 80:
    grade = "A"
print(grade)`,want:'C. The first condition is already true, and the others are not tested.',see:lines('C')},
  {t:'Seven consumptions and the block tariff.',py:R`for kwh in [0, 99, 100, 101, 299, 300, 301]:
    if kwh <= 100:
        bill = 1.5 * kwh
    elif kwh <= 300:
        bill = 150 + 2.5 * (kwh - 100)
    else:
        bill = 650 + 4 * (kwh - 300)
    print(kwh, bill)`,want:'No jump at 100 or 300. From 100 to 101 the bill grows by 2.5, from 300 to 301 by 4.',see:lines('0 0.0\n99 148.5\n100 150.0\n101 152.5\n299 647.5\n300 650.0\n301 654',r=>r.out.trim().split('\n').join('; '))},
  {t:'A condition that is always true.',guess:'Will "yes" be printed?',py:R`town = "Mongu"
if town == "Ndola" or "Kitwe":
    print("yes")
else:
    print("no")`,want:'yes. The text "Kitwe" alone counts as true.',see:lines('yes')},
  {t:'What counts as true?',guess:'Which of the six values count as True?',py:R`for value in [0, 1, -5, "", "0", None]:
    print(repr(value), bool(value))`,want:'0, the empty text and None count as false. Everything else is true, also "0", because it is a text with one character.',see:lines('0 False\n1 True\n-5 True\n\'\' False\n\'0\' True\nNone False',r=>'true: '+r.out.trim().split('\n').filter(x=>/True/.test(x)).map(x=>x.split(' ')[0]).join(', '))},
  {t:'The division is not reached.',guess:'Will there be an error?',py:R`n = 0
total = 40
if n != 0 and total / n > 5:
    print("above 5")
else:
    print("no average, or too low")`,want:'No error. The first part is False, so the division is not worked out.',see:lines('no average, or too low')},
  {t:'The same with the parts exchanged.',guess:'And now?',py:R`n = 0
total = 40
if total / n > 5 and n != 0:
    print("above 5")`,want:'A ZeroDivisionError. The left part comes first.',see:stops('ZeroDivisionError','')},
  {t:'De Morgan, tested with all combinations.',py:R`for a in [True, False]:
    for b in [True, False]:
        left = not (a and b)
        right = not a or not b
        print(a, b, left, right, left == right)`,want:'The last column is always True. The two forms mean the same.',see:r=>{const X=r.out.trim().split('\n');return{ok:!r.err&&X.length===4&&X.every(x=>/True$/.test(x)),v:X.length+' combinations, all equal'}}}],
  ask:[mc('How can the program of step 3 be repaired with the least effort?',['Turn the order round, so that 80 is tested first','Replace elif by else','Use <= instead of >=','Write the grade with print'],0,['Correct: with >= the largest border must come first.','else has no condition.','Then 91 fits nowhere.','The value of grade would still be wrong.']),
   mc('Step 2 gave two lines. In which case is that wanted?',['If exactly one class applies','If each rule has its own effect, such as two discounts','If the values are texts and not numbers','Never'],1,['Then elif is right.','Correct: both can apply at the same time.','The type does not matter.','There are such cases.']),
   num('By how much does the bill of step 4 grow from 300 to 301 kWh?',4,'654 − 650 = 4. That is exactly the price of one unit in the last block.','Read the two last lines of the output.'),
   mc('Why is there an error in step 8 and not in step 7?',['Step 8 has no else','In step 8 the division stands on the left and is worked out first','and works in step 7 only because total is larger than n','n is not 0 in step 7'],1,['An else has no influence on it.','Correct: Python goes from left to right and stops only when the answer is certain.','The sizes do not matter.','It is 0 in both.'])],
  talk:{q:'"Employees with more than 5 years get 3 extra days, from 10 years 5 days." List the values you would test, with the expected results, and explain why you chose them.',min:35,model:'The borders are 5 and 10. "More than 5" does not include 5, "from 10" includes 10. I would test 0 years with 0 days as the smallest value, 5 with 0 days and 6 with 3 days around the first border, 9 with 3 days and 10 with 5 days around the second, and 30 with 5 days as a value far above. The mistakes > and >= can only be seen exactly at 5 and at 10. I would also ask whether the 5 days replace the 3 or come on top, because the sentence does not say it.'}},
 lab:{tool:'py',preset:R`kwh = 250
if kwh <= 100:
    bill_k = 1.5 * kwh
elif kwh <= 300:
    bill_k = 150 + 2.5 * (kwh - 100)
else:
    bill_k = 650 + 4 * (kwh - 300)
print(f"K {bill_k:.2f}")`,steps:['Run it with 0, 99, 100, 101, 300 and 301, and compare with the table of section 6.','Add a guard for a negative consumption.','Press "Step through" with 50 and with 400, and count the tests that are made.','Exchange the first two conditions and find a value whose bill becomes wrong.']},
 exs:[{gen:GEN.count},{gen:GEN.chain},{gen:GEN.tariff},{gen:GEN.morgan},
  mc('A year is a leap year if it can be divided by 4, but not by 100, unless it can also be divided by 400. Which condition is right?',['y % 4 == 0 and y % 100 != 0','y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)','y % 4 == 0 or y % 100 != 0 or y % 400 == 0 or y % 10 == 0','y % 400 == 0'],1,['Then 2000 would not be a leap year, but it was one.','Correct: 2024 yes, 1900 no, 2000 yes.','This is true for almost every year.','Then only every four hundredth year would be one.'],{py:'import calendar\nO = ["y % 4 == 0 and y % 100 != 0", "y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)", "y % 400 == 0"]\nfor o in O:\n    if all(eval(o, {"y": y}) == calendar.isleap(y) for y in range(1800, 2401)):\n        print(o)'}),
  num('Delivery costs K60. From K1,000 it is free. From K5,000 there is a discount of 2% on the goods. What does a customer pay in total for goods of K5,000?',4900,'5,000 is included in "from K5,000": 2% are 100. Delivery is free. 5,000 − 100 = 4,900.','Is the border itself included?',{py:'g = 5000\nprint(g * (0.98 if g >= 5000 else 1) + (0 if g >= 1000 else 60))'})],exNeed:5,
 work:{t:'Rules of a small company',kind:'py',brief:'<p>Tariffs, wages and loan rules are invented. The hidden tests use the values at the borders. So read each rule twice, and pay attention to words such as "above" and "up to".</p>',set:{pass:70,tasks:[
  {q:R`<p>Print the message for a breaker. Above the rated current: <code>Trips: overload</code>. Above 80% of it: <code>Close to the limit</code>. Otherwise <code>OK</code>.</p>`,start:R`current_a = 24.9
breaker_a = 20
`,sol:R`current_a = 24.9
breaker_a = 20

if current_a > breaker_a:
    print("Trips: overload")
elif current_a > 0.8 * breaker_a:
    print("Close to the limit")
else:
    print("OK")`,tests:[{say:'current_a = 24.9, breaker_a = 20'},{say:'current_a = 12, breaker_a = 20',set:{current_a:'12'}},{say:'current_a = 28, breaker_a = 32',set:{current_a:'28',breaker_a:'32'}},{hide:1,set:{current_a:'20'}},{hide:1,set:{current_a:'16'}},{hide:1,set:{current_a:'0'}}],hints:['There are three cases, so if, elif and else.','Which border must be tested first when the conditions use > ?','80% of the rated current is 0.8 * breaker_a.'],edge:'"Above" does not include the border itself. Test 20 A and 16 A with a breaker of 20 A.'},
  {q:R`<p>Read the consumption in kWh with <code>input</code> (it can have a decimal point) and print the bill with two digits. The first 100 kWh cost K1.50 each, the next 200 kWh K2.50 each, all further ones K4.00 each. A negative consumption gives the message <code>Please check the reading</code>.</p><pre class="code">Bill: K 525.00</pre>`,start:'kwh = float(input("kWh: "))\n',sol:R`kwh = float(input("kWh: "))

if kwh < 0:
    print("Please check the reading")
else:
    if kwh <= 100:
        bill_k = 1.5 * kwh
    elif kwh <= 300:
        bill_k = 1.5 * 100 + 2.5 * (kwh - 100)
    else:
        bill_k = 1.5 * 100 + 2.5 * 200 + 4 * (kwh - 300)
    print(f"Bill: K {bill_k:.2f}")`,tests:[{input:['250']},{input:['80']},{input:['-5']},{hide:1,input:['0']},{hide:1,input:['100']},{hide:1,input:['300']},{hide:1,input:['1000.5']}],hints:['Sort out the negative values first.','Only the units above a border cost the higher price.','For 250: 1.5 * 100 + 2.5 * (250 - 100)'],edge:'Put the borders 100 and 300 into both neighbouring formulas. Do they give the same?'},
  {q:R`<p>Work out a weekly wage. Up to 45 hours are paid at the normal rate, the hours above that at 1.5 times the rate. Hours on a Sunday are paid at twice the rate and do not count towards the 45. The three values are given.</p><pre class="code">Wage: K 1110.00</pre>`,start:R`rate_k = 20
week_hours = 47
sunday_hours = 3.75
`,sol:R`rate_k = 20
week_hours = 47
sunday_hours = 3.75

if week_hours > 45:
    wage_k = 45 * rate_k + (week_hours - 45) * 1.5 * rate_k
else:
    wage_k = week_hours * rate_k
wage_k = wage_k + sunday_hours * 2 * rate_k
print(f"Wage: K {wage_k:.2f}")`,tests:[{say:'with the given values'},{say:'week_hours = 40, sunday_hours = 0',set:{week_hours:'40',sunday_hours:'0'}},{hide:1,set:{week_hours:'45'}},{hide:1,set:{rate_k:'33.5',week_hours:'60',sunday_hours:'8'}},{hide:1,set:{week_hours:'0',sunday_hours:'5'}}],hints:['First the wage for the week, then add the Sunday.','For 47 hours: 45 at the normal rate and 2 at 1.5 times the rate.','The Sunday hours are added in every case, so this line is not indented.'],edge:'Somebody may work only on Sunday, or exactly 45 hours.'},
  {q:R`<p>Check two meter readings before a bill is written. If the new one is smaller than the old one, print <code>Reading goes backwards</code>. If more than 1000 kWh were used, print <code>Very high, please check</code>. If nothing was used, print <code>No consumption</code>. Otherwise print the consumption:</p><pre class="code">Used: 84 kWh</pre>`,start:R`old_kwh = 1200
new_kwh = 1284
`,sol:R`old_kwh = 1200
new_kwh = 1284

used_kwh = new_kwh - old_kwh
if used_kwh < 0:
    print("Reading goes backwards")
elif used_kwh == 0:
    print("No consumption")
elif used_kwh > 1000:
    print("Very high, please check")
else:
    print("Used:", used_kwh, "kWh")`,tests:[{say:'old_kwh = 1200, new_kwh = 1284'},{say:'old_kwh = 1200, new_kwh = 1190',set:{new_kwh:'1190'}},{say:'old_kwh = 1200, new_kwh = 9000',set:{new_kwh:'9000'}},{hide:1,set:{new_kwh:'1200'}},{hide:1,set:{old_kwh:'0',new_kwh:'1000'}},{hide:1,set:{old_kwh:'0',new_kwh:'1001'}},{hide:1,set:{old_kwh:'0',new_kwh:'0'}}],hints:['Give the difference a name first.','There are four cases, and exactly one of them should happen.','Begin with used_kwh < 0.'],edge:'Look at the difference 0 and at the difference of exactly 1000.'},
  {q:R`<p>A savings group grants a loan if <b>all</b> of these are fulfilled: member for at least 6 months; no open loan; savings of at least a quarter of the loan <b>or</b> a guarantor. Print <code>Approved</code> or the <b>first</b> reason against it, in this order:</p><pre class="code">Refused: member for less than 6 months
Refused: loan still open
Refused: not enough security</pre>`,start:R`months = 9
open_loan = False
savings_k = 300
loan_k = 1000
guarantor = True
`,sol:R`months = 9
open_loan = False
savings_k = 300
loan_k = 1000
guarantor = True

if months < 6:
    print("Refused: member for less than 6 months")
elif open_loan:
    print("Refused: loan still open")
elif savings_k < loan_k / 4 and not guarantor:
    print("Refused: not enough security")
else:
    print("Approved")`,tests:[{say:'with the given values'},{say:'months = 3',set:{months:'3'}},{say:'savings_k = 100, guarantor = False',set:{savings_k:'100',guarantor:'False'}},{hide:1,set:{months:'6',savings_k:'250',guarantor:'False'}},{hide:1,set:{savings_k:'0'}},{hide:1,set:{open_loan:'True',months:'2'}},{hide:1,set:{open_loan:'True',savings_k:'0',guarantor:'False'}}],hints:['Ask for what speaks against the loan, in the order of the list.','The security is missing if the savings are too low AND there is no guarantor. This is De Morgan.','elif savings_k < loan_k / 4 and not guarantor:'],edge:'Exactly 6 months and exactly a quarter are enough. And if two things speak against it, only the first one is printed.'}]}},
 mist:[['< is written where the rule includes the border','Exactly one value is treated wrongly, and nobody notices for weeks','Test the border itself'],['x == 1 or 2','Always true','x == 1 or x == 2, or x in (1, 2)'],['The larger border is tested first with <=','Later branches are never reached','Smallest first with <=, largest first with >='],['The whole amount is charged at the higher price','The bill jumps at the border','Full price of the lower blocks plus the part above the border'],['ready == True','It works, but says the same twice','if ready:']],
 fix:[["SyntaxError: expected ':'",'The colon after the condition is missing','Put it at the end of if, elif and else'],["IndentationError: expected an indented block",'The line after the colon is not moved to the right','Four spaces before every line of the block'],["SyntaxError: invalid syntax. Maybe you meant '=='",'One equals sign in a condition','Two equals signs compare'],["NameError after an if","The name gets a value only in one branch, and another one was taken",'Give it a value in every branch, or before the if']],
 kc:check([GEN.count,GEN.chain,GEN.tariff,GEN.morgan],POOL),
 sum:['A condition is True or False. >= and <= include the border, > and < do not.','In a chain the first true condition wins. So the order matters.','and needs both, or needs at least one. Both sides must be complete conditions.','The opposite of "a and b" is "not a or not b".','In tariffs with blocks only the part above the border costs more, and the pieces must meet.','Test one value of each class, and each border with three values.'],
 read:[['Python Software Foundation: if Statements, The Python Tutorial, chapter 4 (documentation)','https://docs.python.org/3/tutorial/controlflow.html#if-statements'],['Python Software Foundation: Truth Value Testing, Boolean Operations and Comparisons, in Built-in Types (documentation)','https://docs.python.org/3/library/stdtypes.html#truth-value-testing'],['G. J. Myers, C. Sandler and T. Badgett: The Art of Software Testing, 3rd edition. Wiley (2011), first edition 1979','https://doi.org/10.1002/9781119202486'],['A. De Morgan: Formal Logic, or the Calculus of Inference, Necessary and Probable. Taylor and Walton (1847)','https://archive.org/details/formallogicorthe00demouoft'],['E. W. Dijkstra: Go To Statement Considered Harmful. Communications of the ACM 11(3) (1968)','https://doi.org/10.1145/362929.362947'],['A. B. Downey: Think Python, 3rd edition, chapter 5. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap05.html']],
 quiz:[
 {q:'"Children under 12 travel free." Which condition is right?',o:['age <= 12','age < 12','age > 12','age != 12'],a:1,why:['Then 12-year-old children would also travel free.','Correct: under does not include the border.','That is the opposite.','That excludes only one age.']},
 {q:'x = 7. What does if x > 5: print("a") followed by a separate if x > 3: print("b") print?',o:['a','b','a and b','nothing'],a:2,why:['The second if is tested as well.','The first condition is also true.','Correct: these are two separate decisions.','Both conditions are true.']},
 {q:'Which condition is the opposite of a >= 10 or b == 0?',o:['a < 10 or b != 0','a <= 10 and b != 0','a < 10 and b != 0','a < 10 and b == 0'],a:2,why:['or must become and.','The opposite of >= is <.','Correct: both parts are turned round, and or becomes and.','The second part has not been turned round.']},
 {q:'The first 5 GB cost K10 each, every further one K6. What do 8 GB cost?',o:['K48','K68','K80','K18'],a:1,why:['That charges all 8 at the lower price.','Correct: 5 × 10 + 3 × 6 = 68.','That charges all 8 at the higher price.','That is only the part above the border.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY5};
