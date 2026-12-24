// NAZON CS Lab: course content - Python, lesson 10 (functions and tests). The company, its wages, contributions and tax bands are invented and are not the rules of any country.
const PY10=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const GEN={
 call(rnd){const a=2+rnd(9),b=2+rnd(9),k=2+rnd(4),[c,v,w]=pick(rnd,[[`def f(x):\n    return x * ${k} + 1\n\nprint(f(${a}) + f(${b}))`,a*k+1+b*k+1,`f(${a}) is ${a*k+1}, and f(${b}) is ${b*k+1}.`],[`def f(x):\n    return x + ${k}\n\nprint(f(f(${a})))`,a+2*k,`The inner call gives ${a+k}. With this value the outer one gives ${a+2*k}.`],[`def f(x, y):\n    return x - y\n\nprint(f(${b+10}, y=${a}) + f(y=${b}, x=${a+10}))`,b+10-a+a+10-b,`The first call is ${b+10} − ${a}, the second ${a+10} − ${b}, because the names decide.`],[`def f(x, y=${k}):\n    return x * y\n\nprint(f(${a}) + f(${a}, ${b}))`,a*k+a*b,`Without a second argument y is ${k}: ${a*k}. With ${b} it is ${a*b}.`],[`def f(x):\n    if x > ${b}:\n        return ${k}\n    return x\n\nprint(f(${a}) + f(${b+a}))`,(a>b?k:a)+k,`f(${a}) gives ${a>b?k:a}, and f(${b+a}) gives ${k}, because a return ends the function at once.`]]);return num('What does this program print?',v,`${w} Together: ${v}.`,'Put the arguments in the place of the parameters.',{fig:L(c),py:c})},
 scope(rnd){const a=2+rnd(20),b=2+rnd(20),[c,v,w]=pick(rnd,[[`x = ${a}\n\ndef f():\n    x = ${b}\n\nf()\nprint(x)`,a,'The x inside the function is another name. It disappears when the function ends.'],[`x = ${a}\n\ndef f():\n    return x + ${b}\n\nprint(f())`,a+b,'A function can read a name from outside, if it has none of its own with this name.'],[`def f(x):\n    x = x + ${b}\n    return x\n\nx = ${a}\nf(x)\nprint(x)`,a,'The result of f is not stored. The outer x keeps its value.'],[`def f(x):\n    x = x + ${b}\n    return x\n\nx = ${a}\nx = f(x)\nprint(x)`,a+b,'Here the result gets the name x.'],[`def f(items):\n    items.append(${b})\n\na = [${a}]\nf(a)\nprint(len(a))`,2,'The parameter is a second name for the same list, and append changes the list.']]);return num('What does this program print?',v,`${w} So the output is ${v}.`,'Which names live inside the function, and which outside?',{fig:L(c),py:c})},
 rec(rnd){const n=3+rnd(6),k=1+rnd(4),m=rnd(3),[c,v,w]=[[`def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)\n\nprint(f(${n}))`,n*(n+1)/2,`${Array.from({length:n},(_,i)=>n-i).join(' + ')} + 0`],[`def f(n):\n    if n == 0:\n        return 1\n    return 2 * f(n - 1)\n\nprint(f(${n}))`,2**n,`2 is multiplied ${n} times: 2^${n}`],[`def f(n):\n    if n <= 1:\n        return ${k}\n    return f(n - 1) + f(n - 2)\n\nprint(f(${n-1}))`,(()=>{const F=[k,k];for(let i=2;i<n;i++)F.push(F[i-1]+F[i-2]);return F[n-1]})(),`The values are ${(()=>{const F=[k,k];for(let i=2;i<n;i++)F.push(F[i-1]+F[i-2]);return F.join(', ')})()}`]][m];return num('What does this program print?',v,`${w}. The result is ${v}.`,'Write down f(0), f(1), f(2) … one after the other.',{fig:L(c),py:c})}};
const POOL=[
 mc('def f(x): print(x * 2). What does print(f(5)) show?',['10','10, and None in the next line','None','An error'],1,['The outer print shows something too.','Correct: the function prints 10, but gives back nothing, that is None.','The function itself prints first.','Both calls are allowed.'],{py:'def f(x):\n    print(x * 2)\nprint(f(5))',pyout:'10\nNone'}),
 mc('What happens with the lines after return?',['They run after the function has given its value back','They do not run in this call','They cause an error','They run only once'],1,['return ends the call.','Correct: the function is left at once.','Python allows them, although they are useless.','They do not run at all.']),
 mc('What is the difference between a parameter and an argument?',['None, the two words mean exactly the same thing in Python','The parameter is the name in the definition, the argument the value in the call','The parameter is a number, the argument a text','The argument is given back by the function'],1,['Many people mix them up, but they mean two things.','Correct: def f(x) has the parameter x, and f(5) passes the argument 5.','Both can have any type.','That is the return value.']),
 mc('Why is a function that returns a value easier to test than one that prints it?',['It is shorter','The test can compare the value with the expected one','Printing takes longer than returning, and tests must be fast','Python forbids printing in tests'],1,['Often it is, but that is not the reason.','Correct: assert tax(5000) == 200 needs no human reader.','The time is not the point.','It is allowed.']),
 mc('def add(item, items=[]): items.append(item); return items. What does the second call add(2) give after add(1)?',['[2]','[1, 2]','[]','An error'],1,['The list is not made new for each call.','Correct: the default list is created once, when the function is defined, and all calls share it.','Something has been added.','The call is allowed.'],{py:'def add(item, items=[]):\n    items.append(item)\n    return items\nadd(1)\nprint(add(2))'}),
 mc('Which test finds the fault in def largest(a): best = 0 and then a loop over a?',['assert largest([3, 9, 4]) == 9','assert largest([-5, -2]) == -2','assert largest([0, 7]) == 7','assert largest([1]) == 1'],1,['The faulty version gives 9 as well.','Correct: the faulty version gives 0.','The faulty version gives 7 as well.','The faulty version gives 1 as well.']),
 mc('Which name fits a function that gives back whether a meter is empty?',['meter()','is_empty(meter)','do_it(meter)','check_meter_and_print_result(meter)'],1,['It does not say what comes back.','Correct: the name reads like a question with the answer yes or no.','It says nothing.','It prints, and so it does something else.']),
 mc('What must every recursive function have?',['A loop','A case in which it does not call itself','Two parameters','A global variable that counts the calls'],1,['Recursion takes the place of a loop.','Correct: without a base case the calls never end, and Python stops with a RecursionError.','One is enough.','It is not needed.']),
 mc('All tests of a function pass. What do you know?',['The function is right for all inputs','It is right for the tested inputs','It has no syntax errors, but nothing else','The tests are good'],1,['Tests cannot look at all inputs.','Correct: that is why the choice of the test values matters.','You know more than that.','Good tests are those that would find a mistake.'])];
