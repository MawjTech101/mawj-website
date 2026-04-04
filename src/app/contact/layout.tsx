import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Mawj. Email, WhatsApp, or send us a message.",
  twitter: {
    card: "summary_large_image",
    title: "Contact | Mawj",
    description:
      "Get in touch with Mawj. Email, WhatsApp, or send us a message.",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
