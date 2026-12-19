"""Reproduce the action selection in cpu-api/fork.py with Python's random stream."""
import json
import random
from pathlib import Path
from string import ascii_letters


def sequence(seed, probability, count):
    rng = random.Random(seed)
    names = ascii_letters[1:]
    names = iter([*names, *('a'+ch for ch in ascii_letters)])
    live = ['a']
    actions = []
    while len(actions) < count:
        create = rng.random() < probability
        process = live[int(rng.random()*len(live))]
        if create:
            child = next(names)
            actions.append(process+'+'+child)
            live.append(child)
        elif process != 'a':
            live.remove(process)
            actions.append(process+'-')
    return actions


data = dict(short=[sequence(seed,.7,12) for seed in [10,1,2,3]],
            long=[sequence(10,p/10,100) for p in range(1,10)])
Path('src/forks.json').write_text(json.dumps(data,indent=1)+'\n')
