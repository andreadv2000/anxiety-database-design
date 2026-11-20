# Verification Results

`scripts/run_project.py` writes local results under ignored `results/local/`.
Successful GitHub Actions runs expose the same files as downloadable artifacts:

- `verification.json`: versions, input provenance, 51 equivalence checks, four
  validator rejection checks, and repeated timing samples when benchmarking is enabled.
- `mysql_explain.json`: plans before and after optional secondary indexes.

See the Actions badge in the main README for the current commit's status.

A completed local synthetic-data run is retained in [summary.md](summary.md),
with its machine-readable results and query plans. These files contain timings
and validation metadata, not the original third-party records.
