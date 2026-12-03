# CourseTracker

A Next.js course load planner with a Microsoft-inspired interface. It includes four independent enrollment cards and an **Active load** panel with a unit goal, a progress meter, and a suggestion for the largest available course that fits the remaining units.

## Compare two plans

Use **Plan A** and **Plan B** above the catalog to edit two separate sets of courses. **Compare plans** shows each plan’s units and the courses unique to it. Expand **Edit workload estimates** to enter your typical weekly study hours, class days, and extra hours for a peak week. Estimates apply to both plans, and overlapping peaks add together. Selections and estimates last until you reload the page.

## Run the planner

Requires Node.js 20.9 or later.

```powershell
npm ci
npm run dev
```

Open [the course planner](http://localhost:3000/courses/). `npm run typecheck` checks TypeScript. `npm run build` creates the static site in `out/`.

## Course data and deployment

`src/app/courses/page.tsx` contains the four records from the lecture’s final slide. They total 12 units.

For Vercel, deploy the Next.js project as a production deployment and use `/courses/` in the submission URL. [Vercel deployment guide](https://vercel.com/docs/cli/deploy)

On the public URL, enroll in two cards, drop one, change the goal, and confirm that the totals and suggestions follow each change. Open the URL in a private window and repeat on a phone-sized viewport.

## Feature ideas

| Area | Ideas |
| --- | --- |
| Unit planning | Suggest a combination that reaches the goal exactly, show several ranked combinations, add minimum and maximum unit boundaries, or pin a required course while recalculating. |
| Catalog | Search by code or title, sort by units, filter by lecture or lab, flag prerequisites, or tag courses as required or elective. |
| Scheduling | Build a weekly timetable, flag overlapping classes, reserve commute or lunch time, show a finals calendar, or export class times to Outlook with an `.ics` file. These features need schedule data. |
| Workload | Estimate study hours and let the user edit each estimate, flag busy days, show workload by week, add personal difficulty ratings, or warn when deadlines cluster. |
| Degree progress | Show requirement coverage, track credits still needed, suggest prerequisites for future terms, or simulate deferring a course by one term. These features need a verified curriculum. |
| Planning workflow | Undo a change, save and name a plan locally, compare a saved plan with the current one, import a catalog from CSV, or share a plan through a link. |
| Presentation and access | Print a clean plan, export selected courses to CSV, highlight changes in a demo view, or add an optional dark theme and a compact view. |
