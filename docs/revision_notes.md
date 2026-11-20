# Portfolio Revision Notes

The original archive is retained outside this repository. The public version keeps
the academic scope and author attribution while replacing submission packaging.

- English filenames, snake_case field names, and a single documented directory structure.
- Shared source normalization for SQL and all MongoDB models; deterministic synthetic demo.
- Executable `.sql`, `.py`, and `.js` files in place of code embedded only in RTF.
- Consistent schema and import names; explicit primary keys for each person snapshot.
- Removed the unpopulated reverse `LifeEvent.PersonID` relationship and its dependent insert.
- Removed stale, manually maintained denormalized SQL columns and duplicate primary-key indexes.
- Replaced an empty timing template and unsupported speedup statements with executable
  measurements, query plans, and result equivalence checks.
- Added tests for conversion fidelity, input validation, deterministic generation,
  cross-engine answers, and rejection of invalid records.
- Excluded original raw data pending provenance, grades, student IDs, macOS metadata,
  duplicated final folders, and nested archives.

The division of tasks in the original joint project is not documented. This revision
does not assign the original work exclusively to either author or imply production use.
