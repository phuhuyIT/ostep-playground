"""Generate Chapter 4 fixtures from a reviewed copy of process-run.py."""
import json
import re
import subprocess
import sys
from pathlib import Path

cases = []
for q, flags in enumerate(['5:100,5:100','4:100,1:0','1:0,4:100','1:0,4:100',
                           '1:0,4:100','3:0,5:100,5:100,5:100',
                           '3:0,5:100,5:100,5:100','3:50,3:50'], 1):
    for seed in ([1,2,3] if q == 8 else [0]):
        for switch in ([True,False] if q == 8 else [q != 4]):
            for immediate in ([True,False] if q == 8 else [q == 7]):
                args = ['-s',str(seed),'-l',flags,'-c','-p','-S','SWITCH_ON_IO' if switch else 'SWITCH_ON_END',
                        '-I','IO_RUN_IMMEDIATE' if immediate else 'IO_RUN_LATER']
                out = subprocess.check_output([sys.executable,'-I',sys.argv[1],*args],text=True,timeout=4)
                rows = [line.split()[1:2+flags.count(',')] for line in out.splitlines() if re.match(r'^\s*\d',line)]
                stats = [int(x) for x in re.findall(r'Stats: .*? (\d+)',out)]
                assert len(rows)==stats[0]
                cases.append(dict(q=q,seed=seed,switch=switch,immediate=immediate,rows=rows,stats=stats))
Path('tests/processes.json').write_text(json.dumps(cases,indent=1)+'\n')
