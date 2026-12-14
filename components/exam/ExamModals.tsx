"use client";

export default function ExamModals({
  showSubmit,
  onCloseSubmit,
  onConfirmSubmit,
  answeredCount,
  totalCount,
  showFullscreenGuard,
  onReEnterFullscreen,
}: {
  showSubmit: boolean;
  onCloseSubmit: () => void;
  onConfirmSubmit: () => void;
  answeredCount: number;
  totalCount: number;
  showFullscreenGuard: boolean;
  onReEnterFullscreen: () => void;
}) {
  return (
    <>
      {showSubmit && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 p-6 shadow-2xl space-y-5 text-center">
            <h3 className="text-xl font-bold text-slate-900">Submit Your Exam?</h3>
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border text-sm">
              <div>
                <span className="text-xs text-slate-500 block">Answered</span>
                <strong className="text-emerald-600 text-lg">{answeredCount}</strong>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Unanswered</span>
                <strong className="text-red-500 text-lg">{totalCount - answeredCount}</strong>
              </div>
            </div>
            <p className="text-xs text-slate-600">Once submitted, you cannot change your answers.</p>
            <div className="flex gap-3 pt-1">
              <button
                onClick={onCloseSubmit}
                className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold py-2.5 rounded-xl text-sm"
              >
                Cancel (Continue Test)
              </button>
              <button
                onClick={onConfirmSubmit}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                Yes, Submit Test
              </button>
            </div>
          </div>
        </div>
      )}

      {showFullscreenGuard && !showSubmit && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border-2 border-amber-500 p-6 shadow-2xl space-y-4 text-center">
            <div className="text-3xl">⚠️</div>
            <h3 className="text-xl font-bold text-slate-900">Full-Screen Mode Exited</h3>
            <p className="text-sm text-slate-600">
              This exam must be taken in <strong>Full-Screen Mode</strong>. Return to full-screen to continue, or proceed in normal screen to auto-submit your test.
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                onClick={onReEnterFullscreen}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                Return to Full-Screen & Continue Test
              </button>
              <button
                onClick={onConfirmSubmit}
                className="w-full bg-red-600 hover:bg-red-500 text-white font-semibold py-2.5 rounded-xl text-sm"
              >
                Continue in Normal Screen (Auto-Submit)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
