"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import TestHistoryTable from "@/components/student/TestHistoryTable";


export default function StudentTestsDashboard() {
  const [tests, setTests] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [filter, setFilter] = useState<"ALL" | "JEE Main" | "JEE Advanced">("ALL");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      const { data: auth } = await supabase.auth.getUser();
      setUser(auth.user);

      // Fetch published tests with question count
      const { data: tData } = await supabase
        .from("tests")
        .select("*, test_questions(id)")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (tData) setTests(tData);

      // Fetch student's past attempts if logged in
      if (auth.user) {
        const { data: aData } = await supabase
          .from("attempts")
          .select("*, tests(title, exam_type)")
          .eq("user_id", auth.user.id)
          .order("submitted_at", { ascending: false });
        if (aData) setAttempts(aData);
      }
      setLoading(false);
    }
    loadDashboard();
  }, []);

  const filteredTests = filter === "ALL" ? tests : tests.filter((t) => t.exam_type === filter);

  // Calculate quick student stats
  const totalAttempted = attempts.length;
  const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => Number(a.score))) : 0;

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 space-y-10">
      {/* Header & Quick Stats */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Student Mock Test Portal</h1>
          <p className="text-slate-600 text-sm mt-1">
            Attempt NTA-pattern CBT exams and track your JEE preparation progress.
          </p>
        </div>

        {user && (
          <div className="flex gap-4">
            <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-center shadow-sm">
              <p className="text-xs text-slate-500">Tests Taken</p>
              <p className="text-xl font-extrabold text-blue-600">{totalAttempted}</p>
            </div>
            <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-center shadow-sm">
              <p className="text-xs text-slate-500">Highest Score</p>
              <p className="text-xl font-extrabold text-emerald-600">{bestScore}</p>
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(["ALL", "JEE Main", "JEE Advanced"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
              filter === tab
                ? "bg-blue-600 text-white"
                : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {tab === "ALL" ? `All Tests (${tests.length})` : tab}
          </button>
        ))}
      </div>

      {/* Live Tests Grid */}
      {loading ? (
        <p className="text-slate-500">Loading tests...</p>
      ) : filteredTests.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
          No tests available in this category yet.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTests.map((test) => {
            const pastAttempt = attempts.find((a) => a.test_id === test.id);
            const qCount = test.test_questions?.length || 0;

            return (
              <div
                key={test.id}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold uppercase bg-blue-50 text-blue-700 px-2.5 py-1 rounded">
                      {test.exam_type}
                    </span>
                    {pastAttempt && (
                      <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded">
                        ✓ Attempted (Score: {pastAttempt.score})
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{test.title}</h2>
                  <div className="flex gap-4 text-xs text-slate-500 mt-2">
                    <span>📝 {qCount} Questions</span>
                    <span>⏱ {test.duration_minutes} Mins</span>
                  </div>
                </div>

                <Link
                  href={`/tests/${test.id}`}
                  className={`mt-6 block text-center font-semibold py-2.5 rounded-lg text-sm transition ${
                    pastAttempt
                      ? "bg-slate-800 hover:bg-slate-700 text-white"
                      : "bg-blue-600 hover:bg-blue-500 text-white"
                  }`}
                >
                  {pastAttempt ? "Re-attempt Test ↻" : "Start Exam →"}
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Past Attempts History Table */}
      {user && attempts.length > 0 && <TestHistoryTable attempts={attempts} />}
    </div>
  );
}
