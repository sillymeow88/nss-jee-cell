export default function InitiativesPage() {
  const items = [
    { title: "All-India Free CBT Test Series", desc: "Full-syllabus and part-syllabus JEE Main & Advanced mock tests on a real exam interface." },
    { title: "1-on-1 Peer Mentorship", desc: "Pairing JEE aspirants with college mentors for weekly strategy calls, timetable planning, and motivation." },
    { title: "Curated Chapter Sheets", desc: "Topic-wise practice problems handpicked to cover core JEE concepts without fluff." },
    { title: "Live Strategy & Doubt Sessions", desc: "Interactive workshops on exam temperament, revision techniques, and paper-attempting order." },
  ];

  return (
    <div className="max-w-5xl mx-auto py-14 px-4">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Our Initiatives</h1>
      <p className="text-slate-600 mb-8">Programs run by NSS volunteers to support JEE aspirants year-round.</p>
      <div className="grid md:grid-cols-2 gap-6">
        {items.map((item) => (
          <div key={item.title} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="font-bold text-lg text-slate-800 mb-2">{item.title}</h2>
            <p className="text-sm text-slate-600">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
