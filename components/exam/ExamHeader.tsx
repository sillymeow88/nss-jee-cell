"use client";
import { useEffect, useState } from "react";

export default function ExamHeader({
  test,
  idx,
  totalQuestions,
  secondsLeft,
  warnings,
  onSubmit,
  questions,
  currentSubject,
  onSelectSubject,
}: {
  test: any;
  idx: number;
  totalQuestions: number;
  secondsLeft: number;
  warnings: number;
  onSubmit: () => void;
  questions: any[];
  currentSubject: string;
  onSelectSubject: (firstIdx: number) => void;
}) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    setDarkMode(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const subjects = ["All", "Physics", "Chemistry", "Mathematics"];

  return (
    <>
      <div className="bg-slate-900 text-white px-6 py-3 flex flex-wrap justify-between items-center gap-3 border-b border-slate-800">
        <div>
          <h1 className="font-bold text-lg">{test.title}</h1>
          <p className="text-xs text-slate-300">
            {test.exam_type} • Question {idx + 1} of {totalQuestions}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {warnings > 0 && (
            <span className="bg-red-600/20 border border-red-500 text-red-300 text-xs px-2.5 py-1 rounded font-semibold">
              ⚠️ Tab Switches: {warnings}
            </span>
          )}
          <button
            onClick={toggleTheme}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded text-xs font-semibold"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
          <div className="bg-slate-800 border border-slate-600 px-4 py-1.5 rounded font-mono text-base font-bold text-amber-400">
            ⏱ {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <button
            onClick={onSubmit}
            className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded font-bold text-sm"
          >
            Submit Test
          </button>
        </div>
      </div>

      <div className="bg-white border-b border-slate-200 px-6 py-2 flex gap-2">
        {subjects.map((sub) => {
          const firstIdx = sub === "All" ? 0 : questions.findIndex((q) => q.subject === sub);
          if (sub !== "All" && firstIdx === -1) return null;
          return (
            <button
              key={sub}
              onClick={() => onSelectSubject(firstIdx)}
              className={`px-3.5 py-1 rounded text-xs font-bold transition ${
                currentSubject === sub ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {sub}
            </button>
          );
        })}
      </div>
    </>
  );
}
