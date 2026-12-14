"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function MentorshipPage() {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", target_year: "2027", message: "" });
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    const { error } = await supabase.from("mentorship_registrations").insert([form]);
    if (error) {
      console.error(error);
      setStatus("error");
    } else {
      setStatus("done");
      setForm({ full_name: "", email: "", phone: "", target_year: "2027", message: "" });
    }
  }

  return (
    <div className="max-w-xl mx-auto py-14 px-4">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Mentorship Registration</h1>
      <p className="text-slate-600 mb-6">Fill in your details and an NSS JEE Cell mentor will reach out to you.</p>

      {status === "done" && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 rounded-lg mb-6 text-sm">
          Registration submitted successfully! Our team will contact you soon.
        </div>
      )}
      {status === "error" && (
        <div className="bg-red-50 border border-red-300 text-red-800 p-4 rounded-lg mb-6 text-sm">
          Something went wrong. Please check your connection and try again.
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
          <input
            required
            type="text"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            placeholder="Aarav Sharma"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email Address *</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            placeholder="aarav@example.com"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp / Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              placeholder="+91 9876543210"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Target JEE Year</label>
            <select
              value={form.target_year}
              onChange={(e) => setForm({ ...form, target_year: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="2027">JEE 2027</option>
              <option value="2028">JEE 2028</option>
              <option value="Dropper">Dropper Batch</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">What do you need help with?</label>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            placeholder="Time management, Physics backlogs, mock test strategy..."
          />
        </div>
        <button
          disabled={status === "saving"}
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-lg transition"
        >
          {status === "saving" ? "Submitting..." : "Register for Free Mentorship"}
        </button>
      </form>
    </div>
  );
}
