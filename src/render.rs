use crate::config::{Data, Item, Link, Section};
use crate::content::{Doc, Site};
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
];

const SCRIPT: &str = r#"const $=s=>document.querySelectorAll(s),now=Date.now();
$('[data-from],[data-until]').forEach(e=>{const f=e.dataset.from,u=e.dataset.until;if((f&&now<Date.parse(f))||(u&&now>Date.parse(u)))e.hidden=true});
document.addEventListener('click',e=>{const a=e.target.closest('a.card,a.card-link,a.chip,a.social');if(!a)return;const w=a.dataset.warning;if(w&&!confirm(w)){e.preventDefault();return}window.gtag&&gtag('event','select_content',{content_type:'link',item_id:a.href})});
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

fn card(item: &Item, url: &str, style: &str, index: usize, animate: bool) -> Markup {
    let title = item.title.as_deref().unwrap_or_default();
    let base = if item.featured { format!("card {style} featured") } else { format!("card {style}") };
    html! {
        a class=(classes(&base, item, animate)) style=(format!("--i:{index}")) href=(url) target="_blank" rel="noopener"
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
        a class="chip" href=(link.url) target="_blank" rel="noopener" data-warning=[item.warning.as_deref()] {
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
                        a class="card-link" href=(url) target="_blank" rel="noopener" data-warning=[item.warning.as_deref()] { (title) }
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

fn section(data: &Data, s: &Section, offset: usize) -> Markup {
    let style = s.icon_size.as_ref().map(|v| format!("--icon-size:{v}"));
    let head = html! {
        @if !s.title.is_empty() { h2 { (s.title) } }
        @if let Some(d) = &s.description { p { (d) } }
    };
    let has_head = !s.title.is_empty() || s.description.is_some();
    let is_featured = |i: &Item| i.featured && (i.url.is_some() || !i.links.is_empty());
    let items = html! {
        @if s.items.iter().any(is_featured) {
            div class="items featured-grid" {
                @for (i, it) in s.items.iter().enumerate().filter(|(_, it)| is_featured(it)) { (item(s, it, offset + i, data.animations)) }
            }
        }
        div class={"items " (s.layout())} {
            @for (i, it) in s.items.iter().enumerate().filter(|(_, it)| !is_featured(it)) { (item(s, it, offset + i, data.animations)) }
        }
    };
    html! {
        @if s.collapsible {
            details class="section collapsible" style=[style] open[!s.collapsed] {
                summary class="section-head" { (head) }
                (items)
            }
        } @else {
            section class="section" style=[style] {
                @if has_head { header class="section-head" { (head) } }
                (items)
            }
        }
    }
}

fn social(item: &Item) -> Markup {
    let title = item.title.as_deref().unwrap_or_default();
    html! {
        @if let Some(url) = &item.url {
            a class="social" href=(url) target="_blank" rel="noopener" aria-label=(title) title=(title) {
                @if let Some(src) = &item.icon { (icon(src)) } @else { (title) }
            }
        }
    }
}

const MONTHS: [&str; 12] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

fn pretty_date(iso: &str) -> String {
    let part = |r: std::ops::Range<usize>| iso.get(r).and_then(|v| v.parse::<usize>().ok());
    match (part(0..4), part(5..7), part(8..10)) {
        (Some(y), Some(m @ 1..=12), Some(d)) => format!("{} {d}, {y}", MONTHS[m - 1]),
        _ => iso.to_string(),
    }
}

fn xml(s: &str) -> String {
    s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

fn head(data: &Data, site: &Site, root: &str, title: &str, description: Option<&str>) -> Result<Markup, String> {
    let image = data.image.as_deref().map(|i| match asset(i) {
        a if a.starts_with("http") => a,
        a => format!("{}/{a}", data.base_url.trim_end_matches('/')),
    });
    let image = image.as_deref();
    let css = css(data)?;
    Ok(html! {
        head {
            meta charset="utf-8";
            meta name="viewport" content="width=device-width, initial-scale=1";
            title { (title) }
            meta name="description" content=[description];
            meta name="keywords" content=[data.keywords.as_deref()];
            meta property="og:title" content=(title);
            meta property="og:description" content=[description];
            meta property="og:image" content=[image];
            meta name="twitter:card" content="summary_large_image";
            meta name="twitter:title" content=(title);
            meta name="twitter:description" content=[description];
            meta name="twitter:image" content=[image];
            @if let Some(i) = &data.image { link rel="icon" href=(format!("{root}{}", asset(i))); }
            @if !site.posts.is_empty() && !data.base_url.is_empty() { link rel="alternate" type="application/atom+xml" title=(data.name) href=(format!("{root}{}/feed.xml", data.content.blog_url)); }
            @if let Some(u) = &data.font_url { link rel="stylesheet" href=(u); }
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
    let home = if root.is_empty() { "./".to_string() } else { root.to_string() };
    let mut links = vec![("Home".to_string(), home, String::new())];
    for p in site.pages.iter().filter(|p| p.nav) {
        links.push((p.title.clone(), format!("{root}{}/", p.slug), p.slug.clone()));
    }
    if !site.posts.is_empty() {
        links.push(("Blog".into(), format!("{root}{}/", data.content.blog_url), data.content.blog_url.clone()));
    }
    html! {
        @if links.len() > 1 {
            nav class="site-nav" aria-label="Site" {
                @for (label, href, key) in &links { a href=(href) aria-current=[(key == current).then_some("page")] { (label) } }
            }
        }
    }
}

fn shell(data: &Data, site: &Site, root: &str, current: &str, title: &str, description: Option<&str>, split: bool, body: Markup) -> Result<String, String> {
    Ok(html! {
        (DOCTYPE)
        html lang=(data.lang) data-theme=(data.theme) data-template=(data.template) data-page=[split.then_some("split")] {
            (head(data, site, root, title, description)?)
            body {
                div class="page" {
                    @if data.share {
                        button class="share" type="button" data-share aria-label="Share this page" title="Share" {
                            svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" {
                                path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7" {}
                            }
                        }
                    }
                    (site_nav(data, site, root, current))
                    (body)
                    @if data.footer {
                        footer { "Made with " a href="https://github.com/thevahidal/jake" target="_blank" rel="noopener" { "Jake" } }
                    }
                }
                script { (PreEscaped(SCRIPT)) }
            }
        }
    }
    .into_string())
}

fn home(data: &Data, site: &Site) -> Result<String, String> {
    let rise = if data.animations { " rise" } else { "" };
    let mut offset = data.socials.len() + 1;
    let sections: Vec<Markup> = data
        .sections
        .iter()
        .map(|s| {
            let m = section(data, s, offset);
            offset += s.items.len();
            m
        })
        .collect();
    let body = html! {
        header class="hero" {
            @if let Some(i) = &data.image { img class={"avatar" (rise)} src=(asset(i)) alt=""; }
            h1 class=(rise.trim()) style="--i:0" { (data.name) }
            @if let Some(d) = &data.description { p class={"tagline" (rise)} style="--i:1" { (d) } }
            @if !data.socials.is_empty() {
                nav class={"socials" (rise)} style="--i:2" { @for s in &data.socials { (social(s)) } }
            }
        }
        main { @for s in &sections { (s) } }
    };
    shell(data, site, "", "", &data.name, data.description.as_deref(), data.page_layout == "split", body)
}

fn doc_page(data: &Data, site: &Site, doc: &Doc, root: &str, current: &str) -> Result<String, String> {
    let title = format!("{} \u{b7} {}", doc.title, data.name);
    let minutes = doc.words.div_ceil(200).max(1);
    let body = html! {
        article class="prose" {
            header class="doc-head" {
                h1 { (doc.title) }
                @if let Some(d) = &doc.date {
                    p class="meta" { time datetime=(d) { (pretty_date(d)) } " \u{b7} " (minutes) " min read" @if !doc.tags.is_empty() { " \u{b7} " (doc.tags.join(", ")) } }
                }
            }
            (PreEscaped(doc.html.replace("=\"img/", &format!("=\"{root}img/"))))
            @if doc.date.is_some() { p class="back" { a href=(format!("{root}{}/", data.content.blog_url)) { "\u{2190} All posts" } } }
        }
    };
    shell(data, site, root, current, &title, doc.description.as_deref(), false, body)
}

fn blog_index(data: &Data, site: &Site) -> Result<String, String> {
    let title = format!("Blog \u{b7} {}", data.name);
    let body = html! {
        div class="prose" {
            header class="doc-head" {
                h1 { "Blog" }
                p class="meta" { @if !data.base_url.is_empty() { a href="feed.xml" { "RSS" } } }
            }
        }
        div class="items compact posts" {
            @for p in &site.posts {
                a class="card ghost" href=(format!("{}/", p.slug)) {
                    @if let Some(d) = &p.date { time class="date" datetime=(d) { (pretty_date(d)) } }
                    span class="text" {
                        strong class="title" { (p.title) }
                        @if let Some(d) = &p.description { span class="desc" { (d) } }
                    }
                }
            }
        }
    };
    shell(data, site, "../", &data.content.blog_url, &title, Some(&format!("Posts by {}", data.name)), false, body)
}

fn feed(data: &Data, site: &Site) -> String {
    let base = data.base_url.trim_end_matches('/');
    let blog = &data.content.blog_url;
    let updated = site.posts.first().and_then(|p| p.date.as_deref()).and_then(|d| d.get(..10)).unwrap_or("1970-01-01");
    let mut out = format!(
        "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<feed xmlns=\"http://www.w3.org/2005/Atom\">\n<title>{}</title>\n<id>{base}/{blog}/</id>\n<link href=\"{base}/{blog}/feed.xml\" rel=\"self\"/>\n<link href=\"{base}/{blog}/\"/>\n<updated>{updated}T00:00:00Z</updated>\n<author><name>{}</name></author>\n",
        xml(&data.name), xml(&data.name)
    );
    for p in &site.posts {
        let date = p.date.as_deref().unwrap_or(updated).get(..10).unwrap_or(updated);
        out += &format!(
            "<entry><title>{}</title><id>{base}/{blog}/{}/</id><link href=\"{base}/{blog}/{}/\"/><updated>{date}T00:00:00Z</updated><summary>{}</summary><content type=\"html\">{}</content></entry>\n",
            xml(&p.title), p.slug, p.slug, xml(p.description.as_deref().unwrap_or_default()), xml(&p.html)
        );
    }
    out + "</feed>\n"
}

fn sitemap(data: &Data, site: &Site) -> String {
    let base = data.base_url.trim_end_matches('/');
    let blog = &data.content.blog_url;
    let mut urls = vec![format!("{base}/")];
    urls.extend(site.pages.iter().map(|p| format!("{base}/{}/", p.slug)));
    if !site.posts.is_empty() { urls.push(format!("{base}/{blog}/")); }
    urls.extend(site.posts.iter().map(|p| format!("{base}/{blog}/{}/", p.slug)));
    let items: String = urls.iter().map(|u| format!("<url><loc>{}</loc></url>\n", xml(u))).collect();
    format!("<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{items}</urlset>\n")
}

pub fn build(data: &Data, site: &Site) -> Result<Vec<(String, String)>, String> {
    let mut files = vec![("index.html".to_string(), home(data, site)?)];
    for p in &site.pages {
        files.push((format!("{}/index.html", p.slug), doc_page(data, site, p, "../", &p.slug)?));
    }
    if !site.posts.is_empty() {
        let blog = &data.content.blog_url;
        files.push((format!("{blog}/index.html"), blog_index(data, site)?));
        for p in &site.posts {
            files.push((format!("{blog}/{}/index.html", p.slug), doc_page(data, site, p, "../../", blog)?));
        }
        if !data.base_url.is_empty() { files.push((format!("{blog}/feed.xml"), feed(data, site))); }
    }
    if !data.base_url.is_empty() { files.push(("sitemap.xml".into(), sitemap(data, site))); }
    Ok(files)
}
