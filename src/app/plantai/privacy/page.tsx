import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Plant AI — Privacy Policy | Mawj",
  description:
    "Privacy Policy for Plant AI, the plant identification and care app by Mawj. Learn what data we collect, how we use it, and your rights.",
  alternates: {
    canonical: "https://mawjtech.com/plantai/privacy",
  },
  robots: { index: true, follow: true },
};

export default function PlantAiPrivacyPage() {
  return (
    <LegalPage
      appName="Plant AI"
      docTitle="Privacy Policy"
      lastUpdated="July 2026"
      intro='PlantAI ("we", "our", "us") is developed and operated by Mawj. This Privacy Policy explains how we collect, use, and protect your information.'
      sections={[
        {
          title: "Information We Collect",
          bullets: [
            "Account information: email address, full name",
            "Plant photos you choose to scan or upload",
            "Location data (with your permission) for climate-based plant recommendations",
            "Garden activity: plants saved, watering records, favorites",
            "Device information: device type, operating system, app version",
          ],
        },
        {
          title: "How We Use Your Information",
          bullets: [
            "Plant identification and health assessment via Plant.id API",
            "Storing your garden data in Firebase (Google Cloud)",
            "Sending care reminders and notifications",
            "Managing your subscription via Google Play / App Store billing",
            "Improving our service and user experience",
          ],
        },
        {
          title: "Third-Party Services",
          bullets: [
            "Firebase (Google): authentication, database, file storage, analytics, crash reporting",
            "Plant.id API: plant identification and health assessment — your photos are sent to this service for analysis",
            "Google Play / Apple App Store: subscription and payment processing — we never see your payment details",
          ],
        },
        {
          title: "Photo Usage",
          body: [
            "Photos you scan are sent to Plant.id for identification. They are also stored in Firebase Storage linked to your account. We strip location metadata (EXIF data) from photos before upload.",
          ],
        },
        {
          title: "Location Data",
          body: [
            "We request location access solely for providing climate-based plant care recommendations. We do not track your location or share it with third parties.",
          ],
        },
        {
          title: "Data Retention & Deletion",
          body: [
            "Your data is stored as long as your account is active. You can delete your account and all associated data at any time from the Profile screen. Upon deletion, all your personal data, plants, and photos are permanently removed.",
          ],
        },
        {
          title: "Your Rights",
          bullets: [
            "Access: request a copy of your data",
            "Deletion: delete your account and all data",
            "Portability: export your data",
            "Correction: update your profile information",
          ],
        },
        {
          title: "Children's Privacy",
          body: [
            "PlantAI is not directed at children under 13. We do not knowingly collect personal information from children.",
          ],
        },
        {
          title: "Contact Us",
          body: [
            "If you have questions about this Privacy Policy, contact us at support@mawjtech.com.",
            "Mawj — Istanbul, Turkey",
            "www.mawjtech.com",
          ],
        },
      ]}
    />
  );
}
