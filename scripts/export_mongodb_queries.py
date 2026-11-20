"""Export standalone mongosh scripts for all three document models."""
import json
from pathlib import Path
from mongodb_queries import pipeline
ROOT = Path(__file__).resolve().parents[1]
(ROOT/'mongodb').mkdir(parents=True, exist_ok=True)
for model in ['six_collections', 'two_collections', 'one_collection']:
    parts = [f'// Run after scripts/run_project.py has populated the databases.\nconst database = db.getSiblingDB("anxiety_portfolio_{model}");']
    for number in range(1, 18):
        collection, stages = pipeline(model, number)
        parts.append(f'// Q{number:02d}\nprint("Q{number:02d}");\nprintjson(database.{collection}.aggregate({json.dumps(stages, indent=2)}, {{allowDiskUse: true}}).toArray());')
    (ROOT/'mongodb'/f'{model}_queries.js').write_text('\n\n'.join(parts)+'\n', encoding='utf-8')
