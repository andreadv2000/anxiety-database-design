"""Load demo databases, verify 17 SQL/MongoDB equivalents and measure client timings."""
import argparse
import csv
import hashlib
import json
import os
import platform
import statistics
import sys
import time
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path

import mysql.connector
from pymongo import MongoClient, ASCENDING
from prepare_data import HEALTH, PROFILE
from mongodb_queries import pipeline

ROOT = Path(__file__).resolve().parents[1]
MODELS = ['six_collections', 'two_collections', 'one_collection']
TABLES = ['occupations', 'medications', 'life_events', 'persons', 'health_metrics', 'psychological_profiles']

def statements(path):
    text = '\n'.join(line for line in path.read_text().splitlines() if not line.lstrip().startswith('--'))
    return [s.strip() for s in text.split(';') if s.strip()]

def mysql_connection():
    connection = mysql.connector.connect(host=os.getenv('MYSQL_HOST', '127.0.0.1'),
        port=int(os.getenv('MYSQL_PORT', '3307')), user=os.getenv('MYSQL_USER', 'root'),
        password=os.getenv('MYSQL_PASSWORD', 'local-demo-only'),
        database=os.getenv('MYSQL_DATABASE', 'anxiety_portfolio'))
    cursor = connection.cursor()
    cursor.execute('SET SESSION div_precision_increment = 12')
    cursor.close()
    return connection

def schema_for(collection, model):
    numeric = {'bsonType': ['int', 'long', 'double', 'decimal']}
    yes_no = {'enum': ['Yes', 'No']}
    fields = {'person_id': numeric, 'age': {**numeric, 'minimum': 0, 'maximum': 120},
              'gender': {'enum': ['Female', 'Male', 'Other']}, 'occupation': {'bsonType': 'string'},
              'occupation_id': numeric, 'medication_id': numeric, 'event_id': numeric,
              'medication': yes_no, 'life_event': yes_no,
              'sleep_hours': {**numeric, 'minimum': 0, 'maximum': 24},
              'physical_activity': {**numeric, 'minimum': 0, 'maximum': 168},
              'caffeine_intake': {**numeric, 'minimum': 0, 'maximum': 1000},
              'alcohol_consumption': {**numeric, 'minimum': 0, 'maximum': 30},
              'heart_rate': {**numeric, 'minimum': 30, 'maximum': 200},
              'breathing_rate': {**numeric, 'minimum': 10, 'maximum': 40},
              'sweating_level': {**numeric, 'minimum': 0, 'maximum': 5},
              'smoking': yes_no, 'dizziness': yes_no, 'family_history': yes_no,
              'stress_level': {**numeric, 'minimum': 0, 'maximum': 10},
              'anxiety_level': {**numeric, 'minimum': 0, 'maximum': 10},
              'diet_quality': {**numeric, 'minimum': 1, 'maximum': 10},
              'therapy_sessions': {**numeric, 'minimum': 0, 'maximum': 100}}
    def obj(names):
        return {'bsonType': 'object', 'required': names, 'properties': {k: fields[k] for k in names}}
    health = obj(HEALTH)
    profile_names = ['person_id'] + PROFILE + ['medication', 'life_event']
    profile = obj(profile_names)
    if model == 'one_collection':
        result = obj(['person_id', 'age', 'gender', 'occupation'])
        result['required'] += ['health_metrics', 'psychological_profile']
        result['properties'].update(health_metrics=health, psychological_profile=profile)
    elif model == 'two_collections' and collection == 'persons':
        result = obj(['person_id', 'age', 'gender', 'occupation'])
        result['required'].append('health_metrics'); result['properties']['health_metrics'] = health
    elif model == 'two_collections':
        result = profile
    else:
        names = {'persons': ['person_id', 'age', 'gender', 'occupation_id'],
                 'health_metrics': ['person_id']+HEALTH,
                 'psychological_profiles': ['person_id']+PROFILE+['medication_id', 'event_id'],
                 'occupations': ['occupation_id', 'occupation'],
                 'medications': ['medication_id', 'medication'],
                 'life_events': ['event_id', 'life_event']}
        result = obj(names[collection])
    return {'$jsonSchema': result}

