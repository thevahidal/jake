use crate::config::{Collection, Data, Item, Link, Section};
use crate::content::{add_days, slugify, Doc, Site};
use std::collections::BTreeMap;
use maud::{html, Markup, PreEscaped, DOCTYPE};
use std::fs;

const BASE_CSS: &str = include_str!("../templates/base.css");

pub const TEMPLATES: &[(&str, &str)] = &[
    ("catppuccin", include_str!("../templates/catppuccin.css")),
    ("tokyo-night", include_str!("../templates/tokyo-night.css")),
    ("rose-pine", include_str!("../templates/rose-pine.css")),
    ("dracula", include_str!("../templates/dracula.css")),
    ("nord", include_str!("../templates/nord.css")),
    ("gruvbox", include_str!("../templates/gruvbox.css")),
    ("github", include_str!("../templates/github.css")),
    ("solarized", include_str!("../templates/solarized.css")),
    ("vercel", include_str!("../templates/vercel.css")),
    ("grid", include_str!("../templates/grid.css")),
    ("arcade", include_str!("../templates/arcade.css")),
    ("murth", include_str!("../templates/murth.css")),
];

const MURTH_JS: &str = include_str!("../templates/murth.js");

const SCRIPT: &str = r#"const $=s=>document.querySelectorAll(s),now=Date.now();
$('[data-from],[data-until]').forEach(e=>{const f=e.dataset.from,u=e.dataset.until;if((f&&now<Date.parse(f))||(u&&now>Date.parse(u)))e.hidden=true});
document.addEventListener('click',e=>{const a=e.target.closest('a.card,a.card-link,a.chip,a.social');if(!a)return;const w=a.dataset.warning;if(w&&!confirm(w)){e.preventDefault();return}window.gtag&&gtag('event','select_content',{content_type:'link',item_id:a.href})});
$('[data-theme-toggle]').forEach(b=>{const n=JSON.parse(b.dataset.names),g=()=>{try{return localStorage.getItem('jake-theme')}catch(_){return null}},s=t=>{document.documentElement.dataset.theme=t;b.title=b.ariaLabel=b.dataset.label+': '+n[t]};s(g()||b.dataset.default);b.onclick=()=>{const c=g()||b.dataset.default,dark=c=='auto'?matchMedia('(prefers-color-scheme:dark)').matches:c=='dark',t=dark?'light':'dark';try{localStorage.setItem('jake-theme',t)}catch(_){}s(t)}});
$('[data-share]').forEach(b=>b.onclick=async()=>{const d={title:document.title,url:location.href};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.url);b.classList.add('done');setTimeout(()=>b.classList.remove('done'),1800)}}catch(_){}});"#;

fn template_css(name: &str) -> Result<String, String> {
    if name.ends_with(".css") {
        return fs::read_to_string(name).map_err(|e| format!("template {name}: {e}"));
    }
    TEMPLATES
        .iter()
        .find(|(n, _)| *n == name)
        .map(|(_, css)| css.to_string())
        .ok_or_else(|| {
            let names: Vec<_> = TEMPLATES.iter().map(|(n, _)| *n).collect();
            format!("unknown template '{name}' (available: {})", names.join(", "))
        })
}

fn accent_fg(color: &str) -> &'static str {
    let hex = color.trim_start_matches('#');
    let hex: String = if hex.len() == 3 { hex.chars().flat_map(|c| [c, c]).collect() } else { hex.into() };
    match u32::from_str_radix(&hex, 16) {
        Ok(n) if hex.len() == 6 => {
            let (r, g, b) = ((n >> 16 & 255) as f32, (n >> 8 & 255) as f32, (n & 255) as f32);
            if 0.299 * r + 0.587 * g + 0.114 * b > 150.0 { "#111" } else { "#fff" }
        }
        _ => "#fff",
    }
}

fn font_stack(font: &str) -> &str {
    match font {
        "sans" | "system" => "var(--font-sans)",
        "serif" => "var(--font-serif)",
        "mono" => "var(--font-mono)",
        "rounded" => "var(--font-rounded)",
        other => other,
    }
}

fn overrides(data: &Data) -> String {
    let mut vars = vec![];
    if let Some(c) = &data.primary_color {
        vars.push(format!("--accent:{c}"));
        vars.push(format!("--accent-fg:{}", accent_fg(c)));
    }
    if let Some(align) = &data.text_align {
        let justify = match align.as_str() {
            "left" => "flex-start",
            "right" => "flex-end",
            _ => "center",
        };
        vars.push(format!("--align:{align}"));
        vars.push(format!("--justify:{justify}"));
    }
    if let Some(v) = &data.font { vars.push(format!("--font:{}", font_stack(v))); }
    if let Some(v) = &data.radius { vars.push(format!("--radius:{v}")); }
    if let Some(v) = &data.width { vars.push(format!("--max-width:{v}")); }
    if let Some(v) = &data.background { vars.push(format!("--bg-image:{v}")); }
    if let Some(c) = data.colors.get("accent").filter(|_| !data.colors.contains_key("accent-fg")) {
        vars.push(format!("--accent-fg:{}", accent_fg(c)));
    }
    vars.extend(data.colors.iter().map(|(k, v)| format!("--{k}:{v}")));
    format!(":root{{{}}}", vars.join(";"))
}

fn css(data: &Data) -> Result<String, String> {
    let mut out = format!("{BASE_CSS}\n{}\n{}", template_css(&data.template)?, overrides(data));
    if let Some(path) = &data.custom_css_file {
        out += &fs::read_to_string(path).map_err(|e| format!("custom_css_file {path}: {e}"))?;
    }
    if let Some(c) = &data.custom_css { out += c; }
    Ok(out)
}

fn asset(src: &str) -> String {
    if src.starts_with("http") || src.starts_with('/') { src.into() } else { format!("img/{src}") }
}

