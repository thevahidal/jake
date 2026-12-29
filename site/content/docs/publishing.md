+++
title = "Publishing and updates"
description = "Build with the GitHub Action, use your own domain and stay up to date."
order = 6
+++

A repository made from the template already deploys on every push. If you'd rather keep only your own files, use the [Jake action](https://github.com/marketplace/actions/jake-site-builder).

## Use the action

Keep `data.toml`, `content/`, `dist/img/` and your theme file if you have one. Then set `.github/workflows/static.yml` to:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: ["main"]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: false
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: thevahidal/jake@v1
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

## Updates

`@v1` uses the newest compatible release each time you deploy. To stay on one version, write it in full, such as `@v1.1.2`. Breaking changes will ship as `@v2`.

## Your own domain

In your repository, open **Settings**, then **Pages**, and enter your domain under **Custom domain**. Follow GitHub's DNS instructions, then set `base_url` in `data.toml` to the new address.

## Update a full copy

If your repository contains Jake's source, the simplest update is to switch to the action above. To keep the source, back up `data.toml`, then merge the latest version:

```bash
git remote add upstream https://github.com/thevahidal/jake.git
git fetch upstream
git merge upstream/main --allow-unrelated-histories
```

A repository made from the template shares no history with Jake, so expect conflicts the first time. Keep your own version of `data.toml`.

## Deploy by hand

Open the **Actions** tab, choose the deploy workflow and select **Run workflow**.
