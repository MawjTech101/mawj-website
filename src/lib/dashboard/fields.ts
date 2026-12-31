/**
 * The texts of the website in the order in which they stand on a page, with names for somebody who writes. A test makes
 * sure that no text of src/content is missing here.
 */

/** About the size that a text has on the page. */
export type Size = "big" | "mid" | "text";

type One = [path: string, name: string, size?: Size];

/** The same fields for every item of a list. "{n}" in a name is its number. An empty path is the item itself. */
interface Each {
  each: string;
  fields: One[];
}

type Entry = One | Each;

interface Group {
  title: string;
  entries: Entry[];
}

export interface PageFields {
  name: string;
  /** The address to look at it. */
  path: string;
  groups: Group[];
  /** For Google, and for people who do not see the pictures. Folded at the end. */
  unseen: Entry[];
}

const FOR_GOOGLE: Entry[] = [
  ["title", "Title for Google"],
  ["description", "Description for Google"],
];

const feature: One[] = [
  ["title", "Card {n}", "mid"],
  ["text", "Card {n}, text"],
];

const step: One[] = [
  ["text", "Step {n}", "mid"],
  ["name", "Step {n}, short"],
];

const honestCard = (card: string, name: string): One[] => [
  [`honest.cards.${card}.name`, `${name}, label`],
  [`honest.cards.${card}.title`, `${name}, front`, "mid"],
  [`honest.cards.${card}.text`, `${name}, back`],
];

