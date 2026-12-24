// NAZON CS Lab: course content - Python, lesson 9 (dictionaries and sets). The shop, its stock and the cooperative are invented.
const PY9=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const ART=['MCB','RCD','lamp','cable','socket','fuse','switch','plug'];
const GEN={
 ops(rnd){const[a,b,c]=some(rnd,ART,3),x=2+rnd(20),y=2+rnd(20),z=1+rnd(9),k=rnd(6),[l,v,w]=[[`stock["${a}"] = stock["${a}"] + ${z}\nprint(stock["${a}"])`,x+z,`The value of "${a}" grows from ${x} to ${x+z}.`],[`print(stock.get("${c}", ${z}))`,z,`There is no key "${c}", so get gives the second argument, ${z}.`],[`stock["${c}"] = ${z}\nprint(len(stock))`,3,`A new key is added. Now there are three pairs.`],[`stock["${a}"] = ${z}\nprint(len(stock))`,2,'The key exists already. Its value is replaced, and the number of pairs stays 2.'],[`del stock["${a}"]\nprint(sum(stock.values()))`,y,`After del only "${b}" is left.`],[`total = 0\nfor name in stock:\n    total = total + stock[name]\nprint(total)`,x+y,'The loop goes through the keys, and stock[name] is the value.']][k],cd=`stock = {"${a}": ${x}, "${b}": ${y}}\n${l}`;return num('What does this program print?',v,`${w} The result is ${v}.`,'Write the pairs down, and change them line by line.',{fig:L(cd),py:cd})},
 count(rnd){const K=some(rnd,['power','water','road','light'],3),A=Array.from({length:7},()=>pick(rnd,K)),q=pick(rnd,K),n=A.filter(x=>x===q).length,cd=`calls = ${JSON.stringify(A).replace(/,/g,', ')}\nhow_many = {}\nfor kind in calls:\n    how_many[kind] = how_many.get(kind, 0) + 1\nprint(how_many.get("${q}", 0))`;return num('What does this program print?',n,`"${q}" stands ${n} time${n===1?'':'s'} in the list.`,'The program counts how often each kind appears.',{fig:L(cd),py:cd})},
 sets(rnd){const A=some(rnd,[1,2,3,4,5,6,7,8,9],5).sort(),B=some(rnd,[1,2,3,4,5,6,7,8,9],4).sort(),k=rnd(4),[o,f,w]=[['&',()=>A.filter(x=>B.includes(x)),'the items that are in both'],['|',()=>[...new Set([...A,...B])],'the items that are in at least one of them'],['-',()=>A.filter(x=>!B.includes(x)),'the items of the first set that are not in the second'],['^',()=>[...A.filter(x=>!B.includes(x)),...B.filter(x=>!A.includes(x))],'the items that are in exactly one of them']][k],v=f().length;return num(`a = {${A.join(', ')}} and b = {${B.join(', ')}}. How many items has a ${o} b ?`,v,`a ${o} b contains ${w}: ${f().sort((p,q)=>p-q).join(', ')||'none'}. That makes ${v}.`,`${o} gives ${w}.`,{py:`print(len({${A.join(', ')}} ${o} {${B.join(', ')}}))`})},
 group(rnd){const N=['Mary','John','Ruth'],A=Array.from({length:5},()=>[pick(rnd,N),10*(1+rnd(12))]),q=pick(rnd,A.map(x=>x[0])),v=A.filter(x=>x[0]===q).reduce((s,x)=>s+x[1],0),cd=`kg = {}\nfor name, weight in [${A.map(x=>`("${x[0]}", ${x[1]})`).join(', ')}]:\n    kg[name] = kg.get(name, 0) + weight\nprint(kg["${q}"])`;return num('What does this program print?',v,`${q} delivered ${A.filter(x=>x[0]===q).map(x=>x[1]).join(' + ')} = ${v}.`,`Add up the weights of ${q} only.`,{fig:L(cd),py:cd})}};
const POOL=[
 mc('stock = {"MCB": 12}. What happens with print(stock["RCD"]) ?',['It prints 0','It prints None','A KeyError','A new key "RCD" with the value 0 is created'],2,['For that there is stock.get("RCD", 0).','That is what stock.get("RCD") gives.','Correct: the key does not exist.','Reading never creates a key.']),
 mc('What is printed? prices = {"lamp": 20, "lamp": 35} and then print(prices)',["{'lamp': 20, 'lamp': 35}","{'lamp': 35}","{'lamp': 20}","{'lamp': [20, 35]}"],1,['A key can exist only once.','Correct: the second value replaces the first one, without a message.','The later one wins.','Nothing is collected.'],{py:'prices = {"lamp": 20, "lamp": 35}\nprint(prices)'}),
 mc('Which value cannot be the key of a dictionary?',['"NZ-550"','4417','["A", 1]','("A", 1)'],2,['Texts are the most common keys.','Numbers are allowed.','Correct: a list can change, so its place in the table could not be found again.','A tuple cannot be changed, so it is allowed.']),
 mc('How long does it take to find a key in a dictionary with a million entries?',['About as long as in one with a thousand','A thousand times as long as in one with a thousand','About twice as long, because it must be sorted first','It depends on the alphabet'],0,['Correct: the place is calculated from the key, whatever the size is.','That would be so in a list that is searched one by one.','Nothing is sorted.','The order of the letters is not used.']),
 mc('for x in stock: What does x get, if stock is a dictionary?',['The keys','The values','Pairs of key and value','The positions 0, 1, 2 …'],0,['Correct: use stock.values() for the values and stock.items() for pairs.','For that you need stock.values().','For that you need stock.items().','A dictionary has no positions.']),
 mc('How do you get the article with the largest stock?',['max(stock)','max(stock, key=stock.get)','max(stock.values())','stock.max()'],1,['This gives the last key in the alphabet.','Correct: the keys are compared by their values.','This gives the number, but not the article.','There is no such method.'],{py:'stock = {"MCB": 12, "lamp": 40}\nprint(max(stock, key=stock.get))',pyout:'lamp'}),
 mc('What is the use of a set?',['It keeps the order in which the items were added','It holds each item once and answers "is it in there?" quickly','It is a list that cannot be changed','It stores pairs of a name and a value, like a dictionary'],1,['A set has no fixed order.','Correct: duplicates disappear by themselves.','That is a tuple. A set can be changed.','A set has only keys and no values.']),
 mc('names = ["Mary", "John", "Mary"]. What does len(set(names)) give?',['3','2','1','An error'],1,['Mary counts once.','Correct: two different names.','John is there as well.','A list can be turned into a set.'],{py:'print(len(set(["Mary", "John", "Mary"])))'}),
 mc('Which key is the best for the customers of a shop?',['The first name','The surname and the first name','A customer number','The town'],2,['Many people have the same one.','There are also people with the same full name.','Correct: it is given once and never changes.','Many customers live in one town.'])];
