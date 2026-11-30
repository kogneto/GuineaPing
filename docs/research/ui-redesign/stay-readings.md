# How stayNights reads the local Clinics' stay wordings

Run 2026-11-30 over every distinct non-null `stay` in `/api/clinics` (30 wordings). Only used to order; never shown.

| Reading (nights) | Clinic's wording |
| --- | --- |
| 4 | 1 stay of 4 to 8 nights & 12 to 16 outpatient visits |
| 20 | 1 stay of 20 nights & 1 follow-up visit |
| 1 | Overnight |
| 16 | This study requires 12 outpatient visits (includes screening) plus 2 separate 8-night stays at our Phase 1 unit in Cincinnati, OH. |
| 2 | This study requires 6 outpatient visits, (includes screening) plus 1, 2-night stay at our Phase 1 unit in Cincinnati , OH. |
| 12 | This study includes 18 outpatient visits (includes screening) plus 4 separate 3-night stays at our Phase 1 unit in Cincinnati , OH. |
| 6 | This study requires four outpatient visits (includes screening) plus one separate 6-night stay at our Phase 1 unit in Cincinnati, OH. |
| 4 | This study requires 16 outpatient visits (includes screening) plus one separate 4-night stay at our Phase 1 unit in Cincinnati, OH. |
| (null) | 5 return visits |
| 24 | 1 Screening visit, 1 Stay of 24 nights, 1 Outpatient visit |
| 7 | 1 Screening visit, 1 Stay of 7 nights, 4 Outpatient visits |
| 27 | 1 Screening visit, 1 Stay of 27 nights, 1 Outpatient visit |
| 4 | 1 Screening visit, 1 Stay of 4 nights, 2 Outpatient visits, 1 Phone call |
| 5 | 1 Screening visit, 1 Stay of 5 nights, 1 Outpatient visit |
| 7 | 1 Screening visit, 1 in-house stay of 8 Days / 7 Nights and 7 follow-up visits |
| 5 | 1 screening visit, 1 in-house stay of 4 days/3 nights, 1 in-house stay of 3 days/2 nights, 2 follow-up phone calls, 25 in-person follow-up visits |
| (null) | 1 pre-screening visit |
| (null) | 1 screening visit up to 3 in-house stays of up-to 6 Days / 5 nights and 2 follow-ups visit and 11 phone calls |
| 15 | 2 screening visits, 1 in-house stay of 16-days/15-nights, and 13 outpatient visits |
| 4 | Part 1: This study will include 1 inpatient stay of 5 days/4 nights, and 15 follow-up visits |
| 17 | This study will include an inpatient period of 18 days/17 nights with a phone call on Day 28 |
| (null) | This study will include a 5 Day inpatient stay with 19 outpatient visits |
| 15 | 15 OVERNIGHTS AND 4 OUTPATIENT VISITS- 4 OUTPATIENT VISITS- 1 PHONE CALL |
| 7 | Screening visit, 7-Night Stay |
| 58 | 7 stays totaling 58 nights & 25-27 out-patient visits |
| 5 | The study includes 1 overnight stay (5 nights) and 1 return visit. |
| 4 | The study includes 1 overnight stay (4 nights) and 1 return visit. |
| (null) | Up to 10 months |
| (null) | Up to 7 weeks |
| (null) | Up to 88 days |
Doubts left as null on purpose: the "up to 3 in-house stays of up-to 6 Days / 5 nights" wording (a most, not a count), and every wording that gives only days, months, weeks or visits.
