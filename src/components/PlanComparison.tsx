import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { CourseCardProps } from "./CourseCard";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface Estimate {
  studyHours: string;
  classDays: string[];
  noFixedDays: boolean;
  peakWeek: string;
  extraHours: string;
}

const blankEstimate: Estimate = {
  studyHours: "",
  classDays: [],
  noFixedDays: false,
  peakWeek: "",
  extraHours: "",
};

function readNumber(value: string, min: number, max: number) {
  const number = Number(value);
  return value !== "" && number >= min && number <= max ? number : null;
}

const formatHours = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

function summarize(courses: CourseCardProps[], estimates: Record<string, Estimate>) {
  const units = courses.reduce((total, course) => total + course.units, 0);
  if (courses.length === 0) {
    return { units, weekly: "—", peak: "—", days: "—" };
  }

  let weeklyHours = 0;
  let knownHours = 0;
  let knownSchedules = 0;
  const classDays = new Set<string>();
  const peakWeeks = new Map<number, number>();

  for (const { id } of courses) {
    const estimate = estimates[id] ?? blankEstimate;
    const hours = readNumber(estimate.studyHours, 0, 168);
    if (hours !== null) {
      weeklyHours += hours;
      knownHours++;
    }
    if (estimate.noFixedDays || estimate.classDays.length > 0) {
      knownSchedules++;
      estimate.classDays.forEach((day) => classDays.add(day));
    }
    const week = readNumber(estimate.peakWeek, 1, 52);
    const extra = readNumber(estimate.extraHours, 0, 168);
    if (week !== null && Number.isInteger(week) && extra !== null && extra > 0) {
      peakWeeks.set(week, (peakWeeks.get(week) ?? 0) + extra);
    }
  }

  const busiestHours = Math.max(0, ...peakWeeks.values());
  const busiestWeeks = [...peakWeeks]
    .filter(([, hours]) => hours === busiestHours)
    .map(([week]) => week)
    .sort((a, b) => a - b);
  const freeDays = weekdays.filter((day) => !classDays.has(day));

  let weekly = "Add study hours";
  if (knownHours === courses.length) {
    weekly = `${formatHours.format(weeklyHours)} h`;
  } else if (knownHours > 0) {
    weekly = `${formatHours.format(weeklyHours)} h (${knownHours} of ${courses.length} courses)`;
  }

  return {
    units,
    weekly,
    peak: busiestWeeks.length
      ? `${busiestWeeks.length === 1 ? "Week" : "Weeks"} ${busiestWeeks.join(", ")} · +${formatHours.format(busiestHours)} h`
      : "No peak week entered",
    days: knownSchedules === courses.length
      ? `${freeDays.length}${freeDays.length ? ` · ${freeDays.join(", ")}` : ""}`
      : "Add class days",
  };
}

function EstimateFields({ course, estimate, onChange }: {
  course: CourseCardProps;
  estimate: Estimate;
  onChange: (change: Partial<Estimate>) => void;
}) {
  const invalidWeek = estimate.peakWeek !== "" &&
    !Number.isInteger(readNumber(estimate.peakWeek, 1, 52));
  const incompletePeak = (estimate.peakWeek === "") !== (estimate.extraHours === "");

  return (
    <fieldset className="estimate-fields">
      <legend>{course.title} <span>{course.code}</span></legend>
      <div className="estimate-numbers">
        <label>
          Study hours per week
          <input type="number" min="0" max="168" step="any" value={estimate.studyHours}
            onChange={(event) => onChange({ studyHours: event.target.value })} />
        </label>
        <label>
          Peak week
          <input type="number" min="1" max="52" step="1" value={estimate.peakWeek}
            onChange={(event) => onChange({ peakWeek: event.target.value })}
            aria-invalid={invalidWeek || undefined} />
        </label>
        <label>
          Extra hours that week
          <input type="number" min="0" max="168" step="any" value={estimate.extraHours}
            onChange={(event) => onChange({ extraHours: event.target.value })} />
        </label>
      </div>
      {incompletePeak && <p className="estimate-hint">Enter a week number and extra hours to include this peak.</p>}
      <div className="estimate-days" role="group" aria-label="Class days">
        <span>Class days</span>
        <div className="weekday-options">
          {weekdays.map((day) => (
            <label key={day} className="weekday-option">
              <input type="checkbox" checked={estimate.classDays.includes(day)} disabled={estimate.noFixedDays}
                onChange={(event) => onChange({
                  classDays: event.target.checked
                    ? [...estimate.classDays, day]
                    : estimate.classDays.filter((classDay) => classDay !== day),
                })} />
              {day}
            </label>
          ))}
        </div>
        <label className="no-class-days">
          <input type="checkbox" checked={estimate.noFixedDays}
            onChange={(event) => onChange({ noFixedDays: event.target.checked, classDays: [] })} />
          No fixed class days
        </label>
      </div>
    </fieldset>
  );
}