return{id:'py9',std:2,lang:'py',t:'Dictionaries and sets',level:'Intermediate',mins:110,time:[['Reading and figures',40],['Worked examples and exercises',20],['Laboratory',15],['Assignment and knowledge check',35]],checked:'24 December 2026',mh:'Mistakes with dictionaries',fh:'Trouble with dictionaries',
 obj:['Create, read and change a dictionary, and handle missing keys','Explain why a key is found so quickly, and which values can be keys','Count and add up by groups','Sort the contents by key or by value','Choose between list, dictionary and set for a given task','Compare two lists of names with sets'],
 proof:[['th:0','ex:0'],['th:1'],['th:2','ex:1','ex:3'],['th:3'],['th:4'],['th:5','ex:2']],
 pre:[['py8','Lists, tuples and sorting']],
 intro:R`<p>A shop for electrical goods has 900 articles. A customer asks: "How many 20-ampere breakers do you have, and what do they cost?" In a list you would have to go through 900 entries. Nobody asks for "article number 417 in the list". People ask by <b>name</b>.</p><p>A dictionary stores values under names. You say the name and get the value, as in a telephone book. But unlike a telephone book, nothing has to be leafed through. It is the most useful data structure of Python, and with it many programs become half as long.</p>`,
 terms:[['Dictionary','Pairs of key and value. In Python: dict.'],['Key','The name under which a value is stored. Each key exists once.'],['Value','What is stored under a key.'],['Hash value','A number that is calculated from a key. It says where the pair is kept.'],['Collision','Two different keys that get the same place.'],['Grouping','Collecting values that share a property under one key.'],['Set','Different items without values and without a fixed order.'],['Intersection','What is in both sets: a & b.'],['Difference','What is in the first set but not in the second: a - b.'],['Record','The facts about one thing, for example as a dictionary with the keys name, price and stock.']],
 parts:[
 {h:'Values under a name',body:R`${P(R`stock = {"MCB 20 A": 12, "RCD": 3, "LED lamp": 40}
print(stock["RCD"])
stock["RCD"] = 8
stock["Socket"] = 25
print(stock)
print(len(stock), "Socket" in stock)`,"3\n{'MCB 20 A': 12, 'RCD': 8, 'LED lamp': 40, 'Socket': 25}\n4 True")}<p>In braces stand pairs of <b>key</b> and <b>value</b>, with a colon between them. The square brackets look like those of a list, but what stands in them is a key and not a position. With the same notation you change a value or add a new pair. Python does not ask which of the two you mean. So a misspelled key does not cause an error. It makes a second entry.</p>
<h4>When a key is missing</h4>${PE(R`stock = {"MCB 20 A": 12}
print(stock["mcb 20 a"])`,'',"KeyError: 'mcb 20 a'")}<p>There are two ways to deal with it. Test first with <code>in</code>, or use <code>get</code> with a value for the missing case:</p>${P(R`stock = {"MCB 20 A": 12}
print(stock.get("RCD", 0))
print(stock.get("RCD"))`,'0\nNone')}<p><code>get</code> is not always the better choice. For a stock, "not in the table" and "0 pieces" may mean the same. For a price they do not. A missing price that silently becomes 0 gives the goods away for nothing. There, the KeyError is a friend.</p>
<p><code>del stock["RCD"]</code> removes a pair. <code>stock.pop("RCD")</code> removes it and gives you the value.</p>`,
  ask:mc('ages = {"Mary": 30}. After ages["mary"] = 31, what is len(ages)?',['1','2','0','An error'],1,['The key "mary" is another text than "Mary".','Correct: capital and small letters make two different keys.','Nothing is removed.','A new key is simply added.'],{py:'ages = {"Mary": 30}\nages["mary"] = 31\nprint(len(ages))'})},
 {h:'Why is it so fast?',body:R`<p>A list is searched from the front. A dictionary <b>calculates</b> where a key must be. From the key it makes a number, the <b>hash value</b>, and from this number the place in a table. Try it with a small table of eight places. The calculation is simpler than the one that Python uses, but the idea is the same.</p>`,fig:'hash',after:R`<p>To find a key again, the same calculation is made, and Python looks directly at the right place. If another key is there, it goes on to the next one, until it finds the key or a free place. As long as enough places are free, one or two looks are enough, whether there are ten entries or ten million. When the table gets full, Python builds a larger one and moves everything.</p>
<h4>Two consequences</h4><ol><li>A key must not change. If its characters changed, the calculation would lead to another place, and the value would be lost. So texts, numbers and tuples can be keys, but lists cannot: <code>TypeError: unhashable type: 'list'</code>.</li><li>A key exists only once. The same key always leads to the same place.</li></ol>
<p>In an experiment you can measure the difference. In a list of 100,000 names, looking for a missing one takes about a thousandth of a second. In a dictionary it takes less than a tenth of a millionth. If you do it for each of 100,000 orders, that is the difference between two minutes and the blink of an eye.</p>`,
  ask:mc('Which of these can be a key: the date (2026, 12, 24) as a tuple, or [2026, 12, 24] as a list?',['Both','Only the tuple','Only the list','Neither of them'],1,['A list can change.','Correct: a tuple cannot be changed, so its hash value stays the same.','It is just the other way round.','A tuple is allowed.'])},
 {h:'Counting and grouping',body:R`<p>A help desk notes the kind of each call. How many were there of each kind? With <code>if</code> you would have to know all kinds beforehand. With a dictionary, the kinds turn up by themselves. Follow the program.</p>`,fig:'run-count',after:R`<p>The important line is <code>how_many[kind] = how_many.get(kind, 0) + 1</code>. Read it as: "take the old number, or 0 if there is none yet, and add 1". This is the accumulator from lesson 6, but with one accumulator for each key.</p>
<h4>Adding up by groups</h4><p>If you add an amount instead of 1, you get a sum for each group:</p>${P(R`deliveries = [("Mary", 420), ("John", 300), ("Mary", 85), ("Ruth", 110)]
kg = {}
for name, weight in deliveries:
    kg[name] = kg.get(name, 0) + weight
print(kg)`,"{'Mary': 505, 'John': 300, 'Ruth': 110}")}<p>If you know SQL: this is <code>GROUP BY name</code> with <code>SUM(weight)</code>. Here you see how a database could do it.</p>
<h4>Collecting instead of adding</h4><p>Sometimes the single values should be kept. Then the value is a list:</p>${P(R`deliveries = [("Mary", 420), ("John", 300), ("Mary", 85)]
by_name = {}
for name, weight in deliveries:
    if name not in by_name:
        by_name[name] = []
    by_name[name].append(weight)
print(by_name)`,"{'Mary': [420, 85], 'John': [300]}")}<p>Two tests help with grouping: the sum over all groups must be the sum over all items, and the number of items over all groups must be the length of the original list.</p>`,
  ask:num('fruit = ["mango", "banana", "mango", "orange", "mango"] is counted with a dictionary. How many pairs does it have at the end?',3,'One pair for each different fruit: mango, banana, orange.','A key exists only once.',{py:'print(len(set(["mango", "banana", "mango", "orange", "mango"])))'})},
 {h:'Going through a dictionary',body:R`${P(R`stock = {"RCD": 3, "MCB": 12, "Lamp": 40}
for article, pieces in stock.items():
    print(f"{article:<6}{pieces:>4}")`,'RCD      3\nMCB     12\nLamp    40')}<p>A loop over the dictionary itself gives the keys. <code>.values()</code> gives the values, <code>.items()</code> the pairs. The order is the one in which the keys were added. Python promises this since version 3.7.</p>
<h4>Sorting</h4><p>A dictionary is not sorted. You sort its pairs, and get a <b>list</b> of tuples:</p>${P(R`stock = {"RCD": 3, "MCB": 12, "Lamp": 40}
print(sorted(stock))
print(sorted(stock.items(), key=lambda pair: pair[1], reverse=True))
print(max(stock, key=stock.get))`,"['Lamp', 'MCB', 'RCD']\n[('Lamp', 40), ('MCB', 12), ('RCD', 3)]\nLamp")}
<p>In the last line, <code>max</code> goes through the keys and compares them by what <code>stock.get</code> gives for each: by the stock.</p>
<h4>Not while you go through</h4><p>If you add or remove keys while a loop goes through the dictionary, Python stops with a RuntimeError. Build a new one with a comprehension:</p>${P(R`stock = {"RCD": 0, "MCB": 12, "Lamp": 0}
print({name: n for name, n in stock.items() if n > 0})`,"{'MCB': 12}")}`,
  ask:mc('prices = {"b": 5, "a": 9}. What does list(prices.values()) give?',['[5, 9]','[9, 5]',"['b', 'a']","[('b', 5), ('a', 9)]"],0,['Correct: the values in the order in which the pairs were added.','For that the keys would have to be sorted.','Those are the keys.','That is list(prices.items()).'],{py:'prices = {"b": 5, "a": 9}\nprint(list(prices.values()))'})},
 {h:'Records, and which structure to choose',body:R`<p>An article has several properties. Then the value itself is a dictionary:</p>${P(R`articles = {
    "NZ-101": {"name": "MCB 20 A", "price_k": 95.0, "stock": 12},
    "NZ-102": {"name": "RCD 30 mA", "price_k": 480.0, "stock": 3},
}
print(articles["NZ-102"]["price_k"])
articles["NZ-101"]["stock"] -= 2
print(articles["NZ-101"]["stock"])
value = sum(a["price_k"] * a["stock"] for a in articles.values())
print(value)`,'480.0\n10\n2390.0')}<p>Read <code>articles["NZ-102"]["price_k"]</code> from left to right: first the article, then its price. Data in this form is called JSON when it is sent over the internet. Nearly every web service speaks it, and the module <code>json</code> translates in both directions.</p>
<h4>What is a good key?</h4><p>A key must be <b>unique</b> and should <b>never change</b>. The name of an article does neither: there are two suppliers of "LED lamp", and next year it is called "LED lamp 9 W". Use a number of your own. It is the same consideration as with the primary key of a database.</p>
<h4>List, dictionary or set?</h4><table class="t"><tr><th>Question</th><th>Structure</th></tr><tr><td>Which was the third one? In which order?</td><td>list</td></tr><tr><td>What belongs to this name?</td><td>dictionary</td></tr><tr><td>Is it in there or not? Which are different?</td><td>set</td></tr><tr><td>A few facts that belong together and do not change</td><td>tuple</td></tr></table>`,
  ask:mc('A gate checks the number of a ticket against 20,000 valid numbers. Which structure fits best?',['A list','A set','A dictionary from position to number, so that the order is kept','A tuple'],1,['It works, but each check goes through up to 20,000 items.','Correct: only "is it in there?" is asked.','Nobody asks for a position.','It is searched one by one, like a list.'])},
 {h:'Sets: comparing two lists',body:R`<p>A <b>set</b> is a dictionary without values. Each item is in it once or not at all. With sets you compare lists as in mathematics.</p>${P(R`registered = {"Mary", "John", "Ruth", "Peter"}
paid = {"Mary", "Ruth", "Esther"}
print(sorted(registered & paid))
print(sorted(registered - paid))
print(sorted(paid - registered))
print(len(registered | paid))`,"['Mary', 'Ruth']\n['John', 'Peter']\n['Esther']\n5")}<ul><li>$A \cap B$, in Python <code>a &amp; b</code>: in both.</li><li>$A \setminus B$, in Python <code>a - b</code>: in a, but not in b.</li><li>$A \cup B$, in Python <code>a | b</code>: in at least one.</li></ul>
<p>The third line of the program is often the most interesting one. Esther has paid but is not registered. A misspelled name? Somebody forgotten? Whoever looks only for those who have not paid does not notice her.</p>
<p>For the numbers this check always holds:</p>$$|A \cup B| = |A| + |B| - |A \cap B|$$<p>Here: $5 = 4 + 3 - 2$.</p>
<p>A set has no order. The output can look different from one run to the next, so sort it for people. An empty set is written <code>set()</code>, because <code>{}</code> is an empty dictionary. And to remove duplicates from a list but keep its order, use <code>list(dict.fromkeys(names))</code>.</p>`,
  ask:num('120 people have registered, 95 have paid, and 90 of them are on both lists. How many people are on at least one of the lists?',125,'120 + 95 − 90 = 125. The 90 would otherwise be counted twice.','Add both and subtract those who were counted twice.',{py:'print(120 + 95 - 90)'})}],
 we:[
 {t:'What is the stock worth?',given:'<p>One dictionary holds the pieces, another one the prices. Print the value of the stock and name articles without a price.</p>',
  steps:[['Which dictionary leads?','The stock. Each article in it must be counted or reported.'],['What if the price is missing?','Do not take 0. Collect the name in a list.'],['Write it.',P(R`stock = {"MCB": 12, "RCD": 3, "Clip": 200}
price_k = {"MCB": 95, "RCD": 480}

value_k = 0
missing = []
for article, pieces in stock.items():
    if article in price_k:
        value_k = value_k + pieces * price_k[article]
    else:
        missing.append(article)
print("Value: K", value_k)
print("No price:", missing)`,"Value: K 2580\nNo price: ['Clip']")],['Check.','12 × 95 = 1,140 and 3 × 480 = 1,440. Together 2,580.'],['And the other way round?','A price for an article that is not in stock does no harm here. If you want to know it: <code>set(price_k) - set(stock)</code>.']],
  result:'The report says what it does not know. A value without this remark would be too low, and nobody would see it.'},
 {t:'The three most frequent faults',given:'<p>A list of fault reports is to be counted. Print the most frequent kinds first, with equal numbers in alphabetical order.</p>',
  steps:[['Count.','With a dictionary and get.'],['Sort.','By the number, falling, then by the name, rising. The key is a tuple with a minus sign.'],['Cut.','A slice [:3].'],['Write it.',P(R`reports = ["pole", "fuse", "line", "fuse", "meter", "line", "fuse", "pole"]
count = {}
for kind in reports:
    count[kind] = count.get(kind, 0) + 1
ranking = sorted(count.items(), key=lambda pair: (-pair[1], pair[0]))
for kind, number in ranking[:3]:
    print(number, kind)`,'3 fuse\n2 line\n2 pole')],['The ready tool.','<code>from collections import Counter</code> and <code>Counter(reports).most_common(3)</code> do the same. With equal numbers, Counter keeps the order of appearance.']],
  result:'Count, sort, cut: three steps that occur in a great many reports.'},
 {t:'Turning a dictionary round',given:'<p>A dictionary tells which engineer looks after which district. The head office wants the opposite: for each engineer the list of districts.</p>',
  steps:[['Can we simply exchange key and value?','No. Mrs Tembo has two districts, and a key exists only once. One of them would be lost.'],['What must the value be?','A list.'],['Write it.',P(R`engineer = {"Chongwe": "Tembo", "Kafue": "Sakala", "Rufunsa": "Tembo"}
districts = {}
for district, name in engineer.items():
    districts.setdefault(name, []).append(district)
print(districts)`,"{'Tembo': ['Chongwe', 'Rufunsa'], 'Sakala': ['Kafue']}")],['What does setdefault do?','It gives the value of the key. If the key does not exist yet, it is first created with the empty list.'],['Check.','The lists together have 3 districts, as many as the original has pairs.']],
  result:'Turning round is safe only if every value occurs once. Otherwise collect the keys in lists.'}],
 cases:[{t:'Case study: the lamp that existed three times',body:R`<p class="note">Invented. Every shop that types article names knows the problem.</p><p>A wholesaler counts the stock in three halls. Each hall sends a list of names and pieces. The program adds them up with a dictionary:</p>${P(R`counted = [("LED lamp 9 W", 40), ("Led lamp 9 W", 25),
           ("LED lamp 9W", 60), ("RCD", 3)]
stock = {}
for name, pieces in counted:
    stock[name] = stock.get(name, 0) + pieces
print(stock)`,"{'LED lamp 9 W': 40, 'Led lamp 9 W': 25, 'LED lamp 9W': 60, 'RCD': 3}")}<p>For a person there are 125 lamps. For the dictionary there are three articles. The reorder program looks at "LED lamp 9 W", finds 40 pieces, which is less than the minimum of 50, and orders 200 more. The hall is full of lamps for two years.</p>
<p>The opposite case is worse. In the price list, somebody had typed the same number twice, for two different articles. The dictionary kept the second one. For three weeks a pump was sold at the price of a plug.</p>
<h4>The measures</h4><ol><li>The key is the article number and not the name.</li><li>Before a name is used as a key in an intermediate step, it is brought into a normal form: <code>name.lower().replace(" ", "")</code>.</li><li>When the price list is read, the program checks <code>if number in prices:</code> and reports the duplicate. It does not overwrite.</li><li>After every import, the number of lines read is compared with the number of keys. If they differ, a person looks at it.</li></ol>${P(R`lines = [("101", 95), ("102", 480), ("101", 12)]
prices = {}
for number, price in lines:
    if number in prices:
        print("Twice in the list:", number)
    else:
        prices[number] = price
print(len(lines), "lines,", len(prices), "articles")`,'Twice in the list: 101\n3 lines, 2 articles')}`}],
 exp:{t:'Keys, counts and speed',aim:'Observe what happens with new, missing and repeated keys, and measure how quickly a dictionary and a list answer.',tools:['This page. Python runs in your browser, about 6 MB the first time'],theory:'You use the rule "each key once" and the idea of the calculated place.',setup:'Each step is a program of its own.',own:{say:'Here are the calls of the help desk.',py:R`calls = ["power", "water", "power", "road", "power", "water"]
how_many = {}
for kind in calls:
    how_many[kind] = how_many.get(kind, 0) + 1
for kind, number in sorted(how_many.items(), key=lambda p: -p[1]):
    print(f"{kind:<8}{number}")`},
  steps:[
  {t:'The same key twice.',guess:'How many pairs will there be, and with which value?',py:R`price = {"lamp": 20, "fuse": 5, "lamp": 35}
print(price, len(price))`,want:'Two pairs. The second lamp replaced the first one without a message.',see:lines("{'lamp': 35, 'fuse': 5} 2")},
  {t:'A misspelled key.',guess:'What will be printed?',py:R`stock = {"cable": 10}
stock["cabel"] = stock.get("cabel", 0) + 5
print(stock)`,want:'Two entries, cable with 10 and cabel with 5. Python cannot know that it was a slip.',see:lines("{'cable': 10, 'cabel': 5}")},
  {t:'A missing price.',guess:'What will happen in the last line?',py:R`price = {"MCB": 95}
print(3 * price.get("RCD", 0))
print(3 * price["RCD"])`,want:'get gives 0, and three RCDs cost nothing. The square brackets stop with a KeyError. Here, the error is the better answer.',see:stops('KeyError','0')},
  {t:'A list as a key.',guess:'Allowed or not?',py:R`place = {}
place[(3, 7)] = "shelf A"
print(place[(3, 7)])
place[[3, 7]] = "shelf B"`,want:'The tuple works, the list does not: TypeError, unhashable type.',see:stops('TypeError','shelf A')},
  {t:'Going through while deleting.',guess:'What will happen?',py:R`stock = {"a": 0, "b": 5, "c": 0}
for name in stock:
    if stock[name] == 0:
        del stock[name]
print(stock)`,want:'A RuntimeError: the size of the dictionary has changed during the loop.',see:stops('RuntimeError','')},
  {t:'The sum over groups must be the sum over all.',py:R`sales = [("Mon", 40), ("Tue", 25), ("Mon", 10), ("Wed", 5), ("Tue", 20)]
by_day = {}
for day, amount in sales:
    by_day[day] = by_day.get(day, 0) + amount
print(by_day)
print(sum(by_day.values()) == sum(amount for day, amount in sales))`,want:'50, 45 and 5, and True.',see:lines("{'Mon': 50, 'Tue': 45, 'Wed': 5}\nTrue")},
  {t:'How often must a list and a dictionary compare? The class counts the comparisons.',notrace:1,guess:'How many comparisons will the dictionary need?',py:R`class Name:
    compared = 0
    def __init__(self, text):
        self.text = text
    def __eq__(self, other):
        Name.compared += 1
        return self.text == other.text
    def __hash__(self):
        return hash(self.text)

names = [Name(f"member {i}") for i in range(5000)]
table = {name: 1 for name in names}
wanted = Name("member 4999")
Name.compared = 0
wanted in names
print("list:", Name.compared)
Name.compared = 0
wanted in table
print("dictionary:", Name.compared)`,want:'The list needs 5000 comparisons, the dictionary only one.',see:lines('list: 5000\ndictionary: 1')},
  {t:'Comparing two lists.',guess:'Who is in the last line?',py:R`registered = {"Mary", "John", "Ruth"}
paid = {"Mary", "Ruth", "Esther"}
print("both:", sorted(registered & paid))
print("not paid:", sorted(registered - paid))
print("not registered:", sorted(paid - registered))`,want:'Esther. She has paid but is not on the list of registrations.',see:lines("both: ['Mary', 'Ruth']\nnot paid: ['John']\nnot registered: ['Esther']")},
  {t:'Duplicates disappear.',py:R`numbers = [7, 3, 7, 7, 1, 3]
print(len(numbers), len(set(numbers)))
print(list(dict.fromkeys(numbers)))`,want:'6 values, 3 different ones. dict.fromkeys keeps the order of the first appearance.',see:lines('6 3\n[7, 3, 1]')}],
  ask:[mc('Which steps show an error that Python does not report?',['Steps 1 and 2','Steps 3 and 4','Steps 4 and 5','Steps 5 and 6'],0,['Correct: a replaced value and a misspelled key. Both programs run without a message.','In both of them Python stops with a message at the end.','Both stop with a message.','Step 5 stops with a message, and step 6 is right.']),
   mc('Why did the dictionary need only one comparison in step 7?',['The place is calculated from the key, and one look confirms it','It compares all keys at the same time','It had stored the answer of the list','The names were sorted before'],0,['Correct: the comparison makes sure that no other key stands there.','A computer compares one after the other.','Nothing was stored.','Nothing was sorted.']),
   num('A list of 80 names has 6 names that appear exactly twice. All others appear once. How many items does the set of these names have?',74,'Each of the 6 names loses one of its two entries: 80 − 6 = 74.','How many entries disappear?',{py:'names = list(range(74)) + list(range(6))\nprint(len(names) - 80 + len(set(names)))'}),
   mc('How can step 5 be repaired?',['With while instead of for','By building a new dictionary with the pairs that stay','By using del twice','By sorting the dictionary first'],1,['The problem stays.','Correct: {name: n for name, n in stock.items() if n > 0}','A second del does not help.','The order is not the problem.'])],
  talk:{q:'An owner wants to look up prices by the name of the article. Explain to him what can go wrong with names as keys, with one example of two entries that should be one, and one of one entry that should be two. What do you suggest?',min:40,model:'"LED lamp 9 W" and "LED lamp 9W" are the same lamp, but two different keys. The stock would be split, and the program would order too much. On the other hand, two suppliers may both call their article "Socket white". With the name as the key, the second price would replace the first one without a message. I suggest an article number as the key, given once and never changed. The name is stored inside the record and can be corrected at any time. When the list is read, the program reports every number that appears twice.'}},
 lab:{tool:'py',preset:R`stock = {"MCB": 12, "RCD": 3, "Lamp": 40}
for article, pieces in sorted(stock.items()):
    print(f"{article:<8}{pieces:>4}")
print("Together:", sum(stock.values()))`,steps:['Add an article and change another one. Print the number of pairs.','Count the letters in your full name, without the spaces.','Press "Step through" with the counting program and watch the dictionary grow.','Turn a dictionary {name: town} round into {town: [names]}.']},
 exs:[{gen:GEN.ops},{gen:GEN.count},{gen:GEN.sets},{gen:GEN.group},
  word('What does this program print?',["['b', 'c', 'a']"],'The keys are sorted by their values: 1, 2, 3 belong to b, c, a.','key=d.get means: compare by the value.',{fig:L(R`d = {"a": 3, "b": 1, "c": 2}
print(sorted(d, key=d.get))`),py:R`d = {"a": 3, "b": 1, "c": 2}
print(sorted(d, key=d.get))`}),
  num('A table with 8 places holds the keys with the hash values 10, 18 and 5. The place is the remainder after division by 8. A key whose place is taken goes to the next free one. At which place does 18 end up, if it is added as the second one?',3,'10 % 8 = 2 is taken by the first key. 18 % 8 = 2 as well, so it goes to place 3.','Calculate the remainders first.',{py:'print(18 % 8 + 1)'})],exNeed:5,
 work:{t:'Stock, sales and members',kind:'py',brief:'<p>The shop and the cooperative are invented. The page puts other data into your programs. Pay attention to keys that are missing in one of two dictionaries.</p>',set:{pass:70,tasks:[
  {q:R`<p>Print the value of the stock. Articles without a price must not be counted as 0. They are listed in alphabetical order. If every article has a price, the second line says <code>No price: none</code>.</p><pre class="code">Value: K 2580
No price: Clip</pre>`,start:R`stock = {"MCB": 12, "RCD": 3, "Clip": 200}
price_k = {"MCB": 95, "RCD": 480, "Pump": 9500}
`,sol:R`stock = {"MCB": 12, "RCD": 3, "Clip": 200}
price_k = {"MCB": 95, "RCD": 480, "Pump": 9500}

value_k = 0
missing = []
for article, pieces in stock.items():
    if article in price_k:
        value_k = value_k + pieces * price_k[article]
    else:
        missing.append(article)
print("Value: K", value_k)
print("No price:", ", ".join(sorted(missing)) or "none")`,tests:[{say:'with the given data'},{say:'all prices known',set:{stock:'{"MCB": 2}'}},{hide:1,set:{stock:'{}'}},{hide:1,set:{stock:'{"Zip": 1, "Arm": 4, "RCD": 0}'}},{hide:1,set:{stock:'{"MCB": 1, "RCD": 1}',price_k:'{"MCB": 0, "RCD": 10}'}}],hints:['Go through the stock, not through the prices.','if article in price_k: … else: missing.append(article)','", ".join(sorted(missing)) puts the names in one text. For the empty list use an if.'],edge:'A price of 0 is a price. And several articles without a price are listed in alphabetical order.'},
  {q:R`<p>Count the fault reports and print each kind with its number, the most frequent first, equal numbers in alphabetical order. Capital letters and spaces at the ends must not make a difference: "Fuse " and "fuse" are the same.</p><pre class="code">fuse: 3
line: 2
pole: 1</pre>`,start:'reports = ["fuse", "line", "Fuse ", "pole", "line", "fuse"]\n',sol:R`reports = ["fuse", "line", "Fuse ", "pole", "line", "fuse"]

count = {}
for report in reports:
    kind = report.strip().lower()
    count[kind] = count.get(kind, 0) + 1
for kind, number in sorted(count.items(), key=lambda pair: (-pair[1], pair[0])):
    print(f"{kind}: {number}")`,tests:[{say:'the given list'},{say:'["b", "a", "B"]',set:{reports:'["b", "a", "B"]'}},{hide:1,set:{reports:'["wire", " Wire", "WIRE ", "meter", "arm", "Arm"]'}},{hide:1,set:{reports:'[]'}},{hide:1,set:{reports:'["z", "y", "x"]'}}],hints:['First bring each report into one form with strip() and lower().','count[kind] = count.get(kind, 0) + 1','Sort the pairs with key=lambda pair: (-pair[1], pair[0]).'],edge:'With equal numbers the alphabet decides.'},
  {q:R`<p>Add up the deliveries of each farmer. Print the names in alphabetical order with the number of deliveries and the total weight, and at the end the total of all.</p><pre class="code">John: 1 delivery, 300 kg
Mary: 2 deliveries, 505 kg
Together: 805 kg</pre>`,start:'deliveries = [("Mary", 420), ("John", 300), ("Mary", 85)]\n',sol:R`deliveries = [("Mary", 420), ("John", 300), ("Mary", 85)]

by_name = {}
for name, weight in deliveries:
    by_name.setdefault(name, []).append(weight)
for name in sorted(by_name):
    weights = by_name[name]
    word = "delivery" if len(weights) == 1 else "deliveries"
    print(f"{name}: {len(weights)} {word}, {sum(weights)} kg")
print("Together:", sum(weight for name, weight in deliveries), "kg")`,tests:[{say:'the given list'},{say:'one farmer',set:{deliveries:'[("Ruth", 10), ("Ruth", 20), ("Ruth", 30)]'}},{hide:1,set:{deliveries:'[]'}},{hide:1,set:{deliveries:'[("Zulu", 5), ("Banda", 7), ("Zulu", 0), ("Mumba", 90)]'}},{hide:1,set:{deliveries:'[("A", 1.5), ("A", 2.5)]'}}],hints:['Collect the weights of each name in a list, or keep two dictionaries: one for the number and one for the sum.','for name in sorted(by_name): goes through the keys in alphabetical order.','One delivery, two deliveries: you need an if for the word.'],edge:'What is printed for an empty list? And a delivery of 0 kg is still a delivery.'},
  {q:R`<p>Make an order list. For each article in <code>minimum</code> compare the stock with the minimum. If there is less, order as many as are missing. An article that does not appear in the stock has 0 pieces. Print in alphabetical order. If nothing is needed, print <code>Nothing to order</code>.</p><pre class="code">Cable: order 5
RCD: order 7</pre>`,start:R`stock = {"MCB": 12, "RCD": 3, "Lamp": 40}
minimum = {"RCD": 10, "MCB": 10, "Cable": 5}
`,sol:R`stock = {"MCB": 12, "RCD": 3, "Lamp": 40}
minimum = {"RCD": 10, "MCB": 10, "Cable": 5}

order = {}
for article, least in minimum.items():
    pieces = stock.get(article, 0)
    if pieces < least:
        order[article] = least - pieces
if not order:
    print("Nothing to order")
for article in sorted(order):
    print(f"{article}: order {order[article]}")`,tests:[{say:'with the given data'},{say:'enough of everything',set:{stock:'{"MCB": 10, "RCD": 10, "Cable": 5}'}},{hide:1,set:{stock:'{}'}},{hide:1,set:{minimum:'{}'}},{hide:1,set:{stock:'{"RCD": 9, "MCB": 0}',minimum:'{"RCD": 10, "MCB": 1, "Zip": 0}'}}],hints:['Go through minimum, because every article in it must be checked.','stock.get(article, 0) is right here: not in the table means 0 pieces.','Collect the orders first, then print them sorted, or print Nothing to order.'],edge:'If the stock is exactly the minimum, nothing is ordered.'},
  {q:R`<p>Compare the list of registered members with the list of payments. Print three lines, each with sorted names or <code>none</code>:</p><pre class="code">Not paid: John, Peter
Paid twice: Mary
Not registered: Esther</pre>`,start:R`registered = ["Mary", "John", "Ruth", "Peter"]
payments = ["Mary", "Ruth", "Esther", "Mary"]
`,sol:R`registered = ["Mary", "John", "Ruth", "Peter"]
payments = ["Mary", "Ruth", "Esther", "Mary"]

times = {}
for name in payments:
    times[name] = times.get(name, 0) + 1
not_paid = set(registered) - set(payments)
twice = [name for name, number in times.items() if number > 1]
unknown = set(payments) - set(registered)
print("Not paid:", ", ".join(sorted(not_paid)) or "none")
print("Paid twice:", ", ".join(sorted(twice)) or "none")
print("Not registered:", ", ".join(sorted(unknown)) or "none")`,tests:[{say:'with the given lists'},{say:'everything in order',set:{registered:'["A", "B"]',payments:'["B", "A"]'}},{hide:1,set:{payments:'[]'}},{hide:1,set:{registered:'[]',payments:'["X", "Y", "X", "X"]'}},{hide:1,set:{registered:'["Zulu", "Banda", "Phiri"]',payments:'["Lungu", "Daka", "Lungu", "Daka"]'}}],hints:['Two of the three lines are differences of sets, in the two directions.','A set does not know how often a name appeared. For the second line you must count.','", ".join(sorted(names)) for the output, and none if it is empty.'],edge:'Somebody who is not registered can also have paid twice, or three times.'}]}},
 mist:[['A missing value becomes 0 without a word','Goods without a price are given away','Use get only where 0 is really meant'],['A name as the key','Spellings make several entries, equal names make one','A number of your own'],['Key and value are exchanged for turning round','Values that occur twice are lost','Collect the keys in lists'],['Keys are deleted inside the loop','RuntimeError','Build a new dictionary'],['The output of a set is taken as an order','It changes from run to run','sorted(…)']],
 fix:[["KeyError: 'RCD'",'The key does not exist, or is spelled differently','Print the keys, and compare capital letters and spaces'],["TypeError: unhashable type: 'list'",'A list is used as a key or put into a set','tuple(…)'],['RuntimeError: dictionary changed size during iteration','Keys are added or removed in the loop','Go through list(d) or build a new dictionary'],["AttributeError: 'dict' object has no attribute 'append'",'A dictionary is treated like a list','d[key] = value, or d[key].append(x) if the value is a list']],
 kc:check([GEN.ops,GEN.count,GEN.sets],POOL),
 sum:['A dictionary stores values under keys. Each key exists once, and a new value replaces the old one.','d[key] stops if the key is missing. d.get(key, x) gives x. Choose deliberately.','The place of a key is calculated. So a search takes about the same time for any size.','count[k] = count.get(k, 0) + 1 counts. With an amount instead of 1 it adds up by groups.','Sort the pairs of items() with a key. A good key of a record is unique and never changes.','Sets hold each item once. With &, | and - you compare two lists.'],
 read:[['Python Software Foundation: Dictionaries and Sets, The Python Tutorial, chapter 5 (documentation)','https://docs.python.org/3/tutorial/datastructures.html#dictionaries'],['Python Software Foundation: Mapping Types, dict, in Built-in Types (documentation)','https://docs.python.org/3/library/stdtypes.html#mapping-types-dict'],['Python Software Foundation: collections, Container datatypes (documentation)','https://docs.python.org/3/library/collections.html'],['R. Morris: Scatter Storage Techniques. Communications of the ACM 11(1) (1968)','https://doi.org/10.1145/362851.362882'],['T. Bray: The JavaScript Object Notation (JSON) Data Interchange Format, RFC 8259 (2017)','https://www.rfc-editor.org/rfc/rfc8259'],['A. B. Downey: Think Python, 3rd edition, chapter 10. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap10.html']],
 quiz:[
 {q:'Which line counts the word w in the dictionary n, also when it appears for the first time?',o:['n[w] = n[w] + 1','n[w] = n.get(w, 0) + 1','n.append(w)','n[w] = 1'],a:1,why:['The first time there is a KeyError.','Correct: 0 is taken if the key does not exist yet.','That is a method of lists.','Then every word has the number 1.']},
 {q:'What does a search in a dictionary depend on least?',o:['On whether the key exists','On the number of entries','On the type of the key, which must not be changeable','On the spelling of the key'],a:1,why:['It decides about the result.','Correct: the place is calculated, whatever the size is.','A list is not allowed as a key.','Every letter counts.']},
 {q:'a = {1, 2, 3} and b = {3, 4}. What is a - b?',o:['{1, 2}','{3}','{4}','{1, 2, 4}'],a:0,why:['Correct: what is in a but not in b.','That is a & b.','That is b - a.','That is a ^ b.']},
 {q:'A price is missing. Why can prices.get(article, 0) be the wrong choice?',o:['It is slower than the square brackets','The article is then sold for nothing, and nobody notices','It changes the dictionary by adding a key','It works only with texts'],a:1,why:['The difference is tiny.','Correct: an error or a message is better than a wrong price.','get never changes the dictionary.','The type of the key does not matter.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY9};
