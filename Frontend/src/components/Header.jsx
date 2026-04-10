import { motion } from "framer-motion";

function Header() {
  return (
    <header className="mx-auto max-w-6xl px-4 py-5">
      <motion.div
        initial={{ opacity: 0, x: -15 }}
        animate={{ opacity: 1, x: 0 }}
        className="hero-banner rounded-3xl px-4 py-4 md:px-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/images/penguin.png" alt="Pengu" className="hero-penguin" />
            <div>
              <p className="brand brand-glow text-2xl text-[#b8e6ff] md:text-3xl">PenguDrive AI</p>
              <p className="text-xs text-white/75 md:text-sm">Learn smart, drive your future</p>
            </div>
          </div>
          <div className="rounded-full border border-[#8ad8ff]/40 bg-[#0d315a]/60 px-4 py-2 text-xs text-[#c8ecff] md:text-sm">
            Neon Drive Tutor Mode
          </div>
        </div>

        <div className="mt-4 h-[2px] w-full rounded-full bg-gradient-to-r from-transparent via-[#7fd7ff] to-transparent opacity-80" />

        <div className="mt-3 flex items-center justify-between text-xs text-white/70 md:text-sm">
          <span>AI Study Assistant</span>
          <span>30/07/2025</span>
        </div>
      </motion.div>
    </header>
  );
}

export default Header;
