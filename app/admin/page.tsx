"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import QuestionManager from "@/components/admin/QuestionManager";
import TestBuilder from "@/components/admin/TestBuilder";
import ResultsAndExports from "@/components/admin/ResultsAndExports";
import ManageTests from "@/components/admin/ManageTests";


export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [tab, setTab] = useState<"questions" | "tests" | "manage" | "results" | "resources" | "mentorship">("questions");
  const [questions, setQuestions] = useState<any[]>([]);
  const [mentorships, setMentorships] = useState<any[]>([]);
  const [resForm, setResForm] = useState({ subject: "Physics", chapter: "", title: "", drive_url: "" });
  const [resMsg, setResMsg] = useState("");

  async function loadData() {
    const { data: q } = await supabase.from("questions").select("*").order("created_at", { ascending: false });
    if (q) setQuestions(q);
    const { data: m } = await supabase.from("mentorship_registrations").select("*").order("created_at", { ascending: false });
    if (m) setMentorships(m);
  }

  const [debugError, setDebugError] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data, error: authErr }) => {
      if (authErr || !data.user) {
        setDebugError("Not logged in: " + (authErr?.message || "No active session"));
        return;
      }
      const { data: p, error: dbErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (dbErr || !p) {
        setDebugError(`Profile lookup failed for UID ${data.user.id}: ${dbErr?.message || "Row not found"}`);
        return;
      }
      if (p.role !== "admin") {
        setDebugError(`Role is '${p.role}', expected 'admin'`);
        return;
      }
      setAuthorized(true);
      loadData();
    });
  }, [router]);

  async function addResource(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("resources").insert([resForm]);
    if (!error) {
      setResMsg("Study link added!");
      setResForm({ subject: "Physics", chapter: "", title: "", drive_url: "" });
    }
  }

  if (!authorized) {
  return (
    <div className="p-12 text-center">
      <p className="text-slate-600 font-medium">Verifying admin...</p>
      {debugError && (
        <p className="mt-4 inline-block bg-red-50 border border-red-300 text-red-700 px-4 py-2 rounded-lg text-sm">
          {debugError}
        </p>
      )}
    </div>
  );
}

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">NSS JEE Cell — Admin Panel</h1>
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: "questions", label: `Questions (${questions.length})` },
          { id: "tests", label: "Create Mock Test" },
          { id: "manage", label: "Manage Live Tests" },
          { id: "results", label: "Tests & Results (Exports)" },
          { id: "resources", label: "Chapter PDF Links" },
          { id: "mentorship", label: `Mentorship (${mentorships.length})` },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id as any)} className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === t.id ? "bg-slate-900 text-white" : "bg-white border"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "questions" && <QuestionManager onUpdated={loadData} />}
      {tab === "tests" && <TestBuilder questions={questions} onUpdated={loadData} />}
      {tab === "manage" && <ManageTests allQuestions={questions} />}
      {tab === "results" && <ResultsAndExports />}
      {tab === "resources" && (
        <form onSubmit={addResource} className="max-w-lg bg-white p-6 rounded-xl border space-y-3">
          <h2 className="font-bold text-lg">Add Chapter Study Link</h2>
          {resMsg && <p className="text-sm text-emerald-700">{resMsg}</p>}
          <select value={resForm.subject} onChange={(e) => setResForm({ ...resForm, subject: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
            <option>Physics</option><option>Chemistry</option><option>Mathematics</option>
          </select>
          <input required placeholder="Chapter" value={resForm.chapter} onChange={(e) => setResForm({ ...resForm, chapter: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          <input required placeholder="Title" value={resForm.title} onChange={(e) => setResForm({ ...resForm, title: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          <input required type="url" placeholder="Google Drive URL" value={resForm.drive_url} onChange={(e) => setResForm({ ...resForm, drive_url: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
          <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold">Add Link</button>
        </form>
      )}
      {tab === "mentorship" && (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 border-b"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Phone</th><th className="p-3">Year</th><th className="p-3">Message</th></tr></thead>
            <tbody className="divide-y">
              {mentorships.map((m) => (
                <tr key={m.id}><td className="p-3 font-medium">{m.full_name}</td><td className="p-3">{m.email}</td><td className="p-3">{m.phone}</td><td className="p-3">{m.target_year}</td><td className="p-3">{m.message}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
