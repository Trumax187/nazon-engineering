// NAZON CS Lab: course content - Python, lesson 2 (variables, types, conversion, input). The kiosk and its prices are invented. The case study follows the report of the Mishap Investigation Board of NASA, 10 November 1999.
const PY2=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const GEN={
 trace(rnd){const a=2+rnd(9),b=2+rnd(9),k=2+rnd(5),v=pick(rnd,[`a = ${a}\nb = ${b}\na = a + b\nb = a - b\nprint(b)`,`a = ${a}\nb = a + ${k}\na = ${b}\nprint(b)`,`a = ${a}\na = a * ${k}\na = a - ${b}\nprint(a)`,`a = ${a}\nb = ${b}\na = b\nb = a\nprint(a + b)`,`a = ${a}\nb = a\na = a + ${k}\nprint(a * b)`]),X={a:0,b:0};v.split('\n').slice(0,-1).forEach(l=>{const[n,e]=l.split(' = ');X[n]=new Function('a','b','return '+e)(X.a,X.b)});const e=/print\((.*)\)/.exec(v)[1],r=new Function('a','b','return '+e)(X.a,X.b);return num('What does this program print?',r,`At the end a is ${X.a}${/b/.test(v)?` and b is ${X.b}`:''}, so ${e} gives ${r}. A name always holds the last value that it got.`,'Make a small table with a column for each name, and strike out old values.',{fig:L(v),py:v})},
 type(rnd){const a=2+rnd(8),b=2+rnd(8),[e,t]=pick(rnd,[[`${a} + ${b}`,'int'],[`${a} / ${b}`,'float'],[`"${a}" + "${b}"`,'str'],[`${a} > ${b}`,'bool'],[`${a} * ${b}.0`,'float'],[`int("${a}${b}")`,'int'],[`str(${a}) * ${b}`,'str'],[`float("${a}") + ${b}`,'float'],[`int(${a}.${b})`,'int'],[`${a}${b} == "${a}${b}"`,'bool'],[`"${a} kg"`,'str']]),W={int:'It is a whole number.',float:'It is a number with a decimal point, also when the digits after the point are zero.',str:'It is a text.',bool:'A comparison gives True or False.'},O=['int','float','str','bool'];return mc(`Which type has the value of ${e} ?`,O,O.indexOf(t),O.map(o=>o===t?'Correct: '+W[t][0].toLowerCase()+W[t].slice(1):`No. ${W[t]} That is the type ${t}.`),{py:`print(type(${e}).__name__)`,keep:1})},
 conv(rnd){const a=1+rnd(9),b=1+rnd(9),[c,v,w]=pick(rnd,[[`print(int(${a}.${b}))`,`${a}`,'int() cuts off everything after the point. It does not round.'],[`print("${a}" + "${b}")`,`${a}${b}`,'Two texts are joined, not added.'],[`print(int("${a}") + ${b})`,`${a+b}`,'int() makes a number from the text, so the two are added.'],[`print(str(${a}) + str(${b}))`,`${a}${b}`,'str() makes texts, and texts are joined.'],[`print(float("${a}") + ${b})`,`${a+b}.0`,'float() gives a number with a point, and the sum keeps it.'],[`print("${a}" * ${2+rnd(2)})`,null,'A text times a number is repeated.']]);const r=v??String(a).repeat(+/\* (\d)/.exec(c)[1]);return word('What does this line print?',[r],`${w[0].toUpperCase()+w.slice(1)} The output is ${r}.`,'First find out which of the values are texts.',{fig:L(c),py:c})},
 inp(rnd){const a=11+rnd(60),b=3+rnd(7),k=rnd(3),c=[`units = input()\nprice = ${b}\nprint(int(units) * price)`,`units = input()\nprice = ${b}\nprint(units * price)`,`units = int(input())\nunits = units - ${b}\nprint("Left:", units)`][k],v=[String(a*b),String(a).repeat(b),`Left: ${a-b}`][k];return word(`Somebody types ${a}. What does the program print?`,[v],[`The text "${a}" becomes the number ${a}, and ${a} × ${b} = ${a*b}.`,`Without int() units is the text "${a}". Times ${b} it is written ${b} times: ${v}.`,`${a} − ${b} = ${a-b}, and the text stands before it.`][k],'What input() gives is always a text.',{fig:L(c),py:c,input:[String(a)]})}};
