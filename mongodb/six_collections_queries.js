// Run after scripts/run_project.py has populated the databases.
const database = db.getSiblingDB("anxiety_portfolio_six_collections");

// Q01
print("Q01");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "anxiety_level": {
        "$gte": 8
      }
    }
  },
  {
    "$group": {
      "_id": "$gender",
      "num_people": {
        "$sum": 1
      },
      "avg_age": {
        "$avg": "$age"
      },
      "min_age": {
        "$min": "$age"
      },
      "max_age": {
        "$max": "$age"
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "gender": "$_id",
      "num_people": 1,
      "avg_age": 1,
      "min_age": 1,
      "max_age": 1
    }
  },
  {
    "$match": {
      "avg_age": {
        "$gt": 0
      }
    }
  },
  {
    "$sort": {
      "avg_age": 1,
      "gender": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q02
print("Q02");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$group": {
      "_id": "$occupation",
      "avg_anxiety": {
        "$avg": "$anxiety_level"
      },
      "num_people": {
        "$sum": 1
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "occupation": "$_id",
      "avg_anxiety": 1,
      "num_people": 1
    }
  },
  {
    "$match": {
      "num_people": {
        "$gt": 1
      }
    }
  },
  {
    "$sort": {
      "avg_anxiety": -1,
      "occupation": 1
    }
  },
  {
    "$limit": 3
  }
], {allowDiskUse: true}).toArray());

// Q03
print("Q03");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "sleep_hours": {
        "$lt": 6
      },
      "anxiety_level": {
        "$gte": 7
      },
      "caffeine_intake": {
        "$gt": 400
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "sleep_hours": 1,
      "anxiety_level": 1,
      "caffeine_intake": 1
    }
  },
  {
    "$sort": {
      "person_id": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q04
print("Q04");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$facet": {
      "stats": [
        {
          "$match": {
            "physical_activity": {
              "$lt": 2
            },
            "anxiety_level": {
              "$gte": 8
            }
          }
        },
        {
          "$group": {
            "_id": null,
            "num_people": {
              "$sum": 1
            },
            "avg_anxiety": {
              "$avg": "$anxiety_level"
            },
            "max_activity": {
              "$max": "$physical_activity"
            }
          }
        },
        {
          "$project": {
            "_id": 0,
            "num_people": 1,
            "avg_anxiety": 1,
            "max_activity": 1
          }
        }
      ]
    }
  },
  {
    "$replaceWith": {
      "$ifNull": [
        {
          "$arrayElemAt": [
            "$stats",
            0
          ]
        },
        {
          "num_people": 0,
          "avg_anxiety": null,
          "max_activity": null
        }
      ]
    }
  }
], {allowDiskUse: true}).toArray());

// Q05
print("Q05");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$group": {
      "_id": "$diet_quality",
      "num_people": {
        "$sum": 1
      },
      "avg_anxiety": {
        "$avg": "$anxiety_level"
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "diet_quality": "$_id",
      "num_people": 1,
      "avg_anxiety": 1
    }
  },
  {
    "$match": {
      "avg_anxiety": {
        "$gt": 4
      }
    }
  },
  {
    "$sort": {
      "avg_anxiety": -1,
      "diet_quality": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q06
print("Q06");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "anxiety_level": {
        "$gt": 8
      },
      "stress_level": {
        "$gt": 8
      },
      "medication": "Yes"
    }
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "medication": 1,
      "anxiety_level": 1,
      "stress_level": 1,
      "total_level": {
        "$add": [
          "$anxiety_level",
          "$stress_level"
        ]
      }
    }
  },
  {
    "$sort": {
      "total_level": -1,
      "person_id": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q07
print("Q07");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$set": {
      "total_level": {
        "$add": [
          "$anxiety_level",
          "$stress_level"
        ]
      }
    }
  },
  {
    "$setWindowFields": {
      "output": {
        "population_mean": {
          "$avg": "$total_level",
          "window": {
            "documents": [
              "unbounded",
              "unbounded"
            ]
          }
        }
      }
    }
  },
  {
    "$match": {
      "$expr": {
        "$gt": [
          "$total_level",
          "$population_mean"
        ]
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "anxiety_level": 1,
      "stress_level": 1,
      "total_level": 1
    }
  },
  {
    "$sort": {
      "person_id": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q08
print("Q08");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$group": {
      "_id": "$occupation",
      "num_people": {
        "$sum": 1
      },
      "avg_caffeine": {
        "$avg": "$caffeine_intake"
      },
      "avg_stress": {
        "$avg": "$stress_level"
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "occupation": "$_id",
      "num_people": 1,
      "avg_caffeine": 1,
      "avg_stress": 1
    }
  },
  {
    "$match": {
      "num_people": {
        "$gt": 1
      }
    }
  },
  {
    "$sort": {
      "occupation": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q09
print("Q09");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "anxiety_level": {
        "$gt": 6
      },
      "sweating_level": {
        "$lte": 2
      },
      "heart_rate": {
        "$gte": 60,
        "$lte": 100
      },
      "dizziness": "No"
    }
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "anxiety_level": 1,
      "heart_rate": 1
    }
  },
  {
    "$sort": {
      "anxiety_level": -1,
      "person_id": 1
    }
  },
  {
    "$limit": 20
  }
], {allowDiskUse: true}).toArray());

