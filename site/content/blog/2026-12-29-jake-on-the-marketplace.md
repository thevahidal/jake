+++
title = "Jake is on the GitHub Marketplace"
description = "Build your site with one line in a workflow, plus a new theme and a home page that updates itself."
image = "how-it-works.webp"
tags = ["release"]
+++

Jake is now on the [GitHub Marketplace](https://github.com/marketplace/actions/jake-site-builder) as **Jake Site Builder**. Your repository no longer needs Jake's source code, only your own files and this line in a workflow:

```yaml
- uses: thevahidal/jake@v1
```

New compatible versions arrive on your next deploy. The [publishing guide](../../docs/publishing/) has the full workflow.

## New in 1.1

- **Arcade theme:** chunky buttons and big cover art. This site uses it.
- **A home page that updates itself:** sections can show your newest posts or anything you mark with `promote = true`.
- **Banners:** announce something above your profile or under your bio, and let it expire on its own.

## Since 1.0

Version 1.0 rewrote Jake in Rust and added themes, Markdown pages, blogs, languages and a live preview.

## Try it

[Get started](../../docs/getting-started/), or [tell us what's missing](https://github.com/thevahidal/jake/issues).
