import { useState } from "react";
import { motion } from "framer-motion";

function ChatBox({ onSend, placeholder = "Type your topic or doubt..." }) {
  const [value, setValue] = useState("");

  const submit = (event) => {
    event.preventDefault();
    if (!value.trim()) return;
    onSend(value.trim());
    setValue("");
  };

  return (
    <form onSubmit={submit} className="glass-card neon-frame rounded-2xl p-3">
      <div className="flex flex-col gap-2 md:flex-row">
        <input
          className="neon-input w-full rounded-xl px-4 py-3 text-sm outline-none focus:border-[#9be3ff] md:text-base"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
        />
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          type="submit"
          className="chat-send min-h-[44px] rounded-xl px-5 py-3 text-sm font-semibold md:text-base"
        >
          Send
        </motion.button>
      </div>
    </form>
  );
}

export default ChatBox;
