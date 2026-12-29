+++
title = "Languages"
description = "Publish your site in more than one language, including right-to-left."
order = 5
+++

Your main language stays at `/`. Each extra language gets its own address, such as `/fa/`:

```toml
lang = "en"
label = "English"

[languages.fa]
label = "فارسی"
description = "..."
[languages.fa.content]
pages = "content/fa"
[languages.fa.text]
home = "خانه"
[[languages.fa.collections]]
name = "بلاگ"
folder = "content/fa/blog"
url = "blog"
```

A language can override any setting in `data.toml`, and a language switcher appears in the navigation.

## Link translations

Give a page the same filename in each language. The switcher then opens the matching page, or that language's home page when there isn't one.

## Right-to-left

Arabic, Persian, Hebrew and Urdu flip the layout automatically. Themes are only lightly tested this way, so [report anything that looks off](https://github.com/thevahidal/jake/issues).

## Translate Jake's own words

Change navigation and footer words in `[text]`:

```toml
[text]
home = "Accueil"
made_with = "Fait avec"
```

Words on a blog or other collection go in `[collections.text]`, under that collection:

```toml
[[collections]]
name = "Blog"
folder = "content/blog"
url = "blog"
[collections.text]
all_items = "\u2190 Tous les articles"
search_placeholder = "Rechercher"
subscribe = "S'abonner"
```
