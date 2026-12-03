"use client";

import { BookOpen, Check, ChartNoAxesColumnIncreasing, Eye, Lightbulb, Plus } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";

export interface CourseCardProps {
  id: string;
  code: string;
  title: string;
  units: number;
}

const EnrollmentContext = createContext<{
  unitGoal: number;
  totalUnits: number;
  pricePerUnit: number | null;
  previewId: string | null;
  togglePreview: (id: string) => void;
  updateEnrollment: (id: string, enrolled: boolean) => void;
}>({
  unitGoal: 9,
  totalUnits: 0,
  pricePerUnit: null,
  previewId: null,
  togglePreview: () => {},
  updateEnrollment: () => {},
});

const unitLabel = (units: number) => `${units} ${units === 1 ? "unit" : "units"}`;
const goalOptions = [3, 6, 9, 12, 15, 18, 21, 24];
const pesos = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function describeLoad(remaining: number) {
  if (remaining < 0) return `${unitLabel(-remaining)} above your goal`;
  if (remaining === 0) return "Unit goal reached";
  return `${unitLabel(remaining)} remaining`;
}

export function LoadPlanner({ courses, children }: { courses: CourseCardProps[]; children: ReactNode }) {
  const [enrollment, setEnrollment] = useState<string[]>([]);
  const [unitGoal, setUnitGoal] = useState(9);
  const [rateInput, setRateInput] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);

  const rate = rateInput.trim();
  const maximumUnits = courses.reduce((total, course) => total + course.units, 0);
  const rateIsValid = /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(rate)
    && Number.isSafeInteger(Math.round(Number(rate) * 100 * maximumUnits));
  const pricePerUnit = rateIsValid ? Number(rate) : null;
  const rateError = rate !== "" && !rateIsValid;
  const enrolledCourses = courses.filter((course) => enrollment.includes(course.id));
  const totalUnits = enrolledCourses.reduce((total, course) => total + course.units, 0);
  const remaining = unitGoal - totalUnits;
  const available = courses.filter((course) => !enrollment.includes(course.id));
  const suggestion = available
    .filter((course) => course.units <= remaining)
    .sort((a, b) => b.units - a.units)[0];

  function updateEnrollment(id: string, enrolled: boolean) {
    setEnrollment((current) => {
      const otherIds = current.filter((courseId) => courseId !== id);
      return enrolled ? [...otherIds, id] : otherIds;
    });
    setPreviewId((current) => current === id ? null : current);
  }

  function togglePreview(id: string) {
    setPreviewId((current) => current === id ? null : id);
  }

  let suggestionContent: ReactNode = "Try a higher goal or drop a course to make room.";
  if (suggestion) {
    suggestionContent = <><strong>{suggestion.code}</strong> fits your goal with {unitLabel(suggestion.units)}.</>;
  } else if (remaining === 0) {
    suggestionContent = "Your current selections match your goal exactly.";
  } else if (available.length === 0 && remaining > 0) {
    suggestionContent = "You’ve enrolled in all available courses.";
  }

  return (
    <EnrollmentContext.Provider value={{ unitGoal, totalUnits, pricePerUnit, previewId, togglePreview, updateEnrollment }}>
      <div className="tuition-settings">
        <label htmlFor="price-per-unit">Estimated price per unit (PHP)</label>
        <div className="price-input">
          <span aria-hidden="true">₱</span>
          <input
            id="price-per-unit"
            type="text"
            inputMode="decimal"
            placeholder="e.g. 500"
            value={rateInput}
            aria-invalid={rateError}
            aria-describedby={rateError ? "rate-error" : undefined}
            onChange={(event) => setRateInput(event.target.value)}
          />
        </div>
        {rateError && <p id="rate-error">Enter a valid peso amount with up to two decimal places.</p>}
      </div>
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
            <p className={remaining < 0 ? "load-status over-goal" : "load-status"} role="status">{describeLoad(remaining)}</p>
          </div>
          <div className="load-details">
            <div className="goal-row">
              <label htmlFor="unit-goal">Unit goal</label>
              <select id="unit-goal" value={unitGoal} onChange={(event) => setUnitGoal(Number(event.target.value))}>
                {goalOptions.map((goal) => <option key={goal} value={goal}>{unitLabel(goal)}</option>)}
              </select>
            </div>
            <div className="tuition-total" aria-live="polite" aria-atomic="true">
              <span>Estimated tuition</span>
              {pricePerUnit === null ? (
                <a href="#price-per-unit">Enter price per unit</a>
              ) : (
                <strong>{pesos.format(totalUnits * pricePerUnit)}</strong>
              )}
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
  const { unitGoal, totalUnits, pricePerUnit, previewId, togglePreview, updateEnrollment } = useContext(EnrollmentContext);
  const previewOpen = previewId === id;
  const projectedUnits = totalUnits + (enrolled ? -units : units);
  const changeSign = enrolled ? "−" : "+";
  const tuitionSign = pricePerUnit === 0 ? "" : changeSign;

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
      <div className="course-actions">
        <button
          className="enrollment-button"
          type="button"
          onClick={toggleEnrollment}
          aria-describedby={`title-${id}`}
        >
          {enrolled ? <Check size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
          {enrolled ? "Drop course" : "Enroll Now"}
        </button>
        <button
          className="preview-button"
          type="button"
          aria-expanded={previewOpen}
          aria-controls={`preview-${id}`}
          aria-describedby={`title-${id}`}
          onClick={() => togglePreview(id)}
        >
          <Eye size={17} aria-hidden="true" />
          Preview
        </button>
      </div>
      <div id={`preview-${id}`} className="course-preview" role="status" aria-atomic="true">
        {previewOpen && (
          <div className="preview-details">
            <div className="preview-heading">
              <strong>{enrolled ? "If dropped" : "If added"}</strong>
              <span>
                {changeSign}{unitLabel(units)}
                {pricePerUnit !== null && ` · ${tuitionSign}${pesos.format(units * pricePerUnit)}`}
              </span>
            </div>
            <p>{projectedUnits} / {unitGoal} units · {describeLoad(unitGoal - projectedUnits)}</p>
            {pricePerUnit === null ? (
              <a href="#price-per-unit">Enter a price per unit to estimate tuition</a>
            ) : (
              <p><strong>{pesos.format(projectedUnits * pricePerUnit)}</strong> estimated tuition</p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
