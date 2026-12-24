// NAZON CS Lab: course content - Introduction to Computer Science, lesson 7 (algorithms, flowcharts and efficiency). The lists in the tasks are invented.
const CS7=(()=>{const{MX,SO,gives,fails,mc,num,word,pick,some,T,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const GEN={
 loop(rnd){const n=3+rnd(4),a=1+rnd(5),k=rnd(3),L=Array.from({length:n},()=>2+rnd(18)),lim=5+rnd(9),c=[`total ← 0\nFOR i ← 1 TO ${n}\n    total ← total + i * ${a}\nEND FOR\nOUTPUT total`,`INPUT list\ncount ← 0\nFOR i ← 1 TO LENGTH(list)\n    IF list[i] > ${lim} THEN\n        count ← count + 1\n    END IF\nEND FOR\nOUTPUT count`,`x ← ${a}\ntimes ← 0\nWHILE x < ${lim*4} DO\n    x ← x * 2\n    times ← times + 1\nEND WHILE\nOUTPUT times`][k];let r=0,w;if(k===0){for(let i=1;i<=n;i++)r+=i*a;w=`${Array.from({length:n},(_,i)=>(i+1)*a).join(' + ')} = ${r}.`}else if(k===1){r=L.filter(x=>x>lim).length;w=r?`Larger than ${lim} are ${L.filter(x=>x>lim).join(', ')}.`:`None of them is larger than ${lim}.`}else{let x=a;const s=[x];while(x<lim*4){x*=2;s.push(x);r++}w=`x takes the values ${s.join(', ')}. The last one is not below ${lim*4} any more.`}return num(k===1?`INPUT gets the list [${L.join(', ')}]. What is given out?`:'What is given out?',r,w,'Write a table with one column for each name and one line for each pass.',{fig:MX('algo',c),mx:{kind:'algo',code:c,input:k===1?[L]:undefined}})},
 halve(rnd){const n=[15,31,63,100,127,200,255,500,700,1000,1023,2000,5000,10000,30000,100000][rnd(16)]+rnd(3),r=Math.floor(Math.log2(n))+1;return num(`A sorted list has ${T(n)} items. How many times must a search by halving look at most?`,r,`${T(2**(r-1))} ≤ ${T(n)} < ${T(2**r)}. After ${r} halvings nothing is left.`,'How often can you halve the number until less than 1 is left?',{mx:{kind:'algo',code:`n ← ${n}\nlooks ← 0\nWHILE n >= 1 DO\n n ← n DIV 2\n looks ← looks + 1\nEND WHILE\nOUTPUT looks`}})},
 scale(rnd){const t=[2,3,4,5,6][rnd(5)],k=[2,3,4,10][rnd(4)],p=rnd(2),n=[100,200,500,1000][rnd(4)];return num(`An algorithm with ${p?'O(n²)':'O(n)'} needs ${t} seconds for ${T(n)} items. How many seconds do you expect for ${T(n*k)} items?`,p?t*k*k:t*k,p?`${k} times as many items take ${k}² = ${k*k} times as long: ${t*k*k}.`:`${k} times as many items take ${k} times as long: ${t*k}.`,'By which factor has n grown? What does this mean for n or n²?',{mx:{kind:'algo',code:`OUTPUT ${t} * ${k}${p?` * ${k}`:''}`}})},
 nested(rnd){const a=3+rnd(8),b=3+rnd(8),k=rnd(2),c=k?`count ← 0\nFOR i ← 1 TO ${a}\n    FOR j ← i + 1 TO ${a}\n        count ← count + 1\n    END FOR\nEND FOR\nOUTPUT count`:`count ← 0\nFOR i ← 1 TO ${a}\n    FOR j ← 1 TO ${b}\n        count ← count + 1\n    END FOR\nEND FOR\nOUTPUT count`;return num('How often does the innermost line run?',k?a*(a-1)/2:a*b,k?`For i = 1 it runs ${a-1} times, for i = 2 ${a-2} times, and so on: ${a} × ${a-1} ÷ 2 = ${a*(a-1)/2}.`:`${a} times ${b} = ${a*b}.`,k?'How many values does j take for i = 1, for i = 2, and so on?':'For every pass of the outer loop the inner one runs completely.',{fig:MX('algo',c),mx:{kind:'algo',code:c}})}};
const POOL=[
 mc('Which three building blocks are enough for every algorithm?',['Input, output and memory','Sequence, decision and repetition','Addition, subtraction and comparison','Flowchart, pseudocode and program'],1,['They belong to the machine.','Correct: proved in 1966 by Böhm and Jacopini.','These are operations.','These are three ways of writing.']),
 mc('What does a diamond stand for in a flowchart?',['The beginning','A question with two ways out','An input','A calculation, whose result is stored under a name'],1,['That is a rounded box.','Correct: labelled Yes and No.','That is a slanted box.','That is a rectangle.']),
 mc('When may a search by halving be used?',['If the list is short','If the list is sorted','If all items are different','If the item is certainly in the list'],1,['It works for every length.','Correct: otherwise nobody knows which half can be thrown away.','Equal items do no harm.','It also finds out that something is missing.']),
 mc('What does O(n) say?',['The algorithm takes n seconds','For large n the number of steps grows at most like n, apart from a fixed factor','The algorithm uses n names','The algorithm is correct for every n'],1,['It says nothing about seconds.','Correct: twice as many items, about twice as many steps.','It is about steps, not names.','It says nothing about correctness.']),
 mc('Algorithm A needs 100·n steps, algorithm B n² steps. Which is better?',['Always A','B up to n = 100, then A','Always B','Both are the same, because 100 is only a factor'],1,['For n = 10, A needs 1,000 steps and B only 100.','Correct: at n = 100 both need 10,000.','For large n, B is far worse.','For large n the difference has no limit.']),
 mc('What is an invariant of a loop?',['The number of passes','A statement that is true before and after every pass','A name whose value never changes','The condition with which the loop ends'],1,['That is something else.','Correct: at the end it helps to show that the result is right.','That is a constant.','It becomes false at the end, or true with UNTIL.']),
 mc('An algorithm should find the largest number. It begins with largest ← 0. When does this go wrong?',['If the list is long','If all numbers are negative','If the largest number occurs twice','If the list is already sorted from the smallest to the largest'],1,['The length does not matter.','Correct: 0 is then larger than all of them. Begin with the first item.','Then it is still the largest.','Then it is found at the end.']),
 mc('For which task is an O(n²) algorithm acceptable?',['For sorting all phone numbers of a country','For sorting the 30 names of a class list','For searching the internet','For checking each of ten million payments against all others within a minute'],1,['Millions squared are far too many steps.','Correct: 900 steps take no time.','Nothing slower than O(log n) would be bearable.','That would be 10 to the power of 14 steps.']),
 mc('What must be added to an algorithm so that it may be called correct?',['Many successful tests','A reason why it gives the right result for every allowed input','A flowchart','A program in a real language'],1,['They can only show mistakes.','Correct: for example with an invariant.','It makes it clear, but not right.','A program can be wrong too.']),
 mc('A list is searched once a year, and it is not sorted. What is best?',['Sort it first, then search by halving','Go through it once from the beginning to the end','Leave it, because an unsorted list cannot be searched','Build an index for all columns'],1,['Sorting takes more steps than one search.','Correct: sorting pays off only if there are many searches.','It can, item by item.','That is even more work.'])];
return{id:'cs7',std:2,lang:'mix',t:'Algorithms, flowcharts and efficiency',level:'Intermediate',mins:105,time:[['Reading and figures',40],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',30]],checked:'24 December 2026',mh:'Mistakes with loops and lists',fh:'When an algorithm is wrong or slow',
 INS:[[[4,9,2,7]],[[12,7,20,9]],[[7,3,9,4]],[5]],
 obj:['Build an algorithm from sequence, decision and repetition, and draw it as a flowchart','Work with lists and loops in the step language','Check an algorithm by hand with a trace table','Give a reason why a loop is right','Search by halving, and say when this is allowed','Compare algorithms with the O notation'],
 proof:[['th:0'],['th:1','work'],['ex:0','lab'],['th:2'],['th:3','ex:1'],['th:4','ex:2','ex:3']],
 pre:[['cs1','The step language'],['cs4','Numbers in memory, and overflow']],
 intro:R`<p>In a paper dictionary with 100,000 words you find any word in less than a minute. You do not read from the first page. You open it in the middle, see whether you are too far, and forget one half. Then you do the same with the other half. About 17 looks are enough.</p><p>That is an algorithm, and a very good one. In this last lesson of the course you bring everything together: steps, decisions and repetitions, exact reasons why something is right, and a measure for how quickly the work grows. With this you can judge algorithms that somebody else has written, and you are ready for a real programming language.</p>`,
 terms:[['Sequence','Steps one after the other.'],['Decision','One of two ways, depending on a condition.'],['Repetition','Steps that are carried out several times. Also called a loop.'],['List','Several values under one name, with positions from 1 on.'],['Flowchart','An algorithm as a drawing with boxes and arrows.'],['Trace table','A table with the values of all names after each step.'],['Invariant','A statement that is true before and after each pass of a loop.'],['Linear search','Looking at one item after the other.'],['Binary search','Searching a sorted list by halving.'],['O notation','A measure for how the number of steps grows with the size of the problem.']],
 parts:[
 {h:'Three building blocks',body:R`<p>In lesson 1 you wrote steps one after the other, and decisions with IF. One block is missing: <b>repetition</b>. With these three, every algorithm can be built. In 1966 Corrado Böhm and Giuseppe Jacopini proved it.</p>
<table class="t"><tr><th>Repetition</th><th>When to use it</th></tr><tr><td><code>FOR i ← 1 TO 10 … END FOR</code></td><td>The number of passes is known. The counter i rises by itself.</td></tr><tr><td><code>WHILE condition DO … END WHILE</code></td><td>As long as the condition is true. It is tested <b>before</b> each pass, so there may be no pass at all.</td></tr><tr><td><code>REPEAT … UNTIL condition</code></td><td>Until the condition is true. It is tested <b>after</b> each pass, so there is at least one.</td></tr></table>
<p>A <b>flowchart</b> shows the same as a drawing. The signs are laid down in a norm: rounded boxes for start and end, slanted boxes for input and output, rectangles for calculating, diamonds for questions. A loop is an arrow that leads back. Follow it step by step.</p>`,fig:'steps-largest',after:R`<p>What is better, text or drawing? A flowchart is good for small algorithms and for talking to people who do not program. For larger ones it becomes confusing, because nothing prevents an arrow from jumping anywhere. Until the 1960s programs were written like that, with jumps to any line. In 1968 Edsger Dijkstra wrote a famous letter against it. Since then the text has been divided into blocks that you can see by their indentation.</p>
<p>Every algorithm must have five properties. It <b>comes to an end</b>. Each step is <b>clear</b>. Each step can really be <b>carried out</b>. It has an <b>output</b>. And it is <b>correct</b> for every allowed input.</p>`,
  ask:mc('A machine asks for a number until somebody types one between 1 and 5. Which loop fits best?',['FOR','REPEAT … UNTIL','No loop, an IF is enough','Two loops, one inside the other'],1,['Nobody knows how many attempts it takes.','Correct: one must ask at least once, and then test.','An IF would ask only once more.','One is enough.'])},
 {h:'Lists',body:R`<p>Thirty readings do not need thirty names. They stand in one <b>list</b>. <code>list[1]</code> is the first item, <code>list[2]</code> the second, and <code>LENGTH(list)</code> says how many there are. In the brackets stands a number, or a name that holds one. This is why lists and FOR belong together:</p>
${SO(R`INPUT rain
total ← 0
FOR i ← 1 TO LENGTH(rain)
    total ← total + rain[i]
END FOR
OUTPUT "average:", total / LENGTH(rain)`,'average: 5.5')}<p>INPUT got [4, 9, 2, 7]. Before the loop there is nothing in the total. In each pass one item is added. After the loop it holds the sum. This pattern is called <b>collecting</b>, and it occurs everywhere: adding, counting, looking for the largest, joining texts.</p>
<p>A new list begins empty and is filled with ADD:</p>
${SO(R`INPUT rain
dry ← []
FOR i ← 1 TO LENGTH(rain)
    IF rain[i] < 5 THEN
        ADD i TO dry
    END IF
END FOR
OUTPUT "dry days:", dry`,'dry days: [1, 3]')}
<h4>One too many, one too few</h4><p>The most frequent mistake of all is a loop that ends one pass too early or too late. Look at the two ends. Is the first item treated? And the last one? What happens with a list of only one item? And with an empty one?</p>
<p>In our step language the first position is 1, as in most school books. In Python and many other languages it is 0. When you change the language, this is the first thing to check.</p>`,
  ask:mc('The list has 8 items. What happens with FOR i ← 1 TO LENGTH(list) - 1 ?',['The first item is left out','The last item is left out','All items are treated, because the counter begins at 1','The page reports a position that does not exist'],1,['i begins at 1, so the first one is treated.','Correct: i goes only to 7.','Then i would have to reach 8.','All positions from 1 to 7 exist.'])},
 {h:'Why is it right?',body:R`<p>Look at the search for the largest number again. How can you be sure that it is right for every list, and not only for those that you have tried?</p>
<p>The trick is to find a sentence that is true <b>before and after every pass</b>. It is called an <b>invariant</b>. Here it is: "<code>largest</code> is the largest of all items that have been looked at so far."</p><ol><li><b>At the beginning</b> only the first item has been looked at, and <code>largest</code> holds it. True.</li><li><b>In each pass</b> one new item comes in. If it is larger, it becomes the new largest. If not, the old one remains. So the sentence is true again.</li><li><b>At the end</b> all items have been looked at. So <code>largest</code> is the largest of all.</li></ol>
<p>Three short steps, and the matter is settled for lists of every length. Compare it with a row of dominoes: the first one falls, and each one knocks over the next.</p>
<p>It must also be clear that the loop <b>comes to an end</b>. With FOR that is certain. With WHILE you need a number that becomes smaller in each pass and cannot do so for ever.</p>
<h4>The trace table</h4><p>If something is wrong, take paper and play the computer. One column for each name, one line for each step. This is for the list [7, 3, 9, 4]:</p>
<table class="t"><tr><th>i</th><th>list[i]</th><th>list[i] &gt; largest?</th><th>largest</th></tr><tr><td></td><td></td><td></td><td>7</td></tr><tr><td>2</td><td>3</td><td>no</td><td>7</td></tr><tr><td>3</td><td>9</td><td>yes</td><td>9</td></tr><tr><td>4</td><td>4</td><td>no</td><td>9</td></tr></table><p>The button <b>Step through</b> does the same. But do it by hand a few times. It trains the eye for the one line in which something goes wrong.</p>`,
  ask:mc('Which sentence is an invariant of the loop that adds up a list?',['total is the sum of all items','total is the sum of the items that have been treated so far','total becomes larger in each pass','i is smaller than the length of the list'],1,['That is true only at the end.','Correct: 0 at the beginning, and right again after each pass.','Not if an item is 0 or negative.','In the last pass i is equal to the length.'])},
 {h:'Searching',body:R`<p>In a list that is not sorted you must look at one item after the other. This is called <b>linear search</b>. With a million items it takes a million looks at worst, and half a million on average.</p><p>If the list is <b>sorted</b>, you can do what you do with the dictionary: look in the middle, and throw away one half. This is called <b>binary search</b>.</p>`,fig:'steps-half',after:R`<p>What is the invariant? "If the target is in the list, it lies between <code>low</code> and <code>high</code>." If the middle item is too small, all items to its left are too small as well, because the list is sorted. So they can go. If <code>low</code> has become larger than <code>high</code>, nothing is left between them, and the target is not in the list.</p>
<p>And why does it end? In every pass the middle itself is thrown away too, so the piece becomes shorter. If you write <code>low ← mid</code> instead of <code>low ← mid + 1</code>, this is no longer true, and the loop can go on for ever.</p>
<p>How many passes are needed? Each one halves the piece. 1,000 items become 500, 250, 125, 62, 31, 15, 7, 3, 1. That is ten looks. In general it is the number of halvings, the <b>logarithm</b> with base 2:</p>$$\text{looks} \le \lfloor \log_2 n \rfloor + 1$$
<table class="t"><tr><th>Items</th><th>One after the other, at worst</th><th>By halving, at worst</th></tr><tr><td>1,000</td><td>1,000</td><td>10</td></tr><tr><td>1,000,000</td><td>1,000,000</td><td>20</td></tr><tr><td>1,000,000,000</td><td>1,000,000,000</td><td>30</td></tr></table>
<p>A thousand times as many items cost only ten more looks. This is the same doubling that you met with the bits and with the chips, but this time it works in your favour.</p>`,
  ask:num('A sorted list has 16 items. How many looks does the search by halving need at worst?',5,'log₂ 16 = 4, plus 1.','16, 8, 4, 2, 1.',{mx:{kind:'algo',code:'n ← 16\nc ← 0\nWHILE n >= 1 DO\n n ← n DIV 2\n c ← c + 1\nEND WHILE\nOUTPUT c'}})},
 {h:'How does the work grow?',body:R`<p>Seconds are a bad measure for an algorithm. They depend on the computer, on the language, and on what else is running. The question that lasts is another one: <b>how does the number of steps grow when the problem becomes larger?</b></p>
<p>For this there is the <b>O notation</b>. One looks at the number of steps $f(n)$ for a problem of size $n$, keeps the part that grows fastest, and leaves out fixed factors. From $3 n^2 + 20 n + 5$ remains $O(n^2)$. In exact words: $f(n)$ is $O(g(n))$ if there is a number $c$ so that $f(n) \le c \cdot g(n)$ for all sufficiently large $n$.</p>`,fig:'growth',after:R`<table class="t"><tr><th>Class</th><th>Twice as many items mean</th><th>Example</th></tr><tr><td>O(1)</td><td>the same time</td><td>Fetching an item whose position is known</td></tr><tr><td>O(log n)</td><td>one step more</td><td>Search by halving</td></tr><tr><td>O(n)</td><td>twice the time</td><td>Adding up a list, linear search</td></tr><tr><td>O(n log n)</td><td>a little more than twice</td><td>Good ways of sorting</td></tr><tr><td>O(n²)</td><td>four times the time</td><td>Comparing each with each</td></tr><tr><td>O(2ⁿ)</td><td>the time is squared</td><td>Trying all combinations of n switches</td></tr></table>
<p>You can often read the class from the loops. One loop over all items: O(n). A loop inside a loop: O(n²). A loop that halves: O(log n).</p>
<p>Do not overrate it. For small n the fixed factors decide, and a simple O(n²) algorithm is often quicker and always easier to understand. But data grows. What takes a tenth of a second in a test with 1,000 rows takes a day with a million rows, if it is O(n²).</p>`,
  ask:mc('Each of n friends shakes hands with each of the others. How does the number of handshakes grow?',['O(n)','O(n²)','O(log n)','O(1)'],1,['Each one alone shakes n − 1 hands, and there are n of them.','Correct: n·(n − 1) ÷ 2. The largest part is n².','It grows much faster.','It depends on the number of friends.'])},
 {h:'Sorting, and choosing the right algorithm',body:R`<p>Searching by halving needs a sorted list. How is a list sorted? A simple way: look for the smallest item and put it in front. Then look for the smallest of the rest and put it in the second place, and so on. This is called <b>selection sort</b>.</p>
${MX('algo',R`INPUT list
FOR i ← 1 TO LENGTH(list) - 1
    place ← i
    FOR j ← i + 1 TO LENGTH(list)
        IF list[j] < list[place] THEN
            place ← j
        END IF
    END FOR
    spare ← list[i]
    list[i] ← list[place]
    list[place] ← spare
END FOR
OUTPUT list`)}<p>Invariant: after pass i the first i places hold the i smallest items, in the right order. The number of comparisons is $(n-1) + (n-2) + \ldots + 1 = \frac{n (n-1)}{2}$, so O(n²). You know this sum from lesson 1.</p>
<p>There are better ways. <b>Merge sort</b> divides the list into two halves, sorts each of them in the same way, and puts them together like two piles of sorted cards. It needs O(n log n). For a million items that is about 20 million steps instead of 500,000 million. No sorting that only compares can do better in general. That can be proved.</p>
<h4>How to choose</h4><ul><li>How large will n be, in three years, not in the test?</li><li>How often is the task done? Sorting pays off if there are many searches afterwards.</li><li>Is there already a tested solution? Every language brings a good way of sorting. Use it.</li><li>Take the simplest algorithm that is fast enough. Correct comes before fast.</li></ul>`,
  ask:num('How many comparisons does selection sort need for 20 items?',190,'20 × 19 ÷ 2 = 190.','19 + 18 + … + 1.',{mx:{kind:'algo',code:'OUTPUT 20 * 19 / 2'}})}],
 we:[
 {t:'From the wish to the algorithm',given:'<p>A nurse wants to know on which day the temperature of the refrigerator was above 8 °C for the first time. The list has one value for each day.</p>',
  steps:[['What goes in, what comes out?','In: a list of numbers. Out: a position, or the message that it never happened.'],['Which loop?','We stop at the first hit. So the number of passes is not known: WHILE.'],['Write it.',MX('algo',R`INPUT temps
day ← 1
WHILE day <= LENGTH(temps) AND temps[day] <= 8 DO
    day ← day + 1
END WHILE
IF day > LENGTH(temps) THEN
    OUTPUT "never"
ELSE
    OUTPUT "day", day
END IF`)],['Why this order in the condition?','If day is larger than the length, there is no item to look at. AND does not work out the second part if the first one is already false. So nothing can go wrong.'],['Invariant.','All days before day were at or below 8.'],['Test the ends.','First day too warm: "day 1". Last day: found. None: "never". Empty list: "never".']],
  result:'Six short questions before and after writing. With them, one test is usually enough.'},
 {t:'A trace table finds the mistake',given:R`<p>These steps should find the smallest number of [4, 9, 2, 7]. They give out 7.</p>${MX('algo',R`INPUT list
smallest ← list[1]
FOR i ← 2 TO LENGTH(list)
    IF list[i] < smallest THEN
        smallest ← list[i]
    ELSE
        smallest ← list[i]
    END IF
END FOR
OUTPUT smallest`)}`,
  steps:[['Begin the table.','smallest = 4.'],['i = 2.','list[2] = 9. 9 < 4 is false, so ELSE: smallest = 9. This is the first wrong value.'],['Look at the line that has made it.','In ELSE the new value is taken over, although it is larger.'],['What should happen there?','Nothing. The ELSE part must go.'],['Check.','4, then 9 is ignored, 2 is taken, 7 is ignored. Result: 2.']],
  result:'Do not stare at the result. Look for the first wrong value, and then for the line that has produced it.'},
 {t:'Is there anything twice?',given:'<p>A list of n member numbers should contain no number twice. Compare two ways.</p>',
  steps:[['Each with each.','Two loops, one inside the other: n·(n − 1) ÷ 2 comparisons. O(n²).'],['Sort first.','After sorting, equal numbers stand next to each other. Sorting takes O(n log n), one pass over the neighbours O(n). Together O(n log n).'],['For n = 100.','4,950 comparisons against about 700 + 100. Both take no time.'],['For n = 1,000,000.','500,000 million against about 21 million. With a hundred million steps in a second: 83 minutes against a fifth of a second.'],['The decision.','For a club with 100 members the first way is fine. For a phone company only the second one is.']],
  result:'The better class wins as soon as n is large. The simple way wins as long as it is small.'}],
 cases:[{t:'Case study: a proved algorithm with a hidden mistake',body:R`<p>Binary search is explained in every textbook. It has ten lines, it is proved to be correct, and yet it is easy to get wrong. In 2006 Joshua Bloch, a well-known Java programmer, reported a mistake in his own version. It had been in the standard library of Java, and so on millions of computers, for about nine years. He had taken over the idea from a famous book, whose author had even proved it.</p>
<p>The mistake was in this line:</p>${MX('algo','mid ← (low + high) DIV 2')}<p>In our step language it is right. In mathematics too. But in Java a whole number has 32 bits. The largest one is 2,147,483,647. In a list with more than a thousand million items, <code>low + high</code> can be larger than that. The sum overflows and becomes <b>negative</b>, as you saw in lesson 4. The program then asks for an item at a negative position and stops.</p>
<p>When the library was written, no computer had room for such a list. Later there were such computers, and somebody ran into it.</p><p>The repair:</p>${MX('algo','mid ← low + (high - low) DIV 2')}<p>For numbers it is the same. But no value on the way is larger than <code>high</code>.</p>
<h4>What to learn from it</h4><ul><li>A proof is only as good as its <b>assumptions</b>. The proof assumed numbers without a limit.</li><li>An algorithm can be right and the program wrong. Between them lies the machine.</li><li>Test at the limits: the empty list, one item, and the largest size that is allowed.</li><li>Even experts make mistakes in ten lines. That is why we check one another.</li></ul>`}],
 exp:{t:'Counting steps',aim:'Follow loops over lists, provoke the typical mistakes, and measure how the number of comparisons grows.',tools:['The step language. The page counts every step and every comparison'],theory:'You use the invariants of section 3, the search of section 4 and the classes of section 5.',setup:'Each step is an algorithm of its own. Write down your guess before you run it.',own:{kind:'algo',say:'Here is selection sort. Try a list that is already sorted, and one in reverse order. How many comparisons are there each time?',code:R`INPUT list
FOR i ← 1 TO LENGTH(list) - 1
    place ← i
    FOR j ← i + 1 TO LENGTH(list)
        IF list[j] < list[place] THEN
            place ← j
        END IF
    END FOR
    spare ← list[i]
    list[i] ← list[place]
    list[place] ← spare
END FOR
OUTPUT list`,input:[[9,4,7,1,8,3]]},
  steps:[
  {t:'The largest number of a list.',guess:'How often will largest change?',mix:'algo',code:R`INPUT list
largest ← list[1]
FOR i ← 2 TO LENGTH(list)
    IF list[i] > largest THEN
        largest ← list[i]
    END IF
END FOR
OUTPUT largest`,input:[[12,7,20,9,31]],want:'31. It changes twice: at 20 and at 31.',see:gives('31')},
  {t:'The same with a wrong beginning.',guess:'What comes out for a list of negative numbers?',mix:'algo',code:R`INPUT list
largest ← 0
FOR i ← 1 TO LENGTH(list)
    IF list[i] > largest THEN
        largest ← list[i]
    END IF
END FOR
OUTPUT largest`,input:[[-8,-3,-12]],want:'0, although there is no 0 in the list. The invariant is false from the beginning: 0 is not the largest of the items looked at.',see:gives('0')},
  {t:'One too few.',guess:'Which item is forgotten?',mix:'algo',code:R`INPUT list
total ← 0
FOR i ← 1 TO LENGTH(list) - 1
    total ← total + list[i]
END FOR
OUTPUT total`,input:[[10,20,30]],want:'30 instead of 60. The last item is missing.',see:gives('30')},
  {t:'One too many.',guess:'What will the page say?',mix:'algo',code:R`INPUT list
total ← 0
FOR i ← 1 TO LENGTH(list) + 1
    total ← total + list[i]
END FOR
OUTPUT total`,input:[[10,20,30]],want:'The page stops, because there is no fourth item. In some languages nothing is reported, and the program reads whatever stands behind the list.',see:fails(/Position 4 does not exist/)},
  {t:'Searching for the last of 1,000 numbers, one after the other.',guess:'How many comparisons?',notrace:1,mix:'algo',code:R`list ← []
FOR i ← 1 TO 1000
    ADD i * 3 TO list
END FOR
target ← 3000
FOR i ← 1 TO LENGTH(list)
    IF list[i] = target THEN
        OUTPUT "found at", i
        STOP
    END IF
END FOR`,want:'1,000 comparisons.',see:gives('found at 1000',r=>`found at 1000 after ${r.cmp.toLocaleString('en-US')} comparisons`)},
  {t:'The same by halving.',guess:'How many comparisons now? Three are made in each pass.',notrace:1,mix:'algo',code:R`list ← []
FOR i ← 1 TO 1000
    ADD i * 3 TO list
END FOR
target ← 3000
low ← 1
high ← LENGTH(list)
WHILE low <= high DO
    mid ← (low + high) DIV 2
    IF list[mid] = target THEN
        OUTPUT "found at", mid
        STOP
    END IF
    IF list[mid] < target THEN
        low ← mid + 1
    ELSE
        high ← mid - 1
    END IF
END WHILE`,want:'About 30: ten passes with three comparisons each.',see:gives('found at 1000',r=>`found at 1000 after ${r.cmp} comparisons`)},
  {t:'Halving in a list that is not sorted.',guess:'8 is in the list. Will it be found?',mix:'algo',code:R`INPUT list, target
low ← 1
high ← LENGTH(list)
WHILE low <= high DO
    mid ← (low + high) DIV 2
    IF list[mid] = target THEN
        OUTPUT "found at", mid
        STOP
    END IF
    IF list[mid] < target THEN
        low ← mid + 1
    ELSE
        high ← mid - 1
    END IF
END WHILE
OUTPUT "not in the list"`,input:[[8,3,5,1,9],8],want:'"not in the list". The middle item is 5, so the search goes to the right, and 8 stands on the left. The algorithm does not notice that its condition is not met.',see:gives('not in the list')},
  {t:'Comparing each with each, for 40 and for 80 items.',guess:'How many times as many comparisons are needed for 80?',notrace:1,mix:'algo',code:R`n ← 40
REPEAT
    count ← 0
    FOR i ← 1 TO n
        FOR j ← i + 1 TO n
            count ← count + 1
        END FOR
    END FOR
    OUTPUT n, "items:", count
    n ← n * 2
UNTIL n > 80`,want:'780 and 3,160, about four times as many. Twice as many items, four times the work: that is O(n²).',see:gives('40 items: 780\n80 items: 3160')},
  {t:'Sorting six numbers.',guess:'How many comparisons? Think of 6 × 5 ÷ 2.',mix:'algo',code:R`INPUT list
FOR i ← 1 TO LENGTH(list) - 1
    place ← i
    FOR j ← i + 1 TO LENGTH(list)
        IF list[j] < list[place] THEN
            place ← j
        END IF
    END FOR
    spare ← list[i]
    list[i] ← list[place]
    list[place] ← spare
END FOR
OUTPUT list`,input:[[9,4,7,1,8,3]],want:'[1, 3, 4, 7, 8, 9] after 15 comparisons.',see:gives('[1, 3, 4, 7, 8, 9]',r=>`${r.lines[0]} after ${r.cmp} comparisons`)}],
  ask:[
  mc('In step 2, which first line would be right?',['largest ← -1000000','largest ← list[1]','largest ← LENGTH(list)','largest ← 1'],1,['It works only until somebody has a smaller number.','Correct: then the invariant is true from the beginning.','The length has nothing to do with the values.','For negative numbers it is as wrong as 0.']),
  num('The list of step 6 gets a thousand times as many items: 1,000,000. How many passes does the loop make at worst?',20,'log₂ 1,000,000 is about 19.9, so 19 + 1 = 20.','Ten halvings are a factor of about a thousand.',{mx:{kind:'algo',code:'n ← 1000000\nc ← 0\nWHILE n >= 1 DO\n n ← n DIV 2\n c ← c + 1\nEND WHILE\nOUTPUT c'}}),
  mc('What does step 7 teach about conditions that an algorithm needs?',['The page tests them for you','If they are not met, the result can be wrong without any message','They matter only for long lists','An algorithm must be able to deal with every input'],1,['It did not notice anything.','Correct: the caller must make sure that the list is sorted, or the algorithm must check it.','The list had only five items.','It may set conditions, but they must be known.']),
  num('Going on from step 8: how many comparisons do you expect for 160 items?',12720,'160 × 159 ÷ 2 = 12,720. That is again about four times as many.','n × (n − 1) ÷ 2.',{mx:{kind:'algo',code:'OUTPUT 160 * 159 / 2'}})],
  talk:{q:'Your chief wants a faster server, because comparing all customers with each other takes 40 minutes. The number of customers doubles every year. What do you advise? Use the O notation.',min:40,model:'Comparing each with each is O(n²). If the number of customers doubles, the time becomes four times as long: 160 minutes next year, more than ten hours the year after. A server that is twice as fast gives us only half a year. I advise another algorithm. If the customers are sorted first, equal entries stand next to each other, and one pass is enough. That is O(n log n). With twice as many customers it takes only a little more than twice as long, and it will run in seconds on the old server.'}},
 lab:{tool:'py',preset:'def binary_search(items, target):\n    low, high, steps = 0, len(items) - 1, 0\n    while low <= high:\n        steps += 1\n        mid = (low + high) // 2\n        if items[mid] == target:\n            return mid, steps\n        elif items[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1, steps\n\nnumbers = list(range(0, 2000000, 2))   # one million even numbers\nprint("Found at, steps:", binary_search(numbers, 1999998))\nprint("Linear search would need", numbers.index(1999998) + 1, "comparisons")',steps:['Open the Python laboratory. It holds the same search in a real programming language. Compare it line by line with the step language.','Notice that positions begin at 0 there.','Search for an odd number, which is not in the list, and count the steps.']},
 exs:[{gen:GEN.loop},{gen:GEN.halve},{gen:GEN.scale},{gen:GEN.nested},
  mc('Which list is a good test for an algorithm that finds the largest number?',['[1, 2, 3], because it is easy to check','Several lists: largest first, in the middle, last, one item only, all negative','A list with a million random numbers','Any list, because the algorithm is known to be right'],1,['It tests only one case.','Correct: each of them can uncover another mistake.','Who would check the result?','The steps that you wrote down can still be wrong.']),
  num('An algorithm needs 2·n + 10 steps, another one n². For which whole number n do they need the same for the last time, rounded down?',4,'n = 4: 18 against 16. n = 5: 20 against 25. So up to n = 4 the second one needs fewer steps.','Try n = 3, 4, 5.',{mx:{kind:'algo',code:'n ← 1\nWHILE n * n <= 2 * n + 10 DO\n n ← n + 1\nEND WHILE\nOUTPUT n - 1'}})],exNeed:4,
 work:{t:'Five algorithms for a service company',kind:'mix',brief:R`<p>The company looks after meters, water tanks and customers. Write the steps, try them with <b>Run</b>, and look at the <b>Flowchart</b> that the page draws from them. The hidden tests use lists of other lengths, also very short ones. In the last task the number of comparisons counts.</p>`,set:{pass:70,tasks:[
  {type:'algo',chart:1,q:'<b>From the drawing to the text.</b> A colleague has left only this flowchart. Write the steps for it. INPUT gets a list and a limit.',start:'INPUT list, limit\n',tests:[{input:[[12,7,20,9],8]},{input:[[1,2,3],5]},{input:[[5],5],hide:1},{input:[[],3],hide:1},{input:[[-4,0,9,9],-1],hide:1}],
   sol:'INPUT list, limit\ncount ← 0\nFOR i ← 1 TO LENGTH(list)\n    IF list[i] > limit THEN\n        count ← count + 1\n    END IF\nEND FOR\nOUTPUT count',hints:['The boxes i ← 1, i ≤ LENGTH(list) and i ← i + 1 together are a FOR loop.','Inside the loop there is one question. Its way No does nothing, so there is no ELSE.','Before the loop <code>count ← 0</code>, after the loop <code>OUTPUT count</code>.'],edge:'Look at a list with one item, and at an empty one.'},
  {type:'algo',q:'<b>The coldest day.</b> Give out the smallest value of the list and its position. If it occurs several times, take the first position.',start:'INPUT temps\n',tests:[{input:[[5,3,8,4]]},{input:[[7,2,9,2]],say:'The smallest value occurs twice'},{input:[[-3]],hide:1},{input:[[4,3,2,1]],hide:1},{input:[[0,-5,6,-5]],hide:1}],
   sol:'INPUT temps\nplace ← 1\nFOR i ← 2 TO LENGTH(temps)\n    IF temps[i] < temps[place] THEN\n        place ← i\n    END IF\nEND FOR\nOUTPUT temps[place], place',hints:['It is enough to remember the position. The value stands at this position.','Begin with <code>place ← 1</code>, and look at the items from 2 on.','Use < and not <=. What would happen with <= if the value occurs twice?'],edge:'Look at lists where the smallest value is first, last, or occurs twice.'},
  {type:'algo',q:'<b>A search with a mistake.</b> This search by halving sometimes does not find a number that is in the list. Correct it.',start:'INPUT list, target\nlow ← 1\nhigh ← LENGTH(list)\nplace ← 0\nWHILE low < high AND place = 0 DO\n    mid ← (low + high) DIV 2\n    IF list[mid] = target THEN\n        place ← mid\n    ELSE IF list[mid] < target THEN\n        low ← mid + 1\n    ELSE\n        high ← mid - 1\n    END IF\nEND WHILE\nOUTPUT place',tests:[{input:[[2,4,6,8,10],6]},{input:[[2,4,6,8,10],10],say:'The last item'},{input:[[7],7],hide:1},{input:[[2,4,6,8],1],hide:1},{input:[[1,3,5,7,9,11],7],hide:1},{input:[[],5],hide:1}],
   sol:'INPUT list, target\nlow ← 1\nhigh ← LENGTH(list)\nplace ← 0\nWHILE low <= high AND place = 0 DO\n    mid ← (low + high) DIV 2\n    IF list[mid] = target THEN\n        place ← mid\n    ELSE IF list[mid] < target THEN\n        low ← mid + 1\n    ELSE\n        high ← mid - 1\n    END IF\nEND WHILE\nOUTPUT place',hints:['Step through with [2, 4, 6, 8, 10] and 10. What are low and high when the loop ends?','If low and high are equal, there is still one item between them.','One character in the condition of the loop is missing.'],edge:'What if the list has only one item?'},
  {type:'algo',q:'<b>The longest dry time.</b> The list holds the rain of each day. Give out the largest number of days <b>in a row</b> without rain (0).',start:'INPUT rain\n',tests:[{input:[[0,0,5,0,0,0,2]]},{input:[[3,0,1]]},{input:[[4,5,6]],hide:1},{input:[[0,0,0,0]],hide:1},{input:[[1,0,0]],hide:1},{input:[[0,2,0,2,0,0,2]],hide:1}],
   sol:'INPUT rain\nrun ← 0\nlongest ← 0\nFOR i ← 1 TO LENGTH(rain)\n    IF rain[i] = 0 THEN\n        run ← run + 1\n    ELSE\n        run ← 0\n    END IF\n    IF run > longest THEN\n        longest ← run\n    END IF\nEND FOR\nOUTPUT longest',hints:['You need two names: the length of the present dry time, and the longest one so far.','On a dry day the present length rises by 1. On a rainy day it goes back to 0.','Compare the present length with the longest one <b>in every pass</b>, not only on rainy days.'],edge:'What if the longest dry time is at the end of the list, or if there is none?'},
  {type:'algo',q:'<b>How many can he afford?</b> The prices are sorted from low to high. Give out how many of them are at most as high as the budget. The list is long, so do not look at every price.',start:'INPUT prices, budget\n',tests:[{input:[[10,20,20,35,50],20]},{input:[[10,20,30],5]},{input:[[10,20,30],99],hide:1},{input:[[15],15],hide:1},{input:[[],7],hide:1},{input:[[1,2,2,2,3,3],2],hide:1}],fast:{input:[Array.from({length:1000},(_,i)=>i*2),1501],cmp:30,say:'It works, but with 1,000 prices it is slower than necessary.'},
   sol:'INPUT prices, budget\nlow ← 1\nhigh ← LENGTH(prices)\nWHILE low <= high DO\n    mid ← (low + high) DIV 2\n    IF prices[mid] <= budget THEN\n        low ← mid + 1\n    ELSE\n        high ← mid - 1\n    END IF\nEND WHILE\nOUTPUT high',hints:['Search by halving, but not for an exact value. Look for the border between "affordable" and "too expensive".','If the price in the middle is affordable, all prices before it are too. So go on to the right.','At the end <code>high</code> stands on the last affordable price. How many are there up to this position?'],edge:'Look at a budget below all prices, above all prices, and at equal prices.'}]}},
 mist:[['Beginning the largest value with 0','Wrong for lists of negative numbers','Begin with the first item'],['One pass too many or too few','An item is missing, or a position does not exist','Test the first and the last item, and a list of one'],['low ← mid instead of mid + 1','The loop does not end for some lists','The middle must be thrown away too'],['Halving a list that is not sorted','Items are not found, and there is no message','Sort first, or search one by one'],['Measuring with small lists only','The program is much too slow later','Double n and see by which factor the time grows']],
 fix:[['The result is right except for one list','A special case: empty, one item, or equal items','Step through with exactly this list'],['The loop does not come to an end','Nothing in the loop moves towards the goal','Name the number that should become smaller in each pass'],['It was fast in the test and is slow in practice','A loop inside a loop','Count the comparisons for n and for 2·n']],
 sum:['Sequence, decision and repetition are enough for every algorithm.','A list keeps many values under one name. Loops go through its positions.','An invariant is true before and after each pass. It shows why a loop is right.','A sorted list can be searched by halving: a million items, 20 looks.','The O notation says how the work grows, without fixed factors.','Choose the simplest correct algorithm that is fast enough for the data of the future.'],
 read:[['C. Böhm and G. Jacopini: Flow Diagrams, Turing Machines and Languages with Only Two Formation Rules. Communications of the ACM 9(5) (1966)','https://doi.org/10.1145/355592.365646'],['E. W. Dijkstra: Go To Statement Considered Harmful. Communications of the ACM 11(3) (1968)','https://doi.org/10.1145/362929.362947'],['C. A. R. Hoare: An Axiomatic Basis for Computer Programming. Communications of the ACM 12(10) (1969)','https://doi.org/10.1145/363235.363259'],['D. E. Knuth: Big Omicron and Big Omega and Big Theta. ACM SIGACT News 8(2) (1976)','https://doi.org/10.1145/1008328.1008329'],['J. Bloch: Extra, Extra - Read All About It: Nearly All Binary Searches and Mergesorts are Broken. Google Research (2006)','https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/'],['T. H. Cormen, C. E. Leiserson, R. L. Rivest and C. Stein: Introduction to Algorithms, 4th edition. MIT Press (2022)','https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/'],['J. Bentley: Programming Pearls, 2nd edition. Addison-Wesley (1999)','https://www.informit.com/store/programming-pearls-9780201657883']],
 quiz:[{q:'What is the difference between WHILE and REPEAT … UNTIL?',o:['WHILE is faster','WHILE tests before the pass, REPEAT after it','REPEAT needs a counter','WHILE works only with lists'],a:1,why:['The speed is the same.','Correct: so REPEAT runs at least once.','That is FOR.','Both work with any condition.']},{q:'A sorted list grows from 1,000 to 1,000,000 items. How does the number of looks change when searching by halving?',o:['From 10 to 10,000','From 10 to 20','From 1,000 to 1,000,000','It stays at 10'],a:1,why:['That would be linear growth.','Correct: ten more halvings.','That is the search one by one.','More items need a few more looks.']},{q:'Why is an algorithm with two loops, one inside the other, not always O(n²)?',o:['It always is','The inner loop may run a fixed number of times','Loops do not count','Because O(n²) is only for sorting'],a:1,why:['Think of an inner loop from 1 to 7.','Correct: 7·n steps are O(n).','They are what counts.','It is a measure for every algorithm.']},{q:'What does a trace table help with?',o:['Making an algorithm faster','Finding the first line in which a value is wrong','Drawing a flowchart','Proving that an algorithm is right for every input'],a:1,why:['It does not change the algorithm.','Correct: you play the computer on paper.','For that you do not need values.','It follows one input only.']}],
 kc:check([GEN.loop,GEN.halve,GEN.scale,GEN.nested],POOL),GEN,POOL}})();
if(typeof module!=='undefined')module.exports={CS7};
