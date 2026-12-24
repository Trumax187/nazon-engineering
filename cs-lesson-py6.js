// NAZON CS Lab: course content - Python, lesson 6 (for loops). The farm, its fields and the rainfall are invented.
const PY6=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const GEN={
 range(rnd){const a=rnd(8),s=1+rnd(5),b=a+1+rnd(24),v=[];for(let i=a;i<b;i+=s)v.push(i);return num(`How many times does the loop for i in range(${a}, ${b}, ${s}) run?`,v.length,`i takes the values ${v.length>7?v.slice(0,3).join(', ')+', …, '+v[v.length-1]:v.join(', ')}. The stop value ${b} is not reached. That makes ${v.length}.`,'Write the first values down. The stop value is never included.',{py:`print(len(range(${a}, ${b}, ${s})))`})},
 acc(rnd){const A=Array.from({length:5},()=>1+rnd(12)),k=rnd(4),t=3+rnd(6),[c,v,y]=[[`total = 0\nfor x in ${JSON.stringify(A).replace(/,/g,', ')}:\n    if x > ${t}:\n        total = total + x\nprint(total)`,A.filter(x=>x>t).reduce((a,b)=>a+b,0),`Only values above ${t} are added: ${A.filter(x=>x>t).join(' + ')||'none'}.`],[`count = 0\nfor x in ${JSON.stringify(A).replace(/,/g,', ')}:\n    if x % 2 == 0:\n        count = count + 1\nprint(count)`,A.filter(x=>x%2===0).length,`The even values are counted: ${A.filter(x=>x%2===0).join(', ')||'none'}.`],[`best = 0\nfor x in ${JSON.stringify(A).replace(/,/g,', ')}:\n    if x > best:\n        best = x\nprint(best)`,Math.max(...A),'best is replaced whenever a larger value comes. At the end it holds the largest.'],[`total = 10\nfor x in ${JSON.stringify(A).replace(/,/g,', ')}:\n    total = total - x\nprint(total)`,10-A.reduce((a,b)=>a+b,0),`10 − (${A.join(' + ')}).`]][k];return num('What does this program print?',v,`${y} The result is ${v}.`,'Make a table with one line for each pass.',{fig:L(c),py:c})},
 nested(rnd){const a=2+rnd(5),b=2+rnd(6),k=rnd(3),[c,v,y]=[[`for row in range(${a}):\n    for seat in range(${b}):\n        print("x")`,a*b,`The inner loop runs ${b} times for each of the ${a} rows: ${a} × ${b}.`],[`for i in range(${a}):\n    print("x")\n    for j in range(${b}):\n        print("x")`,a*(b+1),`In each of the ${a} passes there is 1 line and then ${b} more.`],[`for i in range(${a+1}):\n    for j in range(i):\n        print("x")`,a*(a+1)/2,`The inner loop runs 0, 1, 2, …, ${a} times. The sum is ${a} × ${a+1} ÷ 2.`]][k];return num('How many lines does this program print?',v,`${y} That is ${v}.`,'How often does the inner loop run in each pass of the outer one?',{fig:L(c),lines:c})},
 sum(rnd){const n=10+rnd(190);return num(`What is 1 + 2 + 3 + … + ${n} ?`,n*(n+1)/2,`n(n + 1) ÷ 2 = ${n} × ${n+1} ÷ 2 = ${n*(n+1)/2}.`,'Pair the first with the last number, the second with the second last, and so on.',{py:`print(sum(range(1, ${n+1})))`})}};
const POOL=[
 mc('Which values does i take in for i in range(5)?',['1, 2, 3, 4, 5','0, 1, 2, 3, 4','0, 1, 2, 3, 4, 5','5'],1,['It begins at 0.','Correct: five values, from 0 to 4.','The stop value is not included.','range(5) is a row of numbers, not one number.'],{py:'print(*range(5), sep=", ")'}),
 mc('Where must total = 0 stand, if a sum over all fields is wanted?',['Inside the loop, as its first line','Before the loop','After the loop','Inside the loop, as its last line, so that it is ready for the next pass'],1,['Then the sum is set back to 0 in every pass.','Correct: it is set once, and then it grows.','Then the result is deleted.','Then the last value is lost as well.']),
 mc('Temperatures are -3, -7 and -5. A program begins with highest = 0 and looks for the largest. What does it print?',['-3','0','-7','An error'],1,['For that, highest must begin with the first value.','Correct: no value is larger than 0, so the invented 0 stays. Begin with the first value of the list.','That is the smallest.','Python has no reason to complain.'],{py:'highest = 0\nfor t in [-3, -7, -5]:\n    if t > highest:\n        highest = t\nprint(highest)'}),
 mc('A fence is 50 m long and has a post every 5 m, also at both ends. How many posts are there?',['10','11','9','50'],1,['There are 10 gaps, but one post more than gaps.','Correct: 50 ÷ 5 + 1. This is why "off by one" is also called the fencepost error.','That would be without the posts at the ends.','Not every metre has one.']),
 mc('What does break do inside a loop?',['It ends the loop at once','It ends the program','It jumps to the next pass','It stops the program for a moment, until a key is pressed'],0,['Correct: the program goes on after the loop.','The lines after the loop still run.','That is continue.','There is no such command here.']),
 mc('An outer loop runs 200 times, the inner one 300 times. How often does the innermost line run?',['500','60,000','300','90,000'],1,['The numbers must be multiplied.','Correct: 200 × 300.','That is only one pass of the outer loop.','That is 300 × 300.']),
 mc('What is the value of i after for i in range(3): has ended?',['0','2','3','i no longer exists'],1,['That was the first value.','Correct: the name keeps the last value.','The stop value is never given to i.','In Python the name stays.'],{py:'for i in range(3):\n    pass\nprint(i)'}),
 mc('for x in []: What happens?',['An error, because there is nothing to repeat','The block does not run at all','The block runs once with x = 0','The program waits for a value'],1,['An empty list is allowed.','Correct: no items, no passes. A division by their number afterwards would fail.','No value is invented.','for never waits.']),
 mc('Which loop is the best when you need the position and the item?',['for i in range(len(items)): with items[i] in every line','for i, item in enumerate(items):','for item in items: i = i','while item in items:'],1,['It works, but there is a shorter way.','Correct: enumerate gives both in each pass.','i gets no value here.','That never ends, or never begins.'])];
