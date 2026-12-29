+++
title = "All settings"
description = "Every option in data.toml and in your Markdown files."
order = 7
+++

Everything is optional. Jake warns you about a key it doesn't know.

## Site

These go at the top of `data.toml`.

| Key | What it does |
|---|---|
| `name`, `description`, `keywords` | Your profile text and the page's meta tags |
| `image` | Profile picture, also used as the favicon and link preview |
| `base_url` | Your site's address, needed for the sitemap, feeds and canonical links |
| `template` | A built-in theme or the path to a `.css` file |
| `theme` | `system` (default), `light` or `dark` |
| `theme_toggle` | `true` adds a light and dark switch |
| `page_layout` | `single` (default) or `split` |
| `primary_color` | Accent color |
| `text_align` | `left`, `center` or `right` |
| `font` | `sans`, `serif`, `mono`, `rounded` or any CSS font family |
| `font_url` | A web font stylesheet to load |
| `radius`, `width` | Corner radius and page width, such as `"12px"` and `"40rem"` |
| `background` | Any CSS background |
| `animations` | `false` turns off all motion |
| `share` | `true` adds a share button |
| `footer` | `false` hides the "Made with Jake" line |
| `footer_text` | Your own footer line |
| `custom_css`, `custom_css_file` | Extra CSS, added last |
| `gtag_id` | Google Analytics ID, which also records link clicks |
| `lang`, `dir`, `label` | See [Languages](../languages/) |

`[colors]` accepts `bg`, `fg`, `muted`, `accent`, `accent-fg`, `card`, `card-hover`, `card-border`, `radius` and `line` (Grid theme only).

`[[socials]]` and `[[footer_links]]` each take a `title` and `url`. Socials also take an `icon`. For email, use `icon = "gmail"` and `url = "mailto:you@example.com"`.

## Sections

| Key | What it does |
|---|---|
| `title`, `description` | Heading and intro |
| `layout` | `list` (default), `grid`, `row`, `compact` or `banner` |
| `place` | `main` (default), `top` or `hero` (under your bio) |
| `item_style` | `outline` (default), `filled` or `ghost` |
| `icon_size` | Any CSS size |
| `shape` | What the light turns into (Murth theme only). See [Themes](../themes/) |
| `collapsible`, `collapsed` | Make the section fold, and start folded |
| `source` | `promoted`, or a collection's `url`, to fill it from your content |
| `limit` | The most entries to show from `source` |
| `days` | Hide each entry this many days after its date |

## Items

| Key | What it does |
|---|---|
| `title`, `description`, `url` | The link |
| `icon`, `image`, `badge` | Decoration |
| `featured` | `true` makes a large card above the rest |
| `links` | Extra buttons, each with `title`, `url` and `icon` |
| `embed_url`, `embed_height` | A video, player or other embed |
| `text` | A plain note |
| `divider` | `true` draws a line, with an optional `title` |
| `form`, `placeholder` | An email form. `form` is your newsletter service's address |
| `animate` | `pulse`, `shake`, `bounce` or `glow` |
| `show_from`, `show_until` | Dates such as `"2027-01-31"` |
| `warning` | A message to confirm before the link opens |

Schedules and warnings run in the visitor's browser, so don't rely on them for anything secret.

## Collections

| Key | Default | What it does |
|---|---|---|
| `name` | `Blog` | Navigation label and page title |
| `folder` | `content/blog` | Where the Markdown files are |
| `url` | `blog` | Address of the listing |
| `description` | none | Intro and meta description |
| `sort` | `-date` | Any front matter field. `-` sorts descending |
| `per_page` | `0` | Posts per page. `0` shows all |
| `page_url` | `page` | The word used in page addresses |
| `filters` | `["tags"]` | Fields visitors can filter by |
| `search` | `[]` | Fields the search box looks at |
| `layout` | `list` | `list` or `grid` |
| `feed` | `true` | Atom feed at `feed.xml` |
| `newsletter` | none | Address for an email form |

`[collections.text]` changes the words on those pages: `all_items`, `all_filter`, `search_placeholder`, `no_results`, `read_time`, `feed`, `newer`, `older`, `page_of`, `subscribe` and `email_placeholder`.

`[text]` changes the rest: `home`, `theme`, `system`, `light`, `dark`, `made_with`, `share`, `new` and `months`.

To give a listing its own heading and text, add an `index.md` to the collection's folder.

`[content]` has one key, `pages`, the folder for your pages. The default is `content`.

## Front matter

| Key | What it does |
|---|---|
| `title`, `description`, `image`, `keywords`, `author` | Page text and meta tags |
| `date`, `updated` | Published and modified dates |
| `draft` | `true` keeps the file unpublished |
| `noindex` | `true` asks search engines to skip it |
| `canonical` | The original address, if it was published elsewhere |
| `promote`, `badge` | Show it in a `promoted` section, with a label |
| `order` | A page's position in the navigation. Collections can also sort by it |
| `nav` | `false` hides a page from the navigation (pages only) |

Any other field, such as `tags`, can be used to sort, filter or search.

## Commands

| Command | What it does |
|---|---|
| `jake` | Build the site |
| `jake serve` | Build, preview and reload on changes |
| `jake templates` | List the themes |
| `jake new-theme NAME` | Create a theme file |

Options: `--config`, `--out`, `--template`, `--port` and `--version`. From the source code, replace `jake` with `cargo run --release --`.
