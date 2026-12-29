<div align="center">
  <a href="https://thevahidal.github.io/jake"><img src="site/dist/img/logo.png" width="96" alt="Jake logo"></a>
  <h1>Jake</h1>
  <p><strong>Your one-link website, free on GitHub.</strong><br>Edit one file, push, and it's live.</p>
  <p>
    <a href="https://thevahidal.github.io/jake">Website</a> ·
    <a href="https://thevahidal.github.io/jake/docs/">Docs</a> ·
    <a href="https://github.com/marketplace/actions/jake-site-builder">Marketplace</a>
  </p>
  <p>
    <a href="https://github.com/thevahidal/jake/releases/latest"><img src="https://img.shields.io/github/v/release/thevahidal/jake?color=d81b60" alt="Latest release"></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/thevahidal/jake?color=d81b60" alt="MIT license"></a>
  </p>
  <a href="https://thevahidal.github.io/jake"><img src="docs/screenshot.png" alt="The Jake website, built with Jake"></a>
</div>

## Why Jake

- **One file.** Your profile and links live in `data.toml`.
- **Free hosting.** GitHub builds and hosts your site.
- **12 themes.** All with light and dark modes, or write your own.
- **Room to grow.** Add Markdown pages, a blog, search and more languages when you need them.
- **Ready to share.** Link previews, a sitemap and structured data are built in.

## Quick start

You don't need to install anything.

1. [Create a repository from this template](https://github.com/thevahidal/jake/generate). Name it `<yourusername>.github.io` to publish at that address.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. Edit `data.toml` and commit:

```toml
name = "Your Name"
description = "A short bio"
base_url = "https://<yourusername>.github.io"  # add /repo-name if your repo has another name
template = "catppuccin"

[[socials]]
title = "GitHub"
icon = "github"
url = "https://github.com/you"

[[sections]]
title = "Projects"
[[sections.items]]
title = "My project"
description = "What it does"
url = "https://example.com"
```

Your site is live when the deploy finishes in the **Actions** tab. The [getting started guide](https://thevahidal.github.io/jake/docs/getting-started/) covers each step.

## Use it as a GitHub Action

Keep only your own files and let the action build them into `dist/`:

```yaml
- uses: actions/checkout@v4
- uses: thevahidal/jake@v1
```

See the [full workflow](https://thevahidal.github.io/jake/docs/publishing/).

## Documentation

- [Home page](https://thevahidal.github.io/jake/docs/home-page/): sections, cards, embeds and scheduled links
- [Themes](https://thevahidal.github.io/jake/docs/themes/): pick one, change its colors or write your own
- [Pages and blog](https://thevahidal.github.io/jake/docs/pages-and-blog/): Markdown, collections and SEO
- [Languages](https://thevahidal.github.io/jake/docs/languages/): translations and right-to-left
- [Publishing and updates](https://thevahidal.github.io/jake/docs/publishing/): the action, custom domains and new versions
- [All settings](https://thevahidal.github.io/jake/docs/settings/): the full reference

## Development

With [Rust](https://rustup.rs/) installed:

```bash
git clone https://github.com/thevahidal/jake.git
cd jake
cargo run --release -- serve
```

This serves the sample site at [localhost:8000](http://localhost:8000) and reloads on changes. The project website is in [`site/`](site).

Bug reports and pull requests are welcome in [issues](https://github.com/thevahidal/jake/issues).

## Jake's friends

Sites made with Jake:

- [thevahidal](https://thevahidal.github.io/) ([source](https://github.com/thevahidal/thevahidal.github.io))
- [Ham on Ray Games](https://hamonraygames.github.io/) ([source](https://github.com/hamonraygames/hamonraygames.github.io))

Made one? Open a pull request and add it to the list.

## License

[MIT](LICENSE)