return{id:'py10',std:2,lang:'py',t:'Functions and tests',level:'Intermediate',mins:120,time:[['Reading and figures',45],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',40]],checked:'24 December 2026',mh:'Mistakes with functions',fh:'Trouble with functions',
 obj:['Write functions with parameters, default values and a return value','Explain which names live inside a call and which outside, and predict side effects','Divide a problem into functions with one task each, and describe them with a docstring','Check functions with assert, and choose tests that find mistakes','Read and write a simple recursive function'],
 proof:[['th:0','th:2','ex:0'],['th:1','ex:1'],['th:3'],['th:4','work'],['th:5','ex:2']],
 pre:[['py5','Decisions and test values at borders'],['py8','Lists, and two names for one list']],
 intro:R`<p>A company with 35 employees works out the wages. The program has grown over three years to 600 lines. The rule for overtime stands in it seven times. When the rule changed in June, five places were corrected. Nobody knew about the other two. Two employees received too little until October.</p><p>What was missing is a way to say something <b>once</b> and use it everywhere. That is a function. It gives a piece of work a name, takes values in, and gives a result back. With functions you can also do something that was hardly possible before: test each part by itself, automatically, as often as you like.</p>`,
 terms:[['Function','A named piece of a program with inputs and a result.'],['Parameter','A name in the definition that stands for an input.'],['Argument','The value that is passed in a call.'],['Return value','What the call gives back. Without return it is None.'],['Local name','A name that exists only during one call.'],['Side effect','Something that a function does besides giving back a value: printing, writing a file, changing a list.'],['Docstring','A text in the first line of a function that says what it does.'],['assert','A statement that stops the program if a condition is not true.'],['Unit test','An automatic test for a single part, such as one function.'],['Recursion','A function calls itself with a smaller problem.']],
 parts:[
 {h:'Say it once, use it everywhere',body:R`${P(R`def power_w(volts, amps):
    return volts * amps

print(power_w(230, 4))
kettle = power_w(230, 8.7)
print(round(kettle), "W")`,'920\n2001 W')}<p><code>def</code> defines a function. The indented block does not run yet. Python only remembers it under the name <code>power_w</code>. It runs when the function is <b>called</b>. Then the <b>parameters</b> <code>volts</code> and <code>amps</code> get the values from the brackets, and <code>return</code> sends the result back. The call takes the place of its result: <code>power_w(230, 4) + 80</code> is 1000.</p>
<h4>return is not print</h4><p>This is the point that most beginners stumble over. <code>print</code> shows something to a person. <code>return</code> gives a value to the program. A function that only prints cannot be used in a further calculation:</p>${PE(R`def power_w(volts, amps):
    print(volts * amps)

total = power_w(230, 4) + 80`,'920',"TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'")}<p>The 920 appears on the screen, but the call itself gives back <code>None</code>. So let functions calculate and return. Print in one place, usually in the main program.</p>
<p><code>return</code> also ends the function at once. With an early return, special cases can be sorted out at the beginning:</p>${P(R`def average(values):
    if not values:
        return None
    return sum(values) / len(values)

print(average([4, 8]), average([]))`,'6.0 None')}`,
  ask:num('def f(a, b): return a - b. What is f(10, 3) * f(3, 1) ?',14,'f(10, 3) is 7 and f(3, 1) is 2. 7 × 2 = 14.','Put the result in the place of each call.',{py:'def f(a, b):\n    return a - b\nprint(f(10, 3) * f(3, 1))'})},
 {h:'Each call has its own names',body:R`<p>Go through this program. When a function is called, a box with its own names appears. When it is finished, the box disappears.</p>`,fig:'run-frames',after:R`<p>Names that get a value inside a function are <b>local</b>. They exist only during this call. <code>overtime</code> and <code>pay</code> both have a name <code>hours</code>, and so has the main program. These are three different names. That is why you can use a function without knowing which names it uses inside.</p>
<p>A function can <b>read</b> a name from outside if it has no local one. That is useful for constants such as <code>NORMAL_HOURS = 45</code>. For everything else, pass the value as a parameter. Then the first line of the function says all that it depends on.</p>
<h4>Side effects</h4><p>A parameter is a name for the object that was passed. Numbers and texts cannot be changed, so the caller is safe. A list can:</p>${P(R`def without_smallest(values):
    values.remove(min(values))
    return values

marks = [40, 75, 60]
print(without_smallest(marks))
print(marks)`,'[75, 60]\n[75, 60]')}<p>The function was supposed to calculate something, and it has also changed the list of the caller. Such a <b>side effect</b> is a trap, because the call does not show it. Work on a copy, <code>sorted(values)[1:]</code>, or say in the name that something is changed.</p>`,
  ask:mc('total = 0, and a function add(x) contains the line total = total + x. What happens at the call add(5)?',['total becomes 5','An UnboundLocalError','total stays 0, without a message','A second total with the value 5 is created outside'],1,['The assignment makes total a local name.','Correct: total is local because of the assignment, and it has no value yet when it is read. Pass it in and return the new one.','Python stops.','Nothing is created outside.'],{py:'total = 0\ndef add(x):\n    total = total + x\ntry:\n    add(5)\nexcept UnboundLocalError as e:\n    print("An", type(e).__name__)'})},
 {h:'Parameters: order, names and default values',body:R`${P(R`def drop_v(length_m, current_a, area_mm2=2.5, rho=0.0225):
    return 2 * rho * length_m * current_a / area_mm2

print(round(drop_v(30, 10), 2))
print(round(drop_v(30, 10, 4), 2))
print(round(drop_v(current_a=10, length_m=30, area_mm2=6), 2))`,'5.4\n3.37\n2.25')}<p>Without names the arguments are given in order. With names the order does not matter, and the call explains itself. A parameter with <code>=</code> has a <b>default value</b>, which is used if nothing is given. Parameters with a default stand at the end.</p>
<p>Use names in the call when it is not obvious what a value means. <code>drop_v(30, 10, 4)</code> makes the reader guess. <code>drop_v(30, 10, area_mm2=4)</code> does not.</p>
<h4>A trap with default values</h4>${P(R`def log(entry, entries=[]):
    entries.append(entry)
    return entries

print(log("pump on"))
print(log("pump off"))`,"['pump on']\n['pump on', 'pump off']")}<p>The default list is created <b>once</b>, when <code>def</code> runs, and not at every call. So all calls share the same list. The usual remedy is None as the default:</p>${P(R`def log(entry, entries=None):
    if entries is None:
        entries = []
    entries.append(entry)
    return entries

print(log("pump on"), log("pump off"))`,"['pump on'] ['pump off']")}
<h4>Several results</h4><p>A function can give back several values as a tuple: <code>return hours, minutes</code>. The caller takes them apart: <code>h, m = split_minutes(135)</code>.</p>`,
  ask:mc('def fee(amount, rate=0.02, least=1): … Which call uses 3% and the usual least fee?',['fee(500, 3)','fee(500, 0.03)','fee(500, least=0.03)','fee(rate=500, amount=0.03)'],1,['That is a rate of 300%.','Correct: the second parameter is rate, and least keeps its default.','Then the rate stays at 2%.','Amount and rate have been exchanged.'])},
 {h:'One function, one task',body:R`<p>How do you find the functions for a problem? Describe what has to be done in three or four sentences. Each verb is a candidate. "<b>Work out</b> the gross pay, <b>take off</b> the pension, <b>calculate</b> the tax, <b>print</b> the pay slip."</p>${P(R`NORMAL_HOURS = 45

def gross_pay(hours, rate_k):
    """Return the weekly pay. Hours above 45 count one and a half times."""
    extra = max(0, hours - NORMAL_HOURS)
    return (hours - extra) * rate_k + extra * rate_k * 1.5

def pension(gross_k, percent=5):
    """Return the contribution to the pension."""
    return gross_k * percent / 100

gross = gross_pay(50, 20)
print(gross, pension(gross), gross - pension(gross))`,'1050.0 52.5 997.5')}<p>The text in three quotes is the <b>docstring</b>. It says what comes back, and in which unit. <code>help(gross_pay)</code> shows it. A person who uses the function should not have to read its lines.</p>
<h4>How to recognise a good function</h4><ul><li>You can say in <b>one sentence without "and"</b> what it does.</li><li>It depends only on its parameters and on constants.</li><li>It returns something or it does something, but not both.</li><li>It fits on the screen, usually with fewer than 20 lines.</li></ul>
<h4>What does a function hide?</h4><p>In 1972 David Parnas asked by what rule a program should be divided. The obvious answer was: along the steps of the work. His answer was: along the <b>decisions that are likely to change</b>. The rule for overtime can change. So exactly one function knows it, and everybody else asks this function. If the company of the introduction had worked like this, one line would have been corrected in June.</p>`,
  ask:mc('A function reads a file, calculates the wages, sends messages and deletes the file. What is the main problem?',['It is too slow','No part of it can be used or tested by itself','It has no parameters','Functions must not read files at all'],1,['The speed is not the problem.','Correct: whoever wants to test the calculation also sends messages and deletes a file. Make four functions of it.','It may have some.','They may, but then they should do only that.'])},
 {h:'Functions that test functions',body:R`<p><code>assert</code> checks a condition. If it is true, nothing happens. If not, the program stops with an AssertionError. So a test can be written down once and run after each change:</p>${P(R`def discount(total_k):
    """Return the discount: 5 % from K 1000, 10 % from K 5000."""
    if total_k >= 5000:
        return total_k * 0.10
    if total_k >= 1000:
        return total_k * 0.05
    return 0

def test_discount():
    assert discount(999) == 0
    assert discount(1000) == 50
    assert round(discount(4999), 2) == 249.95
    assert discount(5000) == 500
    assert discount(0) == 0

test_discount()
print("All tests passed")`,'All tests passed')}<p>The expected values were worked out by hand. The borders 1000 and 5000 are there, as you learned in lesson 5. One line needs <code>round</code>: 4999 × 0.05 is stored as 249.95000000000002, and == would say no. This is lesson 3 in practice.</p>
<h4>Is this a good test?</h4><p>A test that passes is good news only if it <b>would have failed</b> for a wrong function. Find out by planting a mistake: write <code>&gt;</code> instead of <code>&gt;=</code> and see whether a test notices it. Then exchange the two ifs. Then return the total without the discount. If a wrong version passes all tests, a test is missing. This method is called <b>mutation testing</b>. You use it in the assignment.</p>
<p>Edsger Dijkstra put the limits of testing in one sentence in 1970: program testing can show the presence of bugs, but never their absence.</p>
<h4>First the test, then the function</h4><p>Many programmers write the tests <b>first</b>. This forces them to decide what should happen for 0, for the border and for an empty list, before they are in love with their own solution. In larger projects a tool such as <code>unittest</code> or <code>pytest</code> collects all tests and runs them with one command.</p>`,
  ask:mc('A function is_leap(year) contains only return year % 4 == 0. Which test shows that this is not enough?',['assert is_leap(2024)','assert not is_leap(2023)','assert not is_leap(1900)','assert is_leap(2000)'],2,['The faulty function passes this test.','The faulty function passes this test.','Correct: 1900 can be divided by 4, but was not a leap year.','The faulty function passes this test.'])},
 {h:'A function that calls itself',body:R`<p>A folder holds files and other folders. How large is it altogether? The size of a folder is the size of its files plus the sizes of its folders. The word "folder" is explained with the word "folder". This is not a circle, because the inner folders are smaller, and at some time one of them holds only files.</p>${P(R`def size(folder):
    total = 0
    for item in folder.values():
        if isinstance(item, dict):
            total = total + size(item)
        else:
            total = total + item
    return total

photos = {"a.jpg": 300, "b.jpg": 250}
disk = {"plan.pdf": 120, "photos": photos, "work": {"old": {"x": 10}}}
print(size(disk))`,'680')}<p>A function that calls itself is <b>recursive</b>. It needs two things:</p><ol><li>a <b>base case</b> in which it does not call itself. Here it is a folder without folders.</li><li>a step in which the problem becomes <b>smaller</b> in every call.</li></ol>
<p>This is the same thought as the loop variant of lesson 7. Every call has its own box with local names, so the inner <code>total</code> does not disturb the outer one.</p>
<p>In mathematics such definitions are usual, for example for the factorial: $0! = 1$ and $n! = n \cdot (n-1)!$. For simple rows of numbers a loop is just as good and quicker. Recursion is at its best when the <b>data</b> are nested: folders, family trees, the parts of a machine that consist of parts.</p>
<p>If the base case is missing, the calls pile up. After about 1,000 of them Python stops with a <code>RecursionError</code>.</p>`,
  ask:num('def f(n): if n == 1: return 1, otherwise return n * f(n - 1). What is f(4)?',24,'4 × f(3) = 4 × 3 × f(2) = 4 × 3 × 2 × 1 = 24.','Replace each call by its result, from the inside to the outside.',{py:'def f(n):\n    if n == 1:\n        return 1\n    return n * f(n - 1)\nprint(f(4))'})}],
 we:[
 {t:'From a formula to a tested function',given:'<p>The monthly tax of an invented country: the first K4,000 are free, the part from 4,000 to 7,000 costs 20%, the part above that 30%. Write a function and its tests.</p>',
  steps:[['First the tests, by hand.','0 gives 0. 4,000 gives 0. 5,000 gives 200. 7,000 gives 600. 10,000 gives 600 + 900 = 1,500.'],['The idea.','Each band takes only the part of the income that lies in it.'],['Write it.',P(R`BANDS = [(4000, 0), (7000, 20), (float("inf"), 30)]

def tax(income_k):
    """Return the monthly tax for an income, band by band."""
    result = 0
    lower = 0
    for upper, percent in BANDS:
        part = max(0, min(income_k, upper) - lower)
        result = result + part * percent / 100
        lower = upper
    return result

for income, expected in [(0, 0), (4000, 0), (5000, 200), (7000, 600), (10000, 1500)]:
    assert tax(income) == expected, income
print("passed")`,'passed')],['What does the last part of the assert do?','If the test fails, the income is shown in the message. Then you know which case it was.'],['Why a table of bands?','When the bands change, only the table changes. The calculation stays as it is.']],
  result:'The rule stands in one place, as data. The function works with any number of bands.'},
 {t:'Why does this print None?',given:R`${L(R`def full_name(first, last):
    name = first + " " + last

print(full_name("Mary", "Phiri"))`)}`,
  steps:[['What does the function do?','It creates a local name with the value "Mary Phiri".'],['What does it give back?','Nothing. There is no return, so the call gives None.'],['Why does <code>print(name)</code> outside not work either?','name is local. After the call it no longer exists.'],['Repair.',P(R`def full_name(first, last):
    return first + " " + last

print(full_name("Mary", "Phiri"))`,'Mary Phiri')]],
  result:'None in an output is almost always a missing return, or the result of append or sort.'},
 {t:'Take a long program apart',given:R`<p>This program works. But the calculation cannot be tested, and nothing in it can be used again.</p>${L(R`text = input("Minutes: ")
if text.isdigit():
    m = int(text)
    if m < 60:
        print(m, "min")
    else:
        print(m // 60, "h", m % 60, "min")
else:
    print("Not a number")`)}`,
  steps:[['Which parts are there?','Reading and checking, turning minutes into a text, printing.'],['Which part is the core?','The text. It should become a function that returns it.'],['Write it.',P(R`def duration(minutes):
    """Return minutes as a text such as '2 h 15 min'."""
    if minutes < 60:
        return f"{minutes} min"
    return f"{minutes // 60} h {minutes % 60} min"

assert duration(59) == "59 min"
assert duration(60) == "1 h 0 min"
assert duration(135) == "2 h 15 min"

text = input("Minutes: ")
print(duration(int(text)) if text.isdigit() else "Not a number")`,'Minutes: 135\n2 h 15 min',{input:['135']})],['What has been gained?','Three tests run at every start. And duration can be used in a report, in a message or on a web page.']],
  result:'Reading and printing stand at the edge, the calculation in the middle. This division fits almost every program.'}],
 cases:[{t:'Case study: the rule that stood in seven places',body:R`<p class="note">Invented, but every company with old programs has a story like this.</p><p>The wages program of the introduction was written by three people one after the other. Each of them needed the overtime somewhere: for the pay slip, for the list to the bank, for the annual report, for the holiday pay. Each one copied the lines from the last program and adapted them.</p>${L(R`# in the pay slip
if h > 45: w = 45 * r + (h - 45) * r * 1.5

# in the list for the bank
wage = min(h, 45) * r + max(h - 45, 0) * 1.5 * r

# in the holiday pay
p = r * h if h < 45 else r * 45 + 1.5 * r * (h - 45)`)}<p>In June the limit was lowered to 44 hours. A search for "45" found five places. In the holiday pay the number had been written as <code>WEEK * 9</code>, and in the annual report it came from a spreadsheet.</p>
<p>From July on, the pay slip and the bank list no longer agreed for two employees. The accountant thought that it was a rounding error, because the difference was small.</p>
<h4>The repair</h4><ol><li>One function <code>gross_pay(hours, rate_k)</code> with one constant <code>NORMAL_HOURS</code>.</li><li>Nine tests with values worked out by hand: 0, 43, 44, 45, 60 hours and some with half hours.</li><li>Every other place calls the function. Each replacement was followed by a run of all tests and a comparison with the last three months.</li><li>A new rule for the team: whoever copies more than three lines writes a function instead.</li></ol>
<p>The repair took two days. The search for the money that had not been paid, the letters and the apologies took three weeks.</p>`}],
 exp:{t:'What goes in and what comes out',aim:'Observe return values, local names and side effects, and find out which tests notice a wrong function.',tools:['This page. Python runs in your browser, about 6 MB the first time'],theory:'You use the difference between print and return, the box of local names, and the idea of planted mistakes.',setup:'Each step is a program of its own. "Step through" shows a box for each call.',own:{say:'Here are the wages of the company.',py:R`def gross_pay(hours, rate_k):
    """Return the weekly pay with overtime above 45 hours."""
    extra = max(0, hours - 45)
    return (hours - extra) * rate_k + extra * rate_k * 1.5

for hours in [40, 45, 50]:
    print(hours, gross_pay(hours, 20))`},
  steps:[
  {t:'A function without return.',guess:'How many lines will appear, and what stands in the last one?',py:R`def double(x):
    print(x * 2)

result = double(4)
print(result)`,want:'8 and None. The function prints, but gives nothing back.',see:lines('8\nNone')},
  {t:'Definition and call.',guess:'In which order will the letters appear?',py:R`def show():
    print("B")

print("A")
show()
print("C")`,want:'A B C. The definition alone prints nothing.',see:lines('A\nB\nC')},
  {t:'The same name inside and outside.',guess:'What will the last line show?',py:R`x = 1

def change():
    x = 99
    return x

print(change())
print(x)`,want:'99 and 1. The x inside the function is a name of its own.',see:lines('99\n1')},
  {t:'A list as an argument.',guess:'Will marks change?',py:R`def best_two(values):
    values.sort(reverse=True)
    return values[:2]

marks = [40, 75, 60]
print(best_two(marks))
print(marks)`,want:'Yes. sort() changes the list of the caller. With sorted(values) it would stay as it was.',see:lines('[75, 60]\n[75, 60, 40]')},
  {t:'The default list that remembers.',guess:'What will the second call give?',py:R`def log(entry, entries=[]):
    entries.append(entry)
    return entries

log("a")
print(log("b"))`,want:"['a', 'b']. The default list was created only once.",see:lines("['a', 'b']")},
  {t:'Do these tests notice the mistake? The function says > instead of >=.',guess:'Will "passed" appear?',py:R`def discount(total):
    if total > 1000:
        return total * 0.05
    return 0

assert discount(500) == 0
assert discount(2000) == 100
print("passed")`,want:'It appears. Both tests are far away from the border, so the mistake is not noticed.',see:lines('passed')},
  {t:'The same with a test at the border.',py:R`def discount(total):
    if total > 1000:
        return total * 0.05
    return 0

assert discount(500) == 0
assert discount(1000) == 50, "border"
print("passed")`,want:'An AssertionError with the word "border". Now the test does its job.',see:stops('AssertionError','')},
  {t:'Recursion with a counter.',py:R`def factorial(n, depth=0):
    print("  " * depth + f"factorial({n})")
    if n <= 1:
        return 1
    return n * factorial(n - 1, depth + 1)

print(factorial(4))`,want:'Four calls, each inside the last one, and then 24.',see:lines('factorial(4)\n  factorial(3)\n    factorial(2)\n      factorial(1)\n24',()=>'4 nested calls, result 24')},
  {t:'A recursion without a base case.',guess:'What will happen?',notrace:1,py:R`def endless(n):
    return n + endless(n + 1)

print(endless(1))`,want:'A RecursionError after about 1,000 calls.',see:stops('RecursionError','')}],
  ask:[mc('Which change repairs step 4 without a change in the main program?',['return values','sorted(values, reverse=True)[:2] instead of the two lines','values = [] at the beginning of the function','marks = best_two(marks)'],1,['The list would still be changed.','Correct: sorted builds a new list, and the caller keeps the old one.','Then there would be nothing left to sort.','That is a change in the main program.']),
   mc('Why did the tests of step 6 pass although the function is wrong?',['assert ignores small mistakes','No test uses the value at which right and wrong differ','Because discount is called only twice','Because 0 counts as false'],1,['assert is exact.','Correct: only at exactly 1,000 do > and >= give different answers.','The number is not the problem, but the choice.','That has nothing to do with it.']),
   num('How many calls of factorial does factorial(10) cause, the first one included?',10,'n goes from 10 down to 1. These are 10 calls.','Each call has a smaller n. At which one does it stop?',{py:'def f(n):\n    return 1 if n <= 1 else 1 + f(n - 1)\nprint(f(10))'}),
   mc('In step 3 the caller wants to have the 99 in x. What must be written?',['change()','x = change()','return x','print(change())'],1,['The result is thrown away.','Correct: the return value gets the name x.','return is allowed only inside a function.','It is shown but not stored.'])],
  talk:{q:'"I test my program by running it and looking at the output." Give two reasons why automatic tests with assert are better, and one thing that they cannot do.',min:35,model:'First, a person looks carefully the first time and hardly at all the twentieth time. An assert compares exactly, each time. Second, the tests can be run after every change in a second, so a mistake is noticed on the same day and one knows which function it is in. In addition, the expected value is written down before, and not judged by whether it looks right. What they cannot do: they show nothing about cases that nobody thought of, and they do not notice if the rule itself was misunderstood.'}},
 lab:{tool:'py',preset:R`def gross_pay(hours, rate_k):
    """Return the weekly pay with overtime above 45 hours."""
    extra = max(0, hours - 45)
    return (hours - extra) * rate_k + extra * rate_k * 1.5

assert gross_pay(45, 20) == 900
assert gross_pay(47, 20) == 960
print(gross_pay(50, 20))`,steps:['Plant a mistake in the function and see whether a test notices it.','Press "Step through" and watch the box of each call.','Write <code>net_pay(gross_k)</code> that takes off 5% pension and uses gross_pay.','Write a recursive function that adds up the digits of a number: <code>n % 10 + digits(n // 10)</code>.']},
 exs:[{gen:GEN.call},{gen:GEN.scope},{gen:GEN.rec},
  mc('Which function is the easiest to test?',['One that reads the time of day and prints a greeting','One that takes the hour as a parameter and returns the greeting','One that takes the hour with input() and returns the greeting','One that takes the hour and prints the greeting'],1,['The result depends on when the test runs.','Correct: the same input always gives the same output, and it can be compared.','Somebody has to type during the test.','The output must be caught before it can be compared.']),
  word('What does this program print?',['3 1'],'185 // 60 = 3. The rest is 185 % 60 = 5, and 5 // 5 = 1. The two values are taken apart into hours and fives.','The function gives back two values.',{fig:L(R`def parts(minutes):
    return minutes // 60, minutes % 60 // 5

hours, fives = parts(185)
print(hours, fives)`),py:R`def parts(minutes):
    return minutes // 60, minutes % 60 // 5

hours, fives = parts(185)
print(hours, fives)`}),
  num('Three versions of a function are wrong. Test A finds versions 1 and 2, test B finds 2 and 3, test C finds only 2. What is the smallest number of tests that finds all three?',2,'A and B together find 1, 2 and 3. No single test finds all of them.','Which test is needed for version 1, and which for version 3?')],exNeed:5,
 work:{t:'The wages of a small company',kind:'py',brief:'<p>The company, its contributions and its tax are invented. From now on you hand in <b>functions</b>. The page calls them with many values. They must <b>return</b> their result and not print it. Every function needs a docstring, because it counts for the marks for a clear program.</p>',set:{pass:70,tasks:[
  {q:R`<p>Write <code>gross_pay(hours, rate_k)</code>. Up to 45 hours count normally, the hours above that one and a half times.</p>`,start:R`def gross_pay(hours, rate_k):
    """Return ..."""
`,sol:R`NORMAL_HOURS = 45

def gross_pay(hours, rate_k):
    """Return the weekly pay in kwacha. Hours above 45 count 1.5 times."""
    extra = max(0, hours - NORMAL_HOURS)
    return (hours - extra) * rate_k + extra * rate_k * 1.5`,doc:1,tests:[{run:'gross_pay(40, 20)'},{run:'gross_pay(50, 20)'},{hide:1,run:'gross_pay(45, 33)'},{hide:1,run:'gross_pay(0, 20)'},{hide:1,run:'[gross_pay(h / 4, 17.5) for h in range(0, 280)]'}],hints:['How many hours are above 45? It must never be negative.','max(0, hours - 45) gives 0 for everybody who works less.','The normal hours are hours minus the extra ones.'],edge:'Half and quarter hours exist too.'},
  {q:R`<p>Write <code>tax(income_k)</code> for this invented tax: the first K4,000 are free, the part from 4,000 to 7,000 costs 20%, the part above 7,000 costs 30%. A negative income gives 0.</p>`,start:R`def tax(income_k):
    """Return ..."""
`,sol:R`def tax(income_k):
    """Return the monthly tax in kwacha, calculated band by band."""
    if income_k <= 4000:
        return 0
    if income_k <= 7000:
        return (income_k - 4000) * 0.20
    return 3000 * 0.20 + (income_k - 7000) * 0.30`,doc:1,tests:[{run:'tax(3500)'},{run:'tax(5000)'},{run:'tax(10000)'},{hide:1,run:'tax(4000), tax(7000)'},{hide:1,run:'tax(-50)'},{hide:1,run:'[tax(x) for x in range(0, 20001, 250)]'}],hints:['Work out 5,000 and 10,000 by hand first: 200 and 1,500.','An early return for each band makes the function short.','For 10,000: 3,000 × 20% + 3,000 × 30%.'],edge:'Put 7,000 into both formulas. Do they give the same?'},
  {q:R`<p>Write <code>payslip(name, hours, rate_k, pension_percent=5)</code>. It returns a dictionary with the keys <code>name</code>, <code>gross</code>, <code>pension</code> and <code>net</code>. The amounts are rounded to two digits. Use the function <code>gross_pay</code> that is given.</p><pre class="code">payslip("Mary", 50, 20)
{'name': 'Mary', 'gross': 1050.0, 'pension': 52.5, 'net': 997.5}</pre>`,start:R`def gross_pay(hours, rate_k):
    """Return the weekly pay in kwacha. Hours above 45 count 1.5 times."""
    extra = max(0, hours - 45)
    return (hours - extra) * rate_k + extra * rate_k * 1.5

`,sol:R`def gross_pay(hours, rate_k):
    """Return the weekly pay in kwacha. Hours above 45 count 1.5 times."""
    extra = max(0, hours - 45)
    return (hours - extra) * rate_k + extra * rate_k * 1.5

def payslip(name, hours, rate_k, pension_percent=5):
    """Return the pay slip as a dictionary with amounts in kwacha."""
    gross = gross_pay(hours, rate_k)
    pension = gross * pension_percent / 100
    return {"name": name, "gross": round(gross, 2),
            "pension": round(pension, 2), "net": round(gross - pension, 2)}`,doc:1,tests:[{run:'payslip("Mary", 50, 20)'},{run:'payslip("John", 40, 18.5, 10)'},{hide:1,run:'payslip("Ruth", 0, 20)'},{hide:1,run:'payslip("Peter", 46.5, 23.35, pension_percent=0)'},{hide:1,run:'payslip(rate_k=31, hours=60, name="Esther")'}],must:[['call:gross_pay','Call gross_pay. The rule for overtime should stand in one place only.']],hints:['First give the result of gross_pay a name.','return {"name": name, "gross": round(gross, 2), …}','The parameter with a default value stands at the end: pension_percent=5'],edge:'The names of the parameters must be exactly those of the task, because a call can use them.'},
  {q:R`<p>Now you are the tester. A function <code>discount(total_k)</code> should give 0 below K1,000, 5% of the total from K1,000, and 10% from K5,000. Write <code>check(discount)</code> with several <code>assert</code> statements. It gets a version of the function. The right version must pass, and wrong versions must be stopped by an assert.</p><pre class="code">def check(discount):
    """Stop with an AssertionError if discount is wrong."""
    assert discount(2000) == 100
    ...</pre>`,start:R`def check(discount):
    """Stop with an AssertionError if discount is wrong."""
    assert discount(2000) == 100
`,sol:R`def check(discount):
    """Stop with an AssertionError if discount is wrong."""
    assert discount(0) == 0
    assert discount(999) == 0
    assert discount(1000) == 50
    assert discount(2000) == 100
    assert round(discount(4999), 2) == 249.95
    assert discount(5000) == 500
    assert discount(10000) == 1000`,doc:1,tests:[{say:'the right version passes',run:'def good(t):\n    return t * 0.10 if t >= 5000 else t * 0.05 if t >= 1000 else 0\ntry:\n    check(good)\n    r = "passed"\nexcept AssertionError:\n    r = "stopped"\nr'},{say:'a version with > instead of >= at 1,000 is stopped',run:'def bad(t):\n    return t * 0.10 if t >= 5000 else t * 0.05 if t > 1000 else 0\ntry:\n    check(bad)\n    r = "passed"\nexcept AssertionError:\n    r = "stopped"\nr'},{say:'a version that tests 1,000 first, so that 10% is never given, is stopped',run:'def bad(t):\n    return t * 0.05 if t >= 1000 else 0\ntry:\n    check(bad)\n    r = "passed"\nexcept AssertionError:\n    r = "stopped"\nr'},{hide:1,run:'def bad(t):\n    return t * 0.10 if t > 5000 else t * 0.05 if t >= 1000 else 0\ntry:\n    check(bad)\n    r = "passed"\nexcept AssertionError:\n    r = "stopped"\nr'},{hide:1,run:'def bad(t):\n    return t * 0.10 if t >= 5000 else t * 0.05\ntry:\n    check(bad)\n    r = "passed"\nexcept AssertionError:\n    r = "stopped"\nr'},{hide:1,run:'def bad(t):\n    return 250 + (t - 5000) * 0.10 if t >= 5000 else t * 0.05 if t >= 1000 else 0\ntry:\n    check(bad)\n    r = "passed"\nexcept AssertionError:\n    r = "stopped"\nr'}],must:[['assert','Use assert.']],hints:['At which totals do > and >= give different answers? (Compare amounts with round(…, 2), or take totals that give whole kwacha.)','You need at least one value in each of the three ranges, and the two borders.','What would a version give that forgets the first range, for a total of 500 or 999?'],edge:'A wrong version has slipped through. Look at the values just below and exactly at both borders.'},
  {q:R`<p>Two functions have side effects that nobody expects. Repair both.</p><ul><li><code>with_bonus(wages, bonus_k)</code> should return a new list and leave the old one alone.</li><li><code>note(entry, book=None)</code> should add an entry to the given list and return it. Without a list it should begin a <b>new</b> one at each call.</li></ul>`,start:R`def with_bonus(wages, bonus_k):
    """Return the wages with the bonus added to each."""
    for i in range(len(wages)):
        wages[i] += bonus_k
    return wages

def note(entry, book=[]):
    """Add an entry to the book and return the book."""
    book.append(entry)
    return book`,sol:R`def with_bonus(wages, bonus_k):
    """Return a new list with the bonus added to each wage."""
    return [wage + bonus_k for wage in wages]

def note(entry, book=None):
    """Add an entry to the book and return the book. Without a book, begin a new one."""
    if book is None:
        book = []
    book.append(entry)
    return book`,doc:1,tests:[{say:'with_bonus([900, 1050], 100)',run:'with_bonus([900, 1050], 100)'},{say:'after the call the old list is unchanged',run:'w = [900, 1050]\nwith_bonus(w, 100)\nw'},{say:'note("a") and then note("b") give two separate books',run:'note("a")\nnote("b")'},{hide:1,run:'b = ["x"]\nnote("y", b)\nb'},{hide:1,run:'b = []\nnote("y", b)\nb'},{hide:1,run:'with_bonus([], 5)'}],hints:['A comprehension builds a new list by itself.','When is the default list created, and how often?','if book is None: book = []'],edge:'If somebody passes an empty list, the entry must go into exactly this list. So test for None, and not whether the book is empty.'}]}},
 mist:[['print instead of return','The value is shown, but cannot be used. The call gives None','return, and print outside'],['The result of the call is not stored','The calculation is lost','x = f(x)'],['A list as a default value','All calls share it','None as the default'],['A function does several things','It cannot be tested or used by itself','One task in one sentence without "and"'],['Tests only with comfortable values','Wrong versions pass','Borders, empty lists, zero']],
 fix:[["TypeError: f() missing 1 required positional argument",'An argument is missing in the call','Compare the call with the first line of the function'],['UnboundLocalError','A name gets a value inside the function but is read before','Pass it as a parameter'],["TypeError: unsupported operand type(s) … 'NoneType'",'A function without return is used in a calculation','Look for the missing return, also in one of the branches'],['RecursionError: maximum recursion depth exceeded','The base case is missing or is never reached','Does the problem become smaller in each call?']],
 kc:check([GEN.call,GEN.scope,GEN.rec],POOL),
 sum:['def defines a function, the call runs it. return gives a value back and ends the call.','Names inside a function are local. A list that is passed can be changed, so work on a copy.','Default values stand at the end. Never use a list as a default value.','A good function has one task, a name that says it, and a docstring.','assert compares with values worked out by hand. A test is good if it stops a wrong version.','A recursive function needs a base case and a problem that becomes smaller.'],
 read:[['Python Software Foundation: Defining Functions, The Python Tutorial, chapter 4 (documentation)','https://docs.python.org/3/tutorial/controlflow.html#defining-functions'],['Python Software Foundation: unittest, Unit testing framework (documentation)','https://docs.python.org/3/library/unittest.html'],['D. Goodger and G. van Rossum: PEP 257, Docstring Conventions (2001)','https://peps.python.org/pep-0257/'],['D. L. Parnas: On the Criteria To Be Used in Decomposing Systems into Modules. Communications of the ACM 15(12) (1972)','https://doi.org/10.1145/361598.361623'],['E. W. Dijkstra: Notes on Structured Programming, EWD249 (1970)','https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD249/EWD249.html'],['R. A. DeMillo, R. J. Lipton and F. G. Sayward: Hints on Test Data Selection: Help for the Practicing Programmer. Computer 11(4) (1978)','https://doi.org/10.1109/C-M.1978.218136'],['A. B. Downey: Think Python, 3rd edition, chapters 3 and 6. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap06.html']],
 quiz:[
 {q:'def g(x): x + 1. What is g(4)?',o:['5','None','4','An error'],a:1,why:['The sum is calculated but not given back.','Correct: there is no return.','The argument is not given back either.','The line is allowed, although it is useless.']},
 {q:'Why is def f(items=[]): dangerous?',o:['Lists are not allowed as parameters','All calls without an argument share one list','The list is copied at every call, and that takes long','items cannot be read inside the function'],a:1,why:['They are allowed.','Correct: the default is created once, at the definition.','Nothing is copied.','It can be read.']},
 {q:'What did Parnas suggest in 1972 as the rule for dividing a program?',o:['Each part has the same length','Each part hides a decision that may change','Each part corresponds to one step of the work, in the order of time','Each programmer writes one part'],a:1,why:['The length is not the criterion.','Correct: then a change concerns only one part.','That was the usual way that he criticised.','That follows from the division, but is not its rule.']},
 {q:'A test suite passes for the right function and for a function with a planted mistake. What follows?',o:['The mistake is harmless','A test is missing','The right function is wrong as well','assert does not work with functions'],a:1,why:['Perhaps it is only not covered.','Correct: the tests do not contain a value at which the two versions differ.','That does not follow.','It does.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY10};
