# Redesign brief, November 2026

The owner asked whether the whole app needs a refresh, said a total redesign might be in order,
and asked for lateral thinking. This is the brief every concept was drawn against. The critique it
builds on is `ui-critique-2026-11.md`, beside this file.

## What the app is, and who uses it

GuineaPing tells a small group of people, mostly healthy volunteers, about paid clinical research
they could take part in. It has two sources:

- **Openings**: entries on research Clinics' own lists of studies, read hourly, shown in the
  Clinic's own words (pay, dates, stay, who it's for). A Member can ask for a Push when a Clinic
  lists a new one.
- **Trials**: studies registered on ClinicalTrials.gov. A Member follows a Watch (a saved set of
  Search criteria); a New trial becomes an Alert in their Alert list and a Push.

It is a web app, used mostly on phones (a 375×812 screen with a bottom tab bar), installed to the
Home Screen so Pushes work. `CONTEXT.md` at the repo root is the glossary; its words are the
app's words.

## How it is actually used (live counts, 2026-11-30)

| | |
| --- | --- |
| Members | 2 |
| Members with a Device for Pushes | 1 (2 Devices) |
| Profiles with a ZIP code | 1 |
| Past studies recorded | 0 |
| Watches / Follows | 3 / 4, by 2 Members |
| Alerts ever created | 0 |
| Checks of ClinicalTrials.gov in 7 days | 177, which created no Alert |
| Openings listed now | 161, at 27 Clinics |
| Openings that left a list in 7 days | 28 |
| Clinic Pushes turned on | 7, by 1 Member |
| Openings set aside | 0 |
| Clinics taken off a list | 0 |

The app opens on Openings and that is where the content is. The tab bar gives Alerts and Watches
half its room, and they have produced nothing yet. The manifest still describes the app as
"Alerts when a new clinical trial matches a Watch you follow."

## The jobs a Member comes to do

1. **Scan what's new**: "What has appeared at Clinics I could get to, and is any of it worth my time?"
2. **Judge one**: "Is this Opening for me?" Pay, when, how long, how far, who it's for. Then open
   it at the Clinic.
3. **Keep track**: remember the ones worth a call, put aside the ones that aren't.
4. **Be told**: get a Push when a Clinic they care about lists something new, or a Watch finds a Trial.
5. **Know when they're free**: the waiting period after a study, by their own dates.
6. **Set up once**: where they live, how far they'd travel, their facts, their Devices.

## Hard facts about the data

Of the 161 live Openings:

- 146 say something about pay (a few only "TBD"); 15 say nothing.
- 33 give a date; 128 don't.
- 69 say anything about the stay; about 65 of those name nights or visits. 92 say nothing.
- 86 say "healthy" somewhere; the other 75 are a mix of patient studies and ones that don't say.
- All 27 Clinics have a distance once the Profile has a ZIP code.
- An Opening is the Clinic's wording, not structured data. Numbers read out of it (follow-up
  visits, a start day) are used only to filter or order, and are not shown.

A concept that leans on dates, stays or "healthy" must say what happens to the Openings that
don't give them.

## Rules already decided (the glossary and `docs/adr`)

A concept may break one of these only by saying so, as a decision for the owner.

- What a Clinic says is shown in its own words. GuineaPing doesn't rewrite it or show a figure it
  worked out.
- Nothing is hidden silently: a limit says how many it hides and how to see them.
- GuineaPing never says whether a Member qualifies. It puts the Member's own fact beside the
  study's rule.
- What a Member marks, follows or sets aside is theirs alone to see.
- Clinic sites are only read, hourly, and only those that don't forbid it. No new sources.
- Plain words, the glossary's terms.

## Already asked for, to carry into any direction

- A limit on distance for Openings.
- A "Best deal" order: nearest, shortest stay, fewest follow-ups, highest pay.
- An Alert's actions kept on screen.
- Page titles, focus on a page change, keeping one's place on Back.
- The faults in the critique: blocks above the content, long pages with actions at the foot,
  dense rows, no shared loading or failure pattern, loose type and spacing, two names for a thing.

## What a concept must say

- What it is, in a sentence, and its navigation.
- Each screen, and what is on the first 812px of it.
- How each of the six jobs is done, with the number of taps from opening the app.
- What it does with Openings that give no date, stay or pay.
- Which rule above it breaks, if any.
- What it takes away from today's app.
- How it could ship in slices while the live app keeps working.

## How concepts are judged

- Where the first real content sits on a 375×812 screen.
- Taps for each job.
- How much of the real data it can use, given the hard facts.
- Whether it can ship in slices.
- Whether it keeps the rules, and how good a case it makes where it breaks one.
- One judge's job is to refute.
