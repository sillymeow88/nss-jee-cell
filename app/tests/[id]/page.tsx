"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import ExamInterface from "@/components/ExamInterface";
import Link from "next/link";

export default function TakeTestPage() {
  const { id } = useParams();
  const [test, setTest] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [finalResponses, setFinalResponses] = useState<Record<string, string>>({});
  const [score, setScore] = useState(0);

  useEffect(() => {
    async function loadExam() {
      const { data: tData } = await supabase.from("tests").select("*").eq("id", id).single();
      const { data: tqData } = await supabase
        .from("test_questions")
        .select("order_index, questions(*)")
        .eq("test_id", id)
        .order("order_index", { ascending: true });
      if (tData) setTest(tData);
      if (tqData) setQuestions(tqData.map((row: any) => row.questions));
      setLoading(false);
    }
    if (id) loadExam();
  }, [id]);

  async function handleBeginFullScreen() {
    localStorage.removeItem(`exam_${id}`);
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {}
    setStarted(true);
  }

  async function handleGradeAndSave(responses: Record<string, string>) {
    let total = 0;
    questions.forEach((q) => {
      const ans = (responses[q.id] || "").trim().toUpperCase();
      const correct = (q.correct_answer || "").trim().toUpperCase();
      if (!ans) return;
      if (ans === correct) total += Number(q.marks);
      else total -= Number(q.negative_marks);
    });
    setScore(total);
    setFinalResponses(responses);
    setSubmitted(true);

    const { data: authData } = await supabase.auth.getUser();
    if (authData.user) {
      await supabase.from("attempts").insert([{
        user_id: authData.user.id, test_id: id, responses,
        status: "SUBMITTED", score: total, submitted_at: new Date().toISOString(),
      }]);
    }
  }

  if (loading) return <div className="p-12 text-center text-slate-500">Loading exam details...</div>;
  if (!test || questions.length === 0) return <div className="p-12 text-center">Test not found or has no questions.</div>;

  if (!started && !submitted) {
    const totalMarks = questions.reduce((s, q) => s + Number(q.marks), 0);
    return (
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="border-b pb-4 flex justify-between items-center">
            <div>
              <span className="text-xs font-bold uppercase bg-blue-100 text-blue-800 px-2.5 py-1 rounded">{test.exam_type}</span>
              <h1 className="text-2xl font-bold text-slate-900 mt-2">{test.title}</h1>
            </div>
            <Link href="/tests" className="text-sm text-slate-500 hover:underline">← Back</Link>
          </div>

          <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl text-center border">
            <div><p className="text-xs text-slate-500">Duration</p><p className="font-bold text-lg">{test.duration_minutes} Mins</p></div>
            <div><p className="text-xs text-slate-500">Questions</p><p className="font-bold text-lg">{questions.length}</p></div>
            <div><p className="text-xs text-slate-500">Max Marks</p><p className="font-bold text-lg">{totalMarks}</p></div>
          </div>

          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
            <li>This exam launches in <strong>Full-Screen Mode</strong> to simulate the real NTA JEE CBT environment.</li>
            <li>The timer auto-submits your paper when time runs out, and your answers auto-save on every click.</li>
            <li className="text-red-600 font-semibold">Strict Anti-Cheating Rule: Switching browser tabs or minimizing the window will automatically end and submit your test immediately.</li>
          </ul>

          <label className="flex items-start gap-3 p-4 bg-blue-50/50 border border-blue-200 rounded-xl cursor-pointer text-sm">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 w-4 h-4" />
            <span>I have read the instructions and grant permission to launch the test in <strong>Full-Screen Mode</strong>.</span>
          </label>

          <button
            disabled={!agreed} onClick={handleBeginFullScreen}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-bold py-3 rounded-xl transition"
          >
            Enter Full-Screen & Start Test →
          </button>
        </div>
      </div>
    );
  }

  if (!submitted) return <ExamInterface test={test} questions={questions} onSubmitExam={handleGradeAndSave} />;

  const maxScore = questions.reduce((sum, q) => sum + Number(q.marks), 0);
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="bg-slate-900 text-white p-8 rounded-2xl text-center mb-8 shadow">
        <h1 className="text-2xl font-bold mb-2">{test.title} — Scorecard</h1>
        <div className="text-5xl font-extrabold text-emerald-400 my-4">{score} <span className="text-xl text-slate-400">/ {maxScore}</span></div>
        <Link href="/tests" className="inline-block mt-2 bg-blue-600 px-5 py-2 rounded-lg text-sm font-semibold">← Back to Student Portal</Link>
      </div>
      <div className="space-y-4">
        {questions.map((q, i) => {
          const userAns = (finalResponses[q.id] || "").trim().toUpperCase();
          const isCorrect = userAns === q.correct_answer;
          return (
            <div key={q.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex justify-between text-xs font-bold mb-2">
                <span>Q{i + 1} • {q.subject}</span>
                <span className={!userAns ? "text-slate-500" : isCorrect ? "text-emerald-600" : "text-red-600"}>
                  {!userAns ? "Unattempted (0)" : isCorrect ? `Correct (+${q.marks})` : `Incorrect (-${q.negative_marks})`}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-900 mb-2">{q.question_text}</p>
              <p className="text-xs text-slate-600">Your Answer: <strong>{userAns || "None"}</strong> | Correct: <strong className="text-emerald-700">{q.correct_answer}</strong></p>
              {q.solution && <p className="mt-2 text-xs bg-slate-50 p-2.5 rounded text-slate-700">Solution: {q.solution}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