const POOL=[
 mc('What does the line total = total + 40 do?',['It is an equation without a solution, so Python reports an error','It works out the right side and gives the result the name total','It checks whether both sides are equal','It creates a second variable called total'],1,['It is no equation. = gives a name to a value.','Correct: first the right side with the old value, then the name moves to the new one.','For that there is ==.','There is only one name total. It gets a new value.']),
 mc('Which name is allowed in Python?',['2nd_reading_of_the_meter','reading-2','second_reading_kwh','class'],2,['A name must not begin with a digit.','The minus sign would subtract 2.','Correct: letters, digits and _ in any length, as long as no digit comes first.','This word belongs to the language.']),
 mc('A program asks for the age with age = input(). A user types 30. What is age + 1?',['31','301','A TypeError','30 1'],2,['For that, age would have to be a number.','Text and number are not joined automatically.','Correct: age is the text "30". Text + number does not work.','+ never adds a space.']),
 mc('What is the difference between 7 and 7.0?',['7.0 is larger by a very small amount','They have different types','There is none, because both of them are of the type int','7.0 is a text'],1,['Both have the same value.','Correct: int and float. 7 == 7.0 is True.','A number with a point is a float.','A text needs quotes.']),
 mc('Which line stores the text and not the number?',['code = 0042','code = "0042"','code = int("0042")','code = 42'],1,['Python refuses a number that begins with 0.','Correct: the zeros stay, because it is a text. Codes and phone numbers are texts.','int() gives the number 42, and the zeros are gone.','That is a number.']),
 mc('Which name tells the reader most?',['x','data2','drop','voltage_drop_v'],3,['It could be anything.','Every value is data.','Drop of what, and in which unit?','Correct: it names the quantity and its unit.']),
 mc('What happens in the line b = a, if a holds 5?',['b is tied to a, and changes whenever a gets a new value','a loses its value','b gets the value 5','a and b are compared'],2,['The value was read once. Later changes of a do not reach b.','Reading does not remove anything.','Correct: the name b now stands for the same value 5.','That would be a == b.']),
 mc('int("12.5") stops with an error. Which line gives 12?',['int(float("12.5"))','str("12.5")','float(int("12.5"))','"12.5" - 0.5'],0,['Correct: first a number with a point, then the part before the point.','That is still a text.','The inner int() stops with the same error.','A text cannot be subtracted.'],{py:'print(int(float("12.5")))',pyout:'12'}),
 mc('Why are fixed numbers such as a price often written once at the beginning, with a name?',['The program needs less memory','A change is made in one place only','Python calculates faster with names than with plain numbers','Because numbers are not allowed inside a formula'],1,['The difference is not worth mentioning.','Correct: 3.5 can be anything, PRICE_PER_KWH cannot.','It makes no difference.','They are allowed, but hard to understand.']),
 mc('What does type("3") == type(3) give?',['True','False','3','An error'],1,['One is str, the other int.','Correct: a text and a number have different types.','A comparison gives True or False.','Types can be compared.'],{py:'print(type("3") == type(3))'})];
