export default function GalleryPage() {
  const events = [
    { title: "Offline Guidance Workshop", tag: "Outreach" },
    { title: "Mock Test Analysis Session", tag: "Academics" },
    { title: "Mentorship Orientation Drive", tag: "Mentorship" },
  ];

  return (
    <div className="max-w-5xl mx-auto py-14 px-4">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Gallery</h1>
      <p className="text-slate-600 mb-8">Glimpses from our workshops, mentorship drives, and student sessions.</p>
      <div className="grid md:grid-cols-3 gap-6">
        {events.map((ev) => (
          <div key={ev.title} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="h-44 bg-slate-200 flex items-center justify-center text-slate-500 text-sm">
              [Add Event Photo Here]
            </div>
            <div className="p-4">
              <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded">{ev.tag}</span>
              <h3 className="font-bold text-slate-800 mt-2">{ev.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
