"""MongoDB equivalents of the 17 SQL questions, using a common snapshot shape."""
from prepare_data import HEALTH, PROFILE

def source_collection(model):
    return 'people' if model == 'one_collection' else 'persons'

def snapshot(model):
    projection = {'_id': 0, 'person_id': 1, 'age': 1, 'gender': 1}
    stages = []
    if model == 'six_collections':
        for collection, local, foreign, alias in [
            ('occupations', 'occupation_id', 'occupation_id', 'occupation_doc'),
            ('health_metrics', 'person_id', 'person_id', 'health_doc'),
            ('psychological_profiles', 'person_id', 'person_id', 'profile_doc'),
        ]:
            stages += [{'$lookup': {'from': collection, 'localField': local, 'foreignField': foreign, 'as': alias}},
                       {'$unwind': '$'+alias}]
        for collection, local, foreign, alias in [
            ('medications', 'profile_doc.medication_id', 'medication_id', 'medication_doc'),
            ('life_events', 'profile_doc.event_id', 'event_id', 'event_doc'),
        ]:
            stages += [{'$lookup': {'from': collection, 'localField': local, 'foreignField': foreign, 'as': alias}},
                       {'$unwind': '$'+alias}]
        projection.update(occupation='$occupation_doc.occupation', medication='$medication_doc.medication',
                          life_event='$event_doc.life_event')
        health, profile = 'health_doc', 'profile_doc'
    else:
        projection['occupation'] = 1
        health = 'health_metrics'
        profile = 'psychological_profile'
        if model == 'two_collections':
            stages += [{'$lookup': {'from': 'psychological_profiles', 'localField': 'person_id',
                                   'foreignField': 'person_id', 'as': 'profile_doc'}},
                       {'$unwind': '$profile_doc'}]
            profile = 'profile_doc'
        projection.update(medication=f'${profile}.medication', life_event=f'${profile}.life_event')
    projection.update({k: f'${health}.{k}' for k in HEALTH})
    projection.update({k: f'${profile}.{k}' for k in PROFILE})
    return stages + [{'$project': projection}]

def project(*fields, **derived):
    return {'$project': {'_id': 0, **{f: 1 for f in fields}, **derived}}

def grouped(key, **metrics):
    return [{'$group': {'_id': '$'+key, **metrics}},
            {'$project': {'_id': 0, key: '$_id', **{f: 1 for f in metrics}}}]

