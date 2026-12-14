"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";

export default function ResultsAndExports() {
  const [tests, setTests] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string>("");

  useEffect(() => {
    async function load() {
      const { data: tData } = await supabase.from("tests").select("*").order("created_at", { ascending: false });
      if (tData && tData.length > 0) {
        setTests(tData);
        setSelectedTestId(tData[0].id);
      }

      const { data: aData } = await supabase
        .from("attempts")
        .select("*, profiles(full_name, email), tests(title)")
        .order("score", { ascending: false });
      if (aData) setAttempts(aData);
    }
    load();
  }, []);

  const filteredAttempts = attempts.filter((a) => a.test_id === selectedTestId);

  // 1. Export Student Results to Excel (.xlsx) or CSV (.csv)
  function exportResults(format: "xlsx" | "csv") {
    const testTitle = tests.find((t) => t.id === selectedTestId)?.title || "Mock_Test";
    const rows = filteredAttempts.map((a, idx) => ({
      Rank: idx + 1,
      StudentName: a.profiles?.full_name || "Student",
      Email: a.profiles?.email || "",
      Score: a.score,
      SubmittedAt: a.submitted_at ? new Date(a.submitted_at).toLocaleString() : "",
    }));

    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Message: "No attempts yet" }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");
    XLSX.writeFile(wb, `${testTitle.replace(/\s+/g, "_")}_Results.${format}`);
  }

  // 2. Export Question Paper + Answer Key to PDF
  async function exportQuestionPaperPDF() {
    const test = tests.find((t) => t.id === selectedTestId);
    if (!test) return;

    const { data: tqData } = await supabase
      .from("test_questions")
      .select("order_index, questions(*)")
      .eq("test_id", selectedTestId)
      .order("order_index", { ascending: true });

    const doc = new jsPDF();
    let y = 20;

    doc.setFontSize(16);
    doc.text(`NSS JEE Cell — ${test.title}`, 14, y);
    y += 8;
    doc.setFontSize(10);
    doc.text(`Exam Type: ${test.exam_type} | Duration: ${test.duration_minutes} mins`, 14, y);
    y += 12;

    (tqData || []).forEach((row: any, idx: number) => {
      const q = row.questions;
      if (y > 265) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(11);
      const qLines = doc.splitTextToSize(`Q${idx + 1} [${q.subject}]: ${q.question_text}`, 180);
      doc.text(qLines, 14, y);
      y += qLines.length * 6;

      if (q.options) {
        doc.setFontSize(9);
        doc.text(`(A) ${q.options.A}   (B) ${q.options.B}   (C) ${q.options.C}   (D) ${q.options.D}`, 18, y);
        y += 6;
      }
      doc.setFontSize(9);
      doc.text(`Answer: ${q.correct_answer} (+${q.marks}/-${q.negative_marks})`, 18, y);
      y += 9;
    });

    doc.save(`${test.title.replace(/\s+/g, "_")}_Paper.pdf`);
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4 border-b pb-4">
        <div>
          <h2 className="font-bold text-lg text-slate-900">Manage Tests, Results & Exports</h2>
          <p className="text-xs text-slate-500">Select a mock test to view student rankings or download papers & result sheets.</p>
        </div>

        <select
          value={selectedTestId}
          onChange={(e) => setSelectedTestId(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium"
        >
          {tests.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} ({t.exam_type})
            </option>
          ))}
        </select>
      </div>

      {/* Export Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={exportQuestionPaperPDF}
          className="bg-red-600 hover:bg-red-500 text-white text-xs font-semibold px-4 py-2.5 rounded-lg"
        >
          📄 Download Question Paper (PDF)
        </button>
        <button
          onClick={() => exportResults("xlsx")}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2.5 rounded-lg"
        >
          📊 Export Results (Excel .xlsx)
        </button>
        <button
          onClick={() => exportResults("csv")}
          className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg"
        >
          📑 Export Results (CSV)
        </button>
      </div>

      {/* Student Leaderboard Table */}
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 border-b text-slate-700">
            <tr>
              <th className="p-3">Rank</th>
              <th className="p-3">Student Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Score</th>
              <th className="p-3">Submitted At</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredAttempts.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-500">
                  No students have submitted this test yet.
                </td>
              </tr>
            ) : (
              filteredAttempts.map((a, idx) => (
                <tr key={a.id}>
                  <td className="p-3 font-bold text-blue-700">#{idx + 1}</td>
                  <td className="p-3 font-medium">{a.profiles?.full_name || "Student"}</td>
                  <td className="p-3 text-slate-600">{a.profiles?.email}</td>
                  <td className="p-3 font-bold text-emerald-700">{a.score}</td>
                  <td className="p-3 text-xs text-slate-500">
                    {a.submitted_at ? new Date(a.submitted_at).toLocaleString() : "-"}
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
