+++
title = "Pages and blog"
description = "Write in Markdown and get pages, listings, search, feeds and SEO."
order = 4
+++

Put Markdown files in a `content/` folder next to `data.toml`:

```
content/about.md                     -> /about/
content/blog/2026-12-19-my-post.md   -> /blog/my-post/
```

Pages and collections appear in the navigation on their own. A post takes its date and address from its filename. A `date` in the front matter overrides the filename's date.

## Front matter

Start a file with optional settings between `+++` lines:

```markdown
+++
title = "My post"
description = "One sentence for search results and link previews"
image = "cover.png"
tags = ["news"]
draft = true
+++

Your Markdown here.
```

Remove `draft` when you're ready to publish.

## Images

Put images in `dist/img/` and link to them from any page or post:

```markdown
![A mountain at sunrise](img/mountain.jpg)
```

Jake adjusts the path for each page.

## Collections

You get a blog without any setup. Add `[[collections]]` for notes, talks or docs like these. Listing any replaces the default, so include the blog if you want to keep it:

```toml
[[collections]]
name = "Blog"
folder = "content/blog"
url = "blog"

[[collections]]
name = "Talks"
folder = "content/talks"
url = "talks"
layout = "grid"
filters = ["tags"]
search = ["title", "description"]
per_page = 10
```

Each collection can have filters, search, page numbers and an Atom feed.

## SEO

Set `base_url` and Jake adds canonical links and a `sitemap.xml`. Link previews and structured data are included on every page. Jake also warns you about files with no title or description.
