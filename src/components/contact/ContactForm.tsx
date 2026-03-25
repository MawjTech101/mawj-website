"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );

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
          Message Sent
        </h3>
        <p className="text-sm text-mawj-text-secondary">
          We&apos;ll get back to you soon.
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
        label="Name"
        name="name"
        placeholder="Your name"
        required
      />
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="your@email.com"
        required
      />
      <div className="w-full">
        <label className="block text-sm font-medium text-mawj-text-secondary mb-2">
          Message
        </label>
        <textarea
          name="message"
          placeholder="Tell us about your project..."
          required
          rows={5}
          className="w-full bg-mawj-dark border border-mawj-dark-border rounded-lg px-4 py-3 text-mawj-text-primary font-body text-sm transition-colors duration-150 placeholder:text-mawj-gray focus:outline-none focus:border-mawj-purple focus:ring-2 focus:ring-mawj-purple-light resize-none"
        />
      </div>
      <Button type="submit" className="w-full">
        {status === "sending" ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}
