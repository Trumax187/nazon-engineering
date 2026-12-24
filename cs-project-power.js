// NAZON CS Lab: the course project of Python Programming - the energy report of a clinic. Content only. The page is in cs-screen-project.js, the marking in cs-engine-pytask.js.
// The clinic, its loads, prices and faults are invented. The log is calculated here, and the faults are put in by hand.
const PROJPOWER=(()=>{const{mc}=typeof LTOOL!=='undefined'?LTOOL:require('./cs-lesson-tools.js').LTOOL,R=String.raw;
// ---------- one week of hourly readings ----------
const pad=n=>String(n).padStart(2,'0'),LOG=(()=>{const L=['time,kwh,source'],shape=[1.1,1.1,1.0,1.1,1.2,1.6,2.4,3.4,4.6,5.2,5.4,5.1,4.3,4.8,5.0,4.4,3.6,3.0,3.4,3.6,2.8,2.0,1.4,1.2];for(let d=0;d<7;d++)for(let h=0;h<24;h++){const we=d>=5&&h>6&&h<18?.6:1,w=((d*7+h*13)%9-4)*.07,k=(shape[h]*we+w).toFixed(2),s=h>=9&&h<=15&&!(d===2)?'solar':(d===1&&h>=18&&h<=21)||(d===3&&h>=5&&h<=8)||(d===4&&h>=17&&h<=22)?'diesel':'grid';L.push(`2026-11-${pad(2+d)} ${pad(h)}:00,${k},${s}`)}
  // the faults: a comma, words, an empty value, a negative one, a line twice, a missing pair of hours, an unknown source, a value far too large
  const set=(t,f)=>{const i=L.findIndex(x=>x.startsWith(t));L[i]=f(L[i])},hour=(d,h)=>`2026-11-${pad(d)} ${pad(h)}:00`;
  set(hour(2,14),x=>x.replace(/,(\d+)\.(\d+),/,',"$1,$2",'));set(hour(3,2),x=>x.replace(/,[\d.]+,/,',n/a,'));set(hour(3,11),x=>x.replace(/,[\d.]+,/,',,'));set(hour(4,6),x=>x.replace(/,([\d.]+),/,',-$1,'));set(hour(5,16),x=>x.replace('grid','girid'));set(hour(6,3),x=>x.replace(/,[\d.]+,/,',999.99,'));
  const i=L.findIndex(x=>x.startsWith(hour(4,20)));L.splice(i+1,0,L[i]);const j=L.findIndex(x=>x.startsWith(hour(7,1)));L.splice(j,2);return L.join('\n')+'\n'})();
const SMALL='time,kwh,source\n2026-11-02 21:00,2.00,grid\n2026-11-02 22:00,1.50,diesel\n2026-11-02 23:00,1.20,diesel\n2026-11-03 00:00,"1,10",grid\n2026-11-03 01:00,n/a,grid\n2026-11-03 02:00,1.00,grid\n2026-11-03 02:00,1.00,grid\n2026-11-03 05:00,1.60,grid\n2026-11-03 06:00,2.40,solar\n2026-11-03 07:00,-3.40,solar\n';
const HARD='time,kwh,source\n2026-12-31 22:00,0,diesel\n2026-12-31 23:00, 1.25 ,diesel\n2027-01-01 00:00,1.00,Diesel\n2027-01-01 00:00,1.00,diesel\n2027-01-01 01:00,100,grid\n2027-01-01 02:00,100.01,grid\n2027-01-01 05:00,,solar\n2027-01-01 05:00,2.5,solar\n2027-01-01 06:00,"3,75",solar\n';
const LOOK=()=>`<pre class="code" style="max-height:340px;overflow:auto">${LOG.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre>`;
const BRIEF=[
 ['Problem statement',R`<p>Kapoko clinic is an invented rural clinic with 14 beds, a maternity ward and a refrigerator for vaccines. It gets its electricity from three sources: the grid, a small solar system, and a diesel generator for power cuts. Last month the diesel bill was three times as high as planned. Nobody can say why.</p><p>A meter notes every hour how much energy was used and which source supplied it. The director asks you for a program that turns this log into a report that she can use. She has to decide about two things: whether more solar panels are worth it, and whether the refrigerator needs a battery of its own for the night.</p>`],
 ['Background and context',R`<p>The meter is cheap and not very reliable. After a power cut it sometimes writes a wrong value, writes a line twice, or loses some hours. A nurse has corrected some lines by hand in a spreadsheet. The spreadsheet has written decimal commas.</p><p>The three sources have very different prices: a kilowatt-hour from the grid costs K2.50, from diesel K9.80. Solar energy costs nothing for each unit, but the panels had to be bought. The night is counted from 22:00 to 6:00. In these hours only the refrigerator, some lamps and the delivery room are in use.</p>`],
 ['Data that you get',R`<p>The file <code>log.csv</code> holds one week, from 2 to 8 November 2026. Each line stands for one hour.</p><table class="t"><tr><th>Column</th><th>Meaning</th></tr><tr><td><code>time</code></td><td>beginning of the hour, for example 2026-11-02 07:00</td></tr><tr><td><code>kwh</code></td><td>energy used in this hour</td></tr><tr><td><code>source</code></td><td>grid, solar or diesel</td></tr></table><p>A week has 168 hours. The file does not have 168 good lines. You can look at it in stage 1. The hidden tests use other files with the same format and with other faults.</p>`],
 ['What the system must do',R`<ol><li>Read a log, use the good lines and name every rejected line with its number and the reason.</li><li>Find the hours that are missing.</li><li>Show the energy for each source, and an average day hour by hour.</li><li>Give the share of the night, the longest time on diesel without a break, and the costs.</li><li>Work out how many more panels would be needed to replace the diesel.</li><li>Write a report as a text file.</li></ol>`],
 ['Technical requirements',R`<ul><li>Python 3 with the standard library only.</li><li>Every task is a function that <b>returns</b> its result. Only the report writes a file.</li><li>Each function has a docstring.</li><li>No function changes the data that it gets.</li><li>Rejected lines are never counted as 0.</li></ul>`],
 ['Constraints and assumptions',R`<ul><li>The largest load of the clinic is 60 kW. A value above 100 kWh in one hour is impossible.</li><li>If an hour appears twice, the first good line counts.</li><li>The names of the sources are written in small letters. Other spellings are unknown sources, because nobody may guess where the energy came from.</li><li>The log is sorted by time.</li><li>One week is a small sample. The report must say so.</li></ul>`],
 ['Deliverables',R`<ol><li>Ten tested functions and one class.</li><li>A report program that puts them together.</li><li>Written answers on the analysis, the design, the tests and the recommendation.</li><li>The project report, which this page builds from your work.</li></ol>`]];
const READQ=[
 mc('How many lines with data would the file have, if nothing were missing or doubled?',['24','168','169','7'],1,['That is one day.','Correct: 7 days with 24 hours.','With the heading the file has 169 lines, but the heading is no data.','That is the number of days.']),
 mc('On 2 November at 14:00 the value is written in another way than elsewhere. What is right?',['Reject it, because every value with a comma is wrong','Read it with a decimal comma, because the reason is known','Remove the comma, so that the number becomes a hundred times larger','Take the average of the hours before and after it'],1,['The spreadsheet has written it like this. The value itself is good.','Correct: the background explains the commas. In this file they are decimal commas, not thousands.','Then 5 kWh become 500.','An invented value is not needed. The real one is there.']),
 mc('A line says "girid" as the source. What should the program do?',['Correct it to grid','Reject the line and report it','Count it as diesel, to be on the safe side','Make a fourth source with this name'],1,['Here it seems obvious. But the rule says: nobody guesses.','Correct: a person can correct it in the file. Then the program is run again.','That makes the diesel bill wrong.','Then one slip creates a new source of energy.']),
 mc('Two hours are missing on 7 November. How does this affect the total of the day?',['It is too low, and the report must say so','It is right, because no energy was used in these hours','It is too high','The program must stop'],0,['Correct: the consumption is unknown, not zero.','A refrigerator uses energy in every hour.','Missing values cannot raise a sum.','The rest is still useful, if the gap is named.']),
 mc('The director wants to know whether a battery for the night is worth it. Which number helps her most?',['The highest value of the week','The energy used between 22:00 and 6:00, and by which source','The number of rejected lines','The average of all hours'],1,['It probably lies in the middle of the day.','Correct: the battery must supply exactly this energy.','It tells something about the quality, not about the night.','It mixes day and night.'])];
// ---------- model answers, built on one another ----------
const S1=R`import csv
import math

SOURCES = ("grid", "solar", "diesel")

def to_kwh(text):
    """Return the energy of one hour in kWh. Raise ValueError if it is impossible."""
    value = float(text.strip().replace(",", "."))
    if not 0 <= value <= 100:
        raise ValueError(f"impossible value: {text}")
    return value`,
S2=R`def read_log(name):
    """Return the good readings and the rejected lines with their reasons."""
    readings, rejected, seen = [], [], set()
    with open(name, encoding="utf-8", newline="") as file:
        for number, row in enumerate(csv.DictReader(file), start=2):
            try:
                kwh = to_kwh(row["kwh"])
            except ValueError:
                rejected.append((number, "value"))
                continue
            if row["source"] not in SOURCES:
                rejected.append((number, "source"))
            elif row["time"] in seen:
                rejected.append((number, "twice"))
            else:
                seen.add(row["time"])
                readings.append((row["time"], kwh, row["source"]))
    return readings, rejected`,
NEXT=R`from datetime import datetime, timedelta

def next_hour(time):
    """Return the time one hour later: '2026-11-02 23:00' gives '2026-11-03 00:00'."""
    later = datetime.strptime(time, "%Y-%m-%d %H:%M") + timedelta(hours=1)
    return later.strftime("%Y-%m-%d %H:%M")`,
S3=R`def missing_hours(readings):
    """Return the hours without a reading between the first and the last one."""
    if not readings:
        return []
    present = {time for time, kwh, source in readings}
    missing = []
    time, last = readings[0][0], readings[-1][0]
    while time < last:
        time = next_hour(time)
        if time not in present:
            missing.append(time)
    return missing`,
A1=R`def by_source(readings):
    """Return the energy in kWh for each source, rounded to one digit."""
    total = {}
    for time, kwh, source in readings:
        total[source] = total.get(source, 0) + kwh
    return {source: round(kwh, 1) for source, kwh in total.items()}`,
A2=R`def profile(readings):
    """Return the mean energy of each hour of the day, or None without a reading."""
    values = [[] for hour in range(24)]
    for time, kwh, source in readings:
        values[int(time[11:13])].append(kwh)
    return [round(sum(v) / len(v), 2) if v else None for v in values]`,
A3=R`def night_share(readings):
    """Return the share of the energy used from 22:00 to 6:00, in percent."""
    total = sum(kwh for time, kwh, source in readings)
    if total == 0:
        return 0
    night = 0
    for time, kwh, source in readings:
        hour = int(time[11:13])
        if hour >= 22 or hour < 6:
            night += kwh
    return round(100 * night / total, 1)`,
A4=R`def longest_run(readings, source):
    """Return the largest number of hours in a row that this source supplied."""
    longest = run = 0
    before = None
    for time, kwh, name in readings:
        if name != source:
            run = 0
        elif run and next_hour(before) == time:
            run += 1
        else:
            run = 1
        longest = max(longest, run)
        before = time
    return longest`,
C1=R`def cost_k(readings, prices):
    """Return the cost of the energy in kwacha, with a price for each source."""
    return round(sum(kwh * prices[source] for time, kwh, source in readings), 2)`,
C2=R`def more_panels(diesel_kwh, days, panel_w, sun_h, loss_percent=25):
    """Return how many panels would supply the diesel energy of these days."""
    if days <= 0 or panel_w <= 0 or sun_h <= 0:
        raise ValueError("days, power and sun hours must be above 0")
    need = diesel_kwh / days
    one_panel = panel_w * sun_h * (1 - loss_percent / 100) / 1000
    return math.ceil(round(need / one_panel, 9))`,
K1=R`class EnergyLog:
    """A log with one reading for each hour. No hour appears twice."""

    def __init__(self):
        self.readings = []

    def add(self, time, kwh, source):
        """Add a reading. Raise ValueError if it is impossible or the hour exists."""
        if not 0 <= kwh <= 100:
            raise ValueError(f"impossible value: {kwh}")
        if source not in ("grid", "solar", "diesel"):
            raise ValueError(f"unknown source: {source}")
        if any(t == time for t, k, s in self.readings):
            raise ValueError(f"{time} exists already")
        self.readings.append((time, kwh, source))

    def total_kwh(self):
        """Return the sum of all readings."""
        return sum(kwh for time, kwh, source in self.readings)

    def peak(self):
        """Return time and energy of the largest reading, or None for an empty log."""
        if not self.readings:
            return None
        time, kwh, source = max(self.readings, key=lambda reading: reading[1])
        return time, kwh`,
REP=R`def write_report(log_name, report_name, prices):
    """Read a log, write the report, and return the number of used lines."""
    readings, rejected = read_log(log_name)
    lines = [f"Lines read: {len(readings) + len(rejected)}",
             f"Lines used: {len(readings)}",
             f"Lines rejected: {len(rejected)}"]
    for number, reason in rejected:
        lines.append(f"  line {number}: {reason}")
    lines.append(f"Hours missing: {len(missing_hours(readings))}")
    for source, kwh in sorted(by_source(readings).items()):
        lines.append(f"{source}: {kwh:.1f} kWh")
    lines.append(f"Night share: {night_share(readings):.1f} %")
    lines.append(f"Cost: K {cost_k(readings, prices):.2f}")
    with open(report_name, "w", encoding="utf-8") as file:
        file.write("\n".join(lines) + "\n")
    return len(readings)`;
const F={'log.csv':LOG},FS={'log.csv':SMALL},FH={'log.csv':HARD},FE={'log.csv':'time,kwh,source\n'};
const RD='[("2026-11-02 21:00", 2.0, "grid"), ("2026-11-02 22:00", 1.5, "diesel"), ("2026-11-02 23:00", 1.2, "diesel"), ("2026-11-03 00:00", 1.1, "grid"), ("2026-11-03 02:00", 1.0, "diesel"), ("2026-11-03 06:00", 2.4, "solar")]',V=x=>`r = ${RD}\n${x}`;
const task=(q,start,sol,tests,hints,edge,x={})=>({q,start,sol,tests,hints,edge,doc:1,allow:['t','k','s','v','r'],...x});
return{id:'power',lang:'py',course:'python',t:'The energy report of a clinic',level:'Course project',hours:'8 to 10 hours',lead:'A clinic pays three times as much for diesel as planned. From a faulty hourly log you build a program that finds out why, and a report on which the director can decide.',brief:BRIEF,
 look:{btn:'the log',html:LOOK},LOG,
 stages:[
  {k:'read',t:'Understand the problem',pts:10,kind:'quiz',say:'Read the project description and look at the log. These five questions show whether you have found what matters. You may hand in as often as you like. The page only tells you how many answers are right.',q:READQ},
  {k:'clean',t:'Read and check the log',pts:20,kind:'py',say:'Bad lines are sorted out here, once and for all. Everything that follows relies on it. Keep your functions: you need them again in stage 6.',set:{pass:70,tasks:[
   task(R`Write <code>to_kwh(text)</code>. It returns the energy of one hour as a float. A comma is a <b>decimal comma</b> here. Spaces at the ends are allowed. If the text is no number, or the value is below 0 or above 100, a <code>ValueError</code> is raised.`,R`def to_kwh(text):
    """Return ..."""
`,S1,[{run:'to_kwh("3.42")'},{run:'to_kwh("5,07")'},{run:'to_kwh("999.99")',raises:'ValueError'},{hide:1,run:'to_kwh(" 0 "), to_kwh("100")'},{hide:1,run:'to_kwh("")',raises:'ValueError'},{hide:1,run:'to_kwh("-0.5")',raises:'ValueError'},{hide:1,run:'to_kwh("100.01")',raises:'ValueError'}],['float() raises a ValueError by itself for "n/a" and for an empty text.','replace(",", ".") turns the comma into a point.','if not 0 <= value <= 100: raise ValueError(…)'],'0 and 100 are possible values.'),
   task(R`Write <code>read_log(name)</code>. It returns two lists. The first one holds the good readings as tuples <code>(time, kwh, source)</code>, in the order of the file. The second one holds the rejected lines as tuples <code>(number, reason)</code>. The heading is line 1. The reasons are <code>"value"</code>, <code>"source"</code> and <code>"twice"</code>, and they are tested in this order. An hour is "twice" only if a <b>good</b> line for it came before.`,R`import csv

SOURCES = ("grid", "solar", "diesel")

# Paste your function to_kwh here

def read_log(name):
    """Return the good readings and the rejected lines with their reasons."""
`,S1+'\n\n'+S2,[{say:'the rejected lines of the log of the clinic',run:'read_log("log.csv")[1]',files:F},{say:'the number of good readings, and the first one',run:'a = read_log("log.csv")[0]\nlen(a), a[0]',files:F},{hide:1,run:'read_log("log.csv")',files:FS},{hide:1,run:'read_log("log.csv")',files:FH},{hide:1,run:'read_log("log.csv")',files:FE}],['Use csv.DictReader, because the decimal commas stand in quotes.','A set of the hours that have been used tells you quickly whether an hour is there already.','Order in the loop: value (with try), source, twice, and only then the good line.'],'A bad line does not use up its hour: if a good line for the same hour follows, it counts. And "Diesel" is not "diesel".'),
   task(R`Write <code>missing_hours(readings)</code>. It returns the list of all hours <b>between</b> the first and the last reading for which there is no reading. The function <code>next_hour</code> is given. It also crosses midnight and the end of a month.`,NEXT+R`

def missing_hours(readings):
    """Return the hours without a reading between the first and the last one."""
`,NEXT+'\n\n'+S3,[{say:'a short list with gaps at 01:00 and from 03:00 to 05:00',run:V('missing_hours(r)')},{say:'no gap',run:'missing_hours([("2026-11-02 21:00", 2.0, "grid"), ("2026-11-02 22:00", 1.5, "grid")])'},{hide:1,run:'missing_hours([])'},{hide:1,run:'missing_hours([("2026-12-31 22:00", 1, "grid"), ("2027-01-01 01:00", 1, "grid")])'},{hide:1,run:'missing_hours([("2026-11-02 21:00", 2.0, "grid")])'}],['Go from the first hour to the last with next_hour, in a while loop.','Put the hours that exist into a set first.','Times in the form year-month-day hour can be compared as texts.'],'An empty list has no gaps. The gap can lie across the end of the year.')]}},
  {k:'look',t:'Find the pattern',pts:15,kind:'py',say:'The readings are clean now. In the tests they come as a list of tuples (time, kwh, source).',set:{pass:70,tasks:[
   task(R`Write <code>by_source(readings)</code>. It returns a dictionary with the energy for each source, rounded to one digit. Sources that do not occur are left out.`,R`def by_source(readings):
    """Return ..."""
`,A1,[{say:'the short list',run:V('by_source(r)')},{run:'by_source([("2026-11-02 21:00", 2.04, "grid")])'},{hide:1,run:'by_source([])'},{hide:1,run:'by_source([("t", 0.04, "solar")] * 5 + [("t", 1.25, "grid")])'}],['This is the grouping from lesson 9.','Add up with all digits, and round at the end.','{source: round(kwh, 1) for source, kwh in total.items()}'],'If you round every single value, the small ones disappear.'),
   task(R`Write <code>profile(readings)</code>, the average day. It returns a list with 24 values: for each hour from 0 to 23 the mean of all readings of this hour, rounded to two digits. For an hour without a reading it is <code>None</code>, not 0.`,R`def profile(readings):
    """Return ..."""
`,A2,[{say:'the values for 21, 22 and 23 o\'clock of the short list, and the length',run:V('p = profile(r)\np[21:24], len(p)')},{say:'two days with the same hour',run:'profile([("2026-11-02 07:00", 3.0, "grid"), ("2026-11-03 07:00", 4.0, "solar")])[6:9]'},{hide:1,run:'profile([])'},{hide:1,run:'profile([("2026-11-02 00:00", 0, "grid"), ("2026-11-03 00:00", 1, "grid"), ("2026-11-03 23:00", 9.999, "grid")])'}],['The hour stands in the text of the time: time[11:13].','Collect the values of each hour in a list of its own: [[] for hour in range(24)].','sum(v) / len(v) if v else None'],'A mean of 0 is something else than no reading.'),
   task(R`Write <code>night_share(readings)</code>. It returns the share of the energy that was used in the night, in percent, rounded to one digit. The night has the hours from 22 to 5, that is from 22:00 until 6:00. Without any energy the result is 0.`,R`def night_share(readings):
    """Return ..."""
`,A3,[{say:'the short list',run:V('night_share(r)')},{run:'night_share([("2026-11-02 12:00", 5, "solar")])'},{hide:1,run:'night_share([])'},{hide:1,run:'night_share([("a" * 11 + f"{h:02d}:00", 1.0, "grid") for h in range(24)])'},{hide:1,run:'night_share([("2026-11-02 05:00", 1, "grid"), ("2026-11-02 06:00", 1, "grid"), ("2026-11-02 22:00", 2, "grid")])'}],['Which condition holds for 23 and for 3, but not for 12?','The night crosses midnight, so the two parts are joined with or.','hour >= 22 or hour < 6'],'The hour from 5:00 to 6:00 belongs to the night, the one from 6:00 to 7:00 does not.'),
   task(R`Write <code>longest_run(readings, source)</code>. It returns the largest number of hours <b>in a row</b> that this source supplied. A missing hour interrupts the row, because nobody knows what happened in it. <code>next_hour</code> is given.`,NEXT+R`

def longest_run(readings, source):
    """Return ..."""
`,NEXT+'\n\n'+A4,[{say:'diesel in the short list',run:V('longest_run(r, "diesel")')},{say:'solar in the short list',run:V('longest_run(r, "solar")')},{hide:1,run:'longest_run([], "grid")'},{hide:1,run:'longest_run([("2026-11-02 22:00", 1, "diesel"), ("2026-11-02 23:00", 1, "diesel"), ("2026-11-03 01:00", 1, "diesel"), ("2026-11-03 02:00", 1, "diesel"), ("2026-11-03 03:00", 1, "diesel")], "diesel")'},{hide:1,run:V('longest_run(r, "wind")')}],['This is the longest dry period from lesson 6, with one more condition.','Remember the time of the last reading. If next_hour(before) is not the present time, the row begins again.','Compare on every hour of the source, so that a row at the end counts as well.'],'Two rows with a gap between them are two rows.')]}},
  {k:'plan',t:'Money and plan',pts:10,kind:'py',say:'Now the numbers become a basis for a decision.',set:{pass:70,tasks:[
   task(R`Write <code>cost_k(readings, prices)</code>. <code>prices</code> is a dictionary with the price of a kilowatt-hour for each source. Return the cost of all readings, rounded to two digits. If the price of a source that occurs is missing, a <code>KeyError</code> must be raised.`,R`def cost_k(readings, prices):
    """Return ..."""
`,C1,[{say:'the short list with grid 2.5, solar 0 and diesel 9.8',run:V('cost_k(r, {"grid": 2.5, "solar": 0, "diesel": 9.8})')},{say:'no price for diesel: KeyError',run:V('cost_k(r, {"grid": 2.5, "solar": 0})'),raises:'KeyError'},{hide:1,run:'cost_k([], {})'},{hide:1,run:'cost_k([("t", 0.333, "grid")] * 3, {"grid": 2.5, "diesel": 9.8})'}],['Square brackets raise a KeyError by themselves. get(source, 0) would give the diesel away for nothing.','Add up kwh * prices[source].','Round once, at the end.'],'Round only the total.'),
   task(R`Write <code>more_panels(diesel_kwh, days, panel_w, sun_h, loss_percent=25)</code>. The diesel energy of <code>days</code> days shall be replaced by solar panels. A panel of <code>panel_w</code> watts gives its power for <code>sun_h</code> hours a day, minus the losses. Return the number of panels. If <code>days</code>, <code>panel_w</code> or <code>sun_h</code> is not above 0, raise a <code>ValueError</code>.`,R`import math

def more_panels(diesel_kwh, days, panel_w, sun_h, loss_percent=25):
    """Return ..."""
`,'import math\n\n'+C2,[{run:'more_panels(45, 7, 550, 5)'},{run:'more_panels(0, 7, 550, 5)'},{run:'more_panels(42, 0, 550, 5)',raises:'ValueError'},{hide:1,run:'more_panels(14.4375, 7, 550, 5)'},{hide:1,run:'more_panels(42, 7, 550, 5, loss_percent=0)'},{hide:1,run:'more_panels(42, 7, 450, -1)',raises:'ValueError'}],['First the energy per day, then the energy of one panel per day in kWh.','Panels are bought whole, and the need must be covered: math.ceil.','one_panel = panel_w * sun_h * (1 - loss_percent / 100) / 1000'],'If the need is exactly one panel, the answer is 1.')]}},
  {k:'cls',t:'A log that protects itself',pts:5,kind:'py',say:'A second program will write new readings directly, without a file. So the rules must be in the object itself.',set:{pass:70,tasks:[
   task(R`Write a class <code>EnergyLog</code> with an attribute <code>readings</code> (a list of tuples) and these methods:<ul><li><code>add(time, kwh, source)</code> adds a reading. It raises a <code>ValueError</code> if the value is below 0 or above 100, if the source is unknown, or if there is already a reading for this hour. Then nothing changes.</li><li><code>total_kwh()</code> returns the sum.</li><li><code>peak()</code> returns time and value of the largest reading as a tuple, or <code>None</code> for an empty log. With equal values the first one counts.</li></ul>`,R`class EnergyLog:
    """A log with one reading for each hour."""

    def __init__(self):
        self.readings = []
`,K1,[{run:'g = EnergyLog()\ng.add("2026-11-02 07:00", 3.5, "grid")\ng.add("2026-11-02 08:00", 4.5, "solar")\ng.total_kwh(), g.peak()'},{say:'the same hour twice is refused, and nothing changes',run:'g = EnergyLog()\ng.add("2026-11-02 07:00", 3.5, "grid")\ntry:\n    g.add("2026-11-02 07:00", 9, "grid")\n    r = "accepted"\nexcept ValueError:\n    r = "refused"\nr, g.readings'},{hide:1,run:'EnergyLog().peak(), EnergyLog().total_kwh()'},{hide:1,run:'g = EnergyLog()\nr = []\nfor k, s in [(-1, "grid"), (101, "grid"), (5, "wind"), (100, "grid")]:\n    try:\n        g.add(f"2026-11-02 {len(r):02d}:00", k, s)\n        r.append("ok")\n    except ValueError:\n        r.append("no")\nr, len(g.readings)'},{hide:1,run:'g, h = EnergyLog(), EnergyLog()\ng.add("a", 5, "grid")\ng.add("b", 5, "grid")\ng.peak(), h.readings'}],['First all tests, then the change.','any(t == time for t, k, s in self.readings) tells whether the hour exists.','max(…, key=…) gives the first one of several equal values.'],'Each log needs a list of its own. And an empty log must not cause an error.',{must:[['class:EnergyLog','Write a class with the name EnergyLog.']]})]}},
  {k:'make',t:'The report',pts:10,kind:'py',say:'Now everything comes together. Paste your functions from the stages before into the editor. If you want to work on a computer of your own, this is the right moment: save the functions in a file.',set:{pass:70,tasks:[
   task(R`Write <code>write_report(log_name, report_name, prices)</code>. It reads a log, writes the report into a text file and returns the number of used lines. Use your own functions. The report has exactly this form. The sources stand in alphabetical order:<pre class="code">Lines read: 10
Lines used: 7
Lines rejected: 3
  line 6: value
  line 8: twice
  line 11: value
Hours missing: 3
diesel: 2.7 kWh
grid: 5.7 kWh
solar: 2.4 kWh
Night share: 59.3 %
Cost: K 40.71</pre>These are the values of a short log. The first test uses it.`,R`import csv
from datetime import datetime, timedelta

# Paste your functions here: to_kwh, read_log, next_hour, missing_hours,
# by_source, night_share, cost_k

def write_report(log_name, report_name, prices):
    """Read a log, write the report, and return the number of used lines."""
`,[S1,S2,NEXT,S3,A1,A3,C1,REP].join('\n\n'),[{say:'the report of the short log',run:'n = write_report("log.csv", "report.txt", {"grid": 2.5, "solar": 0, "diesel": 9.8})\nn, open("report.txt", encoding="utf-8").read().splitlines()',files:FS},{say:'the report of the clinic',run:'n = write_report("log.csv", "report.txt", {"grid": 2.5, "solar": 0, "diesel": 9.8})\nn, open("report.txt", encoding="utf-8").read().splitlines()',files:F},{hide:1,run:'n = write_report("log.csv", "r.txt", {"grid": 3, "solar": 1, "diesel": 10})\nn, open("r.txt", encoding="utf-8").read().splitlines()',files:FH},{hide:1,run:'n = write_report("log.csv", "r.txt", {})\nn, open("r.txt", encoding="utf-8").read().splitlines()',files:FE}],['Collect the lines in a list first, and write them at the end with "\\n".join(lines).','Lines read = used + rejected. Calculate it from the two lists, so that it always fits.','sorted(by_source(readings).items()) gives the sources in alphabetical order. The format is :.1f for energy and share, :.2f for the cost.'],'A log without any reading must give a report too, with 0 used lines.')]}},
  {k:'write',t:'Explain and defend',pts:30,kind:'text',say:'A computer cannot judge these texts. You compare them with the rubric and give yourself marks. In the report there is a second column for a teacher or a colleague.',items:[
   {k:'prob',t:'What the data show',pts:7,min:60,q:'Run your functions on the log of the clinic. When and why was diesel used in this week? Name at least four numbers from your own results, and say what the log cannot tell.',rub:['Names the periods on diesel with day and hours, uses at least four correct numbers, and names two things that remain unknown','Correct numbers, but no pattern, or nothing about the limits','General sentences without numbers']},
   {k:'des',t:'Design decisions',pts:7,min:70,q:'Rejected lines are reported and not repaired. Explain this decision with one example from the log. Then describe one other decision in your program that could have been made in another way.',rub:['A concrete example with the harm that a repair could do, and a second decision with a real alternative','Reasons are given, but without an example or without an alternative','Describes what the program does without giving reasons']},
   {k:'test',t:'Testing',pts:6,min:50,q:'Which unusual cases did you test beyond those that the page shows? Describe one mistake in your own work and how you found it.',rub:['At least three own cases with expected and real result, and an honest description of a mistake','Names some cases, but not what was expected','Says only that everything works']},
   {k:'rec',t:'Recommendation to the director',pts:6,min:70,q:'Write to the director, who is a doctor and not an engineer: what should she do first, what does it cost roughly, and how sure are you? One week is a small sample.',rub:['A clear first step with a reason from the data, an estimate of the cost with its assumptions, and an honest statement about the uncertainty','A sensible recommendation, but without costs or without the uncertainty','Technical terms, or no recommendation']},
   {k:'priv',t:'If more clinics join',pts:4,min:40,q:'Forty clinics want to use the program. What would have to change in the program and in the way of working, and what should be tested first?',rub:['Names at least two changes in the program and one in the way of working, and a test with priority','Names changes, but without an order or a reason','Says only that it will work']}]}],
 reflect:['Which function did you have to rewrite, and what did you learn from it?','Which of your functions could you use in another project without changing it?','What would you do differently if you began the project again?']}})();
if(typeof module!=='undefined')module.exports={PROJPOWER};