def load_mysql(connection, data):
    cursor = connection.cursor()
    cursor.execute('DROP VIEW IF EXISTS person_snapshot')
    for table in reversed(TABLES):
        cursor.execute(f'DROP TABLE IF EXISTS {table}')
    for statement in statements(ROOT/'sql/01_schema.sql'):
        cursor.execute(statement)
    for table in TABLES:
        with (data/'sql'/f'{table}.csv').open(encoding='utf-8', newline='') as stream:
            reader = csv.reader(stream); fields = next(reader); rows = list(reader)
        cursor.executemany(f"INSERT INTO {table} ({','.join(fields)}) VALUES ({','.join(['%s']*len(fields))})", rows)
    connection.commit(); cursor.close()

def load_mongodb(client, data):
    for model in MODELS:
        database = client['anxiety_portfolio_'+model]
        # Replace only known project collections, never drop a server or an arbitrary database.
        for path in sorted((data/'mongodb'/model).glob('*.json')):
            name = path.stem
            database.drop_collection(name)
            collection = database.create_collection(name, validator=schema_for(name, model), validationLevel='strict')
            collection.insert_many(json.loads(path.read_text(encoding='utf-8')))
            key = {'occupations': 'occupation_id', 'medications': 'medication_id',
                   'life_events': 'event_id'}.get(name, 'person_id')
            collection.create_index([(key, ASCENDING)], unique=True)
        if model in ['six_collections', 'two_collections']:
            database.psychological_profiles.create_index([('stress_level', 1), ('person_id', 1)])
        else:
            database.people.create_index([('psychological_profile.stress_level', 1), ('person_id', 1)])

def normalize(value):
    if isinstance(value, dict):
        return {key: normalize(v) for key, v in sorted(value.items())}
    if isinstance(value, (list, tuple)):
        return [normalize(v) for v in value]
    if isinstance(value, (float, Decimal)):
        rounded = round(float(value), 6)
        return int(rounded) if rounded.is_integer() else rounded
    return value

def canonical(rows):
    return sorted(json.dumps(normalize(row), sort_keys=True) for row in rows)

def sql_result(connection, sql):
    cursor = connection.cursor(dictionary=True)
    cursor.execute(sql); rows = cursor.fetchall(); cursor.close()
    return rows

def mongo_result(client, model, number):
    collection, stages = pipeline(model, number)
    return list(client['anxiety_portfolio_'+model][collection].aggregate(stages, allowDiskUse=True))

