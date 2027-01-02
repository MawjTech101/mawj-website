# mawjtech.com

The website of Mawj: the home page, Plant AI with its help and legal pages, Native, services, about and contact, in English
and Arabic (`/ar`). Next.js 16, static. It has no database of its own and needs no environment variables.

```
npm ci
npm run dev
npm run build && npm test && npm run lint
```

| Where | What |
|---|---|
| `src/content` | All texts, in both languages, as they were made. `src/lib/dashboard/fields.ts` names them for the dashboard |
| `content/plantai` | Privacy, terms and help of Plant AI, the same files as in the app |
| `src/lib/website.ts` | What the owner writes in the dashboard, read from the database once a minute |
| `src/app/[lang]` | The pages. English has no prefix, see `src/lib/english.ts` |
| `src/styles`, `src/components/site` | The design, see `docs/design/unslop.md` |
| `src/components/ocean`, `public/ocean`, `blender` | The sea of keys behind the pages, what it loads, and the Blender scripts that make it |
| `archive` | Hidden pages, see its README |

**New legal texts:** `node scripts/copy-legal.mjs <the app>/docs/legal`, then `npm test` and `npm run build`.

## People who want to test Plant AI

"Join the test" opens a panel (`src/components/join`), and `/plantai/test` is the same form as a page of its own. The list
lies in the Supabase project of Plant AI. The browser calls one function there, `join_test`, with the public key
(`src/lib/plantai.ts`). Everything that protects the list is in the database: who may read it, how often somebody may
sign up, and that an entry goes after a year.

## The dashboard

`/admin` is the owner's dashboard (`src/components/admin`). Google signs in, only for addresses of our domain, and the
database decides who is an admin (table `premium_admins`). Nobody else gets past the door.

| Page | Where its data comes from |
|---|---|
| Overview | The function `dashboard-stats` of Plant AI, which wants a second step: six digits from an authenticator app. The chart reads `overview_days`, the links `website_arrivals` |
| Testers | `test_signups` and the functions next to it |
| Codes | The function `promo-admin`, with the same second step |
| Texts | `site_texts` and `save_site_texts`. The originals stay in `src/content`; the database holds only what was changed |
| Blog | `admin_posts`, `save_post`, `set_post_status`, `delete_post`, and the public bucket `website` for pictures |

A change of the website is online about a minute later, without a deploy (`src/lib/website.ts`). If the database does not
answer, the pages stay as they were. The blog stands in the menu, the footer and the sitemap as long as one post is online.
Posts are written in an editor like Medium's (Tiptap, `src/components/admin/blog/write`): on the page itself, a bar above
marked words, a "+" on an empty line, "/" for the same choices, Markdown signs while typing, parts moved by dragging or with
Alt and an arrow, pictures dropped, pasted or chosen. A draft saves itself. The database keeps the text as Markdown with
exactly what the editor can make, see `src/lib/post-text.ts`; `src/lib/dashboard/rich.ts` goes between the two, and a test
makes sure that nothing is lost on the way. A post with something else in it is left out on the website.

The logic lies in `src/lib/dashboard`, its tests in `tests/dashboard`. The logic of codes and numbers comes from the folder
`dashboard` of the app's repository. Another project can be set with
`NEXT_PUBLIC_PLANTAI_SUPABASE_URL` and `NEXT_PUBLIC_PLANTAI_SUPABASE_ANON_KEY`. Both are public values. A secret key
never belongs on this website.

## The MCP

`https://www.mawjtech.com/api/mcp` lets Claude read the numbers of the dashboard and write the blog and the texts
(`src/lib/mcp`, `src/app/api/mcp`). It knows no key. It passes on the one it is given to the function `owner-access` of
Plant AI, which checks it (`MCP_KEY` there) and allows only a few things: no Premium codes, no addresses of testers, no
deleting. What Claude changes is marked `by_claude` in the log of the database.

```bash
claude mcp add --scope user --transport http mawj https://www.mawjtech.com/api/mcp --header "Authorization: Bearer <MCP_KEY>"
```

Whoever has the key can read the numbers and put something online here. Seen by somebody else? Make a new one
(`openssl rand -hex 32`) and replace the secret at Supabase: the old one ends at once.