fn icon(src: &str) -> Markup {
    if src.contains('/') || src.contains('.') {
        html! { img class="icon" src=(src) alt=""; }
    } else {
        let url = format!("--icon:url(https://cdn.jsdelivr.net/npm/simple-icons/icons/{src}.svg)");
        html! { span class="icon mask" style=(url) aria-hidden="true" {} }
    }
}

fn classes(base: &str, item: &Item, animate: bool) -> String {
    let mut class = base.to_string();
    if animate {
        class += " rise";
        if let Some(a) = &item.animate { class += &format!(" anim-{a}"); }
    }
    class
}

fn new_tab(url: &str) -> Option<&'static str> {
    url.contains(':').then_some("_blank")
}

fn card(item: &Item, url: &str, style: &str, index: usize, animate: bool) -> Markup {
    let title = item.title.as_deref().unwrap_or_default();
    let base = if item.featured { format!("card {style} featured") } else { format!("card {style}") };
    html! {
        a class=(classes(&base, item, animate)) style=(format!("--i:{index}")) href=(url) target=[new_tab(url)] rel="noopener"
            data-warning=[item.warning.as_deref()] data-from=[item.show_from.as_deref()] data-until=[item.show_until.as_deref()] {
            @if let Some(src) = &item.image { img class="thumb" src=(asset(src)) alt="" loading="lazy"; }
            @if let Some(src) = &item.icon { (icon(src)) }
            span class="text" {
                strong class="title" { (title) }
                @if let Some(d) = &item.description { span class="desc" { (d) } }
            }
            @if let Some(b) = &item.badge { span class="badge" { (b) } }
        }
    }
}

fn chip(item: &Item, link: &Link) -> Markup {
    html! {
        a class="chip" href=(link.url) target=[new_tab(&link.url)] rel="noopener" data-warning=[item.warning.as_deref()] {
            @if let Some(src) = &link.icon { (icon(src)) }
            (link.title)
        }
    }
}

fn multi_card(item: &Item, style: &str, index: usize, animate: bool) -> Markup {
    let title = item.title.as_deref().unwrap_or_default();
    let base = if item.featured { format!("card {style} featured has-links") } else { format!("card {style} has-links") };
    html! {
        div class=(classes(&base, item, animate)) style=(format!("--i:{index}"))
            data-from=[item.show_from.as_deref()] data-until=[item.show_until.as_deref()] {
            @if let Some(src) = &item.image { img class="thumb" src=(asset(src)) alt="" loading="lazy"; }
            @if let Some(src) = &item.icon { (icon(src)) }
            span class="text" {
                strong class="title" {
                    @if let Some(url) = &item.url {
                        a class="card-link" href=(url) target=[new_tab(url)] rel="noopener" data-warning=[item.warning.as_deref()] { (title) }
                    } @else { (title) }
                }
                @if let Some(d) = &item.description { span class="desc" { (d) } }
            }
            @if let Some(b) = &item.badge { span class="badge" { (b) } }
            div class="links" { @for l in &item.links { (chip(item, l)) } }
        }
    }
}

fn embed(item: &Item, src: &str, index: usize, animate: bool) -> Markup {
    let style = match item.embed_height() {
        Some(h) => {
            let h = if h.chars().all(|c| c.is_ascii_digit()) { format!("{h}px") } else { h };
            format!("--i:{index};aspect-ratio:auto;height:{h}")
        }
        None => format!("--i:{index}"),
    };
    html! {
        div class={"embed" @if animate { " rise" }} style=(style)
            data-from=[item.show_from.as_deref()] data-until=[item.show_until.as_deref()] {
            iframe src=(src) title=(item.title.as_deref().unwrap_or("Embedded content")) loading="lazy" allowfullscreen[true]
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" {}
        }
    }
}

fn subscribe(item: &Item, action: &str, index: usize, animate: bool) -> Markup {
    let button = item.title.as_deref().unwrap_or("Subscribe");
    let placeholder = item.placeholder.as_deref().unwrap_or("you@example.com");
    html! {
        form class={"subscribe" @if animate { " rise" }} method="post" action=(action) target="_blank" style=(format!("--i:{index}"))
            data-from=[item.show_from.as_deref()] data-until=[item.show_until.as_deref()] {
            input type="email" name="email" required placeholder=(placeholder) aria-label=(placeholder);
            button type="submit" { (button) }
        }
    }
}

fn item(section: &Section, item: &Item, index: usize, animate: bool) -> Markup {
    if item.divider {
        html! {
            div class="divider" role="separator" data-from=[item.show_from.as_deref()] data-until=[item.show_until.as_deref()] {
                @if let Some(t) = &item.title { span { (t) } }
            }
        }
    } else if !item.links.is_empty() {
        multi_card(item, &section.item_style, index, animate)
    } else if let Some(url) = &item.url {
        card(item, url, &section.item_style, index, animate)
    } else if let Some(action) = &item.form {
        subscribe(item, action, index, animate)
    } else if let Some(src) = &item.embed_url {
        embed(item, src, index, animate)
    } else if let Some(text) = &item.text {
        html! {
            p class={"note" @if animate { " rise" }} style=(format!("--i:{index}"))
                data-from=[item.show_from.as_deref()] data-until=[item.show_until.as_deref()] { (text) }
        }
    } else {
        html! {}
    }
}

