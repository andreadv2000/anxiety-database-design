# Data Dictionary

One row or document represents one person snapshot. Identifiers are generated
sequentially during preparation and do not identify real people in the public demo.

| Field | Type and unit |
| --- | --- |
| `person_id` | Integer snapshot identifier |
| `age` | Integer years |
| `gender` | Female, Male, or Other, matching coursework categories |
| `occupation` | Category label; separate dimension in the relational model |
| `sleep_hours` | Numeric hours per day |
| `physical_activity` | Numeric hours per week |
| `caffeine_intake` | Integer mg per day |
| `alcohol_consumption` | Integer drinks per week |
| `smoking` | Yes or No |
| `heart_rate` | Integer beats per minute |
| `breathing_rate` | Integer breaths per minute |
| `sweating_level` | Integer ordinal score |
| `dizziness` | Yes or No |
| `stress_level` | Integer score on the coursework scale |
| `anxiety_level` | Numeric score on the coursework scale |
| `family_history` | Yes or No for family history of anxiety |
| `therapy_sessions` | Integer sessions per month |
| `diet_quality` | Integer score on the coursework scale |
| `medication` | Yes or No |
| `life_event` | Yes or No for a recent major life event |

Ranges are database exercise constraints, not clinical definitions. No observation
dates are fabricated from the raw input. There are no names, contact details, or
student identifiers in generated data. The public generator samples fields independently;
patterns in those generated values do not support medical conclusions.
