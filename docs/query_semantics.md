# Query Semantics

The 17 numbered queries retain the coursework topics. The portfolio version makes
the following deliberate changes explicit:

- Q08 reports mean caffeine and mean stress separately. Adding quantities with
  different units is not presented as a meaningful combined analytical measure.
- Q12 returns the first 100 unordered person pairs, with `person_a < person_b`.
  The coursework version returned both orientations and could produce millions of rows.
- Q15 returns `person_id`, `metric`, and `value`, so age and weekly physical activity
  are not silently mixed under a column named age. Its activity threshold is 10 hours,
  matching the executable coursework SQL rather than one conflicting prose description.
- Q09 uses the dizziness field of the single included snapshot directly.
- Scores combining stress and anxiety, or adjusted caffeine, are retained as arithmetic
  SQL exercises. They are not validated clinical or decision-making scores.
- Queries that depend on a category use its label rather than assuming a particular
  numeric category ID. IDs are assigned consistently by the preparation pipeline.
- Sorting includes stable identifiers or category labels where a limited result
  would otherwise be ambiguous. Automated equivalence checks compare result multisets.

Foreign keys and one-profile-per-person primary keys make the SQL snapshot view
and the document models refer to the same imported population.
