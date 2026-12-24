// NAZON CS Lab: course content - Python, lesson 7 (while loops). The tank, the savings group and all amounts are invented.
const PY7=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const gcd=(a,b)=>b?gcd(b,a%b):a;
const GEN={
 passes(rnd){const s=50*(6+rnd(15)),d=10*(3+rnd(9)),op=rnd(2)?'>=':'>',stop=rnd(2)?d:0;let x=s,n=0;while(op==='>='?x>=(stop||d):x>(stop||d)){x-=d;n++}const lim=stop||d;return num('What does this program print?',n,`Each pass takes ${d} away. After ${n} passes ${x} is left, and ${x} ${op} ${lim} is False.`,`How often can ${d} be taken away before the condition becomes false?`,{fig:L(`level = ${s}\nn = 0\nwhile level ${op} ${lim}:\n    level = level - ${d}\n    n = n + 1\nprint(n)`),py:`level = ${s}\nn = 0\nwhile level ${op} ${lim}:\n    level = level - ${d}\n    n = n + 1\nprint(n)`})},
 euclid(rnd){const g=2+rnd(12),a=g*(3+rnd(14)),b=g*(2+rnd(11)),[x,y]=a>b?[a,b]:[b,a+(a===b?g:0)].sort((p,q)=>q-p),t=[];let p=x,q=y;while(q){t.push(`${p} % ${q} = ${p%q}`);[p,q]=[q,p%q]}return num(`Use Euclid's algorithm. What is the greatest common divisor of ${x} and ${y} ?`,p,`${t.join(', ')}. The last divisor before the rest 0 is ${p}.`,'Replace the pair a, b by b, a % b until the rest is 0.',{py:`import math\nprint(math.gcd(${x}, ${y}))`})},
 grow(rnd){const s=100*(1+rnd(9)),k=2+rnd(2),g=s*(5+rnd(60));let x=s,n=0;while(x<g){x*=k;n++}return num(`How many passes does this loop make?`,n,`The values are ${Array.from({length:n+1},(_,i)=>s*k**i).join(', ')}. The last one is not below ${g} any more. That took ${n} passes.`,'Write down the value after each pass.',{fig:L(`amount = ${s}\nwhile amount < ${g}:\n    amount = amount * ${k}`),py:`amount = ${s}\nn = 0\nwhile amount < ${g}:\n    amount = amount * ${k}\n    n += 1\nprint(n)`})},
 ends(rnd){const a=1+rnd(9),d=2+rnd(4),far=a+d*(3+rnd(5)),[c,e,w]=pick(rnd,[[`n = ${a}\nwhile n != ${far}:\n    n = n + ${d}`,1,`n takes the values ${a}, ${a+d}, …, ${far}, so it hits ${far} exactly.`],[`n = ${a}\nwhile n != ${far+1}:\n    n = n + ${d}`,0,`n jumps from ${far} to ${far+d} and never hits ${far+1}. With < it would end.`],[`n = ${far}\nwhile n > ${a}:\n    n = n - ${d}`,1,`n becomes smaller in each pass, so it must fall to ${a} or below at some time.`],[`n = ${far}\nwhile n > ${a}:\n    n = n + ${d}`,0,'n becomes larger, and so the condition stays true.'],[`n = ${far}\nwhile n > ${a}:\n    print(n)`,0,'Nothing in the loop changes n.'],[`n = ${a}\nwhile n > ${far}:\n    n = n + ${d}`,2,`${a} > ${far} is False at the beginning. The loop does not run at all.`]]),O=['It never ends','It ends after some passes','It does not run at all','It stops with an error'],k=e===1?1:e===0?0:2;return mc('What happens with this loop?',O,k,O.map((o,i)=>i===k?'Correct: '+w[0].toLowerCase()+w.slice(1):'No. '+w),{fig:L(c),py:`import sys\nn_max = [0]\ncode = """${c}""".replace("print(n)", "pass")\nns = {}\ndef t(f, e, a):\n    n_max[0] += 1\n    if n_max[0] > 3000:\n        raise OverflowError\n    return t\nold = sys.gettrace()\ntry:\n    sys.settrace(t)\n    exec(code, ns)\n    r = 1\nexcept OverflowError:\n    r = 0\nfinally:\n    sys.settrace(None)\nprint("It never ends" if not r else "It does not run at all" if ns["n"] == ${/n = (\d+)/.exec(c)[1]} else "It ends after some passes")`,keep:1})}};
