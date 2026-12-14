"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TestBuilder({ questions, onUpdated }: { questions: any[]; onUpdated: () => void }) {
  const [title, setTitle] = useState("");
  const [examType, setExamType] = useState("JEE Main");
  const [duration, setDuration] = useState(180);
  const [selected, setSelected] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (selected.length === 0) return setMsg("Select at least 1 question.");
    const { data: test, error } = await supabase
      .from("tests")
      .insert([{ title, exam_type: examType, duration_minutes: Number(duration), is_published: true }])
      .select()
      .single();

    if (error || !test) return setMsg("Error: " + error?.message);
    await supabase.from("test_questions").insert(
      selected.map((qId, i) => ({ test_id: test.id, question_id: qId, order_index: i + 1 }))
    );
    setMsg("Mock Test published live!");
    setTitle("");
    setSelected([]);
    onUpdated();
  }

  return (
    <form onSubmit={handleCreate} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
      <h2 className="font-bold text-lg">Create & Publish Mock Test</h2>
      {msg && <p className="text-sm text-emerald-700 bg-emerald-50 p-2 rounded">{msg}</p>}
      <div className="grid sm:grid-cols-3 gap-3">
        <input required placeholder="Test Title" value={title} onChange={(e) => setTitle(e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
        <select value={examType} onChange={(e) => setExamType(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option>JEE Main</option><option>JEE Advanced</option>
        </select>
        <input type="number" placeholder="Minutes (180)" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="border rounded-lg px-3 py-2 text-sm" />
      </div>
      <div className="max-h-72 overflow-y-auto border rounded-lg divide-y">
        {questions.map((q) => (
          <label key={q.id} className="flex items-start gap-3 p-3 text-sm cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={selected.includes(q.id)}
              onChange={(e) => setSelected(e.target.checked ? [...selected, q.id] : selected.filter((id) => id !== q.id))}
              className="mt-1"
            />
            <span><strong className="text-blue-600">[{q.subject}]</strong> {q.question_text}</span>
          </label>
        ))}
      </div>
      <button type="submit" className="bg-emerald-600 text-white font-semibold px-6 py-2 rounded-lg text-sm">
        Publish Live Test ({selected.length} Qs)
      </button>
    </form>
  );
}
