import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Plant AI — Delete Your Account | Mawj",
  description:
    "How to delete your Plant AI account and all associated data. Plant AI is developed by Mawj.",
  alternates: {
    canonical: "https://mawjtech.com/plantai/delete-account",
  },
  robots: { index: true, follow: true },
};

export default function PlantAiDeleteAccountPage() {
  return (
    <LegalPage
      appName="Plant AI by Mawj"
      docTitle="Delete Your Account"
      lastUpdated="July 2026"
      intro="You can delete your Plant AI account and all associated data at any time, either directly in the app or by contacting us. Deletion is permanent and cannot be undone."
      sections={[
        {
          title: "Delete your account in the app (fastest)",
          bullets: [
            'Open Plant AI and go to the "You" tab (bottom right)',
            "Scroll to the bottom of the screen",
            'Tap "Delete account"',
            "Confirm the deletion when prompted",
          ],
        },
        {
          title: "Or request deletion by email",
          body: [
            "If you can no longer access the app, email support@mawjtech.com from the email address linked to your Plant AI account with the subject \"Delete my account\". We will process your request within 30 days and confirm once completed.",
          ],
        },
        {
          title: "What gets deleted",
          bullets: [
            "Your account and sign-in credentials (email, name)",
            "All plants in your garden, including nicknames, notes, and watering history",
            "All plant photos you uploaded",
            "Your friend connections, garden code, and activity feed entries",
            "Your public garden profile (streaks, leaderboard entries)",
          ],
        },
        {
          title: "What is kept, and for how long",
          bullets: [
            "Nothing is kept after deletion completes — all personal data listed above is permanently removed from our systems",
            "Anonymized analytics and crash reports that contain no personal identifiers may be retained by our analytics provider (Google Firebase) per its standard retention windows",
            "Subscription billing records are held by Google Play / Apple App Store under their own policies — Plant AI never stores your payment details",
          ],
        },
        {
          title: "Questions",
          body: [
            "Contact us at support@mawjtech.com.",
            "Mawj — Istanbul, Turkey",
          ],
        },
      ]}
    />
  );
}
