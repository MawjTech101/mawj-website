# Design of the website

Made in December 2026 with the method **unslop** by Damir Sokolovsky ([@heydamir](https://x.com/heydamir),
[heydamir.design/unslop](https://heydamir.design/unslop)), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This file applies the method to this website. The look was
decided by the owner: the cinematic way of codeway.co, with our own identity.

## Direction

- **Product.** The home of two engineers in Istanbul who make their own apps, for people who want to try them.
- **Character.** Proud, plain, alive.
- **World.** The sea at night. Mawj is Arabic for waves.
- **Moment.** One wave, a long and calm swell. A thin line on black grows into it, it climbs over the headline, fills the
  screen and runs out. At the end of the page it comes back. The owner asked for smooth: the first
  version had several crests and was too noisy, the second stood almost still. Now one long swell crosses the screen in
  about ten seconds.
- **Signature.** Every new part of a page arrives on the front of such a swell, in its own colour.

## Rules

- **Three worlds.** Night and purple are Mawj. Deep green, off-white and Fraunces are Plant AI. Market paper and emerald
  are Native. A part has one world, never two.
- **One accent on the night:** `#c084fc` for text, `#a855f7` in the water. No gradient text, no coloured shadows, no glow
  outside the wave.
- **The logo is never drawn again.** The bar hides its wordmark on scroll. Over a light part of the page the word is dark
  and the wave has the deeper purple `#5c00c1`, as in the logo file for white ground.
- **Type.** Space Grotesk and Tajawal, weight 500 at most, 700 for large Arabic. Arabic has no letter spacing and taller
  lines.
- **Motion means something.** The leaf gets smaller because the app takes it in. The phone turns because another screen
  comes. A food is struck out because another one replaces it. Nothing moves only to move, except the water.
- **The scroll answers.** A part that stays in place has a line of steps that fills (`Rail.tsx`). Something moves with
  every bit of scroll, and the end of a part can be seen coming. A step can be tapped.
- **Pieces, not phones.** An app shows itself in pieces: the photo, the marker, the list, the reminder (`Scene.tsx`), or
  on a plate. A whole screen only where the whole day is the point.
- **Joining the test.** A sheet of cream paper. Two sleeping phones, told apart by their cameras and not by the logos of
  others. The one that is chosen wakes up with the app on it, and only then the address is asked for.
- **The dashboard** (`/admin`) begins every page in the night, with the first thing to know above the water, said in a
  sentence with real numbers. The work lies on the paper below. Twelve phones stand in the water, because Google wants
  twelve testers: lit for who is in, half out of the water for who is invited. What can be taken along, such as a line for
  Instagram or a new code, stands on a piece of purple water. Codes are tickets. A post is written on the page itself, in the look of the website, with tools that only come
  when they are needed. No boxes with icons, no decoration
  charts, and an empty page says what to do next.
- **The line of the logo** cuts the upper edge of a few pictures with people or stories behind them (`.wave-cut`).
- **Real pictures.** Their sources are in `pictures.md`. Preview pictures say so.
- **Words.** What it does, in short sentences. No numbers that we cannot show, no quotes, no prices.

## How the motion works

- `src/components/site/progress.ts` gives every `[data-pin]` the number `--p`, from 0 to 1. All choreography is CSS that
  reads it, in `src/styles/home.css`. The scroll stays the one of the browser.
- `src/components/site/wave-shader.ts` is the wave, one fragment shader without a library. `Wave.tsx` draws it only while
  it is on the screen and gives it fewer pixels on slow phones.
- The still version comes first in the stylesheet. It is what people see who asked for less motion, and without
  JavaScript. Check it after every change: emulate `prefers-reduced-motion` in the browser.

## What the audit found on the old website

Signs of the method's list, and what became of them:

| Sign | Now |
|---|---|
| Typewriter headline "Ride the Wave of Innovation / Automation / …" | "We make our own apps" |
| Uppercase labels with wide tracking above every part | gone |
| Purple blobs and glows behind every hero, pulsing dots, breathing lines | one wave |
| Nine centred parts on the home page, many with the same three columns | five parts, one idea each |
| Icons in every list, a sparkle for AI | gone |
| "4+ products shipped", "6-10 weeks", "Real users. Real revenue." | gone |
| A loading screen of two seconds on every visit | an opening, once per visit, over a page that is already there |
| English in the HTML also for Arabic readers, then swapped | `/ar`, its own pages, right to left from the first byte |
| Links to accounts that do not exist or belong to others | gone |
| A contact form that only pretended to send | the address, and a sign-up for the test that says so when it did not arrive |
