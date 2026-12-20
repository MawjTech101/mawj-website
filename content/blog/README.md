# Blog posts

One Markdown file for each post. The name of the file is the address: `how-we-test.md` becomes `/blog/how-we-test`.
With the first post the blog appears in the menu, in the footer and in the sitemap. While this folder holds only this
file, `/blog` leads to the home page.

This repository is public. A draft in here can be read by everybody, so keep drafts somewhere else.

```
---
title: A title
description: One or two sentences for the list and for sharing.
date: 2026-12-20
author: Mohammad and Sham
picture: /plantai/photo-lily.webp
pictureAlt: What the picture shows
---

Text with **bold** and [links](https://example.com).

## A heading

- a list
```

Other Markdown, such as tables and quotes, stops the build, see `src/lib/paper.ts`.
