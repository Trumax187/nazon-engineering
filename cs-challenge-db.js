// NAZON CS Lab: the challenges of Databases. The form is explained in cs-challenge-intro.js. All persons and firms are invented.
// CHBUS: the data of a small bus company. The second set of data (vary) contains the unusual cases.
const CHBUS={dict:[['buses',[['id','primary key'],['plate','number plate'],['seats','number of seats']]],['drivers',[['id','primary key'],['name','first name and family name'],['phone','as a text']]],['trips',[['id','primary key'],['day','date, 2026-12-18'],['bus_id','points to buses'],['driver_id','points to drivers, empty if nobody was entered'],['route','from and to'],['passengers','how many were on the bus'],['income_k','kwacha']]],['repairs',[['id','primary key'],['bus_id','points to buses'],['day','date'],['cost_k','kwacha']]]],
 seed:`CREATE TABLE buses (id INTEGER PRIMARY KEY, plate TEXT NOT NULL UNIQUE, seats INTEGER NOT NULL);
CREATE TABLE drivers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL);
CREATE TABLE trips (id INTEGER PRIMARY KEY, day TEXT NOT NULL, bus_id INTEGER NOT NULL REFERENCES buses(id), driver_id INTEGER REFERENCES drivers(id), route TEXT NOT NULL, passengers INTEGER NOT NULL, income_k INTEGER NOT NULL);
CREATE TABLE repairs (id INTEGER PRIMARY KEY, bus_id INTEGER NOT NULL REFERENCES buses(id), day TEXT NOT NULL, cost_k INTEGER NOT NULL);
INSERT INTO buses VALUES
(1, 'BAZ 1402', 29),
(2, 'ALC 7731', 15),
(3, 'BCA 2210', 62),
(4, 'ABT 9054', 15);
INSERT INTO drivers VALUES
(1, 'Moses Phiri', '0977 100 001'),
(2, 'Ruth Banda', '0966 100 002'),
(3, 'John Zulu', '0955 100 003'),
(4, 'Grace Tembo', '0977 100 004'),
(5, 'Moses Phiri', '0977 100 001'),
(6, 'John Zulu', '0979 100 006'),
(7, 'Esther Lungu', '0966 100 007');
INSERT INTO trips VALUES
(101, '2026-11-12', 3, NULL, 'Lusaka - Kafue', 30, 1500),
(102, '2026-11-30', 1, 1, 'Lusaka - Kabwe', 25, 2500),
(103, '2026-12-14', 1, 1, 'Lusaka - Kabwe', 27, 2700),
(104, '2026-12-15', 1, 5, 'Lusaka - Kabwe', 20, 2000),
(105, '2026-12-15', 2, 2, 'Lusaka - Kafue', 14, 700),
(106, '2026-12-16', 1, 1, 'Lusaka - Chongwe', 26, 1300),
(107, '2026-12-16', 2, NULL, 'Lusaka - Kafue', 12, 600),
(108, '2026-12-18', 2, 2, 'Lusaka - Kafue', 15, 750),
(109, '2026-12-18', 1, 2, 'Lusaka - Kabwe', 29, 2900),
(110, '2026-12-18', 2, 3, 'Lusaka - Kafue', 10, 500),
(111, '2026-12-18', 3, 4, 'Lusaka - Kabwe', 48, 4800),
(112, '2026-12-19', 2, 3, 'Lusaka - Chongwe', 15, 750),
(113, '2026-12-20', 2, NULL, 'Lusaka - Kafue', 9, 450),
(114, '2026-12-22', 3, 7, 'Lusaka - Kabwe', 60, 6000);
INSERT INTO repairs VALUES
(1, 1, '2026-12-10', 1800),
(2, 1, '2026-12-17', 650),
(3, 3, '2026-12-19', 4200);
`,
 vary:`INSERT INTO drivers VALUES (8, 'Ruth Banda', '0966 100 002'), (9, 'Ruth Banda', '0966 100 002'), (10, 'Peter Sakala', '0955 100 010'), (11, 'Esther Lungu', '0977 100 011');
INSERT INTO buses VALUES (5, 'BAE 3308', 29);
INSERT INTO trips VALUES
(120, '2026-12-18', 4, 8, 'Lusaka - Kafue', 15, 750),
(121, '2026-12-30', 4, 9, 'Lusaka - Kabwe', 15, 1500),
(122, '2026-12-31', 4, 9, 'Lusaka - Kabwe', 14, 1400),
(123, '2027-01-01', 4, NULL, 'Lusaka - Kabwe', 15, 1500),
(124, '2027-01-02', 4, 8, 'Lusaka - Kabwe', 11, 1100),
(125, '2026-12-13', 1, 10, 'Lusaka - Chongwe', 20, 1000),
(126, '2026-12-21', 1, 11, 'Lusaka - Kafue', 28, 1400),
(127, '2026-12-31', 3, NULL, 'Lusaka - Kafue', 50, 2500);
INSERT INTO repairs VALUES (4, 4, '2026-12-28', 300), (5, 4, '2026-12-29', 200), (6, 5, '2026-12-30', 900);
`};
const CHDB=[
{id:'db-day',g:['SQL queries'],lv:1,k:'write',top:'SELECT',min:8,sk:['Columns','WHERE','ORDER BY'],les:'db2',t:'The trips of one day',kind:'sql',set:CHBUS,
 task:{q:'<p>The cashier checks the money of <b>18 December 2026</b>. Show for each trip of this day the <code>id</code>, the <code>route</code> and the <code>income_k</code>. The trip with the highest income comes first. If two trips have the same income, the one with the smaller <code>id</code> comes first.</p>',ord:2,
  sol:"SELECT id, route, income_k\nFROM trips\nWHERE day = '2026-12-18'\nORDER BY income_k DESC, id",
  hints:['Three columns, one table, one condition.','Dates are texts here. They stand between single quotes, with the year first.','ORDER BY can have two columns: the second one decides if the first is equal.'],edge:'On the second set two trips of this day have the same income.'},
 after:'<p>Without a second column behind <code>ORDER BY</code> the database may give equal rows in any order, and the order can change from one day to the next. If somebody compares lists by hand, that looks like a mistake.</p>'},
{id:'db-null',g:['Find mistakes','SQL queries'],lv:1,k:'debug',top:'NULL',min:10,sk:['NULL','WHERE','Dates'],les:'db2',t:'The question that finds nothing',kind:'sql',set:CHBUS,
 task:{q:'<p>For some trips nobody has entered a driver. The office wants to see all such trips from <b>December 2026</b>, with <code>id</code>, <code>day</code> and <code>route</code>, in order of <code>id</code>. This query runs without an error, but it finds no row at all. It has two mistakes.</p>',ord:2,
  start:"SELECT id, day, route\nFROM trips\nWHERE driver_id = NULL\n  AND day LIKE '12-2026%'\nORDER BY id",
  sol:"SELECT id, day, route\nFROM trips\nWHERE driver_id IS NULL\n  AND day LIKE '2026-12-%'\nORDER BY id",
  hints:['Take away one condition and run the query. Does it find something now? Then try it with the other one.','NULL means "unknown". Is something unknown equal to something unknown? The database answers: unknown.','For empty places there is a form of its own: IS NULL. And look at how the dates are written.'],edge:'There are also trips without a driver in November and in January.'},
 after:'<p>A comparison with <code>NULL</code> is never true, not even <code>NULL = NULL</code>. The database reports no error, and that makes this mistake so hard to find. The same trap waits in <code>&lt;&gt;</code>: rows without a value are missing there too.</p>'},
{id:'db-route',g:['SQL queries'],lv:1,k:'write',top:'GROUP BY',min:12,sk:['GROUP BY','SUM and COUNT','ORDER BY'],les:'db3',t:'Which route earns the most?',kind:'sql',set:CHBUS,
 task:{q:'<p>The owner thinks about buying another bus. Show for each route: <code>route</code>, the number of trips as <code>trips</code>, and the average number of passengers on one trip as <code>average</code>, rounded to one digit. Show only routes with <b>at least three</b> trips. The route with the highest average comes first.</p>',ord:1,
  sol:'SELECT route, COUNT(*) AS trips, ROUND(AVG(passengers), 1) AS average\nFROM trips\nGROUP BY route\nHAVING COUNT(*) >= 3\nORDER BY average DESC',
  hints:['One row for each route: that is GROUP BY route.','COUNT(*) counts the rows of a group, AVG(passengers) gives the average. ROUND(…, 1) rounds.','A condition on a whole group stands in HAVING, not in WHERE.'],edge:'On the second set one more route has at least three trips.'},
 after:'<p>An <b>average</b> hides much. A route with trips of 10 and 60 passengers has the same average as one with 35 each time, but it needs a different bus. Before one decides, one also looks at the smallest and the largest value.</p>'},
{id:'db-double',g:['Find mistakes','SQL queries'],lv:2,k:'debug',top:'Joins',min:25,sk:['JOIN','Sums','Subqueries'],les:'db4',t:'The bus that earned too much',kind:'sql',set:CHBUS,
 task:{q:'<p>For each bus the owner wants to see <code>plate</code>, the <code>income</code> of all its trips and the <code>costs</code> of all its repairs, in order of <code>plate</code>. The query in the editor gives far too large numbers for bus BAZ 1402, and two buses are missing.</p><p>Repair it. <b>Every</b> bus must appear. If a bus has no trip or no repair, there stands 0.</p>',ord:2,
  start:'SELECT b.plate, SUM(t.income_k) AS income, SUM(r.cost_k) AS costs\nFROM buses AS b\nJOIN trips AS t ON t.bus_id = b.id\nJOIN repairs AS r ON r.bus_id = b.id\nGROUP BY b.id\nORDER BY b.plate',
  sol:'SELECT b.plate,\n  (SELECT COALESCE(SUM(income_k), 0)\n   FROM trips WHERE bus_id = b.id) AS income,\n  (SELECT COALESCE(SUM(cost_k), 0)\n   FROM repairs WHERE bus_id = b.id) AS costs\nFROM buses AS b\nORDER BY b.plate',
  hints:['Take away SUM and GROUP BY and look at the rows of bus 1. How often does each trip appear?','Every trip is joined with every repair of the same bus. So with two repairs each income counts twice.','Add up each table for itself first, in a subquery, and only then put the sums next to each other. COALESCE(x, 0) turns an empty value into 0.'],edge:'One bus has repairs but no trip, another one has trips but no repair.'},
 after:'<p>Two <code>JOIN</code>s from the same table to two different ones <b>multiply</b> the rows. No error appears, and with a single repair the result is even right by chance. So check sums on one bus by hand before the numbers go to the owner.</p>'},
{id:'db-idle',g:['SQL queries','Unusual input'],lv:2,k:'write',top:'Subqueries',min:20,sk:['Rows that are missing','NOT EXISTS','NULL'],les:'db4',t:'Who had a free week?',kind:'sql',set:CHBUS,
 task:{q:'<p>The company looks for drivers who can help out. In the week from Monday 14 to Sunday 20 December 2026, who did <b>not drive at all</b>? Show the <code>id</code> and the <code>name</code> of these drivers, sorted by <code>id</code>.</p><p>Remember that for some trips nobody has entered a driver.</p>',ord:2,
  sol:"SELECT id, name\nFROM drivers AS d\nWHERE NOT EXISTS (\n  SELECT 1 FROM trips AS t\n  WHERE t.driver_id = d.id\n    AND t.day BETWEEN '2026-12-14' AND '2026-12-20')\nORDER BY id",
  hints:['You look for something that is not there. A plain JOIN shows only what is there.','For each driver ask: is there a trip of this driver in this week? Keep those for whom there is none: NOT EXISTS (…).','If you use NOT IN, look at the trips without a driver: one single NULL in the list, and nobody is found any more.'],edge:'A driver can have trips on 13 or 21 December and still have had a free week.'},
 after:'<p><code>NOT IN</code> with a <code>NULL</code> in the list finds nobody. The database thinks: "The unknown driver might be this one." With <code>NOT EXISTS</code> or a <code>LEFT JOIN</code> with <code>IS NULL</code> this does not happen, because they look at each driver separately.</p>'},
{id:'db-clubs',g:['Table design'],lv:2,k:'tables',top:'Table design',min:30,sk:['Dependencies','Normal forms','Foreign keys'],les:'db5',t:'The clubs of a school',kind:'design',
 task:{q:'<p>A school keeps the members of its clubs in one single sheet called <code>clubs</code>. When the teacher of the chess club changed, somebody forgot two of the lines. Divide the sheet into tables in third normal form.</p><p>The rules: a pupil has one name, and two pupils may have the same one. A club has one teacher and one day. A pupil can be in several clubs, and in each of them since a certain year.</p>',
  sheet:'clubs',cols:['pupil_no','pupil_name','club','teacher','club_day','since'],types:['INTEGER','TEXT','TEXT','TEXT','TEXT','INTEGER'],fd:[[['pupil_no'],['pupil_name']],[['club'],['teacher','club_day']],[['pupil_no','club'],['since']]],
  rows:[[11,'Mary Zulu','Chess','Mr Phiri','Monday',2025],[11,'Mary Zulu','Drama','Mrs Banda','Friday',2026],[12,'Joseph Tembo','Chess','Mr Phiri','Monday',2026],[13,'Agnes Daka','Football','Mr Mwale','Friday',2024],[14,'Mary Zulu','Football','Mr Mwale','Friday',2026],[12,'Joseph Tembo','Science','Mrs Banda','Tuesday',2025]],
  vary:[[21,'Peter Lungu','Drama','Mrs Banda','Friday',2025],[22,'Ruth Mwansa','Drama','Mrs Banda','Friday',2025],[23,'Peter Lungu','Chess','Mr Phiri','Monday',2026],[21,'Peter Lungu','Science','Mr Sakala','Friday',2026],[24,'David Njovu','Science','Mr Sakala','Friday',2026]],
  start:'-- 1. create your tables\n\n\n-- 2. copy the data out of clubs\n',
  sol:'CREATE TABLE pupils (\n  pupil_no INTEGER PRIMARY KEY,\n  pupil_name TEXT NOT NULL\n);\nCREATE TABLE groups (\n  club TEXT PRIMARY KEY,\n  teacher TEXT NOT NULL,\n  club_day TEXT NOT NULL\n);\nCREATE TABLE members (\n  pupil_no INTEGER NOT NULL REFERENCES pupils(pupil_no),\n  club TEXT NOT NULL REFERENCES groups(club),\n  since INTEGER NOT NULL,\n  PRIMARY KEY (pupil_no, club)\n);\nINSERT INTO pupils SELECT DISTINCT pupil_no, pupil_name FROM clubs;\nINSERT INTO groups SELECT DISTINCT club, teacher, club_day FROM clubs;\nINSERT INTO members SELECT pupil_no, club, since FROM clubs;',
  hints:['Which facts stand in the sheet more than once? Each of them needs a table of its own.','Ask for every column: on what does it depend? On the pupil, on the club, or on both together?','The third table joins pupils and clubs. Its key has two columns.'],edge:''},
 after:'<p>A pupil has many clubs, and a club has many pupils. For such a relation one always needs a <b>third table</b> between the two. Facts that belong to the pair, here the year, stand there too. If the teacher changes now, it is one line in one place.</p>'},
{id:'db-streak',g:['SQL queries','Algorithms'],lv:3,k:'write',top:'Window functions',min:45,sk:['Window functions','WITH','Dates'],les:'db7',t:'The longest time without a rest',kind:'sql',set:CHBUS,
 task:{q:'<p>A bus should not drive too many days in a row. Show for each bus that has made at least one trip its <code>plate</code> and, as <code>days</code>, the <b>largest number of days in a row</b> on which it drove. Several trips on the same day are one day. Sort by <code>plate</code>.</p><p><code>julianday(day)</code> turns a date into a number that grows by 1 each day.</p>',ord:2,
  sol:'WITH days AS (\n  SELECT DISTINCT bus_id, day FROM trips\n), marked AS (\n  SELECT bus_id, julianday(day) - ROW_NUMBER()\n    OVER (PARTITION BY bus_id ORDER BY day) AS run\n  FROM days\n), runs AS (\n  SELECT bus_id, COUNT(*) AS n\n  FROM marked\n  GROUP BY bus_id, run\n)\nSELECT b.plate, MAX(r.n) AS days\nFROM runs AS r\nJOIN buses AS b ON b.id = r.bus_id\nGROUP BY b.id\nORDER BY b.plate',
  hints:['First make a list in which each bus has each day only once.','Number the days of each bus with ROW_NUMBER() OVER (PARTITION BY bus_id ORDER BY day). What do you get if you take this number away from julianday(day)?','As long as one day follows the other, the difference stays the same. So each row of days is a group with the same difference. Count the groups, and take the largest.'],edge:'A row of days can go over New Year, and a bus can make two trips on one day.'},
 after:'<p>This problem is known as <b>gaps and islands</b>. The trick with the difference works for everything that should have no gaps: days of attendance, numbers of invoices, readings of a meter. With a program outside the database one would have to fetch every single row.</p>'},
{id:'db-merge',g:['SQL queries','Unusual input'],lv:3,k:'write',top:'Transactions',min:40,sk:['UPDATE','DELETE','Transactions'],les:'db6',t:'Two entries, one driver',kind:'sql',set:CHBUS,
 task:{q:'<p>Some drivers were entered more than once. Two entries mean the same person if <b>name and phone</b> are both equal. If only the name is equal, they are different people.</p><p>Write a script that keeps the entry with the smallest <code>id</code> for each person. All trips of the other entries must go over to the one that is kept, and after that the other entries are deleted. It must happen completely or not at all, and it must also work for people whom you do not see in the data.</p>',
  probe:"SELECT 'driver' AS kind, id, name AS what FROM drivers UNION ALL SELECT 'trip', id, driver_id FROM trips ORDER BY 1, 2",must:[[/\bBEGIN\b[\s\S]*\bCOMMIT\b/i,'The changes must stand between BEGIN and COMMIT.']],
  sol:'BEGIN;\nUPDATE trips\nSET driver_id = (\n  SELECT MIN(k.id)\n  FROM drivers AS d\n  JOIN drivers AS k ON k.name = d.name AND k.phone = d.phone\n  WHERE d.id = trips.driver_id)\nWHERE driver_id IS NOT NULL;\nDELETE FROM drivers\nWHERE id NOT IN (\n  SELECT MIN(id) FROM drivers GROUP BY name, phone);\nCOMMIT',
  hints:['Write the SELECT first: which id is kept for the driver with the id 5? It is the smallest one with the same name and phone.','First change the trips, then delete the drivers. The other way round trips would point to nobody.','SELECT MIN(id) FROM drivers GROUP BY name, phone gives all entries that stay.'],edge:'Somebody can be there three times. Trips without a driver stay without one. And John Zulu with another phone is another person.'},
 after:'<p>Double entries are in nearly every database that is older than a year. The best cure is one that prevents them: a <code>UNIQUE</code> on name and phone. But it can only be set after the old ones have been joined, as you have done here.</p>'},
{id:'db-lending',g:['Table design'],lv:3,k:'tables',top:'Table design',min:50,sk:['Dependencies','Normal forms','Several keys'],les:'db5',t:'The book of the lending library',kind:'design',
 task:{q:'<p>A village library writes every loan by hand into one sheet, <code>loans</code>. It should become a database. Divide the sheet into tables in third normal form. The librarian explains:</p><blockquote>"A loan has a number, a day and one member, but it can hold several books. Every member has a number, a name and a phone. Each book on our shelves has a copy number of its own and a place on the shelf. The ISBN tells the title and the author, and of popular books we have several copies. For each copy in a loan we write down the day when it came back."</blockquote>',
  sheet:'loans',cols:['loan_no','day','member_no','member_name','phone','copy_no','isbn','title','author','shelf','back_on'],types:['INTEGER','TEXT','INTEGER','TEXT','TEXT','INTEGER','TEXT','TEXT','TEXT','TEXT','TEXT'],
  fd:[[['loan_no'],['day','member_no']],[['member_no'],['member_name','phone']],[['copy_no'],['isbn','shelf']],[['isbn'],['title','author']],[['loan_no','copy_no'],['back_on']]],
  rows:[[1,'2026-11-02',51,'Mary Phiri','0977 200 001',901,'978-1','The River','A. Mwale','A1','2026-11-20'],[1,'2026-11-02',51,'Mary Phiri','0977 200 001',905,'978-2','Seeds and Soil','C. Tembo','B2','2026-11-16'],[2,'2026-11-05',52,'John Banda','0966 200 002',902,'978-1','The River','A. Mwale','A1','2026-11-19'],[3,'2026-11-18',53,'Mary Phiri','0955 200 003',905,'978-2','Seeds and Soil','C. Tembo','B2','2026-12-01'],[4,'2026-11-23',51,'Mary Phiri','0977 200 001',907,'978-3','First Aid','R. Sakala','C1','2026-12-05'],[4,'2026-11-23',51,'Mary Phiri','0977 200 001',902,'978-1','The River','A. Mwale','A1','2026-12-07'],[5,'2026-12-02',54,'Agnes Daka','0977 200 004',908,'978-4','Birds of the River','A. Mwale','A1','2026-12-12']],
  vary:[[11,'2026-12-03',61,'Peter Zulu','0955 200 011',911,'978-5','Bees for Beginners','L. Njovu','B1','2026-12-20'],[12,'2026-12-03',62,'Ruth Lungu','0966 200 012',912,'978-5','Bees for Beginners','L. Njovu','B3','2026-12-10'],[12,'2026-12-03',62,'Ruth Lungu','0966 200 012',913,'978-6','The River','J. Mumba','A1','2026-12-11'],[13,'2026-12-11',61,'Peter Zulu','0955 200 011',912,'978-5','Bees for Beginners','L. Njovu','B3','2026-12-21'],[14,'2026-12-21',63,'Peter Zulu','0977 200 013',912,'978-5','Bees for Beginners','L. Njovu','B3','2026-12-23']],
  start:'-- 1. create your tables\n\n\n-- 2. copy the data out of loans\n',
  sol:'CREATE TABLE members (\n  member_no INTEGER PRIMARY KEY,\n  member_name TEXT NOT NULL,\n  phone TEXT NOT NULL\n);\nCREATE TABLE books (\n  isbn TEXT PRIMARY KEY,\n  title TEXT NOT NULL,\n  author TEXT NOT NULL\n);\nCREATE TABLE copies (\n  copy_no INTEGER PRIMARY KEY,\n  isbn TEXT NOT NULL REFERENCES books(isbn),\n  shelf TEXT NOT NULL\n);\nCREATE TABLE loan_heads (\n  loan_no INTEGER PRIMARY KEY,\n  day TEXT NOT NULL,\n  member_no INTEGER NOT NULL REFERENCES members(member_no)\n);\nCREATE TABLE loan_lines (\n  loan_no INTEGER NOT NULL REFERENCES loan_heads(loan_no),\n  copy_no INTEGER NOT NULL REFERENCES copies(copy_no),\n  back_on TEXT NOT NULL,\n  PRIMARY KEY (loan_no, copy_no)\n);\nINSERT INTO members SELECT DISTINCT member_no, member_name, phone FROM loans;\nINSERT INTO books SELECT DISTINCT isbn, title, author FROM loans;\nINSERT INTO copies SELECT DISTINCT copy_no, isbn, shelf FROM loans;\nINSERT INTO loan_heads SELECT DISTINCT loan_no, day, member_no FROM loans;\nINSERT INTO loan_lines SELECT loan_no, copy_no, back_on FROM loans;',
  hints:['Write down the dependencies first. The words of the librarian contain five.','A book and a copy are two different things. What belongs to the text of the book, and what to the thing on the shelf?','One table has a key of two columns: loan and copy together. Only there is a place for the day when the copy came back.'],edge:''},
 after:'<p>The difference between a <b>title</b> and a <b>copy</b> is the heart of this design. Shops have it too: the article in the price list and the single device with its serial number. Whoever mixes them can no longer say which of three equal books is missing.</p>'}
];
if(typeof module!=='undefined')module.exports={CHDB,CHBUS};
