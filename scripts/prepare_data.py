"""Create deterministic demo data or normalize a privately supplied source CSV."""
import argparse
import csv
import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OCCUPATIONS = ['Artist', 'Athlete', 'Chef', 'Doctor', 'Engineer', 'Lawyer',
               'Musician', 'Nurse', 'Other', 'Scientist', 'Student', 'Teacher', 'Unemployed']
RAW_FIELDS = {
    'Age': ('age', int), 'Gender': ('gender', str), 'Occupation': ('occupation', str),
    'Sleep Hours': ('sleep_hours', float),
    'Physical Activity (hrs/week)': ('physical_activity', float),
    'Caffeine Intake (mg/day)': ('caffeine_intake', int),
    'Alcohol Consumption (drinks/week)': ('alcohol_consumption', int),
    'Smoking': ('smoking', str), 'Family History of Anxiety': ('family_history', str),
    'Stress Level (1-10)': ('stress_level', int), 'Heart Rate (bpm)': ('heart_rate', int),
    'Breathing Rate (breaths/min)': ('breathing_rate', int),
    'Sweating Level (1-5)': ('sweating_level', int), 'Dizziness': ('dizziness', str),
    'Medication': ('medication', str),
    'Therapy Sessions (per month)': ('therapy_sessions', int),
    'Recent Major Life Event': ('life_event', str),
    'Diet Quality (1-10)': ('diet_quality', int), 'Anxiety Level (1-10)': ('anxiety_level', float),
}
HEALTH = ['sleep_hours', 'physical_activity', 'caffeine_intake', 'alcohol_consumption',
          'smoking', 'heart_rate', 'breathing_rate', 'sweating_level', 'dizziness']
PROFILE = ['stress_level', 'anxiety_level', 'family_history', 'therapy_sessions', 'diet_quality']

def generate(rows, seed):
    rng = random.Random(seed)
    for _ in range(rows):
        yield dict(age=rng.randint(18, 64), gender=rng.choice(['Female', 'Male', 'Other']),
                   occupation=rng.choice(OCCUPATIONS), sleep_hours=round(rng.uniform(3, 10), 1),
                   physical_activity=round(rng.uniform(0, 15), 1), caffeine_intake=rng.randint(0, 800),
                   alcohol_consumption=rng.randint(0, 20), smoking=rng.choice(['Yes', 'No']),
                   family_history=rng.choice(['Yes', 'No']), stress_level=rng.randint(1, 10),
                   heart_rate=rng.randint(55, 120), breathing_rate=rng.randint(12, 25),
                   sweating_level=rng.randint(1, 5), dizziness=rng.choice(['Yes', 'No']),
                   medication=rng.choice(['Yes', 'No']), therapy_sessions=rng.randint(0, 8),
                   life_event=rng.choice(['Yes', 'No']), diet_quality=rng.randint(1, 10),
                   anxiety_level=round(rng.uniform(1, 10), 1))

def read_source(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        missing = set(RAW_FIELDS) - set(reader.fieldnames or [])
        if missing:
            raise ValueError(f'Missing source columns: {sorted(missing)}')
        for number, row in enumerate(reader, 2):
            try:
                yield {target: convert(row[source].strip())
                       for source, (target, convert) in RAW_FIELDS.items()}
            except (ValueError, AttributeError) as error:
                raise ValueError(f'Invalid source record at line {number}') from error

def validate(row):
    ranges = {'age': (0, 120), 'sleep_hours': (0, 24), 'physical_activity': (0, 168),
              'caffeine_intake': (0, 1000), 'alcohol_consumption': (0, 30),
              'stress_level': (0, 10), 'anxiety_level': (0, 10), 'heart_rate': (30, 200),
              'breathing_rate': (10, 40), 'sweating_level': (0, 5),
              'therapy_sessions': (0, 100), 'diet_quality': (1, 10)}
    for field, (low, high) in ranges.items():
        if not low <= row[field] <= high:
            raise ValueError(f'{field} outside [{low}, {high}]')
    if row['gender'] not in ['Female', 'Male', 'Other']:
        raise ValueError('Unknown gender')
    for field in ['smoking', 'family_history', 'dizziness', 'medication', 'life_event']:
        if row[field] not in ['Yes', 'No']:
            raise ValueError(f'Invalid {field}')
    if not row['occupation']:
        raise ValueError('Empty occupation')

def prepare(records, output, provenance):
    records = list(records)
    if not records:
        raise ValueError('No records')
    for row in records:
        validate(row)
    occupations = sorted({r['occupation'] for r in records})
    occupation_ids = {name: i for i, name in enumerate(occupations, 1)}
    yes_no = {'No': 1, 'Yes': 2}
    tables = {
        'occupations': [{'occupation_id': i, 'occupation': name} for name, i in occupation_ids.items()],
        'medications': [{'medication_id': i, 'medication': name} for name, i in yes_no.items()],
        'life_events': [{'event_id': i, 'life_event': name} for name, i in yes_no.items()],
        'persons': [], 'health_metrics': [], 'psychological_profiles': [],
    }
    two_persons, two_profiles, embedded = [], [], []
    for person_id, row in enumerate(records, 1):
        health = {k: row[k] for k in HEALTH}
        profile = {k: row[k] for k in PROFILE}
        person = dict(person_id=person_id, age=row['age'], gender=row['gender'],
                      occupation_id=occupation_ids[row['occupation']])
        tables['persons'].append(person)
        tables['health_metrics'].append(dict(person_id=person_id, **health))
        tables['psychological_profiles'].append(dict(person_id=person_id, **profile,
            medication_id=yes_no[row['medication']], event_id=yes_no[row['life_event']]))
        two_persons.append(dict(person_id=person_id, age=row['age'], gender=row['gender'],
                                occupation=row['occupation'], health_metrics=health))
        two_profiles.append(dict(person_id=person_id, **profile,
                                 medication=row['medication'], life_event=row['life_event']))
        embedded.append(dict(**two_persons[-1], psychological_profile=two_profiles[-1]))
    output.mkdir(parents=True, exist_ok=True)
    for name, rows in tables.items():
        path = output/'sql'/f'{name}.csv'
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open('w', encoding='utf-8', newline='') as stream:
            writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
            writer.writeheader(); writer.writerows(rows)
    models = {'six_collections': tables,
              'two_collections': {'persons': two_persons, 'psychological_profiles': two_profiles},
              'one_collection': {'people': embedded}}
    for model, collections in models.items():
        for name, rows in collections.items():
            path = output/'mongodb'/model/f'{name}.json'
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf-8')
    manifest = dict(provenance=provenance, records=len(records),
                    table_counts={k: len(v) for k, v in tables.items()})
    (output/'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n', encoding='utf-8')
    return manifest

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, help='Private original CSV; never downloaded automatically')
    parser.add_argument('--rows', type=int, default=11000)
    parser.add_argument('--seed', type=int, default=42)
    parser.add_argument('--output', type=Path, default=ROOT/'data/generated')
    args = parser.parse_args()
    if args.rows < 1:
        parser.error('--rows must be positive')
    source = read_source(args.input) if args.input else generate(args.rows, args.seed)
    provenance = {'kind': 'user_supplied'} if args.input else {'kind': 'synthetic_demo', 'seed': args.seed}
    print(json.dumps(prepare(source, args.output, provenance), indent=2))

if __name__ == '__main__':
    main()
