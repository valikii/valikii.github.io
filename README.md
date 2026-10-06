# pers-web

Personal site of Ali Emadi Valiki, built with Jekyll and served by GitHub Pages.

## Publish a blog post

1. Write the post in `_drafts/my-post.md` (drafts are never published).
2. When it's ready, move it to `_posts/YYYY-MM-DD-my-post.md`.
3. `git add . && git commit -m "Post: my post" && git push`

The front matter at the top of each post:

```yaml
---
title: "Post title"
description: "One-line summary, used on the blog list and in link previews."
tags: [python, architecture]
---
```

The blog link, the homepage "writing" section and the RSS feed appear automatically once the first post exists.

## Settings

- `_config.yml` → `url`: set to the live domain once it's chosen.
- `_config.yml` → `goatcounter`: your GoatCounter code to turn on analytics.