// Q10
print("Q10");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "smoking": "No"
    }
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "smoking": 1,
      "stress_level": 1,
      "anxiety_level": 1,
      "total_score": {
        "$add": [
          "$anxiety_level",
          "$stress_level"
        ]
      }
    }
  },
  {
    "$sort": {
      "total_score": -1,
      "person_id": 1
    }
  },
  {
    "$limit": 10
  }
], {allowDiskUse: true}).toArray());

// Q11
print("Q11");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "occupation": {
        "$regex": "ist"
      }
    }
  },
  {
    "$group": {
      "_id": {
        "gender": "$gender",
        "occupation": "$occupation",
        "double_stress": {
          "$multiply": [
            "$stress_level",
            2
          ]
        }
      }
    }
  },
  {
    "$replaceWith": "$_id"
  },
  {
    "$sort": {
      "double_stress": 1,
      "gender": 1,
      "occupation": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q12
print("Q12");
printjson(database.psychological_profiles.aggregate([
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "stress_level": "$stress_level"
    }
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "let": {
        "id": "$person_id",
        "stress": "$stress_level"
      },
      "pipeline": [
        {
          "$match": {
            "$expr": {
              "$and": [
                {
                  "$eq": [
                    "$stress_level",
                    "$$stress"
                  ]
                },
                {
                  "$gt": [
                    "$person_id",
                    "$$id"
                  ]
                }
              ]
            }
          }
        },
        {
          "$sort": {
            "person_id": 1
          }
        },
        {
          "$limit": 100
        },
        {
          "$project": {
            "_id": 0,
            "person_id": 1
          }
        }
      ],
      "as": "pairs"
    }
  },
  {
    "$unwind": "$pairs"
  },
  {
    "$project": {
      "_id": 0,
      "stress_level": 1,
      "person_a": "$person_id",
      "person_b": "$pairs.person_id"
    }
  },
  {
    "$sort": {
      "person_a": 1,
      "person_b": 1
    }
  },
  {
    "$limit": 100
  }
], {allowDiskUse: true}).toArray());

