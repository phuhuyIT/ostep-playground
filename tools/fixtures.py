"""Pass a reviewed local copy of cpu-sched/scheduler.py."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

script = Path(sys.argv[1]).resolve()
cases = []
for lengths in ([200]*3, [100,200,300], [3,2,1], [2,1,1], [1], [2,4,6]):
    for policy, quantum in [('FIFO',1),('SJF',1),('RR',1),('RR',2),('RR',10)]:
        cmd = [sys.executable, '-I', script, '-p', policy, '-l', ','.join(map(str,lengths)), '-q', str(quantum), '-c']
        output = subprocess.check_output(cmd, text=True, timeout=10)
        metrics = [None]*len(lengths)
        for i,r,t in re.findall(r'Job\s+(\d+) -- Response:\s+([\d.]+)\s+Turnaround\s+([\d.]+)',output):
            metrics[int(i)] = [int(float(r)),int(float(t))]
        owners = ''.join(i*int(float(t)) for i,t in re.findall(r'Run job\s+(\d+) for ([\d.]+) secs',output))
        assert all(metrics) and len(owners)==sum(lengths)
        cases.append(dict(lengths=lengths,policy=policy,quantum=quantum,metrics=metrics,owners=owners))
fixture = dict(scriptSha256=hashlib.sha256(script.read_bytes()).hexdigest(),cases=cases)
Path('tests/scheduling.json').write_text(json.dumps(fixture,indent=2)+'\n')
