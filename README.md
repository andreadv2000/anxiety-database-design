# Anxiety Database Design

[![Verification](https://github.com/andreadv2000/anxiety-database-design/actions/workflows/verify.yml/badge.svg)](https://github.com/andreadv2000/anxiety-database-design/actions/workflows/verify.yml)

A database design case study comparing **MySQL with three MongoDB document models**.
The original joint university project used an 11,000-record anxiety-related dataset.
This portfolio edition provides a deterministic **11,000-record synthetic demo**, 17
analytical questions, strict schemas, repeatable setup, and automated cross-engine checks.

**Authors of the original coursework:** Andrea Di Vincenzo and Mattia Mungo.
This is an academic database exercise. It does not establish clinical findings or causal relationships.

## Problem

The same snapshot data can be stored as normalized relational tables or as MongoDB documents
with different degrees of embedding. The project asks what each design gains and costs for the
same 17 analytical questions: integrity and explicit relationships in SQL, against fewer lookups
and duplicated values as documents are embedded more deeply.

## Method

1. Model persons, health metrics, psychological profiles and three category dimensions as six
   MySQL tables with primary and foreign keys and integrity constraints.
2. Map the same entities to three MongoDB designs: six collections, two collections, and one
   collection with nested documents, each with schema validators and unique indexes.
3. Load the same data into all four models and answer the 17 questions in SQL and in MongoDB
   aggregation pipelines.
4. Check that every MongoDB model returns the same result multiset as SQL, then compare SQL
   timings before and after secondary indexes and inspect the query plans.

## What the project demonstrates

- Relational modeling with six tables, primary and foreign keys, and integrity constraints.
- SQL joins, aggregation, subqueries, unions, and a self-join.
- MongoDB aggregation with one, two, and six collections, including `$lookup`, grouping,
  window calculations, and nested documents.
- Checks that SQL and MongoDB return equivalent result multisets for all 17 questions.
- SQL baseline versus indexed timings, query plans, and document model comparisons.

## Run locally

Requirements: Python 3.10 or later and Docker Compose. Use an isolated local database
environment: the runner rebuilds the named project tables and document collections.
It does not drop arbitrary databases. Generated files are excluded from Git.

```sh
python -m venv .venv
# Activate the environment with the command for your operating system.
python -m pip install -r requirements.txt
docker compose up -d --wait
python scripts/prepare_data.py --rows 11000 --seed 42
python -m unittest discover -s tests -v
python scripts/run_project.py --benchmark-repeats 3
```

The final command loads the six SQL tables and all three MongoDB models, compares
17 result sets per model, checks invalid-age rejection, and writes machine-readable
results and SQL query plans to `results/local/`.

MySQL is available at `127.0.0.1:3307` with database `anxiety_portfolio`, user `root`,
and the development-only password in `compose.yaml`. MongoDB uses
`mongodb://127.0.0.1:27018`. Ports bind to localhost. These settings are for local demos.
Use `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`,
and `MONGODB_URI` to target another explicitly prepared development environment.

```sh
docker compose down
```

## Repository map

| Location | Purpose |
| --- | --- |
| `sql/01_schema.sql` | Relational schema, integrity checks, and snapshot view |
| `sql/02_queries.sql` | The 17 analytical queries |
| `sql/03_indexes.sql` | Secondary indexes, applied after baseline measurement |
| `sql/query_catalog.json` | Query definitions consumed by the verification runner |
| `mongodb/*_queries.js` | Standalone aggregation scripts for mongosh |
| `scripts/prepare_data.py` | Demo generation and private source CSV normalization |
| `scripts/run_project.py` | Database loading, validation, equivalence, and timings |
| `tests/` | Data transformation and input validation tests |
| `docs/` | Architecture, data dictionary, methodology, and revision notes |
| `.github/workflows/verify.yml` | Reproducible database integration checks |

## Design comparison

| Model | Organization | Main tradeoff |
| --- | --- | --- |
| MySQL | Six related tables | Explicit relationships and integrity constraints |
| MongoDB six collections | Mirrors the relational entities | More lookups for cross-domain questions |
| MongoDB two collections | Persons with health data; psychological profiles | One domain lookup and partial embedding |
| MongoDB one collection | One person document with nested health and profile data | Direct access, with duplicated category values |

See [architecture](docs/architecture.md), [data dictionary](docs/data_dictionary.md),
and [query semantics](docs/query_semantics.md).

## Data provenance

The default demo is generated from a fixed random seed. Its independently sampled
values are designed to exercise database operations and **are not a realistic medical population**.
It is not the original coursework dataset and does not reproduce that dataset's findings.

The supplied coursework archive did not identify the source dataset's publication
license. Its raw records are therefore not redistributed here. If you independently
have a source CSV you are entitled to use, keep it under ignored `data/private/` and run:

```sh
python scripts/prepare_data.py --input data/private/enhanced_anxiety_dataset.csv
```

The expected source column names are defined in `scripts/prepare_data.py`.
The loader does not download third-party records or invent observation dates.

## Verification and performance

The included [recorded demo run](results/summary.md) passed **51 SQL/MongoDB result
comparisons and four invalid-age rejection checks** on 11,000 generated records.
Seven unit tests also cover data preparation and result normalization.

GitHub Actions runs the data tests and full SQL/MongoDB correctness verification
without benchmarking shared CI infrastructure. A green badge
means the checks passed for that commit; detailed JSON results are attached to its run.
Result comparison rounds numeric values to six decimal places and preserves duplicate
row counts. SQL secondary indexes must not change the answers.

Timings include network transfer, result fetching, and decoding. They use one warm-up
and repeated client wall time, not a claim about pure server execution time. The pair
query Q12 is verified but omitted from timings because its workload can grow quadratically.
Indexing is not assumed to improve every query. A SQL view is not treated as a precomputed join.
See [benchmark methodology](docs/benchmark_methodology.md).

## Attribution and scope

The original project was completed jointly in 2025. The portfolio revision replaces
ambiguous imports, removes temporary artifacts and student identifiers, standardizes
English names, and adds reproducibility and verification. See [revision notes](docs/revision_notes.md)
and [NOTICE](NOTICE). The original division of individual tasks is not documented.
No open-source license for the joint coursework is asserted by publishing this repository.
