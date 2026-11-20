"""Exercise source fidelity, deterministic generation, field types and invalid records."""
import csv
import json
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
from prepare_data import generate, prepare, read_source, RAW_FIELDS

class DataPreparationTests(unittest.TestCase):
    def test_deterministic_generation(self):
        self.assertEqual(list(generate(20, 42)), list(generate(20, 42)))
        self.assertNotEqual(list(generate(20, 42)), list(generate(20, 43)))

    def test_source_round_trip(self):
        records = list(generate(20, 42))
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp)/'source.csv'
            with source.open('w', newline='', encoding='utf-8') as stream:
                writer = csv.DictWriter(stream, fieldnames=list(RAW_FIELDS))
                writer.writeheader()
                for row in records:
                    writer.writerow({source: row[target] for source, (target, _) in RAW_FIELDS.items()})
            self.assertEqual(records, list(read_source(source)))

    def test_models_preserve_person_and_profile(self):
        with tempfile.TemporaryDirectory() as tmp:
            rows = list(generate(40, 42)); output = Path(tmp)
            manifest = prepare(rows, output, {'kind': 'synthetic_demo'})
            self.assertEqual(manifest['records'], 40)
            people = json.loads((output/'mongodb/one_collection/people.json').read_text())
            profiles = json.loads((output/'mongodb/two_collections/psychological_profiles.json').read_text())
            self.assertEqual([p['psychological_profile'] for p in people], profiles)
            self.assertEqual([p['health_metrics']['sleep_hours'] for p in people], [r['sleep_hours'] for r in rows])
            self.assertEqual(len({p['person_id'] for p in people}), 40)
            self.assertIsInstance(people[0]['age'], int)

    def test_invalid_and_empty_records_are_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            row = next(generate(1, 42)); row['age'] = -1
            with self.assertRaises(ValueError):
                prepare([row], Path(tmp), {})
            with self.assertRaises(ValueError):
                prepare([], Path(tmp), {})

if __name__ == '__main__':
    unittest.main()
