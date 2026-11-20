-- Q01: Age statistics by gender for anxiety >= 8
SELECT gender, COUNT(*) AS num_people, AVG(age) AS avg_age, MIN(age) AS min_age, MAX(age) AS max_age
FROM person_snapshot
WHERE anxiety_level >= 8
GROUP BY gender
HAVING AVG(age) > 0
ORDER BY avg_age, gender;

-- Q02: Top three occupations by average anxiety
SELECT occupation, AVG(anxiety_level) AS avg_anxiety, COUNT(*) AS num_people
FROM person_snapshot
GROUP BY occupation
HAVING COUNT(*) > 1
ORDER BY avg_anxiety DESC, occupation
LIMIT 3;

-- Q03: Low sleep, high anxiety and high caffeine
SELECT person_id, sleep_hours, anxiety_level, caffeine_intake
FROM person_snapshot
WHERE sleep_hours < 6 AND anxiety_level >= 7 AND caffeine_intake > 400
ORDER BY person_id;

-- Q04: Low physical activity and high anxiety
SELECT COUNT(*) AS num_people, AVG(anxiety_level) AS avg_anxiety, MAX(physical_activity) AS max_activity
FROM person_snapshot
WHERE physical_activity < 2 AND anxiety_level >= 8;

-- Q05: Average anxiety by diet quality
SELECT diet_quality, COUNT(*) AS num_people, AVG(anxiety_level) AS avg_anxiety
FROM person_snapshot
GROUP BY diet_quality
HAVING AVG(anxiety_level) > 4
ORDER BY avg_anxiety DESC, diet_quality;

-- Q06: High anxiety and stress with medication
SELECT person_id, medication, anxiety_level, stress_level, anxiety_level + stress_level AS total_level
FROM person_snapshot
WHERE anxiety_level > 8 AND stress_level > 8 AND medication = 'Yes'
ORDER BY total_level DESC, person_id;

-- Q07: Combined anxiety and stress above the population mean
SELECT person_id, anxiety_level, stress_level, anxiety_level + stress_level AS total_level
FROM person_snapshot
WHERE anxiety_level + stress_level > (SELECT AVG(anxiety_level + stress_level)
FROM psychological_profiles)
ORDER BY person_id;

-- Q08: Caffeine and stress by occupation
SELECT occupation, COUNT(*) AS num_people, AVG(caffeine_intake) AS avg_caffeine, AVG(stress_level) AS avg_stress
FROM person_snapshot
GROUP BY occupation
HAVING COUNT(*) > 1
ORDER BY occupation;

-- Q09: Anxiety with no dizziness and selected physical symptoms
SELECT person_id, anxiety_level, heart_rate
FROM person_snapshot
WHERE anxiety_level > 6 AND sweating_level <= 2 AND heart_rate BETWEEN 60 AND 100 AND dizziness = 'No'
ORDER BY anxiety_level DESC, person_id
LIMIT 20;

-- Q10: Top ten non-smokers by combined stress and anxiety
SELECT person_id, smoking, stress_level, anxiety_level, stress_level + anxiety_level AS total_score
FROM person_snapshot
WHERE smoking = 'No'
ORDER BY total_score DESC, person_id
LIMIT 10;

-- Q11: Distinct gender occupation and doubled stress for occupations containing ist
SELECT DISTINCT gender, occupation, stress_level * 2 AS double_stress
FROM person_snapshot
WHERE occupation LIKE '%ist%'
ORDER BY double_stress, gender, occupation;

-- Q12: First 100 distinct unordered pairs with equal stress
SELECT a.person_id AS person_a, b.person_id AS person_b, a.stress_level
FROM psychological_profiles a
JOIN psychological_profiles b ON a.stress_level = b.stress_level AND a.person_id < b.person_id
ORDER BY person_a, person_b
LIMIT 100;

-- Q13: Caffeine and stress by occupation among non-smokers
SELECT occupation, COUNT(*) AS num_people, AVG(caffeine_intake) AS avg_caffeine, AVG(stress_level) AS avg_stress
FROM person_snapshot
WHERE smoking = 'No'
GROUP BY occupation
ORDER BY avg_stress DESC, occupation;

-- Q14: High alcohol consumption with adjusted caffeine
SELECT person_id, anxiety_level, caffeine_intake, caffeine_intake * 1.5 AS adjusted_caffeine
FROM person_snapshot
WHERE alcohol_consumption > 5
ORDER BY anxiety_level + caffeine_intake * 1.5 DESC, person_id;

-- Q15: Young or physically active people with explicit typed output
SELECT person_id, 'age' AS metric, age AS value
FROM persons
WHERE age <= 25
UNION SELECT person_id, 'physical_activity' AS metric, physical_activity AS value
FROM health_metrics
WHERE physical_activity > 10
ORDER BY person_id, metric;

-- Q16: Therapy participants who experienced a major life event
SELECT person_id, therapy_sessions, life_event, anxiety_level, stress_level, anxiety_level + stress_level AS total_score
FROM person_snapshot
WHERE therapy_sessions > 0 AND life_event = 'Yes'
ORDER BY person_id;

-- Q17: Therapy attendance above the population mean
SELECT person_id, therapy_sessions, anxiety_level
FROM psychological_profiles
WHERE therapy_sessions > (SELECT AVG(therapy_sessions)
FROM psychological_profiles)
ORDER BY person_id;
