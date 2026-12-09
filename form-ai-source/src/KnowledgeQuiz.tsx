import { useState } from "react";

type Question = {
  phase: string;
  prompt: string;
  options: readonly string[];
  correct: number;
  explanation: string;
};

const questions: Question[] = [
  {
    phase: "01 · Grip",
    prompt: "Where should you place your hands for a standard strict pull-up?",
    options: [
      "Very far apart, with a loose grip",
      "Just outside shoulder width, with a secure grip",
      "Only on one side of the bar",
    ],
    correct: 1,
    explanation: "Start with a secure grip just outside shoulder width. Keep your wrists comfortable and your hands firmly on the bar.",
  },
  {
    phase: "02 · Set your shoulders",
    prompt: "What should you do before you begin pulling?",
    options: [
      "Swing your legs to build speed",
      "Relax your core and bend your knees repeatedly",
      "Set your shoulders, brace your core, and keep your body steady",
    ],
    correct: 2,
    explanation: "Set your shoulders and brace your midsection before you pull. A stable body helps you avoid using momentum.",
  },
  {
    phase: "03 · Pull",
    prompt: "Which movement is the best cue for the upward part of a strict pull-up?",
    options: [
      "Drive your elbows down as your chest rises",
      "Kick your legs forward",
      "Move only your head toward the bar",
    ],
    correct: 0,
    explanation: "Think about driving your elbows down while your chest moves toward the bar, rather than swinging or reaching with your neck.",
  },
  {
    phase: "04 · Top position",
    prompt: "What shows that you reached the top of a strict pull-up?",
    options: [
      "Your forehead touches the bar",
      "Your chin clears the bar without throwing your head back",
      "Your knees rise above your hips",
    ],
    correct: 1,
    explanation: "Aim for your chin above the bar with your neck in a comfortable, neutral position.",
  },
  {
    phase: "05 · Finish and lower",
    prompt: "How should you finish a complete, controlled repetition?",
    options: [
      "Drop quickly as soon as your chin passes the bar",
      "Stop halfway down and start swinging",
      "Lower under control until your elbows straighten",
    ],
    correct: 2,
    explanation: "Lower with control and return to straight elbows before starting the next strict repetition.",
  },
];

