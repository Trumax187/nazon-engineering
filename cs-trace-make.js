// NAZON CS Lab: records the programs of the step-by-step figures of the Python course in real Python, and writes cs-trace-data.js. Run after changing a program: node cs-trace-make.js
const{spawnSync}=require('child_process'),fs=require('fs'),path=require('path'),{PYTASK}=require('./cs-engine-pytask.js');
const PROG={
order:['Three lines, one after the other','print("Delivery note")\nprint("Cement", 12 * 50, "kg")\nprint("Total bags:", 12)\n# The driver signs here\nprint("Checked by:")'],
swap:['Exchanging two values','day_shift = "Mary"\nnight_shift = "John"\n\nspare = day_shift\nday_shift = night_shift\nnight_shift = spare\n\nprint("Day:", day_shift)\nprint("Night:", night_shift)'],
total:['A loop that adds up','bags = [12, 7, 20, 9]\n\ntotal = 0\nlargest = bags[0]\nfor count in bags:\n    total = total + count\n    if count > largest:\n        largest = count\n\nprint("Total:", total)\nprint("Largest:", largest)'],
euclid:['Euclid\'s algorithm','a = 84\nb = 36\n\nwhile b != 0:\n    rest = a % b\n    a = b\n    b = rest\n\nprint("Greatest common divisor:", a)'],
alias:['Two names, one list','monday = [120, 95]\ntuesday = monday\ntuesday.append(140)\nprint("Monday:", monday)\n\nwednesday = monday.copy()\nwednesday.append(60)\nprint("Monday:", monday)\nprint("Wednesday:", wednesday)'],
count:['Counting with a dictionary','calls = ["power", "water", "power", "road", "power"]\n\nhow_many = {}\nfor kind in calls:\n    how_many[kind] = how_many.get(kind, 0) + 1\n\nprint(how_many)'],
frames:['What happens in a call','def overtime(hours, rate):\n    extra = max(0, hours - 45)\n    return extra * rate * 1.5\n\ndef pay(hours, rate):\n    normal = min(hours, 45) * rate\n    return normal + overtime(hours, rate)\n\nhours = 50\nresult = pay(hours, 20)\nprint(result)'],
objects:['Two objects of one class','class Meter:\n    def __init__(self, number, units):\n        self.number = number\n        self.units = units\n\n    def use(self, kwh):\n        self.units = self.units - kwh\n\nhouse = Meter("M-101", 50)\nshop = Meter("M-102", 200)\nhouse.use(8)\nprint(house.units)\nprint(shop.units)']};
const run=(code)=>{const r=spawnSync('python3',['-I','-c',PYTASK.HARNESS+'\nprint(serve(sys.stdin.read()))'],{input:JSON.stringify({mode:'trace',code,limit:200}),encoding:'utf8',maxBuffer:1e8});if(r.status)throw new Error(r.stderr);return JSON.parse(r.stdout)};
const make=()=>'// NAZON CS Lab: recorded runs for the step-by-step figures of the Python course. Written by cs-trace-make.js from real Python. Do not edit by hand.\nconst TRDATA={\n'+Object.entries(PROG).map(([k,[t,c]])=>`${k}:${JSON.stringify({t,...run(c)})}`).join(',\n')+'};\nif(typeof module!==\'undefined\')module.exports={TRDATA};\n';
module.exports={make,PROG,run};
if(require.main===module){const s=make();fs.writeFileSync(path.join(__dirname,'cs-trace-data.js'),s);console.log('cs-trace-data.js',(s.length/1024).toFixed(1),'KB')}
