# mawjtech.com

The website of Mawj: the home page, Plant AI with its help and legal pages, Native, about and contact, in English and
Arabic (`/ar`). Next.js 16, static. It has no database of its own and needs no environment variables.

```
npm ci
npm run dev
npm run build && npm test && npm run lint
```

| Where | What |
|---|---|
| `src/content` | All texts, in both languages |
| `content/plantai` | Privacy, terms and help of Plant AI, the same files as in the app |
| `content/blog` | Posts. With the first one the blog appears, see its README |
| `src/app/[lang]` | The pages. English has no prefix, see `next.config.ts` |
| `src/styles`, `src/components/site` | The design, see `docs/design/unslop.md` |
| `archive` | Hidden pages, see its README |

**New legal texts:** `node scripts/copy-legal.mjs <the app>/docs/legal`, then `npm test` and `npm run build`.

## People who want to test Plant AI

"Join the test" opens a panel (`src/components/join`), and `/plantai/test` is the same form as a page of its own. The list
lies in the Supabase project of Plant AI. The browser calls one function there, `join_test`, with the public key
(`src/lib/plantai.ts`). Everything that protects the list is in the database: who may read it, how often somebody may
sign up, and that an entry goes after a year.

`/admin` shows the list (`src/components/admin`). It signs in with a link by email and opens for the admins of Plant AI
(table `premium_admins`). In that project the address `https://www.mawjtech.com/admin` has to be allowed for links, and
for a try on this computer `http://localhost:3000/admin` too. Another project can be set with
`NEXT_PUBLIC_PLANTAI_SUPABASE_URL` and `NEXT_PUBLIC_PLANTAI_SUPABASE_ANON_KEY`. Both are public values. A secret key
never belongs on this website.
