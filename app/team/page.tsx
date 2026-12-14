export default function TeamPage() {
  const members = [
    { name: "Overall Coordinator", role: "Head • NSS JEE Cell", dept: "Student Volunteer" },
    { name: "Academics & Test Lead", role: "Physics & Test Series", dept: "Content Team" },
    { name: "Mentorship Coordinator", role: "Student Outreach", dept: "Mentorship Wing" },
    { name: "Tech & Web Lead", role: "Platform Development", dept: "Technical Team" },
  ];

  return (
    <div className="max-w-5xl mx-auto py-14 px-4">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Meet Our Team</h1>
      <p className="text-slate-600 mb-8">The student volunteers behind NSS JEE Cell. (You can update names anytime here!)</p>
      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
        {members.map((m) => (
          <div key={m.name} className="bg-white p-5 rounded-xl border border-slate-200 text-center shadow-sm">
            <div className="w-16 h-16 bg-blue-100 text-blue-700 font-bold text-xl rounded-full flex items-center justify-center mx-auto mb-3">
              {m.name[0]}
            </div>
            <h3 className="font-bold text-slate-800">{m.name}</h3>
            <p className="text-xs text-blue-600 font-medium mt-1">{m.role}</p>
            <p className="text-xs text-slate-500 mt-1">{m.dept}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
