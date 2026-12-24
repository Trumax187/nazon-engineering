// NAZON CS Lab: course content - Python, lesson 11 (errors and files). The clinics and their readings are invented. The case study follows the report of the Inquiry Board on Ariane 501, 19 July 1996.
const PY11=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const EXC=[['int("12.5")','ValueError'],['[1, 2][2]','IndexError'],['{"a": 1}["b"]','KeyError'],['"3" + 4','TypeError'],['10 / 0','ZeroDivisionError'],['total + 1','NameError'],['"abc".push("d")','AttributeError'],['float("3,5")','ValueError'],['len(7)','TypeError'],['5 % 0','ZeroDivisionError'],['"cable"[9]','IndexError'],['int("")','ValueError'],['max([])','ValueError'],['None + 1','TypeError'],['[1, 2].index(5)','ValueError'],['{}["x"]','KeyError'],['sum(["1", "2"])','TypeError'],['[].pop()','IndexError'],['(1, 2).append(3)','AttributeError'],['int("7 kg")','ValueError'],['prnt("x")','NameError'],['"5" * "2"','TypeError'],['3 // (2 - 2)','ZeroDivisionError'],['open("missing.txt")','FileNotFoundError'],['"a b".split()[2]','IndexError'],['float("n/a")','ValueError'],['[3, "a"].sort()','TypeError'],['dict(a=1)["A"]','KeyError']];
const WHY={ValueError:'the type is right, but not the value',IndexError:'the position does not exist',KeyError:'the dictionary has no such key',TypeError:'the operation does not work with this type',ZeroDivisionError:'something is divided by zero',NameError:'the name is not known',AttributeError:'the value has no such method',FileNotFoundError:'there is no such file'};
const GEN={
 kind(rnd){const[e,t]=pick(rnd,EXC),W=some(rnd,Object.keys(WHY).filter(k=>k!==t),3),i=rnd(4),O=W.slice();O.splice(i,0,t);return mc(`Which exception does this line raise? ${e.replace(/</g,'&lt;')}`,O,i,O.map(o=>o===t?`Correct: ${WHY[t]}.`:`No. ${o} means: ${WHY[o]}.`),{err:e})},
 flow(rnd){const v=pick(rnd,['12','7','5','8','3','0','abc','4.5','','1 0']),lim=10*(1+rnd(5)),c=`try:\n    n = int("${v}")\n    print(${lim} // n, end=" ")\nexcept ValueError:\n    print("V", end=" ")\nexcept ZeroDivisionError:\n    print("Z", end=" ")\nelse:\n    print("E", end=" ")\nfinally:\n    print("F")`,r=/^\d+$/.test(v)?v==='0'?'Z F':`${Math.floor(lim/+v)} E F`:'V F';return word('What does this program print?',[r],`${v==='0'?'int works, but the division by zero raises a ZeroDivisionError.':/^\d+$/.test(v)?`No error: ${lim} // ${v} = ${Math.floor(lim/+v)}, so else runs as well.`:`"${v}" is not a whole number, so int raises a ValueError.`} finally runs in every case. Output: ${r}`,'Which line of try fails, and which except fits?',{fig:L(c),py:c})},
 rows(rnd){const V=Array.from({length:6},()=>pick(rnd,[String(1+rnd(60)),String(1+rnd(60)),`${1+rnd(9)}.5`,'n/a','','-','x7'])),good=V.filter(x=>x!==''&&!isNaN(+x)),k=rnd(2),c=`good = 0\ntotal = 0\nfor text in ${JSON.stringify(V).replace(/,/g,', ')}:\n    try:\n        total = total + float(text)\n        good = good + 1\n    except ValueError:\n        pass\nprint(${k?'good':'total'})`,v=k?good.length:good.reduce((a,b)=>a+ +b,0);return num('What does this program print?',v,`Numbers are: ${good.join(', ')||'none'}. ${k?`That makes ${v}.`:`Their sum is ${v}.`} The other texts raise a ValueError and are left out.`,'Which of the texts can float() read?',{fig:L(c),py:c})}};
const POOL=[
 mc('Where do you begin to read a traceback?',['At the first line','At the last line','In the middle, where the arrow signs stand','At the file name'],1,['It only announces the list of calls.','Correct: it names the kind of error and the reason. Then look for the last line that belongs to your program.','The arrows show the place, not the reason.','It is often the same everywhere.']),
 mc('Why is except: without a name of an error a bad idea?',['It is slower','It also hides mistakes in your own program','It is not allowed in Python 3','It catches only the first error and lets all the others through'],1,['The speed is not the point.','Correct: even a misspelled name is swallowed, and nobody learns that something is broken.','It is allowed.','It catches every kind.']),
 mc('When does the else branch of try run?',['When an except has run','When no error has occurred in try','Always','When an error has occurred and none of the excepts fits'],1,['Then else is skipped.','Correct: it holds what should happen only if everything went well.','That is finally.','Then the error goes on, and else does not run.']),
 mc('What does with open(…) as f: do that f = open(…) alone does not?',['It reads the file faster','It closes the file in any case, also after an error','It makes a copy of the file before it is changed','It creates the file if it is missing'],1,['The speed is the same.','Correct: without it, data may not have been written when the program stops.','No copy is made.','That depends on the mode, not on with.']),
 mc('A file exists, and you open it with mode "w". What happens to its contents?',['They stay, and new lines are added at the end','They are gone at once','They are gone only when something is written','An error protects the file'],1,['For that there is the mode "a".','Correct: "w" empties the file when it is opened.','It is empty from the moment of opening.','That would be the mode "x".']),
 mc('A function gets a negative price. What is the best reaction?',['Print a message and go on','raise ValueError("…")','Take the absolute value, because a minus sign is surely a typing mistake','Return 0'],1,['The caller does not notice the message and goes on calculating.','Correct: the caller must decide, and cannot overlook it.','That is a guess.','Then the goods cost nothing.']),
 mc('Why is a CSV file better read with the module csv than with split(",")?',['It is shorter to write','A comma can also stand inside a value','split() works only with spaces and not with commas','csv changes all numbers into floats'],1,['That may be so, but it is not the reason.','Correct: "Cable, 2.5 mm²",45 has two values and not three.','split works with any separator.','All values stay texts.']),
 mc('line = "42\\n" comes from a file. What does int(line) give?',['42','A ValueError','"42"','420'],0,['Correct: int ignores spaces and line ends at both sides.','Only signs in the middle would disturb.','int gives a number.','Nothing is added.'],{py:'print(int("42\\n"))'}),
 mc('What does raise do?',['It ignores an error','It triggers an exception','It increases a value by one','It prints an error message in red, and then the program goes on'],1,['That is what except … pass does.','Correct: the program leaves the function at once and looks for a fitting except.','That is += 1.','The program does not go on, unless somebody catches it.'])];
const DATA='site,day,kwh\nKapoko,2026-12-01,42.5\nLunga,2026-12-01,n/a\nKapoko,2026-12-02,38\nMutola,2026-12-02,-5\nLunga,2026-12-02,"1,120.5"\n';
return{id:'py11',std:2,lang:'py',t:'Errors and files',level:'Intermediate',mins:120,time:[['Reading and figures',45],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',40]],checked:'24 December 2026',mh:'Mistakes with errors and files',fh:'Trouble with files',
 obj:['Read a traceback and name the common kinds of exceptions','Catch expected errors with try and except, and leave unexpected ones alone','Reject wrong values with raise, and explain why a silent repair is dangerous','Read text files and CSV files line by line, and count what was rejected','Write a report into a file without endangering existing data'],
 proof:[['th:0','ex:0'],['th:1','ex:1'],['th:2'],['th:3','th:4','ex:2'],['th:5','work']],
 pre:[['py10','Functions, return and assert'],['py9','Dictionaries for sums by group'],['py4','split, strip and replace']],
 intro:R`<p>Forty clinics send their energy readings every month as a file. In the first one, a value is missing. In the second one somebody has typed "n/a", in the third one "1,120.5" with a comma, and in the fourth one the meter shows a negative number. The fifth file does not exist, because the telephone line was down.</p><p>A program for clean data is a finger exercise. A program for real data must know what to do with each of these cases. If it stops at the first mistake, nobody uses it. If it swallows all mistakes, nobody can trust the result. This lesson is about the way in between.</p>`,
 terms:[['Exception','An object that reports an error. It stops the normal course of the program.'],['Traceback','The list of calls that led to the error, with the reason in the last line.'],['To raise','To trigger an exception, with the word raise.'],['To catch','To deal with an exception, with except.'],['Validation','Checking a value before it is used.'],['Text file','A file that holds characters in lines.'],['Encoding','The translation between characters and bytes, usually UTF-8.'],['CSV','Comma-separated values: a table as text, one line for each row.'],['Mode','How a file is opened: "r" read, "w" write anew, "a" add, "x" only if it does not exist.'],['Context manager','An object that is used with "with" and cleans up at the end.']],
 parts:[
 {h:'What an exception tells you',body:R`${PE(R`def average(values):
    return sum(values) / len(values)

def report(name, values):
    print(name, average(values))

report("Kapoko", [42.5, 38])
report("Lunga", [])`,'Kapoko 40.25','ZeroDivisionError: division by zero')}<p>In a real terminal, a whole list stands above the last line: the <b>traceback</b>. It says that line 8 called <code>report</code>, that <code>report</code> called <code>average</code> in line 5, and that the division in line 2 failed. Read it from the end. The last line names the kind and the reason. The lines above it show the way that led there.</p>
<p>The error happened in <code>average</code>, but is <code>average</code> to blame? Perhaps <code>report</code> should not have been called with an empty list. The traceback shows where it broke. The cause often lies further up.</p>
<table class="t"><tr><th>Exception</th><th>Means</th><th>Example</th></tr><tr><td><code>ValueError</code></td><td>right type, wrong value</td><td><code>float("n/a")</code></td></tr><tr><td><code>TypeError</code></td><td>wrong type for this operation</td><td><code>"5" + 1</code></td></tr><tr><td><code>KeyError</code></td><td>no such key</td><td><code>prices["RCD"]</code></td></tr><tr><td><code>IndexError</code></td><td>no such position</td><td><code>parts[3]</code></td></tr><tr><td><code>ZeroDivisionError</code></td><td>division by zero</td><td><code>total / 0</code></td></tr><tr><td><code>FileNotFoundError</code></td><td>no such file</td><td><code>open("x.csv")</code></td></tr></table>`,
  ask:mc('parts = "Lunga;38".split(";") and then parts[2]. Which exception is raised?',['KeyError','IndexError','ValueError','TypeError'],1,['parts is a list, not a dictionary.','Correct: there are only the positions 0 and 1.','The value is not converted.','Square brackets are allowed for a list.'],{err:'"Lunga;38".split(";")[2]'})},
 {h:'Catch what you expect',body:R`<p>With <code>try</code> you say: "This may fail, and I know what to do then."</p>${P(R`readings = ["42.5", "n/a", "38"]
total = 0
for text in readings:
    try:
        total = total + float(text)
    except ValueError:
        print("Not a number:", text)
print(total)`,'Not a number: n/a\n80.5')}<p>If a line in <code>try</code> fails, Python leaves the block at once and looks for a fitting <code>except</code>. The rest of the block is skipped. Look at all three cases:</p>`,fig:'path',after:R`<ul><li><code>except X:</code> runs if an exception of the kind X occurs in <code>try</code>.</li><li><code>else:</code> runs if there was no exception.</li><li><code>finally:</code> runs in any case, also if the exception goes on. It is the place for cleaning up.</li></ul>
<h4>Three rules</h4><ol><li><b>Name the error.</b> A bare <code>except:</code> catches everything, also the NameError that comes from your own slip. The program then goes on with wrong data and says nothing.</li><li><b>Keep try short.</b> Only the line that may fail belongs in it. Otherwise you do not know which one it was.</li><li><b>Do not be silent.</b> <code>except ValueError: pass</code> is almost always wrong. Count the case, or write it down.</li></ol>${P(R`text = "38"
try:
    kwh = flaot(text)
except:
    print("Not a number:", text)`,'Not a number: 38')}<p>38 is a number. What went wrong is the misspelled name <code>flaot</code>. With <code>except ValueError:</code>, Python would have said so.</p>`,
  ask:word('What does this program print?',['A C D'],'int("5") works, so A is printed and B is skipped. else does not exist here. finally prints C, and the program goes on with D.','Is there an error at all?',{fig:L(R`try:
    n = int("5")
    print("A", end=" ")
except ValueError:
    print("B", end=" ")
finally:
    print("C", end=" ")
print("D")`),py:R`try:
    n = int("5")
    print("A", end=" ")
except ValueError:
    print("B", end=" ")
finally:
    print("C", end=" ")
print("D")`})},
 {h:'Raise an error yourself',body:R`<p>A consumption of −5 kWh is a valid float. Python has no objection. But you know that it cannot be right. Then say so, as early as possible:</p>${PE(R`def to_kwh(text):
    """Return a consumption in kWh. Raise ValueError if it is impossible."""
    value = float(text.replace(",", ""))
    if value < 0:
        raise ValueError(f"negative consumption: {text}")
    return value

print(to_kwh("1,120.5"))
print(to_kwh("-5"))`,'1120.5','ValueError: negative consumption: -5')}<p><code>raise</code> ends the function at once, like <code>return</code>. But the caller cannot overlook it. Either there is a fitting <code>except</code>, or the program stops.</p>
<h4>Why not simply return 0 or None?</h4><p>A 0 looks like a measured value. It goes into the sum and the average, and three steps later nobody knows that it was invented. <code>None</code> is more honest, but the caller must remember to test for it. An exception cannot be forgotten.</p>
<h4>Who should decide?</h4><p>The function that finds the problem often does not know what should be done. <code>to_kwh</code> knows that −5 is wrong. Whether the line is skipped, whether somebody is asked, or whether the whole import stops, is known to the program that calls it. So: <b>raise</b> where the problem is found, <b>catch</b> where it can be decided.</p>${P(R`def to_kwh(text):
    value = float(text)
    if value < 0:
        raise ValueError("negative")
    return value

rejected = []
total = 0
for text in ["42.5", "n/a", "-5", "38"]:
    try:
        total += to_kwh(text)
    except ValueError as reason:
        rejected.append((text, str(reason)))
print(total, "from", 4 - len(rejected), "values")
print(rejected[1])`,"80.5 from 2 values\n('-5', 'negative')")}`,
  ask:mc('set_price(article, price) gets the price −10. What should it do?',['Print "wrong price" and store it all the same','Raise a ValueError and store nothing','Store 10, because the minus sign was a slip of the finger','Store 0'],1,['Then the wrong price is in the data.','Correct: the caller must deal with it, and the data stay as they were.','That is a guess.','Then the article costs nothing.'])},
 {h:'Reading text files',body:R`${P(R`with open("notes.txt", encoding="utf-8") as file:
    for number, line in enumerate(file, start=1):
        print(number, line.strip())`,'1 Pump on at 7:15\n2 Pump off at 9:40',{files:{'notes.txt':'Pump on at 7:15\nPump off at 9:40\n'}})}<p><code>open</code> gives a file object, and a loop goes through its lines. Each line ends with a line break <code>\n</code>, which <code>strip()</code> removes. <code>file.read()</code> gives the whole content as one text, <code>file.readlines()</code> gives a list of lines. The loop is the best choice for large files, because only one line at a time is in memory.</p>
<h4>Why with?</h4><p>An open file should be closed again. With <code>with</code> this happens at the end of the block, <b>also if an error occurs in it</b>. It is a short form of <code>try … finally: file.close()</code>.</p>
<h4>encoding</h4><p>Always write <code>encoding="utf-8"</code>. Without it, some Windows computers use another table, and names such as Müller or prices with € arrive damaged.</p>
<h4>If the file is missing</h4>${P(R`try:
    with open("december.txt", encoding="utf-8") as file:
        text = file.read()
except FileNotFoundError:
    print("december.txt has not arrived yet")`,'december.txt has not arrived yet')}<p>One could ask first whether the file exists. But between the question and the opening it could be deleted. Trying and catching is safer. In the laboratory of this site, files exist only while a program runs. Nothing of your computer can be read or written.</p>`,
  ask:mc('A file has 3 lines with text, and the last one ends with a line break. What does len(file.read().split("\\n")) give?',['3','4','6','2'],1,['After the last line break, split finds one more piece.','Correct: the fourth piece is an empty text. splitlines() gives 3.','Each line break makes one cut.','Three breaks make four pieces.'],{py:'print(len("a\\nb\\nc\\n".split("\\n")))'})},
 {h:'Tables as text: CSV',body:R`<p>A table can be stored as text: one line for each row, with commas between the values. The format is called CSV, and every spreadsheet can write it.</p>${P(R`import csv

with open("readings.csv", encoding="utf-8", newline="") as file:
    for row in csv.DictReader(file):
        print(row["site"], row["kwh"])`,'Kapoko 42.5\nLunga n/a\nKapoko 38\nMutola -5\nLunga 1,120.5',{files:{'readings.csv':DATA}})}<p>The first line of the file holds the names of the columns. <code>DictReader</code> makes a dictionary of each further line. So you write <code>row["kwh"]</code> and not <code>row[2]</code>. If somebody adds a column in front, the program still works.</p>
<h4>Why not split(",")?</h4><p>In the last line of the file stands <code>Lunga,2026-12-02,"1,120.5"</code>. The quotes say that the comma inside belongs to the value. <code>split(",")</code> would cut there. The module <code>csv</code> knows the rules, which are written down in RFC 4180.</p>
<h4>Everything is a text</h4><p>CSV knows no types. "38" is a text and must be converted. And it is the place where the mistakes of other people come in. So combine it with what you have just learned: convert, catch, count.</p>${P(R`import csv

total, rejected = {}, []
with open("readings.csv", encoding="utf-8", newline="") as file:
    for number, row in enumerate(csv.DictReader(file), start=2):
        try:
            kwh = float(row["kwh"].replace(",", ""))
            if kwh < 0:
                raise ValueError("negative")
        except ValueError:
            rejected.append(number)
            continue
        total[row["site"]] = total.get(row["site"], 0) + kwh
print(total)
print("Rejected lines:", rejected)`,"{'Kapoko': 80.5, 'Lunga': 1120.5}\nRejected lines: [3, 5]",{files:{'readings.csv':DATA}})}<p>The numbers begin with 2, because line 1 is the heading. Whoever has to correct the file finds the lines at once.</p>`,
  ask:mc('A CSV file has the heading name,town and the line Mary,"Kapiri, Mposhi". What does row["town"] give?',['Kapiri','Kapiri, Mposhi','"Kapiri, Mposhi" with the quotes','An error, because there are three values'],1,['The comma inside the quotes does not separate.','Correct: the quotes hold the value together and are removed.','DictReader removes the quotes.','There are two values.'],{py:'import csv, io\nprint(next(csv.DictReader(io.StringIO("name,town\\nMary,\\"Kapiri, Mposhi\\"\\n")))["town"])'})},
 {h:'Writing without losing anything',body:R`${P(R`rows = [("Kapoko", 80.5), ("Lunga", 1120.5)]
with open("report.csv", "w", encoding="utf-8", newline="") as file:
    file.write("site,kwh\n")
    for site, kwh in rows:
        file.write(f"{site},{kwh}\n")

with open("report.csv", encoding="utf-8") as file:
    print(file.read())`,'site,kwh\nKapoko,80.5\nLunga,1120.5')}<p>In contrast to <code>print</code>, <code>write</code> does not add a line break. You write <code>\n</code> yourself. If the values can contain commas, use <code>csv.writer(file).writerow([...])</code>, which sets the quotes.</p>
<h4>The dangerous mode "w"</h4><p><code>open(name, "w")</code> empties an existing file <b>at the moment of opening</b>. If the program stops afterwards, the old content is gone and the new one is not complete. Two habits protect you:</p><ul><li>Never write to the file from which you read.</li><li>Write to a new file first, and give it the right name at the end. <code>os.replace("new.csv", "report.csv")</code> does this in one step: other programs see either the old file or the new one, but never half of it.</li></ul>
<p>With <code>"a"</code> new lines are added at the end, which is right for a log. With <code>"x"</code> Python refuses if the file already exists.</p>
<h4>What a report should say about itself</h4><p>Write down how many lines were read, how many were used and how many were rejected, and why. The numbers must fit together: read = used + rejected. A total without this line is worth less than it seems.</p>`,
  ask:mc('A program opens customers.csv with "w" to correct one line, and stops with an error in the next line. What is left?',['The old content','The old content with the corrected line','An empty file','A copy with the ending .bak'],2,['It was deleted when the file was opened.','Nothing has been written yet.','Correct: this is why one writes to a new file and renames it at the end.','Python makes no copies.'])}],
 we:[
 {t:'A number that people have typed',given:R`<p>Write a function that turns typed amounts into a number: "250", " 1,250.50 ", "K 80". Everything else should raise a ValueError that names the text.</p>`,
  steps:[['What has no meaning?','Spaces at the ends, a K at the front, commas between the thousands.'],['What must not be guessed?','"2 50" could be 250 or two numbers. An empty text is not 0.'],['Write it.',P(R`def to_amount(text):
    """Return a typed amount as a float. Raise ValueError if it is none."""
    clean = text.strip().removeprefix("K").strip().replace(",", "")
    try:
        value = float(clean)
    except ValueError:
        raise ValueError(f"not an amount: {text!r}") from None
    if value < 0:
        raise ValueError(f"negative amount: {text!r}")
    return value

for text in ["250", " 1,250.50 ", "K 80", "2 50", ""]:
    try:
        print(to_amount(text))
    except ValueError as reason:
        print(reason)`,"250.0\n1250.5\n80.0\nnot an amount: '2 50'\nnot an amount: ''")],['What does !r do?','It shows the text with quotes. Otherwise the message about the empty text would end with nothing.']],
  result:'The message names the value. Whoever reads the list of rejected lines knows at once what has to be corrected.'},
 {t:'Too much in one try',given:R`<p>This program always says that the file is missing, although it is there. Why?</p>${L(R`try:
    with open("readings.csv", encoding="utf-8") as file:
        for line in file:
            site, day, kwh = line.split(",")
            total = total + float(kwh)
    print(total)
except Exception:
    print("The file is missing")`)}`,
  steps:[['What can fail?','The opening, the taking apart, the conversion, and the name total, which never got a start value.'],['Which error was it?','A NameError, or a ValueError in the heading, because float("kwh") does not work.'],['What is the real mistake?','<code>except Exception</code> catches everything, and the message claims a reason that nobody has checked.'],['Repair.','Only the opening stands in a try with <code>except FileNotFoundError</code>. The conversion gets its own try inside the loop with <code>except ValueError</code>. And <code>total = 0</code> before the loop.'],['How do you find such a thing?','Remove the try for a moment. Then Python shows the real error.']],
  result:'A wrong message is worse than none. It sends people to search in the wrong place.'},
 {t:'Reading twice is not the same',given:'<p>A program counts the lines of a file and then goes through them again. The second loop does nothing. Why?</p>',
  steps:[['What happens in the first loop?','The file object remembers how far it has been read. After the loop it stands at the end.'],['And in the second one?','It begins where the first one ended. There is nothing left.'],['See it.',P(R`with open("notes.txt", encoding="utf-8") as file:
    print(sum(1 for line in file))
    print(sum(1 for line in file))
    file.seek(0)
    print(sum(1 for line in file))`,'2\n0\n2',{files:{'notes.txt':'a\nb\n'}})],['Which solution is the best?','Usually to do both things in one pass. Or to keep the lines in a list, if the file is small.']],
  result:'A file is read like a tape. seek(0) winds it back to the beginning.'}],
 cases:[{t:'Case study: 37 seconds',body:R`<p>On 4 June 1996 the first Ariane 5 rocket took off from Kourou. About 40 seconds after the start it left its path, broke apart and exploded. It carried four research satellites. The Inquiry Board under Jacques-Louis Lions published its report six weeks later. It is one of the clearest documents about a software failure.</p>
<p>The guidance system measured the movement of the rocket. One program converted a value for the horizontal speed from a 64-bit decimal number into a 16-bit whole number. The largest number that fits is 32,767. The program came from Ariane 4, on which the value had always stayed below that. Ariane 5 flew a different path, and the value became too large. The conversion raised an exception.</p>
<p>The developers had seen the danger. Seven variables could cause such an error. Four were protected. For the other three they had noted that there was enough margin, which was true for Ariane 4. Then four things came together:</p><ol><li>Nobody caught the exception.</li><li>The rule for this case was: switch the unit off. The reason behind it was the expectation of a random fault in the hardware. Then the second unit takes over.</li><li>The second unit ran the <b>same</b> program and had failed in the same way 72 milliseconds earlier.</li><li>The main computer took the diagnostic data of the dead unit for flight data and steered hard to the side.</li></ol>
<p>The bitter detail: the calculation was only needed <b>before</b> the start. It went on running for 40 seconds afterwards, for a reason that had applied to Ariane 4.</p>${P(R`def to_int16(value):
    result = int(value)
    if not -32768 <= result <= 32767:
        raise OverflowError(f"{value} does not fit into 16 bits")
    return result

print(to_int16(31000.7))
try:
    print(to_int16(64000.0))
except OverflowError as reason:
    print("limited to 32767:", reason)`,'31000\nlimited to 32767: 64000.0 does not fit into 16 bits')}
<h4>What remains</h4><ul><li>An exception is a question to the caller: what shall we do now? "Switch everything off" is an answer that must be thought through.</li><li>Assumptions about the size of a value belong into the program as a test, not only into a document.</li><li>If old code gets new data, its tests must be made again with the new data. The report found that this had not been done with the flight path of Ariane 5.</li></ul>`}],
 exp:{t:'Errors on purpose',aim:'Trigger exceptions, follow the way through try and except, and see what happens to files when something goes wrong.',tools:['This page. Python runs in your browser, about 6 MB the first time','Small files that the page creates for each step'],theory:'You use the paths of section 2 and the modes of section 6.',setup:'Each step is a program of its own. Files exist only while the step runs.',own:{say:'The file readings.csv has five lines with data, and two of them are wrong.',files:{'readings.csv':DATA},py:R`import csv

with open("readings.csv", encoding="utf-8", newline="") as file:
    for row in csv.DictReader(file):
        print(row)`},
  steps:[
  {t:'The rest of try is skipped.',guess:'Which letters will appear?',py:R`try:
    print("A")
    float("n/a")
    print("B")
except ValueError:
    print("C")
print("D")`,want:'A, C and D. After the error, B is not reached.',see:lines('A\nC\nD')},
  {t:'An except that does not fit.',guess:'Will "D" be printed?',py:R`try:
    print({"a": 1}["b"])
except ValueError:
    print("C")
finally:
    print("F")
print("D")`,want:'Only F. A KeyError is no ValueError, so nobody catches it. finally runs, then the program stops.',see:stops('KeyError','F')},
  {t:'The bare except hides a slip.',guess:'What will the message say?',py:R`text = "42"
try:
    value = in(text)
except:
    value = 0
print(value)`,want:'This one is stopped even before it starts, because "in" is a word of the language. A SyntaxError cannot be caught, since the file cannot be read.',notrace:1,see:stops('SyntaxError','')},
  {t:'Now with a misspelled name.',guess:'What value will be printed?',py:R`text = "42"
try:
    value = itn(text)
except:
    value = 0
print(value)`,want:'0. The slip itn caused a NameError, and the bare except has hidden it. 42 has become 0.',see:lines('0')},
  {t:'Raise and catch.',py:R`def to_kwh(text):
    value = float(text)
    if value < 0:
        raise ValueError(f"negative: {text}")
    return value

for text in ["42.5", "-5", "n/a"]:
    try:
        print(to_kwh(text))
    except ValueError as reason:
        print("rejected:", reason)`,want:'One value and two rejections. Both reasons arrive at the same except: the own one and that of float.',see:lines('42.5\nrejected: negative: -5\nrejected: could not convert string to float: \'n/a\'',()=>'42.5, then two rejected values with their reasons')},
  {t:'Mode "w" and an error directly after it.',guess:'What will be left of the old content?',py:R`with open("customers.txt", "w") as file:
    file.write("Mary\nJohn\n")
try:
    with open("customers.txt", "w") as file:
        file.write(1 / 0)
except ZeroDivisionError:
    print("error")
with open("customers.txt") as file:
    print(repr(file.read()))`,want:"Nothing: ''. The file was emptied when it was opened.",see:lines("error\n''")},
  {t:'The same with a new file that is renamed at the end.',py:R`import os

with open("customers.txt", "w") as file:
    file.write("Mary\nJohn\n")
try:
    with open("new.txt", "w") as file:
        file.write(1 / 0)
    os.replace("new.txt", "customers.txt")
except ZeroDivisionError:
    print("error")
with open("customers.txt") as file:
    print(repr(file.read()))`,want:'The old content is still there, because the renaming was never reached.',see:lines("error\n'Mary\\nJohn\\n'")},
  {t:'A comma inside a value.',files:{'parts.csv':'name,price\n"Cable, 2.5 mm2",45\n'},guess:'How many pieces will split give for the second line?',py:R`import csv

with open("parts.csv") as file:
    second = file.readlines()[1]
print(len(second.split(",")))
with open("parts.csv", newline="") as file:
    print(list(csv.reader(file))[1])`,want:'split gives 3 pieces, csv gives the right 2 values.',see:lines("3\n['Cable, 2.5 mm2', '45']")},
  {t:'Read, used, rejected.',files:{'readings.csv':DATA},py:R`import csv

read = used = 0
rejected = []
with open("readings.csv", newline="") as file:
    for number, row in enumerate(csv.DictReader(file), start=2):
        read += 1
        try:
            value = float(row["kwh"].replace(",", ""))
            if value < 0:
                raise ValueError("negative")
            used += 1
        except ValueError:
            rejected.append(number)
print(read, "=", used, "+", len(rejected), "rejected lines", rejected)`,want:'5 = 3 + 2. Lines 3 and 5 are rejected.',see:lines('5 = 3 + 2 rejected lines [3, 5]')}],
  ask:[mc('What does step 4 teach about except without a name?',['It catches only typing mistakes of the user','It also catches the mistakes of the programmer','It makes the program faster','It should stand in every program, so that no program ever stops'],1,['It catches everything.','Correct: the NameError should have been shown and corrected.','The speed is the same.','A program that goes on with wrong values is worse than one that stops.']),
   mc('Why did "F" appear in step 2, but not "D"?',['finally runs also when the error goes on','"D" was printed into a file and not on the screen','except has run and skipped "D"','KeyError ends only the inner block'],0,['Correct: it cleans up, and then the program stops before "D".','There was no file.','No except has fitted.','It ends the program, because nobody catches it.']),
   num('A file has a heading and 200 lines with data. 188 are used. How many must be in the list of rejected lines?',12,'read = used + rejected: 200 − 188 = 12. If there are fewer, some lines have disappeared without a word.','The three numbers must fit together.',{py:'print(200 - 188)'}),
   mc('What is the decisive difference between steps 6 and 7?',['The name of the exception','In step 7 the old file is not touched until the new one is complete','In step 7 the file is opened twice','Step 7 uses another encoding'],1,['It is the same.','Correct: os.replace stands after the writing, and it was not reached.','That is so in both.','No encoding was given in either of them.'])],
  talk:{q:'An import program meets the value "n/a" in line 317 of 5,000. Compare three reactions: stop at once, count it as 0, or reject the line and go on. For which purpose is each of them right or wrong?',min:45,model:'Stopping at once is right if the result must be complete, for example for wages. Nobody should be paid from a half-read list. For a monthly statistic it is annoying, because one line prevents 4,999 others. Counting it as 0 is almost always wrong: the total is too low, the average is wrong, and nobody can see it later. Rejecting the line and going on is right for statistics, if the report says how many lines were rejected and which ones, so that somebody can ask the clinic. In each case read = used + rejected must hold.'}},
 lab:{tool:'py',preset:R`def to_kwh(text):
    """Return a consumption in kWh. Raise ValueError if it is impossible."""
    value = float(text.replace(",", ""))
    if value < 0:
        raise ValueError(f"negative: {text}")
    return value

for text in ["42.5", "n/a", "-5", "1,120.5"]:
    try:
        print(to_kwh(text))
    except ValueError as reason:
        print("rejected:", reason)`,steps:['Press "Step through" and follow the way of the exception from the function to the except.','Add a test for values above 5,000 kWh, which are probably typing mistakes.','Write a small file with <code>open("test.txt", "w")</code> and read it again in the same program.','Write a program that asks for a number until it gets one, with try and while.']},
 exs:[{gen:GEN.kind},{gen:GEN.flow},{gen:GEN.rows},
  word('What does this program print?',['1 2'],'The first call returns 1. In the second one, int("x") raises a ValueError, and 2 is returned.','Go through both calls.',{fig:L(R`def f(text):
    try:
        return 1 if int(text) else 0
    except ValueError:
        return 2

print(f("7"), f("x"))`),py:R`def f(text):
    try:
        return 1 if int(text) else 0
    except ValueError:
        return 2

print(f("7"), f("x"))`}),
  mc('Which mode is right for a log to which one line is added every hour?',['"r"','"w"','"a"','"x"'],2,['That is for reading.','Then only the last line would be left.','Correct: append adds at the end and keeps the rest.','That fails as soon as the file exists.']),
  num('16 bits hold whole numbers from −32,768 to 32,767. How large is the largest number in a signed whole number of 8 bits?',127,'2⁷ − 1 = 127. One bit is needed for the sign.','Half of the 256 patterns stand for negative numbers.',{py:'print(2 ** 7 - 1)'})],exNeed:5,
 work:{t:'Readings from forty clinics',kind:'py',brief:'<p>The clinics are invented. The files lie in the folder of your program while it is tested. The hidden tests use files with other mistakes, and also with no data at all. Write functions that return or raise, as the task says.</p>',set:{pass:70,tasks:[
  {q:R`<p>Write <code>to_kwh(text)</code>. It returns the consumption as a float. Spaces at the ends and commas between the thousands are allowed. Anything that is no number, and any negative number, raises a <code>ValueError</code>.</p>`,start:R`def to_kwh(text):
    """Return ..."""
`,sol:R`def to_kwh(text):
    """Return a consumption in kWh. Raise ValueError if it is impossible."""
    value = float(text.replace(",", ""))
    if value < 0:
        raise ValueError(f"negative consumption: {text!r}")
    return value`,doc:1,tests:[{run:'to_kwh("42.5")'},{run:'to_kwh(" 1,120.5 ")'},{run:'to_kwh("n/a")',raises:'ValueError'},{run:'to_kwh("-5")',raises:'ValueError'},{hide:1,run:'to_kwh("0")'},{hide:1,run:'to_kwh("")',raises:'ValueError'},{hide:1,run:'to_kwh("12,345,678")'},{hide:1,run:'to_kwh("-0.01")',raises:'ValueError'}],hints:['float() already raises a ValueError for "n/a". You need not catch it.','Remove the commas first.','if value < 0: raise ValueError("…")'],edge:'0 is a possible consumption, an empty text is none.'},
  {q:R`<p>Write <code>read_numbers(name)</code>. The file has one number in each line. Return a tuple: the sum of the valid numbers, how many there were, and a list with the numbers of the bad lines (counted from 1). Empty lines are skipped and are not bad.</p><pre class="code">read_numbers("a.txt")
(80.5, 2, [2])</pre>`,start:R`def read_numbers(name):
    """Return the sum, the number of values and the bad lines."""
`,sol:R`def read_numbers(name):
    """Return the sum, the number of values and the numbers of the bad lines."""
    total, count, bad = 0, 0, []
    with open(name, encoding="utf-8") as file:
        for number, line in enumerate(file, start=1):
            if not line.strip():
                continue
            try:
                total += float(line)
                count += 1
            except ValueError:
                bad.append(number)
    return total, count, bad`,doc:1,tests:[{run:'read_numbers("a.txt")',files:{'a.txt':'42.5\nn/a\n38\n'}},{say:'a file with an empty line in the middle',run:'read_numbers("b.txt")',files:{'b.txt':'10\n\n20\n'}},{hide:1,run:'read_numbers("c.txt")',files:{'c.txt':''}},{hide:1,run:'read_numbers("d.txt")',files:{'d.txt':'\n x\n-3\n4,5\n  7.25  \n\n?\n'}},{hide:1,run:'read_numbers("missing.txt")',files:{'d.txt':''},raises:'FileNotFoundError'}],must:[['with','Open the file with with.']],hints:['enumerate(file, start=1) gives the numbers of the lines.','A line with only a line break: if not line.strip(): continue','Only the conversion belongs in the try.'],edge:'An empty file has the sum 0 and no bad lines. If the file is missing, do not catch the error: the caller must know.'},
  {q:R`<p>Write <code>totals(name)</code> for a CSV file with the columns <code>site</code>, <code>day</code> and <code>kwh</code>. Return a tuple: a dictionary with the sum for each site, and a list with the numbers of the rejected lines. The heading is line 1. Rejected are values that are no number or are negative. Commas between the thousands are allowed.</p><pre class="code">totals("readings.csv")
({'Kapoko': 80.5, 'Lunga': 1120.5}, [3, 5])</pre>`,start:R`import csv

def totals(name):
    """Return the kWh for each site and the numbers of the rejected lines."""
`,sol:R`import csv

def to_kwh(text):
    """Return a consumption in kWh. Raise ValueError if it is impossible."""
    value = float(text.replace(",", ""))
    if value < 0:
        raise ValueError(f"negative consumption: {text!r}")
    return value

def totals(name):
    """Return the kWh for each site and the numbers of the rejected lines."""
    by_site, rejected = {}, []
    with open(name, encoding="utf-8", newline="") as file:
        for number, row in enumerate(csv.DictReader(file), start=2):
            try:
                kwh = to_kwh(row["kwh"])
            except ValueError:
                rejected.append(number)
                continue
            by_site[row["site"]] = by_site.get(row["site"], 0) + kwh
    return by_site, rejected`,doc:1,tests:[{run:'totals("readings.csv")',files:{'readings.csv':DATA}},{say:'a second file without mistakes',run:'totals("b.csv")',files:{'b.csv':'site,day,kwh\nA,1,1\nB,1,2\nA,2,3\n'}},{hide:1,run:'totals("c.csv")',files:{'c.csv':'site,day,kwh\n'}},{hide:1,run:'totals("d.csv")',files:{'d.csv':'day,kwh,site\n1,,X\n2,5,"North, old"\n3,7,"North, old"\n4,0,Y\n'}},{hide:1,run:'totals("e.csv")',files:{'e.csv':'site,day,kwh\nA,1,x\nA,2,-1\n'}}],hints:['csv.DictReader(file) gives a dictionary for each line. enumerate(…, start=2) gives the numbers.','Use your function to_kwh from task 1 in a try.','by_site[site] = by_site.get(site, 0) + kwh'],edge:'The columns can stand in another order, and a name of a site can contain a comma.'},
  {q:R`<p>Write <code>set_price(prices, article, price_k)</code>. It changes the price of an article in the dictionary and returns nothing. If the article does not exist, it raises a <code>KeyError</code>. If the price is not larger than 0, it raises a <code>ValueError</code>. In both cases the dictionary must stay as it was.</p>`,start:R`def set_price(prices, article, price_k):
    """Change ..."""
`,sol:R`def set_price(prices, article, price_k):
    """Change the price of an existing article. Raise KeyError or ValueError."""
    if article not in prices:
        raise KeyError(article)
    if price_k <= 0:
        raise ValueError(f"price must be above 0: {price_k}")
    prices[article] = price_k`,doc:1,tests:[{say:'set_price(p, "MCB", 99) changes the price',run:'p = {"MCB": 95, "RCD": 480}\nset_price(p, "MCB", 99)\np'},{say:'an unknown article raises KeyError',run:'p = {"MCB": 95}\nset_price(p, "Pump", 99)',raises:'KeyError'},{say:'a price of 0 raises ValueError',run:'p = {"MCB": 95}\nset_price(p, "MCB", 0)',raises:'ValueError'},{hide:1,run:'p = {"MCB": 95}\ntry:\n    set_price(p, "MCB", -1)\nexcept ValueError:\n    pass\np'},{hide:1,run:'p = {"MCB": 95}\ntry:\n    set_price(p, "Pump", 5)\nexcept KeyError:\n    pass\np'},{hide:1,run:'set_price({"MCB": 95}, "MCB", 0.5)'}],hints:['Check first, change last.','raise KeyError(article) and raise ValueError("…")','Without a return, the function gives None, as asked.'],edge:'Look at the dictionary after a refused change. Is there a new key, or a wrong price?'},
  {q:R`<p>Write <code>write_orders(stock_name, order_name, minimum)</code>. It reads a CSV file with the columns <code>article</code> and <code>pieces</code>. For each article with fewer pieces than <code>minimum</code> it writes a line into a new CSV file with the columns <code>article</code> and <code>order</code>. The order fills the stock up to the minimum. Return the number of lines written, without the heading. If the stock file is missing, return <code>None</code> and write nothing.</p><pre class="code">article,order
RCD,7</pre>`,start:R`import csv

def write_orders(stock_name, order_name, minimum):
    """Write the orders and return how many there are."""
`,sol:R`import csv

def write_orders(stock_name, order_name, minimum):
    """Write the orders and return their number, or None without a stock file."""
    try:
        with open(stock_name, encoding="utf-8", newline="") as file:
            rows = list(csv.DictReader(file))
    except FileNotFoundError:
        return None
    count = 0
    with open(order_name, "w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(["article", "order"])
        for row in rows:
            missing = minimum - int(row["pieces"])
            if missing > 0:
                writer.writerow([row["article"], missing])
                count += 1
    return count`,doc:1,tests:[{say:'the file with a minimum of 10',run:'n = write_orders("s.csv", "o.csv", 10)\nn, open("o.csv").read().split()',files:{'s.csv':'article,pieces\nMCB,12\nRCD,3\n'}},{say:'without a stock file the result is None, and no file is written',run:'import os\nwrite_orders("none.csv", "o.csv", 10), os.path.exists("o.csv")',files:{'s.csv':''}},{hide:1,run:'n = write_orders("s.csv", "o.csv", 5)\nn, open("o.csv").read().split()',files:{'s.csv':'article,pieces\nMCB,5\nRCD,30\n'}},{hide:1,run:'import csv\nn = write_orders("s.csv", "o.csv", 4)\nn, list(csv.reader(open("o.csv", newline="")))',files:{'s.csv':'article,pieces\n"Cable, red",0\n"Cable, blue",1\nPlug,9\n'}}],hints:['First read everything into a list, then write. The two files are open one after the other.','try with except FileNotFoundError around the opening for reading only.','Use csv.writer(file).writerow([...]). It sets quotes if a name contains a comma.'],edge:'A name with a comma must stand in quotes. And exactly the minimum is enough.'}]}},
 mist:[['except: without a name','Your own slips are hidden','except ValueError:'],['except … pass','Data disappear without a trace','Count and note what was rejected'],['A wrong value becomes 0','Sums and averages are wrong, and nobody sees it','Raise an error or reject the line'],['The file from which you read is opened with "w"','The data are gone','A new file, renamed at the end'],['split(",") for CSV','Values with commas are cut','The module csv']],
 fix:[['FileNotFoundError','The name is spelled differently, or the file is in another folder','Print os.getcwd() and os.listdir()'],['ValueError: could not convert string to float','The heading, an empty line or a word instead of a number','Print the number of the line and repr(text)'],["KeyError: 'kwh'",'The column has another name, or an invisible sign at its beginning','Print reader.fieldnames. Try encoding="utf-8-sig"'],['The new file is empty','It was not closed when it was read','Use with, and read it after the block']],
 kc:check([GEN.kind,GEN.flow,GEN.rows],POOL),
 sum:['Read a traceback from the last line: kind, reason, and then the place in your own program.','Catch only the errors that you expect, as close as possible to the line that can fail.','raise rejects an impossible value where it is found. The caller decides what happens.','with closes a file in any case. Give the encoding: utf-8.','CSV is read with the module csv. All values are texts and must be checked.','read = used + rejected. Mode "w" empties a file at once, so write to a new one and rename it.'],
 read:[['Python Software Foundation: Errors and Exceptions, The Python Tutorial, chapter 8 (documentation)','https://docs.python.org/3/tutorial/errors.html'],['Python Software Foundation: Reading and Writing Files, The Python Tutorial, chapter 7 (documentation)','https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files'],['Python Software Foundation: csv, CSV File Reading and Writing (documentation)','https://docs.python.org/3/library/csv.html'],['Y. Shafranovich: Common Format and MIME Type for Comma-Separated Values (CSV) Files, RFC 4180 (2005)','https://www.rfc-editor.org/rfc/rfc4180'],['J. L. Lions and others: Ariane 5, Flight 501 Failure, Report by the Inquiry Board, Paris, 19 July (1996)','https://www-users.cse.umn.edu/~arnold/disasters/ariane5rep.html'],['J. B. Goodenough: Exception Handling: Issues and a Proposed Notation. Communications of the ACM 18(12) (1975)','https://doi.org/10.1145/361227.361230'],['A. B. Downey: Think Python, 3rd edition, chapter 13. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap13.html']],
 quiz:[
 {q:'try: x = int("a") with except KeyError: x = 0. What happens?',o:['x becomes 0','The program stops with a ValueError','x becomes "a"','Nothing, the line is skipped'],a:1,why:['KeyError does not fit.','Correct: no except fits, so the exception goes on.','int does not return texts.','An error is not skipped by itself.']},
 {q:'Which statement about finally is right?',o:['It runs only after an error','It runs with and without an error','It runs only if no except fits, as the last way out','It repeats the try block'],a:1,why:['It also runs if everything went well.','Correct: that makes it the place for cleaning up.','It runs in that case too, but not only then.','Nothing is repeated.']},
 {q:'Why did the second guidance unit of Ariane 501 not help?',o:['It was switched off to save power','It ran the same program','It had not been mounted because of its weight','It was started too late'],a:1,why:['It was running.','Correct: a copy helps against broken hardware, not against a mistake in the program.','It was on board.','It had been running from the beginning.']},
 {q:'A report says: 5,000 lines read, 4,900 used, 60 rejected. What do you conclude?',o:['Everything is in order','40 lines have disappeared without a word','The file had 40 headings','The used lines contain 60 mistakes'],a:1,why:['4,900 + 60 is not 5,000.','Correct: some case is neither counted as used nor as rejected.','A file has one heading.','The rejected ones are not among the used ones.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY11};
