# Hidden, not deleted

Mawj makes its own apps now, and what we built before is hidden. It lies here as it
was on 20 December 2026, so that it can come back. Nothing in this folder is built, checked or served.

| Here | What it was | Where the address leads now |
|---|---|---|
| `src/app/portfolio`, `src/components/portfolio`, `src/lib/portfolio-data.ts` | The earlier work | home; Plant AI and Native to their own pages, snowLEX and RMTS to their parts of the home page |
| `src/app/blog`, `src/components/blog` | The old blog with three articles | the new blog. Its old addresses answer 404 |
| `src/app/agents`, `src/components/agents`, `src/components/adam`, `src/agent`, `src/app/api/adam` | Adam, Mira and the chat | home; the chat answers 404 |
| `src/app/services`, `src/components/services` | The old services | the new `/services`, with new texts |
| `src/app/about`, `src/components/about` | The old page about us, with the timeline | the new `/about` |
| `src/app/api`, `src/controllers`, `src/services`, `src/lib` | Reading from and writing to the database for these pages | 404 |
| `src/app/admin`, `src/components/admin`, `src/app/auth`, `src/proxy.ts`, `supabase-*.sql` | The old admin area, which edited these pages, and its database | the list of testers at `/admin` |
| `public` | Their pictures, and pictures that nothing used | 404 |

To bring something back, move it to the same place outside this folder, put it under `src/app/[lang]` and take its line
out of `redirects` in `next.config.ts`. The old website as a whole is commit `ce596ee`.

`package.json` here has the packages that the old admin area needs.

Before the texts come back: several claims in them could not be checked, such as "zero hallucination", "90% less
research time" and "real revenue". `src/components/adam` and `src/app/api/adam` answer everybody without an account and
count the requests only in memory, which does not hold on Vercel. That needs a limit that all servers share.
