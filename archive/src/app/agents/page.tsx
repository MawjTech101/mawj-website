import type { Metadata } from "next";
import { AgentsContent } from "@/components/agents/AgentsContent";

export const metadata: Metadata = {
  title: "Meet Our Agents",
  description:
    "Meet Adam and Mira, Mawj's own AI agents. Adam guides visitors through what we build, and Mira scouts opportunities across the MENA market.",
  twitter: {
    card: "summary_large_image",
    title: "Meet Our Agents | Mawj",
    description:
      "Meet Adam and Mira, Mawj's own AI agents. Adam guides visitors through what we build, and Mira scouts opportunities across the MENA market.",
  },
};

export default function AgentsPage() {
  return <AgentsContent />;
}
