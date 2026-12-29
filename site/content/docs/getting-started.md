+++
title = "Getting started"
description = "Create your repository, turn on GitHub Pages and publish your first site."
order = 1
+++

You need a GitHub account. You don't need to install anything.

## 1. Create your repository

[Create a repository from the Jake template](https://github.com/thevahidal/jake/generate) and choose a name:

- `<yourusername>.github.io` publishes to `https://<yourusername>.github.io`
- any other name, such as `links`, publishes to `https://<yourusername>.github.io/links/`

## 2. Turn on GitHub Pages

In your repository, open **Settings**, then **Pages**, and choose **GitHub Actions** as the source.

## 3. Add your links

Edit `data.toml`. You can do it right on GitHub.

```toml
name = "Your Name"
description = "A short bio"
image = "me.jpeg"            # a file in dist/img/, or a full URL
base_url = "https://<yourusername>.github.io"
template = "catppuccin"

[[socials]]
title = "GitHub"
icon = "github"              # any name from simpleicons.org
url = "https://github.com/you"

[[sections]]
title = "Projects"
[[sections.items]]
title = "My project"
description = "What it does"
url = "https://example.com"
```

If your repository has another name, add it to `base_url`, such as `https://<yourusername>.github.io/links`.

Commit the change. The **Actions** tab shows the deploy, and your site is live when it finishes.

## Preview on your computer

With [Rust](https://rustup.rs/) installed, run this in your repository:

```bash
cargo run --release -- serve
```

Open `http://localhost:8000`. The page reloads whenever you save.

## Next

- [Build your home page](../home-page/)
- [Pick a theme](../themes/)
- [Add pages and a blog](../pages-and-blog/)
