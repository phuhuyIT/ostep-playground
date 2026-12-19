"""Generate public input traces and separate parity fixtures from a reviewed script."""
import json
import re
import subprocess
import sys
from pathlib import Path


def run(seed, size=1024, physical=16384, count=5, limit=None):
    args = ["-s", seed, "-a", size, "-p", physical, "-n", count, "-c"]
    if limit is not None:
        args += ["-l", limit]
    result = subprocess.check_output(
        [sys.executable, "-I", sys.argv[1], *map(str, args)], text=True, timeout=5
    )
    base = int(re.search(r"decimal (\d+)", result)[1])
    bound = int(re.search(r"Limit : (\d+)", result)[1])
    lines = [line for line in result.splitlines() if "-->" in line]
    assert len(lines) == count
    addresses = []
    answers = []
    for line in lines:
        numbers = re.findall(r"decimal:\s*(\d+)", line)
        addresses.append(int(numbers[0]))
        answers.append(None if "VIOLATION" in line else int(numbers[1]))
    return dict(seed=seed, size=size, physical=physical, base=base,
                limit=bound, addresses=addresses), answers


cases = [run(i) for i in (1, 2, 3)]
cases.extend([run(0, count=10), run(1, count=10, limit=100)])
cases.extend(run(i, size, size*16) for size in (4096, 16384) for i in (1, 2, 3))
samples = []
sweeps = []
for seed in range(1, 6):
    series = []
    totals = []
    for bound in range(0, 1025, 128):
        trace, answers = run(seed, count=100, limit=bound)
        series.append(trace)
        totals.append(sum(x is not None for x in answers))
    samples.append(series)
    sweeps.append(totals)
Path('src/traces.json').write_text(json.dumps(dict(
    runs=[case for case, _ in cases], samples=samples), indent=2)+'\n')
Path('tests/relocation.json').write_text(json.dumps(dict(
    answers=[answers for _, answers in cases], sweeps=sweeps), indent=2)+'\n')