fn sourced(data: &Data, site: &Site, s: &Section) -> Vec<Item> {
    let Some(source) = &s.source else { return vec![] };
    let promoted = source == "promoted";
    let posts = data.collections.iter().zip(&site.collections).filter(|(c, _)| promoted || c.url == *source);
    let mut docs: Vec<(String, &Doc)> = posts.flat_map(|(c, docs)| docs.iter().map(move |d| (format!("{}/{}/", c.url, enc(&d.slug)), d))).collect();
    if promoted {
        for ((c, posts), intro) in data.collections.iter().zip(&site.collections).zip(&site.intros) {
            if !posts.is_empty() { docs.extend(intro.iter().map(|d| (format!("{}/", c.url), d))); }
        }
        docs.extend(site.pages.iter().map(|d| (format!("{}/", enc(&d.slug)), d)));
        docs.retain(|(_, d)| d.promote);
        docs.sort_by(|a, b| b.1.date.cmp(&a.1.date));
    }
    if s.limit > 0 { docs.truncate(s.limit); }
    docs.into_iter()
        .map(|(url, d)| Item {
            title: Some(d.title.clone()),
            description: d.description.clone(),
            url: Some(url),
            image: d.image.clone(),
            badge: d.values("badge").first().cloned().or((s.layout() == "banner").then(|| data.text.new.clone())),
            featured: promoted && s.layout() != "banner",
            show_until: d.date.as_deref().filter(|_| s.days > 0).and_then(|date| add_days(date, s.days)),
            ..Default::default()
        })
        .collect()
}

fn section(data: &Data, s: &Section, items: &[&Item], offset: usize) -> Markup {
    let style = s.icon_size.as_ref().map(|v| format!("--icon-size:{v}"));
    let head = html! {
        @if !s.title.is_empty() { h2 { (s.title) } }
        @if let Some(d) = &s.description { p { (d) } }
    };
    let has_head = !s.title.is_empty() || s.description.is_some();
    let is_featured = |i: &Item| i.featured && (i.url.is_some() || !i.links.is_empty());
    let cards = html! {
        @if items.iter().any(|i| is_featured(i)) {
            div class="items featured-grid" {
                @for (i, it) in items.iter().enumerate().filter(|(_, it)| is_featured(it)) { (item(s, it, offset + i, data.animations)) }
            }
        }
        div class={"items " (s.layout())} {
            @for (i, it) in items.iter().enumerate().filter(|(_, it)| !is_featured(it)) { (item(s, it, offset + i, data.animations)) }
        }
    };
    html! {
        @if s.collapsible {
            details class="section collapsible" style=[style] data-shape=[s.shape.as_deref()] open[!s.collapsed] {
                summary class="section-head" { (head) }
                (cards)
            }
        } @else {
            section class="section" style=[style] data-shape=[s.shape.as_deref()] {
                @if let Some(code) = &s.drawing { script type="x-shader" { (PreEscaped(code)) } }
                @if let Some(code) = &s.play { script type="x-play" { (PreEscaped(code)) } }
                @if has_head { header class="section-head" { (head) } }
                (cards)
            }
        }
    }
}

fn social(item: &Item) -> Markup {
    let title = item.title.as_deref().unwrap_or_default();
    html! {
        @if let Some(url) = &item.url {
            a class="social" href=(url) target=[(!url.starts_with("mailto:")).then_some("_blank")] rel="noopener" aria-label=(title) title=(title) {
                @if let Some(src) = &item.icon { (icon(src)) } @else { (title) }
            }
        }
    }
}

fn pretty_date(iso: &str, months: &[String]) -> String {
    let part = |r: std::ops::Range<usize>| iso.get(r).and_then(|v| v.parse::<usize>().ok());
    match (part(0..4), part(5..7), part(8..10)) {
        (Some(y), Some(m @ 1..=12), Some(d)) => format!("{} {d}, {y}", months[m - 1]),
        _ => iso.to_string(),
    }
}

