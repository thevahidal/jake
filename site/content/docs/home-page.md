+++
title = "Home page"
description = "Sections, cards, banners, embeds and scheduled links."
order = 2
+++

The home page is your profile followed by sections. Each `[[sections]]` holds a list of `[[sections.items]]`.

## Layouts

Set `layout` on a section:

- `list`: full-width cards (default)
- `grid`: cards in columns
- `row`: small buttons side by side
- `compact`: a clean list
- `banner`: a slim note

For a sticky profile beside your links on wide screens, set `page_layout = "split"` at the top of `data.toml`.

## Items

An item can be a link, an embed, some text, a divider or an email form:

```toml
[[sections.items]]
title = "My project"
description = "What it does"
url = "https://example.com"
badge = "New"
image = "project.png"
featured = true              # a large card above the rest

[[sections.items]]
embed_url = "https://www.youtube.com/embed/VIDEO_ID"

[[sections.items]]
text = "A short note."

[[sections.items]]
form = "https://your-newsletter-service.example/subscribe"
title = "Subscribe"
```

## Icons and images

Give a link an `icon` or an `image`:

```toml
[[sections.items]]
title = "Instagram"
icon = "instagram"           # a name from simpleicons.org, or an image URL
url = "https://instagram.com/you"

[[sections.items]]
title = "My shop"
image = "shop.jpg"           # a file in dist/img/, or a full URL
url = "https://example.com/shop"
```

They sit beside the text. To move them to the right edge and keep the text centered, add this at the top of `data.toml`:

```toml
custom_css = """
.items.list .card { padding-inline: 5rem; }
.items.list .card > :is(.icon, .thumb) { position: absolute; right: 1.25rem; }
"""
```

## Several links on one card

```toml
[[sections.items]]
title = "My app"
url = "https://example.com/app"
[[sections.items.links]]
title = "GitHub"
icon = "github"
url = "https://github.com/you/app"
```

## Schedule a link

`show_from` and `show_until` make a link appear or expire on a date, without a new deploy:

```toml
[[sections.items]]
title = "Conference talk"
url = "https://example.com/talk"
show_from = "2027-01-10"
show_until = "2027-02-01"
```

This runs in the visitor's browser, so don't use it to hide anything secret.

## Fill a section from your blog

Set `source` and the section updates itself. This one announces your newest post for two weeks:

```toml
[[sections]]
place = "top"
layout = "banner"
source = "blog"
limit = 1
days = 14
```

Use `source = "promoted"` to show every page or post that has `promote = true`.
