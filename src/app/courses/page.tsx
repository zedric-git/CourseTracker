import { BookOpen, CalendarRange } from "lucide-react";
import CourseCard, { LoadPlanner } from "../../components/CourseCard";

const courses = [
  { id: "c1", code: "CPEPE361", title: "Software Dev 1", units: 3 },
  { id: "c2", code: "CPE363", title: "Software Design", units: 3 },
  { id: "c3", code: "ES085", title: "Computer Prog 2", units: 2 },
  { id: "c4", code: "CPE463", title: "Computer Arch", units: 4 },
];

export default function CoursesPage() {
  return (
    <>
      <header className="app-header">
        <div className="page-width header-content">
          <div className="brand">
            <span className="brand-icon"><BookOpen size={21} aria-hidden="true" /></span>
            <span>CourseTracker</span>
          </div>
          <span className="header-context">
            <CalendarRange size={16} aria-hidden="true" /> CIT-U · Computer Engineering
          </span>
        </div>
      </header>

      <main className="page-width planner-page">
        <div className="intro">
          <h1>Plan your course load</h1>
          <p>Build two course plans and compare their units, study time, and class days.</p>
        </div>

        <LoadPlanner courses={courses}>
          {courses.map(({ id, code, title, units }) => (
            <CourseCard key={id} id={id} code={code} title={title} units={units} />
          ))}
        </LoadPlanner>

        <footer className="planner-footer">Course selections are for planning purposes.</footer>
      </main>
    </>
  );
}