fn xml(s: &str) -> String {
    s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

fn js(s: &str) -> String {
    let mut o = String::from("\"");
    for c in s.chars() {
        match c {
            '"' => o += "\\\"",
            '\\' => o += "\\\\",
            '<' => o += "\\u003c",
            c if (c as u32) < 32 => o.push(' '),
            c => o.push(c),
        }
    }
    o + "\""
}

fn up(data: &Data) -> String {
    "../".repeat(data.prefix.matches('/').count())
}

fn base(data: &Data) -> &str {
    data.base_url.trim_end_matches('/')
}

fn enc(s: &str) -> String {
    s.bytes().map(|b| if b.is_ascii_alphanumeric() || b"-_.~/".contains(&b) { (b as char).to_string() } else { format!("%{b:02X}") }).collect()
}

fn asset_at(root: &str, src: &str) -> String {
    let a = asset(src);
    if a.starts_with("http") || a.starts_with('/') { a } else { format!("{root}{a}") }
}

#[derive(Default)]
struct Meta {
    title: String,
    description: Option<String>,
    path: String,
    kind: &'static str,
    image: Option<String>,
    keywords: Option<String>,
    published: Option<String>,
    modified: Option<String>,
    author: Option<String>,
    canonical: Option<String>,
    noindex: bool,
    prev: Option<String>,
    next: Option<String>,
}

fn json_ld(data: &Data, m: &Meta, url: &str, image: Option<&str>, description: Option<&str>) -> String {
    let url_opt = (!data.base_url.is_empty()).then_some(url);
    let opt = |k: &str, v: Option<&str>| v.map(|v| format!(",\"{k}\":{}", js(v))).unwrap_or_default();
    let (kind, extra) = match m.kind {
        "article" => {
            let author = m.author.as_deref().unwrap_or(&data.name);
            ("BlogPosting", format!(
                ",\"headline\":{}{}{}{},\"author\":{{\"@type\":\"Person\",\"name\":{}}}{}",
                js(&m.title), opt("datePublished", m.published.as_deref()), opt("dateModified", m.modified.as_deref().or(m.published.as_deref())),
                opt("image", image), js(author), opt("mainEntityOfPage", url_opt)
            ))
        }
        "collection" => ("CollectionPage", format!(",\"name\":{}", js(&m.title))),
        "home" => ("WebSite", format!(",\"name\":{}", js(&data.name))),
        _ => ("WebPage", format!(",\"name\":{}", js(&m.title))),
    };
    format!("{{\"@context\":\"https://schema.org\",\"@type\":\"{kind}\"{}{}{extra}}}", opt("url", url_opt), opt("description", description))
}

fn head(data: &Data, site: &Site, root: &str, m: &Meta) -> Result<Markup, String> {
    let has_base = !data.base_url.is_empty();
    let abs = |path: &str| format!("{}/{}", base(data), enc(path));
    let url = m.canonical.clone().unwrap_or_else(|| abs(&m.path));
    let image = m.image.as_deref().or(data.image.as_deref()).and_then(|i| match asset(i) {
        a if a.starts_with("http") => Some(a),
        a => has_base.then(|| format!("{}/{a}", base(data))),
    });
    let image = image.as_deref();
    let description = m.description.as_deref().or(data.description.as_deref());
    let keywords = m.keywords.as_deref().or(data.keywords.as_deref());
    let article = m.kind == "article";
    let css = css(data)?;
    let ld = json_ld(data, m, &url, image, description);
    Ok(html! {
        head {
            meta charset="utf-8";
            meta name="viewport" content="width=device-width, initial-scale=1";
            title { (m.title) }
            @if let Some(v) = description { meta name="description" content=(v); }
            @if let Some(v) = keywords { meta name="keywords" content=(v); }
            @if let Some(v) = &m.author { meta name="author" content=(v); }
            @if m.noindex { meta name="robots" content="noindex,follow"; }
            @if has_base { link rel="canonical" href=(url); }
            @if has_base { @if let Some(p) = &m.prev { link rel="prev" href=(abs(p)); } }
            @if has_base { @if let Some(n) = &m.next { link rel="next" href=(abs(n)); } }
            meta property="og:type" content=(if article { "article" } else { "website" });
            meta property="og:site_name" content=(data.name);
            meta property="og:title" content=(m.title);
            @if let Some(v) = description { meta property="og:description" content=(v); }
            @if has_base { meta property="og:url" content=(url); }
            @if let Some(v) = image { meta property="og:image" content=(v); }
            @if article {
                @if let Some(v) = &m.published { meta property="article:published_time" content=(v); }
                @if let Some(v) = m.modified.as_ref().or(m.published.as_ref()) { meta property="article:modified_time" content=(v); }
            }
            meta name="twitter:card" content=(if image.is_some() { "summary_large_image" } else { "summary" });
            meta name="twitter:title" content=(m.title);
            @if let Some(v) = description { meta name="twitter:description" content=(v); }
            @if let Some(v) = image { meta name="twitter:image" content=(v); }
            @if let Some(i) = &data.image { link rel="icon" href=(format!("{root}{}", asset(i))); }
            @if has_base && m.kind == "home" && data.langs.len() > 1 {
                @for (code, _, prefix) in &data.langs { link rel="alternate" hreflang=(code) href=(abs(prefix)); }
                link rel="alternate" hreflang="x-default" href=(abs(&data.langs[0].2));
            }
            @if has_base {
                @for (c, docs) in data.collections.iter().zip(&site.collections) {
                    @if c.feed && !docs.is_empty() {
                        link rel="alternate" type="application/atom+xml" title=(c.name) href=(format!("{root}{}{}/feed.xml", data.prefix, c.url));
                    }
                }
            }
            @if let Some(u) = &data.font_url { link rel="stylesheet" href=(u); }
            @if data.theme_toggle { script { (PreEscaped(THEME_EARLY)) } }
            script type="application/ld+json" { (PreEscaped(ld)) }
            style { (PreEscaped(css)) }
            @if let Some(id) = &data.gtag_id {
                script async src=(format!("https://www.googletagmanager.com/gtag/js?id={id}")) {}
                script {
                    (PreEscaped(format!(
                        "window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag('js',new Date());gtag('config','{id}');"
                    )))
                }
            }
        }
    })
}

fn site_nav(data: &Data, site: &Site, root: &str, current: &str) -> Markup {
    let lr = format!("{root}{}", data.prefix);
    let lr = if lr.is_empty() { "./".to_string() } else { lr };
    let mut links = vec![(data.text.home.clone(), lr.clone(), String::new())];
    let lr = lr.trim_start_matches("./");
    for p in site.pages.iter().filter(|p| p.nav) {
        links.push((p.title.clone(), format!("{lr}{}/", enc(&p.slug)), p.slug.clone()));
    }
    for (c, docs) in data.collections.iter().zip(&site.collections) {
        if !docs.is_empty() { links.push((c.name.clone(), format!("{lr}{}/", c.url), c.url.clone())); }
    }
    let langs = data.langs.len() > 1;
    html! {
        @if links.len() > 1 || langs {
            nav class="site-nav" aria-label="Site" {
                @for (label, href, key) in &links { a href=(href) aria-current=[(key == current).then_some("page")] { (label) } }
                @if langs {
                    span class="langs" {
                        @for (code, label, prefix) in &data.langs {
                            @let href = format!("{root}{prefix}");
                            a href=(if href.is_empty() { "./" } else { &href }) hreflang=(code) lang=(code) aria-current=[(*code == data.lang).then_some("true")] { (label) }
                        }
                    }
                }
            }
        }
    }
}

fn shell(data: &Data, site: &Site, root: &str, current: &str, meta: &Meta, split: bool, body: Markup) -> Result<String, String> {
    Ok(html! {
        (DOCTYPE)
        html lang=(data.lang) dir=(data.direction()) data-theme=(data.theme) data-template=(data.template) data-page=[split.then_some("split")] {
            (head(data, site, root, meta)?)
            body {
                div class="page" {
                    @if data.share {
                        button class="share" type="button" data-share aria-label=(data.text.share) title=(data.text.share) {
                            svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" {
                                path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7" {}
                            }
                        }
                    }
                    @if data.theme_toggle {
                        button class={"share theme-toggle" @if !data.share { " first" }} type="button" data-theme-toggle data-default=(data.theme)
                            data-label=(data.text.theme)
                            data-names=(format!("{{\"auto\":{},\"light\":{},\"dark\":{}}}", js(&data.text.system), js(&data.text.light), js(&data.text.dark)))
                            aria-label=(data.text.theme) title=(data.text.theme) {
                            svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" {
                                circle cx="12" cy="12" r="9" {}
                                path d="M12 3v18" {}
                                path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" {}
                            }
                        }
                    }
                    (site_nav(data, site, root, current))
                    (body)
                    @if data.footer || data.footer_text.is_some() || !data.footer_links.is_empty() {
                        footer {
                            @if let Some(t) = &data.footer_text { p class="footer-text" { (t) } }
                            @if !data.footer_links.is_empty() {
                                nav class="footer-links" aria-label="Footer" {
                                    @for l in &data.footer_links { a href=(l.url) { (l.title) } }
                                }
                            }
                            @if data.footer {
                                p { (data.text.made_with) " " a href="https://github.com/thevahidal/jake" target="_blank" rel="noopener" { "Jake" } }
                            }
                        }
                    }
                }
                script { (PreEscaped(SCRIPT)) }
                @if data.template == "murth" && data.animations { script { (PreEscaped(MURTH_JS)) } }
            }
        }
    }
    .into_string())
}

