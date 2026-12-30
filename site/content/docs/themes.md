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
| `murth` | Almost empty, with your name formed from points of light |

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

## Shapes in the Murth theme

Your name is made of points of light. Give a section a `shape` and the light turns into it when a visitor gets there:

```toml
[[sections]]
shape = "jellyfish"
title = "Hello from the deep"
```

The shapes are `orb`, `jellyfish`, `flower`, `wave` and `universe`. Any other text is written out in light. `shape = "ask"` adds a box where visitors type what it should become, and the section's title is the hint inside it. A section with `place = "hero"` and `shape = "orb"` puts the orb above your name.

You can also draw your own. Put a GLSL file next to `data.toml` and name it: `shape = "work.glsl"`. For each point of light it gets four random numbers `r`, the time `t` and the page's `aspect`, and sets the position `p` and color `c`.

- **Words:** a line such as `// text 1 -0.5 0.3 15 Shop` puts a word at x and y, 15 pixels tall. Its points arrive in `q`, with the number 1 in `q.w`. Without such lines, `q` holds the local time and date.
- **A switch:** one item with `url = "#"` moves `u.x` from 0 to 1 and shows its own description in place of the section's.
- **A list:** two to four such items become a list to tick off. `u` holds how far each is done, and `q` its words.
- **A game:** a script of the same name, such as `game.js`, returns a function that gets the time passed and the visitor's hand, and returns 48 numbers for the drawing to read as `g`.

Murth's website has [examples of each](https://github.com/thevahidal/murth/tree/main/site).

## Write your own

```bash
cargo run --release -- new-theme mytheme
```

This writes `mytheme.css`, a short file of color variables. Edit it, then set `template = "mytheme.css"`.

Use `light-dark(#fff, #111)` to give a color a light and a dark value. For a dark-only theme, set `color-scheme: dark`.
