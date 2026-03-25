import type { Metadata } from "next";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { ContactForm } from "@/components/contact/ContactForm";
import { CONTACT_INFO, SOCIAL_LINKS } from "@/lib/constants";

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

export default function ContactPage() {
  return (
    <div className="py-24 px-6 md:px-12">
      <div className="max-w-[1200px] mx-auto">
        <SectionLabel>Contact</SectionLabel>
        <SectionTitle>Let&apos;s Talk</SectionTitle>
        <p className="text-mawj-text-secondary max-w-[600px] mb-16 leading-relaxed">
          Have a project in mind? Need technical consulting? Or just want to say
          hi? Reach out.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {/* Contact info */}
          <div className="space-y-8">
            <ContactItem
              label="Email"
              value={CONTACT_INFO.email}
              href={`mailto:${CONTACT_INFO.email}`}
            />
            <ContactItem
              label="WhatsApp"
              value={CONTACT_INFO.whatsapp}
              href={`https://wa.me/${CONTACT_INFO.whatsapp.replace(/\+/g, "")}`}
            />
            <ContactItem
              label="Location"
              value={CONTACT_INFO.location}
            />

            {/* Social links */}
            <div>
              <span className="font-mono text-xs text-mawj-purple uppercase tracking-widest block mb-3">
                Social
              </span>
              <div className="flex gap-4">
                {Object.entries(SOCIAL_LINKS).map(([name, url]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-mawj-text-secondary hover:text-mawj-purple transition-colors capitalize"
                  >
                    {name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Contact form */}
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

function ContactItem({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div>
      <span className="font-mono text-xs text-mawj-purple uppercase tracking-widest block mb-2">
        {label}
      </span>
      {href ? (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          className="text-lg text-white hover:text-mawj-purple transition-colors"
        >
          {value}
        </a>
      ) : (
        <p className="text-lg text-white">{value}</p>
      )}
    </div>
  );
}
