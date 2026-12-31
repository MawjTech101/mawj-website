import { ABOUT } from "./about.ts";
import { BLOG } from "./blog.ts";
import { CONTACT } from "./contact.ts";
import { HOME } from "./home.ts";
import { JOIN } from "./join.ts";
import { LINKS } from "./links.ts";
import { NATIVE } from "./native.ts";
import { PLANT_AI } from "./plantai.ts";
import { SERVICES } from "./services.ts";
import { SHARED } from "./shared.ts";

/** The originals of all texts. The names here are the beginning of every key in the database, so they never change. */
export const CONTENT = {
  home: HOME,
  plantai: PLANT_AI,
  native: NATIVE,
  services: SERVICES,
  about: ABOUT,
  contact: CONTACT,
  join: JOIN,
  links: LINKS,
  blog: BLOG,
  shared: SHARED,
};

export type ContentName = keyof typeof CONTENT;
export type ContentOf<Name extends ContentName> = (typeof CONTENT)[Name]["en"];
