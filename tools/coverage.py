from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((root/'research'/name).read_text())
chapters=read('chapters.json')
projects=read('projects.json')
outcomes=[json.loads(line) for line in (root/'research/exercises.jsonl').read_text().splitlines()]
for records in (chapters,projects,outcomes):
    assert len({row['id'] for row in records})==len(records)
report=['# Coverage','',f'{len(chapters)} source entries · {len(projects)} project and support entries · {len(outcomes)} outcomes inventoried','',
'Counts are provisional until source review and independent testing finish. See [status](../STATUS.md).','',
'| Source | Review | Outcomes | Verified |','|---|---|---:|---:|']
for chapter in chapters:
    key=chapter['id']
    rows=[r for r in outcomes if r['id'].startswith(key+'.')]
    report.append(f"| [{key} {chapter['topic']}]({chapter['pdf']}) | {chapter['status']} | {len(rows) or 'unknown'} | {sum(r['status']=='verified' for r in rows)} |")
report.extend(['','## Projects and supporting material',''])
report.extend(f"- [{x['id']}]({x['source_url']}) · {x['review_status']}" for x in projects)
(root/'reports/coverage.md').write_text('\n'.join(report)+'\n')
