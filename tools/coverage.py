"""Report interactive previews separately from assigned outcomes and source review."""
import json
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]


def read(name):
    return json.loads((root / 'research' / name).read_text())


chapters = read('chapters.json')
projects = read('projects.json')
outcomes = [json.loads(line) for line in (root / 'research/exercises.jsonl').read_text().splitlines()]
catalog = json.loads(subprocess.check_output(
    ['node','--experimental-strip-types',root/'tools/catalog.mjs'],text=True))
activities = {f"ch{x['id']:02d}": x for x in catalog}
for records in (chapters,projects,outcomes):
    assert len({row['id'] for row in records}) == len(records)
routes = {row['activity'] for row in outcomes if row['activity']}
report = [
    '# Coverage','',
    f"{len(catalog)} chapter experiments · {len(routes)} homework routes · "
    f"{sum(bool(x.get('lab')) for x in catalog)} local C challenges",'',
    f"{len(chapters)} source entries · {len(projects)} project and support entries · "
    f"{len(outcomes)} outcomes inventoried",'',
    'Experiments and C challenges are original practice. Homework routes can group several outcomes. '
    'Verified counts require completed source review and testing. Unknown counts remain open. See [status](../STATUS.md).','',
    '| Source | Experiment | Local C | Homework routes | Review | Outcomes | Verified |',
    '|---|---|---|---:|---|---:|---:|']
for chapter in chapters:
    key = chapter['id']
    rows = [r for r in outcomes if r['id'].startswith(key+'.')]
    item = activities.get(key,{})
    if item:
        assert chapter['pdf'].endswith('/'+item['pdf']+'.pdf')
    tasks = len({r['activity'] for r in rows if r['activity']})
    verified = sum(r['status']=='verified' for r in rows)
    report.append(f"| [{key} {chapter['topic']}]({chapter['pdf']}) | "
                  f"{item.get('title','—')} | {item.get('lab','—')} | {tasks} | "
                  f"{chapter['status']} | {len(rows) or 'unknown'} | {verified} |")
report.extend(['','## Projects and supporting material',''])
report.extend(f"- [{x['id']}]({x['source_url']}) · {x['review_status']}" for x in projects)
(root/'reports/coverage.md').write_text('\n'.join(report)+'\n')
