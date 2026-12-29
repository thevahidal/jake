<h1 align="center">
  Jake
</h1>

<div align="center">
  Jake is a tool that allows you to effortlessly create your one-link website and deploy it on your GitHub account.
  <br />
  <br />
  <a href="https://thevahidal.github.io/jake">Website</a> · <a href="https://thevahidal.github.io/jake/docs/">Docs</a>
  <br />
  <br />
  <a href="https://thevahidal.github.io/jake">
      <img src='docs/screenshot.png' alt='The Jake website, built with Jake using the arcade theme'>
  </a>
</div>

## Usage

### 1. Clone Jake's Repository

To get started, follow these steps to clone Jake's repository:

1. Click [here](https://github.com/thevahidal/jake/fork) to clone Jake's repository.
2. Choose a name for your repository. If you want your website to be deployed at `<yourusername>.github.io`, name your repository `<yourusername>.github.io`. Alternatively, you can choose any other name, such as `that-other-name`, which will result in your website being deployed at `<yourusername>.github.io/that-other-name/`.

### 2. Enable GitHub Pages

After creating the repository, you need to enable GitHub Pages. Follow these steps:

1. Go to your repository's `Settings` tab.
2. Navigate to the `Pages` section.
3. Choose `GitHub Actions` as the source for your GitHub Pages.
4. Click `Save` to apply the changes.

### 3. Add your data

Open `data.toml` and edit it. Pick a look with `template`, then add your links.

```toml
name = "Your Name"
description = "A short bio"
image = "me.jpeg"            # file inside dist/img/, or a full URL
base_url = "https://<yourusername>.github.io"  # add /repo-name if your repo has another name
template = "catppuccin"      # see below
primary_color = "#8b5cf6"

[[socials]]
title = "GitHub"
icon = "github"              # any name from https://simpleicons.org, or an image URL
url = "https://github.com/you"

[[sections]]
title = "Projects"
layout = "grid"              # list (default) | grid | row | compact
[[sections.items]]
title = "My project"
description = "What it does"
url = "https://example.com"
badge = "New"
```

### Pages and collections

Put Markdown files in a `content/` folder next to `data.toml`:

```
content/about.md                     -> /about/
content/blog/2026-12-19-my-post.md   -> /blog/my-post/
```

Files in a collection folder named `YYYY-MM-DD-slug.md` take their date and URL from the filename; a `date` in the front matter wins.

A **collection** is a folder of Markdown files shown as a listing page (blog, notes, talks...). With no `[[collections]]` you get one blog at `/blog/`. Every option and every visible word is configurable; these are the defaults:

```toml
[content]
pages = "content"

[[collections]]
name = "Blog"                  # nav label and page title
folder = "content/blog"
url = "blog"                   # /blog/ and /blog/<slug>/
description = "..."            # intro and meta description of the listing
sort = "-date"                 # any front-matter field; "-" sorts descending
per_page = 0                   # 0 = everything on one page, else /blog/page/2/
filters = ["tags"]             # front-matter fields to filter by: /blog/tags/<value>/
search = []                    # fields the search box looks at; empty = no search
page_url = "page"
layout = "list"                # or "grid" (big cards)
feed = true                    # Atom feed at /blog/feed.xml (needs base_url)
newsletter = "https://..."     # shows an email form under the list and each post

[collections.text]             # change any of these, e.g. to translate
all_items = "\u2190 All posts"
all_filter = "All"
search_placeholder = "Search"
no_results = "Nothing found"
read_time = "{n} min read"
feed = "RSS"
newer = "\u2190 Newer"
older = "Older \u2192"
page_of = "Page {page} of {pages}"
subscribe = "Subscribe"
email_placeholder = "you@example.com"
```

Use several `[[collections]]` blocks, each with its own `folder` and `url`. Any front-matter field you invent can be used to sort, filter or search.

Each file starts with optional TOML front matter between `+++` lines:

```markdown
+++
title = "My post"                   # <title>, og:title, headline
description = "One sentence for search results and link previews"
date = 2026-12-19                   # published
updated = 2027-01-05                # modified (sitemap, feed, structured data)
image = "cover.png"                 # thumbnail on cards, cover on the post, and og:image (from img/ or a full URL)
keywords = ["rust", "tools"]
author = "Your Name"
canonical = "https://elsewhere.com/original"
noindex = true                      # robots noindex, left out of the sitemap
tags = ["jake"]                     # any other field works as a filter
draft = true                        # keep it unpublished
order = 1                           # nav position (pages only)
nav = false                         # hide a page from the nav
promote = true                      # show it on the home page (see Promote on the home page)
badge = "Must read"                 # label on its home page card
+++

Your Markdown here.
```

A collection's main page can have its own text. Add `index.md` to the collection folder (for example `content/blog/index.md`) with the same front matter: its title, description and image become the list page's heading and meta tags, and the Markdown shows above the list. It is optional and never listed as a post.

SEO is built in. Every page gets a canonical URL (with `base_url`), Open Graph and Twitter tags, a JSON-LD block (WebSite, WebPage, BlogPosting, CollectionPage), `rel=prev/next` on paginated lists, and `hreflang` for languages. Jake also writes `sitemap.xml` (with `lastmod`) and `robots.txt`, and warns about files with no title or description.
Images go in `dist/img/`; reference them in Markdown as `![alt](img/x.png)` and Jake fixes the path for each page.

### Promote on the home page

A section can fill itself from your content, so the home page stays fresh without editing it. Set `source`:

- `"promoted"`: every page or post with `promote = true` in its front matter, newest first, as large cards
- a collection's `url`, such as `"blog"`: its posts, in the collection's order

`limit` caps how many show, and `days` hides each one that many days after its `date`. `place` says where the section goes: `main` (default), `top` (above everything) or `hero` (under your bio). `layout = "banner"` makes it a slim note.

```toml
[[sections]]                # announces the newest post for two weeks
place = "top"
layout = "banner"
source = "blog"
limit = 1
days = 14

[[sections]]                # a note you write yourself, e.g. for a release
place = "hero"
layout = "banner"
[[sections.items]]
title = "v2.0 is out"
url = "https://example.com/releases/v2"
badge = "Release"
show_until = "2027-02-01"

[[sections]]
title = "Highlights"
source = "promoted"
```

### Theme, footer and languages

```toml
theme = "system"        # system (same as auto), light or dark
theme_toggle = true     # a button that switches between light and dark and remembers the choice
footer_text = "Built by me."
footer = true           # the "Made with Jake" line
[[footer_links]]
title = "Privacy"
url = "/privacy/"

lang = "en"
dir = "auto"            # ltr or rtl; auto picks rtl for ar, fa, he, ur...
label = "English"       # shown in the language switcher

[text]                  # navigation and footer words, e.g. to translate
home = "Home"
made_with = "Made with"
new = "New"             # badge on banners filled from a source
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
```

Add a language with a `[languages.<code>]` table. It can override any setting above and is built under `/<code>/`; the default language stays at `/`. Give each language its own content folder:

```toml
[languages.fa]
label = "\u0641\u0627\u0631\u0633\u06cc"
description = "..."
[languages.fa.content]
pages = "content/fa"
[languages.fa.text]
home = "\u062e\u0627\u0646\u0647"
[[languages.fa.collections]]      # replaces the list above for this language
name = "..."
folder = "content/fa/blog"
url = "blog"
```

The language switcher in the nav opens the same page in the other language when it exists there (same path), and that language's home page when it doesn't. Name a page or post the same in each language to link them.

For an email link use a social: `icon = "gmail"`, `url = "mailto:you@example.com"`.
RTL languages flip the layout automatically, but themes are only lightly tested in RTL.

### Multiple links per project

Give an item extra buttons with `[[sections.items.links]]`. The title keeps linking to `url`:

```toml
[[sections.items]]
title = "saltty"
url = "https://example.com/saltty"      # the title links here
[[sections.items.links]]
title = "GitHub"
icon = "github"
url = "https://github.com/you/saltty"
```

### Local preview

`jake serve` builds, serves `dist/` on http://localhost:8000, rebuilds when `data.toml`, `content/` or a custom template change, and reloads the browser. Use `--port` to change the port.

### Layout

- `page_layout = "split"`: on wide screens the profile sits in a sticky column beside your links, and it collapses to one column on phones. The default is `single`.
- `featured = true` on a link pulls it into a highlight row above the rest of its section. Give it an `image` for a banner or an `icon` for a large logo.
- `layout = "compact"` makes the rest of the section a clean list.

<details>
<summary>All settings</summary>

#### Templates

Each built-in follows an established theme. Run `jake templates` to list them:

| Template | Based on |
|---|---|
| `catppuccin` (default) | Catppuccin Latte / Mocha |
| `tokyo-night` | Tokyo Night Day / Night |
| `rose-pine` | Rosé Pine Dawn / Main |
| `dracula` | Dracula (Alucard in light mode) |
| `nord` | Nord |
| `gruvbox` | Gruvbox light / dark |
| `github` | GitHub light / dark |
| `solarized` | Solarized light / dark |
| `vercel` | Vercel Geist, black and white |
| `grid` | flat boxed layout with connected hairlines |
| `arcade` | chunky game-studio look with big cover art; the first featured item becomes a hero |

All follow the visitor's light or dark setting; `theme = "light"` or `"dark"` forces one.
Preview one without editing anything: `cargo run --release -- --template nord`.

**Tweak a theme** with the `[colors]` table. Keys: `bg`, `fg`, `muted`, `accent`, `accent-fg`, `card`, `card-hover`, `card-border`, `radius`, and `line` (grid only).

```toml
template = "nord"
[colors]
accent = "#bf616a"
radius = "4px"
```

**Make your own theme:** run `jake new-theme mytheme`. It writes `mytheme.css`, a short file of color variables. Edit the colors and set `template = "mytheme.css"`. Use `light-dark(light, dark)` for both modes, or `color-scheme: dark` for a dark-only theme. Structure comes from [`templates/base.css`](templates/base.css), so a theme never repeats it.

#### General

- `name`, `description`, `keywords`, `image`, `base_url`, `lang`: page content and meta tags
- `template`: built-in name or path to a `.css` file
- `page_layout`: `single` (default) or `split`
- `theme`: `auto` or `system` (follow the OS, default), `light` or `dark`; `theme_toggle = true` adds a switcher
- `primary_color`: accent color, e.g. `"#00897b"`
- `text_align`: `left`, `center` or `right` (default depends on the template)
- `share`: `true` adds a share button (native share sheet, or copies the link)
- `font`: `sans`, `serif`, `mono`, `rounded`, or any CSS font-family; `font_url` loads a web font stylesheet
- `radius`, `width`: corner radius and page width, e.g. `"12px"`, `"40rem"`
- `background`: any CSS background, e.g. `"linear-gradient(#111, #333)"`
- `animations`, `footer`: `true` (default) or `false`
- `custom_css`, `custom_css_file`: extra CSS appended last
- `gtag_id`: Google Analytics id

#### Socials

`[[socials]]` is a row of icon buttons under your bio. Each has `title`, `url` and `icon`.

#### Sections and items

A section (`[[sections]]`) has `title`, `description`, `layout` (`list`, `grid`, `row`, `compact` or `banner`), `source`, `limit`, `days` and `place` (see [Promote on the home page](#promote-on-the-home-page)), `item_style` (`outline`, `filled` or `ghost`), `icon_size`, and `collapsible` / `collapsed` for an accordion.

An item (`[[sections.items]]`) is one of:

- link: `url` with `title`, `description`, and optionally `icon`, `image` (thumbnail), `badge`
- embed: `embed_url` (YouTube, Spotify, ...), and optionally `embed_height`
- text: `text`
- divider: `divider = true`, with an optional `title` label
- email form: `form` (the action URL of your newsletter service, e.g. Buttondown), with `title` as the button label and `placeholder`

Any item can also have:

- `featured = true`: large card with the image on top
- `animate`: `pulse`, `shake`, `bounce` or `glow`
- `show_from`, `show_until`: dates like `"2026-01-01"`, evaluated in the visitor's browser, so a link can appear or expire without a rebuild
- `warning`: asks the visitor to confirm before opening the link (sensitive content)

Limits: `show_from`/`show_until` and `warning` run in the visitor's browser. With JavaScript off, scheduled items stay visible, and a middle-click skips the warning, so don't use them for anything secret. `animations = false` also turns off per-item `animate`.

If `gtag_id` is set, link clicks are sent to Google Analytics as events.

</details>

### 4. Voila

That's all you need to do. Now, you can sit back and relax while your website gets deployed. You can monitor the progress in the `Actions` tab of your repository. Once the deployment is complete, you can access your brand new one-link website at `<yourusername>.github.io` (If you chose `<yourusername>.github.io` as your repository name) or `<yourusername>.github.io/repo-name/`.

### Updating Jake

Your site repo doesn't need Jake's source. Keep only `data.toml`, `content/`, `dist/img/` (and your own theme `.css` if you have one), and build with the Jake action in `.github/workflows/static.yml`:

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

`@v1` follows every compatible release, so fixes and new themes arrive on your next deploy. Pin an exact version (`@v1.2.0`) to freeze it. Breaking changes ship as `@v2`, and you change that one line when you're ready. Check the version you use with `jake --version`.

### FAQ

<details>
<summary>1. How to configure my own <b>Custom Domain</b>?</summary>

If you want to use your custom domain for your website hosted on GitHub Pages, it's a straightforward process. Just follow these steps:

1. Go to the **Settings** tab of your GitHub repository.
2. Select **Pages** tab in the sidebar.
3. Under the **Custom domain** section, enter your desired domain name.
4. Click **Save**.

That's it! Your GitHub Pages site will now be accessible using your custom domain.

For more detailed instructions and information on using a custom domain with GitHub Pages, you can refer to the [official GitHub Docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).

</details>

<details>
<summary>2. How to <b>manually</b> trigger the GitHub Action to deploy my website?</summary>

1. In your repository, navigate to the "Actions" tab.
2. Look for the workflow named "Deploy Jake Website to GitHub Pages" in the list of workflows.
3. If you see an alert stating "This workflow has a workflow_dispatch event trigger," it means you can manually trigger the workflow.
4. Click on the "Run Workflow" button. A new window will appear.
5. Within the new window, click on the green "Run Workflow" button.
6. GitHub Actions will initiate the deployment process for your static content to GitHub Pages.

</details>

<details>
<summary>3. How to <b>update</b> my repository with the latest version of Jake?</summary>

Since Jake is a template repository, users who create repositories from it won't automatically receive updates when changes are made to the original template. To update your repository with the latest changes while preserving your custom data (such as the `data.toml` file), follow these steps:

1. **Create a backup of your custom data:**

   - Before updating, make sure to back up the `data.toml` file or any other files that contain your specific customizations, as these may be overwritten during the update process.

2. **Sync with the latest version of Jake:**

   - In your repository, click on the "GitHub Desktop" or use the command line to fetch the latest changes from the original template.
   - You can do this by adding the original repository as a remote:

     ```bash
     git remote add upstream https://github.com/thevahidal/jake.git
     git fetch upstream
     git merge upstream/main
     ```

   - This will merge the latest changes from the Jake template into your repository.

3. **Resolve any conflicts:**

   - If there are conflicts, especially in files like `data.toml`, you’ll need to manually merge the updates from the template with your custom data. The `data.toml` file is where your personal data is stored, so be careful not to overwrite your custom settings.

4. **Push the changes:**

   - Once you've resolved any conflicts, commit the changes and push them back to your repository.

5. **Review your site:**
   - After updating, review your website to ensure everything is still functioning as expected. You can monitor the progress of the update in the "Actions" tab of your repository.

By following these steps, you can ensure that your repository stays up to date with the latest improvements from the Jake template while preserving your personal customizations.

</details>

### Jake's Friends

Here’s a growing list of awesome people using **Jake**!  

- [thevahidal](https://thevahidal.github.io/) – [thevahidal/thevahidal.github.io](https://github.com/thevahidal/thevahidal.github.io)

Want to be featured here? Just open a pull request and add your site to the end of the list using the format below:

```
- [Your Website Name](Your Website URL) – [YourUsername/YourRepo](https://github.com/YourUsername/YourRepo)
Example:
- [thevahidal](https://thevahidal.github.io/) – [thevahidal/thevahidal.github.io](https://github.com/thevahidal/thevahidal.github.io)
```

### Local Development

If you'd like to test or customize this project locally without triggering GitHub Actions, follow the steps below to set up and run the pipeline on your machine.

#### Prerequisites

Ensure the following are installed:

- [Rust](https://rustup.rs/) (stable)

#### Steps for Local Development

1. **Clone the repository**:

```bash
git clone https://github.com/your-username/jake.git
cd jake
```

2. Run the generator. This will generate the HTML files and output them to the `dist/` directory.

```bash
cargo run --release
```

3. Preview your changes: Open the generated HTML files in your browser or use a local server to serve the dist folder:

```bash
python3 -m http.server --directory dist 8000
```

Then, open [http://localhost:8000](http://localhost:8000) in your browser.

#### Optional: Build Automation Script

To simplify these steps, you can use the provided `local_run.sh` script. This script will automate the process.

Make the script executable:

```bash
chmod +x local_run.sh
```

Run it without arguments for a one-time build and serve:

```bash
./local_run.sh
```

Run it with the `--watch` flag to enable development mode with hot reload (rebuilds automatically when files change):

```bash
./local_run.sh --watch
```

## Contributing

If you find any issues or have suggestions for improvement, please feel free to contribute by submitting a pull request or creating an issue in the repository.

## License

This project is licensed under the [MIT License](LICENSE).
