import { motion } from "framer-motion";

function MessageBubble({ role, text }) {
  const isBot = role === "bot";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full ${isBot ? "justify-start" : "justify-end"}`}
    >
      <div className={`flex max-w-[82%] items-start gap-2 sm:max-w-[80%] md:max-w-[75%] ${isBot ? "" : "flex-row-reverse"}`}>
        {isBot && (
          <div className="pengu-avatar">
            <img
              src="/images/penguin.png"
              alt="Penguin assistant"
              className="bubble-penguin"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}
        <div className={`rounded-2xl px-3 py-2.5 md:px-4 md:py-3 ${isBot ? "msg-bot" : "msg-user"}`}>
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed md:text-base">{text}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default MessageBubble;