fn home(data: &Data, site: &Site) -> Result<String, String> {
    let rise = if data.animations { " rise" } else { "" };
    let has_promoted = site.pages.iter().chain(site.collections.iter().flatten()).chain(site.intros.iter().flatten()).any(|d| d.promote);
    if has_promoted && !data.sections.iter().any(|s| s.source.as_deref() == Some("promoted")) {
        eprintln!("jake: warning: some files have promote = true, but no section has source = \"promoted\" to show them");
    }
    let mut offset = data.socials.len() + 1;
    let sections: Vec<(&str, Markup)> = data
        .sections
        .iter()
        .filter_map(|s| {
            let sourced = sourced(data, site, s);
            if s.source.is_some() && sourced.is_empty() && s.items.is_empty() { return None; }
            let items: Vec<&Item> = sourced.iter().chain(&s.items).collect();
            let m = section(data, s, &items, offset);
            offset += items.len();
            Some((s.place.as_str(), m))
        })
        .collect();
    let at = |place: &str| html! { @for (p, s) in &sections { @if *p == place { (s) } } };
    let has = |place: &str| sections.iter().any(|(p, _)| *p == place);
    let body = html! {
        @if has("top") { div class="place-top" { (at("top")) } }
        header class="hero" {
            @if let Some(i) = &data.image { img class={"avatar" (rise)} src=(asset(i)) alt=""; }
            h1 class=(rise.trim()) style="--i:0" { (data.name) }
            @if let Some(d) = &data.description { p class={"tagline" (rise)} style="--i:1" { (d) } }
            @if !data.socials.is_empty() {
                nav class={"socials" (rise)} style="--i:2" { @for s in &data.socials { (social(s)) } }
            }
            @if has("hero") { div class="place-hero" { (at("hero")) } }
        }
        main { (at("main")) }
    };
    let meta = Meta { title: data.name.clone(), description: data.description.clone(), path: data.prefix.clone(), kind: "home", ..Default::default() };
    let root = up(data);
    let page = shell(data, site, &root, "", &meta, data.page_layout == "split", body)?;
    Ok(if root.is_empty() { page } else { page.replace("=\"img/", &format!("=\"{root}img/")) })
}

fn filter_links(data: &Data, c: &Collection, doc: &Doc, root: &str) -> Markup {
    html! {
        @for f in &c.filters {
            @for v in doc.values(f) {
                @if !slugify(v).is_empty() {
                    " \u{b7} " a href=(format!("{root}{}{}/{f}/{}/", data.prefix, c.url, enc(&slugify(v)))) { (v) }
                }
            }
        }
    }
}

fn doc_page(data: &Data, site: &Site, doc: &Doc, c: Option<&Collection>, root: &str) -> Result<String, String> {
    let minutes = doc.words.div_ceil(200).max(1);
    let path = match c {
        Some(c) => format!("{}{}/{}/", data.prefix, c.url, doc.slug),
        None => format!("{}{}/", data.prefix, doc.slug),
    };
    let body = html! {
        article class="prose" {
            header class="doc-head" {
                h1 { (doc.title) }
                @if let Some(c) = c {
                    p class="meta" {
                        @if let Some(d) = &doc.date { time datetime=(d) { (pretty_date(d, &data.text.months)) } " \u{b7} " }
                        (c.text.read_time.replace("{n}", &minutes.to_string()))
                        (filter_links(data, c, doc, root))
                    }
                }
            }
            @if let Some(i) = &doc.image { img class="cover" src=(asset_at(root, i)) alt=""; }
            (PreEscaped(doc.html.replace("=\"img/", &format!("=\"{root}img/"))))
            @if let Some(c) = c {
                @if let Some(action) = &c.newsletter { (newsletter(action, c)) }
                p class="back" { a href=(format!("{root}{}{}/", data.prefix, c.url)) { (c.text.all_items) } }
            }
        }
    };
    let meta = Meta {
        title: format!("{} \u{b7} {}", doc.title, data.name),
        description: doc.description.clone(),
        path,
        kind: if c.is_some() { "article" } else { "" },
        image: doc.image.clone(),
        keywords: doc.keywords.clone(),
        published: doc.date.clone(),
        modified: doc.updated.clone().or(doc.date.clone()),
        author: doc.author.clone(),
        canonical: doc.canonical.clone(),
        noindex: doc.noindex,
        ..Default::default()
    };
    let current = c.map_or(doc.slug.as_str(), |c| c.url.as_str());
    shell(data, site, root, current, &meta, false, body)
}