def measure(call, repeats):
    call()  # warm-up, excluded
    samples = []
    for _ in range(repeats):
        start = time.perf_counter(); call(); samples.append((time.perf_counter()-start)*1000)
    return {'median_ms': round(statistics.median(samples), 3),
            'min_ms': round(min(samples), 3), 'samples_ms': [round(v, 3) for v in samples]}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data', type=Path, default=ROOT/'data/generated')
    parser.add_argument('--output', type=Path, default=ROOT/'results/local')
    parser.add_argument('--benchmark-repeats', type=int, default=3)
    parser.add_argument('--skip-benchmark', action='store_true', help='Verify correctness without collecting timing samples')
    args = parser.parse_args()
    if args.benchmark_repeats < 1:
        parser.error('--benchmark-repeats must be positive')
    manifest = json.loads((args.data/'manifest.json').read_text())
    connection = mysql_connection()
    client = MongoClient(os.getenv('MONGODB_URI', 'mongodb://127.0.0.1:27018'), serverSelectionTimeoutMS=15000)
    try:
        client.admin.command('ping')
        load_mysql(connection, args.data); load_mongodb(client, args.data)
        catalog = json.loads((ROOT/'sql/query_catalog.json').read_text())
        # EXPLAIN and baseline timings are saved before adding secondary SQL indexes.
        plans = {}
        timings = []
        expected = {}
        for number, query in enumerate(catalog, 1):
            expected[number] = canonical(sql_result(connection, query['sql']))
            plans[query['id']] = sql_result(connection, 'EXPLAIN FORMAT=JSON '+query['sql'])
            if number != 12 and not args.skip_benchmark:
                timings.append(dict(query=query['id'], engine='mysql_baseline',
                    **measure(lambda q=query: sql_result(connection, q['sql']), args.benchmark_repeats)))
        cursor = connection.cursor()
        for statement in statements(ROOT/'sql/03_indexes.sql'):
            cursor.execute(statement)
        cursor.close()
        checks = []
        for number, query in enumerate(catalog, 1):
            actual = canonical(sql_result(connection, query['sql']))
            if actual != expected[number]:
                raise AssertionError(f"{query['id']}: SQL results changed after indexing")
            plans[query['id']+'_indexed'] = sql_result(connection, 'EXPLAIN FORMAT=JSON '+query['sql'])
            for model in MODELS:
                actual = canonical(mongo_result(client, model, number))
                if actual != expected[number]:
                    mismatch = sorted(set(actual).symmetric_difference(expected[number]))[:2]
                    raise AssertionError(f"{query['id']} {model}: results differ: {mismatch}")
                checks.append(dict(query=query['id'], model=model, rows=len(actual), passed=True))
            if number != 12 and not args.skip_benchmark:
                timings.append(dict(query=query['id'], engine='mysql_indexed',
                    **measure(lambda q=query: sql_result(connection, q['sql']), args.benchmark_repeats)))
                for model in MODELS:
                    timings.append(dict(query=query['id'], engine='mongodb_'+model,
                        **measure(lambda m=model,n=number: mongo_result(client,m,n), args.benchmark_repeats)))
            print(f"{query['id']}: SQL baseline/indexed and all three MongoDB models agree", flush=True)
        # Prove that relational and document validators reject an invalid age.
        cursor = connection.cursor()
        try:
            cursor.execute("INSERT INTO persons VALUES (99999999,-1,'Other',1)")
        except mysql.connector.Error as error:
            if error.errno != 3819:
                raise
        else:
            raise AssertionError('MySQL accepted invalid age')
        cursor.close()
        from pymongo.errors import WriteError
        for model in MODELS:
            database = client['anxiety_portfolio_'+model]
            collection = database['people' if model == 'one_collection' else 'persons']
            invalid = collection.find_one({}, {'_id': 0}); invalid.update(person_id=99999999, age=-1)
            try:
                collection.insert_one(invalid)
            except WriteError as error:
                if error.code != 121:
                    raise
            else:
                raise AssertionError(f'{model} accepted invalid age')
        args.output.mkdir(parents=True, exist_ok=True)
        result = dict(created_at=datetime.now(timezone.utc).isoformat(), data=manifest,
            python=platform.python_version(), platform=platform.platform(),
            mysql=connection.server_info, mongodb=client.server_info()['version'],
            comparison='Result multisets, numeric values rounded to six decimals; 17 queries x 3 models',
            validation_checks_passed=4, checks=checks, timings=timings,
            timing_method=('Not collected (--skip-benchmark)' if args.skip_benchmark else
                'One warm-up then repeated client wall time including fetch and decoding; Q12 excluded from timings'))
        (args.output/'verification.json').write_text(json.dumps(result, indent=2)+'\n')
        (args.output/'mysql_explain.json').write_text(json.dumps(plans, indent=2, default=str)+'\n')
        print(f'PASS: {len(checks)} equivalence checks and 4 invalid-age rejection checks', flush=True)
    finally:
        connection.close(); client.close()

if __name__ == '__main__':
    main()
