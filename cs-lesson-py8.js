// NAZON CS Lab: course content - Python, lesson 8 (lists). Farm, rainfall and plans are invented. The case study follows Herndon, Ash and Pollin (2014).
const PY8=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw,J=a=>JSON.stringify(a).replace(/,/g,', ');
const GEN={
 ops(rnd){const A=Array.from({length:4+rnd(2)},()=>1+rnd(20)),x=21+rnd(9),k=rnd(6),a=1+rnd(2),b=a+1+rnd(2),n=A.length,[c,v,y]=[[`a.append(${x})\nprint(a[${n}])`,x,`append puts ${x} at the end, at position ${n}.`],[`a[${a}] = ${x}\nprint(sum(a))`,A.reduce((p,q)=>p+q,0)-A[a]+x,`Position ${a} held ${A[a]} and now holds ${x}.`],[`print(len(a[${a}:${b}]))`,b-a,`A slice has stop minus start items: ${b} − ${a}.`],[`a.pop()\nprint(a[-1])`,A[n-2],'pop() removes the last item. Now the one before it is the last.'],[`a.insert(0, ${x})\nprint(a[1])`,A[0],`${x} is put at the front, and all others move one place to the right.`],[`a = sorted(a)\nprint(a[0] + a[-1])`,Math.min(...A)+Math.max(...A),'After sorting, the smallest stands first and the largest last.']][k];return num('What does this program print?',v,`${y} The result is ${v}.`,'Write the list down after each line.',{fig:L(`a = ${J(A)}\n${c}`),py:`a = ${J(A)}\n${c}`})},
 alias(rnd){const A=[1+rnd(9),1+rnd(9)],x=10+rnd(20),k=rnd(5),[c,v,y]=[[`b = a\nb.append(${x})\nprint(len(a))`,3,'a and b are two names of the same list.'],[`b = a.copy()\nb.append(${x})\nprint(len(a))`,2,'copy() makes a second list. a does not change.'],[`b = a\nb = b + [${x}]\nprint(len(a))`,2,'b + [ … ] builds a new list, and only the name b goes to it.'],[`b = a\na[0] = ${x}\nprint(b[0])`,x,'a and b are two names of the same list.'],[`b = a[:]\na[0] = ${x}\nprint(b[0])`,A[0],'a[:] is a slice with all items, and so a new list.']][k];return num('What does this program print?',v,`${y} The result is ${v}.`,'Is there one list with two names, or are there two lists?',{fig:L(`a = ${J(A)}\n${c}`),py:`a = ${J(A)}\n${c}`})},
 comp(rnd){const A=some(rnd,[2,3,4,5,6,7,8,9,10,11,12],5),t=4+rnd(5),k=2+rnd(3),m=rnd(3),[e,V]=[[`[x * ${k} for x in a]`,A.map(x=>x*k)],[`[x for x in a if x > ${t}]`,A.filter(x=>x>t)],[`[x + ${k} for x in a if x % 2 == 0]`,A.filter(x=>x%2===0).map(x=>x+k)]][m];return word(`a = ${J(A)}. What is ${e} ?`,[J(V)],`${m===0?'Every item is multiplied.':m===1?`Only the items above ${t} stay, in their order.`:`Only the even items are taken, and ${k} is added to each.`} ${J(V)}`,'First the condition at the end, then the expression at the front.',{py:`a = ${J(A)}\nprint(${e})`})},
 half(rnd){const n=pick(rnd,[10+rnd(90),100+rnd(900),1000*(1+rnd(9)),2**(4+rnd(12))-rnd(2)]);const v=Math.floor(Math.log2(n))+1;return num(`A sorted list has ${n.toLocaleString('en-GB')} items. How many items does the search by halving look at, at most?`,v,`2^${v-1} = ${(2**(v-1)).toLocaleString('en-GB')} and 2^${v} = ${(2**v).toLocaleString('en-GB')}. After ${v} looks nothing is left.`,'How often can the number be halved until nothing is left?',{py:`n = ${n}\nk = 0\nwhile n > 0:\n    n = n // 2\n    k += 1\nprint(k)`})}};