fn newsletter(action: &str, c: &Collection) -> Markup {
    let item = Item { title: Some(c.text.subscribe.clone()), placeholder: Some(c.text.email_placeholder.clone()), ..Default::default() };
    subscribe(&item, action, 0, false)
}

struct Group<'a> {
    label: String,
    slug: String,
    docs: Vec<&'a Doc>,
}

fn groups<'a>(docs: &'a [Doc], field: &str) -> Vec<Group<'a>> {
    let mut map: BTreeMap<String, Group> = BTreeMap::new();
    for d in docs {
        for v in d.values(field) {
            let slug = slugify(v);
            if slug.is_empty() { continue; }
            let g = map.entry(slug.clone()).or_insert_with(|| Group { label: v.clone(), slug, docs: vec![] });
            if !g.docs.iter().any(|x| std::ptr::eq(*x, d)) { g.docs.push(d); }
        }
    }
    map.into_values().collect()
}

fn post_card(data: &Data, c: &Collection, d: &Doc, root: &str) -> Markup {
    html! {
        a class="card ghost" href=(format!("{root}{}{}/{}/", data.prefix, c.url, enc(&d.slug))) {
            @if let Some(i) = &d.image { img class="thumb" src=(asset_at(root, i)) alt="" loading="lazy"; }
            @if let Some(t) = &d.date { time class="date" datetime=(t) { (pretty_date(t, &data.text.months)) } }
            span class="text" {
                strong class="title" { (d.title) }
                @if let Some(t) = &d.description { span class="desc" { (t) } }
            }
        }
    }
}

type Files = Vec<(String, String)>;
type Urls = Vec<(String, Option<String>)>;

struct Listing<'a> {
    c: &'a Collection,
    docs: &'a [Doc],
    dir: String,
    heading: String,
    subset: Vec<&'a Doc>,
    intro: Option<&'a Doc>,
    active: Option<(&'a str, &'a str)>,
}

fn listing(data: &Data, site: &Site, l: &Listing, files: &mut Files, urls: &mut Urls) -> Result<(), String> {
    let c = l.c;
    let chunks: Vec<&[&Doc]> = if c.per_page == 0 || l.subset.is_empty() { vec![&l.subset[..]] } else { l.subset.chunks(c.per_page).collect() };
    let pages = chunks.len();
    let path_of = |n: usize| if n == 1 { l.dir.clone() } else { format!("{}/{}/{n}", l.dir, c.page_url) };
    let all_groups: Vec<(&String, Vec<Group>)> = c.filters.iter().map(|f| (f, groups(l.docs, f))).collect();
    for (i, chunk) in chunks.iter().enumerate() {
        let n = i + 1;
        let path = path_of(n);
        let root = format!("{}{}", up(data), "../".repeat(path.split('/').count()));
        let lr = format!("{root}{}", data.prefix);
        let page_label = c.text.page_of.replace("{page}", &n.to_string()).replace("{pages}", &pages.to_string());
        let link = |p: usize| format!("{lr}{}/", path_of(p));
        let description = l.intro.and_then(|i| i.description.as_ref()).or(c.description.as_ref());
        let body = html! {
            div class="prose" {
                header class="doc-head" {
                    h1 { (l.heading) }
                    @if let Some(d) = description.filter(|_| l.active.is_none()) { p { (d) } }
                    p class="meta" {
                        @if l.active.is_some() { a href=(format!("{lr}{}/", c.url)) { (c.text.all_items) } " " }
                        @if c.feed && !data.base_url.is_empty() && l.active.is_none() { a href=(format!("{lr}{}/feed.xml", c.url)) { (c.text.feed) } }
                    }
                }
                @if let Some(i) = l.intro.filter(|_| n == 1) { (PreEscaped(i.html.replace("=\"img/", &format!("=\"{root}img/")))) }
            }
            @if !c.search.is_empty() && l.active.is_none() {
                div class="search" {
                    input type="search" data-search=(format!("{lr}{}/search.json", c.url)) data-root=(root) data-none=(c.text.no_results)
                        placeholder=(c.text.search_placeholder) aria-label=(c.text.search_placeholder) autocomplete="off";
                }
            }
            @if all_groups.iter().any(|(_, gs)| !gs.is_empty()) {
                nav class="filters" aria-label=(c.filters.join(", ")) {
                    a class="tag" href=(format!("{lr}{}/", c.url)) aria-current=[l.active.is_none().then_some("page")] { (c.text.all_filter) }
                    @for (field, gs) in all_groups.iter().filter(|(_, gs)| !gs.is_empty()) {
                        span class="filter-sep" aria-hidden="true" {}
                        @for g in gs {
                            a class="tag" href=(format!("{lr}{}/{field}/{}/", c.url, enc(&g.slug)))
                                aria-current=[(l.active == Some((field.as_str(), g.slug.as_str()))).then_some("page")] { (g.label) }
                        }
                    }
                }
            }
            div class={"items " (if c.layout == "grid" { "grid" } else { "compact" }) " posts"} {
                @for d in chunk.iter() { (post_card(data, c, d, &root)) }
            }
            @if pages > 1 {
                nav class="pager" aria-label=(page_label) {
                    @if n > 1 { a href=(link(n - 1)) rel="prev" { (c.text.newer) } } @else { span {} }
                    span class="count" { (page_label) }
                    @if n < pages { a href=(link(n + 1)) rel="next" { (c.text.older) } } @else { span {} }
                }
            }
            @if let Some(action) = &c.newsletter { (newsletter(action, c)) }
            @if !c.search.is_empty() && l.active.is_none() { script { (PreEscaped(SEARCH)) } }
        };
        let mut title = format!("{} \u{b7} {}", l.heading, data.name);
        if l.active.is_some() { title = format!("{} \u{b7} {title}", c.name); }
        if pages > 1 { title = format!("{title} \u{b7} {page_label}"); }
        let meta = Meta {
            title,
            description: description.cloned().filter(|_| l.active.is_none()),
            path: format!("{}{path}/", data.prefix),
            kind: "collection",
            image: l.intro.and_then(|i| i.image.clone()),
            keywords: l.intro.and_then(|i| i.keywords.clone()),
            canonical: l.intro.and_then(|i| i.canonical.clone()),
            noindex: l.intro.is_some_and(|i| i.noindex),
            prev: (n > 1).then(|| format!("{}{}/", data.prefix, path_of(n - 1))),
            next: (n < pages).then(|| format!("{}{}/", data.prefix, path_of(n + 1))),
            ..Default::default()
        };
        files.push((format!("{}{path}/index.html", data.prefix), shell(data, site, &root, &c.url, &meta, false, body)?));
        if !l.intro.is_some_and(|i| i.noindex) { urls.push((format!("{}{path}/", data.prefix), l.intro.and_then(|i| i.updated.clone().or(i.date.clone())))); }
    }
    Ok(())
}

