# Benchmark Methodology

The verification runner records the input manifest, server and Python versions,
platform, individual timing samples, medians, and MySQL JSON query plans.

1. Prepare the exact same input for every model.
2. Rebuild the project's tables and named collections and load identical records.
3. Execute SQL without the optional secondary indexes and save reference answers,
   query plans, and timings.
4. Create the documented secondary SQL indexes and confirm answers are unchanged.
5. Compare all 17 SQL answers with all three MongoDB models, including row multiplicity.
6. Use one unmeasured warm-up followed by repeated fully fetched client calls for
   Q01-Q11 and Q13-Q17. Save every sample and the median.

The default repeat count is three. Use a larger repeat count for a serious timing
study. Q12 is checked for correctness but omitted from timing comparisons.
The MySQL session uses `div_precision_increment=12` so averages of integer columns
are not truncated to four decimal places before the six-decimal comparison.
Integral floating-point values and integers compare as the same numeric value.
SQL baseline already has primary and foreign-key supporting indexes; baseline
does not mean an unindexed database. MongoDB models include unique identifier indexes
and the compound stress/person index used by Q12.

These measurements include client overhead and run sequentially on shared resources.
They do not measure isolated server CPU time, cold caches, write workloads, or
production scalability. The normalized aggregation builder also performs some
unnecessary joins to maintain a shared logical snapshot. These are limitations of
this teaching comparison, not evidence that one engine is universally faster.

No numeric speedup is claimed without a successful run. GitHub Actions uploads
`verification.json` and `mysql_explain.json`; generated datasets and local results
are not committed. CI runs correctness checks with `--skip-benchmark`; the recorded
local demo provides timing samples without treating shared CI infrastructure as a benchmark.
