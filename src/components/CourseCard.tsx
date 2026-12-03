"use client";

import { BookOpen, Check, ChartNoAxesColumnIncreasing, Lightbulb, Plus } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";

interface CourseCardProps {
  id: string;
  code: string;
  title: string;
  units: number;
}

const EnrollmentContext = createContext<(id: string, enrolled: boolean) => void>(() => {});
const unitLabel = (units: number) => `${units} ${units === 1 ? "unit" : "units"}`;
const goalOptions = [3, 6, 9, 12, 15, 18, 21, 24];

export function LoadPlanner({ courses, children }: { courses: CourseCardProps[]; children: ReactNode }) {
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [unitGoal, setUnitGoal] = useState(9);

  const enrolledCourses = courses.filter((course) => enrolledIds.includes(course.id));
  const totalUnits = enrolledCourses.reduce((total, course) => total + course.units, 0);
  const remaining = unitGoal - totalUnits;
  const available = courses.filter((course) => !enrolledIds.includes(course.id));
  const suggestion = available
    .filter((course) => course.units <= remaining)
    .sort((a, b) => b.units - a.units)[0];

  function updateEnrollment(id: string, enrolled: boolean) {
    setEnrolledIds((current) => {
      const otherIds = current.filter((courseId) => courseId !== id);
      return enrolled ? [...otherIds, id] : otherIds;
    });
  }

  const loadMessage = remaining < 0
    ? `${unitLabel(-remaining)} above your goal`
    : remaining === 0
      ? "Unit goal reached"
      : `${unitLabel(remaining)} remaining`;

  let suggestionContent: ReactNode = "Try a higher goal or drop a course to make room.";
  if (suggestion) {
    suggestionContent = <><strong>{suggestion.code}</strong> fits your goal with {unitLabel(suggestion.units)}.</>;
  } else if (remaining === 0) {
    suggestionContent = "Your current selections match your goal exactly.";
  } else if (available.length === 0 && remaining > 0) {
    suggestionContent = "You’ve enrolled in all available courses.";
  }

  return (
    <EnrollmentContext.Provider value={updateEnrollment}>
      <div className="planner-grid">
        <section aria-labelledby="catalog-title" className="catalog">
          <div className="section-heading">
            <h2 id="catalog-title">Course catalog</h2>
            <span className="catalog-count">{courses.length} courses</span>
            <a className="mobile-load-link" href="#active-load" aria-label={`View active load, ${totalUnits} of ${unitGoal} units`}>
              <ChartNoAxesColumnIncreasing size={16} aria-hidden="true" /> {totalUnits} / {unitGoal} units
            </a>
          </div>
          <div className="course-grid">{children}</div>
        </section>

        <section className="load-panel" id="active-load" aria-labelledby="load-title" tabIndex={-1}>
          <div className="load-overview">
            <h2 id="load-title"><ChartNoAxesColumnIncreasing size={20} aria-hidden="true" /> Active load</h2>
            <div className="load-number" aria-live="polite" aria-atomic="true">
              <strong>{totalUnits}</strong> <span>/ {unitGoal} units</span>
            </div>
            <progress
              className={remaining < 0 ? "load-meter over-goal" : "load-meter"}
              max={unitGoal}
              value={Math.min(totalUnits, unitGoal)}
              aria-label="Units toward your goal"
            />
            <p className={remaining < 0 ? "load-status over-goal" : "load-status"} role="status">{loadMessage}</p>
          </div>
          <div className="load-details">
            <div className="goal-row">
              <label htmlFor="unit-goal">Unit goal</label>
              <select id="unit-goal" value={unitGoal} onChange={(event) => setUnitGoal(Number(event.target.value))}>
                {goalOptions.map((goal) => <option key={goal} value={goal}>{unitLabel(goal)}</option>)}
              </select>
            </div>
            <div className="selection-summary">
              <h3>Selected courses <span>{enrolledCourses.length}</span></h3>
              {enrolledCourses.length > 0 ? (
                <ul>
                  {enrolledCourses.map((course) => (
                    <li key={course.id}><span>{course.code}</span><span>{unitLabel(course.units)}</span></li>
                  ))}
                </ul>
              ) : <p>Enroll in a course to start your plan.</p>}
            </div>
            <div className="suggestion" aria-live="polite">
              <Lightbulb size={19} aria-hidden="true" />
              <div>
                <h3>{suggestion ? "Suggested next course" : "Load suggestion"}</h3>
                <p>{suggestionContent}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </EnrollmentContext.Provider>
  );
}

export default function CourseCard({ id, code, title, units }: CourseCardProps) {
  const [enrolled, setEnrolled] = useState(false);
  const updateEnrollment = useContext(EnrollmentContext);

  function toggleEnrollment() {
    const nextEnrollment = !enrolled;
    setEnrolled(nextEnrollment);
    updateEnrollment(id, nextEnrollment);
  }

  return (
    <article className={enrolled ? "course-card is-enrolled" : "course-card"} aria-labelledby={`title-${id}`}>
      <div className="card-meta">
        <span className="course-icon"><BookOpen size={20} aria-hidden="true" /></span>
        <span className="course-units">{unitLabel(units)}</span>
      </div>
      <p className="course-code">{code}</p>
      <h3 id={`title-${id}`}>{title}</h3>
      <button
        className="enrollment-button"
        type="button"
        onClick={toggleEnrollment}
        aria-describedby={`title-${id}`}
      >
        {enrolled ? <Check size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
        {enrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
      </button>
    </article>
  );
}
