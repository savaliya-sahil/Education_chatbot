import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Header from "./components/Header";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Notes from "./pages/Notes";
import Planner from "./pages/Planner";
import GameMode from "./pages/GameMode";

const navItems = [
  { to: "/", label: "Chat" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/notes", label: "Notes" },
  { to: "/planner", label: "Planner" },
  { to: "/game", label: "Game Mode" }
];

function App() {
  const location = useLocation();

  return (
    <div className="app-shell min-h-screen text-white">
      <div className="aurora-bg" />
      <Header />

      <nav className="mx-auto flex max-w-6xl flex-wrap gap-3 px-4 pb-5">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `rounded-full border px-4 py-2 text-sm transition ${
                isActive
                  ? "border-[#86dbff] bg-[#1a406f]/70 text-[#d4efff] shadow-[0_0_18px_rgba(67,201,255,0.26)]"
                  : "border-[#88d7ff]/25 bg-[#0c2448]/35 hover:border-[#86dbff]/70"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className="mx-auto max-w-6xl px-4 pb-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="neon-frame rounded-3xl bg-[linear-gradient(180deg,rgba(9,20,42,0.58),rgba(5,14,31,0.68))] p-3 md:p-4"
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/planner" element={<Planner />} />
              <Route path="/game" element={<GameMode />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