return{id:'py2',std:2,lang:'py',t:'Variables and types',level:'Beginner',mins:85,time:[['Reading and figures',35],['Worked examples and exercises',15],['Laboratory',15],['Assignment and knowledge check',20]],checked:'24 December 2026',mh:'Mistakes with names and types',fh:'Error messages and what they mean',
 obj:['Give values names, and follow by hand how they change while a program runs','Choose names that show quantity and unit','Tell the types int, float, str and bool apart, and predict what + and * do with them','Convert between text and number, and say when it fails','Write a program that reads values with input and calculates with them'],
 proof:[['th:0','th:1','ex:0'],['th:5'],['th:2','ex:1'],['th:3','ex:2'],['th:4','ex:3']],
 pre:[['py1','print, quotes and error messages']],
 intro:R`<p>A kiosk in Kabwata sells prepaid electricity, airtime and bread. In the evening the owner counts the cash box and compares it with her notes. If the numbers in the delivery note of lesson 1 change, you have to look for them in every line. For a kiosk with sixty sales a day that is hopeless.</p><p>A program needs <b>names</b> for values: one place where the price stands, one where the cash of the day grows. With names, the same program works for every sale. With them comes a new question that has cost people time, money and once a spacecraft: what exactly does this name stand for, and in which unit?</p>`,
 terms:[['Variable','A name that stands for a value. The value can be replaced.'],['Assignment','The line name = value. It gives the name to the value on the right.'],['Expression','Something that can be worked out, such as price * 3.'],['Type','The kind of a value. It decides what can be done with it.'],['int','Whole number.'],['float','Number with a decimal point.'],['str','Text.'],['bool','One of the two values True and False.'],['Conversion','Making a value of another type, for example with int("12").'],['Constant','A value that does not change while the program runs, written in capital letters.']],
 parts:[
 {h:'A name for a value',body:R`<p>An <b>assignment</b> gives a value a name.</p>${P(R`price = 185
bags = 3
total = price * bags
print("To pay: K", total)`,'To pay: K 555')}<p>The sign <code>=</code> does not mean "is equal to". Read it as "gets" or "is now the name of". Python always works in the same order: it calculates the right side first, and then gives the result the name on the left. Therefore <code>price * bags = total</code> is an error. There is no name on the left that could get the value.</p>
<h4>Rules for names</h4><ul><li>Letters, digits and the underscore <code>_</code> are allowed, but no digit at the beginning.</li><li>No spaces and no minus sign: <code>cash_box</code>, not <code>cash box</code> or <code>cash-box</code>.</li><li>Capital and small letters are different. <code>Price</code> and <code>price</code> are two names.</li><li>About 35 words belong to the language, for example <code>if</code>, <code>for</code> and <code>class</code>.</li></ul>
<h4>A name must exist before it is used</h4>${PE(R`print(cash)
cash = 500`,'',"NameError: name 'cash' is not defined")}<p>The lines run from top to bottom. When the first line runs, nobody has said yet what <code>cash</code> is.</p>`,
  ask:mc('Which line gives the name area to the product of width and height?',['width * height = area','area == width * height','area = width * height','print(area, width * height)'],2,['The name must stand on the left.','Two equals signs compare. Nothing is stored.','Correct: right side first, then the name on the left.','This only prints, and it needs a value for area already.'])},
 {h:'Values change, names stay',body:R`<p>A name can get a new value at any time. The old one is then gone, unless another name still stands for it.</p>${P(R`cash = 500
cash = cash + 120
cash = cash - 35
print(cash)`,'585')}<p>The line <code>cash = cash + 120</code> looks impossible as an equation. As an instruction it is clear: take the old value of cash, add 120, and call the result cash. There is a short form, <code>cash += 120</code>.</p>
<h4>Exchanging two values</h4><p>Mary and John change shifts. Follow the values step by step. What would happen without the line with <code>spare</code>?</p>`,fig:'run-swap',after:R`<p>Without the spare name, <code>day_shift = night_shift</code> would replace "Mary", and nothing would be left that remembers her. The next line would give both shifts to John. Python has a short way of writing the exchange, <code>day_shift, night_shift = night_shift, day_shift</code>. It works because the right side is worked out completely before any name gets a new value.</p>
<h4>A copy, not a link</h4><p>After <code>spare = day_shift</code> the two names stand for the same value. If <code>day_shift</code> gets a new value later, <code>spare</code> keeps the old one. In spreadsheets this is different: there a cell with a formula follows every change. In a program, a line has its effect when it runs, and only then.</p>${P(R`price = 10
bill = price * 3
price = 12
print(bill)`,'30')}`,
  ask:num('What is the value of b at the end?',7,'b got the value of a when a was 7. That a became 20 later does not change b.','Go through the lines one by one.',{fig:L(R`a = 7
b = a
a = 20`),py:R`a = 7
b = a
a = 20
print(b)`})},
 {h:'Every value has a type',body:R`<p>Python distinguishes kinds of values, and the kind is called the <b>type</b>. Four types are enough for now.</p><table class="t"><tr><th>Type</th><th>What it is</th><th>Examples</th></tr><tr><td><code>int</code></td><td>whole number</td><td><code>230</code>, <code>-4</code>, <code>0</code></td></tr><tr><td><code>float</code></td><td>number with a decimal point</td><td><code>4.5</code>, <code>230.0</code></td></tr><tr><td><code>str</code></td><td>text</td><td><code>"230"</code>, <code>"Mary"</code>, <code>""</code></td></tr><tr><td><code>bool</code></td><td>yes or no</td><td><code>True</code>, <code>False</code></td></tr></table>
<p>The type decides what an operation means. With numbers, <code>+</code> adds. With texts, it joins.</p>${P(R`print(2 + 3, "2" + "3")
print(4 * 2, "4" * 2)
print(type(230), type("230"))`,"5 23\n8 44\n<class 'int'> <class 'str'>")}
<p>For the eye, 230 and "230" look the same in the output. For Python they have nothing in common. This is the most frequent cause of wrong results in first programs, and the function <code>type</code> shows it at once.</p>
<h4>Which type for what?</h4><ul><li>Things that you <b>count</b> are int: bags, customers, days.</li><li>Things that you <b>measure</b> are float: volts, kilograms, kilometres.</li><li>Things that only <b>look</b> like numbers are str: phone numbers, meter numbers, codes. Nobody adds two phone numbers. As a number, 0977 would lose its zero.</li></ul>
<p>int and float may be mixed. The result is a float then: <code>3 * 2.5</code> gives 7.5. The division <code>/</code> always gives a float, even when it comes out even: <code>6 / 3</code> is 2.0.</p>`,
  ask:mc('Which value should be stored as a text?',['The number of customers today','The weight of a bag in kg','The number of an electricity meter','The voltage at a socket'],2,['It is counted and added.','It is measured and added.','Correct: nobody calculates with it, and zeros at the front must stay.','It is measured and used in formulas.'])},
 {h:'From text to number and back',body:R`<p>The names of the types are also functions that convert.</p>${P(R`print(int("185") * 3)
print(float("4.5") + 1)
print("K" + str(185))
print(int(7.9))`,'555\n5.5\nK185\n7')}<p>The last line needs attention: <code>int</code> does not round. It cuts off everything after the point. For a sum of money this is almost never what you want. Lesson 3 shows how to round.</p>
<h4>When a conversion fails</h4><p><code>int</code> accepts a text only if the whole text is a whole number. Spaces around it do no harm. Everything else does.</p>${PE(R`print(int(" 42 "))
print(int("42 kg"))`,'42',"ValueError: invalid literal for int() with base 10: '42 kg'")}<p>The words of the message mean: this text is not a whole number in the usual system with ten digits. The same happens with <code>int("12.5")</code> and <code>float("12,5")</code>. In many countries people write a comma, but Python wants a point.</p>
<p>It is good that Python stops here. It could have guessed 42 and gone on. But with "42 kg" somebody might also have meant 42 bags, and a wrong number that nobody notices is worse than a program that stops.</p>`,
  ask:mc('What does int("3" + "4") * 2 give?',['14','68','343','An error'],1,['The two texts are joined before int() sees them.','Correct: "3" + "4" is "34", int makes 34 of it, and twice that is 68.','The multiplication comes after int(), so it is one of numbers.','"34" is a whole number, so int() works.'],{py:'print(int("3" + "4") * 2)'})},
 {h:'Values from the keyboard',body:R`<p>A program that can only calculate with the numbers in its own text is of little use. <code>input</code> shows a question, waits for a line, and gives back what was typed.</p>${P(R`name = input("Customer: ")
units = int(input("Units: "))
print(name, "pays K", units * 2)`,'Customer: Mary\nUnits: 40\nMary pays K 80',{input:['Mary','40']})}<p>What <code>input</code> gives is <b>always a text</b>, even if somebody types only digits. So the conversion stands directly around it: <code>int(input(...))</code> or <code>float(input(...))</code>. Read such a line from the inside to the outside: first ask, then convert, then give it a name.</p>
<p>If you forget <code>int</code>, there is sometimes no error at all:</p>${P(R`units = input("Units: ")
print("Double:", units * 2)`,'Units: 40\nDouble: 4040',{input:['40']})}<p>40 has become 4040. This is an error of logic. Python has done what the line says: it repeated a text.</p>
<p>In the laboratory of this site there is no keyboard for a running program. Write the answers into the box below the editor, one in each line. Every <code>input</code> takes the next one.</p>`,
  ask:mc('Which line reads a weight such as 12.5 and can calculate with it?',['weight = input("Weight: ")','weight = int(input("Weight: "))','weight = float(input("Weight: "))','weight = "float(input())"'],2,['This gives a text.','int stops at the point with a ValueError.','Correct: float understands the point.','In quotes, nothing is asked at all.'])},
 {h:'Names that prevent mistakes',body:R`<p>Python does not care whether a value is called <code>x</code> or <code>battery_kwh</code>. You will care, as soon as the program is a week old.</p><ul><li>A name says <b>what</b> it holds: <code>customers</code>, not <code>n2</code>.</li><li>For measured values it also says in <b>which unit</b>: <code>cable_m</code>, <code>power_kw</code>, <code>wait_min</code>.</li><li>Small letters with underscores are usual in Python.</li><li>A value that stays the same gets a name in capital letters at the beginning of the program.</li></ul>${P(R`PRICE_PER_KWH = 2.5
FEE_K = 10

used_kwh = 84
bill_k = used_kwh * PRICE_PER_KWH + FEE_K
print("Bill: K", bill_k)`,'Bill: K 220.0')}<p>If the price goes up, one line changes. If you had written <code>84 * 2.5 + 10</code>, somebody would have to guess which of the three numbers is the price. Such numbers without a name are called <b>magic numbers</b>.</p>
<p>The unit in the name has a further effect: mistakes become visible. In <code>total_w = fridge_w + heater_kw</code> you can <b>see</b> that something is wrong, without calculating. The case study below tells what happened when nobody could see it.</p><h4>When a result looks wrong</h4><p>Do not stare at the program. Look at the values. Put a <code>print</code> with the name and the type behind the line that you suspect, or press "Step through" in the laboratory. Compare each value with what you expected at this place. The first one that differs shows you the line with the fault. Everything after it is only a consequence. When the fault is found, remove the extra prints again.</p>`,
  ask:mc('Which line shows by its names that it is wrong?',['cost_k = units * price_k','monthly_cost_k = rent_k + water_k','time_min = drive_min + break_h','bags = bags - 1'],2,['Units times price gives kwacha.','Both are kwacha.','Correct: minutes and hours are added. The names make the mistake visible.','One bag fewer than before.'])}],
 we:[
 {t:'The change for a customer',given:'<p>A customer buys 3 bags of cement for K185 each and pays with K600. Write a program that also works for the next customer.</p>',
  steps:[['Which values can be different next time?','The price, the number of bags and the money received. All three get a name at the beginning.'],['Which values follow from them?','The total and the change.'],['Write it.',P(R`price_k = 185
bags = 3
paid_k = 600

total_k = price_k * bags
change_k = paid_k - total_k
print("To pay: K", total_k)
print("Change: K", change_k)`,'To pay: K 555\nChange: K 45')],['Test with a second case.','For 2 bags and K400 the calculation by hand gives 370 and 30. Change the two values and compare.'],['A case that nobody has thought of.','If somebody pays K500, the change is −55. The program prints it without a word. In lesson 5 it learns to say that money is missing.']],
  result:'Values that can change stand at the top. Everything below follows from them.'},
 {t:'Read a program line by line',given:R`<p>What does this program print? Use a table with one column for each name.</p>${L(R`a = 4
b = 10
a = b - a
b = b - a
a = a + b
print(a, b)`)}`,
  steps:[['After lines 1 and 2.','a is 4, b is 10.'],['Line 3: a = b - a','10 − 4 = 6. Now a is 6, and b is still 10.'],['Line 4: b = b - a','10 − 6 = 4. Here the <b>new</b> a counts.'],['Line 5: a = a + b','6 + 4 = 10.'],['Line 6.',P(R`a = 4
b = 10
a = b - a
b = b - a
a = a + b
print(a, b)`,'10 4')]],
  result:'The two values have changed places without a spare name. It is a nice trick, but it works only with numbers, and nobody understands it at first sight. The spare name is better.'},
 {t:'A result that is far too large',given:R`<p>The kiosk owner types 12 and 7 for the sales of the morning and the afternoon. The program prints 127.</p>${L(R`morning = input("Morning: ")
afternoon = input("Afternoon: ")
print("Sales today:", morning + afternoon)`)}`,
  steps:[['What do you expect?','19.'],['What does 127 look like?','Like 12 and 7 side by side. That is a sign that texts were joined.'],['Test the suspicion.','Add <code>print(type(morning))</code>. It shows str.'],['Repair it where the value enters.',P(R`morning = int(input("Morning: "))
afternoon = int(input("Afternoon: "))
print("Sales today:", morning + afternoon)`,'Morning: 12\nAfternoon: 7\nSales today: 19',{input:['12','7']})],['Why not convert later, in the print?','That would work here. But the next line that uses morning would have the same problem. Convert once, at the entrance, and from then on the value has the right type.']],
  result:'Convert as soon as a value comes in. Then the rest of the program can rely on it.'}],
 cases:[{t:'Case study: a number without its unit',body:R`<p>On 23 September 1999 the Mars Climate Orbiter reached Mars after a journey of nine months. It should have entered an orbit around the planet. It came in about 170 kilometres too low, and the contact was lost for good.</p>
<p>Small rockets had been fired during the journey to keep the craft steady. A program on the ground called SM_FORCES calculated the effect of each firing and wrote it into a file. Another program read this file and worked out the path. According to the agreement between the two teams, the numbers had to be in newton-seconds. SM_FORCES wrote them in pound-force seconds. One pound-force is 4.45 newtons, so every effect was taken as 4.45 times too small.</p>
<p>No program reported an error. The file held numbers, and numbers can be read. The investigation board named the missing metric units in this file as the root cause. It also listed eight contributing causes, among them that the software had not been tested from end to end and that warnings had not been followed up.</p>
<h4>What would have helped</h4><ul><li>A name such as <code>impulse_n_s</code> or <code>impulse_lbf_s</code>, in the program and in the heading of the file.</li><li>A test in which the result is compared with an independent calculation.</li><li>Conversion at one place: exactly where the value enters the program.</li></ul>${P(R`N_PER_LBF = 4.45

impulse_lbf_s = 20
impulse_n_s = impulse_lbf_s * N_PER_LBF
print("Impulse:", impulse_n_s, "Ns")`,'Impulse: 89.0 Ns')}<p>In your own work the same mistake looks harmless: watts and kilowatts, minutes and hours, bags and kilograms. The remedy costs three letters in a name.</p>`}],
 exp:{t:'What a name holds',aim:'Observe how values get names, how types change the meaning of + and *, and where conversions fail.',tools:['This page. Python runs in your browser, about 6 MB the first time'],theory:'You use the rule "right side first", the four types, and the conversions of section 4.',setup:'Each step is a program of its own. Use "Step through" to see the values of the names after every line.',own:{say:'Here is the kiosk. It reads two values from the box in the program desk.',py:R`price_k = 185
bags = 3
paid_k = 600

total_k = price_k * bags
change_k = paid_k - total_k
print("To pay: K", total_k)
print("Change: K", change_k)`},
  steps:[
  {t:'Is a bill changed when the price changes later?',guess:'What will be printed?',py:R`price = 10
bill = price * 3
price = 12
print(bill)`,want:'30. The bill was calculated when the price was 10. Nothing calculates it again.',see:lines('30')},
  {t:'Exchange two values without a spare name.',guess:'What will the two lines be?',py:R`day = "Mary"
night = "John"
day = night
night = day
print("Day:", day)
print("Night:", night)`,want:'John twice. "Mary" was replaced in line 3, and no name remembers her.',see:lines('Day: John\nNight: John')},
  {t:'The same with both sides at once.',py:R`day = "Mary"
night = "John"
day, night = night, day
print("Day:", day)
print("Night:", night)`,want:'Now it works, because the whole right side is worked out before a name changes.',see:lines('Day: John\nNight: Mary')},
  {t:'Four values and their types.',guess:'Which four types will appear?',py:R`print(type(12).__name__, type(12 / 4).__name__)
print(type("12").__name__, type(12 > 4).__name__)`,want:'int, float, str and bool. 12 / 4 comes out even and is a float all the same.',see:lines('int float\nstr bool')},
  {t:'A number from input without conversion.',input:['40'],guess:'What will be printed?',py:R`units = input()
print(units * 2)
print(int(units) * 2)`,want:'4040 and 80. The first line repeats a text.',see:lines('4040\n80')},
  {t:'Cut or round?',guess:'What will the three numbers be?',py:R`print(int(7.2), int(7.9), int(-7.9))`,want:'7 7 -7. int cuts off the digits after the point, also for negative numbers.',see:lines('7 7 -7')},
  {t:'A number with a unit behind it.',guess:'Will Python take the 42?',py:R`weight = float("42 kg")
print(weight)`,want:'No. A ValueError: the whole text must be a number. Python does not guess.',see:stops('ValueError','')},
  {t:'A decimal comma.',py:R`price = "12,50"
price = price.replace(",", ".")
print(float(price) * 2)`,want:'25.0. The comma is replaced by a point before the conversion.',see:lines('25.0')},
  {t:'A misspelled name.',guess:'What will happen in line 2?',py:R`total_k = 500
print(totl_k)`,want:'A NameError. Python even suggests the right name in the full message.',see:stops('NameError','')}],
  ask:[mc('In step 2, after which line is "Mary" lost?',['After line 1','After line 2','After line 3','After line 4'],2,['There she has just been stored.','There only John is added.','Correct: day gets the value "John", and no other name stands for "Mary".','At that moment she was already gone.'],{keep:1}),
   mc('Why does step 1 print 30 and not 36?',['Python calculates bill only once, in line 2','print has rounded the result','price can be changed only once','The second price was a text'],0,['Correct: a line has its effect when it runs.','Nothing is rounded.','A name may change as often as you like.','It was a number.']),
   mc('Which steps show an error of logic, not a message from Python?',['Steps 7 and 9','Steps 2 and 5','Steps 3 and 4','Steps 8 and 9'],1,['Both stop with a message.','Correct: in 2 one person is lost, and in 5 the number 4040 appears, without any message.','Both do what was meant.','Step 9 stops with a message.']),
   mc('What is the safest place for the conversion of a value from input?',['In the last print','In every line that uses the value','In the line in which it is read','Before the question is shown'],2,['Then all lines between work with a text.','Sooner or later one is forgotten.','Correct: from then on the value has the right type everywhere.','There is no value yet.'])],
  talk:{q:'The kiosk has a second program, written by a cousin. It contains the line t = u * 2.5 + 10. Explain what is wrong with this line, although it calculates correctly, and rewrite it.',min:30,model:'Nobody can tell what t and u mean or in which unit they are, and the numbers 2.5 and 10 have no name. If the price changes, one has to guess which number it is. Better: PRICE_PER_KWH = 2.5 and FEE_K = 10 at the beginning, and then bill_k = used_kwh * PRICE_PER_KWH + FEE_K. Now a change is made in one place, and a mistake in the units can be seen.'}},
 lab:{tool:'py',preset:R`name = input("Customer: ")
units = int(input("Units: "))
print(name, "pays K", units * 2)`,steps:['Write Mary and 40 into the box for input, each in a line of its own, and run.','Write "forty" instead of 40 and read the message.','Press "Step through" and watch the names appear one after the other.','Add a fee of K 10 with a name of its own in capital letters.']},
 exs:[{gen:GEN.trace},{gen:GEN.type},{gen:GEN.conv},{gen:GEN.inp},
  num('What does this program print?',15,'The right side of line 3 uses the old values: 5 + 10 = 15 for a. Then b gets this 15.','Take the lines in order, and note each value.',{fig:L(R`a = 5
b = 10
a = a + b
b = a
print(b)`),py:R`a = 5
b = 10
a = a + b
b = a
print(b)`}),
  mc('A program stores phone numbers with int(). What goes wrong with 0977 123 456?',['Nothing, because a phone number is a number','The number becomes too large for Python to store it','The zero at the front is lost','The digits are put in order'],2,['Nobody calculates with it.','Python has no upper limit for int.','Correct: "0977123456" becomes 977123456, and with spaces int() stops.','Python does not reorder digits.'])],exNeed:5,
 work:{t:'The kiosk in Kabwata',kind:'py',brief:'<p>The kiosk is invented. From now on there are hidden tests: the page runs your program again with other values. So it is not enough if the output is right for the numbers in the task. The program has to calculate.</p>',set:{pass:70,tasks:[
  {q:R`<p>Three lines with values are given. Leave them at the beginning, because the page puts other values there. Print the amount to pay and the change:</p><pre class="code">To pay: K 555
Change: K 45</pre>`,start:R`price_k = 185
bags = 3
paid_k = 600
`,sol:R`price_k = 185
bags = 3
paid_k = 600

total_k = price_k * bags
print("To pay: K", total_k)
print("Change: K", paid_k - total_k)`,tests:[{say:'with the given values'},{hide:1,set:{price_k:'74',bags:'8',paid_k:'600'}},{hide:1,set:{price_k:'12.5',bags:'4',paid_k:'50'}},{hide:1,set:{bags:'0'}}],hints:['First give the total a name.','total_k = price_k * bags','Use total_k in both lines, so that nothing is calculated twice.'],edge:'Did you type a result, or write a number of the task a second time? The page has put other values into the first three lines.'},
  {q:R`<p>The two people of the morning and the evening shift change places. Exchange the values, and then print them with the two lines that are given. The program must work for any two names.</p>`,start:R`morning = "Mary"
evening = "John"

# exchange the two values here

print("Morning:", morning)
print("Evening:", evening)`,sol:R`morning = "Mary"
evening = "John"

spare = morning
morning = evening
evening = spare

print("Morning:", morning)
print("Evening:", evening)`,tests:[{say:'Morning: John, Evening: Mary'},{hide:1,set:{morning:'"Ruth"',evening:'"Peter"'}},{hide:1,set:{morning:'"Esther"',evening:'"Moses"'}}],hints:['If you write morning = evening first, the first name is lost. Save it before that.','You need a third name, or the form with two names on each side.','spare = morning comes first. What are the other two lines?'],edge:'The names in the page\'s test are others. Do not write names in quotes when you exchange them.'},
  {q:R`<p>Read the name of a customer and the number of units with <code>input</code>, in this order. One unit costs K 3. Print one line:</p><pre class="code">Mary: 40 units, K 120</pre><p>Take care with the signs: no space before the colon and none before the comma.</p>`,start:R`PRICE_K = 3
`,sol:R`PRICE_K = 3
name = input("Customer: ")
units = int(input("Units: "))
print(name + ":", units, "units, K", units * PRICE_K)`,tests:[{input:['Mary','40']},{input:['John Banda','7']},{hide:1,input:['Ruth','250']},{hide:1,input:['Esther','0']}],hints:['What input gives is a text. Which of the two values do you need as a number?','name + ":" joins the two texts without a space.','The text between the numbers is "units, K".'],edge:'Test it with a name of two words and with 0 units.'},
  {q:R`<p>The meter of the kiosk is read at the beginning and at the end of the month. Read the <b>old</b> reading, then the <b>new</b> one, both with a decimal point. Then print the consumption and the cost. The price per kWh and the fee are given.</p><pre class="code">Used: 84.5 kWh
Bill: K 221.25</pre>`,start:R`PRICE_PER_KWH = 2.5
FEE_K = 10
`,sol:R`PRICE_PER_KWH = 2.5
FEE_K = 10
old_kwh = float(input("Old reading: "))
new_kwh = float(input("New reading: "))
used_kwh = new_kwh - old_kwh
print("Used:", used_kwh, "kWh")
print("Bill: K", used_kwh * PRICE_PER_KWH + FEE_K)`,tests:[{input:['1200.5','1285.0']},{input:['300','400']},{hide:1,input:['0.0','12.25']},{hide:1,input:['88.5','88.5']},{hide:1,set:{PRICE_PER_KWH:'3.5',FEE_K:'20'},input:['100.0','110.5']}],hints:['Which conversion understands a decimal point?','The consumption is the new reading minus the old one.','Use the names of the price and the fee in the formula, not the numbers 2.5 and 10.'],edge:'The price and the fee can change as well. And a month without any consumption costs the fee.'},
  {q:R`<p>A cousin wrote this program for the evening. For the input 12, 7 and 350.5 it should print the lines below, but it does not. Find the three faults and correct them.</p><pre class="code">Sales: 19
Cash with float: K 550.5</pre><p>The three inputs are the sales in the morning, the sales in the afternoon and the money earned. "Float" is the change that lies in the box in the morning, K 200.</p>`,start:R`FLOAT_K = 200
morning = input("Morning: ")
afternoon = input("Afternoon: ")
earned_k = int(input("Earned: "))

sales = morning + afternoon
print("Sales:", sales)
print("Cash with float: K", earned_k + Float_K)`,sol:R`FLOAT_K = 200
morning = int(input("Morning: "))
afternoon = int(input("Afternoon: "))
earned_k = float(input("Earned: "))

sales = morning + afternoon
print("Sales:", sales)
print("Cash with float: K", earned_k + FLOAT_K)`,tests:[{input:['12','7','350.5']},{hide:1,input:['0','30','99.5']},{hide:1,set:{FLOAT_K:'150'},input:['5','5','1000.25']}],hints:['Run it and read the message. Then correct one fault at a time.','Two values are texts and should be numbers. One value has a decimal point, but is converted as a whole number.','Compare the spelling of the constant in the first and in the last line.'],edge:'Test it with other numbers, and with another amount in FLOAT_K.'}]}},
 mist:[['input without conversion','The numbers are joined or repeated: 12 and 7 give 127','int() or float() directly around input()'],['= is read as "is equal to"','total = total + 1 looks wrong, and price * bags = total is written','Read it as "gets": right side first'],['Names without a unit','Watts and kilowatts are added, and nobody sees it','power_w, power_kw, time_min'],['Codes and phone numbers as int','Zeros at the front disappear','Store them as text'],['A value is typed into the formula','After a change of the price one place is forgotten','A name in capital letters at the top']],
 fix:[["NameError: name 'x' is not defined",'The name is spelled differently, or the line that creates it comes later','Compare letter by letter, and look at the order'],["ValueError: invalid literal for int()",'The text is not a whole number: a point, a comma, a unit or nothing','Print the text with quotes around it to see what is in it'],['TypeError: can only concatenate str','A text and a number stand on the two sides of +','Convert one of them, or use a comma in print'],['SyntaxError: cannot assign to expression','Something other than a name stands on the left of =','Turn the sides round']],
 kc:check([GEN.trace,GEN.type,GEN.conv,GEN.inp],POOL),
 sum:['name = value works out the right side and gives the result the name on the left.','A name holds its value until it gets a new one. Earlier results do not change afterwards.','The type decides what + and * mean. 230 and "230" are different values.','input always gives a text. Convert it in the same line.','int cuts off the digits after the point. int and float stop if the text is not a number.','Good names say what a value is and in which unit.'],
 read:[['Python Software Foundation: Built-in Types (documentation)','https://docs.python.org/3/library/stdtypes.html'],['Python Software Foundation: int, float, str and input, in Built-in Functions (documentation)','https://docs.python.org/3/library/functions.html'],['Python Software Foundation: Naming and Binding, The Python Language Reference, chapter 4 (documentation)','https://docs.python.org/3/reference/executionmodel.html'],['G. van Rossum, B. Warsaw and A. Coghlan: PEP 8, section Naming Conventions (2001)','https://peps.python.org/pep-0008/#naming-conventions'],['Mars Climate Orbiter Mishap Investigation Board: Phase I Report. NASA, 10 November (1999)','https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf'],['NASA Office of Safety and Mission Assurance: Lost in Translation, System Failure Case Studies 3(5) (2009)','https://sma.nasa.gov/docs/default-source/safety-messages/safetymessage-2009-08-01-themarsclimateorbitermishap.pdf'],['A. B. Downey: Think Python, 3rd edition, chapter 2. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap02.html']],
 quiz:[
 {q:'After x = 4, y = x and x = 9, what is y?',o:['9','4','13','Nothing, y is empty'],a:1,why:['y got its value when x was 4.','Correct: a later change of x does not reach y.','Nothing was added.','y has got a value in the second line.']},
 {q:'A user types 8 for n = input(). What does n * 3 give?',o:['24','"888"','An error','"8 8 8"'],a:1,why:['For that, n must be converted with int().','Correct: n is a text, and a text times 3 is repeated.','A text may be multiplied by a whole number.','Nothing puts spaces between them.']},
 {q:'Which conversion works without an error?',o:['int("7.0")','float("7")','int("seven")','float("7,0")'],a:1,why:['int() does not accept a point in a text.','Correct: float() accepts a whole number and gives 7.0.','A word is not a number.','Python wants a point, not a comma.']},
 {q:'What was the main technical cause of the loss of the Mars Climate Orbiter?',o:['A value was read in the wrong unit','A name was spelled wrong in the program on board','The computer on board had too little memory for the calculation','The program was stopped by an error message'],a:0,why:['Correct: pound-force seconds were written, newton-seconds were expected.','No such fault was reported.','The memory was not the cause.','No program reported an error. That was the problem.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY2};
