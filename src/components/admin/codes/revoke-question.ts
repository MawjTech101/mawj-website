import type { Question } from "@/components/admin/use-ask";
import type { Offer } from "@/lib/dashboard/offers/offer";

const ENDS = "Their Premium from it stops now.";

/**
 * Asked before nobody can use the entry any more. Ending it for those who have it is a choice of its own, and all that is
 * left for one that was revoked before.
 */
export function revokeQuestion(offer: Offer): Omit<Question, "onConfirm"> {
  if (offer.revokedAt) return { title: "End it for people who used it?", text: ENDS, confirm: "End it", cancel: "Keep it" };
  return {
    title: offer.kind === "email" ? "Revoke this gift?" : "Revoke this code?",
    text: "Nobody can use it any more.",
    option: { label: "Also end it for people who used it", note: ENDS },
    confirm: "Revoke",
    cancel: "Keep it",
  };
}
