"use client";

import { useState } from "react";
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

  if (status === "sent") {
    return (
      <div className="bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-8 text-center">
        <div className="text-3xl mb-4">&#10003;</div>
        <h3 className="font-display font-semibold text-xl mb-2">
          {t("Message Sent", "تم الإرسال")}
        </h3>
        <p className="text-sm text-mawj-text-secondary">
          {t("We'll get back to you soon.", "سنتواصل معك قريبًا.")}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-8 space-y-6"
    >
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
      <div className="w-full">
        <label className="block text-sm font-medium text-mawj-text-secondary mb-2">
          {t("Message", "الرسالة")}
        </label>
        <textarea
          name="message"
          placeholder={t("Tell us about your project...", "أخبرنا عن مشروعك...")}
          required
          rows={5}
          className="w-full bg-mawj-dark border border-mawj-dark-border rounded-lg px-4 py-3 text-mawj-text-primary font-body text-sm transition-colors duration-150 placeholder:text-mawj-gray focus:outline-none focus:border-mawj-purple focus:ring-2 focus:ring-mawj-purple-light resize-none"
        />
      </div>
      <Button type="submit" className="w-full">
        {status === "sending"
          ? t("Sending...", "جاري الإرسال...")
          : t("Send Message", "إرسال الرسالة")}
      </Button>
    </form>
  );
}
