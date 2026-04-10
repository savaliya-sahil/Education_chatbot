import { useState } from "react";
import { apiService } from "../utils/api";

function Planner() {
  const [goal, setGoal] = useState("");
  const [days, setDays] = useState(7);
  const [plan, setPlan] = useState([]);

  const createPlan = async (e) => {
    e.preventDefault();
    const { data } = await apiService.studyPlan({ userId: "guest", goal, days, level: "beginner" });
    setPlan(data.plan || []);
  };

  return (
    <section className="space-y-4">
      <form onSubmit={createPlan} className="glass-card grid gap-3 rounded-3xl p-5 md:grid-cols-3">
        <input
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="Set study goal (e.g., Algebra in 7 days)"
          className="rounded-xl border border-white/20 bg-black/30 px-3 py-2"
          required
        />
        <input
          type="number"
          min={1}
          max={30}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="rounded-xl border border-white/20 bg-black/30 px-3 py-2"
        />
        <button className="rounded-xl bg-neonBlue px-4 py-2 font-semibold text-black">Generate Smart Planner</button>
      </form>

      <div className="grid gap-3 md:grid-cols-2">
        {plan.length ? (
          plan.map((item, index) => (
            <article key={index} className="glass-card rounded-2xl p-4">
              <h3 className="text-neonBlue">Day {item.day || index + 1}</h3>
              <p className="font-semibold">{item.focus || "Focus topic"}</p>
              <p className="text-sm text-white/80">Tasks: {(item.tasks || []).join(", ") || "-"}</p>
              <p className="text-sm text-white/80">Quiz: {item.quiz || "Quick revision"}</p>
            </article>
          ))
        ) : (
          <p className="text-white/70">No plan yet. Create one now.</p>
        )}
      </div>
    </section>
  );
}

export default Planner;
