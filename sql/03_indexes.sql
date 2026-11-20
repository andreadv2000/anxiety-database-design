-- Primary keys already index person_id. Do not duplicate those indexes.
CREATE INDEX idx_profile_anxiety ON psychological_profiles(anxiety_level, person_id);
CREATE INDEX idx_profile_stress_person ON psychological_profiles(stress_level, person_id);
CREATE INDEX idx_health_sleep_caffeine ON health_metrics(sleep_hours, caffeine_intake, person_id);
CREATE INDEX idx_health_smoking ON health_metrics(smoking, person_id);
CREATE INDEX idx_person_age ON persons(age, person_id);
-- This file is applied only once by the runner after rebuilding its own tables.
-- A view is a logical abstraction, not evidence of precomputed joins or a speedup.