const POOL=[
 mc('a = [3, 1, 2]. What does b = a.sort() give to b?',['[1, 2, 3]','None','[3, 1, 2]','An error'],1,['a is sorted now, but b does not get it.','Correct: sort() changes the list itself and gives nothing back. Use sorted(a) for a new list.','a itself has changed.','The line works.'],{py:'a = [3, 1, 2]\nb = a.sort()\nprint(b)'}),
 mc('Which line gives the last three items of a list?',['a[3:]','a[-3:]','a[:3]','a[-3]'],1,['That leaves out the first three.','Correct: from the third last to the end.','Those are the first three.','That is one item.']),
 mc('What is the main difference between a list and a text?',['A list can be longer','A list can be changed','A list begins at position 1','A list can hold only numbers, and a text only characters'],1,['Both can be very long.','Correct: a[0] = 5 works for a list and not for a text.','Both begin at 0.','A list can hold any values.']),
 mc('names.remove("Mary") is called, and Mary is in the list twice. What happens?',['Both are removed','Only the first one is removed','An error','The list becomes empty'],1,['remove takes only one.','Correct: call it again, or build a new list without her.','An error comes only if she is not in the list at all.','The others stay.']),
 mc('Why should you not remove items from a list while a for loop goes through it?',['It is a syntax error','Items move to the left, and the loop skips some','Python makes a copy first, so nothing happens at all','The loop becomes endless'],1,['Python accepts it.','Correct: after a removal the next item stands where the loop has just been.','No copy is made.','It ends, but too early.']),
 mc('The search by halving needs a list that is …',['short','sorted','full of different numbers','stored twice'],1,['It is most useful for long ones.','Correct: only then does one look tell in which half to go on.','Equal numbers are no problem.','One list is enough.']),
 mc('bags = [120, 95] and names = ["North", "River"]. Which loop gives the pairs?',['for n, b in names, bags:','for n, b in zip(names, bags):','for n in names and b in bags:','for n, b in names + bags:'],1,['This goes through the two lists, not through the pairs.','Correct: zip joins the first with the first, the second with the second.','This is not a valid for loop.','This makes one list with four items.']),
 mc('sorted(["b", "a", "C"]) gives…',["['a', 'b', 'C']","['C', 'a', 'b']","['b', 'a', 'C']","['C', 'b', 'a']"],1,['For that you need key=str.lower.','Correct: capital letters come before small ones.','That is the old order.','That is neither rising nor falling order.'],{py:'print(sorted(["b", "a", "C"]))'}),
 mc('What does [0] * 5 give?',['0','[0, 0, 0, 0, 0]','[5]','[0, 5]'],1,['That would be 0 * 5.','Correct: the list is repeated five times.','Nothing is multiplied.','Nothing is added.'],{py:'print([0] * 5)'})];
