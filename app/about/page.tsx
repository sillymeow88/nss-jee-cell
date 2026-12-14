export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto py-14 px-4">
      <h1 className="text-3xl font-bold text-slate-900 mb-4">About NSS JEE Cell</h1>
      <p className="text-slate-600 leading-relaxed mb-6">
        Driven by the National Service Scheme motto <strong>"Not Me But You"</strong>, the NSS JEE Cell is a student-led initiative dedicated to bridging the resource gap for aspiring engineers across India.
      </p>
      <div className="grid sm:grid-cols-2 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="font-bold text-lg text-blue-700 mb-2">Our Mission</h2>
          <p className="text-sm text-slate-600">
            Provide high-quality, NTA-pattern Computer-Based mock tests, structured study material, and personal mentorship completely free of cost.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="font-bold text-lg text-blue-700 mb-2">Why We Built This</h2>
          <p className="text-sm text-slate-600">
            Quality test series and guidance shouldn't be locked behind expensive paywalls. Our volunteers craft original problems and guide students through every phase of JEE prep.
          </p>
        </div>
      </div>
    </div>
  );
}
