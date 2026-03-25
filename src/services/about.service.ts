import { supabase } from "@/lib/supabase";
import type { Founder, JourneyMilestone } from "@/lib/types";

export async function getFounders(): Promise<Founder[]> {
  const { data, error } = await supabase
    .from("founders")
    .select("*")
    .order("order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getJourneyMilestones(): Promise<JourneyMilestone[]> {
  const { data, error } = await supabase
    .from("journey_milestones")
    .select("*")
    .order("order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}
