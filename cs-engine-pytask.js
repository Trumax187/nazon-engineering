// NAZON CS Lab engine: marks Python programs. A program is run on tests that the student can read and on hidden ones, its code is examined, and a run can be recorded line by line. No UI.
// The work is done by a Python program (HARNESS). It gets a task as JSON and prints one line of JSON. The page runs it in the Pyodide worker, the tests run it in Python itself.
// set: {tasks, pass}. task: {q, sol, hints, edge, start?, tests, must?, no?, allow?, doc?}
//   tests  [{say?, hide?, set?, input?, files?, run?}]
//          set    {name: 'Python value'}: the program runs again with another value in this line at its beginning
//          input  lines for input().   files  {name: text}: files that lie in the folder of the program
//          exact  1: every space counts. Otherwise several spaces are the same as one
//          run    Python that is worked out after the program. Its last line gives the value that is compared. Without it, the printed text is compared
//   must   [[what, message]] something that the program has to use, for example 'for', 'def:power', 'call:round'.   no  [[what, message]] something that it may not use
//   allow  short names that are usual here, for example V and I.   doc  1: every function needs a docstring
const PYTASK=(()=>{const FULL=10,RUB=[['seen','Right in the tests you can read',5],['hid','Right in the hidden tests, with unusual cases',3],['qual','Clear program',2]];
const HARNESS=String.raw`
import sys, json, ast, builtins, os, tempfile, shutil, math, types

class Endless(BaseException):
    pass

class Out:
    def __init__(self, limit=20000):
        self.parts, self.size, self.limit = [], 0, limit
    def write(self, s):
        self.size += len(s)
        if self.size > self.limit:
            raise Endless('print')
        self.parts.append(s)
        return len(s)
    def flush(self):
        pass
    def text(self):
        return ''.join(self.parts)

def plain(e):
    n, m = type(e).__name__, str(e)
    if isinstance(e, Endless):
        return 'The program does not come to an end. Look at the condition of your loop: does something inside the loop change it?'
    if isinstance(e, IndentationError):
        return 'The spaces at the beginning of this line do not fit. Lines that belong together start in the same column, and a line after a colon goes four spaces to the right.'
    if isinstance(e, SyntaxError):
        if 'never closed' in m:
            return 'A bracket is opened and never closed: ' + m.split(' (<')[0] + '.'
        if 'unterminated' in m:
            return 'A text has no closing quote.'
        return 'Python cannot read this line: ' + m.split(' (')[0] + '. Look also at the end of the line before.'
    if n == 'UnboundLocalError':
        return 'Inside a function a name is read before it gets a value there: ' + m
    if n == 'NameError':
        return m + '. Check the spelling, and whether the line that creates it runs first. Text needs quotes.'
    if n == 'TypeError':
        if 'NoneType' in m:
            return 'Something is None here: ' + m + '. A function without return gives None.'
        if 'str' in m and 'int' in m or 'concatenate' in m:
            return 'Text and number are mixed: ' + m + '. Change one of them with int(), float() or str().'
        return 'This does not work with a value of this type: ' + m
    if n == 'ValueError':
        return 'The type is right, but not the value: ' + m
    if n == 'ZeroDivisionError':
        return 'You divide by zero.'
    if n == 'IndexError':
        return 'This position does not exist in the list or text. The first one is 0, the last one is len() - 1.'
    if n == 'KeyError':
        return 'The dictionary has no key ' + m + '.'
    if n == 'EOFError':
        return 'The program asks for more input() than there are lines.'
    if n == 'AttributeError':
        return 'This value has no such method or attribute: ' + m
    if n == 'FileNotFoundError':
        return 'There is no file with this name: ' + str(getattr(e, 'filename', ''))
    if n == 'RecursionError':
        return 'A function calls itself again and again without an end.'
    if n == 'AssertionError':
        return 'An assert was not true' + (': ' + m if m else '.')
    return n + ': ' + m

def line_of(e, name):
    if isinstance(e, SyntaxError):
        return e.lineno
    tb, ln = e.__traceback__, None
    while tb:
        if tb.tb_frame.f_code.co_filename == name:
            ln = tb.tb_lineno
        tb = tb.tb_next
    return ln

def info(e):
    n = type(e).__name__
    return {'t': 'Endless loop' if n == 'Endless' else n, 'm': str(e), 'plain': plain(e), 'line': line_of(e, '<program>')}

def swap(tree, values):
    left = dict(values)
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name) and node.targets[0].id in left:
            node.value = ast.parse(left.pop(node.targets[0].id), mode='eval').body
    ast.fix_missing_locations(tree)
    return list(left)

def execute(code, t, budget=400000, trace=None):
    out, r, ns = Out(), {}, {'__name__': '__main__', '__builtins__': builtins}
    old = (sys.stdout, builtins.input, os.getcwd(), sys.gettrace())
    lines, count, home = list(t.get('input') or []), [0], tempfile.mkdtemp()
    def ask(prompt=''):
        show_it = (trace is not None or t.get('echo')) and str(prompt)
        if show_it:
            out.write(str(prompt))
        if not lines:
            raise EOFError('no more input')
        v = lines.pop(0)
        if show_it:
            out.write(v + '\n')
        return v
    def watch(frame, event, arg):
        if frame.f_code.co_filename not in ('<program>', '<test>'):
            return None
        if event == 'line':
            count[0] += 1
            if count[0] > budget:
                raise Endless('steps')
        if trace is not None and frame.f_code.co_filename == '<program>':
            trace(frame, event, arg, out)
        return watch
    try:
        os.chdir(home)
        for name, text in (t.get('files') or {}).items():
            with open(name, 'w', encoding='utf-8', newline='') as f:
                f.write(text)
        sys.stdout, builtins.input = out, ask
        tree = ast.parse(code, '<program>')
        lost = swap(tree, t.get('set') or {})
        if lost:
            r['lost'] = lost
        else:
            prog = compile(tree, '<program>', 'exec')
            sys.settrace(watch)
            exec(prog, ns)
            if t.get('run'):
                sys.settrace(None)
                extra = Out()
                test = ast.parse(t['run'], '<test>')
                last = test.body.pop() if isinstance(test.body[-1], ast.Expr) else None
                sys.stdout = extra
                sys.settrace(watch)
                exec(compile(test, '<test>', 'exec'), ns)
                if last is not None:
                    r['val'] = eval(compile(ast.Expression(last.value), '<test>', 'eval'), ns)
                sys.settrace(None)
                r['said'] = extra.text()
    except BaseException as e:
        sys.settrace(None)
        if isinstance(e, (KeyboardInterrupt,)):
            raise
        r['err'] = info(e)
    finally:
        sys.settrace(old[3])
        sys.stdout, builtins.input = old[0], old[1]
        os.chdir(old[2])
        shutil.rmtree(home, ignore_errors=True)
    r['out'] = out.text()
    r['steps'] = count[0]
    return r

def show(v, n=160):
    try:
        s = repr(v)
    except Exception:
        s = '<' + type(v).__name__ + '>'
    return s if len(s) <= n else s[:n - 1] + '…'

NUM = (int, float)
def same(a, b):
    if isinstance(b, bool) or isinstance(a, bool):
        return type(a) is type(b) and a == b
    if isinstance(a, NUM) and isinstance(b, NUM):
        if isinstance(a, float) and math.isnan(a):
            return isinstance(b, float) and math.isnan(b)
        return a == b or abs(a - b) <= 1e-6 * max(1, abs(a), abs(b))
    if type(a) is not type(b):
        return False
    if isinstance(b, (list, tuple)):
        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    if isinstance(b, dict):
        return set(a) == set(b) and all(same(a[k], b[k]) for k in b)
    return a == b

KIND = {'int': 'a whole number', 'float': 'a decimal number', 'str': 'a text', 'bool': 'True or False', 'list': 'a list', 'tuple': 'a tuple', 'dict': 'a dictionary', 'set': 'a set', 'NoneType': 'None'}
def tidy(s):
    return [' '.join(x.split()) for x in s.rstrip().split('\n')] if s.strip() else []

def verdict(g, w, t):
    if g.get('lost'):
        return 'Keep the line' + ('s' if len(g['lost']) > 1 else '') + ' with ' + ' and '.join(g['lost']) + ' at the beginning. The page puts other values there.'
    if 'err' in w:
        if 'err' in g:
            return '' if g['err']['t'] == w['err']['t'] else 'It should raise ' + w['err']['t'] + '. Yours raises ' + g['err']['t'] + '.'
        return 'It should raise ' + w['err']['t'] + ', but nothing happens.'
    if 'err' in g:
        l = g['err']['line']
        return ('Error in line ' + str(l) + ': ' if l else '') + g['err']['plain']
    if t.get('run'):
        a, b = g.get('val'), w.get('val')
        if same(a, b):
            return ''
        if a is None and b is not None:
            return 'It should give ' + show(b) + '. Yours gives None.' + (' It prints the answer. Send it back with return instead.' if g.get('said', '').strip() else ' Is there a return?')
        x = '' if type(a) is type(b) or isinstance(a, NUM) and isinstance(b, NUM) and not isinstance(a, bool) and not isinstance(b, bool) else ' That is ' + KIND.get(type(a).__name__, type(a).__name__) + ' and not ' + KIND.get(type(b).__name__, type(b).__name__) + '.'
        return 'It should give ' + show(b) + '. Yours gives ' + show(a) + '.' + x
    if t.get('exact'):
        a, b = ([x.rstrip() for x in o['out'].rstrip().split('\n')] if o['out'].strip() else [] for o in (g, w))
        for i, y in enumerate(b):
            if i < len(a) and a[i] != y:
                return 'Line ' + str(i + 1) + ' should be ' + repr(y) + ' (' + str(len(y)) + ' characters). Yours is ' + repr(a[i]) + ' (' + str(len(a[i])) + ').'
    else:
        a, b = tidy(g['out']), tidy(w['out'])
    if a == b:
        return ''
    if not a:
        return 'Your program prints nothing.'
    for i, y in enumerate(b):
        if i >= len(a):
            return 'Line ' + str(i + 1) + ' is missing: ' + y
        if a[i] != y:
            return 'Line ' + str(i + 1) + ' should be: ' + (y or '(empty)') + '  Yours: ' + (a[i] or '(empty)')
    return 'Your program prints ' + str(len(a) - len(b)) + ' line' + ('s' if len(a) - len(b) > 1 else '') + ' too many.'

def features(tree):
    f = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.For): f.add('for')
        if isinstance(n, ast.While): f.add('while')
        if isinstance(n, ast.If):
            f.add('if')
            if n.orelse: f.add('else')
            if len(n.orelse) == 1 and isinstance(n.orelse[0], ast.If): f.add('elif')
        if isinstance(n, ast.Try): f.add('try')
        if isinstance(n, ast.With): f.add('with')
        if isinstance(n, ast.Raise): f.add('raise')
        if isinstance(n, ast.Assert): f.add('assert')
        if isinstance(n, ast.Return): f.add('return')
        if isinstance(n, ast.JoinedStr): f.add('fstr')
        if isinstance(n, (ast.ListComp, ast.GeneratorExp, ast.DictComp, ast.SetComp)): f.add('comp')
        if isinstance(n, (ast.Dict, ast.DictComp)): f.add('dict')
        if isinstance(n, ast.FunctionDef): f.update(('def', 'def:' + n.name))
        if isinstance(n, ast.ClassDef):
            f.update(('class', 'class:' + n.name))
            f.update('base:' + b.id for b in n.bases if isinstance(b, ast.Name))
        if isinstance(n, ast.Call):
            if isinstance(n.func, ast.Name): f.add('call:' + n.func.id)
            if isinstance(n.func, ast.Attribute): f.add('call:' + n.func.attr)
        if isinstance(n, ast.BinOp): f.add('op:' + type(n.op).__name__)
        if isinstance(n, ast.AugAssign): f.add('op:' + type(n.op).__name__)
        if isinstance(n, ast.Constant): f.add('const:' + str(n.value))
        if isinstance(n, (ast.Import, ast.ImportFrom)): f.update('import:' + a.name for a in n.names)
        if isinstance(n, ast.Subscript): f.add('[]')
        if isinstance(n, ast.Slice): f.add('slice')
    return f

COMMON = {'sum', 'max', 'min', 'list', 'dict', 'set', 'str', 'int', 'float', 'len', 'input', 'print', 'range', 'round', 'sorted', 'type', 'abs', 'all', 'any', 'map', 'filter', 'open', 'tuple', 'bool', 'zip', 'enumerate'}
def quality(code, tree, t):
    say, allow = [], set(t.get('allow') or []) | {'_', 'i', 'j', 'k', 'n', 'x', 'y', 'e', 'f'}
    add = lambda m: say.append(m) if m not in say else None
    given = set((t.get('start') or '').split('\n'))
    if any(len(x) > 90 and x not in given for x in code.split('\n')):
        add('One line is longer than 90 characters. Break it inside a bracket, or work in two steps.')
    funcs = [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]
    loops = {m.id for n in ast.walk(tree) if isinstance(n, (ast.For, ast.comprehension)) for m in ast.walk(n.target) if isinstance(m, ast.Name)}
    names = [n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)] + [a.arg for g in funcs for a in g.args.args]
    short = sorted({x for x in names if len(x) == 1 and x not in allow and x not in loops})
    if short:
        add('The name ' + short[0] + ' says little. Choose one that tells what it holds, and its unit.')
    hidden = sorted({x for x in names if x in COMMON})
    if hidden:
        add('You use ' + hidden[0] + ' as a name. After that, the function ' + hidden[0] + '() is gone.')
    for n in ast.walk(tree):
        if isinstance(n, ast.ExceptHandler):
            if n.type is None or isinstance(n.type, ast.Name) and n.type.id in ('Exception', 'BaseException'):
                add('except catches every error here, also your own mistakes. Name the error that you expect.')
        if isinstance(n, ast.Compare) and any(isinstance(c, ast.Constant) and c.value in (True, False) and isinstance(c.value, bool) for c in n.comparators) and isinstance(n.ops[0], (ast.Eq, ast.NotEq)):
            add('A comparison with True or False is not needed: if ready: instead of if ready == True:')
        if isinstance(n, ast.Compare) and any(isinstance(c, ast.Constant) and c.value is None for c in n.comparators) and isinstance(n.ops[0], (ast.Eq, ast.NotEq)):
            add('Compare with None by writing is None.')
        if isinstance(n, ast.Global):
            add('Give the function the value as a parameter, and send the new one back with return, instead of global.')
        if isinstance(n, ast.For) and isinstance(n.target, ast.Name) and isinstance(n.iter, ast.Call) and isinstance(n.iter.func, ast.Name) and n.iter.func.id == 'range' and len(n.iter.args) == 1:
            a = n.iter.args[0]
            if isinstance(a, ast.Call) and isinstance(a.func, ast.Name) and a.func.id == 'len' and a.args and isinstance(a.args[0], ast.Name):
                seq, i, use, idx = a.args[0].id, n.target.id, 0, 0
                for m in ast.walk(n):
                    if isinstance(m, ast.Name) and m.id == i and isinstance(m.ctx, ast.Load): use += 1
                    if isinstance(m, ast.Subscript) and isinstance(m.ctx, ast.Load) and isinstance(m.value, ast.Name) and m.value.id == seq and isinstance(m.slice, ast.Name) and m.slice.id == i: idx += 1
                if use and use == idx:
                    add('You need the items and not their numbers: for item in ' + seq + ':')
    for g in funcs:
        if (g.end_lineno or 0) - g.lineno > 34:
            add('The function ' + g.name + ' is long. Divide it into parts with a name each.')
        if t.get('doc') and not g.name.startswith('__') and not ast.get_docstring(g):
            add('The function ' + g.name + ' has no docstring. Say in one line what it gives back.')
        stored = {n.id for n in ast.walk(g) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
        loaded = {n.id for n in ast.walk(g) if isinstance(n, ast.Name) and isinstance(n.ctx, (ast.Load, ast.Del))}
        dead = sorted(x for x in stored - loaded if x != '_' and x not in loops)
        if dead:
            add('In ' + g.name + ' the name ' + dead[0] + ' gets a value that is never used.')
    return say

def mark(d):
    code, t = d['code'], d['task']
    try:
        tree = ast.parse(code, '<program>')
    except SyntaxError as e:
        return {'err': info(e)}
    has = features(tree)
    for what, msg in t.get('must') or []:
        if not any(w in has for w in what.split('|')):
            return {'miss': msg}
    for what, msg in t.get('no') or []:
        if what in has:
            return {'miss': msg}
    res = []
    for x in t['tests']:
        w = execute(t['sol'], x)
        g = execute(code, x)
        m = verdict(g, w, x)
        res.append({'ok': m == '', 'say': m, 'hide': bool(x.get('hide'))})
    return {'tests': res, 'qual': quality(code, tree, t)}

def record(d):
    code, steps, stack = d['code'], [], []
    limit = d.get('limit', 300)
    tags, keep = {}, []
    def val(v, objs, depth=0):
        if isinstance(v, (list, dict, set)) or type(v).__module__ == '__main__' and not isinstance(v, type):
            if id(v) not in tags:
                if len(tags) >= 26:
                    return show(v, 40)
                tags[id(v)] = chr(65 + len(tags))
                keep.append(v)
            tag = tags[id(v)]
            if tag not in objs:
                objs[tag] = None
                small = lambda y: val(y, objs, depth + 1)
                if isinstance(v, dict):
                    objs[tag] = ['dict', [[show(k, 24), small(y)] for k, y in list(v.items())[:14]]]
                elif isinstance(v, (list, set)):
                    objs[tag] = [type(v).__name__, [[str(i) if isinstance(v, list) else '', small(y)] for i, y in enumerate(list(v)[:14])]]
                else:
                    objs[tag] = [type(v).__name__, [[k, small(y)] for k, y in vars(v).items()]]
            return '@' + tag
        return show(v, 60)
    def snap(frame, out, line, ev, extra=None):
        fr, objs, f = [], {}, frame
        while f and f.f_code.co_filename == '<program>':
            top = f.f_code.co_name == '<module>'
            if f.f_code.co_name not in ('<listcomp>', '<genexpr>', '<lambda>', '<dictcomp>'):
                loc = [[k, val(v, objs)] for k, v in f.f_locals.items() if not k.startswith('__') and not k.startswith('.') and not isinstance(v, (types.FunctionType, types.ModuleType, type, types.BuiltinFunctionType)) and type(v).__module__ != 'typing']
                fr.append(['' if top else f.f_code.co_name, loc])
            f = f.f_back
        s = {'l': line, 'f': fr[::-1], 'p': out.size}
        if objs: s['o'] = objs
        if ev: s['e'] = ev
        if extra is not None: s['r'] = extra
        steps.append(s)
        if len(steps) > limit:
            raise Endless('steps')
    cls = lambda frame: frame.f_code.co_name != '<module>' and not frame.f_code.co_flags & 1   # the body of a class
    def trace(frame, event, arg, out):
        if cls(frame) or frame.f_code.co_name in ('<listcomp>', '<genexpr>', '<lambda>', '<dictcomp>'):
            return
        if event == 'line':
            snap(frame, out, frame.f_lineno, '')
        elif event == 'return' and frame.f_code.co_name != '<module>':
            snap(frame, out, frame.f_lineno, 'return', show(arg, 60))
    end = {}
    def tr(frame, event, arg, out):
        trace(frame, event, arg, out)
        if frame.f_code.co_name == '<module>' and event == 'return' and 'x' not in end:
            end['x'] = 1
            snap(frame, out, 0, 'end')
    r = execute(code, d, 200000, tr)
    return {'code': code, 'steps': steps[:limit], 'out': r['out'], 'err': r.get('err'), 'cut': len(steps) > limit}

def serve(text):
    d = json.loads(text)
    k = d['mode']
    if k == 'mark':
        r = mark(d)
    elif k == 'trace':
        r = record(d)
    else:
        r = execute(d['code'], dict(d, echo=1))
        if 'val' in r:
            r['shown'] = show(r.pop('val'), 900)
    return json.dumps(r, ensure_ascii=True)
`;
  const pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`,LATER='Checked when the tests above are passed.';
  // result: {score, pts, say, full, plain, err}. call sends a task to the harness and gives its answer
  async function mark(call,set,t,code){if(!code.replace(/#[^\n]*/g,'').trim())return{plain:'Write your program first.',blank:true};
    const r=await call({mode:'mark',code,task:{sol:(t.lead||'')+t.sol,tests:t.tests,must:t.must,no:t.no,allow:t.allow,doc:t.doc,start:t.start}}),pts={seen:0,hid:0,qual:0},say={};
    if(r.err)return{err:r.err,plain:(r.err.line?`Line ${r.err.line}: `:'')+r.err.plain};
    if(r.miss)return{score:0,pts,say:{seen:r.miss,hid:LATER,qual:LATER},full:false};
    const S=r.tests.filter(x=>!x.hide),H=r.tests.filter(x=>x.hide),good=L=>L.filter(x=>x.ok).length,s=good(S),h=good(H),all=s===S.length;
    pts.seen=Math.floor(5*s/S.length);say.seen=S.length===1&&all?'Exactly right.':`${s} of ${pl(S.length,'test')} passed.`+(all?'':` ${S.length>1?`Test ${S.findIndex(x=>!x.ok)+1}: `:''}${S.find(x=>!x.ok).say}`);
    pts.hid=!all?0:H.length?Math.floor(3*h/H.length):3;say.hid=!all?LATER:!H.length?'This task has no hidden test.':h===H.length?`${pl(H.length,'hidden test')} passed.`:`${h} of ${pl(H.length,'hidden test')} passed. ${t.edge}`;
    pts.qual=all?Math.max(0,2-r.qual.length):0;say.qual=!all?LATER:r.qual.length?r.qual.join(' '):'Nothing to improve.';
    return{score:pts.seen+pts.hid+pts.qual,pts,say,full:pts.seen===5&&pts.hid===3,tests:S.map(x=>[x.ok,x.say])}}
  const allowed=(t,s)=>Math.min(t.hints.length,1+(s&&s.tries||0)),total=(set,S)=>set.tasks.reduce((n,_,i)=>n+((S&&S[i]&&S[i].best)||0),0),max=set=>set.tasks.length*FULL,need=set=>Math.ceil(max(set)*(set.pass||70)/100),passed=(set,S)=>total(set,S)>=need(set);
  return{HARNESS,mark,allowed,total,max,need,passed,RUB,FULL}})();
if(typeof module!=='undefined')module.exports={PYTASK};
