"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// Any component can open the widget by dispatching this event (see Hero's "Meet Adam" CTA).
export const OPEN_ADAM_EVENT = "mawj:open-adam";

const MAX_INPUT_CHARS = 1000;

export function AdamChat() {
  const { t, locale, dir } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const greeting = t(
    "Hi, I'm Adam, Mawj's AI assistant. Ask me anything about what we build, our past work, or how an engagement works.",
    "مرحباً، أنا آدم، مساعد موج الذكي. اسألني عن خدماتنا، أعمالنا السابقة، أو كيف نعمل مع عملائنا."
  );

  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_ADAM_EVENT, open);
    return () => window.removeEventListener(OPEN_ADAM_EVENT, open);
  }, []);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isThinking]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    const history = [...messages, { role: "user" as const, content: text }];
    setMessages(history);
    setInput("");
    setIsThinking(true);

    try {
      const res = await fetch("/api/adam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, locale }),
      });
      const json = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !json.reply) throw new Error(json.error ?? "no reply");
      setMessages((prev) => [...prev, { role: "assistant", content: json.reply! }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: t(
            "I'm having trouble connecting right now. You can reach the team directly on WhatsApp at +90 538 878 2103 or via the contact page.",
            "أواجه مشكلة في الاتصال حالياً. يمكنك التواصل مع الفريق مباشرة عبر واتساب +90 538 878 2103 أو صفحة التواصل."
          ),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  }, [input, isThinking, messages, locale, t]);

  return (
    <div dir={dir} className="fixed bottom-6 end-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute bottom-16 end-0 w-[calc(100vw-3rem)] max-w-[380px] h-[520px] max-h-[65svh] flex flex-col rounded-xl border border-mawj-dark-border bg-mawj-dark-surface shadow-lg overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-mawj-dark-border bg-mawj-dark">
              <Image
                src="/agents/adam-avatar-v2.png"
                alt="Adam"
                width={36}
                height={36}
                className="w-9 h-9 rounded-full object-cover border border-mawj-purple/50"
              />
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-white leading-tight">
                  {t("Adam", "آدم")}
                </p>
                <p className="text-xs text-mawj-text-secondary">
                  {t("Mawj AI assistant", "مساعد موج الذكي")}
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label={t("Close chat", "إغلاق المحادثة")}
                className="text-mawj-text-secondary hover:text-white transition-colors cursor-pointer text-xl leading-none px-1"
              >
                ×
              </button>
            </div>

            {/* Messages */}
            <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              <Bubble role="assistant">{greeting}</Bubble>
              {messages.map((m, i) => (
                <Bubble key={i} role={m.role}>
                  {m.content}
                </Bubble>
              ))}
              {isThinking && (
                <Bubble role="assistant">
                  <span className="inline-flex gap-1 items-center">
                    <Dot delay={0} />
                    <Dot delay={0.15} />
                    <Dot delay={0.3} />
                  </span>
                </Bubble>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-2 px-3 py-3 border-t border-mawj-dark-border bg-mawj-dark"
            >
              <input
                ref={inputRef}
                value={input}
                maxLength={MAX_INPUT_CHARS}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("Ask about Mawj…", "اسأل عن موج…")}
                className="flex-1 min-w-0 bg-mawj-dark-surface border border-mawj-dark-border rounded-lg px-3 py-2 text-base md:text-sm text-white placeholder:text-mawj-gray focus:outline-none focus:border-mawj-purple transition-colors"
              />
              <button
                type="submit"
                disabled={!input.trim() || isThinking}
                className="bg-mawj-purple hover:bg-mawj-purple-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer"
              >
                {t("Send", "إرسال")}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher */}
      <motion.button
        onClick={() => setIsOpen((v) => !v)}
        whileHover={{ y: -1 }}
        className="flex items-center gap-2.5 bg-mawj-purple hover:bg-mawj-purple-hover text-white font-body font-semibold text-sm px-5 py-3 rounded-full shadow-purple transition-colors cursor-pointer"
      >
        {/* Flowing wave — the Mawj motif, fading out toward the edges */}
        <svg
          className="relative w-6 h-3 shrink-0"
          viewBox="0 0 40 10"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="adam-wave-fade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="black" />
              <stop offset="0.3" stopColor="white" />
              <stop offset="0.7" stopColor="white" />
              <stop offset="1" stopColor="black" />
            </linearGradient>
            <mask id="adam-wave-mask">
              <rect x="0" y="0" width="40" height="10" fill="url(#adam-wave-fade)" />
            </mask>
          </defs>
          <g mask="url(#adam-wave-mask)">
            <path
              d="M0 5 Q5 0 10 5 T20 5 T30 5 T40 5 T50 5 T60 5"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <animateTransform
                attributeName="transform"
                type="translate"
                from="0 0"
                to="-20 0"
                dur="2.2s"
                repeatCount="indefinite"
              />
            </path>
          </g>
        </svg>
        <span className="relative">
          {isOpen ? t("Close", "إغلاق") : t("Meet Adam", "قابل آدم")}
        </span>
      </motion.button>
    </div>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  const isUser = role === "user";
  return (
    <div className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <Image
          src="/agents/adam-avatar-v2.png"
          alt="Adam"
          width={28}
          height={28}
          className="w-7 h-7 rounded-full object-cover border border-mawj-dark-border shrink-0"
        />
      )}
      <div
        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-mawj-purple text-white rounded-br-sm"
            : "bg-mawj-dark border border-mawj-dark-border text-white/90 rounded-bl-sm"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function Dot({ delay }: { delay: number }) {
  return (
    <motion.span
      className="w-1.5 h-1.5 rounded-full bg-mawj-text-secondary"
      animate={{ opacity: [0.3, 1, 0.3] }}
      transition={{ duration: 1, repeat: Infinity, delay }}
    />
  );
}
