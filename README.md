# mawjtech.com

The website of Mawj: the home page, Plant AI with its help and legal pages, Native, about and contact, in English and
Arabic (`/ar`). Next.js 16, static, without a database.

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

**The admin area** (`/admin`) is the only part that needs Supabase. It edits the hidden pages. It opens for accounts with
the role `admin`, `supabase-admin-policies.sql` says how to give it.
