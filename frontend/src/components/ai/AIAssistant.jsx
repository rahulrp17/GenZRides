import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  ArrowUp,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import DOMPurify from "dompurify";
import { aiAPI } from "../../services/endpoints";

/* Prompts double as a language demo — the assistant mirrors whichever
   language/style the customer writes in. */
const SUGGESTIONS = [
  "Fare from Trichy to Chennai",
  "Trichy airport la irundhu Chennai ku cab venum",
  "திருச்சியிலிருந்து சென்னை கேப் வேண்டும்",
  "Is airport pickup available?",
];

const FOLLOW_UPS = [
  "Cheapest cab for 4 people?",
  "How is the fare calculated?",
  "How do I cancel?",
];

function formatReply(text) {
  if (!text) return null;
  // Model output is untrusted (prompt injection could smuggle event
  // handlers/scripts). Sanitize to our tiny markdown subset before
  // dangerouslySetInnerHTML — strips everything except strong/em/code.
  const clean = (html) =>
    DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ["strong", "em", "code"],
      ALLOWED_ATTR: ["class"],
    });
  const lines = text.split("\n");
  return lines.map((line, i) => {
    let formatted = line
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-ed-ink">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em class="text-ed-ink/70">$1</em>')
      .replace(
        /`(.+?)`/g,
        '<code class="rounded-[2px] bg-ed-ink/[0.06] px-1 py-0.5 font-editorial-mono text-[11px] text-ed-wine">$1</code>'
      );

    if (line.startsWith("• ") || line.startsWith("- ")) {
      formatted = formatted.replace(/^[•-]\s/, "");
      return (
        <div key={i} className="flex gap-2 pl-0.5">
          <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ed-wine" />
          <span className="min-w-0 flex-1" dangerouslySetInnerHTML={{ __html: clean(formatted) }} />
        </div>
      );
    }
    if (line.trim() === "") return <div key={i} className="h-1.5" />;
    return <div key={i} dangerouslySetInnerHTML={{ __html: clean(formatted) }} />;
  });
}

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const resetChat = useCallback(() => {
    setMessages([]);
    setError(null);
    setInput("");
    setLoading(false);
  }, []);

  const sendMessage = useCallback(
    async (text) => {
      const msg = text.trim();
      if (!msg || loading) return;

      setError(null);
      // Snapshot history BEFORE appending (last 6 turns for follow-up context).
      let history = [];
      setMessages((prev) => {
        history = prev.slice(-6).map((m) => ({ role: m.role, content: m.content }));
        return [...prev, { role: "user", content: msg }];
      });
      setInput("");
      setLoading(true);

      try {
        const { data } = await aiAPI.chat(msg, history);
        if (data.success) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: data.data.reply },
          ]);
        } else {
          setError(data.message || "Failed to get response");
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Something went wrong. Please try again."
        );
      } finally {
        setLoading(false);
      }
    },
    [loading]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleRetry = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMsg) {
      setError(null);
      sendMessage(lastUserMsg.content);
    }
  };

  const showFollowUps = messages.length > 0 && messages.length <= 2 && !loading;

  return (
    <>
      {/* Launcher */}
      <Motion.button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="fixed bottom-[4.5rem] right-2 z-50 flex h-14 w-14 items-center justify-center rounded-full
          bg-ed-wine text-white ring-1 ring-white/40
          shadow-[0_14px_30px_-10px_rgba(26,26,26,0.7)]
          transition-colors duration-200 hover:bg-[#690000]"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        aria-label={isOpen ? "Close the GenZRides assistant" : "Ask the GenZRides assistant"}
        aria-expanded={isOpen}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <Motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X size={22} strokeWidth={2.2} />
            </Motion.span>
          ) : (
            <Motion.span
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <MessageSquareText size={22} strokeWidth={2} />
            </Motion.span>
          )}
        </AnimatePresence>

        {!isOpen && (
          <Motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full border border-ed-wine/40"
            animate={{ scale: [1, 1.45], opacity: [0.55, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </Motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <Motion.div
              className="fixed inset-0 z-50 bg-ed-ink/35 backdrop-blur-[2px] md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              aria-hidden
            />

            <Motion.div
              role="dialog"
              aria-modal="true"
              aria-label="GenZRides ride assistant"
              className="fixed z-50 flex flex-col overflow-hidden bg-ed-canvas font-editorial-body text-ed-ink
                inset-x-0 bottom-0 top-16
                md:inset-auto md:bottom-[5.5rem] md:right-3 md:h-[34rem] md:max-h-[78vh] md:w-[25.5rem]
                md:rounded-[10px] md:border md:border-ed-rule
                md:shadow-[0_34px_70px_-30px_rgba(26,26,26,0.55)]"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {/* Header — parchment band, mono eyebrow, serif title */}
              <div className="shrink-0 border-b border-ed-rule bg-ed-parchment px-4 py-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] bg-ed-wine text-white">
                    <Sparkles size={16} strokeWidth={2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial-mono text-[9px] font-medium uppercase tracking-[0.22em] text-ed-wine">
                      AI concierge
                    </p>
                    <h2 className="mt-0.5 truncate font-editorial text-[17px] font-bold leading-tight tracking-[-0.01em] text-ed-ink">
                      GenZRides assistant
                    </h2>
                    <p className="mt-0.5 text-[11px] leading-tight text-ed-ink/60">
                      English · தமிழ் · Tanglish
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={resetChat}
                      disabled={messages.length === 0 && !error}
                      className="rounded-[3px] p-2 text-ed-ink/55 transition-colors hover:bg-ed-ink/[0.06] hover:text-ed-ink disabled:opacity-30 disabled:hover:bg-transparent"
                      aria-label="Start a new conversation"
                      title="New conversation"
                    >
                      <RotateCcw size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="rounded-[3px] p-2 text-ed-ink/55 transition-colors hover:bg-ed-ink/[0.06] hover:text-ed-ink"
                      aria-label="Close assistant"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Transcript */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
                {messages.length === 0 && !loading && (
                  <div className="flex h-full flex-col justify-center">
                    <div className="flex items-center gap-3">
                      <span aria-hidden className="h-px w-8 shrink-0 bg-ed-wine" />
                      <span className="font-editorial-mono text-[9px] font-medium uppercase tracking-[0.24em] text-ed-wine">
                        Start here
                      </span>
                    </div>
                    <h3 className="mt-3 font-editorial text-[21px] font-bold leading-[1.2] tracking-[-0.01em] text-ed-ink">
                      Where are you headed?
                    </h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-ed-ink/65">
                      Real fares, airport runs and bookings — ask in English, தமிழ் or
                      Tanglish.
                    </p>

                    <ul className="mt-4 divide-y divide-ed-rule border-y border-ed-rule">
                      {SUGGESTIONS.map((prompt, i) => (
                        <li key={prompt}>
                          <button
                            type="button"
                            onClick={() => sendMessage(prompt)}
                            className="group flex w-full items-start gap-3 py-2.5 text-left transition-colors hover:text-ed-wine"
                          >
                            <span className="mt-[1px] font-editorial-mono text-[9px] font-medium tracking-[0.14em] text-ed-ink/35 group-hover:text-ed-wine/70">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <span className="min-w-0 flex-1 text-[12.5px] leading-snug">
                              {prompt}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {messages.length > 0 && (
                  <div className="space-y-3.5">
                    {messages.map((msg, i) => (
                      <div key={i}>
                        {msg.role === "assistant" ? (
                          <div className="flex gap-2.5">
                            <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-ed-wine text-white">
                              <Sparkles size={10} strokeWidth={2.4} />
                            </span>
                            <div className="min-w-0 flex-1 rounded-[3px] border border-ed-rule bg-ed-parchment/45 px-3 py-2.5 text-[13px] leading-[1.62] text-ed-ink">
                              {formatReply(msg.content)}
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-end">
                            <div className="max-w-[85%] rounded-[3px] bg-ed-ink px-3 py-2.5 text-[13px] leading-[1.55] text-white">
                              {msg.content}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    {loading && (
                      <div className="flex gap-2.5">
                        <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-ed-wine text-white">
                          <Sparkles size={10} strokeWidth={2.4} />
                        </span>
                        <div className="flex items-center gap-2 rounded-[3px] border border-ed-rule bg-ed-parchment/45 px-3 py-2.5">
                          <span className="flex gap-1" aria-hidden>
                            {[0, 1, 2].map((dot) => (
                              <Motion.span
                                key={dot}
                                className="h-1.5 w-1.5 rounded-full bg-ed-wine/70"
                                animate={{ opacity: [0.25, 1, 0.25] }}
                                transition={{
                                  duration: 1.1,
                                  repeat: Infinity,
                                  delay: dot * 0.18,
                                }}
                              />
                            ))}
                          </span>
                          <span className="font-editorial-mono text-[9px] uppercase tracking-[0.16em] text-ed-ink/50">
                            Checking live fares
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {error && (
                  <div className="mt-3 rounded-[3px] border border-red-300 bg-red-50 px-3 py-2.5">
                    <p className="text-[12.5px] leading-snug text-red-800">{error}</p>
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="mt-1.5 inline-flex items-center gap-1.5 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.14em] text-red-800 underline decoration-red-400 underline-offset-4 hover:text-red-900"
                    >
                      <RotateCcw size={10} /> Retry
                    </button>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Follow-ups */}
              {showFollowUps && (
                <div className="flex shrink-0 flex-wrap gap-2 border-t border-ed-rule px-4 py-2.5">
                  {FOLLOW_UPS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="shrink-0 whitespace-nowrap rounded-full border border-ed-ink/15 px-3 py-1.5 text-[11px] text-ed-ink/70 transition-colors hover:border-ed-wine/50 hover:text-ed-wine"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Composer */}
              <form
                onSubmit={handleSubmit}
                className="shrink-0 border-t border-ed-rule bg-white px-3 pb-2.5 pt-3"
              >
                <div className="flex items-center gap-2 rounded-[4px] border border-ed-ink/15 bg-white px-2.5 py-1.5 transition-colors focus-within:border-ed-wine/60 focus-within:ring-1 focus-within:ring-ed-wine/15">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask in English, தமிழ் or Tanglish…"
                    disabled={loading}
                    aria-label="Message the GenZRides assistant"
                    className="min-w-0 flex-1 bg-transparent py-1.5 text-[13px] text-ed-ink caret-ed-wine outline-none placeholder:text-ed-ink/40 disabled:opacity-60"
                    maxLength={500}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    aria-label="Send message"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] bg-ed-wine text-white transition-colors hover:bg-[#690000] disabled:opacity-30"
                  >
                    <ArrowUp size={15} strokeWidth={2.5} />
                  </button>
                </div>
                <p className="mt-1.5 px-0.5 text-center font-editorial-mono text-[9px] uppercase tracking-[0.14em] text-ed-ink/35">
                  Live fares from the booking engine
                </p>
              </form>
            </Motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
