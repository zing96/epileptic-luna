# Seizure Care Journal

> Role: Act as a Senior Full-Stack Developer and UI/UX Designer specializing in healthcare applications.

> Task: Build a high-performance, responsive React web app using Tailwind CSS for an "Epilepsy Management Journal."

> Core Features:

>  * Monthly Calendar Dashboard: >    - Use a clean, interactive calendar interface.

>    * Users should be able to click any date to add "Seizure Notes" (Time, Duration, Type, Triggers).

>    * Visually mark days with seizure activity using a distinct color (e.g., a soft red dot).

>  * Medication Management System: >    - Create a CRUD (Create, Read, Update, Delete) system for medications.

>    * Fields needed: Drug Name, Dosage (mg), Frequency (e.g., BID), Start Date, and an optional "End Date."

>    * Include a "Side Effects" text field for each medication.

>    * Display "Current Medications" and "Historical Medications" in separate, organized lists.

>  * The "Neurologist View" (Summary Dashboard):

>    * A compact, read-only summary section at the top.

>    * Display key stats: "Days Seizure Free," "Seizures in last 30 days," and a "Current Meds" overview.

>    * Include a simple line chart (using Recharts or similar) showing seizure frequency over the last 3 months.

>  * Export Functionality: >    - Add a button to "Generate Report" that formats all the above data into a clean, printable layout.

> Technical Specifics:

>  * Framework: React with Vite.

>  * Styling: Tailwind CSS with a "Medical/Calm" aesthetic (use soft blues, greys, and plenty of whitespace).

>  * Icons: Use Lucide-React for intuitive navigation icons.

>  * Data Persistence: For now, use localStorage to save data so it persists on my browser, but structure the code so I can easily swap in a real database (like Supabase) later.

>  * Code Quality: Ensure the code is modular, with separate components for the Calendar, MedList, and Dashboard.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://epileptic-luna.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b3824efc-ff6d-4db4-b267-3214386c5e1b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