def pipeline(model, number):
    total = {'$add': ['$anxiety_level', '$stress_level']}
    base = snapshot(model)
    if number == 1:
        tail = [{'$match': {'anxiety_level': {'$gte': 8}}}] + grouped('gender',
            num_people={'$sum': 1}, avg_age={'$avg': '$age'}, min_age={'$min': '$age'}, max_age={'$max': '$age'})
        tail += [{'$match': {'avg_age': {'$gt': 0}}}, {'$sort': {'avg_age': 1, 'gender': 1}}]
    elif number == 2:
        tail = grouped('occupation', avg_anxiety={'$avg': '$anxiety_level'}, num_people={'$sum': 1})
        tail += [{'$match': {'num_people': {'$gt': 1}}}, {'$sort': {'avg_anxiety': -1, 'occupation': 1}}, {'$limit': 3}]
    elif number == 3:
        tail = [{'$match': {'sleep_hours': {'$lt': 6}, 'anxiety_level': {'$gte': 7}, 'caffeine_intake': {'$gt': 400}}},
                project('person_id', 'sleep_hours', 'anxiety_level', 'caffeine_intake'), {'$sort': {'person_id': 1}}]
    elif number == 4:
        tail = [{'$facet': {'stats': [
            {'$match': {'physical_activity': {'$lt': 2}, 'anxiety_level': {'$gte': 8}}},
            {'$group': {'_id': None, 'num_people': {'$sum': 1}, 'avg_anxiety': {'$avg': '$anxiety_level'},
                        'max_activity': {'$max': '$physical_activity'}}},
            project('num_people', 'avg_anxiety', 'max_activity')]}},
            {'$replaceWith': {'$ifNull': [{'$arrayElemAt': ['$stats', 0]},
                            {'num_people': 0, 'avg_anxiety': None, 'max_activity': None}]}}]
    elif number == 5:
        tail = grouped('diet_quality', num_people={'$sum': 1}, avg_anxiety={'$avg': '$anxiety_level'})
        tail += [{'$match': {'avg_anxiety': {'$gt': 4}}}, {'$sort': {'avg_anxiety': -1, 'diet_quality': 1}}]
    elif number == 6:
        tail = [{'$match': {'anxiety_level': {'$gt': 8}, 'stress_level': {'$gt': 8}, 'medication': 'Yes'}},
                project('person_id', 'medication', 'anxiety_level', 'stress_level', total_level=total),
                {'$sort': {'total_level': -1, 'person_id': 1}}]
    elif number == 7:
        tail = [{'$set': {'total_level': total}},
                {'$setWindowFields': {'output': {'population_mean': {'$avg': '$total_level',
                                    'window': {'documents': ['unbounded', 'unbounded']}}}}},
                {'$match': {'$expr': {'$gt': ['$total_level', '$population_mean']}}},
                project('person_id', 'anxiety_level', 'stress_level', 'total_level'), {'$sort': {'person_id': 1}}]
    elif number in [8, 13]:
        tail = [{'$match': {'smoking': 'No'}}] if number == 13 else []
        tail += grouped('occupation', num_people={'$sum': 1}, avg_caffeine={'$avg': '$caffeine_intake'},
                        avg_stress={'$avg': '$stress_level'})
        if number == 8:
            tail += [{'$match': {'num_people': {'$gt': 1}}}, {'$sort': {'occupation': 1}}]
        else:
            tail += [{'$sort': {'avg_stress': -1, 'occupation': 1}}]
    elif number == 9:
        tail = [{'$match': {'anxiety_level': {'$gt': 6}, 'sweating_level': {'$lte': 2},
                           'heart_rate': {'$gte': 60, '$lte': 100}, 'dizziness': 'No'}},
                project('person_id', 'anxiety_level', 'heart_rate'),
                {'$sort': {'anxiety_level': -1, 'person_id': 1}}, {'$limit': 20}]
    elif number == 10:
        tail = [{'$match': {'smoking': 'No'}},
                project('person_id', 'smoking', 'stress_level', 'anxiety_level', total_score=total),
                {'$sort': {'total_score': -1, 'person_id': 1}}, {'$limit': 10}]
    elif number == 11:
        tail = [{'$match': {'occupation': {'$regex': 'ist'}}},
                {'$group': {'_id': {'gender': '$gender', 'occupation': '$occupation',
                                   'double_stress': {'$multiply': ['$stress_level', 2]}}}},
                {'$replaceWith': '$_id'}, {'$sort': {'double_stress': 1, 'gender': 1, 'occupation': 1}}]
    elif number == 12:
        collection = 'people' if model == 'one_collection' else 'psychological_profiles'
        stress = 'psychological_profile.stress_level' if model == 'one_collection' else 'stress_level'
        base = [{'$project': {'_id': 0, 'person_id': 1, 'stress_level': '$'+stress}}]
        tail = [{'$lookup': {'from': collection, 'let': {'id': '$person_id', 'stress': '$stress_level'},
                 'pipeline': [{'$match': {'$expr': {'$and': [
                     {'$eq': ['$'+stress, '$$stress']}, {'$gt': ['$person_id', '$$id']}]}}},
                     {'$sort': {'person_id': 1}}, {'$limit': 100}, project('person_id')], 'as': 'pairs'}},
                {'$unwind': '$pairs'}, project('stress_level', person_a='$person_id', person_b='$pairs.person_id'),
                {'$sort': {'person_a': 1, 'person_b': 1}}, {'$limit': 100}]
        return collection, base + tail
    elif number == 14:
        tail = [{'$match': {'alcohol_consumption': {'$gt': 5}}},
                {'$set': {'adjusted_caffeine': {'$multiply': ['$caffeine_intake', 1.5]},
                          'sort_score': {'$add': ['$anxiety_level', {'$multiply': ['$caffeine_intake', 1.5]}]}}},
                {'$sort': {'sort_score': -1, 'person_id': 1}},
                project('person_id', 'anxiety_level', 'caffeine_intake', 'adjusted_caffeine')]
    elif number == 15:
        tail = [{'$facet': {
            'young': [{'$match': {'age': {'$lte': 25}}}, project('person_id', metric={'$literal': 'age'}, value='$age')],
            'active': [{'$match': {'physical_activity': {'$gt': 10}}},
                       project('person_id', metric={'$literal': 'physical_activity'}, value='$physical_activity')]}},
            {'$project': {'rows': {'$concatArrays': ['$young', '$active']}}}, {'$unwind': '$rows'},
            {'$replaceWith': '$rows'}, {'$sort': {'person_id': 1, 'metric': 1}}]
    elif number == 16:
        tail = [{'$match': {'therapy_sessions': {'$gt': 0}, 'life_event': 'Yes'}},
                project('person_id', 'therapy_sessions', 'life_event', 'anxiety_level', 'stress_level', total_score=total),
                {'$sort': {'person_id': 1}}]
    elif number == 17:
        tail = [{'$setWindowFields': {'output': {'population_mean': {'$avg': '$therapy_sessions',
                                    'window': {'documents': ['unbounded', 'unbounded']}}}}},
                {'$match': {'$expr': {'$gt': ['$therapy_sessions', '$population_mean']}}},
                project('person_id', 'therapy_sessions', 'anxiety_level'), {'$sort': {'person_id': 1}}]
    else:
        raise ValueError('Query number must be between 1 and 17')
    return source_collection(model), base + tail
