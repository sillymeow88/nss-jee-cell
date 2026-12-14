"use client";
import { useState } from "react";
import AttemptPerformanceModal from "./AttemptPerformanceModal";

export default function TestHistoryTable({ attempts }: { attempts: any[] }) {
  const [nameFilter, setNameFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"DATE_DESC" | "DATE_ASC" | "SCORE_DESC" | "SCORE_ASC">("DATE_DESC");
  const [selectedAttempt, setSelectedAttempt] = useState<any | null>(null);

  const filteredAndSorted = attempts
    .filter((a) => {
      const titleMatch = (a.tests?.title || "").toLowerCase().includes(nameFilter.toLowerCase());
      const catMatch = categoryFilter === "ALL" || a.tests?.exam_type === categoryFilter;
      return titleMatch && catMatch;
    })
    .sort((a, b) => {
      if (sortBy === "SCORE_DESC") return Number(b.score) - Number(a.score);
      if (sortBy === "SCORE_ASC") return Number(a.score) - Number(b.score);
      const timeA = a.submitted_at ? new Date(a.submitted_at).getTime() : 0;
      const timeB = b.submitted_at ? new Date(b.submitted_at).getTime() : 0;
      return sortBy === "DATE_ASC" ? timeA - timeB : timeB - timeA;
    });

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
        <h2 className="font-bold text-lg text-slate-900">Your Recent Test History</h2>
        {(nameFilter || categoryFilter !== "ALL" || sortBy !== "DATE_DESC") && (
          <button
            onClick={() => {
              setNameFilter("");
              setCategoryFilter("ALL");
              setSortBy("DATE_DESC");
            }}
            className="text-xs text-blue-600 font-semibold hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Filters & Sort Bar */}
      <div className="grid sm:grid-cols-4 gap-3 p-4 bg-slate-50 border-b border-slate-200">
        <input
          type="text"
          placeholder="Search Test Name..."
          value={nameFilter}
          onChange={(e) => setNameFilter(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
        >
          <option value="ALL">All Categories</option>
          <option value="JEE Main">JEE Main</option>
          <option value="JEE Advanced">JEE Advanced</option>
        </select>

        <select
          value={sortBy.startsWith("SCORE") ? sortBy : ""}
          onChange={(e) => e.target.value && setSortBy(e.target.value as any)}
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
        >
          <option value="" disabled>Sort by Score...</option>
          <option value="SCORE_DESC">Score: High → Low</option>
          <option value="SCORE_ASC">Score: Low → High</option>
        </select>

        <select
          value={sortBy.startsWith("DATE") ? sortBy : ""}
          onChange={(e) => e.target.value && setSortBy(e.target.value as any)}
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
        >
          <option value="" disabled>Sort by Date...</option>
          <option value="DATE_DESC">Date: Latest First</option>
          <option value="DATE_ASC">Date: Oldest First</option>
        </select>
      </div>

      {/* History Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700 border-b">
            <tr>
              <th className="p-3.5">Test Name</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Score</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5 text-right">Performance</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-500 text-xs">
                  No test attempts match your filter.
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((a) => (
                <tr key={a.id}>
                  <td className="p-3.5 font-semibold">{a.tests?.title || "Mock Test"}</td>
                  <td className="p-3.5 text-xs">{a.tests?.exam_type}</td>
                  <td className="p-3.5 font-bold text-emerald-600">{a.score}</td>
                  <td className="p-3.5 text-xs text-slate-500">
                    {a.submitted_at ? new Date(a.submitted_at).toLocaleDateString() : "-"}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setSelectedAttempt(a)}
                      className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                    >
                      📊 View Answers
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedAttempt && (
        <AttemptPerformanceModal
          attempt={selectedAttempt}
          onClose={() => setSelectedAttempt(null)}
        />
      )}
    </div>
  );
}
