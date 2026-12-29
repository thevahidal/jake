+++
title = "Themes"
description = "Choose a built-in theme, change its colors or write your own."
order = 3
+++

Set the theme in `data.toml`:

```toml
template = "nord"
```

| Theme | Look |
|---|---|
| `catppuccin` | Catppuccin Latte and Mocha, the default |
| `tokyo-night` | Tokyo Night Day and Night |
| `rose-pine` | Rosé Pine Dawn and Main |
| `dracula` | Dracula, with Alucard in light mode |
| `nord` | Nord |
| `gruvbox` | Gruvbox light and dark |
| `github` | GitHub light and dark |
| `solarized` | Solarized light and dark |
| `vercel` | Black and white |
| `grid` | Flat boxes joined by thin lines |
| `arcade` | Chunky, with big cover art. This site uses it |

Try one without editing anything:

```bash
cargo run --release -- serve --template nord
```

## Light and dark

Every theme follows the visitor's system setting. Force one with `theme = "light"` or `theme = "dark"`, or add a switch:

```toml
theme_toggle = true
```

## Change the colors

`primary_color` changes the accent. For more, use `[colors]`:

```toml
primary_color = "#d81b60"

[colors]
bg = "#101014"
card = "#1a1a21"
radius = "4px"
```

## Write your own

```bash
cargo run --release -- new-theme mytheme
```

This writes `mytheme.css`, a short file of color variables. Edit it, then set `template = "mytheme.css"`.

Use `light-dark(#fff, #111)` to give a color a light and a dark value. For a dark-only theme, set `color-scheme: dark`.
