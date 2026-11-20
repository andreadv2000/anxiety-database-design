# Recorded Demo Verification

The 11,000-record synthetic demo with seed 42 passed all 51 SQL/MongoDB result
comparisons and four invalid-age rejection checks. The seven unit tests passed.

Environment: MySQL 8.4.13, MongoDB 8.0.38, Python 3.14.7, Docker on Windows.
The exact timestamp and platform are recorded in [demo_verification.json](demo_verification.json).
SQL plans are available in [demo_mysql_explain.json](demo_mysql_explain.json).

The following examples are median client wall times in milliseconds, using one
warm-up and three measured repetitions per query and implementation.

| Query | MySQL baseline | MySQL indexed | MongoDB six collections | MongoDB two collections | MongoDB one collection |
| --- | ---: | ---: | ---: | ---: | ---: |
| Q01 | 19.965 | 13.490 | 1393.349 | 337.987 | 69.710 |
| Q03 | 23.674 | 13.728 | 1421.030 | 340.710 | 71.369 |

These are observations for the supplied implementations on one local environment.
They are not a ranking of database engines. The common MongoDB snapshot projection
performs some joins that individual queries do not need; the SQL optimizer can
choose a different plan. Client transfer and decoding are included. See the
[methodology](../docs/benchmark_methodology.md) for the limitations and complete
measurement procedure. All 80 recorded timing series are available in the JSON file.
