"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const { t } = useLocale();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");

    // TODO: Connect to Supabase Edge Function or Resend API
    // For now, simulate submission
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setStatus("sent");
  }

  return (
    <AnimatePresence mode="wait">
      {status === "sent" ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-10 text-center"
        >
          <div className="text-mawj-purple mb-6">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-10 h-10 mx-auto"
            >
              <path
                d="M4.5 12.75l6 6 9-13.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h3 className="font-display font-bold text-3xl mb-4 text-white">
            {t("Message Sent", "تم الإرسال")}
          </h3>
          <p className="text-mawj-text-secondary leading-relaxed max-w-[340px] mx-auto text-base">
            {t(
              "Thanks for reaching out. We'll get back to you within 24 hours.",
              "شكرًا لتواصلك معنا. سنرد عليك خلال 24 ساعة."
            )}
          </p>
          <button
            onClick={() => setStatus("idle")}
            className="mt-8 text-sm text-mawj-purple hover:text-mawj-purple-hover transition-colors font-medium"
          >
            {t("Send another message", "إرسال رسالة أخرى")}
          </button>
        </motion.div>
      ) : (
        <motion.div
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Subtle container for form fields only */}
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 md:p-10">
            <h3 className="font-display font-bold text-2xl mb-2 text-white">
              {t("Send us a message", "أرسل لنا رسالة")}
            </h3>
            <p className="text-sm text-mawj-text-secondary mb-8">
              {t(
                "Fill in the details below and we'll be in touch.",
                "أدخل التفاصيل أدناه وسنتواصل معك."
              )}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Input
                  label={t("Name", "الاسم")}
                  name="name"
                  placeholder={t("Your name", "اسمك")}
                  required
                />
                <Input
                  label={t("Email", "البريد الإلكتروني")}
                  name="email"
                  type="email"
                  placeholder={t("your@email.com", "بريدك@email.com")}
                  required
                />
              </div>

              <Input
                label={t("Subject", "الموضوع")}
                name="subject"
                placeholder={t(
                  "What's this about?",
                  "ما هو الموضوع؟"
                )}
              />

              <div className="w-full">
                <label className="block text-sm font-medium text-mawj-text-secondary mb-2">
                  {t("Message", "الرسالة")}
                </label>
                <textarea
                  name="message"
                  placeholder={t(
                    "Tell us about your project, goals, and timeline...",
                    "أخبرنا عن مشروعك وأهدافك والجدول الزمني..."
                  )}
                  required
                  rows={5}
                  className="w-full bg-transparent border border-white/[0.08] rounded-lg px-4 py-3 text-mawj-text-primary font-body text-sm transition-all duration-150 placeholder:text-mawj-gray focus:outline-none focus:border-mawj-purple focus:ring-2 focus:ring-mawj-purple/20 resize-none"
                />
              </div>

              <Button type="submit" className="w-full mt-2">
                {status === "sending" ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="opacity-25"
                      />
                      <path
                        d="M4 12a8 8 0 018-8"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        className="opacity-75"
                      />
                    </svg>
                    {t("Sending...", "جاري الإرسال...")}
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    {t("Send Message", "إرسال الرسالة")}
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="w-4 h-4"
                    >
                      <path
                        d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
              </Button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
