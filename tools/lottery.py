"""Extract lottery traces. The length sweep uses 30 trials per point."""
import json
import random
import re
import subprocess
import sys
from pathlib import Path


def run(seed, *args):
    output = subprocess.check_output([sys.executable,'-I',sys.argv[1],'-s',str(seed),*args,'-c'], text=True, timeout=5)
    jobs = [[int(x),int(y)] for x,y in re.findall(r'length = (\d+), tickets = (\d+)',output)]
    events = re.findall(r'Random (\d+) -> Winning ticket (\d+) .*?Run (\d+)',output)
    ends = sorted((int(j),int(t)) for j,t in re.findall(r'JOB (\d+) DONE at time (\d+)',output))
    assert jobs and events and len(jobs)==len(ends)
    return dict(jobs=jobs, draws=[int(e[0]) for e in events]), dict(
        winners=''.join(e[2] for e in events), finish=[t for _,t in ends])


def draws(seed, count):
    rng = random.Random(seed)
    return [int(rng.random()*1000001) for _ in range(count)]


small = [run(i,'-j','3') for i in (1,2,3)]
trials = [draws(i,200 if i<10 else 20) for i in range(100)]
checks = []
for s in range(3):
    for spec,q in [('10:1,10:100',1),('100:100,100:100',1),('100:100,100:100',10)]:
        case, result = run(s,'-l',spec,'-q',str(q))
        assert case['draws']==trials[s][:len(case['draws'])]
        checks.append(dict(seed=s,jobs=case['jobs'],quantum=q,**result))
lengths = [1,2,3,5,10,20,30,50,100,200,300,500,1000]
study = []
for n in lengths:
    first = []
    for s in range(30):
        counts=[0,0]
        for i,number in enumerate(draws(s,n*2),1):
            job = int(number%200>=100)
            counts[job]+=1
            if counts[job]==n:
                first.append(i)
                break
    study.append(dict(length=n,first=first))
Path('src/lottery.json').write_text(json.dumps(dict(
    small=[a for a,_ in small],trials=trials,study=study))+'\n')
Path('tests/lottery.json').write_text(json.dumps(dict(
    small=[b for _,b in small],checks=checks),indent=2)+'\n')