const THEME_EARLY: &str = "try{var t=localStorage.getItem('jake-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}";

const SEARCH: &str = r#"document.querySelectorAll('[data-search]').forEach(i=>{const list=document.querySelector('.posts'),pager=document.querySelector('.pager'),orig=[...list.children];let idx;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const R=i.dataset.root,abs=u=>/^(https?:)?\/|^\//.test(u)?u:R+u;
const card=e=>{const a=el('a','card ghost');a.href=R+e.u;if(e.i){const m=el('img','thumb');m.src=abs(e.i);m.alt='';a.append(m)}if(e.d){a.append(el('time','date',e.d))}const t=el('span','text');t.append(el('strong','title',e.t));if(e.x)t.append(el('span','desc',e.x));a.append(t);return a};
i.addEventListener('input',async()=>{const q=i.value.trim().toLowerCase();if(pager)pager.hidden=!!q;if(!q){list.replaceChildren(...orig);return}
idx=idx||await fetch(i.dataset.search).then(r=>r.json());const w=q.split(/\s+/),hits=idx.filter(e=>w.every(k=>e.s.includes(k)));
list.replaceChildren(...(hits.length?hits.map(card):[el('p','note',i.dataset.none)]))})});"#;

fn search_index(data: &Data, c: &Collection, docs: &[Doc]) -> String {
    let rows: Vec<String> = docs
        .iter()
        .map(|d| {
            let text: String = c.search.iter().flat_map(|f| d.values(f)).map(|v| v.to_lowercase()).collect::<Vec<_>>().join(" ");
            let pretty = d.date.as_deref().map(|t| pretty_date(t, &data.text.months)).unwrap_or_default();
            let image = d.image.as_deref().map(|i| js(&asset(i))).unwrap_or_else(|| "\"\"".into());
            format!(
                "{{\"t\":{},\"x\":{},\"d\":{},\"i\":{image},\"u\":{},\"s\":{}}}",
                js(&d.title), js(d.description.as_deref().unwrap_or_default()), js(&pretty), js(&format!("{}{}/{}/", data.prefix, c.url, enc(&d.slug))), js(&text)
            )
        })
        .collect();
    format!("[{}]", rows.join(","))
}

fn feed(data: &Data, c: &Collection, docs: &[Doc]) -> String {
    let base = base(data);
    let blog = &format!("{}{}", data.prefix, c.url);
    let updated = docs.iter().filter_map(|p| p.updated.as_deref().or(p.date.as_deref())).filter_map(|d| d.get(..10)).max().unwrap_or("1970-01-01");
    let mut out = format!(
        "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<feed xmlns=\"http://www.w3.org/2005/Atom\">\n<title>{}</title>\n<id>{base}/{blog}/</id>\n<link href=\"{base}/{blog}/feed.xml\" rel=\"self\"/>\n<link href=\"{base}/{blog}/\"/>\n<updated>{updated}T00:00:00Z</updated>\n<author><name>{}</name></author>\n",
        xml(&c.name), xml(&data.name)
    );
    for p in docs {
        let date = p.updated.as_deref().or(p.date.as_deref()).unwrap_or(updated).get(..10).unwrap_or(updated);
        out += &format!(
            "<entry><title>{}</title><id>{base}/{blog}/{}/</id><link href=\"{base}/{blog}/{}/\"/><updated>{date}T00:00:00Z</updated><summary>{}</summary><content type=\"html\">{}</content></entry>\n",
            xml(&p.title), enc(&p.slug), enc(&p.slug), xml(p.description.as_deref().unwrap_or_default()), xml(&p.html)
        );
    }
    out + "</feed>\n"
}

fn sitemap(data: &Data, urls: &Urls) -> String {
    let items: String = urls
        .iter()
        .map(|(u, m)| {
            let lastmod = m.as_deref().and_then(|d| d.get(..10)).map(|d| format!("<lastmod>{d}</lastmod>")).unwrap_or_default();
            format!("<url><loc>{}</loc>{lastmod}</url>\n", xml(&format!("{}/{}", base(data), enc(u))))
        })
        .collect();
    format!("<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{items}</urlset>\n")
}

