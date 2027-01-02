# Design of the website

Made in December 2026 with the method **unslop** by Damir Sokolovsky ([@heydamir](https://x.com/heydamir),
[heydamir.design/unslop](https://heydamir.design/unslop)), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This file applies the method to this website. The look was
decided by the owner: the cinematic way of codeway.co, with our own identity.

## Direction

- **Product.** The home of two engineers in Istanbul who make their own apps, for people who want to try them.
- **Character.** Proud, plain, alive.
- **World.** A sea of 13,000 keys. Mawj is Arabic for waves, and keys are what two engineers have under their hands.
- **Moment.** The keys rise into a wave that breaks next to the headline. With the scroll the camera goes through its
  barrel, the keys spell the name in Arabic, grow into the plant of Plant AI, become the pan of Native, the snowflake of snowLEX and the glove of RMTS, sink back at night
  around one lit keyboard for the services, and at the end the sun comes up: it is an Enter key.
- **Signature.** The sea is a keyboard. Type, and the keys you press jump out of the water. Enter opens what the last part
  asks for, Escape leads home from an address that does not exist.

## Rules

- **The sea carries the page.** Text stands on the sky, never on moving keys. Small words on the water get a slip of
  paper (`.slip`), long parts get solid ground (`.land`).
- **Buttons are keys.** They have a side, they go down when pressed, and orange is only for Enter: the one thing to do.
- **Five worlds.** Dawn, night and purple are Mawj. Deep green, off-white and Fraunces are Plant AI. Market paper and emerald
  are Native. Ice blue and snow are snowLEX, a red dusk and a black glove are RMTS: we worked on both, they are not apps of ours. A part has one world, never two.
- **No gradient text, no coloured shadows, no glow** except the lit keys at night.
- **The logo is never drawn again.** The bar hides its wordmark on scroll. Over a light part of the page the word is dark
  and the wave has the deeper purple `#5c00c1`, as in the logo file for white ground.
- **Type.** Space Grotesk and Tajawal, 600 for headlines, 700 for keys and large Arabic. Arabic has no letter spacing and
  taller lines, and its sea is mirrored: the wave breaks from right to left.
- **The glove answers the hand.** Pointing at a finger bends it, holding the hand closes it, every letter bends the finger that
  types it, and the red sensors light up as far as the finger is bent. It looks like the real glove, box and motors
  included (`glove.ts`, `glove-rig.ts`).
- **Motion means something.** The plant hangs its leaves because it is dry. The
  food in the pan changes because another one replaces it. Nothing moves only to move, except the water.
- **The scroll answers.** A part that stays in place has a line of steps that fills (`Rail.tsx`). Something moves with
  every bit of scroll, and the end of a part can be seen coming. A step can be tapped.
- **Pieces, not phones.** An app shows itself in pieces: the photo, the marker, the list, the reminder (`Scene.tsx`), or
  on a plate. A whole screen only where the whole day is the point.
- **The page for links** (`/links`) is the one link of our profiles: a column of keys over a still picture of the sea, without the
  menu, the footer and the 3D sea, so that it opens at once inside Instagram. A place without an address is an icon asleep.
- **Joining the test.** A sheet of cream paper. Two sleeping phones, told apart by their cameras and not by the logos of
  others. The one that is chosen wakes up with the app on it, and only then the address is asked for.
- **The dashboard** (`/admin`) is a tool and looks like one: the pages stand on the night at the side, the work lies in white
  cards on light paper beside them. Each page has its plain name, one line about how things stand, and its buttons on
  the other side. The overview has one chart. The numbers above it choose what it shows, with the change against the same
  time before. Below it are lists with bars, as in Plausible. Purple is what is chosen or measured; red and green only say
  worse and better, with an arrow or a word. A post is written on the page itself, in the look of the website, with tools
  that only come when they are needed. An empty page says what to do next.
- **The line of the logo** cuts the upper edge of a few pictures with people or stories behind them (`.wave-cut`).
- **Real pictures.** Their sources are in `pictures.md`. Preview pictures say so.
- **Words.** What it does, in short sentences. No numbers that we cannot show, no quotes, no prices.

## How the motion works

- `src/components/site/progress.ts` gives every `[data-pin]` the number `--p`, from 0 to 1. All choreography is CSS that
  reads it, in `src/styles`. The scroll stays the one of the browser.
- **The sea** (`src/components/ocean`) is one canvas behind all pages, made with three.js. It starts only on a page that
  has a part with `data-shot`. The page tells it everything in its HTML: `data-shot` names the shot in `shots.ts` (camera,
  light, colours, shape), `data-words` and `data-holds` say what the keyboard types, `data-word` what it types on hover,
  `data-key` which link Enter or Escape opens. The shapes and keys come from Blender: `blender/build_keys.py`,
  `build_shapes.py`, `build_legends.py`, `build_studio.py`, each with its command at the top.
- Phones get fewer keys and no shadows. A computer without WebGL gets a picture (`public/ocean/still.jpg`) and plain
  colours. On upright screens the text stands above the sea: the limit is `UPRIGHT` in `engine.ts` and `17/20` in the styles.
- `src/components/site/wave-shader.ts` is the wave of the dashboard, one fragment shader without a library. `Wave.tsx` draws it only while
  it is on the screen and gives it fewer pixels on slow phones.
- The still version comes first in the stylesheet. It is what people see who asked for less motion, and without
  JavaScript. Check it after every change: emulate `prefers-reduced-motion` in the browser.

## What the audit found on the old website

Signs of the method's list, and what became of them:

| Sign | Now |
|---|---|
| Typewriter headline "Ride the Wave of Innovation / Automation / …" | "We make our own apps" |
| Uppercase labels with wide tracking above every part | gone |
| Purple blobs and glows behind every hero, pulsing dots, breathing lines | one sea |
| Nine centred parts on the home page, many with the same three columns | seven parts, one idea each |
| Icons in every list, a sparkle for AI | gone |
| "4+ products shipped", "6-10 weeks", "Real users. Real revenue." | gone |
| A loading screen of two seconds on every visit | an opening, once per visit, over a page that is already there |
| English in the HTML also for Arabic readers, then swapped | `/ar`, its own pages, right to left from the first byte |
| Links to accounts that do not exist or belong to others | gone |
| A contact form that only pretended to send | the address, and a sign-up for the test that says so when it did not arrive |
