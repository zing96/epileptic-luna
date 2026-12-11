# Epilepsy Journal

The first iteration of a seizure-care product. It is a structured journal for logging seizure events and medications, with a printable report for a clinician. It is an unfinished prototype.

The second iteration, which moves from logging to pattern analysis, is the [AI Seizure Event Tracker](https://github.com/zing96/pixel-perfect-render-6973).

Live prototype: https://journal.gavinz.work (an account is required to view data)

## What it does

- Monthly calendar where each day can hold seizure notes (time, duration, type, triggers), with days that have activity marked.
- Medication management with current and historical lists: drug, dosage, frequency, start and optional end date, and side effects.
- CSV import for existing seizure records.
- A summary view and printable report intended for a neurologist visit.
- Account sign-in with cloud persistence, so records sync across devices.

## How it relates to the tracker

The journal records events. The tracker adds timing capture, pattern analysis with cited evidence, and a vet report on top of that idea.

## Stack

React, TypeScript, Vite, Tailwind CSS, and Supabase for authentication and storage.

## Run locally

```sh
npm install
npm run dev
```

A Supabase project is required. See `src/integrations/supabase`.