// Q13
print("Q13");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "smoking": "No"
    }
  },
  {
    "$group": {
      "_id": "$occupation",
      "num_people": {
        "$sum": 1
      },
      "avg_caffeine": {
        "$avg": "$caffeine_intake"
      },
      "avg_stress": {
        "$avg": "$stress_level"
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "occupation": "$_id",
      "num_people": 1,
      "avg_caffeine": 1,
      "avg_stress": 1
    }
  },
  {
    "$sort": {
      "avg_stress": -1,
      "occupation": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q14
print("Q14");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "alcohol_consumption": {
        "$gt": 5
      }
    }
  },
  {
    "$set": {
      "adjusted_caffeine": {
        "$multiply": [
          "$caffeine_intake",
          1.5
        ]
      },
      "sort_score": {
        "$add": [
          "$anxiety_level",
          {
            "$multiply": [
              "$caffeine_intake",
              1.5
            ]
          }
        ]
      }
    }
  },
  {
    "$sort": {
      "sort_score": -1,
      "person_id": 1
    }
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "anxiety_level": 1,
      "caffeine_intake": 1,
      "adjusted_caffeine": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q15
print("Q15");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$facet": {
      "young": [
        {
          "$match": {
            "age": {
              "$lte": 25
            }
          }
        },
        {
          "$project": {
            "_id": 0,
            "person_id": 1,
            "metric": {
              "$literal": "age"
            },
            "value": "$age"
          }
        }
      ],
      "active": [
        {
          "$match": {
            "physical_activity": {
              "$gt": 10
            }
          }
        },
        {
          "$project": {
            "_id": 0,
            "person_id": 1,
            "metric": {
              "$literal": "physical_activity"
            },
            "value": "$physical_activity"
          }
        }
      ]
    }
  },
  {
    "$project": {
      "rows": {
        "$concatArrays": [
          "$young",
          "$active"
        ]
      }
    }
  },
  {
    "$unwind": "$rows"
  },
  {
    "$replaceWith": "$rows"
  },
  {
    "$sort": {
      "person_id": 1,
      "metric": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q16
print("Q16");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$match": {
      "therapy_sessions": {
        "$gt": 0
      },
      "life_event": "Yes"
    }
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "therapy_sessions": 1,
      "life_event": 1,
      "anxiety_level": 1,
      "stress_level": 1,
      "total_score": {
        "$add": [
          "$anxiety_level",
          "$stress_level"
        ]
      }
    }
  },
  {
    "$sort": {
      "person_id": 1
    }
  }
], {allowDiskUse: true}).toArray());

// Q17
print("Q17");
printjson(database.persons.aggregate([
  {
    "$lookup": {
      "from": "occupations",
      "localField": "occupation_id",
      "foreignField": "occupation_id",
      "as": "occupation_doc"
    }
  },
  {
    "$unwind": "$occupation_doc"
  },
  {
    "$lookup": {
      "from": "health_metrics",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "health_doc"
    }
  },
  {
    "$unwind": "$health_doc"
  },
  {
    "$lookup": {
      "from": "psychological_profiles",
      "localField": "person_id",
      "foreignField": "person_id",
      "as": "profile_doc"
    }
  },
  {
    "$unwind": "$profile_doc"
  },
  {
    "$lookup": {
      "from": "medications",
      "localField": "profile_doc.medication_id",
      "foreignField": "medication_id",
      "as": "medication_doc"
    }
  },
  {
    "$unwind": "$medication_doc"
  },
  {
    "$lookup": {
      "from": "life_events",
      "localField": "profile_doc.event_id",
      "foreignField": "event_id",
      "as": "event_doc"
    }
  },
  {
    "$unwind": "$event_doc"
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "age": 1,
      "gender": 1,
      "occupation": "$occupation_doc.occupation",
      "medication": "$medication_doc.medication",
      "life_event": "$event_doc.life_event",
      "sleep_hours": "$health_doc.sleep_hours",
      "physical_activity": "$health_doc.physical_activity",
      "caffeine_intake": "$health_doc.caffeine_intake",
      "alcohol_consumption": "$health_doc.alcohol_consumption",
      "smoking": "$health_doc.smoking",
      "heart_rate": "$health_doc.heart_rate",
      "breathing_rate": "$health_doc.breathing_rate",
      "sweating_level": "$health_doc.sweating_level",
      "dizziness": "$health_doc.dizziness",
      "stress_level": "$profile_doc.stress_level",
      "anxiety_level": "$profile_doc.anxiety_level",
      "family_history": "$profile_doc.family_history",
      "therapy_sessions": "$profile_doc.therapy_sessions",
      "diet_quality": "$profile_doc.diet_quality"
    }
  },
  {
    "$setWindowFields": {
      "output": {
        "population_mean": {
          "$avg": "$therapy_sessions",
          "window": {
            "documents": [
              "unbounded",
              "unbounded"
            ]
          }
        }
      }
    }
  },
  {
    "$match": {
      "$expr": {
        "$gt": [
          "$therapy_sessions",
          "$population_mean"
        ]
      }
    }
  },
  {
    "$project": {
      "_id": 0,
      "person_id": 1,
      "therapy_sessions": 1,
      "anxiety_level": 1
    }
  },
  {
    "$sort": {
      "person_id": 1
    }
  }
], {allowDiskUse: true}).toArray());
