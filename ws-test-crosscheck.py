"""Works out every circuit again from the raw plan, without using any of the app's code."""
import json,sys,math
A={1.5:14.5,2.5:20,4:26,6:34,10:46,16:61,25:80};B={1.5:17.5,2.5:24,4:32,6:41,10:57,16:76,25:101};SWA={1.5:21,2.5:28,4:38,6:49,10:67,16:89,25:118}
MV={1.5:29,2.5:18,4:11,6:7.3,10:4.4,16:2.8,25:1.8};R={1.5:12.1,2.5:7.41,4:4.61,6:3.08,10:1.83,16:1.15,25:.727}
CA={30:1,35:.94,40:.87,45:.79,50:.71};CG={1:1,2:.8,3:.7,4:.65,6:.57,9:.5}
WATT=dict(light=60,socket=200,geyser=3000,ac=1300,stove=6000,bore=1100);FALL=dict(light=.3,socket=2.4,geyser=.5,ac=.5,stove=2.3,bore=.5);DIV=dict(L=.66,S=.4,G=1,A=.75,K=.5,P=1)
FEED1={16:76,25:101,35:125,50:151};FEED3={16:68,25:89,35:110,50:134};FMV={16:2.8,25:1.8,35:1.3,50:1}
def order(start,pts):
    left=list(pts);at=start;seq=[]
    while left:
        best=min(range(len(left)),key=lambda i:(abs(left[i]['x']-at['x'])+abs(left[i]['y']-at['y']),i));at=left.pop(best);seq.append(at)
    return seq
def dist(a,b): return abs(a['x']-b['x'])+abs(a['y']-b['y'])
def volts(db,it,tree,loop,amps,mv):
    """Walk every way from the board to each last point. tree: pairs (point before or 0, point). Gives the highest voltage drop and the longest way."""
    kids={}
    for a,p in tree: kids.setdefault(a,[]).append(p)
    def under(p): return WATT[it[p]['t']]+sum(under(q) for q in kids.get(p,[]))
    total=sum(under(p) for p in kids[0]);ends=[]
    stack=[(p,db,1.1,0) for p in kids[0]]            # point, the one before it, metres so far (with the way up from the board), metres weighted with their share of the current
    while stack:
        p,b,m,e=stack.pop();q=it[p];f=FALL[q['t']];up=1.1 if b is db else 0;h=dist(q,b);m+=h;e+=(h+up)*under(p)/total;nx=kids.get(p,[])
        ends.append((m+f,e+f*WATT[q['t']]/total if not nx else 0))
        for z in nx: stack.append((z,q,m+(2*f if loop else 0),e+(f*(under(p)+under(z))/total if loop else 0)))
    return mv*amps*(max(e for _,e in ends)*1.05+1)/1000,max(m for m,_ in ends)*1.05+1
def way(db,it,r,k):
    """The pipes must reach every point once, each from a point that has been reached, and a line of sockets is not longer than going to the nearest one each time."""
    seen={0};out={}
    for a,p in r['tree']:
        close(f"{k} {r['id']} starts where one has arrived",a in seen and p not in seen,True);seen.add(p);out[a]=out.get(a,0)+1
    close(f"{k} {r['id']} points reached",sorted(seen-{0})==sorted(r['ids']),True)
    for a,z in out.items():
        if a: close(f"{k} {r['id']} pipes that leave a point",z<=(2 if r['c']=='L' and it[a]['t']=='light' else 1),True)
    L=sum(dist(it[p],it[a] if a else db) for a,p in r['tree']);at=db;C=0
    for q in order(db,[it[i] for i in r['ids']]): C+=dist(q,at);at=q
    close(f"{k} {r['id']} not longer than before",L<=C+1e-6,True)
bad=n=0
PUMPQ=math.sqrt((7.5*230)**2-1100**2)  # reactive power of the pump: 7.5 A on its plate, 1.1 kW
def close(what,a,b,t=1e-6):
    global bad
    if abs(a-b)>t*max(1,abs(b)):
        bad+=1
        if bad<8: print('MISMATCH',what,a,b)
for k,D in enumerate(json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/ws-cases.json'))):
    it={i['id']:i for i in D['items']};db=next(i for i in D['items'] if i['t']=='db');mt=next(i for i in D['items'] if i['t']=='meter');cfg=D['cs'];three=D['supply']=='3ph'
    load={r['id']:sum(WATT[it[i]['t']] for i in r['ids'])*DIV[r['c']] for r in D['rows']};md=sum(load.values());close('demand',D['md'],md)
    if three:
        ph=[0,0,0];qv=[0,0,0]
        for r,w in sorted(load.items(),key=lambda q:-q[1]):
            j=ph.index(min(ph));ph[j]+=w
            if r[0]=='P': qv[j]+=PUMPQ
        amps=max(math.hypot(a,b) for a,b in zip(ph,qv))/230
    else: amps=math.hypot(md,PUMPQ*sum(r['c']=='P' for r in D['rows']))/230
    close(f'{k} amps',D['a'],amps,1e-6)
    main=next((m for m in(40,63,80,100,125) if m>=amps*1.15),125);close('main',D['main'],main)
    F=FEED3 if three else FEED1;fz=next((z for z in(16,25,35,50) if F[z]*CA[cfg['amb']]>=main),50);close('feed',D['feed'],fz)
    tail=abs(mt['x']-db['x'])+abs(mt['y']-db['y'])+4;tv=FMV[fz]*amps*tail/1000
    if three: tv/=2           # 1-phase figure × √3/2 between lines, ÷ √3 to neutral
    for r in D['rows']:
        seq=[it[i] for i in r['ids']];way(db,it,r,k);w=sum(WATT[p['t']] for p in seq)
        ib=r['mcb'] if r['c']=='S' else 7.5*len(seq) if r['c']=='P' else min(w/230,10+.3*max(0,w/230-10)) if r['c']=='K' else w/230
        def work(z):
            v,L=volts(db,it,r['tree'],not(r['c']=='S' and cfg['join']=='jb'),ib,MV[z]);iz=(SWA if r['c']=='P' else A if cfg['meth']=='A' else B)[z]*CA[cfg['amb']]*CG[cfg['grp']]
            pct=(v+tv)/2.3;i=218.5/(cfg['ze']+2.4*R[z]*L/1000);need=(10 if r['c']=='P' else 5)*r['mcb'];return L,iz,pct,i,ib<=r['mcb']<=iz and pct<=(3 if r['c']=='L' else 5) and i>=need
        L,iz,pct,i,good=work(r['size']);n+=1
        for nm,a,b in(('L',r['L'],L),('Ib',r['ib'],ib),('Iz',r['iz'],iz),('drop %',r['pct'],pct),('fault',r['ipsc'],i),('pass',r['pass'],good)): close(f"{k} {r['id']} {nm}",a,b)
        if not good: close(f"{k} {r['id']} recommended",r['rec'] or 0,next((z for z in(1.5,2.5,4,6,10,16,25) if z>r['size'] and work(z)[4]),0))
print(f'{n} circuits recalculated, {bad} mismatches');sys.exit(bool(bad))
