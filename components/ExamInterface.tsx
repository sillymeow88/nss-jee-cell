"use client";
import { useEffect, useRef, useState } from "react";
import ExamHeader from "./exam/ExamHeader";
import QuestionPalette from "./exam/QuestionPalette";
import ExamModals from "./exam/ExamModals";

export default function ExamInterface({
  test,
  questions,
  onSubmitExam,
}: {
  test: any;
  questions: any[];
  onSubmitExam: (responses: Record<string, string>) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>({ [questions[0]?.id]: true });
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(test.duration_minutes * 60);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showFullscreenModal, setShowFullscreenModal] = useState(false);

  const responsesRef = useRef(responses);
  const submittedRef = useRef(false);
  responsesRef.current = responses;

  function triggerFinalSubmit() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    localStorage.removeItem(`exam_${test.id}`);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    onSubmitExam(responsesRef.current);
  }

  useEffect(() => {
    const onVis = () => {
      if (document.hidden && !submittedRef.current) triggerFinalSubmit();
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && !submittedRef.current) setShowFullscreenModal(true);
    };
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(`exam_${test.id}`, JSON.stringify({ responses, marked }));
  }, [responses, marked, test.id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  async function reEnterFullScreen() {
    try {
      if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    } catch {}
    setShowFullscreenModal(false);
  }

  const currentQ = questions[idx];

  function goToQuestion(newIdx: number) {
    if (newIdx >= 0 && newIdx < questions.length) {
      setIdx(newIdx);
      setVisited((v) => ({ ...v, [questions[newIdx].id]: true }));
    }
  }

  function handleOption(opt: string) {
    const qId = currentQ.id;
    if (currentQ.question_type === "MULTI_CORRECT") {
      const prev = responses[qId] ? responses[qId].split(",") : [];
      const next = prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt].sort();
      setResponses({ ...responses, [qId]: next.join(",") });
    } else {
      setResponses({ ...responses, [qId]: opt });
    }
  }

  const answeredCount = questions.filter((q) => !!responses[q.id]).length;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <ExamHeader
        test={test} idx={idx} totalQuestions={questions.length} secondsLeft={secondsLeft}
        warnings={0} onSubmit={() => setShowSubmitModal(true)} questions={questions}
        currentSubject={currentQ.subject} onSelectSubject={goToQuestion}
      />

      <div className="flex-1 max-w-7xl w-full mx-auto grid lg:grid-cols-4 gap-4 p-4">
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-300 p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <span className="font-bold text-blue-600">Question {idx + 1} ({currentQ.subject})</span>
              <span className="text-xs bg-slate-100 px-2.5 py-1 rounded font-semibold">
                {currentQ.question_type} | +{currentQ.marks} / -{currentQ.negative_marks}
              </span>
            </div>
            <p className="text-slate-900 text-base whitespace-pre-line mb-4">{currentQ.question_text}</p>
            {currentQ.image_url && <img src={currentQ.image_url} alt="Diagram" className="max-h-64 rounded border mb-4" />}

            {currentQ.question_type === "NUMERICAL" ? (
              <input
                type="text" value={responses[currentQ.id] || ""} placeholder="Enter answer"
                onChange={(e) => setResponses({ ...responses, [currentQ.id]: e.target.value })}
                className="border-2 border-blue-400 rounded-lg px-4 py-2 text-lg font-mono w-48 mt-4"
              />
            ) : (
              <div className="space-y-3 mt-4">
                {["A", "B", "C", "D"].map((opt) => {
                  const selected = (responses[currentQ.id] || "").split(",").includes(opt);
                  return (
                    <label
                      key={opt} onClick={() => handleOption(opt)}
                      className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer ${
                        selected ? "border-blue-600 bg-blue-600/10" : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${selected ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-800"}`}>
                        {opt}
                      </span>
                      <span className="text-sm text-slate-800">{currentQ.options?.[opt]}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 border-t pt-4 mt-8">
            <button disabled={idx === 0} onClick={() => goToQuestion(idx - 1)} className="bg-slate-200 disabled:opacity-40 text-slate-800 font-semibold px-4 py-2 rounded text-sm">
              ← Previous
            </button>
            <button onClick={() => goToQuestion(idx + 1)} className="bg-emerald-600 text-white font-semibold px-4 py-2 rounded text-sm">
              Save & Next →
            </button>
            <button onClick={() => { setMarked({ ...marked, [currentQ.id]: true }); goToQuestion(idx + 1); }} className="bg-purple-600 text-white font-semibold px-4 py-2 rounded text-sm">
              Mark for Review & Next
            </button>
            <button onClick={() => { const c = { ...responses }; delete c[currentQ.id]; setResponses(c); setMarked({ ...marked, [currentQ.id]: false }); }} className="bg-slate-200 text-slate-800 font-semibold px-4 py-2 rounded text-sm">
              Clear Response
            </button>
          </div>
        </div>

        <QuestionPalette questions={questions} currentIdx={idx} responses={responses} visited={visited} marked={marked} onJump={goToQuestion} />
      </div>

      <ExamModals
        showSubmit={showSubmitModal}
        onCloseSubmit={() => setShowSubmitModal(false)}
        onConfirmSubmit={triggerFinalSubmit}
        answeredCount={answeredCount}
        totalCount={questions.length}
        showFullscreenGuard={showFullscreenModal}
        onReEnterFullscreen={reEnterFullScreen}
      />
    </div>
  );
}