export default function PlanComparison({ courses, planA, planB }: {
  courses: CourseCardProps[];
  planA: CourseCardProps[];
  planB: CourseCardProps[];
}) {
  const [estimates, setEstimates] = useState<Record<string, Estimate>>({});
  const a = summarize(planA, estimates);
  const b = summarize(planB, estimates);
  const rows = [
    { label: "Units", a: a.units, b: b.units },
    { label: "Weekly study", a: a.weekly, b: b.weekly },
    { label: "Busiest recorded week", a: a.peak, b: b.peak },
    { label: "Days without class", a: a.days, b: b.days },
  ];
  const onlyInA = planA.filter(({ id }) => !planB.some((course) => course.id === id));
  const onlyInB = planB.filter(({ id }) => !planA.some((course) => course.id === id));

  return (
    <section className="comparison" id="compare-plans" aria-labelledby="comparison-title" tabIndex={-1}>
      <div className="comparison-heading">
        <CalendarDays size={21} aria-hidden="true" />
        <h2 id="comparison-title">Compare plans</h2>
        <a className="compare-link" href="#plan-picker">Edit plans</a>
      </div>
      <table className="comparison-table" aria-labelledby="comparison-title">
        <colgroup><col className="metric-col" /><col /><col /></colgroup>
        <thead>
          <tr><th scope="col">Metric</th><th scope="col" className="plan-a">Plan A</th><th scope="col" className="plan-b">Plan B</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}><th scope="row">{row.label}</th><td>{row.a}</td><td>{row.b}</td></tr>
          ))}
        </tbody>
      </table>

      <div className="course-differences">
        <h3>Course differences</h3>
        {onlyInA.length === 0 && onlyInB.length === 0 ? (
          <p>{planA.length ? "Both plans include the same courses." : "Add courses to each plan to see what changes."}</p>
        ) : (
          <div className="difference-grid">
            <div className="difference-plan plan-a">
              <h4>Only in Plan A</h4>
              {onlyInA.length ? <ul>{onlyInA.map((course) => <li key={course.id}>{course.title}</li>)}</ul> : <p>None</p>}
            </div>
            <div className="difference-plan plan-b">
              <h4>Only in Plan B</h4>
              {onlyInB.length ? <ul>{onlyInB.map((course) => <li key={course.id}>{course.title}</li>)}</ul> : <p>None</p>}
            </div>
          </div>
        )}
      </div>

      <details className="estimate-editor">
        <summary>Edit workload estimates <ChevronDown size={17} aria-hidden="true" /></summary>
        <p>Estimates are optional and apply to both plans. Add a peak week and its extra study hours to see where heavy weeks overlap.</p>
        {courses.map((course) => (
          <EstimateFields key={course.id} course={course} estimate={estimates[course.id] ?? blankEstimate}
            onChange={(change) => setEstimates((current) => ({
              ...current,
              [course.id]: { ...blankEstimate, ...current[course.id], ...change },
            }))} />
        ))}
      </details>
    </section>
  );
}
