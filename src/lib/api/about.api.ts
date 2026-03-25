import type { Founder, JourneyMilestone } from "@/lib/types";

export async function fetchAbout(): Promise<{
  founders: Founder[];
  milestones: JourneyMilestone[];
}> {
  const res = await fetch("/api/about");
  if (!res.ok) throw new Error("Failed to fetch about data");
  return res.json();
}