return{id:'py6',std:2,lang:'py',t:'For loops',level:'Beginner',mins:105,time:[['Reading and figures',40],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',30]],checked:'24 December 2026',mh:'Mistakes with loops',fh:'Trouble with loops',
 obj:['Repeat work for every item of a list and for a range of numbers','Say how often a loop runs, without running it','Add up, count and find the largest value with a loop','Combine loops with conditions','Predict what nested loops do and how much work they cause','Give a reason why a loop is right, and test it with an empty list and with one item'],
 proof:[['th:0'],['th:1','ex:0'],['th:2','ex:1'],['th:3'],['th:4','ex:2'],['th:5']],
 pre:[['py5','Conditions and indentation']],
 intro:R`<p>A farmer near Mkushi has written down the harvest of 24 fields. She wants the total, the average, the best field, and the number of fields that did worse than last year. With what you know so far, she would need 24 variables and 24 additions. With 25 fields, the program would have to be written again.</p><p>A loop says something once and applies it to every item. It is the step that turns a calculator into a computer: a program of six lines can deal with six values or six million. At the same time a new question appears. How can you be sure that a line that runs a million times is right each time?</p>`,
 terms:[['Loop','Lines that are repeated.'],['Pass','One run through the block of a loop. Also called iteration.'],['Loop variable','The name that gets the next item in each pass.'],['range','A row of whole numbers with start, stop and step.'],['Accumulator','A name in which a result grows from pass to pass, such as total.'],['Nested loop','A loop inside a loop.'],['Off-by-one error','A loop runs once too often or once too few.'],['Loop invariant','A statement that is true before the loop and after every pass.'],['List','Several values in square brackets, in a fixed order.']],
 parts:[
 {h:'The same work for every item',body:R`<p>A <b>list</b> holds several values in square brackets. You learn everything about it in lesson 8. Here it is enough that a loop can go through it.</p>${P(R`bags = [120, 95, 143]
for harvest in bags:
    print(harvest, "bags =", harvest * 50, "kg")
print("Done")`,'120 bags = 6000 kg\n95 bags = 4750 kg\n143 bags = 7150 kg\nDone')}<p>Read the second line as "for each harvest in bags". In every pass, the name <code>harvest</code> gets the next item. The block is indented, as with <code>if</code>. The last line stands outside and runs once.</p>
<p>The choice of names helps the reader. A list of many things gets a plural, a single one a singular: <code>for field in fields</code>, <code>for name in names</code>.</p>
<p>A loop can go through a text as well. Then the items are the characters:</p>${P(R`digits = 0
for sign in "Plot 14, block 7":
    if sign.isdigit():
        digits = digits + 1
print(digits)`,'3')}`,
  ask:mc('Which line of this program runs three times?',['The first','The second','The third','None of them'],1,['It creates the list once.','Correct: it belongs to the block, and there are three items.','It is not indented, so it runs once after the loop.','Look at the indentation.'],{fig:L(R`names = ["Mary", "John", "Ruth"]; print("Start")
for name in names: print("Hello", name)
print("End")`),keep:1})},
 {h:'Rows of numbers with range',body:R`<p><code>range(start, stop, step)</code> gives whole numbers. As with slices, the stop is <b>not</b> included.</p><table class="t"><tr><th>Call</th><th>Values</th><th>Number</th></tr><tr><td><code>range(4)</code></td><td>0, 1, 2, 3</td><td>4</td></tr><tr><td><code>range(1, 5)</code></td><td>1, 2, 3, 4</td><td>4</td></tr><tr><td><code>range(10, 51, 10)</code></td><td>10, 20, 30, 40, 50</td><td>5</td></tr><tr><td><code>range(5, 0, -1)</code></td><td>5, 4, 3, 2, 1</td><td>5</td></tr></table>${P(R`for metres in range(20, 101, 40):
    drop_v = 2 * 0.0225 * metres * 16 / 4
    print(f"{metres:>4} m {drop_v:6.2f} V")`,'  20 m   3.60 V\n  60 m  10.80 V\n 100 m  18.00 V')}
<h4>How often does it run?</h4><p>For a start $a$, a stop $b$ and a positive step $s$ the number of passes is</p>$$n = \lceil \frac{b - a}{s} \rceil$$<p>if $b$ is larger than $a$, and otherwise 0. For <code>range(20, 101, 40)</code> it is 81 ÷ 40, rounded up: 3.</p>
<h4>Posts and gaps</h4><p>A fence of 50 m with a post every 5 m has 10 gaps, but 11 posts. The same slip happens in programs all the time and has a name: <b>off by one</b>. If 100 m should be in the table, the stop must lie above it. That is why there is 101 and not 100. After writing a <code>range</code>, always check the first and the last value.</p>`,
  ask:num('What is the last value of i in for i in range(3, 20, 4)?',19,'3, 7, 11, 15, 19. The next one, 23, would lie beyond the stop.','Go on in steps of 4 as long as the value is below 20.',{py:'print(list(range(3, 20, 4))[-1])'})},
 {h:'A result that grows',body:R`<p>The most important pattern has three parts: a <b>start value</b> before the loop, a <b>change</b> in every pass, and the <b>use</b> after the loop. Follow two of them at the same time.</p>`,fig:'run-total',after:R`<p>The same pattern solves many questions. Only the start value and the change are different.</p><table class="t"><tr><th>Question</th><th>Start</th><th>In each pass</th></tr><tr><td>Sum</td><td><code>total = 0</code></td><td><code>total = total + x</code></td></tr><tr><td>Number</td><td><code>count = 0</code></td><td><code>count = count + 1</code></td></tr><tr><td>Largest</td><td><code>best = values[0]</code></td><td><code>if x &gt; best: best = x</code></td></tr><tr><td>Product</td><td><code>product = 1</code></td><td><code>product = product * x</code></td></tr></table>
<p>The start value is not a matter of taste. A sum begins with 0, because 0 changes nothing in an addition. A product begins with 1 for the same reason. And the largest value must begin with a <b>real</b> value from the list. If you begin with 0 and all temperatures are below zero, the program answers 0, a value that was never measured.</p>
<p>In mathematics the sum over $n$ values is written like this:</p>$$S = \sum_{i=1}^{n} x_i$$<p>The loop is the same statement as an instruction. The average is $S / n$. But if the list is empty, $n$ is 0, and the division stops the program. Decide what should be printed then.</p>
<p>For the common cases Python has ready functions: <code>sum(bags)</code>, <code>max(bags)</code>, <code>min(bags)</code> and <code>len(bags)</code>. Use them in practice. But write each of them once yourself, because the next question, such as "the longest dry period", has no ready function.</p>`,
  ask:mc('A program should calculate the product of all numbers and begins with product = 0. What does it print for 2, 3, 4?',['24','0','9','An error'],1,['For that, product must begin with 1.','Correct: 0 times anything stays 0.','That is the sum.','Multiplying by 0 is allowed.'],{py:'product = 0\nfor x in [2, 3, 4]:\n    product = product * x\nprint(product)'})},
 {h:'Loops with conditions',body:R`<p>An <code>if</code> inside a loop decides for each item separately.</p>${P(R`rain_mm = [0, 12, 0, 0, 31, 4, 0]
wet_days = 0
total_mm = 0
for mm in rain_mm:
    if mm > 0:
        wet_days = wet_days + 1
        total_mm = total_mm + mm
print(wet_days, "wet days,", total_mm, "mm")`,'3 wet days, 47 mm')}
<h4>Is there one? Are they all?</h4><p>To answer "is any day above 30 mm?", one hit is enough. To answer "did all fields give more than 80 bags?", a single failure decides. Begin with the answer that holds if nothing is found, and change it when something turns up:</p>${P(R`fields = [120, 95, 143, 88]
all_good = True
for bags in fields:
    if bags < 90:
        all_good = False
print(all_good)`,'False')}<p>A frequent mistake is an <code>else: all_good = True</code> inside the loop. Then the last field alone decides, and everything before it is forgotten.</p>
<h4>Leave early</h4><p><code>break</code> ends the loop at once. <code>continue</code> skips the rest of this pass and goes on with the next item. Use them when they make the program clearer, for example to stop a search after the first hit. The functions <code>any()</code> and <code>all()</code> do the same work in one line.</p>`,
  ask:mc('Why is the else dangerous in this loop?',['else is not allowed inside a loop','The last item alone decides about the result','The loop never ends','found gets no value for an empty list'],1,['It is allowed.','Correct: a hit at the beginning is overwritten by the next item without a hit.','A for loop always ends.','found was set to False before the loop.'],{fig:L(R`found = False
for name in names:
    if name == "Mary":
        found = True
    else:
        found = False`)})},
 {h:'Loops inside loops',body:R`<p>A table has rows and columns. One loop goes through the rows, and for each row a second one goes through the columns.</p>${P(R`for row in range(1, 4):
    for column in range(1, 6):
        print(f"{row * column:>4}", end="")
    print()`,'   1   2   3   4   5\n   2   4   6   8  10\n   3   6   9  12  15')}<p>The inner loop runs completely before the outer one goes on. The empty <code>print()</code> ends the line. It belongs to the outer loop, so it is indented by four spaces and not by eight.</p>
<h4>How much work is it?</h4><p>With $n$ rows and $m$ columns, the innermost line runs $n \cdot m$ times. That grows quickly. To compare every one of 100 members with every other one, 10,000 comparisons are needed. With 10,000 members it is 100 million.</p>
<p>If each pair counts only once, the inner loop can begin after the outer one. The number of pairs is</p>$$1 + 2 + \ldots + (n - 1) = \frac{n (n - 1)}{2}$$<p>You can see why this formula is right. Write the row once forwards and once backwards below it. Every column then adds up to $n$, and there are $n - 1$ columns. That is twice the sum we want. For 100 members it gives 4,950 pairs. That is half the work, but it still grows with the square of $n$. In lesson 8 you will meet methods that need far less.</p>`,
  ask:num('A program compares each of 12 dates with every later one, so that each pair is looked at once. How many comparisons are made?',66,'12 × 11 ÷ 2 = 66.','Use the formula for the number of pairs.',{py:'n = 0\nfor i in range(12):\n    for j in range(i + 1, 12):\n        n += 1\nprint(n)'})},
 {h:'Why is this loop right?',body:R`<p>You cannot look at a million passes. But you can find a statement that is true after <b>every</b> pass. It is called a <b>loop invariant</b>. Robert Floyd and Tony Hoare introduced this way of thinking at the end of the 1960s.</p>
<p>For the sum it says: "After k passes, <code>total</code> is the sum of the first k values." Check three things.</p><ol><li><b>Beginning.</b> Before the loop, k is 0. The sum of no values is 0, and <code>total</code> is 0. True.</li><li><b>One step.</b> If <code>total</code> is the sum of the first k values and the next value is added, it is the sum of the first k + 1 values. True.</li><li><b>End.</b> After the loop, k is the number of all values. So <code>total</code> is the sum of all values. That is what we wanted.</li></ol>
<p>These are the same steps as in a proof by induction. You need not write them down for each loop. But if you cannot say in a sentence what your variable means after each pass, the loop is probably not clear to you yet.</p>
<h4>Four tests for every loop</h4><ul><li><b>Nothing:</b> an empty list.</li><li><b>One:</b> a list with a single item.</li><li><b>The interesting item at the beginning,</b> and</li><li><b>at the end.</b></li></ul><p>Most mistakes in loops show up in one of these four. An average of nothing divides by zero. A search for the largest value that begins with the second item overlooks the first one.</p>`,
  ask:mc('Which sentence is an invariant for the search of the largest value?',['After each pass, best is the largest of all values','After each pass, best is the largest of the values seen so far','best is always larger than the next value','best grows by 1 in each pass'],1,['That holds only after the last pass.','Correct: and after the last pass, all values have been seen.','The next value can be larger. Then best changes.','It can jump by any amount, or stay.'])}],
 we:[
 {t:'Total, average and best field',given:'<p>The harvests are 120, 95, 143 and 88 bags. Print the total, the average and the number of the best field. Fields are counted from 1.</p>',
  steps:[['What has to be remembered during the loop?','The sum, the largest value so far, and the number of its field.'],['How do we get the number?','<code>enumerate(bags, start=1)</code> gives the pairs 1, 120, then 2, 95, and so on.'],['Write it.',P(R`bags = [120, 95, 143, 88]
total = 0
best = bags[0]
best_field = 1
for field, harvest in enumerate(bags, start=1):
    total = total + harvest
    if harvest > best:
        best = harvest
        best_field = field
print("Total:", total)
print("Average:", total / len(bags))
print("Best: field", best_field, "with", best)`,'Total: 446\nAverage: 111.5\nBest: field 3 with 143')],['Two fields with the same harvest?','With > the first one stays, with >= the last one wins. Both are possible. Say which one you want.'],['An empty list?','bags[0] already fails with an IndexError. Test <code>if len(bags) == 0:</code> first.']],
  result:'One loop answers three questions. Two names must change together: the value and its number.'},
 {t:'The longest dry period',given:'<p>For each day the rain in mm is known. What is the largest number of days in a row without rain?</p>',
  steps:[['Do it by hand.','0 12 0 0 0 4 0 0: the dry periods have 1, 3 and 2 days. The answer is 3.'],['What do you remember while you go along?','The length of the present dry period, and the longest one so far.'],['What happens on a dry day?','The present period grows by 1. If it is now longer than the longest one, that one is replaced.'],['What happens on a wet day?','The present period ends: back to 0.'],['Write it.',P(R`rain_mm = [0, 12, 0, 0, 0, 4, 0, 0]
dry_now = 0
longest = 0
for mm in rain_mm:
    if mm == 0:
        dry_now = dry_now + 1
        if dry_now > longest:
            longest = dry_now
    else:
        dry_now = 0
print("Longest dry period:", longest, "days")`,'Longest dry period: 3 days')],['Test the ends.','A period that lasts until the last day must count as well. It does, because the comparison is made on every dry day, not only when the rain comes.']],
  result:'The comparison stands inside the dry branch. If it stood in the else, a period at the end would be forgotten.'},
 {t:'A planting plan',given:'<p>Print a plan with 3 rows of 8 plants. In every second row the plants are shifted by half a step. Use o for a plant.</p>',
  steps:[['What is the same in every row?','8 plants with a space between them.'],['What changes?','Rows with an odd number get one space at the front.'],['Which numbers do the rows have?','0, 1, 2. row % 2 is 0, 1, 0.'],['Write it.',P(R`for row in range(3):
    if row % 2 == 1:
        print(" ", end="")
    for plant in range(8):
        print("o", end=" ")
    print()`,'o o o o o o o o \n o o o o o o o o \no o o o o o o o ',{nogo:1})],['Is there a shorter way?','<code>print(" " * (row % 2) + "o " * 8)</code> does the same without an inner loop.']],
  result:'Loop inside a loop, with a condition between them. The short form is easier to read here.'}],
 cases:[{t:'Case study: the last field was always missing',body:R`<p class="note">Invented. The mistake is one of the most common ones in programming.</p><p>An advisory service calculates the average yield for 60 farms. The program goes through the fields like this:</p>${P(R`bags = [120, 95, 143, 88, 310]
total = 0
for i in range(len(bags) - 1):
    total = total + bags[i]
print("Average:", total / len(bags))`,'Average: 89.2')}<p>The programmer had read that the last index is <code>len(bags) - 1</code>. That is true. But <code>range</code> already leaves out its stop value. With the −1, the last field is lost. The sum is too small, and because the division is still made by the full number, the average is too low.</p>
<p>For four years nobody noticed. The averages looked sensible: a little low, but the years had been dry. Farmers with many fields were hardly affected. Farmers with two fields lost half of their harvest in the statistics, and one of them did not get a loan for seed.</p>
<p>It came to light when a farm with a single field reported an average of 0.</p>
<h4>What follows from it</h4><ul><li>Go through the items and not through their numbers: <code>for harvest in bags</code>. Then there is no stop that can be wrong.</li><li>Test with <b>one</b> item. This test would have shown the mistake on the first day.</li><li>Compare the result with another way of calculating, here <code>sum(bags) / len(bags)</code>, which gives 151.2.</li><li>"Looks sensible" is not a test.</li></ul>`}],
 exp:{t:'Counting the passes',aim:'Measure how often loops run, see how an accumulator grows, and find mistakes at the beginning and the end of a loop.',tools:['This page. Python runs in your browser, about 6 MB the first time'],theory:'You use the formula for the number of passes and the pattern of start value, change and use.',setup:'Each step is a program of its own. "Step through" is especially useful in this lesson.',own:{say:'Here are the harvests of the farm.',py:R`bags = [120, 95, 143, 88]
total = 0
for harvest in bags:
    total = total + harvest
print("Total:", total)
print("Average:", total / len(bags))`},
  steps:[
  {t:'First and last value of a range.',guess:'Which numbers will be printed?',py:R`for i in range(2, 11, 3):
    print(i, end=" ")`,want:'2 5 8. The next one would be 11, and that is the stop.',see:lines('2 5 8')},
  {t:'Counting down.',guess:'Will 0 be printed?',py:R`for i in range(3, 0, -1):
    print(i, end=" ")
print("go")`,want:'3 2 1 go. The stop 0 is not included, also when counting down.',see:lines('3 2 1 go')},
  {t:'The start value in the wrong place.',guess:'What will be printed?',py:R`for bags in [10, 20, 30]:
    total = 0
    total = total + bags
print(total)`,want:'30. In every pass total goes back to 0, so only the last value is left.',see:lines('30')},
  {t:'The largest of negative numbers.',guess:'Will the answer be right?',py:R`largest = 0
for t in [-8, -3, -11]:
    if t > largest:
        largest = t
print(largest)`,want:'0, and that is wrong. The start value was invented. It should be the first value of the list.',see:lines('0')},
  {t:'A print inside and one outside the loop.',guess:'How many lines will appear?',py:R`total = 0
for bags in [5, 7, 9]:
    total = total + bags
    print("so far", total)
print("end", total)`,want:'Four lines: three inside the loop, one after it.',see:lines('so far 5\nso far 12\nso far 21\nend 21')},
  {t:'How often does the innermost line run?',guess:'Which number will be printed?',py:R`count = 0
for row in range(4):
    for place in range(6):
        count = count + 1
print(count)`,want:'24. For each of the 4 rows the inner loop runs 6 times.',see:lines('24')},
  {t:'Every pair once.',py:R`for n in [10, 20, 40, 80]:
    pairs = 0
    for i in range(n):
        for j in range(i + 1, n):
            pairs = pairs + 1
    print(n, pairs, n * (n - 1) // 2)`,want:'45, 190, 780, 3160. Twice as many people make about four times as many pairs, and the formula agrees.',see:lines('10 45 45\n20 190 190\n40 780 780\n80 3160 3160',r=>r.out.trim().split('\n').map(x=>x.split(' ').slice(0,2).join(': ')).join(', '))},
  {t:'The average of an empty list.',guess:'What will happen?',py:R`bags = []
total = 0
for harvest in bags:
    total = total + harvest
print("Total:", total)
print("Average:", total / len(bags))`,want:'The loop does not run, the total is 0, and then the division by 0 stops the program.',see:stops('ZeroDivisionError','Total: 0')},
  {t:'Leave the loop early.',guess:'Which numbers will be printed?',py:R`for n in range(1, 10):
    if n == 3:
        continue
    if n == 6:
        break
    print(n, end=" ")`,want:'1 2 4 5. continue skips the 3, break ends the loop at 6.',see:lines('1 2 4 5')}],
  ask:[mc('What must be changed in step 3 so that the sum is right?',['total = 0 must stand before the loop','print must be indented','range must be used','bags must be called total'],0,['Correct: the start value is set once.','Then three lines appear, and all are wrong.','The list is fine.','Then the two values would be mixed up.']),
   num('In step 7, how many pairs would there be for n = 160?',12720,'160 × 159 ÷ 2 = 12,720. That is again about four times as many as for 80.','Use the formula from section 5.',{py:'print(160 * 159 // 2)'}),
   mc('Which test finds the mistake of step 4 most easily?',['A list with large numbers','A list with only negative numbers','A list in which the largest value stands at the very end','An empty list'],1,['Then 0 is replaced at once, and everything looks right.','Correct: only then the invented 0 can win.','It is found there, because it is larger than 0.','Then the result is 0 as well, but for another reason.']),
   mc('What is true after k passes of the loop in step 5?',['total is the sum of all values','total is the sum of the first k values','total is k times the last value','total is the largest value'],1,['Only after the last pass.','Correct: this is the invariant of the sum.','That would be so only if all values were equal.','That is another pattern.'])],
  talk:{q:'A classmate has written a loop that adds up all values above the average. He goes through the list once and compares each value with total / count, which he updates in the same loop. Explain why this does not work, and describe a way that does.',min:35,model:'While the loop is running, total / count is only the average of the values seen so far. The first value is always equal to it, and a value may be above the early average but below the final one. So the result depends on the order. The average of all values is known only after a complete pass. That is why two loops are needed, one after the other: the first calculates the average, the second goes through the list again and adds up the values above it.'}},
 lab:{tool:'py',preset:R`bags = [120, 95, 143, 88]
total = 0
for harvest in bags:
    total = total + harvest
print("Total:", total)
print("Average:", total / len(bags))`,steps:['Press "Step through" and watch how total grows.','Add the smallest harvest, without min().','Print a times table for 7 from 1 to 12 with aligned columns.','Print a triangle of stars with 5 rows.']},
 exs:[{gen:GEN.range},{gen:GEN.acc},{gen:GEN.nested},{gen:GEN.sum},
  word('What does this program print? Give it as one line.',['aabbc'],'break ends only the inner loop. For a and b it prints twice, for c it stops after the first one.','break leaves the loop in which it stands.',{fig:L(R`for sign in "abc":
    for i in range(2):
        print(sign, end="")
        if sign == "c":
            break`),py:R`for sign in "abc":
    for i in range(2):
        print(sign, end="")
        if sign == "c":
            break`}),
  num('A cable is laid along a wall of 36 m and fixed every 0.4 m, also at both ends. How many clips are needed?',91,'36 ÷ 0.4 = 90 gaps. There is one clip more than gaps: 91.','Posts and gaps.',{py:'print(round(36 / 0.4) + 1)'})],exNeed:5,
 work:{t:'A year on the farm',kind:'py',brief:'<p>The farm is invented. The page puts other lists into your programs: shorter ones, longer ones, and also an empty one, if the task says so. Do not count on a fixed number of items.</p>',set:{pass:70,tasks:[
  {q:R`<p>Print a table of the voltage drop for cable lengths from <code>first_m</code> to <code>last_m</code> in steps of <code>step_m</code>. The last length is included. The drop is <code>2 * 0.0225 * metres * current_a / area_mm2</code>, with two digits.</p><pre class="code">20 m: 3.60 V
40 m: 7.20 V
60 m: 10.80 V</pre>`,start:R`first_m = 20
last_m = 60
step_m = 20
current_a = 16
area_mm2 = 4
`,sol:R`first_m = 20
last_m = 60
step_m = 20
current_a = 16
area_mm2 = 4

for metres in range(first_m, last_m + 1, step_m):
    drop_v = 2 * 0.0225 * metres * current_a / area_mm2
    print(f"{metres} m: {drop_v:.2f} V")`,tests:[{say:'with the given values'},{say:'10 m to 100 m in steps of 10, 2.5 mm²',set:{first_m:'10',last_m:'100',step_m:'10',area_mm2:'2.5'}},{hide:1,set:{first_m:'5',last_m:'5',step_m:'5'}},{hide:1,set:{first_m:'10',last_m:'95',step_m:'20'}},{hide:1,set:{first_m:'0',last_m:'3',step_m:'1',current_a:'6'}}],must:[['for','Use a for loop.']],hints:['range(start, stop, step): the stop is not included.','To include last_m, the stop must be one larger.','Inside the loop: calculate the drop, then print it with an f-string and :.2f'],edge:'Is the last length there? And what if first_m and last_m are the same?'},
  {q:R`<p>Print the total, the average with one digit and the number of fields with less than the average. If the list is empty, print only <code>No data</code>.</p><pre class="code">Total: 446
Average: 111.5
Below average: 2</pre>`,start:'bags = [120, 95, 143, 88]\n',sol:R`bags = [120, 95, 143, 88]

if len(bags) == 0:
    print("No data")
else:
    total = 0
    for harvest in bags:
        total = total + harvest
    average = total / len(bags)
    below = 0
    for harvest in bags:
        if harvest < average:
            below = below + 1
    print("Total:", total)
    print(f"Average: {average:.1f}")
    print("Below average:", below)`,tests:[{say:'[120, 95, 143, 88]'},{say:'[]',set:{bags:'[]'}},{say:'[50, 50, 50]',set:{bags:'[50, 50, 50]'}},{hide:1,set:{bags:'[77]'}},{hide:1,set:{bags:'[0, 0, 0, 300, 10, 20, 5]'}},{hide:1,set:{bags:'[200, 1, 1, 1]'}}],must:[['for','Use a for loop to count.']],hints:['The average is known only after the first pass through the list.','So you need two loops, one after the other, or sum() for the first one.','if len(bags) == 0: comes first, because otherwise you divide by zero.'],edge:'Compare with the average of all values, not with a value that is still changing in the loop.'},
  {q:R`<p>Temperatures at night are given in °C. Print the lowest one and the day on which it was measured. Days are counted from 1. If a value appears more than once, take the first day. The list is never empty. Do not use <code>min()</code>.</p><pre class="code">Lowest: 4 on day 3</pre>`,start:'night_c = [9, 7, 4, 6, 4, 11]\n',sol:R`night_c = [9, 7, 4, 6, 4, 11]

lowest = night_c[0]
lowest_day = 1
for day, degrees in enumerate(night_c, start=1):
    if degrees < lowest:
        lowest = degrees
        lowest_day = day
print("Lowest:", lowest, "on day", lowest_day)`,tests:[{say:'[9, 7, 4, 6, 4, 11]'},{say:'[12, 15, 14]',set:{night_c:'[12, 15, 14]'}},{hide:1,set:{night_c:'[-2, 0, -5, -5, 3]'}},{hide:1,set:{night_c:'[8]'}},{hide:1,set:{night_c:'[130, 125, 121]'}},{hide:1,set:{night_c:'[0, 0, 0]'}}],must:[['for','Use a for loop.']],no:[['call:min','Write the search yourself, without min().'],['call:sorted','Write the search yourself, without sorted().'],['call:index','Remember the day in the loop, without index().']],hints:['Two things must be remembered: the lowest value and its day.','Begin with the first value of the list and day 1, not with an invented number.','for day, degrees in enumerate(night_c, start=1):'],edge:'Test it with negative values, with a single day, and with the lowest value on the last day.'},
  {q:R`<p>Print the length of the longest dry period, that is the largest number of days in a row with 0 mm of rain. If there was rain on every day, it is 0.</p><pre class="code">Longest dry period: 3 days</pre>`,start:'rain_mm = [0, 12, 0, 0, 0, 4, 0, 0]\n',sol:R`rain_mm = [0, 12, 0, 0, 0, 4, 0, 0]

dry_now = 0
longest = 0
for amount in rain_mm:
    if amount == 0:
        dry_now = dry_now + 1
        if dry_now > longest:
            longest = dry_now
    else:
        dry_now = 0
print("Longest dry period:", longest, "days")`,tests:[{say:'[0, 12, 0, 0, 0, 4, 0, 0]'},{say:'[5, 3, 8]',set:{rain_mm:'[5, 3, 8]'}},{hide:1,set:{rain_mm:'[1, 0, 2, 0, 0, 0, 0]'}},{hide:1,set:{rain_mm:'[0, 0, 0]'}},{hide:1,set:{rain_mm:'[]'}},{hide:1,set:{rain_mm:'[0, 0.5, 0, 0]'}}],must:[['for','Use a for loop.']],hints:['Remember two numbers: the length of the present dry period and the longest one so far.','A wet day sets the present period back to 0, but not the longest one.','Compare the two on every dry day, so that a period at the end counts as well.'],edge:'A dry period can last until the last day of the list. Is it counted?'},
  {q:R`<p>Print a price table: one line for each number of bags from 1 to <code>most_bags</code>, and in each line the amounts for all prices, each 7 places wide on the right. The number of bags has 3 places.</p><pre class="code">  1    185    900     74
  2    370   1800    148
  3    555   2700    222</pre>`,start:R`prices_k = [185, 900, 74]
most_bags = 3
`,sol:R`prices_k = [185, 900, 74]
most_bags = 3

for bags in range(1, most_bags + 1):
    print(f"{bags:>3}", end="")
    for price in prices_k:
        print(f"{bags * price:>7}", end="")
    print()`,tests:[{say:'with the given values, every space counts',exact:1},{say:'one price, 5 lines',exact:1,set:{prices_k:'[62]',most_bags:'5'}},{hide:1,exact:1,set:{prices_k:'[5, 10, 15, 20, 25]',most_bags:'12'}},{hide:1,exact:1,set:{prices_k:'[1]',most_bags:'1'}}],must:[['for','Use loops.']],hints:['The outer loop goes through the numbers of bags, the inner one through the prices.','print(..., end="") stays in the line. An empty print() ends it.',R`f"{bags * price:>7}" gives 7 places.`],edge:'The number of prices and of lines can be different.'}]}},
 mist:[['The start value stands inside the loop','Only the last item counts','Before the loop'],['range(1, 10) is meant to include 10','The last value is missing','range(1, 11), and check the last value'],['The largest value begins with 0','Wrong for lists with only negative values','Begin with the first item'],['else sets the answer back','The last item alone decides','Set the answer once before the loop, and only change it on a hit'],['The list is changed while the loop goes through it','Items are skipped','Build a new list']],
 fix:[['The program prints the same line many times','The print stands inside the loop, but belongs after it','Move it to the left'],['IndexError: list index out of range','The index runs one step too far','Go through the items instead of the numbers'],['ZeroDivisionError after a loop','The list was empty','Test len() before the division'],["TypeError: 'int' object is not iterable",'for i in 10 instead of for i in range(10)','A loop needs a row of values']],
 kc:check([GEN.range,GEN.acc,GEN.nested],POOL),
 sum:['for gives the loop variable the next item in each pass.','range(start, stop, step) leaves out the stop. Check the first and the last value.','Accumulators have a start value before the loop, a change in it, and a use after it.','For the largest value, begin with a real item and not with 0.','Nested loops multiply the work: n times m passes.','Test with nothing, with one item, and with the interesting item at both ends.'],
 read:[['Python Software Foundation: for Statements and the range() Function, The Python Tutorial, chapter 4 (documentation)','https://docs.python.org/3/tutorial/controlflow.html#for-statements'],['Python Software Foundation: enumerate, sum, min and max, in Built-in Functions (documentation)','https://docs.python.org/3/library/functions.html#enumerate'],['C. A. R. Hoare: An Axiomatic Basis for Computer Programming. Communications of the ACM 12(10) (1969)','https://doi.org/10.1145/363235.363259'],['R. W. Floyd: Assigning Meanings to Programs. Mathematical Aspects of Computer Science, Proceedings of Symposia in Applied Mathematics 19 (1967)','https://doi.org/10.1007/978-94-011-1793-7_4'],['E. W. Dijkstra: Why numbering should start at zero, EWD831 (1982)','https://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD831.html'],['A. B. Downey: Think Python, 3rd edition, chapter 7. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap07.html']],
 quiz:[
 {q:'How often does the block of for i in range(1, 100, 10) run?',o:['9','10','11','100'],a:1,why:['Count again: 1, 11, 21, …','Correct: 1, 11, …, 91. That is ten values.','101 lies beyond the stop.','That would be so with a step of 1 from 0.']},
 {q:'A loop should find the smallest price. With which value does it begin?',o:['With 0','With the first price of the list','With the average of all prices','With −1'],a:1,why:['No price is below 0, so 0 would stay.','Correct: a real value, and never too small.','The smallest one may be found, but only if it is below the average, which must be calculated first.','No price is below −1.']},
 {q:'Two nested loops go through 1,000 rows and 1,000 columns. The number of rows and columns is doubled. How does the work grow?',o:['It doubles','It becomes four times as much','It becomes eight times as much','It stays the same'],a:1,why:['Both numbers double.','Correct: 2,000 × 2,000 is 4 million instead of 1 million.','That would be so with three nested loops.','More passes are more work.']},
 {q:'Which list is the best single test for a program that calculates an average?',o:['[10, 20, 30]','[1000000]','[]','[5, 5, 5, 5]'],a:2,why:['It shows only that the normal case works.','It is a good test for one item, but the division works.','Correct: here the division by zero shows up.','This is again a normal case.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY6};