export function KnowledgeQuiz() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selection, setSelection] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);

  const question = questions[questionIndex];
  const correctSelection = selection === question.correct;
  const score = answers.reduce(
    (total, answer, index) => total + Number(answer === questions[index].correct),
    0,
  );

  function checkAnswer() {
    if (selection === null || checked) return;
    setAnswers((previous) => [...previous, selection]);
    setChecked(true);
  }

  function nextQuestion() {
    if (!checked) return;
    if (questionIndex === questions.length - 1) {
      setFinished(true);
      return;
    }
    setQuestionIndex((previous) => previous + 1);
    setSelection(null);
    setChecked(false);
  }

  function startAgain() {
    setQuestionIndex(0);
    setSelection(null);
    setChecked(false);
    setAnswers([]);
    setFinished(false);
  }

  return (
    <section id="knowledge-check" aria-labelledby="knowledge-check-heading" className="scroll-mt-8 bg-[#191a1a] px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#ff5c35]">Teach-a-skill · Interactive assessment</p>
            <h2 id="knowledge-check-heading" className="font-display text-5xl leading-none md:text-7xl">LEARN IT.<br /><span className="text-[#c9ff4a]">PROVE IT.</span></h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-white/65">
            Answer five questions about the pull-up steps you just learned. Each answer includes feedback so you can improve before practicing.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#0c0d0d] p-5 md:p-9">
          {finished ? (
            <div aria-live="polite">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#c9ff4a]">Knowledge check complete</p>
              <h3 className="mt-3 font-display text-5xl">YOUR SCORE: {score}/{questions.length}</h3>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">
                {score >= 4
                  ? "Nice work! You can identify the main steps of a strict pull-up. Review the demonstration before physical practice."
                  : "Keep learning. Read the corrections below, revisit the movement guide, and try the quiz again."}
              </p>
              <div className="mt-8 space-y-3">
                {questions.map((item, index) => {
                  const isCorrect = answers[index] === item.correct;
                  return (
                    <div key={item.phase} className="rounded-xl border border-white/10 bg-white/5 p-4">
                      <p className="text-sm font-semibold"><span className={isCorrect ? "text-[#c9ff4a]" : "text-[#ffb85e]"}>{isCorrect ? "Correct" : "Review"}</span> · {item.phase}</p>
                      <p className="mt-1 text-sm text-white/80">{item.prompt}</p>
                      {!isCorrect && <p className="mt-2 text-sm text-white/65">Correct answer: {item.options[item.correct]}</p>}
                    </div>
                  );
                })}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" onClick={startAgain} className="rounded-full bg-[#c9ff4a] px-6 py-3 text-sm font-bold text-black hover:bg-white">Try quiz again</button>
                <a href="#pull-up-animation" className="rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white hover:border-[#c9ff4a]">Review the movement guide</a>
                <a href="#coach" className="rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white hover:border-[#c9ff4a]">Build my training plan</a>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-[.14em] text-[#c9ff4a]">{question.phase}</p>
                <p className="text-sm text-white/65">Question {questionIndex + 1} of {questions.length}</p>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="Quiz question progress" aria-valuenow={questionIndex + 1} aria-valuemin={1} aria-valuemax={questions.length}>
                <div className="h-full rounded-full bg-[#c9ff4a] transition-all" style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} />
              </div>
              <h3 className="mt-8 max-w-3xl text-2xl font-bold leading-snug md:text-3xl">{question.prompt}</h3>
              <div className="mt-7 grid gap-3" role="group" aria-label="Answer choices">
                {question.options.map((option, index) => {
                  const chosen = selection === index;
                  const correct = checked && index === question.correct;
                  const wrong = checked && chosen && index !== question.correct;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={chosen}
                      disabled={checked}
                      onClick={() => setSelection(index)}
                      className={`rounded-2xl border px-5 py-4 text-left text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9ff4a] disabled:cursor-default ${correct ? "border-[#c9ff4a] bg-[#c9ff4a]/15" : wrong ? "border-[#ffb85e] bg-[#ffb85e]/10" : chosen ? "border-[#c9ff4a] bg-white/10" : "border-white/20 bg-white/5 hover:border-white/60"}`}
                    >
                      <span className="mr-3 text-white/45">{String.fromCharCode(65 + index)}.</span>{option}
                    </button>
                  );
                })}
              </div>
              {checked && (
                <div role="status" aria-live="polite" className="mt-6 rounded-2xl border border-[#c9ff4a]/35 bg-[#c9ff4a]/10 p-5">
                  <p className="font-bold text-[#c9ff4a]">{correctSelection ? "Correct!" : "Good try — here is the correct technique."}</p>
                  <p className="mt-2 text-sm leading-6 text-white/80">{question.explanation}</p>
                </div>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                {checked ? (
                  <button type="button" onClick={nextQuestion} className="rounded-full bg-[#c9ff4a] px-7 py-3 text-sm font-bold text-black hover:bg-white">
                    {questionIndex === questions.length - 1 ? "See my results" : "Next question"}
                  </button>
                ) : (
                  <button type="button" onClick={checkAnswer} disabled={selection === null} className="rounded-full bg-[#c9ff4a] px-7 py-3 text-sm font-bold text-black hover:bg-white disabled:cursor-not-allowed disabled:opacity-40">Check answer</button>
                )}
                <span className="text-xs text-white/45">No camera or personal data required.</span>
              </div>
            </div>
          )}
        </div>
        <p className="mt-5 text-xs leading-5 text-white/45">
          This is a knowledge quiz, not an evaluation of your physical movement. Use the visual demonstrations and practice within your ability.
        </p>
      </div>
    </section>
  );
}
