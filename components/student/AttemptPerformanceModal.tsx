"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AttemptPerformanceModal({
  attempt,
  onClose,
}: {
  attempt: any;
  onClose: () => void;
}) {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchQuestions() {
      const { data } = await supabase
        .from("test_questions")
        .select("order_index, questions(*)")
        .eq("test_id", attempt.test_id)
        .order("order_index", { ascending: true });
      if (data) setQuestions(data.map((r: any) => r.questions));
      setLoading(false);
    }
    fetchQuestions();
  }, [attempt.test_id]);

  const responses = attempt.responses || {};

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl max-h-[85vh] rounded-2xl border border-slate-200 shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="font-bold text-lg text-slate-900">
              {attempt.tests?.title || "Mock Test"} — Response Sheet
            </h3>
            <p className="text-xs text-slate-500">
              Total Score: <strong className="text-emerald-600">{attempt.score}</strong> • Attempted on{" "}
              {attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleString() : "-"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold"
          >
            ✕ Close
          </button>
        </div>

        {/* Questions & Answer Comparison */}
        <div className="p-6 overflow-y-auto space-y-3">
          {loading ? (
            <p className="text-sm text-slate-500 text-center py-8">Loading response sheet...</p>
          ) : (
            questions.map((q, idx) => {
              const userAns = (responses[q.id] || "").trim().toUpperCase();
              const rightAns = (q.correct_answer || "").trim().toUpperCase();
              const isCorrect = userAns !== "" && userAns === rightAns;

              return (
                <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-blue-600">Q{idx + 1} • {q.subject}</span>
                    <span
                      className={
                        !userAns
                          ? "text-slate-500"
                          : isCorrect
                          ? "text-emerald-600"
                          : "text-red-600"
                      }
                    >
                      {!userAns ? "Unattempted" : isCorrect ? "✓ Correct" : "✕ Incorrect"}
                    </span>
                  </div>

                  <p className="text-sm text-slate-900 font-medium">{q.question_text}</p>

                  <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-slate-500 block">Your Answer:</span>
                      <strong className={!userAns ? "text-slate-400" : isCorrect ? "text-emerald-600" : "text-red-600"}>
                        {userAns || "Not Answered"}
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-slate-500 block">Right Answer:</span>
                      <strong className="text-emerald-600">{rightAns}</strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
