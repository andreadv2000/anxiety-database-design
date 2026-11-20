# Database Architecture

Each person has one demographic row, one health snapshot, and one psychological
snapshot. Occupation, medication, and recent life event are category dimensions.
This is a snapshot model, not a longitudinal clinical database.

```mermaid
erDiagram
    OCCUPATIONS ||--o{ PERSONS : categorizes
    PERSONS ||--|| HEALTH_METRICS : has
    PERSONS ||--|| PSYCHOLOGICAL_PROFILES : has
    MEDICATIONS ||--o{ PSYCHOLOGICAL_PROFILES : categorizes
    LIFE_EVENTS ||--o{ PSYCHOLOGICAL_PROFILES : categorizes
```

The MongoDB six-collection model preserves those entities. The two-collection
model embeds health metrics and the occupation label in each person document,
and medication and event labels in each psychological profile. The one-collection
model embeds that profile in the person document as well.

Unique indexes protect imported entity identifiers. Schema validators check types,
required fields, categories, and numeric ranges. MongoDB references are checked by
the preparation pipeline and cross-model integration checks; they are not foreign keys.
The Python driver creates validators and indexes before loading each collection.

The aggregation builder projects the three models into the same logical snapshot
shape before answering each question. This makes equivalence explicit, but is not
a claim that the pipelines are optimal for every production workload. In particular,
the normalized model may join fields a particular question does not strictly need.