export const FIELDS = {
  home: {
    name: "Home",
    path: "/",
    groups: [
      {
        title: "First screen",
        entries: [
          ["opening", "Above it, and headline at the end", "mid"],
          ["headline.before", "Headline, beginning", "big"],
          ["headline.accent", "Headline, middle", "big"],
          ["headline.after", "Headline, end", "big"],
          ["below", "Below it", "mid"],
          ["toApps", "Button to the apps"],
          ["toServices", "Button to the services"],
          ["hint.keys", "In the corner, on a computer"],
          ["hint.touch", "In the corner, on a phone"],
        ],
      },
      { title: "Who we are", entries: [{ each: "statement", fields: [["", "Line {n}", "mid"]] }] },
      {
        title: "Plant AI",
        entries: [
          ["plant.question", "Question", "big"],
          { each: "plant.steps", fields: step },
          ["plant.premium", "Mark for Premium"],
          ["plant.more", "Link"],
        ],
      },
      {
        title: "Native",
        entries: [
          { each: "native.steps", fields: step },
          ["native.swap.from", "The food that is swapped"],
          ["native.swap.to", "The food instead"],
          ["native.note", "Below the steps"],
          ["native.more", "Link"],
        ],
      },
      {
        title: "snowLEX",
        entries: [
          { each: "snowlex.steps", fields: step },
          ["snowlex.note", "Below the steps"],
          ["snowlex.more", "Link"],
        ],
      },
      {
        title: "RMTS",
        entries: [
          { each: "rmts.steps", fields: step },
          ["rmts.note", "Below the steps"],
          ["rmts.hint.keys", "Above the fingers, on a computer"],
          ["rmts.hint.touch", "Above the fingers, on a phone"],
          { each: "rmts.fingers", fields: [["", "Finger {n}"]] },
          ["rmts.photo", "Below the photo"],
        ],
      },
      {
        title: "The end",
        entries: [
          ["end.text", "Above the button", "mid"],
          ["plant.status", "Below the button"],
        ],
      },
    ],
    unseen: [
      ...FOR_GOOGLE,
      { each: "plant.steps", fields: [["alt", "Plant AI, picture {n}"]] },
      { each: "native.steps", fields: [["alt", "Native, picture {n}"]] },
      ["rmts.photoAlt", "RMTS, photo"],
      ["steps", "Name of the row of steps"],
    ],
  },
  plantai: {
    name: "Plant AI",
    path: "/plantai",
    groups: [
      {
        title: "First screen",
        entries: [
          ["headline", "Headline", "big"],
          ["intro", "Below it", "mid"],
          ["store", "Button to the App Store, on every page"],
          ["status", "Below the button"],
        ],
      },
      {
        title: "What is free",
        entries: [["free.title", "Headline", "big"], { each: "free.features", fields: feature }, ["free.limits", "Below the cards"]],
      },
      {
        title: "Premium",
        entries: [
          ["premium.title", "Headline", "big"],
          { each: "premium.features", fields: feature },
          { each: "premium.limits", fields: [["", "Limit {n}"]] },
          ["premium.trial", "Below the list"],
        ],
      },
      {
        title: "What it does not do",
        entries: [
          ["honest.headline.before", "Headline, beginning", "big"],
          ["honest.headline.swept", "Headline, on purple", "big"],
          ["honest.lead", "Below it"],
          ...honestCard("guess", "First card"),
          ...honestCard("data", "Second card"),
          ...honestCard("plants", "Third card"),
          ["honest.turn", "Button on the front"],
          ["honest.back", "Button on the back"],
          ["honest.policy", "Link"],
        ],
      },
      {
        title: "The end",
        entries: [
          ["end.title", "Headline", "big"],
          ["end.text", "Below it", "mid"],
        ],
      },
    ],
    unseen: [
      ...FOR_GOOGLE,
      ["heroAlt", "Picture on the first screen"],
      { each: "free.features", fields: [["alt", "Free, picture {n}"]] },
      { each: "premium.features", fields: [["alt", "Premium, picture {n}"]] },
    ],
  },
  native: {
    name: "Native",
    path: "/native",
    groups: [
      {
        title: "First screen",
        entries: [
          ["headline", "Headline", "big"],
          ["intro", "Below it", "mid"],
          ["action", "Button"],
          ["status", "Below the button"],
        ],
      },
      {
        title: "What it swaps",
        entries: [
          ["swaps.title", "Headline", "big"],
          ["swaps.text", "Below it", "mid"],
          {
            each: "swaps.list",
            fields: [
              ["from", "Swap {n}, from"],
              ["to", "Swap {n}, to"],
            ],
          },
        ],
      },
      { title: "Three cards", entries: [{ each: "more", fields: feature }] },
      {
        title: "The end",
        entries: [
          ["end.title", "Headline", "big"],
          ["end.text", "Below it", "mid"],
        ],
      },
    ],
    unseen: [
      ...FOR_GOOGLE,
      ["previewAlt", "Picture on the first screen"],
      ["swaps.becomes", "Between two foods, read aloud"],
      { each: "more", fields: [["alt", "Card {n}, picture"]] },
    ],
  },
  services: {
    name: "Services",
    path: "/services",
    groups: [
      {
        title: "First screen",
        entries: [
          ["headline", "Headline", "big"],
          ["intro", "Below it", "mid"],
        ],
      },
      {
        title: "Three ways",
        entries: [
          { each: "ways", fields: [["name", "Way {n}", "mid"], ["text", "Way {n}, text"], ["skills", "Way {n}, what it can involve"]] },
          ["gets", "Above the lists"],
          { each: "ways.0.gets", fields: [["", "Way 1, point {n}"]] },
          { each: "ways.1.gets", fields: [["", "Way 2, point {n}"]] },
          { each: "ways.2.gets", fields: [["", "Way 3, point {n}"]] },
          ["skills", "Above what it can involve"],
          ["unsure.title", "Below the three", "mid"],
          ["unsure.text", "Below the three, text"],
          ["unsure.action", "Below the three, button"],
        ],
      },
      {
        title: "What we build, also on the home page",
        entries: [
          ["kinds.title", "Headline", "big"],
          ["kinds.lead", "Below it", "mid"],
          { each: "kinds.list", fields: [["name", "Part {n}", "mid"], ["text", "Part {n}, text"]] },
          ["kinds.more", "Button on the home page"],
        ],
      },
      {
        title: "How it goes",
        entries: [
          ["process.title", "Headline", "big"],
          { each: "process.steps", fields: [["name", "Step {n}", "mid"], ["text", "Step {n}, text"]] },
        ],
      },
      {
        title: "The end",
        entries: [
          ["end.title", "Headline", "big"],
          ["end.text", "Below it", "mid"],
          ["end.action", "Button"],
        ],
      },
    ],
    unseen: FOR_GOOGLE,
  },
  about: {
    name: "About",
    path: "/about",
    groups: [
      {
        title: "First screen",
        entries: [
          ["headline.before", "Headline, beginning", "big"],
          ["headline.accent", "Headline, in purple", "big"],
          ["intro", "Below it", "mid"],
        ],
      },
      {
        title: "The two of you",
        entries: [
          {
            each: "people",
            fields: [
              ["name", "Person {n}", "mid"],
              ["role", "Person {n}, what they are"],
              ["text", "Person {n}, what they do"],
            ],
          },
        ],
      },
      {
        title: "Facts",
        entries: [
          {
            each: "facts",
            fields: [
              ["title", "Fact {n}", "mid"],
              ["text", "Fact {n}, text"],
            ],
          },
          ["built", "Above the names of the tools"],
        ],
      },
      {
        title: "The end",
        entries: [
          ["end.title", "Headline", "big"],
          ["end.text", "Below it", "mid"],
          ["end.action", "Button"],
        ],
      },
    ],
    unseen: [...FOR_GOOGLE, { each: "people", fields: [["alt", "Photo of person {n}"]] }],
  },
  contact: {
    name: "Contact",
    path: "/contact",
    groups: [
      {
        title: "The page",
        entries: [
          ["headline", "Headline", "big"],
          ["text", "Below it", "mid"],
          ["help", "Link to the help"],
        ],
      },
    ],
    unseen: FOR_GOOGLE,
  },
  join: {
    name: "Join the test",
    path: "/plantai/test",
    groups: [
      { title: "On every page", entries: [["action", "Button", "mid"]] },
      {
        title: "The form",
        entries: [
          ["title", "Headline", "big"],
          ["phone", "Question", "mid"],
          ["phones.android.name", "First phone", "mid"],
          ["phones.android.when", "First phone, since when"],
          ["phones.iphone.name", "Second phone", "mid"],
          ["phones.iphone.when", "Second phone, since when"],
          ["email", "Above the address"],
          ["phones.android.hint", "Below the address, Android"],
          ["phones.iphone.hint", "Above the button to the App Store"],
          ["send", "Button"],
          ["sending", "Button while it sends"],
          ["use", "Below the button"],
          ["privacy", "Link"],
        ],
      },
      {
        title: "The thank-you",
        entries: [
          ["done", "Headline", "big"],
          ["thanks.before", "Before their address"],
          ["thanks.after", "After it"],
          ["close", "Button"],
          ["back", "Button on the page"],
        ],
      },
      {
        title: "When something is wrong",
        entries: [
          ["problems.empty", "No address"],
          ["problems.invalid", "A wrong address"],
          ["problems.busy", "Too many people at once"],
          ["problems.failed", "No connection"],
          ["orWrite", "Before your mail address"],
        ],
      },
      {
        title: "The page for links",
        entries: [
          ["page.headline", "Headline", "big"],
          ["page.text", "Below it", "mid"],
        ],
      },
    ],
    unseen: [
      ["page.title", "Title for Google"],
      ["page.description", "Description for Google"],
      ["page.noScript", "For browsers without JavaScript"],
    ],
  },
  links: {
    name: "Links",
    path: "/links",
    groups: [
      {
        title: "First screen",
        entries: [
          ["headline", "Headline", "big"],
          ["text", "Below it", "mid"],
        ],
      },
      {
        title: "Your links. One shows as soon as its address begins with https:// or /",
        entries: [
          {
            each: "links",
            fields: [
              ["name", "Link {n}", "mid"],
              ["text", "Link {n}, below its name"],
              ["address", "Link {n}, address"],
            ],
          },
        ],
      },
      {
        title: "Where people find you. The icon wakes up as soon as it has an address",
        entries: [
          {
            each: "places",
            fields: [
              ["name", "Place {n}", "mid"],
              ["address", "Place {n}, address"],
            ],
          },
          ["soon", "Read out for an icon that sleeps"],
          ["home", "The way to the website, at the bottom"],
        ],
      },
    ],
    unseen: FOR_GOOGLE,
  },
  blog: {
    name: "Blog",
    path: "/blog",
    groups: [
      {
        title: "The list of posts",
        entries: [
          ["headline", "Headline", "big"],
          ["lead", "Below it", "mid"],
          ["otherLanguage", "When the posts are only in the other language"],
        ],
      },
      {
        title: "A post",
        entries: [
          ["back", "Link to the list"],
          ["toRead", "After \"3 minutes\""],
          ["by", "Before the name"],
        ],
      },
    ],
    unseen: [...FOR_GOOGLE, ["contents", "Name of the list of headings"]],
  },
  shared: {
    name: "Menu and footer",
    path: "/",
    groups: [
      {
        title: "The menu",
        entries: [
          ["menu.plantai", "First page", "mid"],
          ["menu.native", "Second page", "mid"],
          ["menu.services", "Third page", "mid"],
          ["menu.about", "Fourth page", "mid"],
          ["menu.contact", "Fifth page", "mid"],
          ["menu.blog", "The blog", "mid"],
          ["bar.open", "Button on a phone"],
          ["bar.close", "The same button, when it is open"],
        ],
      },
      {
        title: "The footer",
        entries: [
          ["footer.mawj", "Above the pages"],
          ["footer.app", "Above the pages of the app"],
          ["legal.help", "Help"],
          ["legal.privacy", "Privacy"],
          ["legal.terms", "Terms"],
          ["legal.deleteAccount", "Delete account"],
          ["footer.mail", "Above your mail address"],
          ["footer.place", "Place"],
          ["enter", "Next to the last button of a page"],
        ],
      },
    ],
    unseen: [
      ["bar.home", "The logo, read aloud"],
      ["bar.main", "The menu, read aloud"],
      ["bar.mail", "The letter, read aloud"],
      ["bar.sound", "The button for the sound, read aloud"],
    ],
  },
} satisfies Record<string, PageFields>;

/** One text that can be changed. */
export interface Field {
  key: string;
  name: string;
  size: Size;
}

/** The fields of a part, as many as the page has in this language. `texts` are all texts of the page by their key. */
export function fieldsOf(page: string, entries: readonly Entry[], texts: ReadonlyMap<string, string>): Field[] {
  return entries
    .flatMap((entry) => (Array.isArray(entry) ? [toField(page, entry)] : eachOf(page, entry, texts)))
    .filter(({ key }) => texts.has(key));
}

const toField = (page: string, [path, name, size = "text"]: One): Field => ({ key: `${page}.${path}`, name, size });

function eachOf(page: string, { each, fields }: Each, texts: ReadonlyMap<string, string>): Field[] {
  const start = `${page}.${each}.`;
  const numbers = [...texts.keys()].filter((key) => key.startsWith(start)).map((key) => Number(key.slice(start.length).split(".")[0]));
  return [...new Set(numbers)].flatMap((i) =>
    fields.map(([path, name, size]) =>
      toField(page, [[each, i, path].filter((part) => part !== "").join("."), name.replace("{n}", String(i + 1)), size]),
    ),
  );
}
