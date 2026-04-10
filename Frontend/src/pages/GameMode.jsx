import { useState } from "react";

const sampleQuestions = [
  { question: "What is 2 + 2?", options: ["2", "3", "4", "5"], answer: "4" },
  { question: "Acceleration unit?", options: ["m/s", "m/s2", "kg", "N"], answer: "m/s2" },
  { question: "H2O is?", options: ["Oxygen", "Water", "Hydrogen", "Helium"], answer: "Water" }
];

function GameMode() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [done, setDone] = useState(false);

  const current = sampleQuestions[index];

  const pick = (option) => {
    if (option === current.answer) setScore((s) => s + 10);

    const next = index + 1;
    if (next >= sampleQuestions.length) {
      setDone(true);
    } else {
      setIndex(next);
      setTimeLeft(Math.max(10, timeLeft - 5));
    }
  };

  return (
    <section className="glass-card rounded-3xl p-6">
      <h2 className="text-2xl">Study Game Mode</h2>
      <p className="mt-1 text-sm text-white/70">Level 1 | Timer: {timeLeft}s | Score: {score}</p>

      {done ? (
        <div className="mt-5 rounded-2xl border border-neonBlue/40 bg-neonBlue/10 p-4">
          <p className="text-lg">Ji khoooseee ji 😄✨ Game complete!</p>
          <p className="text-sm">Final score: {score}</p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          <h3 className="text-lg">{current.question}</h3>
          <div className="grid gap-2 md:grid-cols-2">
            {current.options.map((option) => (
              <button
                key={option}
                onClick={() => pick(option)}
                className="rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-left hover:border-neonBlue/60"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default GameMode;
