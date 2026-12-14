"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ManageTests({ allQuestions }: { allQuestions: any[] }) {
  const [tests, setTests] = useState<any[]>([]);
  const [editingTest, setEditingTest] = useState<any | null>(null);
  const [linkedQIds, setLinkedQIds] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  async function loadTests() {
    const { data } = await supabase
      .from("tests")
      .select("*, test_questions(question_id)")
      .order("created_at", { ascending: false });
    if (data) setTests(data);
  }

  useEffect(() => {
    loadTests();
  }, []);

  // Open Edit Modal for a specific test
  function startEditing(test: any) {
    setEditingTest({ ...test });
    setLinkedQIds(test.test_questions?.map((tq: any) => tq.question_id) || []);
    setMsg("");
  }

  // Save changes to title, duration, publish status, and selected questions
  async function handleSaveChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTest) return;
    setMsg("Saving changes...");

    const { error } = await supabase
      .from("tests")
      .update({
        title: editingTest.title,
        exam_type: editingTest.exam_type,
        duration_minutes: Number(editingTest.duration_minutes),
        is_published: editingTest.is_published,
      })
      .eq("id", editingTest.id);

    if (error) return setMsg("Error: " + error.message);

    // Refresh linked questions
    await supabase.from("test_questions").delete().eq("test_id", editingTest.id);
    if (linkedQIds.length > 0) {
      await supabase.from("test_questions").insert(
        linkedQIds.map((qId, i) => ({
          test_id: editingTest.id,
          question_id: qId,
          order_index: i + 1,
        }))
      );
    }

    setMsg("Test updated successfully!");
    setEditingTest(null);
    loadTests();
  }

  // Quick Toggle Live / Draft status
  async function togglePublish(test: any) {
    await supabase.from("tests").update({ is_published: !test.is_published }).eq("id", test.id);
    loadTests();
  }

  // Delete a test permanently
  async function handleDelete(testId: string, title: string) {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    await supabase.from("tests").delete().eq("id", testId);
    loadTests();
  }

  return (
    <div className="space-y-6">
      {msg && <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded-lg text-sm">{msg}</div>}

      {/* Edit Form (Appears when you click "Edit Test") */}
      {editingTest && (
        <form onSubmit={handleSaveChanges} className="bg-white p-6 rounded-xl border-2 border-blue-500 space-y-4 shadow-md">
          <div className="flex justify-between items-center border-b pb-3">
            <h3 className="font-bold text-lg text-blue-700">Editing: {editingTest.title}</h3>
            <button type="button" onClick={() => setEditingTest(null)} className="text-sm text-slate-500 hover:underline">
              ✕ Cancel
            </button>
          </div>

          <div className="grid sm:grid-cols-4 gap-3">
            <input
              required
              value={editingTest.title}
              onChange={(e) => setEditingTest({ ...editingTest, title: e.target.value })}
              className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm"
              placeholder="Test Title"
            />
            <select
              value={editingTest.exam_type}
              onChange={(e) => setEditingTest({ ...editingTest, exam_type: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option>JEE Main</option>
              <option>JEE Advanced</option>
            </select>
            <input
              type="number"
              value={editingTest.duration_minutes}
              onChange={(e) => setEditingTest({ ...editingTest, duration_minutes: Number(e.target.value) })}
              className="border rounded-lg px-3 py-2 text-sm"
              placeholder="Minutes"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">
              Check/Uncheck Questions in this Test ({linkedQIds.length} selected):
            </p>
            <div className="max-h-64 overflow-y-auto border rounded-lg divide-y">
              {allQuestions.map((q) => (
                <label key={q.id} className="flex items-start gap-3 p-2.5 text-sm cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={linkedQIds.includes(q.id)}
                    onChange={(e) =>
                      setLinkedQIds(
                        e.target.checked ? [...linkedQIds, q.id] : linkedQIds.filter((id) => id !== q.id)
                      )
                    }
                    className="mt-1"
                  />
                  <span>
                    <strong className="text-blue-600">[{q.subject}]</strong> {q.question_text}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-2 rounded-lg text-sm">
            Save Test Changes
          </button>
        </form>
      )}

      {/* List of All Created Mock Tests */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 border-b text-slate-700">
            <tr>
              <th className="p-3">Test Title</th>
              <th className="p-3">Type</th>
              <th className="p-3">Questions</th>
              <th className="p-3">Duration</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tests.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  No mock tests created yet.
                </td>
              </tr>
            ) : (
              tests.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-semibold">{t.title}</td>
                  <td className="p-3">{t.exam_type}</td>
                  <td className="p-3">{t.test_questions?.length || 0} Qs</td>
                  <td className="p-3">{t.duration_minutes} mins</td>
                  <td className="p-3">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        t.is_published ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t.is_published ? "● Live" : "Hidden"}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => startEditing(t)}
                      className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-1.5 rounded"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => togglePublish(t)}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold px-3 py-1.5 rounded"
                    >
                      {t.is_published ? "Hide" : "Publish"}
                    </button>
                    <button
                      onClick={() => handleDelete(t.id, t.title)}
                      className="bg-red-600 hover:bg-red-500 text-white text-xs font-semibold px-3 py-1.5 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
