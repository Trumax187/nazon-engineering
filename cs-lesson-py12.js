// NAZON CS Lab: course content - Python, lesson 12 (classes and objects). The wallet service, its fees and the shop are invented.
const PY12=(()=>{const{P,PE,L,lines,stops,mc,num,word,pick,some,r2,check}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
const GEN={
 state(rnd){const s=20+10*rnd(9),a=1+rnd(9),b=1+rnd(9),t=100+10*rnd(9),k=rnd(4),c0=`class Meter:\n    def __init__(self, units):\n        self.units = units\n\n    def use(self, kwh):\n        self.units = self.units - kwh\n\nhouse = Meter(${s})\nshop = Meter(${t})\n`,[c,v,w]=[[`house.use(${a})\nshop.use(${b})\nprint(house.units)`,s-a,`The call shop.use changes only the shop. house has ${s} − ${a}.`],[`house.use(${a})\nhouse.use(${b})\nprint(house.units + shop.units)`,s-a-b+t,`house has ${s} − ${a} − ${b} = ${s-a-b}, the shop still ${t}.`],[`shop = house\nshop.use(${a})\nprint(house.units)`,s-a,'After shop = house both names stand for the same object.'],[`house.units = shop.units\nhouse.use(${a})\nprint(shop.units)`,t,'Only the number was copied. The two objects stay separate.']][k];return num('What does this program print?',v,`${w} The output is ${v}.`,'Draw a box for each object, with its own units.',{fig:L(c0+c),py:c0+c})},
 inherit(rnd){const a=2+rnd(8),k=2+rnd(4),z=rnd(3),c0=`class Base:\n    def value(self):\n        return ${a}\n\n    def twice(self):\n        return 2 * self.value()\n\nclass Special(Base):\n    def value(self):\n        return ${z===2?`super().value() + ${k}`:a+k}\n\n`,[c,v,w]=[[`print(Special().twice())`,2*(a+k),`twice is inherited, but self.value() finds the version of Special: 2 × ${a+k}.`],[`print(Base().twice() + Special().value())`,2*a+a+k,`Base().twice() is 2 × ${a}, and Special().value() is ${a+k}.`],[`print(Special().value())`,a+k,`super().value() gives ${a} from Base, and ${k} is added.`]][z];return num('What does this program print?',v,`${w} The output is ${v}.`,'Python looks first in the class of the object, then in the class above it.',{fig:L(c0+c),py:c0+c})},
 shared(rnd){const x=1+rnd(9),y=1+rnd(9),same=rnd(2),c=same?`class Room:\n    items = []\n\n    def add(self, x):\n        self.items.append(x)\n\na = Room()\nb = Room()\na.add(${x})\nb.add(${y})\n`:`class Room:\n    def __init__(self):\n        self.items = []\n\n    def add(self, x):\n        self.items.append(x)\n\na = Room()\nb = Room()\na.add(${x})\nb.add(${y})\n`,k=rnd(2),e=k?'print(sum(a.items))':'print(len(b.items))',v=k?same?x+y:x:same?2:1;return num('What does this program print?',v,`${same?'The list belongs to the class, so both rooms share it.':'Each room gets a list of its own in __init__.'} The output is ${v}.`,'Where is the list created: once in the class, or in __init__ for each object?',{fig:L(c+e),py:c+e})}};
const POOL=[
 mc('What is self?',['The class','The object on which the method was called','The first argument that the caller writes into the brackets','A word of the language, like def'],1,['The class is written with its name.','Correct: house.use(8) calls use with house as self.','The caller does not write it. Python puts it there.','It is an ordinary name. Everybody uses it by custom.']),
 mc('When does __init__ run?',['When the class is defined','Each time an object is created','When the program ends','At the first call of any other method of the object'],1,['There only the methods are stored.','Correct: Meter("M-1", 50) creates an object and calls __init__ with these values.','For that nothing is needed.','It has run long before.']),
 mc('What is an invariant of a class?',['A method that never changes','A condition that is true for each object after every method','An attribute that cannot be read from outside the class','A class without subclasses'],1,['The word is about the state, not about the code.','Correct: for example, the balance is never negative.','That is a matter of access.','That has nothing to do with it.']),
 mc('Why does a wallet have a method withdraw, if one could write wallet.balance = wallet.balance - 50?',['Because Python forbids access from outside','Because the rules are then checked in one place','Because methods run faster than assignments','Because balance is not a number'],1,['Python allows it.','Correct: withdraw tests the amount, and nobody can forget the test.','They are not faster.','It is one.']),
 mc('Which sentence justifies inheritance?',['A car has an engine','An electric meter is a meter','A shop uses a printer','A customer has an address, and the address has a town'],1,['"Has a" speaks for an attribute.','Correct: "is a", and everything that a meter can do makes sense for it.','"Uses" speaks for a parameter or an attribute.','That is again "has a".']),
 mc('class A has a method f, and class B(A) defines f again. Which one does B().f() call?',['The one in A','The one in B','Both, first A and then B','None, because the name is not unique'],1,['It would be used if B had none.','Correct: Python looks in the class of the object first.','For that B must call super().f().','Two classes may use the same name.']),
 mc('What does __str__ do?',['It turns a text into an object','It gives the text that print shows for an object','It checks whether an attribute is a text','It stores the object in a file'],1,['It is the other way round.','Correct: without it, print shows something like <__main__.Meter object at 0x…>.','It checks nothing.','It only builds a text.']),
 mc('Two objects have the same attributes. What does a == b give if the class defines nothing for it?',['True','False','An error','It depends on the values of the attributes'],1,['Python does not compare the attributes by itself.','Correct: then == asks whether both are the same object. Define __eq__ or use a dataclass.','The comparison is allowed.','They are not looked at.'],{py:'class P:\n    def __init__(self, n):\n        self.n = n\nprint(P(1) == P(1))'}),
 mc('A program needs a table of 12 prices and adds them up. Should there be a class?',['Yes, every program needs classes','No, a dictionary and a function are enough','Yes, because sums are only safe inside a class','No, because classes cannot hold numbers'],1,['Many good programs have none.','Correct: a class is worth it when data and rules belong together and there are several objects.','They are safe everywhere.','They can.'])];
const W0=R`class Wallet:
    """An account that never goes below zero. Amounts are in kwacha."""

    def __init__(self, owner, balance_k=0):
        self.owner = owner
        self.balance_k = balance_k

    def deposit(self, amount_k):
        """Add an amount above 0."""
        if amount_k <= 0:
            raise ValueError("amount must be above 0")
        self.balance_k += amount_k

    def withdraw(self, amount_k):
        """Take an amount out if there is enough."""
        if amount_k <= 0:
            raise ValueError("amount must be above 0")
        if amount_k > self.balance_k:
            raise ValueError("not enough money")
        self.balance_k -= amount_k`;
return{id:'py12',std:2,lang:'py',t:'Classes and objects',level:'Advanced',mins:125,time:[['Reading and figures',45],['Worked examples and exercises',20],['Laboratory',20],['Assignment and knowledge check',40]],checked:'24 December 2026',mh:'Mistakes with classes',fh:'Trouble with classes',
 obj:['Write a class with attributes and methods, and create several objects of it','Follow which object a method changes','Protect a rule of the data with methods, and name the invariant','Build a class from objects of another class','Extend a class by inheritance, and test whether this is justified','Decide whether a class is needed at all'],
 proof:[['th:0','ex:0'],['th:1'],['th:2','work'],['th:4'],['th:5','ex:1'],['th:3','ex:2']],
 pre:[['py10','Functions, side effects and tests'],['py11','raise and except'],['py9','Dictionaries as records']],
 intro:R`<p>A service for mobile money has 40,000 wallets. A wallet has an owner and a balance. And it has rules: the balance is never negative, no amount is zero, every movement is noted. If the data are in dictionaries and the rules in functions somewhere else, somebody will sooner or later write <code>wallet["balance"] -= 50</code> without asking whether there are 50.</p><p>A <b>class</b> keeps the two together: the data and the only ways in which they may be changed. The idea is from 1967, from the Norwegian language Simula, in which ships, harbours and queues were simulated. Today it is found in most large programs. It is useful, and it is also used where it is not needed. You will learn both.</p>`,
 terms:[['Class','A plan for objects: which data they have and what they can do.'],['Object','A single thing built according to a class. Also called instance.'],['Attribute','A value that belongs to an object, such as wallet.balance_k.'],['Method','A function that belongs to a class and works on an object.'],['self','The name for the object on which a method was called.'],['Constructor','The method __init__, which prepares a new object.'],['Encapsulation','Data and the rules for changing them are in one place.'],['Invariant','A condition that every object fulfils after each method.'],['Composition','An object holds other objects: "has a".'],['Inheritance','A class takes over everything from another one and adds to it: "is a".']],
 parts:[
 {h:'A plan and the things built from it',body:R`${P(R`class Meter:
    """A prepaid electricity meter."""

    def __init__(self, number, units):
        self.number = number
        self.units = units

    def use(self, kwh):
        """Take kwh off the units."""
        self.units = self.units - kwh

house = Meter("M-101", 50)
house.use(8)
print(house.number, house.units)`,'M-101 42')}<p><code>class</code> defines the plan. <code>Meter("M-101", 50)</code> builds an <b>object</b> from it. Python calls the method <code>__init__</code>, which gives the new object its <b>attributes</b>. After that, <code>house</code> knows its number and its units.</p>
<p>What is <code>self</code>? When you write <code>house.use(8)</code>, Python calls <code>Meter.use(house, 8)</code>. The object in front of the dot becomes the first parameter. So inside the method, <code>self.units</code> means "the units of the object that was asked". Go through a program with two objects.</p>`,fig:'run-objects',after:R`<p>Both objects come from the same plan, but each has its own <code>units</code>. The call <code>house.use(8)</code> does not touch the shop.</p>
<p>The names in <code>__init__</code> have two underscores on each side. Such names belong to Python. You define them, and Python calls them at the right moment. By custom, classes are written with a capital letter: <code>Meter</code>, <code>PrepaidMeter</code>.</p>`,
  ask:mc('a = Meter("M-1", 10), then b = a, then b.use(4). What is a.units?',['10','6','4','An error'],1,['b is not a copy.','Correct: a and b are two names for one object, as with lists.','That is what was used.','Both names are valid.'],{py:'class Meter:\n    def __init__(self, n, u):\n        self.units = u\n    def use(self, k):\n        self.units -= k\na = Meter("M-1", 10)\nb = a\nb.use(4)\nprint(a.units)'})},
 {h:'Methods that ask, change and show',body:R`<p>It is helpful to distinguish two kinds of methods. Some <b>ask</b> an object and change nothing: <code>is_low()</code>. Others <b>change</b> it and give nothing back: <code>use(8)</code>. If a method does both, one cannot ask without causing something.</p>${P(R`class Meter:
    def __init__(self, number, units):
        self.number = number
        self.units = units

    def use(self, kwh):
        self.units = self.units - kwh

    def is_low(self):
        return self.units < 10

    def __str__(self):
        return f"{self.number}: {self.units} kWh"

shop = Meter("M-102", 12)
print(shop, shop.is_low())
shop.use(5)
print(shop, shop.is_low())`,'M-102: 12 kWh False\nM-102: 7 kWh True')}<p><code>__str__</code> gives the text that <code>print</code> shows. Without it you see something like <code>&lt;__main__.Meter object at 0x7f…&gt;</code>, the address in memory.</p>
<h4>You have used objects all the time</h4><p>In <code>"kitwe".title()</code> the text is an object of the class <code>str</code>, and <code>title</code> is one of its methods. <code>type(shop)</code> gives <code>Meter</code>, just as <code>type(5)</code> gives <code>int</code>. With <code>class</code> you add your own types to those of Python.</p>
<h4>Equal or the same?</h4><p>Two meters with the same number and the same units are different objects. <code>==</code> gives False, unless the class says when two objects count as equal, with the method <code>__eq__</code>.</p>`,
  ask:mc('Which method should not change the object?',['deposit(amount)','is_empty()','use(kwh)','rename(new_name)'],1,['It raises the balance.','Correct: it answers a question. A question should have no side effect.','It lowers the units.','It changes the name.'])},
 {h:'Rules that nobody can forget',body:P(W0+'\n\nmary = Wallet("Mary", 100)\nmary.withdraw(30)\nprint(mary.balance_k)\ntry:\n    mary.withdraw(500)\nexcept ValueError as reason:\n    print(reason, mary.balance_k)','70\nnot enough money 70')+R`<p>For every wallet this holds after each method: <b>the balance is not negative</b>. Such a condition is called an <b>invariant</b> of the class. Check it in the same way as for a loop:</p><ol><li>Does it hold after <code>__init__</code>? Only if the start value is not negative. So <code>__init__</code> should test this as well. Here it does not. You will add it.</li><li>If it holds before a method, does it hold afterwards? <code>deposit</code> makes the balance larger. <code>withdraw</code> refuses if it would fall below zero.</li></ol>
<p>The order within <code>withdraw</code> is important: first all tests, then the change. If an exception is raised, the wallet is exactly as it was.</p>
<h4>And if somebody writes mary.balance_k = -500?</h4><p>Python allows it. By custom, a name with an underscore in front, <code>_balance_k</code>, means: "This is internal, do not touch it from outside." It is a sign on the door and not a lock. The protection comes from the fact that everybody uses the methods. Keeping data and their rules together in this way is called <b>encapsulation</b>.</p>
<p>The advantage is the same as with functions: if a rule changes, for example a limit of K5,000 a day, there is exactly one place for it.</p>`,
  ask:mc('Why does withdraw test the amount before it changes the balance?',['Because tests must always stand in the first line of a class','So that the object stays unchanged if the withdrawal is refused','Because the subtraction would otherwise be an error','So that the method is shorter'],1,['There is no such rule in Python.','Correct: a refused withdrawal must not leave half a change behind.','Python can subtract without a problem.','It does not become shorter.'])},
 {h:'Shared or separate?',body:R`<p>Attributes that are created in <code>__init__</code> with <code>self.</code> belong to a single object. A name that stands directly in the class belongs to the <b>class</b>, and all objects share it. That is right for a constant. For a list it is a trap:</p>${P(R`class Wallet:
    fee_k = 2
    history = []

    def __init__(self, owner):
        self.owner = owner

mary = Wallet("Mary")
john = Wallet("John")
mary.history.append("paid 50")
print(john.history)`,"['paid 50']")}<p>John sees Mary's payment. There is only one list, and it belongs to the class. The remedy is <code>self.history = []</code> in <code>__init__</code>. Then each object gets a list of its own. It is the same mistake as the default list in lesson 10, in a new dress.</p>
<h4>Do I need a class at all?</h4><p>Ask three questions.</p><ul><li>Are there <b>several</b> things of this kind?</li><li>Do they have <b>data that change</b> over time?</li><li>Are there <b>rules</b> that must always hold for the data?</li></ul><p>Three times yes speaks for a class. If there are no rules and nothing changes, a tuple or a dictionary is enough. If there is no data that lives on, a function is enough. A class with only <code>__init__</code> and one other method is often a function in disguise.</p>
<p>For objects that mainly hold data, Python has a short form, the <b>dataclass</b>. It writes <code>__init__</code>, <code>__eq__</code> and a readable output by itself:</p>${P(R`from dataclasses import dataclass

@dataclass
class Article:
    name: str
    price_k: float
    pieces: int = 0

lamp = Article("LED lamp", 35.0, 12)
print(lamp)
print(lamp == Article("LED lamp", 35.0, 12))`,"Article(name='LED lamp', price_k=35.0, pieces=12)\nTrue")}`,
  ask:mc('Each customer should have a list of orders. Where must orders = [] stand?',['Directly in the class, above __init__','In __init__, as self.orders = []','Outside the class, so that all methods can reach it','In every method that uses the list'],1,['Then all customers share one list.','Correct: every new object gets a list of its own.','Then there is only one list for everybody.','Then it would be emptied each time.'])},
 {h:'Objects that hold objects',body:R`<p>A shop <b>has</b> articles. A clinic has meters. So one class can hold objects of another. This is called <b>composition</b>, and it is the most common way to build larger things.</p>${P(R`class Meter:
    def __init__(self, room, units):
        self.room = room
        self.units = units

    def is_low(self):
        return self.units < 10

class Clinic:
    """A clinic with several meters."""

    def __init__(self, name):
        self.name = name
        self.meters = []

    def add(self, meter):
        self.meters.append(meter)

    def total(self):
        return sum(meter.units for meter in self.meters)

    def low_rooms(self):
        return [meter.room for meter in self.meters if meter.is_low()]

clinic = Clinic("Kapoko")
clinic.add(Meter("Ward", 42))
clinic.add(Meter("Pharmacy", 6))
print(clinic.total(), clinic.low_rooms())`,"48 ['Pharmacy']")}<p>Look at <code>low_rooms</code>. The clinic does not test <code>meter.units &lt; 10</code>. It <b>asks the meter</b>: <code>meter.is_low()</code>. What "low" means is the business of the meter. If the border changes to 15, the clinic does not notice, and that is good.</p>
<p>A rule of thumb: tell an object what you want, and do not take its data to decide for it.</p>`,
  ask:mc('A Clinic has the method low_rooms, which calls meter.is_low(). The border for "low" is raised from 10 to 15. What must be changed?',['Only the class Meter','Only the class Clinic','Both classes, because the clinic uses the meters','All objects that exist already'],0,['Correct: only the meter knows the border.','The clinic does not contain the border.','The clinic only asks.','They use the methods of their class.'])},
 {h:'Taking over and adding',body:R`<p>Some wallets cost a fee for each withdrawal. Everything else is the same. With <b>inheritance</b> a new class takes over all that the old one can do, and changes only what is different.</p>`+P(W0+R`

class FeeWallet(Wallet):
    """A wallet that charges a fee for each withdrawal."""

    FEE_K = 2

    def withdraw(self, amount_k):
        if amount_k <= 0:
            raise ValueError("amount must be above 0")
        super().withdraw(amount_k + self.FEE_K)

shop = FeeWallet("Tembo Stores", 100)
shop.deposit(50)
shop.withdraw(30)
print(shop.balance_k, isinstance(shop, Wallet))`,'118 True')+R`<p><code>deposit</code> and <code>__init__</code> were not written again. They come from <code>Wallet</code>. <code>withdraw</code> has been replaced. With <code>super()</code> the new version uses the old one, so the test "not enough money" is not copied.</p>
<h4>Is it really one?</h4><p>Inheritance promises that an object of the new class can be used <b>everywhere</b> where one of the old class is expected. Barbara Liskov and Jeannette Wing made this precise in 1994. A <code>FeeWallet</code> keeps the promise that the balance is never negative. But does it keep all of them? If a program relies on the balance falling by exactly the amount, it will be wrong. Then the promise of the class was not clear enough, or inheritance is the wrong tool.</p>
<p>Ask two questions before you inherit. Is the sentence "a B <b>is an</b> A" true in every situation? And would I want <b>all</b> methods of A in B? If one answer is no, let B hold an A as an attribute. In practice, composition is right more often than inheritance.</p>`,
  ask:num('shop = FeeWallet("X", 50) with a fee of 2. What is the balance after shop.withdraw(10) and shop.withdraw(10) ?',26,'Each withdrawal costs 10 + 2 = 12. 50 − 24 = 26.','The fee is charged each time.',{py:'b = 50\nfor a in [10, 10]:\n    b -= a + 2\nprint(b)'})}],
 we:[
 {t:'From a dictionary to a class',given:R`<p>A program keeps rainwater tanks as dictionaries. In three places it says <code>tank["litres"] += rain</code>. Twice a tank with 5,000 litres held 5,300. Which class prevents that?</p>`,
  steps:[['Which data belong to a tank?','The capacity and the present content.'],['What is the invariant?',R`$0 \le \text{litres} \le \text{capacity}$`],['Which methods?','fill and take. What does not fit in runs over. fill gives back how much ran over, because somebody may want to know it.'],['Write it.',P(R`class Tank:
    """A tank. Always: 0 <= litres <= capacity."""

    def __init__(self, capacity):
        self.capacity = capacity
        self.litres = 0

    def fill(self, amount):
        """Add water and return the litres that ran over."""
        space = self.capacity - self.litres
        added = min(amount, space)
        self.litres += added
        return amount - added

tank = Tank(5000)
print(tank.fill(4800), tank.litres)
print(tank.fill(500), tank.litres)`,'0 4800\n300 5000')],['Test the invariant.','At the beginning 0. fill adds at most the free space. So litres never exceeds the capacity.'],['What is still missing?','A test for negative amounts, and take(). Both follow the same pattern.']],
  result:'The rule now stands in one place, and the three other places call fill.'},
 {t:'Why do all objects change?',given:R`${L(R`class Clinic:
    meters = []

    def __init__(self, name):
        self.name = name

    def add(self, meter):
        self.meters.append(meter)

a = Clinic("Kapoko")
b = Clinic("Lunga")
a.add("M-1")
print(len(b.meters))`)}<p>The program prints 1. Lunga has no meter.</p>`,
  steps:[['Where was the list created?','Directly in the class, when the class was defined. There is one.'],['Does <code>self.meters</code> create a new one?','No. It is only read here. Python finds none in the object and then takes the one of the class.'],['A quick proof.','<code>print(a.meters is b.meters)</code> gives True.'],['Repair.',P(R`class Clinic:
    def __init__(self, name):
        self.name = name
        self.meters = []

    def add(self, meter):
        self.meters.append(meter)

a = Clinic("Kapoko")
b = Clinic("Lunga")
a.add("M-1")
print(len(a.meters), len(b.meters))`,'1 0')]],
  result:'Everything that belongs to a single object is created in __init__.'},
 {t:'Inherit or hold?',given:'<p>A programmer needs a queue for patients: add at the end, take from the front. He writes <code>class Queue(list)</code>, because a list can already do everything. Is that a good idea?</p>',
  steps:[['Is a queue a list?','A list allows inserting in the middle and sorting. A queue must not. So not everything that a list can do makes sense.'],['What can go wrong?','Somebody calls <code>queue.insert(0, "my cousin")</code>, and nothing prevents it.'],['The better way.','The queue <b>holds</b> a list and offers only what is right.'],['Write it.',P(R`class Queue:
    """First come, first served."""

    def __init__(self):
        self._names = []

    def add(self, name):
        self._names.append(name)

    def next(self):
        """Take out and return the first name, or None."""
        return self._names.pop(0) if self._names else None

    def __len__(self):
        return len(self._names)

q = Queue()
q.add("Mary")
q.add("John")
print(q.next(), len(q))`,'Mary 1')],['What is __len__?','With it, <code>len(q)</code> works. The class behaves like a part of the language.']],
  result:'Composition gives less than inheritance, and that is exactly its advantage here.'}],
 cases:[{t:'Case study: three ways to a wrong balance',body:R`<p class="note">Invented. The three mistakes are common in programs for accounts.</p><p>A service for savings groups kept its accounts in dictionaries. After a year, 212 of 9,000 accounts did not agree with the list of movements. The search took five weeks. There were three causes.</p>
<ol><li><b>A forgotten test.</b> One of eleven places that took money out did not ask for the balance. 31 accounts were below zero.</li><li><b>Half a transfer.</b> For a transfer, the amount was first taken from A and then added to B. If B did not exist, the program stopped in between. The money had left A and arrived nowhere. This happened 84 times.</li><li><b>The balance and the list were changed separately.</b> In one place, only the balance was changed. In 97 cases the list of movements was one line short.</li></ol>
<p>The new version has a class with two methods that change anything: <code>deposit</code> and <code>withdraw</code>. Both write into the list of movements. The balance is not stored at all any more. It is calculated from the list:</p>${P(R`class Account:
    """An account whose balance follows from its movements."""

    def __init__(self):
        self._movements = []

    def balance_k(self):
        return sum(self._movements)

    def deposit(self, amount_k):
        if amount_k <= 0:
            raise ValueError("amount must be above 0")
        self._movements.append(amount_k)

    def withdraw(self, amount_k):
        if not 0 < amount_k <= self.balance_k():
            raise ValueError("not possible")
        self._movements.append(-amount_k)

group = Account()
group.deposit(500)
group.withdraw(120)
print(group.balance_k())`,'380')}<p>Now the two cannot disagree, because there is only one truth. For the transfer there is a rule: first test everything that can fail, then change. If several programs work with the same data, even that is not enough. Then a database with transactions is needed, as in the course Databases, lesson 6.</p>`}],
 exp:{t:'Objects under observation',aim:'See which object a method changes, find shared attributes, and test whether an invariant holds.',tools:['This page. Python runs in your browser, about 6 MB the first time'],theory:'You use self, the difference between class and object, and the search order of inheritance.',setup:'Each step is a program of its own. In "Step through", each object has a letter.',own:{say:'Here is the wallet of section 3.',py:W0+R`

mary = Wallet("Mary", 100)
mary.deposit(50)
mary.withdraw(30)
print(mary.owner, mary.balance_k)`},
  steps:[
  {t:'Two objects, one method.',guess:'What will the two numbers be?',py:R`class Meter:
    def __init__(self, units):
        self.units = units

    def use(self, kwh):
        self.units -= kwh

house = Meter(50)
shop = Meter(50)
house.use(8)
print(house.units, shop.units)`,want:'42 and 50. Only the object in front of the dot changes.',see:lines('42 50')},
  {t:'A forgotten self.',guess:'What will happen?',py:R`class Meter:
    def __init__(self, units):
        units = units

house = Meter(50)
print(house.units)`,want:'An AttributeError. Without self, units is only a local name of __init__ and disappears.',see:stops('AttributeError','')},
  {t:'A method without self in its brackets.',guess:'What does the message say?',py:R`class Meter:
    def hello():
        print("hello")

Meter().hello()`,want:'A TypeError: hello takes 0 arguments but 1 was given. The one argument is the object.',see:stops('TypeError','')},
  {t:'A list in the class.',guess:'How many entries will John have?',py:R`class Wallet:
    history = []

    def __init__(self, owner):
        self.owner = owner

mary = Wallet("Mary")
john = Wallet("John")
mary.history.append("paid 50")
print(len(john.history), mary.history is john.history)`,want:'1 and True. Both use the list of the class.',see:lines('1 True')},
  {t:'A constant of the class, and an attribute of the object with the same name.',guess:'What will the three numbers be?',py:R`class Wallet:
    fee_k = 2

mary = Wallet()
john = Wallet()
mary.fee_k = 0
print(mary.fee_k, john.fee_k, Wallet.fee_k)`,want:'0 2 2. The assignment creates an attribute of Mary alone. She now has her own, and it hides that of the class.',see:lines('0 2 2')},
  {t:'Does the invariant hold after 2,000 random movements?',notrace:1,py:W0+R`

import random
rnd = random.Random(7)
w = Wallet("test")
refused = 0
for i in range(2000):
    amount = rnd.randint(-20, 100)
    try:
        rnd.choice([w.deposit, w.withdraw, w.withdraw])(amount)
    except ValueError:
        refused += 1
    assert w.balance_k >= 0
print("held,", refused > 0)`,want:'It holds. Many movements were refused, and the balance was never below 0.',see:lines('held, True')},
  {t:'Half a transfer.',guess:'How much money will be left altogether?',py:R`balances = {"A": 100, "B": 50}

def transfer(source, target, amount):
    balances[source] -= amount
    balances[target] += amount

try:
    transfer("A", "C", 30)
except KeyError:
    print("no such account")
print(sum(balances.values()))`,want:'120. 30 have left A and arrived nowhere. The target must be tested before the first change.',see:lines('no such account\n120')},
  {t:'Which version of value is called?',guess:'10 or 14?',py:R`class Base:
    def value(self):
        return 5

    def twice(self):
        return 2 * self.value()

class Special(Base):
    def value(self):
        return 7

print(Special().twice())`,want:'14. twice comes from Base, but self is a Special, so its own value is used.',see:lines('14')},
  {t:'Equal contents, different objects.',py:R`from dataclasses import dataclass

class Plain:
    def __init__(self, name):
        self.name = name

@dataclass
class Data:
    name: str

print(Plain("lamp") == Plain("lamp"))
print(Data("lamp") == Data("lamp"))`,want:'False and True. The dataclass compares the attributes.',see:lines('False\nTrue')}],
  ask:[mc('Why did Mary get a fee of her own in step 5, although both shared the list in step 4?',['Because numbers are copied and lists are not','Because step 5 assigns to mary.fee_k, and step 4 only changes the shared list','Because fee_k is written in small letters','Because of the order in which the objects were created'],1,['Nothing is copied in either of them.','Correct: an assignment creates an attribute in the object. append changes the object that already exists.','The spelling has no influence.','The order does not matter.']),
   mc('How is the transfer of step 7 repaired best?',['By adding 30 to A again in the except','By testing both accounts and the balance before the first change','By exchanging the two lines','By using get(target, 0), so that the account is created automatically'],1,['It works here, but it is easily forgotten, and it can fail itself.','Correct: first test everything, then change.','Then B gets money that A may not have.','Then the money goes to an account that nobody owns.']),
   num('Base().twice() gives 10 in step 8. What would Special().twice() give if value in Special were return super().value() + 1 ?',12,'super().value() is 5, plus 1 is 6. Twice that is 12.','First work out value for a Special.',{py:'class B:\n    def value(self): return 5\n    def twice(self): return 2 * self.value()\nclass S(B):\n    def value(self): return super().value() + 1\nprint(S().twice())'}),
   mc('What does step 6 show, and what does it not show?',['It proves that the class is right','It makes a mistake in the invariant unlikely, but it is no proof','It shows that random numbers are never negative','It shows only that assert works'],1,['2,000 cases are not all cases.','Correct: the reason with the two questions of section 3 is the proof. The test checks whether we have thought correctly.','Negative amounts occurred and were refused.','It shows more than that.'])],
  talk:{q:'A colleague wants to write a class Calculator with the methods add(a, b) and multiply(a, b). Another one wants a class for the 300 borehole pumps of a district, with hours of operation and service dates. Judge both plans.',min:40,model:'The Calculator has no data. Its methods only use their parameters, and there is no difference between one calculator and another. Two functions are enough, and they are easier to use and to test. For the pumps a class is sensible: there are many of them, each has its own hours and dates, these change over time, and there are rules, for example that the hours never go down and that a service is due after a certain number of hours. A method such as is_service_due() keeps this rule in one place.'}},
 lab:{tool:'py',preset:R`class Meter:
    def __init__(self, number, units):
        self.number = number
        self.units = units

    def use(self, kwh):
        self.units = self.units - kwh

house = Meter("M-101", 50)
shop = Meter("M-102", 200)
house.use(8)
print(house.units, shop.units)`,steps:['Press "Step through" and watch the letter of the object that self stands for.','Add a method <code>buy(kwh)</code> and a method <code>is_low()</code>.','Add <code>__str__</code>, so that <code>print(house)</code> is readable.','Make a class SolarMeter(Meter) with a method <code>feed_in(kwh)</code>.']},
 exs:[{gen:GEN.state},{gen:GEN.inherit},{gen:GEN.shared},
  word('What does this program print?',['B A'],'show in B prints B and then calls the version of A with super().','super() means: the version of the class above.',{fig:L(R`class A:
    def show(self):
        print("A")

class B(A):
    def show(self):
        print("B", end=" ")
        super().show()

B().show()`),py:R`class A:
    def show(self):
        print("A")

class B(A):
    def show(self):
        print("B", end=" ")
        super().show()

B().show()`}),
  mc('Which relation fits "A bus line has 12 stops"?',['class BusLine(Stop)','A BusLine holds a list of Stop objects','class Stop(BusLine)','A Stop holds 12 BusLine objects, one for each stop'],1,['A line is no stop.','Correct: "has" speaks for composition.','A stop is no line.','It is the other way round.'])],exNeed:4,
 work:{t:'Wallets and a stock',kind:'py',brief:'<p>The service and the shop are invented. The page creates objects of your classes and calls their methods, also with values that must be refused. Names of classes, methods and attributes must be exactly those of the task. Every method except <code>__init__</code> needs a docstring.</p>',set:{pass:70,tasks:[
  {q:R`<p>Write a class <code>Meter</code> with <code>__init__(self, number, units=0)</code> and the attributes <code>number</code> and <code>units</code>. The methods are:</p><ul><li><code>buy(kwh)</code> adds units.</li><li><code>use(kwh)</code> takes units off. The units never fall below 0: if less is left than is used, they become 0.</li><li><code>is_low()</code> returns True if fewer than 10 units are left.</li></ul>`,start:R`class Meter:
    """A prepaid electricity meter."""

    def __init__(self, number, units=0):
        self.number = number
`,sol:R`class Meter:
    """A prepaid electricity meter. The units are never negative."""

    def __init__(self, number, units=0):
        self.number = number
        self.units = units

    def buy(self, kwh):
        """Add bought units."""
        self.units += kwh

    def use(self, kwh):
        """Take used units off, down to 0 at most."""
        self.units = max(0, self.units - kwh)

    def is_low(self):
        """Return True if fewer than 10 units are left."""
        return self.units < 10`,doc:1,tests:[{run:'m = Meter("M-1", 50)\nm.use(8)\nm.number, m.units'},{run:'m = Meter("M-2")\nm.buy(12)\nm.units, m.is_low()'},{run:'m = Meter("M-3", 5)\nm.use(9)\nm.units'},{hide:1,run:'m = Meter("M-4", 10)\na = m.is_low()\nm.use(0.5)\na, m.is_low()'},{hide:1,run:'a = Meter("A", 20)\nb = Meter("B", 30)\na.use(5)\nb.buy(1)\na.units, b.units'}],must:[['class:Meter','Write a class with the name Meter.']],hints:['Attributes are created in __init__ with self.','max(0, …) keeps a number from falling below 0.','is_low returns the comparison itself: return self.units < 10'],edge:'Exactly 10 units are not low. And two meters must not influence each other.'},
  {q:R`<p>Complete the class <code>Wallet</code>. The invariant is: the balance is never negative.</p><ul><li><code>__init__</code> raises a <code>ValueError</code> for a negative start balance.</li><li><code>deposit</code> and <code>withdraw</code> raise a <code>ValueError</code> for amounts that are not above 0, <code>withdraw</code> also if there is not enough money. Then nothing changes.</li><li>Each successful movement is added to <code>self.history</code>: deposits as a positive number, withdrawals as a negative one.</li></ul>`,start:R`class Wallet:
    """An account that never goes below zero. Amounts are in kwacha."""

    def __init__(self, owner, balance_k=0):
        self.owner = owner
        self.balance_k = balance_k

    def deposit(self, amount_k):
        """Add an amount above 0."""
        self.balance_k += amount_k

    def withdraw(self, amount_k):
        """Take an amount out if there is enough."""
        self.balance_k -= amount_k`,sol:R`class Wallet:
    """An account that never goes below zero. Amounts are in kwacha."""

    def __init__(self, owner, balance_k=0):
        if balance_k < 0:
            raise ValueError("the balance cannot be negative")
        self.owner = owner
        self.balance_k = balance_k
        self.history = []

    def deposit(self, amount_k):
        """Add an amount above 0."""
        if amount_k <= 0:
            raise ValueError("amount must be above 0")
        self.balance_k += amount_k
        self.history.append(amount_k)

    def withdraw(self, amount_k):
        """Take an amount out if there is enough."""
        if amount_k <= 0:
            raise ValueError("amount must be above 0")
        if amount_k > self.balance_k:
            raise ValueError("not enough money")
        self.balance_k -= amount_k
        self.history.append(-amount_k)`,doc:1,tests:[{run:'w = Wallet("Mary", 100)\nw.deposit(50)\nw.withdraw(30)\nw.balance_k, w.history'},{say:'too much is refused, and nothing changes',run:'w = Wallet("Mary", 100)\ntry:\n    w.withdraw(101)\n    r = "accepted"\nexcept ValueError:\n    r = "refused"\nr, w.balance_k, w.history'},{run:'Wallet("John", -5)',raises:'ValueError'},{hide:1,run:'w = Wallet("M", 100)\nw.withdraw(100)\nw.balance_k'},{hide:1,run:'w = Wallet("M", 10)\nr = []\nfor f, a in [(w.deposit, 0), (w.deposit, -3), (w.withdraw, 0), (w.withdraw, -3)]:\n    try:\n        f(a)\n        r.append("accepted")\n    except ValueError:\n        r.append("refused")\nr, w.balance_k, w.history'},{hide:1,run:'a = Wallet("A", 5)\nb = Wallet("B", 5)\na.deposit(1)\nb.history'}],hints:['First all tests, then the change, then the entry in the history.','self.history = [] belongs in __init__, so that each wallet has its own.','A withdrawal is added as -amount_k.'],edge:'The whole balance may be withdrawn. A negative withdrawal would be a hidden deposit.'},
  {q:R`<p>Write a function <code>transfer(source, target, amount_k)</code> for two wallets. The class is given. If the transfer is not possible, a <code>ValueError</code> is raised, and <b>both</b> wallets stay as they were. A transfer from a wallet to itself is also refused.</p>`,lead:'',start:W0+R`


def transfer(source, target, amount_k):
    """Move an amount from one wallet to another, or change nothing."""
`,sol:W0+R`


def transfer(source, target, amount_k):
    """Move an amount from one wallet to another, or change nothing."""
    if source is target:
        raise ValueError("source and target are the same wallet")
    source.withdraw(amount_k)
    target.deposit(amount_k)`,doc:1,tests:[{say:'30 from A (100) to B (50)',run:'a, b = Wallet("A", 100), Wallet("B", 50)\ntransfer(a, b, 30)\na.balance_k, b.balance_k'},{say:'too much: ValueError, and both stay as they were',run:'a, b = Wallet("A", 20), Wallet("B", 50)\ntry:\n    transfer(a, b, 30)\n    r = "accepted"\nexcept ValueError:\n    r = "refused"\nr, a.balance_k, b.balance_k'},{hide:1,run:'a = Wallet("A", 20)\ntry:\n    transfer(a, a, 5)\n    r = "accepted"\nexcept ValueError:\n    r = "refused"\nr, a.balance_k'},{hide:1,run:'a, b = Wallet("A", 20), Wallet("B", 50)\ntry:\n    transfer(a, b, -5)\n    r = "accepted"\nexcept ValueError:\n    r = "refused"\nr, a.balance_k, b.balance_k'},{hide:1,run:'a, b = Wallet("A", 20), Wallet("A", 20)\ntransfer(a, b, 20)\na.balance_k, b.balance_k'}],must:[['call:withdraw','Use the methods of the wallet. They already know the rules.'],['call:deposit','Use the methods of the wallet. They already know the rules.']],hints:['Which of the two methods can fail? It must be called first.','is tells whether two names stand for the same object.','If withdraw raises an error, the next line is not reached.'],edge:'Two different wallets can have the same owner and the same balance. So compare with is, not with ==.'},
  {q:R`<p>Write a class <code>FeeWallet(Wallet)</code>. It charges a fee for each withdrawal. <code>FeeWallet("Shop", 100, fee_k=2)</code> creates one, and the fee has the default value 2. A withdrawal of 30 costs 32. If the balance is not enough for the amount <b>and</b> the fee, a <code>ValueError</code> is raised. The method <code>fees_k()</code> returns the sum of all fees charged so far.</p>`,start:W0+R`


class FeeWallet(Wallet):
    """A wallet that charges a fee for each withdrawal."""
`,sol:W0+R`


class FeeWallet(Wallet):
    """A wallet that charges a fee for each withdrawal."""

    def __init__(self, owner, balance_k=0, fee_k=2):
        super().__init__(owner, balance_k)
        self.fee_k = fee_k
        self.withdrawals = 0

    def withdraw(self, amount_k):
        """Take out an amount above 0 and the fee, if there is enough for both."""
        if amount_k <= 0:
            raise ValueError("amount must be above 0")
        super().withdraw(amount_k + self.fee_k)
        self.withdrawals += 1

    def fees_k(self):
        """Return the sum of all fees charged so far."""
        return self.withdrawals * self.fee_k`,doc:1,tests:[{run:'w = FeeWallet("Shop", 100)\nw.withdraw(30)\nw.withdraw(10)\nw.balance_k, w.fees_k()'},{run:'w = FeeWallet("Shop", 100, fee_k=5)\nw.deposit(50)\nw.withdraw(45)\nw.owner, w.balance_k, w.fees_k()'},{hide:1,run:'w = FeeWallet("Shop", 31)\ntry:\n    w.withdraw(30)\n    r = "accepted"\nexcept ValueError:\n    r = "refused"\nr, w.balance_k, w.fees_k()'},{hide:1,run:'w = FeeWallet("Shop", 32)\nw.withdraw(30)\nw.balance_k, isinstance(w, Wallet)'},{hide:1,run:'w = FeeWallet("Shop", 100)\ntry:\n    w.withdraw(-1)\n    r = "accepted"\nexcept ValueError:\n    r = "refused"\nr, w.balance_k, w.fees_k()'},{hide:1,run:'a, b = FeeWallet("A", 50), FeeWallet("B", 50)\na.withdraw(1)\nb.fees_k()'}],must:[['class:FeeWallet','Write a class with the name FeeWallet.'],['base:Wallet','FeeWallet should inherit from Wallet.'],['call:super','Use super(), so that the tests of Wallet are not copied.']],hints:['__init__ calls super().__init__(owner, balance_k) and then stores the fee.','withdraw calls super().withdraw with the amount plus the fee.','An amount of −1 plus a fee of 2 is 1, and that is above 0. So test the amount first.'],edge:'A refused withdrawal costs no fee. And −1 + 2 is above 0: which test catches this?'},
  {q:R`<p>Write a class <code>Store</code> for the stock of a shop.</p><ul><li><code>add(name, pieces, price_k)</code> adds pieces of an article. If the article exists already, the pieces are added, and the price is replaced by the new one.</li><li><code>sell(name, pieces)</code> takes pieces out and returns the amount to be paid. It raises a <code>KeyError</code> for an unknown article and a <code>ValueError</code> if there are not enough pieces.</li><li><code>value_k()</code> returns the value of the whole stock.</li><li><code>low(limit)</code> returns the names of all articles with fewer than <code>limit</code> pieces, in alphabetical order.</li></ul>`,start:R`class Store:
    """The stock of a shop."""

    def __init__(self):
`,sol:R`class Store:
    """The stock of a shop. The pieces of an article are never negative."""

    def __init__(self):
        self.pieces = {}
        self.price_k = {}

    def add(self, name, pieces, price_k):
        """Add pieces of an article and set its price."""
        self.pieces[name] = self.pieces.get(name, 0) + pieces
        self.price_k[name] = price_k

    def sell(self, name, pieces):
        """Take pieces out and return the amount to be paid."""
        if name not in self.pieces:
            raise KeyError(name)
        if pieces > self.pieces[name]:
            raise ValueError(f"only {self.pieces[name]} left of {name}")
        self.pieces[name] -= pieces
        return pieces * self.price_k[name]

    def value_k(self):
        """Return the value of the whole stock."""
        return sum(n * self.price_k[name] for name, n in self.pieces.items())

    def low(self, limit):
        """Return the names of the articles with fewer pieces than limit, sorted."""
        return sorted(name for name, n in self.pieces.items() if n < limit)`,doc:1,tests:[{run:'s = Store()\ns.add("MCB", 12, 95)\ns.add("RCD", 3, 480)\ns.value_k(), s.low(10)'},{run:'s = Store()\ns.add("MCB", 12, 95)\ns.sell("MCB", 2), s.value_k()'},{say:'selling an unknown article raises KeyError',run:'Store().sell("Pump", 1)',raises:'KeyError'},{hide:1,run:'s = Store()\ns.add("MCB", 5, 90)\ns.add("MCB", 5, 100)\ns.value_k()'},{hide:1,run:'s = Store()\ns.add("MCB", 5, 90)\ntry:\n    s.sell("MCB", 6)\n    r = "accepted"\nexcept ValueError:\n    r = "refused"\nr, s.value_k()'},{hide:1,run:'s, t = Store(), Store()\ns.add("Zip", 1, 1)\ns.add("Arm", 1, 1)\ns.add("Mid", 9, 1)\ns.low(9), t.low(9), t.value_k()'},{hide:1,run:'s = Store()\ns.add("MCB", 5, 90)\ns.sell("MCB", 5), s.low(1)'}],must:[['class:Store','Write a class with the name Store.']],hints:['A dictionary from the name to the pieces, and one from the name to the price. Or one dictionary with records.','In sell: first the two tests, then the change, then return.','sum(...) and sorted(...) work with a generator inside the brackets.'],edge:'All pieces may be sold. The article then stays in the store with 0 pieces.'}]}},
 mist:[['self is forgotten','The value goes into a local name and is lost','self.units = units'],['A list stands directly in the class','All objects share it','Create it in __init__'],['Data are changed from outside','The rules are bypassed','Methods with tests'],['First change, then test','After an error the object is half changed','All tests at the beginning'],['Inheritance because of a few useful methods','Methods that make no sense come along','Hold an object as an attribute']],
 fix:[["AttributeError: 'Meter' object has no attribute 'units'",'self. is missing in __init__, or the name is spelled differently','Print vars(object) to see its attributes'],['TypeError: use() takes 1 positional argument but 2 were given','self is missing in the definition','The first parameter of every method is self'],['<__main__.Meter object at 0x…>','The class has no __str__','Define it, or use a dataclass'],['A change in one object appears in another one','Shared list, or two names for one object','Compare with is']],
 kc:check([GEN.state,GEN.inherit,GEN.shared],POOL),
 sum:['A class is a plan, an object is one thing built from it. __init__ gives it its attributes.','self is the object in front of the dot. Each object has its own values.','Methods protect an invariant: first test, then change.','What belongs to one object is created in __init__. What stands in the class is shared.','"Has a" means composition, "is a" means inheritance. Composition fits more often.','Without several objects, changing data and rules, a dictionary or a function is enough.'],
 read:[['Python Software Foundation: Classes, The Python Tutorial, chapter 9 (documentation)','https://docs.python.org/3/tutorial/classes.html'],['Python Software Foundation: dataclasses, Data Classes (documentation)','https://docs.python.org/3/library/dataclasses.html'],['O.-J. Dahl and K. Nygaard: SIMULA, an ALGOL-Based Simulation Language. Communications of the ACM 9(9) (1966)','https://doi.org/10.1145/365813.365819'],['B. Liskov and S. Zilles: Programming with Abstract Data Types. ACM SIGPLAN Notices 9(4) (1974)','https://doi.org/10.1145/942572.807045'],['B. H. Liskov and J. M. Wing: A Behavioral Notion of Subtyping. ACM Transactions on Programming Languages and Systems 16(6) (1994)','https://doi.org/10.1145/197320.197383'],['C. A. R. Hoare: Proof of Correctness of Data Representations. Acta Informatica 1 (1972)','https://doi.org/10.1007/BF00289507'],['A. B. Downey: Think Python, 3rd edition, chapters 14 to 17. O\'Reilly (2024)','https://allendowney.github.io/ThinkPython/chap14.html']],
 quiz:[
 {q:'a = Meter(20) and b = Meter(20). After a.use(5), what is b.units?',o:['20','15','5','25'],a:0,why:['Correct: b is another object with its own units.','Only a has changed.','That is what was used.','Nothing was added.']},
 {q:'Where does a class keep the promise "never below zero"?',o:['In a comment at the beginning of the class','In the methods that change the value','In the name of the attribute, if it begins with an underscore','In the program that uses the object'],a:1,why:['A comment checks nothing.','Correct: each of them tests before it changes anything.','That is only a request to other programmers.','Then every program could forget it.']},
 {q:'Which class design fits "a clinic has generators"?',o:['class Clinic(Generator)','class Generator(Clinic)','Clinic holds a list of Generator objects','Both inherit from the class Thing, because both exist'],a:2,why:['A clinic is no generator.','A generator is no clinic.','Correct: "has" means composition.','That does not describe their relation.']},
 {q:'What does super().withdraw(x) call?',o:['The same method again, without an end','The version of the class above','The method of all other objects of this class','A built-in function of Python'],a:1,why:['self.withdraw(x) would do that.','Correct: so the old tests are used and not copied.','A method concerns one object.','The method comes from your own class.']}],
 GEN,POOL}})();
if(typeof module!=='undefined')module.exports={PY12};
