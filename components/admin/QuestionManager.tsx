"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import * as XLSX from "xlsx";

export default function QuestionManager({ onUpdated }: { onUpdated: () => void }) {
  const [qForm, setQForm] = useState({
    subject: "Physics", chapter: "", question_type: "MCQ", question_text: "",
    optA: "", optB: "", optC: "", optD: "", correct_answer: "", marks: 4, negative_marks: 1, solution: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    setMsg("Saving question...");
    let image_url = null;

    if (imageFile) {
      const fileName = `${Date.now()}-${imageFile.name}`;
      const { data, error } = await supabase.storage.from("nss-media").upload(fileName, imageFile);
      if (error) return setMsg("Image error: " + error.message);
      image_url = supabase.storage.from("nss-media").getPublicUrl(data.path).data.publicUrl;
    }

    const options = qForm.question_type === "NUMERICAL" ? null : { A: qForm.optA, B: qForm.optB, C: qForm.optC, D: qForm.optD };
    const { error } = await supabase.from("questions").insert([{
      subject: qForm.subject, chapter: qForm.chapter, question_type: qForm.question_type,
      question_text: qForm.question_text, image_url, options,
      correct_answer: qForm.correct_answer.trim().toUpperCase(),
      marks: Number(qForm.marks), negative_marks: Number(qForm.negative_marks), solution: qForm.solution,
    }]);

    if (error) return setMsg("Error: " + error.message);
    setMsg("Question saved!");
    setQForm({ ...qForm, question_text: "", optA: "", optB: "", optC: "", optD: "", correct_answer: "", solution: "" });
    setImageFile(null);
    onUpdated();
  }

  function downloadTemplate() {
    const ws = XLSX.utils.json_to_sheet([{
      Subject: "Physics", Chapter: "Kinematics", Type: "MCQ",
      Question: "Velocity after 2s if u=0, a=5 m/s^2?",
      OptionA: "5 m/s", OptionB: "10 m/s", OptionC: "15 m/s", OptionD: "20 m/s",
      Correct: "B", Marks: 4, NegativeMarks: 1, Solution: "v = u + at = 10 m/s",
    }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Questions");
    XLSX.writeFile(wb, "NSS_JEE_Question_Template.xlsx");
  }

  async function handleBulkUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const wb = XLSX.read(await file.arrayBuffer());
    const rows: any[] = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    const formatted = rows.map((r) => ({
      subject: r.Subject || "Physics", chapter: r.Chapter || "", question_type: r.Type || "MCQ",
      question_text: String(r.Question || ""),
      options: r.Type === "NUMERICAL" ? null : { A: String(r.OptionA || ""), B: String(r.OptionB || ""), C: String(r.OptionC || ""), D: String(r.OptionD || "") },
      correct_answer: String(r.Correct || "").trim().toUpperCase(),
      marks: Number(r.Marks ?? 4), negative_marks: Number(r.NegativeMarks ?? 1), solution: String(r.Solution || ""),
    }));
    const { error } = await supabase.from("questions").insert(formatted);
    setMsg(error ? "Error: " + error.message : `Imported ${formatted.length} questions!`);
    onUpdated();
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <form onSubmit={handleAddQuestion} className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 space-y-3">
        <h2 className="font-bold text-lg">Add Single Question</h2>
        {msg && <p className="text-sm text-blue-700 bg-blue-50 p-2 rounded">{msg}</p>}
        <div className="grid sm:grid-cols-3 gap-3">
          <select value={qForm.subject} onChange={(e) => setQForm({ ...qForm, subject: e.target.value })} className="border rounded-lg px-3 py-2 text-sm">
            <option>Physics</option><option>Chemistry</option><option>Mathematics</option>
          </select>
          <input placeholder="Chapter" value={qForm.chapter} onChange={(e) => setQForm({ ...qForm, chapter: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <select value={qForm.question_type} onChange={(e) => setQForm({ ...qForm, question_type: e.target.value })} className="border rounded-lg px-3 py-2 text-sm">
            <option value="MCQ">Single Correct (MCQ)</option>
            <option value="MULTI_CORRECT">Multiple Correct</option>
            <option value="NUMERICAL">Numerical</option>
          </select>
        </div>
        <textarea required rows={3} placeholder="Question text (use $...$ for math)" value={qForm.question_text} onChange={(e) => setQForm({ ...qForm, question_text: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="text-xs" />
        {qForm.question_type !== "NUMERICAL" && (
          <div className="grid sm:grid-cols-2 gap-2">
            <input required placeholder="Option A" value={qForm.optA} onChange={(e) => setQForm({ ...qForm, optA: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
            <input required placeholder="Option B" value={qForm.optB} onChange={(e) => setQForm({ ...qForm, optB: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
            <input required placeholder="Option C" value={qForm.optC} onChange={(e) => setQForm({ ...qForm, optC: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
            <input required placeholder="Option D" value={qForm.optD} onChange={(e) => setQForm({ ...qForm, optD: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          </div>
        )}
        <div className="grid sm:grid-cols-3 gap-2">
          <input required placeholder="Correct (A / A,C / 12.5)" value={qForm.correct_answer} onChange={(e) => setQForm({ ...qForm, correct_answer: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <input type="number" placeholder="Marks (+4)" value={qForm.marks} onChange={(e) => setQForm({ ...qForm, marks: Number(e.target.value) })} className="border rounded-lg px-3 py-2 text-sm" />
          <input type="number" placeholder="Neg Marks (1)" value={qForm.negative_marks} onChange={(e) => setQForm({ ...qForm, negative_marks: Number(e.target.value) })} className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <textarea rows={2} placeholder="Solution explanation" value={qForm.solution} onChange={(e) => setQForm({ ...qForm, solution: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
        <button type="submit" className="bg-blue-600 text-white font-semibold px-5 py-2 rounded-lg text-sm">Save Question</button>
      </form>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4 h-fit">
        <h2 className="font-bold text-lg">Bulk Excel / CSV Upload</h2>
        <button type="button" onClick={downloadTemplate} className="w-full bg-slate-100 hover:bg-slate-200 py-2 rounded-lg text-xs font-semibold border">
          ⬇ Download .xlsx Template
        </button>
        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleBulkUpload} className="text-xs w-full" />
      </div>
    </div>
  );
}