const POOL=[
 mc('When is while the better choice than for?',['When there is a list to go through','When you do not know beforehand how many passes are needed','When the loop should be faster','When the loop should run exactly ten times, no more and no less'],1,['For that there is for.','Correct: the condition decides when it is enough.','The speed is about the same.','For that there is for with range.']),
 mc('How often does the block of a while loop run at least?',['Once','Not at all','Twice','As often as the condition says at the end'],1,['The condition is tested before the first pass.','Correct: if the condition is false at the beginning, the block is skipped.','There is no such rule.','It is tested before each pass, not at the end.']),
 mc('The condition contains only the name x, and the block never changes x. The condition is true at the beginning. What follows?',['The loop runs once','The loop never ends, unless break or an error ends it','Python notices it and stops the program with a message','The loop does not run'],1,['After the pass the condition is tested again, with the same result.','Correct: nothing can make the condition false.','Python does not look ahead.','It was true.']),
 mc('Why is while x != 1.0 dangerous if x grows by 0.1 in each pass?',['Because x becomes a text','Because x may never be exactly 1.0','Because != is slower than <','Because 0.1 is too small'],1,['It stays a float.','Correct: ten times 0.1 gives 0.9999999999999999, and the loop goes past it. Use x < 1.0 and a tolerance, or count whole numbers.','The speed is not the point.','The size does not matter.']),
 mc('What is a sentinel value?',['The largest value in the input','A value that marks the end of the input','The first value that is read','A value that protects a program from being copied by others'],1,['That is the maximum.','Correct: for example an empty line or the word end. It must not be a possible real value.','It is a normal value.','That has nothing to do with loops.']),
 mc('What does while True: need in order to end?',['A for loop inside','A break that is reached at some time','A second condition after the colon','Nothing, it ends after 1,000 passes'],1,['That does not end the outer loop.','Correct: the exit stands in the middle of the block.','That is not allowed.','There is no such limit.']),
 mc('What is a loop variant?',['A second version of the same loop','A whole number that falls in each pass and cannot fall for ever','A variable with a changing type','The number of the present pass'],1,['That is the ordinary meaning of the word.','Correct: if you can name one, the loop must end.','The type is not the point.','That one grows.']),
 mc('A debt of K1,000 grows by 5% each month, and K50 is paid back each month. What does a loop do that runs until the debt is 0?',['It ends after 20 months','It never ends, because the payment only covers the interest','It ends after 100 months, when the interest has become small','It ends after 21 months'],1,['That would be so without interest.','Correct: 5% of 1,000 is 50. The debt stays at 1,000.','The interest does not become smaller.','The debt does not fall at all.'])];
