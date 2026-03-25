import { supabase } from "@/lib/supabase";

interface ContactSubmission {
  name: string;
  email: string;
  message: string;
}

export async function submitContactForm(
  data: ContactSubmission
): Promise<void> {
  const { error } = await supabase.from("contact_submissions").insert({
    ...data,
    created_at: new Date().toISOString(),
  });

  if (error) throw error;

  // TODO: Send email notification via Resend or Supabase Edge Function
}
