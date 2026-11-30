-- Local test states for the screen-by-screen critique. Local dev database only.
DELETE FROM alerts WHERE id LIKE 'crit-%';
DELETE FROM notes WHERE id LIKE 'crit-%';
DELETE FROM checks WHERE id LIKE 'crit-%';

-- An unread Alert with a full listing: summary, entry criteria with points to check, a Clinic, a nearest site.
INSERT INTO alerts (id, member_id, nct_id, trial, watch_names, created_at, read_at, via_private, pushed_at, mark, note, sent_by, update_text, updated_at)
SELECT 'crit-1', id, 'NCT07990001',
'{"nctId":"NCT07990001","title":"A Study of the Safety and Blood Levels of XR-204 in Healthy Adults After Single and Repeated Doses","summary":"This is a first-in-human study of XR-204, a tablet being developed for high cholesterol.\n\nThe study has two parts. In Part 1, participants stay in the clinic for 5 nights and get one dose. In Part 2, participants stay for 14 nights and get a dose each day. Blood samples are taken to measure how much of the drug is in the blood. The study team watches for side effects throughout.","firstPosted":"2026-11-20","status":"RECRUITING","phases":["PHASE1"],"kinds":["DRUG"],"conditions":["Healthy Volunteers","Hypercholesterolemia"],"sponsor":"Xenora Therapeutics","minimumAge":"18 Years","maximumAge":"55 Years","locations":["Madison, Wisconsin, United States","Dallas, Texas, United States"],"nearest":{"place":"Madison, Wisconsin","miles":3},"clinics":["fortrea-madison","fortrea-dallas"],"eligibility":{"sex":"ALL","healthyVolunteers":true,"criteria":"Inclusion Criteria:\n\n* Healthy men and women aged 18 to 55 years\n* Body mass index (BMI) between 18.5 and 32.0 kg/m2 and weight of at least 50 kg (110 lb)\n* Non-smokers who have not used nicotine-containing products for at least 3 months before screening\n* Able to stay in the clinic for the required nights\n\nExclusion Criteria:\n\n* Donation of blood or plasma within 56 days before the first dose\n* Participation in another clinical study within 30 days before the first dose\n* History of liver or kidney disease\n* Positive drug or alcohol test at screening or check-in"},"url":"https://clinicaltrials.gov/study/NCT07990001"}',
'["Drug studies near Boston","Devices and supplements near Boston"]', '2026-11-29T15:10:00Z', NULL, 0, '2026-11-29T15:10:05Z', NULL, NULL, NULL, NULL, NULL
FROM members LIMIT 1;

-- A read Alert that has since had an Update, so it is unread again and says what changed.
INSERT INTO alerts (id, member_id, nct_id, trial, watch_names, created_at, read_at, via_private, pushed_at, mark, note, sent_by, update_text, updated_at)
SELECT 'crit-2', id, 'NCT07990002',
'{"nctId":"NCT07990002","title":"Bioequivalence of Two Formulations of Semaglutide Injection in Healthy Participants","summary":"The study compares a new formulation with the marketed one.","firstPosted":"2026-10-28","status":"RECRUITING","phases":["PHASE1"],"kinds":["DRUG","BIOLOGICAL"],"conditions":["Healthy Volunteers"],"sponsor":"Northlake Pharma","minimumAge":"18 Years","maximumAge":"64 Years","locations":["Lincoln, Nebraska, United States"],"nearest":{"place":"Lincoln, Nebraska","miles":412},"clinics":["celerion-lincoln"],"eligibility":{"sex":"ALL","healthyVolunteers":true,"criteria":"Inclusion Criteria:\n\n* BMI 20 to 30 kg/m2\n\nExclusion Criteria:\n\n* Use of tobacco or nicotine in the last 6 months"},"url":"https://clinicaltrials.gov/study/NCT07990002"}',
'["Drug studies near Boston"]', '2026-11-12T09:00:00Z', NULL, 0, '2026-11-12T09:00:05Z', 'interested', 'Asked the clinic about dates on the 14th.', NULL, '["Now recruiting","New site within 50 miles: Madison, Wisconsin (3 mi)"]', '2026-11-28T18:30:00Z'
FROM members LIMIT 1;

-- A read Alert that another Member sent.
INSERT INTO alerts (id, member_id, nct_id, trial, watch_names, created_at, read_at, via_private, pushed_at, mark, note, sent_by, update_text, updated_at)
SELECT 'crit-3', id, 'NCT07990003',
'{"nctId":"NCT07990003","title":"Sleep and Memory in Adults Aged 50 and Over: An Observational Study","summary":"Participants wear a wrist device for two weeks and complete memory tests.","firstPosted":"2026-11-02","status":"NOT_YET_RECRUITING","phases":["NA"],"kinds":["OBSERVATIONAL"],"conditions":["Sleep","Memory"],"sponsor":"University Sleep Center","minimumAge":"50 Years","maximumAge":"","locations":["Boston, Massachusetts, United States"],"eligibility":{"sex":"ALL","healthyVolunteers":true,"criteria":"Inclusion Criteria:\n\n* Aged 50 or over"},"url":"https://clinicaltrials.gov/study/NCT07990003"}',
'[]', '2026-11-20T12:00:00Z', '2026-11-20T13:00:00Z', 0, '2026-11-20T12:00:05Z', NULL, NULL, 'pat@example.com', NULL, NULL
FROM members LIMIT 1;

UPDATE alerts SET mark = 'not_for_me' WHERE id = 'test-kind-1';
UPDATE alerts SET mark = 'interested' WHERE id = 'test-kind-2';

-- A note that hasn't been read.
INSERT INTO notes (id, member_id, message, created_at, read_at, announce, pushed_at)
SELECT 'crit-note-1', id, 'By your own dates, the waiting period after “Fortrea, October” ended today.', '2026-11-29T08:00:00Z', NULL, 0, NULL FROM members LIMIT 1;

-- The last good Check was three days ago, so the page says Checks are late.
INSERT INTO checks (id, started_at, finished_at, ok, since, watches_checked, alerts_created, error)
VALUES ('crit-check-1', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 days'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 days'), 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 days'), 2, 0, NULL);