return{id:'py8',std:2,lang:'py',t:'Lists',level:'Intermediate',mins:110,time:[['Reading and figures',45],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',30]],checked:'24 December 2026',mh:'Mistakes with lists',fh:'Trouble with lists',
 obj:['Read, change, add and remove items, and take pieces out of a list','Explain when two names stand for the same list, and make a real copy','Build a new list from an old one, with a loop and with a comprehension','Sort values and records by a chosen property','Compare a search one by one with a search by halving, and state the cost','Work with values that belong together'],
 proof:[['th:0','ex:0'],['th:1','ex:1'],['th:2','ex:2'],['th:3'],['th:4','ex:3'],['th:5']],
 pre:[['py6','Loops, accumulators, enumerate'],['py4','Positions and slices'],['cs7','How the cost of an algorithm grows']],
 intro:R`<p>A weather station near Mongu records the rain of each day. After a year there are 365 values. They belong together, their order matters, and nobody wants to invent 365 names for them. You have already gone through lists with <code>for</code>. Now you learn to build, change, sort and search them.</p><p>With that comes something new. Numbers and texts cannot be changed. Lists can. This is practical, and it is the source of a mistake that has surprised everybody who learns Python: you change one list, and another one changes as well.</p>`,
 terms:[['List','Values in a fixed order. Items can be changed, added and removed.'],['Item','One value in a list. Also called element.'],['Mutable','Changeable. Lists and dictionaries are mutable, numbers and texts are not.'],['Reference','The connection from a name to an object in memory.'],['Alias','A second name for the same object.'],['Tuple','Several values in round brackets that cannot be changed: ("North", 120).'],['List comprehension','A short form that builds a list: [x * 2 for x in a].'],['Linear search','Looking at one item after the other.'],['Binary search','Halving a sorted list again and again.'],['Median','The middle value after sorting.']],
 parts:[
 {h:'Values in a row',body:R`${P(R`rain_mm = [0, 12, 31, 4]
print(rain_mm[1], rain_mm[-1], len(rain_mm))
rain_mm[0] = 2
rain_mm.append(17)
print(rain_mm)
print(rain_mm[1:3], sum(rain_mm), 31 in rain_mm)`,'12 4 4\n[2, 12, 31, 4, 17]\n[12, 31] 66 True')}<p>Positions and slices work as with texts: the first item has the number 0, and the stop of a slice is not included. But in contrast to a text, an item can be replaced, and the list can grow and shrink.</p><table class="t"><tr><th>Call</th><th>Effect</th></tr><tr><td><code>a.append(x)</code></td><td>adds x at the end</td></tr><tr><td><code>a.insert(i, x)</code></td><td>puts x at position i, the rest moves to the right</td></tr><tr><td><code>a.pop()</code>, <code>a.pop(i)</code></td><td>takes an item out and gives it back</td></tr><tr><td><code>a.remove(x)</code></td><td>deletes the first x</td></tr><tr><td><code>a.index(x)</code></td><td>position of the first x, or an error</td></tr><tr><td><code>a + b</code></td><td>a new list with the items of both</td></tr></table>
<p>These methods change the list <b>itself</b> and mostly give nothing back. So <code>a = a.append(5)</code> is a trap: the list grows, but afterwards the name <code>a</code> stands for <code>None</code>.</p>
<p>Adding at the end is quick, however long the list is. Inserting at the front is slow for long lists, because every item has to move by one place.</p>`,
  ask:word('What does this program print?',['[5, 9, 2]'],'append adds 2 at the end, and pop(0) takes the first item, 7, out.','Follow the list line by line.',{fig:L(R`a = [7, 5, 9]
a.append(2)
a.pop(0)
print(a)`),py:R`a = [7, 5, 9]
a.append(2)
a.pop(0)
print(a)`})},
 {h:'Two names, one list',body:R`<p>What happens with <code>tuesday = monday</code>? Go through the program and watch the letters. A letter stands for an object in memory.</p>`,fig:'run-alias',after:R`<p>The assignment does not copy the list. It gives a second name to the <b>same</b> list. If you change the list through one name, you see the change through the other as well. Two names for one object are called <b>aliases</b>.</p>
<p>With numbers and texts the same happens, but you never notice, because they cannot be changed. Only a <b>change</b> of the object makes the difference visible, not a new assignment to the name.</p>
<h4>A real copy</h4><p><code>monday.copy()</code>, <code>monday[:]</code> and <code>list(monday)</code> build a new list with the same items. The operator <code>is</code> tells whether two names stand for the same object, <code>==</code> whether the contents are equal:</p>${P(R`a = [1, 2]
b = a
c = a.copy()
print(b is a, c is a, c == a)`,'True False True')}
<h4>Lists inside lists</h4><p>A copy is <b>shallow</b>: it copies the outer list, but the inner ones stay the same objects. The following trap is famous. It is meant to be a table with 2 rows of 3 zeros:</p>${P(R`table = [[0] * 3] * 2
table[0][0] = 7
print(table)
table = [[0] * 3 for row in range(2)]
table[0][0] = 7
print(table)`,'[[7, 0, 0], [7, 0, 0]]\n[[7, 0, 0], [0, 0, 0]]')}<p>The first table has one row with two names. The second one builds a new row in each pass.</p>`,
  ask:mc('a = [1, 2, 3], then b = a, then b = [9]. What is a now?',['[9]','[1, 2, 3]','[1, 2, 3, 9]','None'],1,['b got a new list. The old one was not changed.','Correct: b = [9] only moves the name b. a still stands for the old list.','Nothing was added.','a still has its list.'],{py:'a = [1, 2, 3]\nb = a\nb = [9]\nprint(a)'})},
 {h:'From one list to another',body:R`<p>Often you need a list that follows from another one: all values in another unit, or only some of them. The basic pattern begins with an empty list and appends.</p>${P(R`bags = [120, 95, 143]
tonnes = []
for harvest in bags:
    tonnes.append(harvest * 50 / 1000)
print(tonnes)`,'[6.0, 4.75, 7.15]')}<p>For this pattern there is a short form, the <b>list comprehension</b>:</p>${P(R`bags = [120, 95, 143, 88]
print([harvest * 50 / 1000 for harvest in bags])
print([harvest for harvest in bags if harvest >= 100])`,'[6.0, 4.75, 7.15, 4.4]\n[120, 143]')}<p>Read it like a sentence: "harvest times 50 by 1000, for each harvest in bags, if …". It resembles the way in which sets are written in mathematics: $\{\, 50x \mid x \in B,\ x \ge 100 \,\}$.</p>
<p>Use the short form if it fits in one line and has at most one condition. Otherwise the loop is clearer.</p>
<h4>Do not delete while you go through</h4><p>To remove all zeros, one might write a loop that calls <code>remove</code>. The result is wrong:</p>${P(R`rain = [0, 0, 5, 0]
for mm in rain:
    if mm == 0:
        rain.remove(mm)
print(rain)
print([mm for mm in [0, 0, 5, 0] if mm != 0])`,'[5, 0]\n[5]')}<p>After the first removal, the second zero moves to position 0, but the loop goes on with position 1. So build a new list with what should <b>stay</b>. Then the original is still there if something goes wrong.</p>`,
  ask:mc('Which comprehension gives the squares of the odd numbers in a?',['[x ** 2 if x % 2 == 1 for x in a]','[x ** 2 for x in a if x % 2 == 1]','[x for x in a if x ** 2 % 2 == 1]','[x ** 2 for x in a] if x % 2 == 1'],1,['A condition that selects stands at the end.','Correct: first what is built, then from where, then which ones.','This selects the right numbers but does not square them.','The condition must stand inside the brackets.'])},
 {h:'Sorting and ranking',body:R`${P(R`bags = [120, 95, 143, 88]
print(sorted(bags))
print(sorted(bags, reverse=True)[:2])
print(bags)
bags.sort()
print(bags)`,'[88, 95, 120, 143]\n[143, 120]\n[120, 95, 143, 88]\n[88, 95, 120, 143]')}<ul><li><code>sorted(a)</code> gives a <b>new</b> sorted list. a stays as it is.</li><li><code>a.sort()</code> sorts a itself and gives <code>None</code> back.</li></ul>
<h4>Sorting records</h4><p>A field has a name and a harvest. Such pairs are written as a <b>tuple</b>, in round brackets. With <code>key</code> you say by what the list is sorted: a function that takes one item and gives the value to be compared.</p>${P(R`fields = [("North", 120), ("River", 143), ("Hill", 95), ("Dam", 143)]

def harvest_of(field):
    return field[1]

print(sorted(fields, key=harvest_of, reverse=True))`,"[('River', 143), ('Dam', 143), ('North', 120), ('Hill', 95)]")}<p>Functions are the subject of lesson 10. Here one line is enough, and you can write it directly into the call: <code>key=lambda field: field[1]</code>.</p>
<h4>Equal values</h4><p>River and Dam have the same harvest. Python's sorting is <b>stable</b>: equal items keep their old order. If the order should follow a rule, for example the name, sort by two properties. A tuple as the key is compared part by part: <code>key=lambda f: (-f[1], f[0])</code> sorts by the harvest, the largest first, and equal ones by the name.</p>
<h4>The middle</h4><p>After sorting, the <b>median</b> is the item in the middle, or the average of the two middle ones. In contrast to the mean, a single wrong value hardly moves it. In 4, 5, 5, 6, 500 the mean is 104, the median 5.</p>`,
  ask:mc('a = [5, 2, 9]. After b = sorted(a), what are a and b?',['Both are [2, 5, 9]','a is [5, 2, 9], b is [2, 5, 9]','a is [2, 5, 9], b is None','Both are [5, 2, 9]'],1,['sorted does not change a.','Correct: sorted builds a new list.','That is what a.sort() does.','b is sorted.'])},
 {h:'Finding something',body:R`<p>Is meter 58 in the list, and where? There are two ways to find out. Try both, also with a number that is missing.</p>`,fig:'search',after:R`<p>In an unsorted list, nothing is left but to look at one item after the other. This is what <code>x in a</code> and <code>a.index(x)</code> do. With $n$ items, that takes up to $n$ looks, on average about half of them.</p>
<p>If the list is <b>sorted</b>, a look in the middle rules out half of it. Then the half of the half, and so on. After $k$ looks at most $n / 2^k$ items are left. The search ends at the latest when this is below 1. So the number of looks is</p>$$k = \lfloor \log_2 n \rfloor + 1$$<p>For a million items that is 20. For a thousand million it is 30.</p>
<h4>Is sorting worth it?</h4><p>Sorting costs time as well, about $n \cdot \log_2 n$ steps. For a single search it does not pay. If you search the same list thousands of times, it does. For searching by a name or a number there is an even better tool, the dictionary in the next lesson.</p>
<p>In Python you do not write the halving yourself. The module <code>bisect</code> has it. It is easy to get wrong: Jon Bentley reported in 1986 that most professional programmers, even with ample time, did not write it without a mistake.</p>`,
  ask:num('A sorted list has 64 items. How many looks does the search by halving need at most?',7,'64, 32, 16, 8, 4, 2, 1: after 6 looks one item can be left, and it must be looked at too. log₂ 64 = 6, plus 1.','How often can you halve 64, and what is left then?',{py:'n = 64\nk = 0\nwhile n > 0:\n    n //= 2\n    k += 1\nprint(k)'})},
 {h:'Values that belong together',body:R`<p>Two lists can hold data that belong together: names in one, harvests in the other. <code>zip</code> joins them into pairs.</p>${P(R`names = ["North", "River", "Hill"]
bags = [120, 143, 95]
hectares = [2.5, 3, 2]
for name, harvest, area in zip(names, bags, hectares):
    print(f"{name:<6}{harvest / area:>6.1f} bags per hectare")`,'North   48.0 bags per hectare\nRiver   47.7 bags per hectare\nHill    47.5 bags per hectare')}<p>Three lists side by side are fragile. If you sort one of them, the names no longer fit the harvests, and nobody notices. If one is shorter, <code>zip</code> stops silently at its end. It is better to keep what belongs together in <b>one</b> item: a list of tuples, or later a list of dictionaries.</p>
<h4>A window that moves</h4><p>Rainfall jumps from day to day. A <b>moving average</b> shows the trend: for each day the mean of this day and the two before. The window is a slice that moves on by one position.</p>${P(R`rain = [0, 12, 31, 4, 0, 9]
width = 3
smooth = []
for start in range(len(rain) - width + 1):
    window = rain[start:start + width]
    smooth.append(round(sum(window) / width, 1))
print(smooth)`,'[14.3, 15.7, 11.7, 4.3]')}<p>Six values and a width of 3 give four windows. In general there are $n - w + 1$. This is again the matter of posts and gaps from lesson 6. If the list is shorter than the window, the number is 0 or negative, and the loop does not run.</p>`,
  ask:num('How many windows of 7 days are there in 30 days?',24,'30 − 7 + 1 = 24.','The first window begins on day 1. On which day does the last one begin?',{py:'print(30 - 7 + 1)'})}],
 we:[
 {t:'Mean, median and a wrong value',given:'<p>Daily consumption of a clinic in kWh: 41, 38, 44, 40, 412, 39, 43. One value was typed wrongly. How do mean and median react?</p>',
  steps:[['The mean.','The sum is 657, divided by 7 this is 93.9. No day looked like that.'],['The median.','Sorted: 38, 39, 40, 41, 43, 44, 412. The middle is number 3, counted from 0: 41.'],['For an even number of values.','There are two in the middle. Take their average.'],['Write it.',P(R`kwh = [41, 38, 44, 40, 412, 39, 43]
ordered = sorted(kwh)
middle = len(ordered) // 2
if len(ordered) % 2 == 1:
    median = ordered[middle]
else:
    median = (ordered[middle - 1] + ordered[middle]) / 2
print(round(sum(kwh) / len(kwh), 1), median)`,'93.9 41')],['What about 412?','It may be 41.2 with a lost point, or a broken pump. The program can mark it. A person has to decide.']],
  result:'The large difference between mean and median is a sign that something is wrong with the data.'},
 {t:'A ranking with equal places',given:'<p>Print the fields by harvest, the best first. Fields with the same harvest get the same place.</p>',
  steps:[['Sort.','By the harvest, falling. Equal ones by the name.'],['The place.','If the harvest is the same as that of the field before, the place stays. Otherwise it is the number of the line.'],['Write it.',P(R`fields = [("North", 120), ("River", 143), ("Hill", 95), ("Dam", 143)]
ranking = sorted(fields, key=lambda f: (-f[1], f[0]))
place = 0
before = None
for number, (name, bags) in enumerate(ranking, start=1):
    if bags != before:
        place = number
    print(place, name, bags)
    before = bags`,'1 Dam 143\n1 River 143\n3 North 120\n4 Hill 95')],['Why 3 and not 2 for North?','Two fields are better. This is the usual way in sports.']],
  result:'The variable before remembers the last line. It is an accumulator that keeps only one value.'},
 {t:'A week that changes by itself',given:R`<p>A farmer plans the irrigation in minutes per bed. The second week should be like the first, but with 10 minutes more for bed 0.</p>${L(R`week1 = [30, 45, 30]
week2 = week1
week2[0] = week2[0] + 10
print("Week 1:", week1)
print("Week 2:", week2)`)}<p>Both lines show [40, 45, 30].</p>`,
  steps:[['What was expected?','Week 1 should have stayed [30, 45, 30].'],['The cause.','<code>week2 = week1</code> gives a second name to the same list.'],['A quick test.','<code>print(week1 is week2)</code> shows True.'],['Repair.',P(R`week1 = [30, 45, 30]
week2 = week1.copy()
week2[0] = week2[0] + 10
print("Week 1:", week1)
print("Week 2:", week2)`,'Week 1: [30, 45, 30]\nWeek 2: [40, 45, 30]')],['Without copy()?','<code>week2 = [week1[0] + 10] + week1[1:]</code> builds a new list too, and does not change anything.']],
  result:'If a list should live on in two versions, it must be copied before the first change.'}],
 cases:[{t:'Case study: five rows were missing',body:R`<p>In 2010 the economists Carmen Reinhart and Kenneth Rogoff published a paper on public debt and growth. Among other things, it gave an average: rich countries with a public debt above 90% of their economic output grew by −0.1% a year. The number was quoted by politicians in many countries, in a time in which governments decided about spending cuts.</p>
<p>In 2013 Thomas Herndon, a student at the University of Massachusetts, was given the task of repeating a published calculation. He could not get the same result, asked for the original spreadsheet, and got it. Together with Michael Ash and Robert Pollin he found three problems. One of them can be explained with this lesson: the formula for the average covered rows 30 to 44 and not rows 30 to 49. Five of the twenty countries were left out.</p>${P(R`growth = [3.1, 2.4, 2.6, 0.7, 1.9, 2.2, -1.8]
part = growth[2:]
print(round(sum(growth) / len(growth), 2))
print(round(sum(part) / len(part), 2))`,'1.59\n1.12')}<p>The numbers in this listing are invented. They show the effect: a slice that is too short gives an average that looks quite normal.</p>
<p>The spreadsheet error alone changed the result by a few tenths of a percentage point. More important were two decisions: some years of some countries had not been used, and each country counted the same, whether it had one year or nineteen years of high debt. With all data and another weighting, the three authors got an average of 2.2% and not −0.1%. The economists still argue about what follows from it. The missing rows are not disputed.</p>
<h4>What to take from it</h4><ul><li>Print the number of values with every average: "mean of 15 countries". Somebody would have asked where the other five were.</li><li>Do not write limits by hand if you mean the whole list.</li><li>Give your data and your program to others. The mistake was found because someone could look at the spreadsheet.</li></ul>`}],
 exp:{t:'Lists that change, and lists that do not',aim:'See with your own eyes when two names share a list, which methods change a list, and how much a search costs.',tools:['This page. Python runs in your browser, about 6 MB the first time'],theory:'You use the difference between a name and an object, and the formula for the search by halving.',setup:'Each step is a program of its own. In "Step through", a letter stands for a list in memory.',own:{say:'Here are the fields of the farm.',py:R`fields = [("North", 120), ("River", 143), ("Hill", 95), ("Dam", 143)]
for name, bags in sorted(fields, key=lambda f: (-f[1], f[0])):
    print(f"{name:<8}{bags:>5}")`},
  steps:[
  {t:'Two names.',guess:'What will be printed for a?',py:R`a = [1, 2, 3]
b = a
b.append(4)
print(a)`,want:'[1, 2, 3, 4]. b is a second name for the same list.',see:lines('[1, 2, 3, 4]')},
  {t:'A new list for one name.',guess:'And now?',py:R`a = [1, 2, 3]
b = a
b = b + [4]
print(a, b)`,want:'a stays [1, 2, 3]. The plus sign builds a new list, and only b goes to it.',see:lines('[1, 2, 3] [1, 2, 3, 4]')},
  {t:'The result of append.',guess:'What does a stand for at the end?',py:R`a = [1, 2]
a = a.append(3)
print(a)`,want:'None. append changes the list and gives nothing back. The list is lost.',see:lines('None')},
  {t:'Deleting inside the loop.',guess:'Will all the zeros be gone?',py:R`rain = [0, 0, 0, 0]
for mm in rain:
    if mm == 0:
        rain.remove(mm)
print(rain)`,want:'No, two are left. After each removal the loop skips one item.',see:lines('[0, 0]')},
  {t:'A new list with what should stay.',py:R`rain = [0, 7, 0, 0, 3]
wet = [mm for mm in rain if mm > 0]
print(rain, wet)`,want:'The original is unchanged, and the new list holds 7 and 3.',see:lines('[0, 7, 0, 0, 3] [7, 3]')},
  {t:'sort and sorted.',guess:'What are the three outputs?',py:R`a = [3, 1, 2]
print(sorted(a))
print(a)
print(a.sort(), a)`,want:'[1, 2, 3], then the unchanged list, then None and the sorted list.',see:lines('[1, 2, 3]\n[3, 1, 2]\nNone [1, 2, 3]')},
  {t:'A table with a trap.',guess:'How many 7s will appear?',py:R`table = [[0] * 3] * 2
table[0][0] = 7
print(table)`,want:'Two. Both rows are the same list.',see:lines('[[7, 0, 0], [7, 0, 0]]')},
  {t:'Counting the looks.',py:R`def one_by_one(a, wanted):
    looks = 0
    for x in a:
        looks += 1
        if x == wanted:
            break
    return looks

def by_halving(a, wanted):
    low, high, looks = 0, len(a) - 1, 0
    while low <= high:
        middle = (low + high) // 2
        looks += 1
        if a[middle] == wanted:
            break
        if a[middle] < wanted:
            low = middle + 1
        else:
            high = middle - 1
    return looks

for n in [100, 1000, 10000]:
    a = list(range(n))
    print(n, one_by_one(a, n - 1), by_halving(a, n - 1))`,want:'100, 1000 and 10000 looks one by one, but only 7, 10 and 14 by halving.',notrace:1,see:lines('100 100 7\n1000 1000 10\n10000 10000 14')},
  {t:'Two lists of different length.',guess:'How many pairs will appear?',py:R`names = ["North", "River", "Hill"]
bags = [120, 143]
for name, harvest in zip(names, bags):
    print(name, harvest)`,want:'Two pairs. zip stops at the end of the shorter list and says nothing. zip(names, bags, strict=True) would report it.',see:lines('North 120\nRiver 143')}],
  ask:[mc('What is the difference between steps 1 and 2?',['In step 1 the list is changed, in step 2 a new one is built','Step 2 uses numbers and step 1 does not','append is slower than +','In step 2 a and b are the same list at the end'],0,['Correct: a change of the object is seen through all names. A new assignment moves only one name.','Both use numbers.','The speed is not the point.','There they are two lists.']),
   mc('How would you repair step 3?',['a = a.append(3) + a','a.append(3)','a = append(a, 3)','a.append = 3'],1,['None and a list cannot be added.','Correct: only the call, without a new assignment.','There is no such function.','append is a method and must be called.']),
   num('In step 4 there were 4 zeros, and 2 were left. How many would be left of 7 zeros?',3,'Zeros number 1, 3, 5 and 7 are visited and each time one is removed. That is 4, so 3 stay.','Try it in the editor above.',{py:'rain = [0] * 7\nfor mm in rain:\n    if mm == 0:\n        rain.remove(mm)\nprint(len(rain))'}),
   mc('In step 8 the list became ten times as long. How did the halving search react?',['It needed ten times as many looks','It needed 3 or 4 looks more','It needed the same number','It needed twice as many'],1,['That is what the other search did.','Correct: 7, 10, 14. log₂ 10 is about 3.3.','A little more is needed.','From 7 to 10 is less than double.'])],
  talk:{q:'A colleague sorts the list of names alphabetically and leaves the list of harvests as it was. Then he prints both with zip. Explain what is wrong, why Python does not notice it, and how the data should be stored.',min:35,model:'The two lists belong together only through their positions. After sorting one of them, each name stands beside the harvest of another field. Python cannot notice it, because both lists are valid and have the same length. The output looks normal. What belongs together should be one item, for example the tuple ("North", 120). If a list of tuples is sorted, every pair stays together.'}},
 lab:{tool:'py',preset:R`rain = [0, 12, 31, 4, 0, 9]
print("Days:", len(rain))
print("Wet:", [mm for mm in rain if mm > 0])
print("Sorted:", sorted(rain))`,steps:['Add the median, for an even number of values as well.','Press "Step through" with <code>b = rain</code> and <code>b.append(5)</code> at the end, and watch the letters.','Print the three days with the most rain together with their numbers.','Change the width of a moving average from 3 to 5 and compare.']},
 exs:[{gen:GEN.ops},{gen:GEN.alias},{gen:GEN.comp},{gen:GEN.half},
  word('What does this program print?',["['River', 'Dam', 'North']"],'Sorted by the second value, falling: 143, 143, 120. Equal items keep their order, so River comes before Dam.','reverse=True keeps the order of equal items.',{fig:L(R`f = [("North", 120), ("River", 143), ("Dam", 143)]
f.sort(key=lambda x: x[1], reverse=True)
print([name for name, bags in f])`),py:R`f = [("North", 120), ("River", 143), ("Dam", 143)]
f.sort(key=lambda x: x[1], reverse=True)
print([name for name, bags in f])`}),
  num('The values are 12, 7, 30, 9, 11, 8. What is the median?',10,'Sorted: 7, 8, 9, 11, 12, 30. The two in the middle are 9 and 11, their average is 10.','Sort first.',{py:'import statistics\nprint(statistics.median([12, 7, 30, 9, 11, 8]))'})],exNeed:5,
 work:{t:'Rain and fields',kind:'py',brief:'<p>The data are invented. The page puts other lists into your programs, also short and empty ones. A list that is given must not be changed, unless the task asks for it.</p>',set:{pass:70,tasks:[
  {q:R`<p>Print the days with more rain than the average, as a list of day numbers (counted from 1), and how many they are. If there are no values, print <code>No data</code>.</p><pre class="code">Average: 9.3 mm
Days above: [2, 3]
Number: 2</pre>`,start:'rain_mm = [0, 12, 31, 4, 0, 9]\n',sol:R`rain_mm = [0, 12, 31, 4, 0, 9]

if not rain_mm:
    print("No data")
else:
    average = sum(rain_mm) / len(rain_mm)
    days = [day for day, amount in enumerate(rain_mm, start=1) if amount > average]
    print(f"Average: {average:.1f} mm")
    print("Days above:", days)
    print("Number:", len(days))`,tests:[{say:'[0, 12, 31, 4, 0, 9]'},{say:'[5, 5, 5]',set:{rain_mm:'[5, 5, 5]'}},{hide:1,set:{rain_mm:'[]'}},{hide:1,set:{rain_mm:'[0, 0, 0, 90]'}},{hide:1,set:{rain_mm:'[8]'}}],hints:['First the average, then a second pass for the days.','enumerate(rain_mm, start=1) gives the number of the day together with the amount.','Begin with days = [] and append, or use a comprehension with if.'],edge:'What about an empty list, and a list in which no day is above the average?'},
  {q:R`<p>Print the moving average over <code>width</code> days, each value rounded to one digit, as a list. If there are fewer values than <code>width</code>, print <code>Too few values</code>.</p><pre class="code">[14.3, 15.7, 11.7, 4.3]</pre>`,start:R`rain_mm = [0, 12, 31, 4, 0, 9]
width = 3
`,sol:R`rain_mm = [0, 12, 31, 4, 0, 9]
width = 3

if len(rain_mm) < width:
    print("Too few values")
else:
    smooth = []
    for start in range(len(rain_mm) - width + 1):
        window = rain_mm[start:start + width]
        smooth.append(round(sum(window) / width, 1))
    print(smooth)`,tests:[{say:'with the given values'},{say:'width = 5',set:{width:'5'}},{say:'width = 7',set:{width:'7'}},{hide:1,set:{width:'6'}},{hide:1,set:{width:'1'}},{hide:1,set:{rain_mm:'[3, 5]',width:'2'}}],hints:['A window is a slice: rain_mm[start:start + width]','How many windows are there? n − width + 1.','for start in range(len(rain_mm) - width + 1):'],edge:'If the width equals the number of values, there is exactly one window.'},
  {q:R`<p>Print the best three fields with their place. Sort by the harvest, the largest first. With equal harvests the name decides, in alphabetical order. If there are fewer than three fields, print all of them.</p><pre class="code">1. Dam: 143
2. River: 143
3. North: 120</pre>`,start:'fields = [("North", 120), ("River", 143), ("Hill", 95), ("Dam", 143)]\n',sol:R`fields = [("North", 120), ("River", 143), ("Hill", 95), ("Dam", 143)]

ranking = sorted(fields, key=lambda field: (-field[1], field[0]))
for place, (name, bags) in enumerate(ranking[:3], start=1):
    print(f"{place}. {name}: {bags}")`,tests:[{say:'the four given fields'},{say:'two fields',set:{fields:'[("East", 40), ("West", 90)]'}},{hide:1,set:{fields:'[]'}},{hide:1,set:{fields:'[("C", 7), ("B", 7), ("A", 7), ("D", 7)]'}},{hide:1,set:{fields:'[("a", 5), ("b", 105), ("c", 20), ("d", 9)]'}}],hints:['sorted(fields, key=…) with a function that gives the value to compare.','For falling numbers and rising names use a tuple with a minus sign: (-bags, name).','A slice [:3] causes no error if the list is shorter.'],edge:'Compare the numbers as numbers, and think of equal harvests.'},
  {q:R`<p>Week 2 of the irrigation plan is like week 1, but each bed gets <code>extra</code> minutes more, and a new bed with 20 minutes is added at the end. The program below changes week 1 as well. Repair it, so that both weeks are right.</p><pre class="code">Week 1: [30, 45, 30]
Week 2: [40, 55, 40, 20]</pre>`,start:R`week1 = [30, 45, 30]
extra = 10

week2 = week1
for bed in range(len(week2)):
    week2[bed] = week2[bed] + extra
week2.append(20)
print("Week 1:", week1)
print("Week 2:", week2)`,sol:R`week1 = [30, 45, 30]
extra = 10

week2 = [minutes + extra for minutes in week1]
week2.append(20)
print("Week 1:", week1)
print("Week 2:", week2)`,tests:[{say:'with the given values'},{hide:1,set:{week1:'[5]',extra:'0'}},{hide:1,set:{week1:'[]'}},{hide:1,set:{week1:'[60, 0, 15, 15]',extra:'-5'}}],hints:['Which line makes a second name and not a second list?','Either copy the list, or build a new one with a comprehension.','[minutes + extra for minutes in week1] is already a new list.'],edge:'Test with an empty first week as well.'},
  {q:R`<p>Print the median of the readings, and the readings without the outliers. An outlier is a value that differs from the median by more than <b>half of the median</b>. The order of the others stays. The list is never empty.</p><pre class="code">Median: 41
Kept: [41, 38, 44, 40, 39, 43]
Outliers: [412]</pre>`,start:'kwh = [41, 38, 44, 40, 412, 39, 43]\n',sol:R`kwh = [41, 38, 44, 40, 412, 39, 43]

ordered = sorted(kwh)
middle = len(ordered) // 2
if len(ordered) % 2 == 1:
    median = ordered[middle]
else:
    median = (ordered[middle - 1] + ordered[middle]) / 2
kept = [value for value in kwh if abs(value - median) <= median / 2]
outliers = [value for value in kwh if abs(value - median) > median / 2]
print("Median:", median)
print("Kept:", kept)
print("Outliers:", outliers)`,tests:[{say:'the given list'},{say:'[10, 12, 14, 100]',set:{kwh:'[10, 12, 14, 100]'}},{hide:1,set:{kwh:'[20, 10, 30]'}},{hide:1,set:{kwh:'[7]'}},{hide:1,set:{kwh:'[5, 50, 52, 48, 51, 9]'}}],no:[['import:statistics','Calculate the median yourself, without the module statistics.']],hints:['Sort a copy. The order of kwh must stay for the output.','With an odd number of values the median is ordered[n // 2]. With an even number it is the average of ordered[n // 2 - 1] and ordered[n // 2].','abs(value - median) is the distance.'],edge:'A distance of exactly half the median is still allowed. And outliers can also be too small.'}]}},
 mist:[['b = a is taken for a copy','A change of b also changes a','a.copy()'],['a = a.append(x)','a becomes None','a.append(x) alone'],['Items are deleted inside the loop','Some are skipped','Build a new list with what stays'],['One of two parallel lists is sorted','Names and values no longer fit','A list of tuples'],['An average without the number of values','Missing values are not noticed','Print the count as well']],
 fix:[['IndexError: list index out of range','The position does not exist, often one too far, or the list is empty','Print len(a) before the line'],["AttributeError: 'NoneType' object has no attribute 'append'",'The list was replaced by the result of append or sort','Look for a line of the form a = a.append(…)'],['ValueError: list.remove(x): x not in list','The item is not there','Test with if x in a first'],["TypeError: '<' not supported between instances of 'str' and 'int'",'The list mixes texts and numbers','Convert all items before sorting']],
 kc:check([GEN.ops,GEN.alias,GEN.comp,GEN.half],POOL),
 sum:['Lists keep an order and can be changed. Most methods change the list and give None back.','b = a makes a second name. a.copy() makes a second list.','New lists are built with append in a loop, or with a comprehension.','sorted gives a new list, sort changes the old one. key says by what to sort.','One by one takes up to n looks. Halving a sorted list takes about log₂ n.','Keep what belongs together in one item, and print the number of values with every average.'],
 read:[['Python Software Foundation: More on Lists, The Python Tutorial, chapter 5 (documentation)','https://docs.python.org/3/tutorial/datastructures.html#more-on-lists'],['Python Software Foundation: Sorting Techniques, Python HOWTOs (documentation)','https://docs.python.org/3/howto/sorting.html'],['Python Software Foundation: bisect, Array bisection algorithm (documentation)','https://docs.python.org/3/library/bisect.html'],['T. Herndon, M. Ash and R. Pollin: Does high public debt consistently stifle economic growth? A critique of Reinhart and Rogoff. Cambridge Journal of Economics 38(2) (2014)','https://doi.org/10.1093/cje/bet075'],['J. Bentley: Programming Pearls, 2nd edition, column 4. Addison-Wesley (1999), first edition 1986','https://www.informit.com/store/programming-pearls-9780201657883'],['A. B. Downey: Think Python, 3rd edition, chapter 9. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap09.html']],
 quiz:[
 {q:'a = [4, 8], b = a, b[0] = 1. What is a?',o:['[4, 8]','[1, 8]','[1, 4, 8]','[4, 1]'],a:1,why:['b is not a copy.','Correct: both names stand for the same list.','An item is replaced, not added.','Position 0 is the first item.']},
 {q:'Which call sorts the list people by age, if each item is (name, age)?',o:['sorted(people)','sorted(people, key=lambda p: p[1])','sorted(people[1])','people.sort(1)'],a:1,why:['This compares the names first.','Correct: key gives the value by which is sorted.','This sorts the parts of a single person.','sort does not know such an argument.']},
 {q:'A list of 1,000,000 numbers is sorted. How many looks does the search by halving need at most?',o:['20','1,000','500,000','1,000,000'],a:0,why:['Correct: 2 to the power 20 is a little above one million.','That is the square root.','That is the average of the search one by one.','That is the worst case of the search one by one.']},
 {q:'What was one of the errors that Herndon found in the spreadsheet of 2010?',o:['The average did not cover all rows','The numbers were stored as texts','Two columns had been sorted independently of each other','The file was encrypted'],a:0,why:['Correct: five countries were left out of the range.','That was not reported.','That was not reported.','He got the file from the authors.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY8};
