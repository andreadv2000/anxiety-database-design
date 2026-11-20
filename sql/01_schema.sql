CREATE TABLE IF NOT EXISTS occupations (
 occupation_id INT PRIMARY KEY, occupation VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS medications (
 medication_id INT PRIMARY KEY, medication VARCHAR(3) NOT NULL UNIQUE,
 CHECK (medication IN ('Yes','No'))
);
CREATE TABLE IF NOT EXISTS life_events (
 event_id INT PRIMARY KEY, life_event VARCHAR(3) NOT NULL UNIQUE,
 CHECK (life_event IN ('Yes','No'))
);
CREATE TABLE IF NOT EXISTS persons (
 person_id INT PRIMARY KEY, age INT NOT NULL, gender VARCHAR(10) NOT NULL,
 occupation_id INT NOT NULL,
 FOREIGN KEY (occupation_id) REFERENCES occupations(occupation_id),
 CHECK (age BETWEEN 0 AND 120), CHECK (gender IN ('Male','Female','Other'))
);
CREATE TABLE IF NOT EXISTS health_metrics (
 person_id INT PRIMARY KEY,
 sleep_hours DOUBLE NOT NULL, physical_activity DOUBLE NOT NULL,
 caffeine_intake INT NOT NULL, alcohol_consumption INT NOT NULL,
 smoking VARCHAR(3) NOT NULL, heart_rate INT NOT NULL, breathing_rate INT NOT NULL,
 sweating_level INT NOT NULL, dizziness VARCHAR(3) NOT NULL,
 FOREIGN KEY (person_id) REFERENCES persons(person_id),
 CHECK (sleep_hours BETWEEN 0 AND 24), CHECK (physical_activity BETWEEN 0 AND 168),
 CHECK (caffeine_intake BETWEEN 0 AND 1000), CHECK (alcohol_consumption BETWEEN 0 AND 30),
 CHECK (smoking IN ('Yes','No')), CHECK (dizziness IN ('Yes','No')),
 CHECK (heart_rate BETWEEN 30 AND 200), CHECK (breathing_rate BETWEEN 10 AND 40),
 CHECK (sweating_level BETWEEN 0 AND 5)
);
CREATE TABLE IF NOT EXISTS psychological_profiles (
 person_id INT PRIMARY KEY, stress_level INT NOT NULL, anxiety_level DOUBLE NOT NULL,
 family_history VARCHAR(3) NOT NULL, therapy_sessions INT NOT NULL,
 diet_quality INT NOT NULL, medication_id INT NOT NULL, event_id INT NOT NULL,
 FOREIGN KEY (person_id) REFERENCES persons(person_id),
 FOREIGN KEY (medication_id) REFERENCES medications(medication_id),
 FOREIGN KEY (event_id) REFERENCES life_events(event_id),
 CHECK (stress_level BETWEEN 0 AND 10), CHECK (anxiety_level BETWEEN 0 AND 10),
 CHECK (family_history IN ('Yes','No')), CHECK (therapy_sessions BETWEEN 0 AND 100),
 CHECK (diet_quality BETWEEN 1 AND 10)
);
-- One snapshot per person. Repeated measurements require a different primary key.
CREATE OR REPLACE VIEW person_snapshot AS
SELECT p.person_id, p.age, p.gender, o.occupation,
 h.sleep_hours, h.physical_activity, h.caffeine_intake, h.alcohol_consumption,
 h.smoking, h.heart_rate, h.breathing_rate, h.sweating_level, h.dizziness,
 s.stress_level, s.anxiety_level, s.family_history, s.therapy_sessions,
 s.diet_quality, m.medication, e.life_event
FROM persons p
JOIN occupations o USING (occupation_id)
JOIN health_metrics h USING (person_id)
JOIN psychological_profiles s USING (person_id)
JOIN medications m USING (medication_id)
JOIN life_events e USING (event_id);
