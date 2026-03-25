// ============================================
// CMS Data Types — matches Supabase schema
// ============================================

export type ProjectType = "case-study" | "product";

export interface ProjectJourneyStep {
  title: string;
  title_ar?: string;
  description: string;
  description_ar?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  title_ar?: string;
  short_description: string;
  short_description_ar?: string;
  long_description: string;
  long_description_ar?: string;
  challenge: string;
  challenge_ar?: string;
  features: string;
  features_ar?: string;
  results?: string;
  results_ar?: string;
  impact?: string;
  impact_ar?: string;
  thumbnail: string;
  home_image?: string;
  images: string[];
  logo?: string;
  color: string;
  tech_stack: string[];
  categories: string[];
  project_type: ProjectType;
  project_link?: string;
  journey: ProjectJourneyStep[];
  order: number;
  created_at: string;
}

export interface Founder {
  id: string;
  name: string;
  name_ar?: string;
  title: string;
  title_ar?: string;
  bio: string;
  bio_ar?: string;
  expertise: string[];
  photo?: string;
  order: number;
}

export interface JourneyMilestone {
  id: string;
  title: string;
  title_ar?: string;
  description: string;
  description_ar?: string;
  year: string;
  sector: string;
  order: number;
}

export interface Service {
  id: string;
  title: string;
  title_ar?: string;
  description: string;
  description_ar?: string;
  capabilities: string[];
  icon?: string;
  order: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  title_ar?: string;
  excerpt: string;
  excerpt_ar?: string;
  content: string;
  content_ar?: string;
  author: string;
  category: string;
  tags: string[];
  featured_image?: string;
  published_at: string;
  status: "draft" | "published";
  reading_time?: number;
}

export interface ContactInfo {
  email: string;
  whatsapp: string;
  location: string;
  social: {
    instagram?: string;
    linkedin?: string;
    x?: string;
    tiktok?: string;
  };
}

export interface HeroContent {
  headline: string;
  headline_ar?: string;
  subheadline: string;
  subheadline_ar?: string;
  cta_primary_label: string;
  cta_primary_link: string;
  cta_secondary_label: string;
  cta_secondary_link: string;
}

export interface SiteContent {
  hero: HeroContent;
  contact: ContactInfo;
  footer_tagline: string;
}
