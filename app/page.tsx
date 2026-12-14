import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <span className="inline-block bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full mb-4">
            NOT ME BUT YOU • FREE JEE PREPARATION
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6">
            Crack JEE Main & Advanced with <span className="text-blue-400">NSS JEE Cell</span>
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto mb-8">
            Practice on a real NTA-interface Computer-Based Test platform, access curated chapter-wise question banks, and get 1-on-1 mentorship—completely free.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/tests"
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg shadow transition"
            >
              Attempt Mock Test →
            </Link>
            <Link
              href="/question-bank"
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-lg border border-white/20 transition"
            >
              Chapter-wise Question Bank
            </Link>
            <Link
              href="/mentorship"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-lg shadow transition"
            >
              Register for Mentorship
            </Link>
          </div>
        </div>
      </section>

      {/* Key Features Grid */}
      <section className="max-w-6xl mx-auto py-16 px-4">
        <h2 className="text-2xl font-bold text-center mb-10 text-slate-800">
          What We Offer Every Aspirant
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="text-blue-600 font-bold text-lg mb-2">🖥️ Real NTA CBT Interface</div>
            <p className="text-slate-600 text-sm">
              Experience authentic JEE Main & Advanced exam screens with live timers, question palettes, and instant scorecards.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="text-blue-600 font-bold text-lg mb-2">📚 Chapter-Wise Sheets</div>
            <p className="text-slate-600 text-sm">
              Download high-yield Physics, Chemistry, and Maths problem sets curated by top JEE rankers.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="text-blue-600 font-bold text-lg mb-2">🤝 1-on-1 Student Mentorship</div>
            <p className="text-slate-600 text-sm">
              Get strategy guidance, doubt support, and motivation directly from student volunteers who cleared JEE.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
