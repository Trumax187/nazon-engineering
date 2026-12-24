// Programs that are nearly right, and right ones that look different, for cs-test-python.js: [lesson, task, program, most marks, least marks]. Each nearly right one makes a mistake that the marking must notice.
const R=String.raw,PYNEAR=[
['py1',1,'print("NAZON Building Supplies")\nprint("=======================")\nprint("Solving everyday problems")',0],
['py1',2,'print("Cement: 600 kg")\nprint("Sand: 2000 kg")\nprint("Nails: 200 kg")\nprint("Total: 2800 kg")',0],
['py1',4,'print("2026-12-24")\nprint("07:30")\nprint("Lusaka > Kabwe > Kapiri Mposhi")',0],
['py2',1,'price_k = 185\nbags = 3\npaid_k = 600\nprint("To pay: K 555")\nprint("Change: K 45")',7],
['py2',1,'print("To pay: K 555")\nprint("Change: K 45")',7],
['py2',2,'morning = "Mary"\nevening = "John"\nmorning = "John"\nevening = "Mary"\nprint("Morning:", morning)\nprint("Evening:", evening)',7],
['py2',2,'morning = "Mary"\nevening = "John"\nmorning, evening = evening, morning\nprint("Morning:", morning)\nprint("Evening:", evening)',10,10],
['py2',3,'PRICE_K = 3\nname = input()\nunits = input()\nprint(name + ":", units, "units, K", units * PRICE_K)',2],
['py2',4,'PRICE_PER_KWH = 2.5\nFEE_K = 10\na = float(input())\nb = float(input())\nprint("Used:", b - a, "kWh")\nprint("Bill: K", (b - a) * 2.5 + 10)',8,7],
['py3',1,'amount = 385\nprint("K100:", amount // 100)\nprint("K50:", amount % 100 // 50)\nprint("K20:", amount % 50 // 20)\nprint("K10:", amount % 20 // 10)\nprint("Left:", amount % 10)',7],
['py3',2,'RHO_CU = 0.0225\nsupply_v = 230\nlength_m = 80\ncurrent_a = 9.5\narea_mm2 = 4\ndrop_v = round(2 * RHO_CU * length_m * current_a / area_mm2, 2)\nprint("Drop:", drop_v, "V")\nprint("Share:", round(100 * drop_v / 230, 1), "%")',9],
['py3',3,'import math\nneed_kwh = 9.6\nPANEL_W = 550\nSUN_H = 5\nEFFICIENCY = 0.75\nPRICE_K = 2300\npanels = round(need_kwh / (PANEL_W * SUN_H * EFFICIENCY / 1000))\nprint("Panels:", panels)\nprint("Cost: K", panels * PRICE_K)',6],
['py3',4,'start = int(input())\nend = int(input())\nminutes = end - start\nprint(minutes // 60, "h", minutes % 60, "min")',4],
['py4',1,'token = "48201957336210450874"\nprint(token[0:4] + "-" + token[4:8] + "-" + token[8:12] + "-" + token[12:16] + "-" + token[16:20])',4],
['py4',3,'article = "Roof sheet 3 m"\npieces = 12\nprice_k = 412.5\nprint(f"{article:<20}{pieces * price_k:>12,.2f}")',8],
['py4',4,'message = "TID C04417. You have received K 250.00 from MARY PHIRI 0977 123 456. Balance K 1,310.50."\nparts = message.split("K ")\nprint(f"Received: K {float(parts[1].split()[0]):.2f}")\nprint(f"Balance: K {float(parts[2].strip(\'.\').replace(\',\', \'\')):.2f}")',4],
['py4',5,'typed = input()\nprint("+260" + typed.replace(" ", "").replace("-", "")[1:])',4],
['py5',1,'current_a = 24.9\nbreaker_a = 20\nif current_a >= breaker_a:\n    print("Trips: overload")\nelif current_a >= 0.8 * breaker_a:\n    print("Close to the limit")\nelse:\n    print("OK")',8],
['py5',2,'kwh = float(input())\nif kwh < 0:\n    print("Please check the reading")\nelif kwh <= 100:\n    print(f"Bill: K {kwh * 1.5:.2f}")\nelif kwh <= 300:\n    print(f"Bill: K {kwh * 2.5:.2f}")\nelse:\n    print(f"Bill: K {kwh * 4:.2f}")',5],
['py5',4,'old_kwh = 1200\nnew_kwh = 1284\nused = new_kwh - old_kwh\nif used < 0:\n    print("Reading goes backwards")\nelif used > 1000:\n    print("Very high, please check")\nelse:\n    print("Used:", used, "kWh")',8],
['py5',5,'months = 9\nopen_loan = False\nsavings_k = 300\nloan_k = 1000\nguarantor = True\nif months < 6:\n    print("Refused: member for less than 6 months")\nelif open_loan:\n    print("Refused: loan still open")\nelif savings_k < loan_k / 4 or not guarantor:\n    print("Refused: not enough security")\nelse:\n    print("Approved")',8],
['py6',1,'first_m = 20\nlast_m = 60\nstep_m = 20\ncurrent_a = 16\narea_mm2 = 4\nfor metres in range(first_m, last_m, step_m):\n    print(f"{metres} m: {2 * 0.0225 * metres * current_a / area_mm2:.2f} V")',2],
['py6',3,'night_c = [9, 7, 4, 6, 4, 11]\nlowest = 100\nday = 0\nfor i, c in enumerate(night_c, start=1):\n    if c < lowest:\n        lowest = c\n        day = i\nprint("Lowest:", lowest, "on day", day)',9],
['py6',3,'night_c = [9, 7, 4, 6, 4, 11]\nlowest = night_c[0]\nday = 1\nfor i, c in enumerate(night_c, start=1):\n    if c <= lowest:\n        lowest = c\n        day = i\nprint("Lowest:", lowest, "on day", day)',4],
['py6',4,'rain_mm = [0, 12, 0, 0, 0, 4, 0, 0]\nnow = 0\nlongest = 0\nfor mm in rain_mm:\n    if mm == 0:\n        now = now + 1\n    else:\n        if now > longest:\n            longest = now\n        now = 0\nprint("Longest dry period:", longest, "days")',8],
['py7',1,'tank_l = 900\nuse_l = 150\nfill_l = 50\ndays = 0\nwhile tank_l >= use_l:\n    tank_l = tank_l - use_l + fill_l\n    days = days + 1\nprint("Days:", days)',5],
['py7',3,'count = 0\ntotal = 0\nlargest = 0\nline = input()\nwhile line != "":\n    count += 1\n    total += float(line)\n    largest = max(largest, float(line))\n    line = input()\nif count == 0:\n    print("No sales")\nelse:\n    print("Sales:", count)\n    print(f"Total: K {total:.2f}")\n    print(f"Largest: K {largest:.2f}")',9],
['py7',4,'width_cm = 84\nheight_cm = 36\nwhile height_cm != 0:\n    width_cm, height_cm = height_cm, width_cm % height_cm\nprint("Tile:", width_cm, "cm")\nprint("Tiles:", 21)',4],
['py7',5,'debt_k = 5000\nrate_percent = 3\npayment_k = 400\nmonths = 0\nif payment_k <= debt_k * rate_percent / 100:\n    print("This loan can never be paid back")\nelse:\n    while debt_k > 0:\n        debt_k = debt_k * (1 + rate_percent / 100) - payment_k\n        months = months + 1\n    print("Months:", months)\n    print(f"Paid: K {months * payment_k:.2f}")',4],
['py8',2,'rain_mm = [0, 12, 31, 4, 0, 9]\nwidth = 3\nif len(rain_mm) < width:\n    print("Too few values")\nelse:\n    print([round(sum(rain_mm[i:i + width]) / width, 1) for i in range(len(rain_mm) - width)])',3],
['py8',3,'fields = [("North", 120), ("River", 143), ("Hill", 95), ("Dam", 143)]\nranking = sorted(fields, key=lambda f: f[1], reverse=True)\nfor place, (name, bags) in enumerate(ranking[:3], start=1):\n    print(f"{place}. {name}: {bags}")',4],
['py8',5,'kwh = [41, 38, 44, 40, 412, 39, 43]\nkwh.sort()\nmedian = kwh[len(kwh) // 2]\nprint("Median:", median)\nprint("Kept:", [v for v in kwh if abs(v - median) <= median / 2])\nprint("Outliers:", [v for v in kwh if abs(v - median) > median / 2])',2],
['py9',1,'stock = {"MCB": 12, "RCD": 3, "Clip": 200}\nprice_k = {"MCB": 95, "RCD": 480, "Pump": 9500}\nprint("Value: K", sum(n * price_k.get(a, 0) for a, n in stock.items()))\nmissing = [a for a in stock if not price_k.get(a)]\nprint("No price:", ", ".join(sorted(missing)) or "none")',9],
['py9',4,'stock = {"MCB": 12, "RCD": 3, "Lamp": 40}\nminimum = {"RCD": 10, "MCB": 10, "Cable": 5}\nfor article in sorted(stock):\n    if stock[article] < minimum.get(article, 0):\n        print(f"{article}: order {minimum[article] - stock[article]}")',2],
['py9',5,'registered = ["Mary", "John", "Ruth", "Peter"]\npayments = ["Mary", "Ruth", "Esther", "Mary"]\ntwice = [name for name in payments if payments.count(name) > 1]\nprint("Not paid:", ", ".join(sorted(set(registered) - set(payments))) or "none")\nprint("Paid twice:", ", ".join(sorted(twice)) or "none")\nprint("Not registered:", ", ".join(sorted(set(payments) - set(registered))) or "none")',4],
['py10',1,'def gross_pay(hours, rate_k):\n    """Print the pay."""\n    extra = max(0, hours - 45)\n    print((hours - extra) * rate_k + extra * rate_k * 1.5)',0],
['py10',1,'def gross_pay(hours, rate_k):\n    """Return the pay."""\n    if hours > 45:\n        return hours * rate_k * 1.5\n    return hours * rate_k',4],
['py10',2,'def tax(income_k):\n    """Return the tax."""\n    if income_k <= 4000:\n        return 0\n    if income_k <= 7000:\n        return (income_k - 4000) * 0.2\n    return (income_k - 4000) * 0.3',4],
['py10',4,'def check(discount):\n    """Test."""\n    assert discount(2000) == 100\n    assert discount(1000) == 50\n    assert discount(6000) == 600',8],
['py10',4,'def check(discount):\n    """Stop always."""\n    assert False',4],
['py10',5,'def with_bonus(wages, bonus_k):\n    """Return a new list."""\n    return [w + bonus_k for w in wages]\n\ndef note(entry, book=None):\n    """Add an entry."""\n    book = book or []\n    book.append(entry)\n    return book',9],
['py11',1,'def to_kwh(text):\n    """Return the number."""\n    return abs(float(text.replace(",", "")))',4],
['py11',2,'def read_numbers(name):\n    """Return sum, count and bad lines."""\n    total, count, bad = 0, 0, []\n    with open(name) as file:\n        for number, line in enumerate(file, start=1):\n            try:\n                total += float(line)\n                count += 1\n            except ValueError:\n                bad.append(number)\n    return total, count, bad',4],
['py11',3,'def totals(name):\n    """Return totals and rejected lines."""\n    result, bad = {}, []\n    with open(name) as file:\n        next(file)\n        for number, line in enumerate(file, start=2):\n            site, day, kwh = line.split(",")[:3]\n            try:\n                result[site] = result.get(site, 0) + float(kwh)\n            except ValueError:\n                bad.append(number)\n    return result, bad',4],
['py11',4,'def set_price(prices, article, price_k):\n    """Change the price."""\n    old = prices[article]\n    prices[article] = price_k\n    if price_k <= 0:\n        raise ValueError("price")',9],
['py11',5,R`import csv

def write_orders(stock_name, order_name, minimum):
    """Write the orders."""
    count = 0
    with open(order_name, "w") as out:
        out.write("article,order\n")
        try:
            with open(stock_name) as file:
                for row in csv.DictReader(file):
                    if int(row["pieces"]) < minimum:
                        out.write(f"{row['article']},{minimum - int(row['pieces'])}\n")
                        count += 1
        except FileNotFoundError:
            return None
    return count`,4],
['py12',1,'class Meter:\n    """A meter."""\n    def __init__(self, number, units=0):\n        self.number = number\n        self.units = units\n    def buy(self, kwh):\n        """Add."""\n        self.units += kwh\n    def use(self, kwh):\n        """Use."""\n        self.units -= kwh\n    def is_low(self):\n        """Low?"""\n        return self.units < 10',4],
['py12',3,'def transfer(source, target, amount_k):\n    """Move."""\n    target.deposit(amount_k)\n    source.withdraw(amount_k)',0]];
module.exports={PYNEAR};
