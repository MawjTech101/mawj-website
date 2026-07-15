export const NAV_ITEMS = [
  { label: "Services", labelAr: "خدماتنا", href: "/services" },
  { label: "Portfolio", labelAr: "أعمالنا", href: "/portfolio" },
  { label: "About Us", labelAr: "من نحن", href: "/about" },
  { label: "Agents", labelAr: "وكلاؤنا", href: "/agents" },
  { label: "Blog", labelAr: "المدونة", href: "/blog" },
  { label: "Contact", labelAr: "تواصل", href: "/contact" },
] as const;

export const SOCIAL_LINKS = {
  instagram: "#", // [PLACEHOLDER]
  linkedin: "#", // [PLACEHOLDER]
  x: "#", // [PLACEHOLDER]
  tiktok: "#", // [PLACEHOLDER]
} as const;

export const CONTACT_INFO = {
  email: "hello@mawjtech.com", // [PLACEHOLDER]
  whatsapp: "+905388782103",
  location: "Istanbul, Turkey",
  locationAr: "إسطنبول، تركيا",
} as const;

export const SITE_CONFIG = {
  name: "Mawj",
  nameAr: "موج",
  tagline: "Inventing the Future with Code",
  taglineAr: "نبتكر المستقبل بالبرمجة",
  url: "https://mawjtech.com",
} as const;
