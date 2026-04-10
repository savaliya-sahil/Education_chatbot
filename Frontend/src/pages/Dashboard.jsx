import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import { apiService } from "../utils/api";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

function Dashboard() {
  const [data, setData] = useState({
    points: 0,
    badges: [],
    weakAreas: [],
    topicsLearned: [],
    quizHistory: []
  });

  useEffect(() => {
    apiService.progress("guest").then((res) => setData(res.data)).catch(() => null);
  }, []);

  const doughnut = {
    labels: ["Points", "Next Milestone"],
    datasets: [
      {
        data: [data.points, Math.max(100 - data.points, 0)],
        backgroundColor: ["#00AEEF", "#1E293B"]
      }
    ]
  };

  const bar = {
    labels: data.quizHistory.map((item) => item.topic || "Quiz"),
    datasets: [
      {
        label: "Quiz Score %",
        data: data.quizHistory.map((item) => Math.round((item.score / item.total) * 100)),
        backgroundColor: "#00AEEF"
      }
    ]
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="glass-card rounded-3xl p-4">
        <h2 className="mb-3 text-xl">Progress Score</h2>
        <div className="mx-auto max-w-[260px]">
          <Doughnut data={doughnut} />
        </div>
      </div>

      <div className="glass-card rounded-3xl p-4">
        <h2 className="mb-3 text-xl">Quiz Performance</h2>
        {data.quizHistory.length ? <Bar data={bar} /> : <p className="text-white/70">No quiz data yet.</p>}
      </div>

      <div className="glass-card rounded-3xl p-4">
        <h3 className="mb-2 text-lg">Badges</h3>
        <div className="flex flex-wrap gap-2">
          {data.badges.length ? data.badges.map((badge) => <span key={badge} className="rounded-full bg-neonBlue/20 px-3 py-1 text-sm">{badge}</span>) : <p className="text-white/70">Earn your first badge by staying consistent.</p>}
        </div>
      </div>

      <div className="glass-card rounded-3xl p-4">
        <h3 className="mb-2 text-lg">Weakness Analyzer</h3>
        <ul className="space-y-2 text-sm">
          {data.weakAreas.length ? data.weakAreas.map((topic) => <li key={topic}>• {topic}</li>) : <li>No weak areas detected yet.</li>}
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;