POOL.push(mc('Which test is right after the loop while tank >= 150: … has ended?',['tank is 0','tank is below 150','tank is exactly 150','tank is negative'],1,['It can be, but it need not.','Correct: the loop ends only when the condition is false.','Then the loop would go on.','With this condition it cannot fall below 0, if 150 is taken away each time.']));
return{id:'py7',std:2,lang:'py',t:'While loops',level:'Intermediate',mins:100,time:[['Reading and figures',40],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',25]],checked:'24 December 2026',mh:'Mistakes with while',fh:'Trouble with while',
 obj:['Choose between for and while and give a reason','Write a loop that runs until something is reached','Show that a loop ends, by naming a number that falls in each pass','Read input until a valid value or an end mark arrives','Use Euclid\'s algorithm and explain why it is right','Approach a result step by step and stop at a given accuracy'],
 proof:[['th:0'],['th:1','ex:0','ex:2'],['th:2','ex:3'],['th:3'],['th:4','ex:1'],['th:5']],
 pre:[['py6','for loops, accumulators and invariants']],
 intro:R`<p>How many days does the water in the tank last? After how many months has the savings group collected K10,000? How often must you halve a list until one item is left? In all these questions, the <b>number of passes is the answer</b>. You cannot write it into <code>range</code>, because you do not know it yet.</p><p>For such cases there is <code>while</code>: repeat as long as a condition is true. It is more powerful than <code>for</code>, and more dangerous. A <code>for</code> loop always ends. A <code>while</code> loop ends only if you have made sure that it does.</p>`,
 terms:[['while','Repeats a block as long as a condition is true.'],['Endless loop','A loop whose condition never becomes false.'],['Termination','The property that a program comes to an end.'],['Loop variant','A whole number that falls in every pass and has a lower limit. It proves termination.'],['Sentinel','A special input that marks the end.'],['Validation','Checking an input before it is used.'],['Algorithm','An exact procedure that solves a kind of problem in finitely many steps.'],['Greatest common divisor','The largest whole number that divides two numbers without a rest.'],['Iteration','Coming closer to a result by repeating the same step.'],['Convergence','The property that the values come closer and closer to a limit.']],
 parts:[
 {h:'As long as …',body:R`${P(R`tank = 1000
days = 0
while tank >= 150:
    tank = tank - 150
    days = days + 1
print(days, "days,", tank, "litres left")`,'6 days, 100 litres left')}<p>Python tests the condition <b>before each pass</b>. If it is true, the whole block runs, and then the condition is tested again. If it is false, the program goes on after the loop. If it is false at the very beginning, the block does not run at all.</p>
<p>After the loop you know something for certain: the condition is false. Here, <code>tank</code> is below 150. This is worth more than it seems. If you choose the condition well, the result you want is just the opposite of it.</p>
<h4>for or while?</h4><ul><li>You know the items or the number of passes before the loop begins: <code>for</code>.</li><li>You only know <b>when it is enough</b>: <code>while</code>.</li></ul><p>Every <code>for</code> loop could be written with <code>while</code>. But then you must create the counter, test it and raise it yourself. These are three places for a mistake, which <code>for</code> does not have.</p>`,
  ask:mc('Which task needs while?',['Print the numbers from 1 to 20','Add up the values of a list','Throw a die until a six appears','Print each letter of a name'],2,['The number of passes is known.','The items are known.','Correct: nobody knows beforehand how many throws it takes.','The items are known.'])},
 {h:'Does it come to an end?',body:R`<p>In the tank below, water is used every day, and a pump fills some in. Change the three values, and find a combination for which the loop never ends.</p>`,fig:'drain',after:R`<p>A loop ends if you can name a <b>whole number that becomes smaller in every pass and cannot fall for ever</b>. Such a number is called a <b>loop variant</b>. For the tank it is the number of litres, as long as less is pumped in than used. If the pump gives as much as is used, nothing falls, and the loop never ends.</p>
<p>The usual causes of endless loops are few:</p><ul><li>The block does not change anything that the condition depends on. Often the line with the change is not indented and stands after the loop.</li><li>The change goes in the wrong direction.</li><li>The condition asks for an exact value with <code>!=</code>, and the loop jumps over it. With <code>&lt;</code> or <code>&gt;=</code> this cannot happen.</li></ul>
<h4>Can a program find out whether another one ends?</h4><p>It would be useful: a tool that says for every program whether it comes to an end. In 1936 Alan Turing proved that no such tool can exist. For many programs one can tell, but no method works for all of them. In the laboratory, the page therefore simply stops a program after some seconds.</p>`,
  ask:mc('A loop runs while n > 0. Which block makes sure that it ends?',['n = n * 2','n = n // 2','n = n + 1','m = n - 1'],1,['n grows.','Correct: a whole number above 0 becomes smaller when it is halved, and at some time it is 0.','n grows.','m changes, but n does not.'])},
 {h:'How long until …?',body:R`<p>A savings group begins with K2,000. Every month the members pay in K350 together, and the money earns 1% interest. When do they have K10,000?</p>${P(R`balance_k = 2000
months = 0
while balance_k < 10000:
    balance_k = balance_k * 1.01 + 350
    months = months + 1
print(months, "months:", round(balance_k, 2))`,'20 months: 10147.03')}<p>One could also solve this with a formula and a logarithm. But as soon as the interest changes after a year, or somebody pays in twice as much in December, the formula no longer fits. The loop can take in any rule. This is called a <b>simulation</b>: the program plays the months one after the other.</p>
<h4>Before or after?</h4><p>The order within the block decides about the result. Is the interest paid on the old balance or on the new one? In the program above it is the old one: first times 1.01, then plus 350. If the lines change places, the interest is calculated on the new payment too. Neither is wrong as Python. Only the rules of the group say which one is right.</p>
<h4>One too many?</h4><p>After the loop, the balance is at or above 10,000, and <code>months</code> counts the month in which that happened. If you want the last month <b>below</b> the target, it is one less. Check such questions with small numbers that you can work out in your head.</p>`,
  ask:num('A cable drum holds 100 m. Pieces of 30 m are cut off as long as this is possible. How many metres are left?',10,'100, 70, 40, 10. With 10 m the condition length >= 30 is false.','Take 30 away until it is no longer possible.',{py:'x = 100\nwhile x >= 30:\n    x -= 30\nprint(x)'})},
 {h:'Reading until it is right',body:R`<p>People make typing mistakes. A program that asks only once must either stop or go on with nonsense. A loop can ask again:</p>${P(R`text = input("Number of bags (1-60): ")
while not (text.isdigit() and 1 <= int(text) <= 60):
    print("Please enter a whole number from 1 to 60.")
    text = input("Number of bags (1-60): ")
bags = int(text)
print("Loading", bags)`,'Number of bags (1-60): many\nPlease enter a whole number from 1 to 60.\nNumber of bags (1-60): 75\nPlease enter a whole number from 1 to 60.\nNumber of bags (1-60): 12\nLoading 12',{input:['many','75','12']})}<p>After this loop, <code>text</code> certainly holds a whole number from 1 to 60. The rest of the program can rely on it. <code>isdigit()</code> stands on the left of <code>and</code>, so <code>int</code> is only tried when it will work.</p>
<h4>Until an end mark</h4><p>If you do not know how many values will come, agree on a mark for the end. It is called a <b>sentinel</b>. Take something that cannot be a real value, such as an empty line or the word "end". A 0 is a bad choice if 0 is a possible reading.</p>${P(R`total = 0
line = input("Amount: ")
while line != "end":
    total = total + float(line)
    line = input("Amount: ")
print("Total:", total)`,'Amount: 120\nAmount: 35.5\nAmount: end\nTotal: 155.5',{input:['120','35.5','end']})}<p>Notice that <code>input</code> stands in two places: once before the loop, so that the condition has something to test, and once at the end of the block. With <code>while True</code> and <code>break</code> one is enough:</p>${L(R`while True:
    line = input("Amount: ")
    if line == "end":
        break
    total = total + float(line)`)}<p>Both forms are common. In the second one, the exit stands in the middle, so the reader must look for it.</p>`,
  ask:mc('Which end mark is a bad choice for a list of temperatures in °C?',['end','an empty line','-1','stop'],2,['It cannot be a temperature.','It cannot be a temperature.','Correct: it can be a real temperature. Then the list ends too early.','It cannot be a temperature.'])},
 {h:'An algorithm that is 2,300 years old',body:R`<p>A floor of 84 cm by 36 cm is to be covered with square tiles, as large as possible, without cutting any. The side of the tile must divide both 84 and 36. We are looking for the <b>greatest common divisor</b>. Euclid described a method around 300 BC. In today's words:</p><p>Divide the larger number by the smaller one. If the rest is 0, the smaller number is the answer. If not, go on with the smaller number and the rest.</p>`,fig:'run-euclid',after:R`<h4>Why is it right?</h4><p>Let $a = q b + r$. If a number $d$ divides $a$ and $b$, it also divides $a - q b$, that is $r$. And if it divides $b$ and $r$, it also divides $q b + r$, that is $a$. So the pair $(a, b)$ and the pair $(b, r)$ have <b>the same common divisors</b>, and therefore the same greatest one. This is the invariant of the loop: the pair changes, the greatest common divisor does not. At the end, the pair is $(d, 0)$, and the largest number that divides both is $d$.</p>
<h4>Why does it end?</h4><p>The rest is always smaller than the divisor. So <code>b</code> becomes smaller in every pass and never negative. It is the variant of the loop.</p>
<p>And it is fast. Two passes at least halve the number. For two numbers with a hundred digits it needs about two hundred passes on average. Trying all divisors would take longer than the age of the universe. Such numbers occur every time you open a safe web page.</p>`,
  ask:mc('Euclid\'s algorithm is started with a = 36 and b = 84. What happens?',['It gives a wrong result','The first pass exchanges the two numbers, and then it goes on as usual','It never ends','It stops with an error, because the larger number must come first'],1,['The result is 12 all the same.','Correct: 36 % 84 is 36, so the next pair is 84, 36.','The rest still becomes smaller.','There is no such condition.'])},
 {h:'Closer and closer',body:R`<p>Many quantities cannot be calculated in one step. One begins with a guess and improves it. For a square root the following rule works: if $x$ is a guess for $\sqrt{a}$, then</p>$$x_{\text{new}} = \frac{1}{2} (x + \frac{a}{x})$$<p>is a better one. The idea is simple. If $x$ is too large, $a / x$ is too small, and the truth lies between them. So take the middle. The rule was known in Babylon. It is a special case of a method that is named after Newton.</p>${P(R`a = 2
x = a
passes = 0
while abs(x * x - a) > 0.000001:
    x = (x + a / x) / 2
    passes = passes + 1
    print(passes, x)`,'1 1.5\n2 1.4166666666666665\n3 1.4142156862745097\n4 1.4142135623746899')}<p>The number of right digits about doubles with each pass. After four passes, eleven digits after the point are right.</p>
<h4>When is it enough?</h4><p>The condition must not be <code>x * x != a</code>. The square root of 2 has no end, and stored values are cut off, so the two sides may never be exactly equal. Say how accurate the result must be, and stop when it is. Here the square may differ from 2 by at most one millionth.</p>
<p>For safety, add an upper limit to loops of this kind: <code>while error &gt; 0.000001 and passes &lt; 100:</code>. If the method does not come closer for some input, the program does not hang, and you can print a message.</p>`,
  ask:mc('Why does the loop have the condition abs(x * x - a) > 0.000001 and not x * x != a ?',['Because abs() is faster','Because the two sides may never be exactly equal','Because != does not exist for floats','Because the result must have six characters'],1,['The speed is not the point.','Correct: with stored decimals an exact hit is a matter of luck.','It exists, but it is seldom useful.','The tolerance concerns the size of the error, not the output.'])}],
 we:[
 {t:'How long does the diesel last?',given:'<p>A clinic has a generator with 180 litres of diesel. On weekdays it uses 14 litres, on Saturday and Sunday 9. Today is Thursday. On which day is there not enough for the whole day?</p>',
  steps:[['What changes from day to day?','The amount in the tank and the day of the week.'],['How do we number the days?','Monday 0 to Sunday 6. Thursday is 3. After Sunday it goes back to 0: <code>(day + 1) % 7</code>.'],['When do we stop?','When the diesel is less than what this day needs. The need depends on the day, so it must be worked out again in each pass.'],['Write it.',P(R`litres = 180
day = 3              # Monday is 0
days_full = 0
while True:
    need = 9 if day >= 5 else 14
    if litres < need:
        break
    litres = litres - need
    days_full = days_full + 1
    day = (day + 1) % 7
print(days_full, "full days,", litres, "litres left")
print("Not enough on day", day, "of the week")`,'14 full days, 4 litres left\nNot enough on day 3 of the week')],['Does it end?','litres falls by at least 9 in each pass. So yes.'],['Check by hand.','A week needs 5 × 14 + 2 × 9 = 88 litres. Two weeks need 176. 4 are left, and it is Thursday again.']],
  result:'The exit stands in the middle, because the need must be known before the decision.'},
 {t:'Why does this loop not end?',given:R`<p>The program should count down from 10.</p>${L(R`n = 10
while n != 0:
    print(n)
    n = n - 3
print("Go")`)}`,
  steps:[['Follow the values.','10, 7, 4, 1, −2, −5, …'],['What went wrong?','n jumps over 0. n != 0 stays true for ever.'],['Is there a variant?','n falls, but it has no lower limit in this condition.'],['Repair.',P(R`n = 10
while n > 0:
    print(n, end=" ")
    n = n - 3
print("Go")`,'10 7 4 1 Go')],['The general lesson.','Use < or > wherever possible, not != . Then it does not matter whether the exact value is hit.']],
  result:'One character changed. n > 0 becomes false for every value at or below 0.'},
 {t:'Paying back a loan',given:'<p>A loan of K5,000 costs 3% interest a month. K400 is paid each month. How many months does it take, and how much is paid altogether?</p>',
  steps:[['Can it end at all?','The interest in the first month is 150. The payment is 400. So the debt falls by 250. Yes.'],['The last payment.','At the end the debt is less than 400. Then only the rest is paid.'],['Write it.',P(R`debt_k = 5000
paid_k = 0
months = 0
while debt_k > 0:
    debt_k = debt_k * 1.03
    payment = min(400, debt_k)
    debt_k = debt_k - payment
    paid_k = paid_k + payment
    months = months + 1
print(months, "months, paid K", round(paid_k, 2))`,'16 months, paid K 6360.78')],['Is debt_k > 0 safe with floats?','In the last pass payment equals debt_k, so the difference is exactly 0. It is safe here. With <code>while debt_k &gt; 0.005</code> one would be safe in every case.'],['What if the payment is only K150?','Then the debt stays at 5,000 for ever. Before the loop, test <code>if 400 &lt;= debt_k * 0.03</code>.']],
  result:'16 months and K1,360.78 of interest. The guard before the loop is a matter of courtesy to the user: a message is better than a program that hangs.'}],
 cases:[{t:'Case study: the message that was sent 4,000 times',body:R`<p class="note">Invented. Programs that repeat an action without a limit have caused such trouble in many companies.</p><p>A clinic reminds its patients of appointments by text message. Sometimes the network does not answer. So the programmer writes: "Try again until it has worked."</p>${L(R`sent = False
while not sent:
    answer = send(phone, text)
    if answer == "OK":
        sent = True`)}<p>It works for five months. Then the network company changes its answer from <code>OK</code> to <code>OK, 1 SMS</code>. The message goes out each time. But the comparison is false, so the program believes that it has failed and tries again. Without a pause and without a limit.</p>
<p>At seven in the morning Mrs Zulu gets a reminder. At ten past seven she has 212 of them. The program never reaches the second patient. At half past eight somebody switches off the server. 4,038 messages had been sent, at K0.35 each.</p>
<h4>Four questions for every loop that does something in the world</h4><ol><li><b>What ends it if the expected answer never comes?</b> A counter: <code>while not sent and attempts &lt; 3</code>.</li><li><b>What happens between two attempts?</b> A pause, longer each time. A network that is overloaded is not helped by more requests.</li><li><b>What happens after the last attempt?</b> The case goes on a list for a person, and the program continues with the next patient.</li><li><b>Is it harmful if the action is done twice?</b> Reading twice is harmless. Sending or paying twice is not.</li></ol><p>The loop was correct in the sense of Python. Its end depended on a text that somebody else could change.</p>`}],
 exp:{t:'Loops that end, and loops that do not',aim:'Observe how conditions control the number of passes, provoke an endless loop safely, and measure how fast a method comes close to its goal.',tools:['This page. Python runs in your browser. A program that does not end is stopped'],theory:'You use the loop variant of section 2 and the two algorithms of sections 5 and 6.',setup:'Each step is a program of its own. The page counts the lines that run and stops a program that goes on for too long.',own:{say:'Here is the savings group.',py:R`balance_k = 2000
months = 0
while balance_k < 10000:
    balance_k = balance_k * 1.01 + 350
    months = months + 1
print(months, "months:", round(balance_k, 2))`},
  steps:[
  {t:'The condition is false from the beginning.',guess:'What will be printed?',py:R`tank = 100
days = 0
while tank >= 150:
    tank = tank - 150
    days = days + 1
print(days, tank)`,want:'0 100. The block does not run at all.',see:lines('0 100')},
  {t:'A change with the wrong sign.',guess:'What will the page do?',notrace:1,py:R`n = 5
while n > 0:
    n = n + 1
print("end")`,want:'The page stops the program. n grows, and the condition never becomes false.',see:stops('Endless loop','')},
  {t:'Jumping over the goal.',guess:'Will this loop end?',notrace:1,py:R`n = 10
while n != 0:
    n = n - 3
print("end")`,want:'No. The values are 10, 7, 4, 1, −2 and so on. 0 is never hit.',see:stops('Endless loop','')},
  {t:'The same with >.',py:R`n = 10
passes = 0
while n > 0:
    n = n - 3
    passes = passes + 1
print(passes, n)`,want:'4 passes, and n is −2 at the end.',see:lines('4 -2')},
  {t:'Ten steps of 0.1.',guess:'Will x be exactly 1 after ten passes?',py:R`x = 0
passes = 0
while x < 1:
    x = x + 0.1
    passes = passes + 1
print(passes, x)`,want:'11 passes. After ten passes x is 0.9999999999999999, which is still below 1. Count with whole numbers instead.',see:lines('11 1.0999999999999999')},
  {t:'Euclid with two pairs.',py:R`for a, b in [(1071, 462), (987654321, 123456789)]:
    passes = 0
    while b != 0:
        a, b = b, a % b
        passes = passes + 1
    print(a, "after", passes, "passes")`,want:'21 after 3 passes, and 9 after 2 passes. Even large numbers need very few.',see:lines('21 after 3 passes\n9 after 2 passes')},
  {t:'The square root of 50, pass by pass.',py:R`a = 50
x = a
for i in range(8):
    x = (x + a / x) / 2
    print(i + 1, round(abs(x * x - a), 10))`,want:'The error falls slowly at first and then extremely quickly. In the last passes it is practically 0.',see:r=>{const X=r.out.trim().split('\n').map(x=>+x.split(' ')[1]);return{ok:!r.err&&X.length===8&&X[0]>500&&X[7]<1e-8&&X.every((x,i)=>!i||x<=X[i-1]),v:'errors '+X.slice(0,7).join(', ')}}},
  {t:'Halving until 1 is left.',guess:'How many passes for one million?',py:R`for start in [1000, 1000000, 1000000000]:
    n = start
    passes = 0
    while n > 1:
        n = n // 2
        passes = passes + 1
    print(start, passes)`,want:'9, 19 and 29. A thousand times as much needs only ten passes more.',see:lines('1000 9\n1000000 19\n1000000000 29')},
  {t:'Reading until the word end.',input:['120','35.5','end','99'],guess:'What will the total be? The last input is 99.',py:R`total = 0
line = input()
while line != "end":
    total = total + float(line)
    line = input()
print(total)`,want:'155.5. The 99 after the end mark is not read any more.',see:lines('155.5')}],
  ask:[mc('What is the loop variant in step 4?',['passes','n','the number 3','there is none'],1,['It grows.','Correct: it falls by 3 in each pass, and the loop ends as soon as it is 0 or below.','It never changes.','Then nobody could be sure that the loop ends.']),
   mc('Why did step 5 need eleven passes?',['The loop always runs once more at the end','The stored sum stayed a tiny bit below 1 after ten passes','while counts from 0','0.1 was rounded to 0.09'],1,['There is no such rule.','Correct: the error of 0.1 was added ten times.','while does not count.','The error is far smaller.']),
   num('In step 8, how many passes would you expect for 1,000,000,000,000 (a million millions)?',39,'Each factor of 1,000 needs about 10 passes more: 9, 19, 29, 39.','Look at how the three results differ.',{py:'n = 10 ** 12\nk = 0\nwhile n > 1:\n    n //= 2\n    k += 1\nprint(k)'}),
   mc('The page stopped steps 2 and 3. How would a server without such a limit behave?',['It would skip the loop after a while','It would go on working until somebody stops it','It would report a SyntaxError at the start of the program','It would print "end"'],1,['Python has no such rule.','Correct: therefore important loops get a counter or a time limit of their own.','The programs can be read without a problem.','That line is never reached.'])],
  talk:{q:'A tank loses 80 litres a day and gets 90 litres of rain water every second day. A program runs while tank >= 80. Argue with a loop variant whether it ends, and say what you would do about days on which the level rises.',min:35,model:'In two days the tank loses 160 litres and gains 90, so it falls by 70. The level itself is not a variant, because it can rise from one day to the next. But the level at the end of every second day falls by 70 each time and cannot fall below 0 for ever. So the loop ends. On a rainy day, the order matters: does the rain come before or after the water is used? That can decide whether the condition is still true. I would ask, write it down as a comment, and add a counter as a limit in case somebody enters more rain than use.'}},
 lab:{tool:'py',preset:R`a = 84
b = 36
while b != 0:
    print(a, b)
    a, b = b, a % b
print("Greatest common divisor:", a)`,steps:['Try 1071 and 462, and then two numbers of your own with six digits.','Change the target of the savings group to K20,000. Do the months double?','Write a loop that never ends, and stop it with the Stop button.','Calculate the square root of 1,000,000 with the method of section 6 and count the passes.']},
 exs:[{gen:GEN.passes},{gen:GEN.euclid},{gen:GEN.grow},{gen:GEN.ends},
  num('The Collatz rule: if n is even, halve it, otherwise take 3n + 1. How many steps does it take from 6 to 1?',8,'6, 3, 10, 5, 16, 8, 4, 2, 1. Those are 8 steps. Nobody has yet proved that this ends for every number.','Write the row down and count the arrows, not the numbers.',{py:'n = 6\nk = 0\nwhile n != 1:\n    n = n // 2 if n % 2 == 0 else 3 * n + 1\n    k += 1\nprint(k)'}),
  mc('A program should ask for a password at most three times. Which condition is right?',['while typed != secret or attempts < 3:','while typed != secret and attempts < 3:','while typed == secret and attempts < 3:','while attempts < 3:'],1,['With or, the loop goes on after the right password as well.','Correct: it goes on only if both are true, a wrong password and attempts left.','It goes on as long as the password is right.','It asks three times even after the right password.'])],exNeed:5,
 work:{t:'Until it is enough',kind:'py',brief:'<p>Tank, loan and savings group are invented. The hidden tests also use values for which the loop does not run at all, or for which it would never end without a guard.</p>',set:{pass:70,tasks:[
  {q:R`<p>A tank is used and refilled every day: first <code>use_l</code> litres are taken out, then <code>fill_l</code> litres are pumped in. Count the days on which there was enough water at the beginning of the day. If the pump gives at least as much as is used and there is enough at the beginning, print <code>The water never runs out</code>.</p><pre class="code">Days: 8</pre>`,start:R`tank_l = 900
use_l = 150
fill_l = 50
`,sol:R`tank_l = 900
use_l = 150
fill_l = 50

if fill_l >= use_l and tank_l >= use_l:
    print("The water never runs out")
else:
    days = 0
    while tank_l >= use_l:
        tank_l = tank_l - use_l + fill_l
        days = days + 1
    print("Days:", days)`,tests:[{say:'tank_l = 900, use_l = 150, fill_l = 50'},{say:'tank_l = 1000, use_l = 150, fill_l = 0',set:{tank_l:'1000',fill_l:'0'}},{say:'tank_l = 500, use_l = 100, fill_l = 100',set:{tank_l:'500',use_l:'100',fill_l:'100'}},{hide:1,set:{tank_l:'100'}},{hide:1,set:{tank_l:'150',fill_l:'149'}},{hide:1,set:{tank_l:'50',use_l:'100',fill_l:'200'}}],must:[['while','Use a while loop.']],hints:['Each pass is one day. What changes on this day?','Before the loop, test whether the level can fall at all.','if fill_l >= use_l and tank_l >= use_l: comes first, the loop stands in the else.'],edge:'What if there is too little water on the very first day?'},
  {q:R`<p>A savings group begins with <code>balance_k</code>. Each month there is first the interest on the old balance, <code>rate_percent</code> percent, and then the payment is added. After how many months is the target reached or passed? Print the number and the balance.</p><pre class="code">20 months: K 10147.03</pre>`,start:R`balance_k = 2000
rate_percent = 1
payment_k = 350
target_k = 10000
`,sol:R`balance_k = 2000
rate_percent = 1
payment_k = 350
target_k = 10000

months = 0
while balance_k < target_k:
    balance_k = balance_k * (1 + rate_percent / 100) + payment_k
    months = months + 1
print(f"{months} months: K {balance_k:.2f}")`,tests:[{say:'with the given values'},{say:'rate_percent = 0, payment_k = 500, target_k = 4000',set:{rate_percent:'0',payment_k:'500',target_k:'4000'}},{hide:1,set:{balance_k:'12000'}},{hide:1,set:{balance_k:'0',rate_percent:'2.5',payment_k:'100',target_k:'1000'}},{hide:1,set:{payment_k:'0',target_k:'2100'}}],must:[['while','Use a while loop.']],hints:['The loop goes on as long as the balance is below the target.','Interest first, then the payment.','balance_k * (1 + rate_percent / 100) + payment_k'],edge:'If the target is reached at the beginning, the answer is 0 months. And exactly on the target counts as reached.'},
  {q:R`<p>Read amounts with <code>input</code> until an empty line comes. Print how many there were, the total and the largest, the last two with two digits. If there was none, print <code>No sales</code>.</p><pre class="code">Sales: 3
Total: K 480.50
Largest: K 250.00</pre>`,sol:R`count = 0
total_k = 0
largest_k = 0
line = input("Amount: ")
while line != "":
    amount_k = float(line)
    count = count + 1
    total_k = total_k + amount_k
    if count == 1 or amount_k > largest_k:
        largest_k = amount_k
    line = input("Amount: ")
if count == 0:
    print("No sales")
else:
    print("Sales:", count)
    print(f"Total: K {total_k:.2f}")
    print(f"Largest: K {largest_k:.2f}")`,tests:[{say:'120, 250, 110.5, then an empty line',input:['120','250','110.5','']},{say:'an empty line at once',input:['']},{hide:1,input:['0','0','']},{hide:1,input:['99.99','','500']},{hide:1,input:['-20','-5','']}],must:[['while','Use a while loop, because nobody knows how many lines will come.']],hints:['Read the first line before the loop, and the next one at the end of the block.','while line != "":','The largest value: compare from the second amount on, or treat the first one specially.'],edge:'Returns can be negative amounts. Then the largest one is not 0.'},
  {q:R`<p>A wall of <code>width_cm</code> by <code>height_cm</code> is to be covered with square tiles, as large as possible, without cutting. Print the side of the tile and the number of tiles. Use Euclid's algorithm, without <code>math.gcd</code>.</p><pre class="code">Tile: 12 cm
Tiles: 21</pre>`,start:R`width_cm = 84
height_cm = 36
`,sol:R`width_cm = 84
height_cm = 36

larger = width_cm
smaller = height_cm
while smaller != 0:
    rest = larger % smaller
    larger = smaller
    smaller = rest
side_cm = larger
print("Tile:", side_cm, "cm")
print("Tiles:", (width_cm // side_cm) * (height_cm // side_cm))`,tests:[{say:'84 by 36'},{say:'250 by 100',set:{width_cm:'250',height_cm:'100'}},{hide:1,set:{width_cm:'36',height_cm:'84'}},{hide:1,set:{width_cm:'300',height_cm:'300'}},{hide:1,set:{width_cm:'1071',height_cm:'462'}},{hide:1,set:{width_cm:'97',height_cm:'64'}}],must:[['while','Use a while loop.']],no:[['call:gcd','Write the algorithm yourself, without gcd().']],hints:['The pair a, b becomes b, a % b until b is 0.','Copy the two sides into other names first. You need the original values for the number of tiles.','Number of tiles: how many fit in the width, times how many fit in the height.'],edge:'Did you change width_cm and height_cm in the loop? Then the number of tiles is wrong. And the height can be larger than the width.'},
  {q:R`<p>A loan is paid back in equal monthly payments. Each month there is first the interest, <code>rate_percent</code> percent of the debt, then the payment. In the last month only the rest is paid. Print the number of months and the sum of all payments. If the payment is not larger than the first interest, print <code>This loan can never be paid back</code>.</p><pre class="code">Months: 16
Paid: K 6360.78</pre>`,start:R`debt_k = 5000
rate_percent = 3
payment_k = 400
`,sol:R`debt_k = 5000
rate_percent = 3
payment_k = 400

if payment_k <= debt_k * rate_percent / 100:
    print("This loan can never be paid back")
else:
    months = 0
    paid_k = 0
    while debt_k > 0:
        debt_k = debt_k * (1 + rate_percent / 100)
        part_k = min(payment_k, debt_k)
        debt_k = debt_k - part_k
        paid_k = paid_k + part_k
        months = months + 1
    print("Months:", months)
    print(f"Paid: K {paid_k:.2f}")`,tests:[{say:'with the given values'},{say:'payment_k = 150',set:{payment_k:'150'}},{say:'rate_percent = 0, payment_k = 1000',set:{rate_percent:'0',payment_k:'1000'}},{hide:1,set:{payment_k:'9000'}},{hide:1,set:{rate_percent:'0',payment_k:'999'}},{hide:1,set:{debt_k:'10000',rate_percent:'10',payment_k:'1001'}}],must:[['while','Use a while loop.']],hints:['Before the loop: is the payment larger than debt_k * rate_percent / 100?','The last payment is the smaller of the two: the usual payment or the whole debt. min(a, b) gives the smaller one.','Order in the block: interest, part, debt, sum, month.'],edge:'In the last month only the rest is paid. And a payment that just covers the interest changes nothing.'}]}},
 mist:[['Nothing in the block changes the condition','The program never ends','Name the variant: which number falls?'],['The condition uses != with a step larger than 1','The goal is jumped over','< or >'],['The end mark is a possible value','The input ends too early','A word or an empty line'],['The counter is raised before the test','The result is one too large','Try it with a case of 0 and a case of 1'],['A loop that repeats an action has no limit','Thousands of messages, or a blocked server','A counter for the attempts and a pause']],
 fix:[['The program does not react','An endless loop','Press Stop. Then print the values of the condition in each pass'],['EOFError: no more input','The end mark is missing in the box for input, or it is spelled differently','Add it as the last line'],['One pass too many or too few','< and <= are mixed up, or the order in the block','Work through the first and the last pass by hand'],['The loop does not run at all','The condition is false at the beginning, often because it says when to stop','while asks: when does it go on?']],
 kc:check([GEN.passes,GEN.euclid,GEN.grow],POOL),
 sum:['while repeats a block as long as the condition is true. It is tested before each pass.','After the loop the condition is false. Use that.','A loop ends if a whole number falls in each pass and has a lower limit.','Ask again until an input is valid, or read until an end mark that cannot be a real value.','Euclid\'s algorithm replaces a, b by b, a % b. The greatest common divisor stays the same.','When a result is approached, stop at a tolerance and limit the number of passes.'],
 read:[['Python Software Foundation: First Steps Towards Programming, The Python Tutorial, chapter 3 (documentation)','https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming'],['Python Software Foundation: The while statement, The Python Language Reference, chapter 8 (documentation)','https://docs.python.org/3/reference/compound_stmts.html#the-while-statement'],['Euclid: Elements, Book VII, Propositions 1 and 2, edited by D. E. Joyce (1996)','https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html'],['A. M. Turing: On Computable Numbers, with an Application to the Entscheidungsproblem. Proceedings of the London Mathematical Society 42 (1936)','https://doi.org/10.1112/plms/s2-42.1.230'],['E. W. Dijkstra: Notes on Structured Programming, EWD249 (1970)','https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD249/EWD249.html'],['D. E. Knuth: The Art of Computer Programming, volume 1, section 1.1, Algorithms. Addison-Wesley (1997)','https://www-cs-faculty.stanford.edu/~knuth/taocp.html']],
 quiz:[
 {q:'x = 20. A loop runs while x > 5 and takes 6 away in each pass. What is x afterwards?',o:['2','5','-1','8'],a:0,why:['Correct: 20, 14, 8, 2. With 2 the condition is false.','5 is never hit.','The loop has already ended at 2.','8 > 5 is still true.']},
 {q:'Which statement about while is right?',o:['The block always runs at least once','The condition is tested before every pass','The condition is tested after each line of the block, not only at the start of a pass','It must contain a counter'],a:1,why:['If the condition is false at the beginning, it does not run.','Correct: and only there.','A change in the middle has its effect at the next test.','Any change of the condition is enough.']},
 {q:'What is the greatest common divisor of 48 and 18?',o:['2','3','6','9'],a:2,why:['It divides both, but there is a larger one.','It divides both, but there is a larger one.','Correct: 48 % 18 = 12, 18 % 12 = 6, 12 % 6 = 0.','9 does not divide 48.']},
 {q:'A program sends a payment and repeats it until the answer is OK. What is the greatest danger?',o:['The loop variable has no name','The payment may be made several times','The program needs a little more memory in each pass','The answer may contain capital letters'],a:1,why:['It need not have one.','Correct: if the answer is lost, the payment may have worked. Then it is made again.','That is of no importance here.','That can cause it, but the harm is the repeated payment.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY7};
