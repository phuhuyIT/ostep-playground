"""Extract page-table scenarios from a reviewed paging-linear-translate.py."""
import json
import re
import subprocess
import sys
from pathlib import Path

K = 1024
M = K*K


def run(page, virtual, physical, seed=0, used=50, count=5):
    args = ['-P', page, '-a', virtual, '-p', physical, '-s', seed,
            '-u', used, '-n', count, '-v', '-c']
    output = subprocess.check_output(
        [sys.executable, '-I', sys.argv[1], *map(str, args)], timeout=10, text=True)
    entries = re.findall(r'\[\s*\d+\]\s+0x([0-9a-f]+)', output)
    assert len(entries) == virtual//page
    frames = [int(x, 16)-2**31 if int(x, 16) else None for x in entries]
    if not count:
        return dict(page=page, virtual=virtual, physical=physical,
                    valid=sum(x is not None for x in frames), entries=len(entries))
    addresses, answers = [], []
    for line in output.splitlines():
        if '-->' in line:
            values = re.findall(r'decimal:?\s+(\d+)', line)
            addresses.append(int(values[0]))
            answers.append(None if 'Invalid' in line else int(values[1]))
    assert len(answers) == count
    return dict(page=page, virtual=virtual, physical=physical, seed=seed, used=used,
                frames=frames, addresses=addresses), answers


sizes = [run(K, n*M, 512*M, count=0) for n in (1, 2, 4)]
sizes.extend(run(n*K, M, 512*M, count=0) for n in (2, 4))
traces = [run(K, 16*K, 32*K, used=u) for u in range(0, 101, 25)]
traces.extend([run(8, 32, K, 1), run(8*K, 32*K, M, 2), run(M, 256*M, 512*M, 3)])
Path('src/paging.json').write_text(json.dumps(dict(
    sizes=sizes, cases=[t for t, _ in traces]), indent=2)+'\n')
Path('tests/paging.json').write_text(json.dumps([a for _, a in traces], indent=2)+'\n')
