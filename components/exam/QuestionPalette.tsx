"use client";

export default function QuestionPalette({
  questions,
  currentIdx,
  responses,
  visited,
  marked,
  onJump,
}: {
  questions: any[];
  currentIdx: number;
  responses: Record<string, string>;
  visited: Record<string, boolean>;
  marked: Record<string, boolean>;
  onJump: (index: number) => void;
}) {
  function getColor(qId: string) {
    const ans = !!responses[qId];
    const rev = !!marked[qId];
    if (ans && rev) return "bg-purple-700 text-white ring-2 ring-emerald-400";
    if (rev) return "bg-purple-600 text-white";
    if (ans) return "bg-emerald-600 text-white";
    if (visited[qId]) return "bg-red-500 text-white";
    return "bg-slate-200 text-slate-800";
  }

  const answered = questions.filter((q) => !!responses[q.id] && !marked[q.id]).length;
  const review = questions.filter((q) => !!marked[q.id]).length;
  const unvisited = questions.filter((q) => !visited[q.id] && !responses[q.id]).length;
  const unanswered = questions.length - answered - review - unvisited;

  return (
    <div className="bg-white rounded-xl border border-slate-300 p-4 shadow-sm h-fit">
      <h3 className="font-bold text-sm border-b pb-2 mb-3">Question Palette</h3>
      <div className="grid grid-cols-5 gap-2 mb-6">
        {questions.map((q, i) => (
          <button
            key={q.id}
            onClick={() => onJump(i)}
            className={`h-9 rounded font-bold text-xs ${getColor(q.id)} ${i === currentIdx ? "ring-2 ring-blue-500" : ""}`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="text-xs space-y-2 border-t pt-3 text-slate-600">
        <div className="flex justify-between">
          <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-emerald-600 inline-block" /> Answered</span>
          <strong>{answered}</strong>
        </div>
        <div className="flex justify-between">
          <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-red-500 inline-block" /> Not Answered</span>
          <strong>{unanswered}</strong>
        </div>
        <div className="flex justify-between">
          <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-slate-200 inline-block" /> Not Visited</span>
          <strong>{unvisited}</strong>
        </div>
        <div className="flex justify-between">
          <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-purple-600 inline-block" /> Marked for Review</span>
          <strong>{review}</strong>
        </div>
      </div>
    </div>
  );
}