fn build_lang(data: &Data, site: &Site, files: &mut Files, urls: &mut Urls) -> Result<(), String> {
    let pre = &data.prefix;
    files.push((format!("{pre}index.html"), home(data, site)?));
    urls.push((pre.clone(), None));
    let up = up(data);
    for p in &site.pages {
        files.push((format!("{pre}{}/index.html", p.slug), doc_page(data, site, p, None, &format!("{up}../"))?));
        if !p.noindex { urls.push((format!("{pre}{}/", p.slug), p.updated.clone().or(p.date.clone()))); }
    }
    for ((c, docs), intro) in data.collections.iter().zip(&site.collections).zip(&site.intros) {
        if docs.is_empty() { continue; }
        let intro = intro.as_ref();
        let all = Listing { c, docs, dir: c.url.clone(), heading: intro.map_or(c.name.clone(), |i| i.title.clone()), subset: docs.iter().collect(), intro, active: None };
        listing(data, site, &all, files, urls)?;
        for field in &c.filters {
            for g in groups(docs, field) {
                let l = Listing { c, docs, dir: format!("{}/{field}/{}", c.url, g.slug), heading: g.label.clone(), subset: g.docs.clone(), intro: None, active: Some((field, &g.slug)) };
                listing(data, site, &l, files, urls)?;
            }
        }
        for d in docs {
            files.push((format!("{pre}{}/{}/index.html", c.url, d.slug), doc_page(data, site, d, Some(c), &format!("{up}../../"))?));
            if !d.noindex { urls.push((format!("{pre}{}/{}/", c.url, d.slug), d.updated.clone().or(d.date.clone()))); }
        }
        if !c.search.is_empty() { files.push((format!("{pre}{}/search.json", c.url), search_index(data, c, docs))); }
        if c.feed && !data.base_url.is_empty() { files.push((format!("{pre}{}/feed.xml", c.url), feed(data, c, docs))); }
    }
    Ok(())
}

fn no_clashes(files: &Files) -> Result<(), String> {
    let paths: std::collections::HashSet<&str> = files.iter().map(|(p, _)| p.as_str()).collect();
    if paths.len() != files.len() {
        let mut seen = std::collections::HashSet::new();
        let dup = files.iter().find(|(p, _)| !seen.insert(p.as_str())).map(|(p, _)| p.as_str()).unwrap_or_default();
        return Err(format!("two pages would be written to {dup} (a language code, page slug or collection url clash)"));
    }
    for (p, _) in files {
        let mut end = 0;
        for part in p.split('/') {
            end += part.len();
            if end < p.len() && paths.contains(&p[..end]) { return Err(format!("{} is both a file and a folder (a post name clashes with search.json or feed.xml)", &p[..end])); }
            end += 1;
        }
    }
    Ok(())
}

fn add_hreflang(data: &Data, files: &mut Files) {
    if data.langs.len() < 2 { return; }
    let lang_of = |p: &str| data.langs.iter().skip(1).find(|l| p.starts_with(&l.2)).map_or(0, |l| data.langs.iter().position(|x| x.0 == l.0).unwrap_or(0));
    let paths: std::collections::HashSet<String> = files.iter().map(|(p, _)| p.clone()).collect();
    for (path, html) in files.iter_mut() {
        if !path.ends_with("/index.html") { continue; }
        let rel = path[data.langs[lang_of(path)].2.len()..].to_string();
        let alts: Vec<(&String, String)> = data.langs.iter().map(|l| (&l.0, format!("{}{rel}", l.2))).filter(|(_, p)| paths.contains(p)).collect();
        if alts.len() < 2 || html.contains("hreflang=\"x-default\"") { continue; }
        let url = |p: &str| format!("{}/{}", base(data), enc(p.trim_end_matches("index.html")));
        let mut tags: String = alts.iter().map(|(c, p)| format!("<link rel=\"alternate\" hreflang=\"{c}\" href=\"{}\">", xml(&url(p)))).collect();
        if let Some((_, p)) = alts.iter().find(|(c, _)| **c == data.langs[0].0) { tags += &format!("<link rel=\"alternate\" hreflang=\"x-default\" href=\"{}\">", xml(&url(p))); }
        *html = html.replacen("</head>", &format!("{tags}</head>"), 1);
    }
}

fn link_languages(data: &Data, files: &mut Files) {
    let lang_of = |p: &str| data.langs.iter().skip(1).find(|l| p.starts_with(&l.2)).map_or(0, |l| data.langs.iter().position(|x| x.0 == l.0).unwrap_or(0));
    let paths: std::collections::HashSet<String> = files.iter().map(|(p, _)| p.clone()).collect();
    for (path, html) in files.iter_mut() {
        if !path.ends_with("/index.html") { continue; }
        let rel = &path[data.langs[lang_of(path)].2.len()..];
        let dir = rel.trim_end_matches("index.html");
        if dir.is_empty() { continue; }
        for (code, _, prefix) in &data.langs {
            if !paths.contains(&format!("{prefix}{rel}")) { continue; }
            let end = format!("\" hreflang=\"{code}\" lang=\"");
            let Some(at) = html.find(&end) else { continue };
            html.insert_str(at, &enc(dir));
        }
    }
}

pub fn build(sites: &[(Data, Site)]) -> Result<Vec<(String, String)>, String> {
    let (mut files, mut urls) = (vec![], vec![]);
    for (data, site) in sites { build_lang(data, site, &mut files, &mut urls)?; }
    let data = &sites[0].0;
    no_clashes(&files)?;
    if data.langs.len() > 1 { link_languages(data, &mut files); }
    if !data.base_url.is_empty() { add_hreflang(data, &mut files); }
    if !data.base_url.is_empty() {
        files.push(("sitemap.xml".into(), sitemap(data, &urls)));
        files.push(("robots.txt".into(), format!("User-agent: *\nAllow: /\n\nSitemap: {}/sitemap.xml\n", base(data))));
    }
    Ok(files)
}
