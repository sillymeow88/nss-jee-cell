"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Resource = {
  id: string;
  subject: string;
  chapter: string;
  title: string;
  drive_url: string;
};

export default function QuestionBankPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [subject, setSubject] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("resources").select("*").order("created_at", { ascending: false });
      if (data) setResources(data);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = subject === "All" ? resources : resources.filter((r) => r.subject === subject);

  return (
    <div className="max-w-5xl mx-auto py-14 px-4">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Chapter-wise Question Bank</h1>
      <p className="text-slate-600 mb-6">Download curated JEE problem sheets & PDFs organized by subject.</p>

      {/* Subject Filter Tabs */}
      <div className="flex gap-2 mb-8">
        {["All", "Physics", "Chemistry", "Mathematics"].map((tab) => (
          <button
            key={tab}
            onClick={() => setSubject(tab)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
              subject === tab ? "bg-blue-600 text-white" : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-500">Loading study material...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
          No sheets uploaded yet for {subject}. Admins can add Drive/PDF links from the Admin Panel!
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 flex justify-between items-center shadow-sm">
              <div>
                <span className="text-xs font-bold uppercase text-blue-600">{item.subject} • {item.chapter}</span>
                <h3 className="font-bold text-slate-800 mt-1">{item.title}</h3>
              </div>
              <a
                href={item.drive_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Open PDF ↗
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
